/**
 * Fisharium 鱼境 — Host half.
 *
 * The shell renders through the DSH Client module loader (sidebar.panellist +
 * main slots) and reads optional state through the in-page
 * `window.Fisharium.registerAdapter()` seam. It never reads the main project's
 * live state.
 *
 * Newborn sessions use a separate, loopback-only route. A media route is needed for the mobile/narrow view: its pet clips must
 * be same-origin media URLs, because the DSH Mobile gateway's CSP allows media
 * only from 'self' (a data:/blob: video is blocked there). This serves the
 * package's own `assets/media/*.webm|webp|jpg|png` files read-only, behind the
 * normal authenticated WebServer route. No state, user files or credentials.
 */
import { registerNewborn } from './whiteboard.js'
import { createReadStream, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const name = 'fisharium'
export const inject = ['webServer']

const MEDIA_ROUTE = '/api/fisharium/media'
const MEDIA_DIR = new URL('./assets/media/', import.meta.url)
const TYPES = { webm: 'video/webm', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }

export function apply(ctx) {
  ctx.effect(() => registerNewborn(ctx.webServer))
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: MEDIA_ROUTE,
    handler(request, response) {
      try {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' })
          response.end('method not allowed')
          return
        }
        let pathname = ''
        try { pathname = new URL(String(request.url || '/'), 'http://fisharium.local').pathname } catch (e) { pathname = '' }
        // Some prefix routers hand the handler the path with the prefix still
        // attached, others hand it the remainder. Accept both shapes.
        const raw = pathname.startsWith(MEDIA_ROUTE + '/')
          ? pathname.slice(MEDIA_ROUTE.length + 1)
          : pathname.replace(/^\/+/, '')
        let name = ''
        try { name = decodeURIComponent(raw) } catch (e) { name = '' }
        if (!name || name.includes('/') || name.includes('\\') || name.includes('..')) {
          response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('not found')
          return
        }
        const ext = (name.split('.').pop() || '').toLowerCase()
        if (!Object.prototype.hasOwnProperty.call(TYPES, ext)) {
          response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('not found')
          return
        }
        let file, stat
        try {
          file = fileURLToPath(new URL(name, MEDIA_DIR))
          stat = statSync(file)
        } catch (e) {
          response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('not found')
          return
        }
        if (!stat.isFile()) { response.writeHead(404); response.end(); return }
        const headers = {
          'content-type': TYPES[ext],
          'accept-ranges': 'bytes',
          'cache-control': 'private, max-age=3600',
          'x-content-type-options': 'nosniff',
        }
        const range = typeof request.headers.range === 'string' ? request.headers.range : ''
        const m = /^bytes=(\d*)-(\d*)$/.exec(range)
        if (m && (m[1] || m[2])) {
          let start = m[1] ? Number(m[1]) : 0
          let end = m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1
          if (!m[1] && m[2]) { start = Math.max(0, stat.size - Number(m[2])); end = stat.size - 1 }
          if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= stat.size) {
            response.writeHead(416, { 'content-range': 'bytes */' + stat.size })
            response.end()
            return
          }
          response.writeHead(206, Object.assign({}, headers, {
            'content-range': 'bytes ' + start + '-' + end + '/' + stat.size,
            'content-length': String(end - start + 1),
          }))
          if (request.method === 'HEAD') { response.end(); return }
          createReadStream(file, { start, end }).pipe(response)
          return
        }
        response.writeHead(200, Object.assign({}, headers, { 'content-length': String(stat.size) }))
        if (request.method === 'HEAD') { response.end(); return }
        createReadStream(file).pipe(response)
      } catch (e) {
        try {
          if (!response.headersSent) response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
          response.end('media error')
        } catch (err) {}
      }
    },
  }), 'fisharium: read-only media for the mobile view')
}
