import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
async function waitFor(test, ms = 2500) {
  const until = Date.now() + ms
  while (Date.now() < until) {
    if (test()) return true
    await sleep(10)
  }
  throw new Error('waitFor timed out')
}
const jsonResponse = obj => new Response(JSON.stringify(obj), { status: 200, headers: { 'content-type': 'application/json' } })
function makeStream() {
  const track = { enabled: false, readyState: 'live', stop() { this.readyState = 'ended' } }
  return { track, stream: { getTracks: () => [track], getAudioTracks: () => [track] } }
}

function boot(options = {}) {
  const state = { events: [], fetchCalls: [], chatPosts: [], ttsPosts: [], voicePayloads: [], cameraCalls: [], gumCalls: 0, provider: null, cleanup: null }
  class FakeRecorder {
    constructor(stream, opts = {}) {
      this.stream = stream
      this.mimeType = opts.mimeType || 'audio/webm'
      this.state = 'inactive'
      this.listeners = {}
    }
    addEventListener(type, fn) { (this.listeners[type] || (this.listeners[type] = [])).push(fn) }
    emit(type, event = {}) { for (const fn of this.listeners[type] || []) fn(event) }
    start() { this.state = 'recording' }
    stop() {
      if (this.state === 'inactive') return
      this.state = 'inactive'
      this.emit('dataavailable', { data: new Blob(['fake-opus-audio'], { type: this.mimeType }) })
      setTimeout(() => this.emit('stop', {}), 0)
    }
  }
  class FakeAudio {
    set preload(value) {}
    set src(value) {
      this._src = value
      setTimeout(() => { this.duration = 1.2; if (typeof this.onloadedmetadata === 'function') this.onloadedmetadata() }, 0)
    }
  }
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Blob,
    AbortController,
    TextEncoder,
    URL: { createObjectURL: () => 'blob:lanwei-test', revokeObjectURL() {} },
    MediaRecorder: FakeRecorder,
    Audio: FakeAudio,
    navigator: {
      mediaDevices: {
        getUserMedia: async () => {
          state.gumCalls += 1
          if (options.getUserMedia) return await options.getUserMedia(state)
          return makeStream().stream
        },
      },
    },
    async fetch(url, opts = {}) {
      state.fetchCalls.push({ url, method: opts.method || 'GET' })
      if (url === '/api/fisharium-call/lanwei' && (!opts.method || opts.method === 'GET')) return jsonResponse({ ok: true })
      if (url === '/api/fisharium-call/lanwei' && opts.method === 'POST') {
        const body = JSON.parse(opts.body || '{}')
        state.chatPosts.push(body)
        return jsonResponse({ ok: true, bubbles: [{ role: 'her', t: 'text', v: '听到了，宝宝' }] })
      }
      if (url === '/api/fisharium-call/lanwei/tts') {
        state.ttsPosts.push(JSON.parse(opts.body || '{}'))
        return new Response(new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/mpeg' }), { status: 200, headers: { 'content-type': 'audio/mpeg' } })
      }
      if (url === '/api/fisharium-call/lanwei/voice-input') {
        const size = opts.body && typeof opts.body.size === 'number' ? opts.body.size : 0
        state.voicePayloads.push({ type: opts.headers && opts.headers['content-type'], size })
        return jsonResponse({ ok: true, text: options.voiceText !== undefined ? options.voiceText : '你好呀' })
      }
      if (url.startsWith('/api/fisharium-call/lanwei/camera?')) {
        const op = new URL(url, 'http://127.0.0.1').searchParams.get('op')
        state.cameraCalls.push(op)
        if (op === 'start') return jsonResponse({ ok: true, running: true })
        if (op === 'stop') return jsonResponse({ ok: true, running: false })
        if (op === 'presence') return jsonResponse({ ok: true, running: true, visible: true, nearness: 'mid', centered: false, light: 'bright', motion: false, mode: 'face', faces: 1, updatedAt: Date.now() })
        if (op === 'frame') return new Response(new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: 'image/jpeg' }), { status: 200, headers: { 'content-type': 'image/jpeg' } })
        throw new Error('unexpected camera op ' + op)
      }
      throw new Error('unexpected fetch: ' + url)
    },
  }
  if ('meterLevel' in options) {
    Object.assign(sandbox, {
      requestAnimationFrame: fn => setTimeout(() => fn(Date.now()), 5),
      cancelAnimationFrame: id => clearTimeout(id),
      AudioContext: class {
        constructor() { this.state = 'running' }
        resume() { return Promise.resolve() }
        createMediaStreamSource() { return { connect() {}, disconnect() {} } }
        createAnalyser() {
          return {
            fftSize: 0,
            smoothingTimeConstant: 0,
            getFloatTimeDomainData(buf) { buf.fill(options.meterLevel) },
          }
        }
        close() { return Promise.resolve() }
      },
    })
  }
  sandbox.window = sandbox
  sandbox.window.__ModuleLoader__ = { load(def) { state.captured = def } }
  sandbox.Fisharium = {
    registerCallProvider(p) { state.provider = p; return () => {} },
    listCallProviders() { return state.provider ? [state.provider] : [] },
  }
  vm.createContext(sandbox)
  vm.runInContext(source, sandbox)
  const mod = state.captured.factory(() => ({}))
  mod.apply({ effect(fn) { state.cleanup = fn() } })
  return state
}

