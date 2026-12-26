import { existsSync, readFileSync } from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'

/**
 * DSH Host half for @local/fisharium-call-lanwei.
 * A narrow same-origin bridge to the user's local chat server
 * (by default http://127.0.0.1:8899). It never reads files,
 * never writes recall records itself, never sees credentials, and is
 * loopback + same-origin + custom-header guarded. The actual /chat call
 * writes into the normal AstrBot conversation session, exactly as the
 * human-facing chat page does.
 */
const ROUTE = '/api/fisharium-call/lanwei'
const HEALTH_URL = 'http://127.0.0.1:8899/health'
const CHAT_URL = 'http://127.0.0.1:8899/chat'
const MAX_BODY = 16000
const MAX_TEXT = 4000
const HEALTH_TIMEOUT_MS = 7000
const CHAT_TIMEOUT_MS = 190000
const TTS_ROUTE = '/api/fisharium-call/lanwei/tts'
const AUDIO_ROUTE = '/api/fisharium-call/lanwei/audio'
const TRANSCRIBE_ROUTE = '/api/fisharium-call/lanwei/transcribe'
const VOICE_INPUT_ROUTE = '/api/fisharium-call/lanwei/voice-input'
const CAMERA_ROUTE = '/api/fisharium-call/lanwei/camera'
const PHOTO_ROUTE = '/api/fisharium-call/lanwei/photo'
const PHOTO_MAX_BODY = 4 * 1024 * 1024
const VOICE_INPUT_MAX = 4 * 1024 * 1024
const FFMPEG = process.env.FISHARIUM_FFMPEG || 'ffmpeg'
const handSession = randomUUID()
const CAMERA_BASE = 'http://127.0.0.1:' + (process.env.FISHARIUM_CAMERA_PORT || '8896')
const LOCAL_HAND_PYTHON = fileURLToPath(new URL('./.venv/Scripts/python.exe', import.meta.url))
const CAMERA_PYTHON = process.env.FISHARIUM_PYTHON || (existsSync(LOCAL_HAND_PYTHON) ? LOCAL_HAND_PYTHON : 'python')
const CAMERA_SCRIPT = fileURLToPath(new URL('./tools/camera_presence.py', import.meta.url))
const runFile = promisify(execFile)
let cameraChild = null
let cameraStarting = null
const TTS_TIMEOUT_MS = 65000
const TTS_MAX_TEXT = 360
// The user's existing AstrBot voice plugin already owns the Breeze Blue voice
// and key. Read them at request time for this local bridge; never copy a key
// into Fisharium's client bundle, logs, or the delivered docs.
// Set FISHARIUM_BREEZE_PLUGIN to your own local voice_on_demand/main.py.
// Never commit that file or its credentials.
const BREEZE_PLUGIN = process.env.FISHARIUM_BREEZE_PLUGIN || ''
const breezeCache = { at: 0, cfg: null }
const ttsCache = new Map()

function breezeConfig() {
  const now = Date.now()
  if (breezeCache.cfg && now - breezeCache.at < 30000) return breezeCache.cfg
  if (!BREEZE_PLUGIN) { breezeCache.at = now; breezeCache.cfg = null; return null }
  try {
    const source = readFileSync(BREEZE_PLUGIN, 'utf8')
    const grab = (name) => {
      const m = new RegExp('^\\s*' + name + '\\s*=\\s*["\']([^"\']+)["\']', 'm').exec(source)
      return m ? m[1] : ''
    }
    const cfg = { key: grab('BREEZE_KEY'), voice: grab('BREEZE_VOICE'), url: grab('BREEZE_URL') }
    if (cfg.key && cfg.voice && cfg.url) {
      breezeCache.cfg = cfg
      breezeCache.at = now
      return cfg
    }
  } catch (e) {}
  breezeCache.at = now
  breezeCache.cfg = null
  return null
}

function json(res, status, obj) {
  if (res.destroyed || res.writableEnded) return
  const body = Buffer.from(JSON.stringify(obj), 'utf8')
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': body.length,
    'cache-control': 'no-store',
  })
  res.end(body)
}

function isLoopback(req) {
  const addr = String(req.socket && req.socket.remoteAddress || '')
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1'
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try { return new URL(String(origin)).host === String(req.headers.host || '') } catch (e) { return false }
}

async function readBody(req) {
  let text = ''
  for await (const chunk of req) {
    text += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk)
    if (Buffer.byteLength(text, 'utf8') > MAX_BODY) throw Object.assign(new Error('request body too large'), { status: 413 })
  }
  return text
}

