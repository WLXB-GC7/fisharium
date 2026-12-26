import { randomUUID, timingSafeEqual } from 'node:crypto'
import { lstat } from 'node:fs/promises'
import { savePath, startRuntime } from './runtime.js'
import { configure, complete } from './provider.js'

const route = '/api/fisharium/v1/newborn'
const codes = new Set(['STORE','EXISTS','MISSING','INSTALL','EXIT','PROTOCOL','TIMEOUT','KERNEL','INPUT','CONFIG','BUSY','SESSION','DENIED'])
function local(req) {
  const { host, origin } = req.headers
  const httpOrigin = (req.socket.encrypted ? 'https://' : 'http://') + host
  const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
  const httpSameOrigin = localHost && origin === httpOrigin
  // DSH Desktop's dsh-app:// fetch bridge forwards /api to WebServer with
  // Host 127.0.0.1:52011 and loops back through 127.0.0.1, but omits Origin.
  // The custom x-fisharium header still requires a
  // preflight from any cross-site browser page, so no-Origin is only
  // accepted for a loopback Host.
  const privateDesktopBridge = localHost && origin === undefined
  // DSH Desktop loads this UI from its dsh-app:// protocol and proxies
  // relative /api calls to this WebServer route. In that path the browser
  // sends Origin dsh-app://app and Host app. That is the desktop's own
  // same-origin context, not a remote caller.
  const desktopSameOrigin = host === 'app' && origin === 'dsh-app://app'
  return ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) &&
    (httpSameOrigin || desktopSameOrigin || privateDesktopBridge) &&
    !Object.keys(req.headers).some(k => /^(forwarded|x-forwarded-|x-real-ip)/i.test(k)) &&
    ['application/json','application/x-www-form-urlencoded'].includes(req.headers['content-type']) && req.headers['x-fisharium'] === '1'
}

async function body(req) {
  let raw = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 16384) throw Error('INPUT')
  }
  try {
    if (req.headers['content-type'] === 'application/x-www-form-urlencoded') {
      const fields = new URLSearchParams(raw)
      if (fields.size !== 4 || fields.get('op') !== 'configure' ||
          !['baseUrl','model','key'].every(k => fields.has(k))) throw Error('INPUT')
      return Object.fromEntries(fields)
    }
    const obj = JSON.parse(raw)
    if (typeof obj?.op === 'string') return obj
  } catch {}
  throw Error('INPUT')
}

function disconnect(s) {
  s.config = null
  s.modelRequest?.abort()
  return { configured: false }
}

export function registerNewborn(webServer) {
  let current, draining, disposed = false, lastExit = 'SESSION'
  function close(s, reason = 'SESSION') {
    if (!s || s !== current) return
    current = null
    lastExit = reason
    clearInterval(s.clock)
    disconnect(s)
    draining = s.rt.close()
    return draining
  }
  async function dispatch(req, data) {
    const { op, text } = data
    if (disposed) throw Error('EXIT')
    if (op === 'status') {
      try {
        await lstat(savePath())
        return { exists: true }
      } catch (err) {
        if (err.code === 'ENOENT') return { exists: false }
        throw Error('STORE')
      }
    }
    if (['create','resume','replace'].includes(op)) {
      if (op === 'replace' && data.confirm !== true) throw Error('INPUT')
      await draining
      if (disposed) throw Error('EXIT')
      if (current) throw Error('BUSY')
      const s = { token: randomUUID(), seen: Date.now(), busy: true }
      s.rt = startRuntime(code => close(s, code))
      current = s
      try {
        await s.rt.ready
        const { state, saved, warning } = await s.rt.request(op)
        if (current !== s) throw Error('EXIT')
        s.clock = setInterval(() => {
          if (Date.now() - s.seen > 90000) return close(s)
          if (!s.rt.busy) s.rt.request('tick').catch(err => close(s, err.message))
        }, 1000)
        s.busy = false
        return { session: s.token, state, saved, warning }
      } catch (err) {
        close(s)
        throw err
      }
    }
    const s = current
    if (!s) throw Error(lastExit)
    const token = req.headers['x-fish-session']
    if (typeof token !== 'string' || Buffer.byteLength(token) !== s.token.length ||
        !timingSafeEqual(Buffer.from(token), Buffer.from(s.token))) throw Error('SESSION')
    if (op === 'shutdown') { await close(s); return { closed: true } }
    s.seen = Date.now()
    if (op === 'disconnect') return disconnect(s)
    if (op === 'snapshot') {
      const { state, saved } = await s.rt.request(op)
      return { state, saved }
    }
    if (s.busy) throw Error('BUSY')
    if (op === 'configure') {
      s.config = configure(data)
      return { configured: true }
    }
    if (op !== 'feed' && op !== 'say') throw Error('INPUT')
    if (op === 'say' && (typeof text !== 'string' || !text.trim() || text.length > 2000 ||
        (s.config && text.includes(s.config.key)))) throw Error('INPUT')
    s.busy = true
    try {
      const { state, saved, messages } = await s.rt.request(op, op === 'say' ? text : undefined)
      if (!messages || !s.config) return { state, saved }
      const request = s.modelRequest = new AbortController()
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(30000)])
      try {
        const reply = await complete(s.config, messages, signal)
        if (s !== current) throw Error('EXIT')
        signal.throwIfAborted()
        return { state, saved, reply }
      } catch (err) {
        if (s !== current) throw Error('EXIT')
        if (request.signal.aborted) return { state, saved, modelError: 'DISCONNECTED' }
        if (signal.aborted) return { state, saved, modelError: 'UNCERTAIN' }
        return { state, saved, modelError: ['AUTH','RATE','UNCERTAIN'].includes(err.message) ? err.message : 'PROVIDER' }
      } finally { s.modelRequest = null }
    } catch (err) {
      if (err.message === 'STORE') close(s, 'STORE')
      throw err
    } finally { s.busy = false }
  }
  const unregister = webServer.register({
    kind: 'prefix', path: route,
    async handler(req, res) {
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.setHeader('cache-control', 'no-store')
      try {
        if (req.method !== 'POST' || !local(req) || ![route, '/', ''].includes(req.url)) {
          throw Error('DENIED')
        }
        res.end(JSON.stringify(await dispatch(req, await body(req))))
      } catch (err) {
        const error = codes.has(err.message) ? err.message : 'EXIT'
        res.statusCode = ({ DENIED:403, SESSION:403, INPUT:400, CONFIG:400, BUSY:409 })[error] || 503
        res.end(JSON.stringify({ error }))
      }
    }
  })
  return () => { disposed = true; close(current); unregister?.() }
}