async function startConnected(state) {
  const controller = new AbortController()
  state.session = {
    callId: 'test',
    signal: controller.signal,
    localAudioStream: undefined,
    emit(kind, payload) { state.events.push({ kind, payload }) },
  }
  state.provider.start(state.session)
  await waitFor(() => state.events.some(e => e.kind === 'state' && e.payload.state === 'connected'))
}
function states(state) { return state.events.filter(e => e.kind === 'state').map(e => e.payload.state) }

// 1) Tap-to-talk -> local ASR -> the SAME sendText → TTS reply; no user caption injected.
{
  const state = boot()
  await startConnected(state)
  if (state.gumCalls !== 0) throw new Error('microphone must not be requested on start')
  await state.provider.beginTalk()
  const talking = state.events.find(e => e.kind === 'state' && e.payload.state === 'listening')
  if (!talking) throw new Error('talk start did not emit listening')
  if (state.gumCalls !== 1) throw new Error('microphone was not requested from talk start')
  state.provider.endTalk()
  await waitFor(() => state.chatPosts.length === 1 && state.events.some(e => e.kind === 'audio'))
  if (state.chatPosts[0].text !== '你好呀') throw new Error('voice transcript was not sent through the real chat route')
  if (!state.voicePayloads.length || !state.voicePayloads[0].size || !/^audio\//.test(state.voicePayloads[0].type || '')) throw new Error('recorded Blob was not sent to voice-input')
  if (state.ttsPosts.length !== 1) throw new Error('reply from voice input did not reach Breeze TTS')
  const audio = state.events.find(e => e.kind === 'audio')
  if (!audio || !audio.payload || !audio.payload.blob || audio.payload.blob.size < 1) throw new Error('reply audio event missing')
  if (states(state).includes('speaking') || !states(state).includes('thinking')) throw new Error('must wait for actual playback')
  state.provider.onPlayback('started')
  state.provider.onPlayback('playing')
  if (!states(state).includes('speaking')) throw new Error('reply did not enter speaking state')
  if (state.events.some(e => e.kind === 'caption' && e.payload.role === 'user')) throw new Error('voice transcript should not create a typed user caption in the center')
  state.provider.stop(); state.cleanup()
  await sleep(30)
  console.log('ok 1: talk -> voice-input -> chat -> Breeze TTS reply')
}

// 2) Releasing before permission resolves cancels the pending capture; no ASR / chat call.
{
  let release
  let streamPack
  const deferred = new Promise(resolve => { release = resolve })
  const state = boot({ getUserMedia: async () => { streamPack = makeStream(); return await deferred } })
  await startConnected(state)
  const pending = state.provider.beginTalk()
  await waitFor(() => state.gumCalls === 1)
  state.provider.endTalk()
  release(streamPack ? streamPack.stream : undefined)
  await pending
  await sleep(30)
  if (state.voicePayloads.length) throw new Error('cancelled talk should not upload audio')
  if (!states(state).includes('connected')) throw new Error('cancelled talk should restore connected')
  if (state.chatPosts.length) throw new Error('cancelled talk should not send a chat message')
  state.provider.stop(); state.cleanup()
  await sleep(30)
  console.log('ok 2: cancel while waiting for microphone restores connected without side effects')
}

// 3) Denied microphone is a visible notice and leaves text/channel usable; call stays connected.
{
  const state = boot({ getUserMedia: async () => { const e = new Error('denied'); e.name = 'NotAllowedError'; throw e } })
  await startConnected(state)
  await state.provider.beginTalk()
  await waitFor(() => state.events.some(e => e.kind === 'notice'))
  const notice = state.events.find(e => e.kind === 'notice').payload.message
  if (!/麦克风/.test(notice)) throw new Error('denied microphone notice is not readable')
  if (!states(state).includes('connected')) throw new Error('denied microphone should keep the call connected')
  if (state.voicePayloads.length) throw new Error('denied microphone should not upload audio')
  state.provider.stop(); state.cleanup()
  await sleep(30)
  console.log('ok 3: denied microphone shows a notice, keeps the call and text fallback')
}

// 4) Silence often comes back from ASR as a lone "."; never send that to her chat.
{
  const state = boot({ voiceText: '.' })
  await startConnected(state)
  await state.provider.beginTalk()
  state.provider.endTalk()
  await waitFor(() => state.events.some(e => e.kind === 'notice'))
  if (state.chatPosts.length) throw new Error('punctuation-only ASR must not reach the chat route')
  if (!states(state).includes('connected')) throw new Error('punctuation-only ASR should restore connected')
  state.provider.stop(); state.cleanup()
  await sleep(30)
  console.log('ok 4: silence punctuation is treated as "没听清", not sent to her')
}
// 5) Real microphone level gate: a zero-level capture is skipped before ASR/chat.
{
  const state = boot({ meterLevel: 0 })
  await startConnected(state)
  await state.provider.beginTalk()
  await sleep(40)
  state.provider.endTalk()
  await waitFor(() => state.events.some(e => e.kind === 'notice'))
  if (state.voicePayloads.length) throw new Error('zero-level microphone capture should not upload to ASR')
  if (state.chatPosts.length) throw new Error('zero-level microphone capture should not reach chat')
  if (!states(state).includes('connected')) throw new Error('zero-level microphone capture should restore connected')
  state.provider.stop(); state.cleanup()
  await sleep(30)
  console.log('ok 5: voice-level gate drops a zero-level recording before ASR/chat')
}
// 6) External camera bridge: opt-in start, subscribe snapshot, frame + presence, stop.
{
  const state = boot()
  const snaps = []
  state.provider.camera.subscribe(snapshot => snaps.push(snapshot))
  await state.provider.camera.start()
  await waitFor(() => snaps.some(s => s.state === 'ready') && snaps.some(s => s.frameUrl) && snaps.some(s => s.presence && s.presence.visible))
  if (!state.cameraCalls.includes('start')) throw new Error('camera start did not call the bridge')
  if (!state.cameraCalls.includes('presence') || !state.cameraCalls.includes('frame')) throw new Error('camera bridge did not poll presence/frames')
  const last = snaps[snaps.length - 1]
  if (!last.frameUrl || !last.presence || last.presence.nearness !== 'mid') throw new Error('camera snapshot not delivered')
  state.provider.camera.stop()
  await waitFor(() => snaps.some(s => s.state === 'idle'))
  if (!state.cameraCalls.includes('stop')) throw new Error('camera stop did not call the bridge')
  state.cleanup()
  await sleep(30)
  console.log('ok 6: camera bridge delivers presence + frame, keeps camera out of Fisharium network code')
}
console.log('provider voice-input tests passed')