async function readBytes(req, max) {
  const parts = []
  let size = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buf.length
    if (size > max) throw Object.assign(new Error('audio too large'), { status: 413 })
    parts.push(buf)
  }
  return Buffer.concat(parts, size)
}

async function timedFetch(url, options, ms, owner) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), ms)
  owner.ctl = ctl
  try { return await fetch(url, Object.assign({}, options, { signal: ctl.signal })) }
  finally { clearTimeout(timer); if (owner.ctl === ctl) owner.ctl = null }
}

function stopCameraHelper() {
  const child = cameraChild
  cameraChild = null
  cameraStarting = null
  if (child && child.exitCode === null) { try { child.kill() } catch (e) {} }
}

async function startCameraHelper() {
  if (cameraChild && cameraChild.exitCode === null) return cameraChild
  if (cameraStarting) return cameraStarting
  cameraStarting = (async () => {
    const port = process.env.FISHARIUM_CAMERA_PORT || '8896'
    const child = spawn(CAMERA_PYTHON, [CAMERA_SCRIPT, '--port', port], { env: { ...process.env, FISHARIUM_HAND_SESSION:handSession }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    cameraChild = child
    let errText = ''
    let spawnFailure = ''
    child.stderr.on('data', chunk => { errText = (errText + String(chunk)).slice(-1600) })
    child.stdout.on('data', () => {})
    child.on('error', err => { spawnFailure = err && err.message ? String(err.message) : 'spawn error' })
    child.on('exit', () => { if (cameraChild === child) { cameraChild = null; cameraStarting = null } })
    const deadline = Date.now() + 12000
    while (Date.now() < deadline) {
      if (spawnFailure) throw new Error('camera helper failed: ' + spawnFailure)
      if (child.exitCode !== null) throw new Error('camera helper exited before ready' + (errText ? ': ' + errText.slice(-300) : ''))
      try {
        const ping = await fetch(CAMERA_BASE + '/health', { signal: AbortSignal.timeout(1000) })
        if (ping.ok) return child
      } catch (e) {}
      await new Promise(resolve => setTimeout(resolve, 150))
    }
    try { child.kill() } catch (e) {}
    throw new Error('camera helper did not become ready' + (errText ? ': ' + errText.slice(-300) : ''))
  })()
  try { return await cameraStarting }
  catch (e) { cameraStarting = null; stopCameraHelper(); throw e }
}

export const name = 'fisharium-call-lanwei'
export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }

        if (req.method === 'GET') {
          let upstream
          try { upstream = await timedFetch(HEALTH_URL, { method: 'GET' }, HEALTH_TIMEOUT_MS, owner) }
          catch (e) { json(res, 504, { ok: false, error: '本机聊天服务（8899）没有回应' }); return }
          let data = null
          try { data = await upstream.json() } catch (e) {}
          const ok = !!(upstream.ok && data && data.ok === true && data.astrbot === true)
          json(res, ok ? 200 : 502, ok ? { ok: true, chat: 'lanwei-8899' } : { ok: false, error: '本机聊天服务或 AstrBot 尚未就绪' })
          return
        }

        if (req.method !== 'POST') { res.setHeader('allow', 'GET, POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }

        let parsed
        try {
          const raw = await readBody(req)
          parsed = JSON.parse(raw || '{}')
        } catch (e) {
          json(res, e && e.status === 413 ? 413 : 400, { ok: false, error: e && e.status === 413 ? '消息太长' : '请求不是合法 JSON' })
          return
        }
        const text = String(parsed && parsed.text || '').trim()
        if (!text) { json(res, 400, { ok: false, error: '空消息' }); return }
        if (text.length > MAX_TEXT) { json(res, 400, { ok: false, error: '消息超过 4000 字' }); return }

        let upstream
        try {
          upstream = await timedFetch(CHAT_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json; charset=utf-8', accept: 'application/json' },
            body: JSON.stringify({ text }),
          }, CHAT_TIMEOUT_MS, owner)
        } catch (e) {
          if (res.destroyed) return
          json(res, 504, { ok: false, error: '等蓝尾回复超时（190 秒），这条可能已经写进她的聊天记录' })
          return
        }
        let data = null
        try { data = await upstream.json() } catch (e) {}
        if (!upstream.ok || !data || data.ok !== true) {
          json(res, 502, { ok: false, error: (data && data.error) ? String(data.error).slice(0, 250) : '本机聊天服务返回错误' })
          return
        }
        const bubbles = Array.isArray(data.bubbles) ? data.bubbles : []
        // Live /chat bubbles from ask_stream are assistant-side and usually omit role; the 8899 page treats missing role as her.
        const safe = bubbles.filter(b => b && (b.t === 'text' || b.t === 'media'))
          .map(b => ({ role: b.role === 'me' ? 'me' : 'her', t: b.t, v: typeof b.v === 'string' ? b.v : '', kind: b.kind || '', id: b.id || null, at: b.at || null }))
        json(res, 200, { ok: true, bubbles: safe })
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 300) : 'bridge error' })
      } finally {
        res.off('close', onClose)
      }
    },
  }), 'fisharium-call-lanwei: localhost 8899 chat bridge')

  // Phone camera "让她看看" bridge. The phone sends one bounded JPEG/PNG/WebP
  // data URL; this host half forwards it to the existing 8899 chat page's
  // upload + image-message path. No video stream, no file written by us.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: PHOTO_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
        let parsed
        try {
          const raw = await readBytes(req, PHOTO_MAX_BODY)
          parsed = JSON.parse(raw.toString('utf8') || '{}')
        } catch (e) {
          json(res, e && e.status === 413 ? 413 : 400, { ok: false, error: e && e.status === 413 ? '照片太大（上限 4MB 请求）' : '请求不是合法 JSON' })
          return
        }
        const image = String(parsed && parsed.image || '')
        const mm = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(image)
        if (!mm) { json(res, 400, { ok: false, error: '照片格式不对（要 jpeg/png/webp data URL）' }); return }
        let bytes
        try { bytes = Buffer.from(mm[2], 'base64') } catch (e) { json(res, 400, { ok: false, error: '照片解码失败' }); return }
        if (!bytes.length || bytes.length > 3 * 1024 * 1024) { json(res, 413, { ok: false, error: '照片太大或者为空（解码后上限 3MB）' }); return }
        const mime = 'image/' + mm[1]
        const ext = mm[1] === 'jpeg' ? 'jpg' : mm[1]
        const caption = String(parsed && parsed.text || '').trim().slice(0, 300)
        let up
        try {
          up = await timedFetch('http://127.0.0.1:8899/upload', {
            method: 'POST',
            headers: { 'content-type': mime, 'x-filename': 'phone-camera.' + ext, 'x-file-type': mime },
            body: bytes,
          }, 60000, owner)
        } catch (e) {
          if (!res.destroyed) json(res, 504, { ok: false, error: '本机聊天服务（8899）没有回应照片上传' })
          return
        }
        let ud = null
        try { ud = await up.json() } catch (e) {}
        if (!up.ok || !ud || ud.ok !== true || !ud.file || !ud.file.attachment_id) {
          json(res, 502, { ok: false, error: (ud && ud.error) ? String(ud.error).slice(0, 250) : '本机聊天服务没有收下这张照片' })
          return
        }
        const file = ud.file
        const text = caption || '（用手机摄像头刚拍到的一张，给你看看我现在看到的。）'
        const message = [
          { type: 'plain', text },
          { type: 'image', attachment_id: file.attachment_id, filename: file.filename || ('phone-camera.' + ext) },
        ]
        let upstream
        try {
          upstream = await timedFetch(CHAT_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json; charset=utf-8', accept: 'application/json' },
            body: JSON.stringify({ message }),
          }, CHAT_TIMEOUT_MS, owner)
        } catch (e) {
          if (!res.destroyed) json(res, 504, { ok: false, error: '等蓝尾回复超时（190 秒），这张图可能已经写进她的聊天记录' })
          return
        }
        let data = null
        try { data = await upstream.json() } catch (e) {}
        if (!upstream.ok || !data || data.ok !== true) {
          json(res, 502, { ok: false, error: (data && data.error) ? String(data.error).slice(0, 250) : '本机聊天服务返回错误' })
          return
        }
        const bubbles = Array.isArray(data.bubbles) ? data.bubbles : []
        const safe = bubbles.filter(b => b && (b.t === 'text' || b.t === 'media'))
          .map(b => ({ role: b.role === 'me' ? 'me' : 'her', t: b.t, v: typeof b.v === 'string' ? b.v : '', kind: b.kind || '', id: b.id || null, at: b.at || null }))
        json(res, 200, { ok: true, bubbles: safe, image: true })
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 300) : 'photo bridge error' })
      } finally {
        res.off('close', onClose)
      }
    },
  }), 'fisharium-call-lanwei: phone camera photo bridge')

  // Breeze Blue TTS bridge. Same local-only guard as the chat route; the key
  // stays in the existing AstrBot voice_on_demand configuration on disk.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: TTS_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
        let parsed
        try { parsed = JSON.parse((await readBody(req)) || '{}') } catch (e) { json(res, 400, { ok: false, error: '请求不是合法 JSON' }); return }
        const text = String(parsed && parsed.text || '').replace(/\s+/g, ' ').trim().slice(0, TTS_MAX_TEXT)
        if (!text) { json(res, 400, { ok: false, error: '空文本' }); return }
        const cfg = breezeConfig()
        if (!cfg) { json(res, 503, { ok: false, error: 'Breeze Blue 的 voice_on_demand 配置不可用' }); return }
        const cacheKey = createHash('sha256').update(cfg.voice + '\n' + text).digest('hex')
        let audio = ttsCache.get(cacheKey)
        let contentType = 'audio/mpeg'
        if (!audio) {
          let upstream
          try {
            upstream = await timedFetch(cfg.url + cfg.voice, {
              method: 'POST',
              headers: { 'content-type': 'application/json', authorization: 'Bearer ' + cfg.key },
              body: JSON.stringify({ text }),
            }, TTS_TIMEOUT_MS, owner)
          } catch (e) {
            if (res.destroyed) return
            json(res, 504, { ok: false, error: 'Breeze Blue 语音合成超时或网络不可达' })
            return
          }
          if (!upstream.ok) {
            json(res, 502, { ok: false, error: 'Breeze Blue 语音合成失败：HTTP ' + upstream.status })
            return
          }
          try { audio = Buffer.from(await upstream.arrayBuffer()) } catch (e) { audio = null }
          if (!audio || !audio.length) { json(res, 502, { ok: false, error: 'Breeze Blue 返回了空音频' }); return }
          contentType = upstream.headers.get('content-type') || 'audio/mpeg'
          ttsCache.set(cacheKey, audio)
          if (ttsCache.size > 24) ttsCache.delete(ttsCache.keys().next().value)
        }
        if (res.destroyed) return
        res.writeHead(200, {
          'content-type': contentType,
          'content-length': audio.length,
          'cache-control': 'no-store',
        })
        res.end(audio)
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 200) : 'tts bridge error' })
      } finally {
        res.off('close', onClose)
      }
    },
  }), 'fisharium-call-lanwei: Breeze Blue TTS for her real replies')

  // Native voice bubbles from AstrBot (voice_on_demand may choose reply_in_voice
  // and return a record instead of text). Proxy them from the same 8899 service.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: AUDIO_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        if (req.method !== 'GET') { res.setHeader('allow', 'GET'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
        let id = ''
        try { id = String(new URL(req.url || '', 'http://127.0.0.1').searchParams.get('id') || '') } catch (e) {}
        if (!id) { json(res, 400, { ok: false, error: '缺语音附件 id' }); return }
        let upstream
        try { upstream = await timedFetch('http://127.0.0.1:8899/media?id=' + encodeURIComponent(id), { method: 'GET' }, 60000, owner) }
        catch (e) { if (!res.destroyed) json(res, 504, { ok: false, error: '本机聊天语音附件取不到' }); return }
        const ct = String(upstream.headers.get('content-type') || 'application/octet-stream')
        if (!upstream.ok || !/^audio\//i.test(ct)) { json(res, 502, { ok: false, error: '本机聊天没有返回语音' }); return }
        let audio
        try { audio = Buffer.from(await upstream.arrayBuffer()) } catch (e) { audio = null }
        if (!audio || !audio.length) { json(res, 502, { ok: false, error: '语音附件为空' }); return }
        if (res.destroyed) return
        res.writeHead(200, { 'content-type': ct, 'content-length': audio.length, 'cache-control': 'no-store' })
        res.end(audio)
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 200) : 'audio bridge error' })
      } finally { res.off('close', onClose) }
    },
  }), 'fisharium-call-lanwei: her native Breeze voice bubble')

  // Local SenseVoice transcript for a native voice bubble so the center caption
  // can still show what she actually said. 8899 owns the authenticated download.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: TRANSCRIBE_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
        let parsed
        try { parsed = JSON.parse((await readBody(req)) || '{}') } catch (e) { json(res, 400, { ok: false, error: '请求不是合法 JSON' }); return }
        const id = String(parsed && parsed.id || '').trim()
        if (!id) { json(res, 400, { ok: false, error: '缺语音附件 id' }); return }
        let upstream
        try {
          upstream = await timedFetch('http://127.0.0.1:8899/asr', {
            method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ id }),
          }, 130000, owner)
        } catch (e) { if (!res.destroyed) json(res, 504, { ok: false, error: '本机语音转写超时' }); return }
        let data = null
        try { data = await upstream.json() } catch (e) {}
        if (!upstream.ok || !data || data.ok !== true) {
          json(res, 502, { ok: false, error: data && data.error ? String(data.error).slice(0, 200) : '本机语音转写失败' })
          return
        }
        json(res, 200, { ok: true, text: String(data.text || '').slice(0, 1200) })
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 200) : 'transcribe bridge error' })
      } finally { res.off('close', onClose) }
    },
  }), 'fisharium-call-lanwei: local transcript for native voice bubbles')

  // Push-to-talk input from the browser. MediaRecorder produces WebM/Opus;
  // ffmpeg turns that into the 16 kHz mono WAV 8898/SenseVoice expects.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: VOICE_INPUT_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      let tmpDir = null
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
        const mime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
        if (!/^audio\//.test(mime)) { json(res, 415, { ok: false, error: '需要 audio/* 录音数据' }); return }
        let raw
        try { raw = await readBytes(req, VOICE_INPUT_MAX) } catch (e) {
          json(res, e && e.status === 413 ? 413 : 400, { ok: false, error: e && e.status === 413 ? '这段录音太长（上限 4MB）' : '录音读取失败' })
          return
        }
        if (!raw.length) { json(res, 400, { ok: false, error: '空录音' }); return }
        tmpDir = await mkdtemp(join(tmpdir(), 'fisharium-voice-in-'))
        const inPath = join(tmpDir, 'voice-in.bin')
        const wavPath = join(tmpDir, 'voice-in.wav')
        await writeFile(inPath, raw)
        try {
          await runFile(FFMPEG, [
            '-hide_banner', '-loglevel', 'error', '-y', '-i', inPath,
            '-vn', '-ac', '1', '-ar', '16000', '-sample_fmt', 's16', '-f', 'wav', wavPath,
          ], { timeout: 30000, windowsHide: true })
        } catch (e) {
          if (!res.destroyed) json(res, 422, { ok: false, error: '浏览器录音转 WAV 失败（可能没录到声音）' })
          return
        }
        const wav = await readFile(wavPath)
        let upstream
        try {
          upstream = await timedFetch('http://127.0.0.1:8898/asr', {
            method: 'POST', headers: { 'content-type': 'audio/wav' }, body: wav,
          }, 130000, owner)
        } catch (e) { if (!res.destroyed) json(res, 504, { ok: false, error: '本机语音识别没有回应' }); return }
        let data = null
        try { data = await upstream.json() } catch (e) {}
        if (!upstream.ok || !data || data.ok !== true) {
          json(res, 502, { ok: false, error: data && data.error ? String(data.error).slice(0, 200) : '本机语音识别失败' })
          return
        }
        if (!res.destroyed) json(res, 200, { ok: true, text: String(data.text || '').slice(0, 2000) })
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 200) : 'voice input bridge error' })
      } finally {
        res.off('close', onClose)
        if (tmpDir) await rm(tmpDir, { recursive: true, force: true }).catch(() => {})
      }
    },
  }), 'fisharium-call-lanwei: push-to-talk voice input (WebM to WAV to local ASR)')

  // The DSH webview intentionally permits only the microphone, not the camera.
  // For the user-requested local presence feature, this bridge starts a small
  // loopback-only Python/OpenCV helper on demand. Images never leave this PC.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: CAMERA_ROUTE,
    auth: 'anonymous',
    handler: async (req, res) => {
      const owner = { ctl: null }
      const onClose = () => { try { if (owner.ctl) owner.ctl.abort() } catch (e) {} }
      res.on('close', onClose)
      try {
        if (!isLoopback(req)) { json(res, 403, { ok: false, error: 'loopback only' }); return }
        if (!sameOrigin(req)) { json(res, 403, { ok: false, error: 'same-origin only' }); return }
        if (String(req.headers['x-dsh-fisharium-call'] || '') !== 'lanwei-real') { json(res, 403, { ok: false, error: 'missing call bridge header' }); return }
        const op = new URL(req.url || '', 'http://127.0.0.1').searchParams.get('op') || ''
        if (op === 'start') {
          if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
          try { await startCameraHelper() }
          catch (e) { json(res, 503, { ok: false, code: 'helper', error: e && e.message ? String(e.message).slice(0, 300) : 'camera helper failed' }); return }
          let upstream
          try { upstream = await timedFetch(CAMERA_BASE + '/start', { method: 'POST' }, 15000, owner) }
          catch (e) { if (!res.destroyed) json(res, 504, { ok: false, code: 'camera', error: 'camera helper did not answer /start' }); return }
          let data = null
          try { data = await upstream.json() } catch (e) {}
          if (!upstream.ok || !data || data.ok !== true) {
            json(res, 503, { ok: false, code: 'camera', error: data && data.error ? String(data.error).slice(0, 250) : 'camera could not be opened' })
            return
          }
          json(res, 200, { ok: true, running: true })
          return
        }
        if (op === 'stop') {
          if (req.method !== 'POST') { res.setHeader('allow', 'POST'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
          if (cameraChild) {
            try { await timedFetch(CAMERA_BASE + '/stop', { method: 'POST' }, 3000, owner) } catch (e) {}
            stopCameraHelper()
          }
          json(res, 200, { ok: true, running: false })
          return
        }
        if (op === 'hand' || op === 'hand-off') {
          if (req.method !== 'POST' || !cameraChild || cameraChild.exitCode !== null) { json(res, 403, {error:true}); return }
          try {
            const upstream = await timedFetch(CAMERA_BASE + '/' + op, {
              method:'POST', headers:{'x-local-gesture':handSession}
            }, 400, owner)
            if (!upstream.ok) throw new Error('inactive')
            const packet = await upstream.json()
            res.setHeader('Cache-Control','no-store')
            json(res, 200, packet)
          } catch { if (!res.destroyed) json(res, 503, {error:true}) }
          return
        }

        if (op === 'presence') {
          if (req.method !== 'GET') { res.setHeader('allow', 'GET'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
          if (!cameraChild || cameraChild.exitCode !== null) {
            json(res, 200, { ok: true, running: false, visible: false, nearness: '', centered: false, light: '', motion: false, mode: 'none', faces: 0, updatedAt: 0 })
            return
          }
          let upstream
          try { upstream = await timedFetch(CAMERA_BASE + '/presence', { method: 'GET' }, 3000, owner) }
          catch (e) { json(res, 200, { ok: true, running: false, visible: false, nearness: '', centered: false, light: '', motion: false, mode: 'none', faces: 0, updatedAt: 0, error: 'camera helper offline' }); return }
          let data = null
          try { data = await upstream.json() } catch (e) {}
          if (!upstream.ok || !data || data.ok !== true) {
            json(res, 502, { ok: false, error: 'camera presence helper returned an error' })
            return
          }
          json(res, 200, data)
          return
        }
        if (op === 'frame') {
          if (req.method !== 'GET') { res.setHeader('allow', 'GET'); json(res, 405, { ok: false, error: 'method not allowed' }); return }
          if (!cameraChild || cameraChild.exitCode !== null) { json(res, 503, { ok: false, error: 'camera is not running' }); return }
          let upstream
          try { upstream = await timedFetch(CAMERA_BASE + '/frame.jpg', { method: 'GET' }, 3000, owner) }
          catch (e) { json(res, 504, { ok: false, error: 'camera frame helper did not answer' }); return }
          const ct = String(upstream.headers.get('content-type') || '')
          if (!upstream.ok || !ct.startsWith('image/')) { json(res, 503, { ok: false, error: 'camera has no frame yet' }); return }
          let frame
          try { frame = Buffer.from(await upstream.arrayBuffer()) } catch (e) { frame = null }
          if (!frame || !frame.length) { json(res, 503, { ok: false, error: 'empty camera frame' }); return }
          if (res.destroyed) return
          res.writeHead(200, { 'content-type': ct, 'content-length': frame.length, 'cache-control': 'no-store' })
          res.end(frame)
          return
        }
        json(res, 400, { ok: false, error: 'unknown camera op (use start, stop, presence, frame)' })
      } catch (e) {
        if (!res.destroyed) json(res, 500, { ok: false, error: e && e.message ? String(e.message).slice(0, 200) : 'camera bridge error' })
      } finally { res.off('close', onClose) }
    },
  }), 'fisharium-call-lanwei: local camera presence bridge')

  ctx.effect(() => () => stopCameraHelper(), 'fisharium-call-lanwei: stop local camera helper')
}
