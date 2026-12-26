/* External real CallProvider bundle for Fisharium. Not built into @local/fisharium. */
window.__ModuleLoader__.load({
  id: '@local/fisharium-call-lanwei',
  factory(require) {
    'use strict'
    const API = '/api/fisharium-call/lanwei'
    const TTS_API = API + '/tts'
    const AUDIO_API = API + '/audio'
    const TRANSCRIBE_API = API + '/transcribe'
    const VOICE_INPUT_API = API + '/voice-input'
    const CAMERA_API = API + '/camera'
    const H = { 'X-Dsh-Fisharium-Call': 'lanwei-real' }
    let current = null
    let ctl = null
    let sending = false
    let timers = new Set()
    let talkStream = null
    let talkRecorder = null
    let talkChunks = []
    let talking = false
    let transcribing = false
    let talkToken = 0
    let talkMeter = null
    let talkPeak = 0
    let talkRms = 0
    const CAMERA_EMPTY_PRESENCE = { visible: false, nearness: '', light: '', motion: false, centered: false, mode: 'none' }
    const cameraSubscribers = new Set()
    let cameraSnapshot = { state: 'idle', issue: '', presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' }
    let cameraGeneration = 0
    let cameraFrameTimer = 0
    let cameraPresenceTimer = 0
    let cameraFrameBusy = false
    let cameraPresenceBusy = false
    let cameraFails = 0
    let cameraFrameUrl = ''
    const clearTimers = () => { for (const id of timers) window.clearTimeout(id); timers.clear() }

    function stopInternal() {
      const old = current
      current = null
      if (ctl) { try { ctl.abort() } catch (e) {}; ctl = null }
      clearTimers()
      sending = false
      playback = false
      closeFree()
      discardTalk()
      return old
    }

    function fail(session, message) {
      if (current !== session) return
      stopInternal()
      try { session.emit('error', { message: String(message || '蓝尾的真实会话出错了') }) } catch (e) {}
    }

    function stopTalkStream() {
      if (talkStream) {
        for (const track of talkStream.getTracks()) { try { track.stop() } catch (e) {} }
      }
      talkStream = null
    }

    function discardTalk() {
      talkToken += 1
      talking = false
      transcribing = false
      stopTalkMeter()
      const rec = talkRecorder
      talkRecorder = null
      talkChunks = []
      if (rec) { try { if (rec.state !== 'inactive') rec.stop() } catch (e) {} }
      stopTalkStream()
    }

    function talkProblem(err) {
      const name = err && err.name ? String(err.name) : ''
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') return '麦克风没有打开：浏览器还没给权限。允许后再点“说话”。'
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return '没有找到麦克风，打字也可以。'
      if (name === 'NotReadableError' || name === 'TrackStartError') return '麦克风被其他程序占着了，松开后再试，或者打字。'
      return '麦克风或录音器没有打开，打字也可以。'
    }

    const micOptions = { echoCancellation:true, noiseSuppression:true, autoGainControl:true }
    function checkMic(stream, session) {
      const settings = stream.getAudioTracks()[0]?.getSettings?.() || {}
      const missing = Object.keys(micOptions).filter(k => settings[k] !== true)
      if (missing.length) session.emit('notice', {message:'建议戴耳机，浏览器未确认 ' + missing.join(', ')})
    }

    // 20 ms mono frames at the context rate. The output stays silent.
    function processor() {
      class FrameTap extends AudioWorkletProcessor {
        constructor() {
          super()
          this.frame = new Float32Array(Math.round(sampleRate / 50))
          this.n = 0
          this.port.onmessage = e => { this.epoch = e.data; this.n = 0 }
        }
        process(inputs) {
          const channel = inputs[0][0]
          if (channel && this.epoch) for (const v of channel) {
            this.frame[this.n++] = v
            if (this.n === this.frame.length) {
              this.port.postMessage({epoch:this.epoch, frame:this.frame})
              this.n = 0
            }
          }
          return true
        }
      }
  
      registerProcessor("lanwei-tap",FrameTap)
    }

    function wav16(frames) {
      const size = frames.length * 320 * 2
      const view = new DataView(new ArrayBuffer(44 + size))
      const tag = (offset, name) => Array.from(name).forEach((c,i) => view.setUint8(offset+i,c.charCodeAt(0)))
      const u32 = (offset,v) => view.setUint32(offset,v,true)
      const u16 = (offset,v) => view.setUint16(offset,v,true)
      tag(0,'RIFF'); u32(4,size+36); tag(8,'WAVE'); tag(12,'fmt ')
      u32(16,16); u16(20,1); u16(22,1); u32(24,16000); u32(28,32000)
      u16(32,2); u16(34,16); tag(36,'data'); u32(40,size)
      let pos = 44
      for (const frame of frames) {
        const step = frame.length / 320
        for (let i=0; i<320; i++) {
          const start = i*step, end = (i+1)*step
          let sum = 0
          for (let j=Math.floor(start); j<end && j<frame.length; j++)
            sum += frame[j] * (Math.min(j+1,end)-Math.max(j,start))
          view.setInt16(pos, Math.max(-32768,Math.min(32767,Math.round(sum/step*32768))),true)
          pos += 2
        }
      }
      return new Blob([view.buffer], {type:'audio/wav'})
    }

    function endpoint(level) {
      const ring = new Array(15)
      let cursor = 0, floor = .003, speech = null, quiet = 0, duration = 0
      return frame => {
        let power = 0
        for (const x of frame) power += x*x
        const rms = Math.sqrt(power/frame.length)
        level(rms)
        const loud = rms > Math.max(.009, floor * 3)
        if (!speech && !loud) {
          floor += .06 * (rms-floor)
          ring[cursor] = frame
          cursor = (cursor+1)%15
          return
        }
        if (!speech) speech = ring.slice(cursor).concat(ring.slice(0,cursor)).filter(Boolean)
        speech.push(frame)
        quiet = loud ? 0 : quiet+1
        if (++duration >= 750 || quiet >= 36) return speech
      }
    }

    let free = null, playback = false, turn = 0
    function gate(open) {
      const f = free
      if (!f?.node) return
      f.track.enabled = open
      f.epoch++
      f.node.port.postMessage(open ? f.epoch : 0)
      f.feed = open ? endpoint(rms => current.emit('level',{rms})) : null
      current?.emit('level',{rms:0})
    }
    function ready() {
      if (!current || sending || playback || transcribing || talking) return
      gate(true)
      current.emit('state',{state:free?.node ? 'listening' : 'connected'})
    }
    function closeFree() {
      const f = free
      free = null
      if (!f) return
      if (f.node) { f.node.port.onmessage = null; f.node.disconnect() }
      f.track?.stop()
      f.ctx?.close().catch(()=>{})
      current?.emit('level',{rms:0})
      current?.emit('handsFree',{on:false})
    }
    async function setHandsFree(on) {
      const session = current
      if (!session) return
      if (!on) { closeFree(); ready(); return }
      if (free || sending || playback || talking || transcribing) return
      stopTalkStream()
      const f = free = {epoch:0}
      session.emit('handsFree',{on:true})
      let acquiring = false
      try {
        f.ctx = new AudioContext()
        await f.ctx.resume()
        if (free !== f) return
        const code = '(' + processor.toString() + ')()'
        const url = URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
        try { await f.ctx.audioWorklet.addModule(url) } finally { URL.revokeObjectURL(url) }
        if (free !== f) return
        acquiring = true
        const stream = await navigator.mediaDevices.getUserMedia({audio:micOptions})
        if (free !== f) { stream.getTracks().forEach(t=>t.stop()); return }
        f.track = stream.getAudioTracks()[0]
        f.track.enabled = false
        checkMic(stream, session)
        f.track.onended = () => {
          if (free !== f) return
          closeFree(); ready()
          session.emit('notice',{message:'麦克风已断开'})
        }
        acquiring = false
        f.node = new AudioWorkletNode(f.ctx,'lanwei-tap',{channelCount:1,channelCountMode:'explicit'})
        f.ctx.createMediaStreamSource(stream).connect(f.node).connect(f.ctx.destination)
        f.node.onprocessorerror = () => {
          if (free !== f) return
          closeFree(); ready()
          session.emit('notice',{message:'连续语音已停止，请使用“说话”或打字。'})
        }
        f.node.port.onmessage = ({data}) => {
          if (free !== f || data.epoch !== f.epoch || !f.feed) return
          const frames = f.feed(data.frame)
          if (!frames) return
          gate(false)
          void submitVoice(session,wav16(frames))
        }
        ready()
      } catch (e) {
        if (free !== f) return
        closeFree(); ready()
        session.emit('notice',{message:acquiring ? talkProblem(e) : 'AudioWorklet 不可用，请点“说话”逐次录音或打字。'})
      }
    }

    function recorderMime() {
      const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
      for (const type of types) {
        try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(type)) return type } catch (e) {}
      }
      return ''
    }

    function stopTalkMeter() {
      const meter = talkMeter
      talkMeter = null
      current?.emit("level",{rms:0})
      if (!meter) return
      try { window.cancelAnimationFrame(meter.raf) } catch (e) {}
      try { meter.source.disconnect() } catch (e) {}
      try { const closing = meter.ctx.close(); if (closing && typeof closing.catch === 'function') closing.catch(() => {}) } catch (e) {}
    }

    function startTalkMeter(stream) {
      stopTalkMeter()
      try {
        const AC = window.AudioContext || window.webkitAudioContext
        if (!AC || typeof window.requestAnimationFrame !== 'function') return
        const ctx = new AC()
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {})
        const source = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = 0
        source.connect(analyser)
        const buf = new Float32Array(analyser.fftSize)
        const meter = { ctx, source, raf: 0 }
        const read = () => {
          if (talkMeter !== meter) return
          analyser.getFloatTimeDomainData(buf)
          let sum = 0
          let peak = 0
          for (let i = 0; i < buf.length; i++) {
            const value = buf[i]
            sum += value * value
            const magnitude = Math.abs(value)
            if (magnitude > peak) peak = magnitude
          }
          const rms = Math.sqrt(sum / buf.length)
          current?.emit('level',{rms})
          if (rms > talkRms) talkRms = rms
          if (peak > talkPeak) talkPeak = peak
          meter.raf = window.requestAnimationFrame(read)
        }
        talkMeter = meter
        meter.raf = window.requestAnimationFrame(read)
      } catch (e) {
        stopTalkMeter()
      }
    }

    async function finishTalkCapture(session, rec, chunks) {
      transcribing = false
      const hadMeter = !!talkMeter
      const voicePeak = talkPeak
      const voiceRms = talkRms
      stopTalkMeter()
      if (talkStream) for (const track of talkStream.getAudioTracks()) track.enabled = false
      if (current !== session || !ctl || ctl.signal.aborted) return
      let blob
      try { blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) } catch (e) { blob = null }
      if (!blob || !blob.size || (hadMeter && voicePeak < 0.025 && voiceRms < 0.006)) {
        const note = '没录到声音，再说一次或者打字也可以。'
        session.emit('caption', { role: 'system', text: note, final: true, ts: Date.now() })
        session.emit('notice', { message: note })
        session.emit('state', { state: 'connected' })
        return
      }
      await submitVoice(session,blob)
    }

    async function submitVoice(session,blob) {
      const my = ctl
      transcribing = true
      session.emit('state',{state:'thinking'})
      try {
        const r = await fetch(VOICE_INPUT_API, {
          method: 'POST',
          headers: Object.assign({ 'content-type': blob.type || 'audio/webm' }, H),
          body: blob,
          signal: my.signal,
          cache: 'no-store',
        })
        let j = null
        try { j = await r.json() } catch (e) {}
        if (current !== session || my.signal.aborted) return
        if (!r.ok || !j || j.ok !== true) throw new Error((j && j.error) || ('voice ASR HTTP ' + r.status))
        transcribing = false
        const text = String(j.text || '').trim()
        // SenseVoice can return a lone punctuation mark for silence / room hum.
        // Do not send that into her real AstrBot conversation as a user message.
        if (!text || !/[\p{L}\p{N}]/u.test(text)) {
          const note = '没听清，再说一遍或者打字也可以。'
          session.emit('caption', { role: 'system', text: note, final: true, ts: Date.now() })
          session.emit('notice', { message: note })
          ready()
          return
        }
        // Voice input is not a typed caption: the center keeps showing only her
        // own words (the typed-input local caption path is unchanged).
        await provider.sendText(text)
      } catch (err) {
        if (current !== session || my.signal.aborted) return
        transcribing = false
        const note = '这段语音没听清，或者本机识别服务没开。可以再说一次，或者打字。'
        session.emit('caption', { role: 'system', text: note, final: true, ts: Date.now() })
        session.emit('notice', { message: note })
        ready()
      }
    }

    function cameraEmit(patch) {
      cameraSnapshot = Object.assign({}, cameraSnapshot, patch)
      for (const fn of Array.from(cameraSubscribers)) { try { fn(cameraSnapshot) } catch (e) {} }
    }

    function cameraStopTimers() {
      if (cameraFrameTimer) { window.clearInterval(cameraFrameTimer); cameraFrameTimer = 0 }
      if (cameraPresenceTimer) { window.clearInterval(cameraPresenceTimer); cameraPresenceTimer = 0 }
    }

    function cameraRevokeFrame() {
      if (cameraFrameUrl) { try { URL.revokeObjectURL(cameraFrameUrl) } catch (e) {}; cameraFrameUrl = '' }
    }

    function cameraSubscribe(fn) {
      if (typeof fn !== 'function') return () => {}
      cameraSubscribers.add(fn)
      try { fn(cameraSnapshot) } catch (e) {}
      return () => { cameraSubscribers.delete(fn) }
    }

    function cameraFade(message) {
      cameraGeneration += 1
      cameraStopTimers()
      cameraFrameBusy = false
      cameraPresenceBusy = false
      cameraFails = 0
      cameraRevokeFrame()
      cameraEmit({ state: 'blocked', issue: String(message || 'CameraHelperOffline').slice(0, 160), presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' })
      void fetch(CAMERA_API + '?op=stop', { method: 'POST', headers: H, cache: 'no-store' }).catch(() => {})
    }

    async function cameraReadPresence(token) {
      if (token !== cameraGeneration || cameraPresenceBusy) return
      cameraPresenceBusy = true
      try {
        const r = await fetch(CAMERA_API + '?op=presence', { headers: H, cache: 'no-store' })
        let j = null
        try { j = await r.json() } catch (e) {}
        if (token !== cameraGeneration) return
        if (!r.ok || !j || j.ok !== true) throw new Error('camera presence helper error')
        if (j.running !== true) {
          cameraFails += 1
          if (cameraFails >= 3) cameraFade(j.error || 'CameraHelperOffline')
          return
        }
        cameraFails = 0
        const next = {
          visible: !!j.visible,
          nearness: String(j.nearness || ''),
          light: String(j.light || ''),
          motion: !!j.motion,
          centered: !!j.centered,
          mode: String(j.mode || 'face'),
        }
        const old = cameraSnapshot.presence || CAMERA_EMPTY_PRESENCE
        if (old.visible !== next.visible || old.nearness !== next.nearness || old.light !== next.light || old.motion !== next.motion || old.centered !== next.centered || old.mode !== next.mode) {
          cameraEmit({ presence: next })
        }
      } catch (err) {
        if (token !== cameraGeneration) return
        cameraFails += 1
        if (cameraFails >= 3) cameraFade(err && err.message ? err.message : 'CameraHelperOffline')
      } finally {
        cameraPresenceBusy = false
      }
    }

    async function cameraReadFrame(token) {
      if (token !== cameraGeneration || cameraFrameBusy || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return
      cameraFrameBusy = true
      try {
        const r = await fetch(CAMERA_API + '?op=frame', { headers: H, cache: 'no-store' })
        if (!r.ok) return
        const blob = await r.blob()
        if (token !== cameraGeneration || !blob || !blob.size) return
        const url = URL.createObjectURL(blob)
        const old = cameraFrameUrl
        cameraFrameUrl = url
        cameraEmit({ frameUrl: url })
        if (old) { try { URL.revokeObjectURL(old) } catch (e) {} }
      } catch (err) {}
      finally { cameraFrameBusy = false }
    }

    async function cameraStart() {
      if (cameraSnapshot.state === 'ready' || cameraSnapshot.state === 'requesting') return
      const token = ++cameraGeneration
      cameraStopTimers()
      cameraFails = 0
      cameraFrameBusy = false
      cameraPresenceBusy = false
      cameraRevokeFrame()
      cameraEmit({ state: 'requesting', issue: '', presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' })
      try {
        const r = await fetch(CAMERA_API + '?op=start', { method: 'POST', headers: H, cache: 'no-store' })
        let j = null
        try { j = await r.json() } catch (e) {}
        if (!r.ok || !j || j.ok !== true) throw new Error((j && j.error) || ('camera bridge HTTP ' + r.status))
        if (token !== cameraGeneration) {
          if (cameraSnapshot.state === 'idle') cameraStop()
          return
        }
        cameraEmit({ state: 'ready', issue: '', presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' })
        cameraFrameTimer = window.setInterval(() => { void cameraReadFrame(token) }, 250)
        cameraPresenceTimer = window.setInterval(() => { void cameraReadPresence(token) }, 650)
        void cameraReadFrame(token)
        void cameraReadPresence(token)
      } catch (err) {
        if (token !== cameraGeneration) return
        cameraEmit({ state: 'blocked', issue: String(err && err.message || err).slice(0, 160), presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' })
      }
    }

    function cameraStop() {
      cameraGeneration += 1
      cameraStopTimers()
      cameraFails = 0
      cameraFrameBusy = false
      cameraPresenceBusy = false
      cameraRevokeFrame()
      cameraEmit({ state: 'idle', issue: '', presence: CAMERA_EMPTY_PRESENCE, frameUrl: '' })
      void fetch(CAMERA_API + '?op=stop', { method: 'POST', headers: H, cache: 'no-store' }).catch(() => {})
    }

    // Navigation only. A subscription never starts the camera or touches the call.
    function watchHand(fn) {
      const token = cameraGeneration
      let busy = false, stopped = false, seq = -1
      const active = () => !stopped && token === cameraGeneration && cameraSnapshot.state === 'ready'
      async function poll() {
        if (!active() || busy || document.hidden || !document.hasFocus()) return
        busy = true
        try {
          const response = await fetch(CAMERA_API + '?op=hand', { method:'POST', headers:H, cache:'no-store', signal:AbortSignal.timeout(450) })
          const packet = await response.json()
          if (!active()) return
          if (!response.ok || packet.error) { fn({error:true}); return }
          if (packet.seq === seq) return
          seq = packet.seq
          fn(packet.hand || null)
        } catch { if (active()) fn({error:true}) }
        finally { busy = false }
      }
      const timer = window.setInterval(poll, 56)
      return () => {
        stopped = true
        window.clearInterval(timer)
        if (token === cameraGeneration) void fetch(CAMERA_API + '?op=hand-off', {method:'POST',headers:H,cache:'no-store'}).catch(()=>{})
      }
    }

    const cameraBridge = {
      watchHand,
      subscribe: cameraSubscribe,
      snapshot: () => cameraSnapshot,
      start: cameraStart,
      stop: cameraStop,
    }

    const provider = {
      id: 'external.lanwei.real-chat',
      label: '蓝尾 · 真实对话（本机聊天 · 记录进她的会话）',
      contract: 'fisharium.call.v1',
      capabilities: { audioIn: true, audioOut: true, videoIn: false, videoOut: false, text: true, captions: true },
      pushToTalk: true,
      handsFree: true,
      setHandsFree,
      onPlayback(event) {
        if (event === 'playing') {
          if (playback) current?.emit('state',{state:'speaking'})
          return
        }
        playback = event === 'started'
        if (playback) gate(false)
        else ready()
      },
      interrupt() { if (playback) this.onPlayback('interrupted') },
      camera: cameraBridge,
      start(session) {
        if (current) { try { session.emit('error', { message: '已有一通正在连接蓝尾的会话' }) } catch (e) {}; return }
        current = session
        ctl = new AbortController()
        const my = ctl
        sending = false
        session.emit('state', { state: 'connecting' })
        const healthTimer = window.setTimeout(() => { try { my.abort() } catch (e) {} }, 8000)
        timers.add(healthTimer)
        fetch(API, { method: 'GET', headers: H, signal: my.signal, cache: 'no-store' })
          .then(async r => {
            let j = null
            try { j = await r.json() } catch (e) {}
            if (!r.ok || !j || j.ok !== true) throw new Error((j && j.error) || ('本机聊天服务 HTTP ' + r.status))
            window.clearTimeout(healthTimer); timers.delete(healthTimer)
            if (current !== session) return
            session.emit('state', { state: 'connected' })
            session.emit('caption', { role: 'system', text: '已接上蓝尾的真实会话（本机聊天 8899）——你说的每句会写进她那边的聊天记录。', final: true, ts: Date.now() })
          })
          .catch(err => {
            window.clearTimeout(healthTimer); timers.delete(healthTimer)
            if (current !== session) return
            fail(session, '接不上蓝尾的本机会话：' + (err && err.message ? err.message : err))
          })
      },
      stop() {
        stopInternal()
      },
      async beginTalk() {
        const session = current
        if (!session || free || playback || talking || transcribing || sending) return
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof window.MediaRecorder !== 'function') {
          const message = '这个界面不能录音，打字也可以。'
          try {
            session.emit('caption', { role: 'system', text: message, final: true, ts: Date.now() })
            session.emit('notice', { message })
          } catch (e) {}
          return
        }
        talking = true
        const token = ++talkToken
        try {
          let stream = talkStream && talkStream.getAudioTracks().some(track => track.readyState === 'live') ? talkStream : null
          if (!stream) {
            stopTalkStream()
            try { stream = await navigator.mediaDevices.getUserMedia({ audio: micOptions }) }
            catch (err) {
              if (token !== talkToken || current !== session || !talking) return
              talking = false
              const message = talkProblem(err)
              session.emit('caption', { role: 'system', text: message, final: true, ts: Date.now() })
              session.emit('notice', { message })
              session.emit('state', { state: 'connected' })
              return
            }
            if (token !== talkToken || current !== session || !talking) {
              for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }
              return
            }
            talkStream = stream
            checkMic(stream, session)
          }
          for (const track of stream.getAudioTracks()) track.enabled = true
          talkPeak = 0
          talkRms = 0
          startTalkMeter(stream)
          const mime = recorderMime()
          const rec = mime ? new window.MediaRecorder(stream, { mimeType: mime }) : new window.MediaRecorder(stream)
          const localChunks = []
          talkChunks = localChunks
          talkRecorder = rec
          rec.addEventListener('dataavailable', event => { if (event.data && event.data.size) localChunks.push(event.data) })
          rec.addEventListener('stop', () => {
            if (talkRecorder === rec) talkRecorder = null
            if (current !== session || token !== talkToken) return
            void finishTalkCapture(session, rec, localChunks)
          }, { once: true })
          rec.start()
          session.emit('state', { state: 'listening' })
        } catch (err) {
          if (token !== talkToken || current !== session) return
          talking = false
          talkRecorder = null
          talkChunks = []
          stopTalkMeter()
          transcribing = false
          if (talkStream) for (const track of talkStream.getAudioTracks()) track.enabled = false
          const message = talkProblem(err)
          session.emit('caption', { role: 'system', text: message, final: true, ts: Date.now() })
          session.emit('notice', { message })
          session.emit('state', { state: 'connected' })
        }
      },
      endTalk() {
        const session = current
        if (!session || !talking) return
        talking = false
        const rec = talkRecorder
        talkRecorder = null
        if (!rec) {
          talkToken++
          // Permission request / recorder setup was still pending: cancel it.
          try { session.emit('state', { state: 'connected' }) } catch (e) {}
          return
        }
        try {
          if (rec.state !== 'inactive') { transcribing = true; rec.stop() }
          else session.emit('state', { state: 'connected' })
        } catch (err) {
          transcribing = false
          if (talkStream) for (const track of talkStream.getAudioTracks()) track.enabled = false
          try { session.emit('notice', { message: '这段录音没结束好，再说一次或者打字也可以。' }) } catch (e) {}
          try { session.emit('state', { state: 'connected' }) } catch (e) {}
        }
      },
      async sendText(text, photo) {
        const session = current
        if (!session) throw new Error('还没接通蓝尾的真实会话')
        if (sending || playback || talking || transcribing) {
          session.emit('caption', { role: 'system', text: '上一句还在等蓝尾回，等她说完再说。', final: true, ts: Date.now() })
          return
        }
        sending = true
        gate(false)
        session.emit('state', { state: 'thinking' })
        const my = ctl
        const timeoutTimer = window.setTimeout(() => { try { my.abort() } catch (e) {} }, 190000)
        timers.add(timeoutTimer)
        try {
          const r = await fetch(photo ? API + '/photo' : API, {
            method: 'POST',
            headers: Object.assign({ 'content-type': 'application/json' }, H),
            body: JSON.stringify(photo ? { image: String(text), text: '' } : { text: String(text) }),
            signal: my.signal,
          })
          let j = null
          try { j = await r.json() } catch (e) {}
          if (!r.ok || !j || j.ok !== true) throw new Error((j && j.error) || ('本机聊天服务 HTTP ' + r.status))
          window.clearTimeout(timeoutTimer); timers.delete(timeoutTimer)
          if (current !== session) return
          const bubbles = Array.isArray(j.bubbles) ? j.bubbles : []
          const her = bubbles.filter(b => b && b.role === 'her' && b.t === 'text' && typeof b.v === 'string' && b.v.trim())
          const media = bubbles.filter(b => b && b.role === 'her' && b.t === 'media')
          const herVoice = media.filter(b => b && b.id && /^(record|audio|voice)$/i.test(String(b.kind || ''))).slice(-1)[0] || null
          const spokenText = her.map(b => String(b.v || '').trim()).filter(Boolean).join('，').replace(/\s+/g, ' ').slice(0, 360)
          let voiceBlob = null
          let voiceType = 'audio/mpeg'
          let voiceCaption = ''
          if (herVoice) {
            try {
              const [ar, tjson] = await Promise.all([
                fetch(AUDIO_API + '?id=' + encodeURIComponent(herVoice.id), { headers: H, signal: my.signal, cache: 'no-store' }),
                fetch(TRANSCRIBE_API, {
                  method: 'POST',
                  headers: Object.assign({ 'content-type': 'application/json' }, H),
                  body: JSON.stringify({ id: herVoice.id }),
                  signal: my.signal,
                  cache: 'no-store',
                }).then(r => r.ok ? r.json() : null).catch(() => null),
              ])
              if (!ar.ok) throw new Error('voice audio HTTP ' + ar.status)
              const blob = await ar.blob()
              if (!blob || !blob.size) throw new Error('空语音')
              voiceBlob = blob
              voiceType = ar.headers.get('content-type') || 'audio/mpeg'
              if (tjson && tjson.ok && tjson.text) voiceCaption = String(tjson.text).trim()
            } catch (err) {
              if (current !== session || my.signal.aborted) return
              console.warn('[lanwei real call] native Breeze voice unavailable:', err && err.message ? err.message : err)
            }
          } else if (spokenText) {
            const ttsCtl = new AbortController()
            const abortTts = () => { try { ttsCtl.abort() } catch (e) {} }
            if (my.signal.aborted) abortTts()
            else my.signal.addEventListener('abort', abortTts, { once: true })
            const ttsTimer = window.setTimeout(abortTts, 22000)
            timers.add(ttsTimer)
            try {
              const tr = await fetch(TTS_API, {
                method: 'POST',
                headers: Object.assign({ 'content-type': 'application/json' }, H),
                body: JSON.stringify({ text: spokenText }),
                signal: ttsCtl.signal,
                cache: 'no-store',
              })
              if (!tr.ok) throw new Error('TTS HTTP ' + tr.status)
              const blob = await tr.blob()
              if (!blob || !blob.size) throw new Error('空语音')
              voiceBlob = blob
              voiceType = tr.headers.get('content-type') || 'audio/mpeg'
            } catch (err) {
              if (current !== session || my.signal.aborted) return
              console.warn('[lanwei real call] voice unavailable, continue with text only:', err && err.message ? err.message : err)
            } finally {
              window.clearTimeout(ttsTimer)
              timers.delete(ttsTimer)
              my.signal.removeEventListener('abort', abortTts)
            }
          }
          if (current !== session || my.signal.aborted) return
          if (!her.length && !voiceBlob) {
            const note = media.length ? '她这轮发来的是图片/表情，或语音暂时没能取到。' : '她这轮没有文字回复。'
            session.emit('caption', { role: 'system', text: note, final: true, ts: Date.now() })
            session.emit('state', { state: 'connected' })
            return
          }
          for (const b of her) session.emit('caption', { role: 'peer', text: b.v.trim(), final: true, ts: Date.now() })
          if (!her.length && voiceCaption) session.emit('caption', { role: 'peer', text: voiceCaption, final: true, ts: Date.now() })
          if (voiceBlob) {
            playback = true
            session.emit('audio', { blob: voiceBlob, mimeType: voiceType, turnId:++turn, seq:0 })
          } else session.emit('notice',{message:'语音不可用，已保留字幕。'})
        } catch (err) {
          window.clearTimeout(timeoutTimer); timers.delete(timeoutTimer)
          if (current !== session) return
          const timedOut = err && err.name === 'AbortError'
          fail(session, timedOut ? '等蓝尾回复超时（190 秒），这条消息可能已写进她的聊天记录。' : ('这次没收到蓝尾的回复：' + (err && err.message ? err.message : err)))
        } finally {
          if (current === session) { sending = false; ready() }
        }
      },
      async sendPhoto(image) {
        const session = current
        if (!session) throw new Error('还没接通蓝尾的真实会话')
        if (sending || playback || talking || transcribing) {
          session.emit('caption', { role: 'system', text: '上一句还在等蓝尾回，等她说完再说。', final: true, ts: Date.now() })
          return
        }
        return this.sendText(String(image), true)
      },
    }

    return {
      apply(ctx) {
        ctx.effect(() => {
          let off = null
          let apiRef = null
          const tryRegister = () => {
            const api = window.Fisharium
            if (!api || typeof api.registerCallProvider !== 'function') return
            if (api === apiRef && typeof off === 'function') return
            if (typeof off === 'function') { try { off() } catch (e) {}; off = null }
            try {
              const result = api.registerCallProvider(provider)
              off = typeof result === 'function' ? result : null
              apiRef = off ? api : null
            } catch (error) {
              console.warn('[lanwei real call] register failed:', error)
            }
          }
          tryRegister()
          const timer = window.setInterval(tryRegister, 1000)
          return () => {
            window.clearInterval(timer)
            try { cameraStop() } catch (e) {}
            stopInternal()
            if (typeof off === 'function') { try { off() } catch (e) {}; off = null }
            apiRef = null
          }
        }, 'fisharium real lanwei call provider registration')
      },
    }
  },
})
