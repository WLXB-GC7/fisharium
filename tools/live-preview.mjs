// Development shell for the actual plugin routes. No file browser or gateway.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { apply } from '../index.js'

export async function preview() {
  const routes = [], effects = []
  apply({ effect: fn => effects.push(fn()), webServer: { register(route) {
    routes.push(route)
    return () => routes.splice(routes.indexOf(route), 1)
  } } })
  const html = readFileSync(new URL('../demo/index.html', import.meta.url), 'utf8')
    .replace('window.__FISHARIUM_DEMO__ = true', 'window.__FISHARIUM_DEMO__ = false')
  const assets = ['/client.js','/vendor/react.production.min.js','/vendor/react-dom.production.min.js']
  const server = createServer((req,res) => {
    if (req.headers.host !== '127.0.0.1:' + server.address().port) return res.writeHead(403).end()
    const route = routes.find(r => req.url.startsWith(r.path))
    if (route) return route.handler(req,res)
    res.setHeader('cache-control','no-store')
    res.setHeader('content-security-policy',"frame-ancestors 'none'; connect-src 'self'")
    if (req.url === '/') return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html)
    if (!assets.includes(req.url)) return res.writeHead(404).end()
    const path = (req.url === '/client.js' ? '..' : '../demo') + req.url
    res.writeHead(200,{'content-type':'text/javascript'}).end(readFileSync(new URL(path,import.meta.url)))
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  return { origin:'http://127.0.0.1:' + server.address().port, close() {
    for (const dispose of effects) dispose()
    server.close()
    server.closeAllConnections()
  } }
}

if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  const app = await preview()
  console.log(app.origin)
  process.once('SIGINT', app.close)
  process.once('SIGTERM', app.close)
}
