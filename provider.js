import https from 'node:https'
import { lookup } from 'node:dns'
import { isIP, BlockList } from 'node:net'

const blocked = new BlockList()
for (const [address, bits] of [
  ['0.0.0.0',8], ['10.0.0.0',8], ['100.64.0.0',10], ['127.0.0.0',8],
  ['169.254.0.0',16], ['172.16.0.0',12], ['192.0.0.0',24], ['192.0.2.0',24],
  ['192.88.99.0',24], ['192.168.0.0',16], ['198.18.0.0',15], ['198.51.100.0',24],
  ['203.0.113.0',24], ['224.0.0.0',3], ['168.63.129.16',32]
]) blocked.addSubnet(address, bits)

// Resolve at connect time, returning only the checked IPv4 address to TLS.
function publicLookup(host, options, callback) {
  lookup(host, 4, (err, address) => {
    if (err || isIP(address) !== 4 || blocked.check(address)) return callback(Error('DNS'))
    callback(null, address, 4)
  })
}

export function configure({ baseUrl, model, key }) {
  if (typeof baseUrl !== 'string' || baseUrl.length > 512 ||
      typeof model !== 'string' || !model.trim() || model.length > 160 ||
      typeof key !== 'string' || !/^[!-~]{1,2048}$/.test(key)) throw Error('CONFIG')
  let url
  try { url = new URL(baseUrl) } catch { throw Error('CONFIG') }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
      isIP(url.hostname) || !url.hostname.includes('.') || url.hostname.includes(':') ||
      /(^|\.)localhost\.?$/.test(url.hostname)) throw Error('CONFIG')
  url.pathname = url.pathname.replace(/\/+$/, '')
  if (!url.pathname.endsWith('/chat/completions'))
    url.pathname = url.pathname.replace(/\/$/, '') + '/chat/completions'
  return { url, model: model.trim(), key }
}

export function complete({ url, key, model }, messages, signal) {
  if (signal.aborted) return Promise.reject(Error('UNCERTAIN'))
  let onAbort
  return new Promise((resolve, reject) => {
    const fail = () => reject(Error(signal.aborted ? 'UNCERTAIN' : 'PROVIDER'))
    // HTTPS owns socket cancellation. Settle even if the transport delays its error.
    onAbort = fail
    signal.addEventListener('abort', onAbort, { once: true })
    const req = https.request(url, {
      method: 'POST', agent: false, lookup: publicLookup, family: 4, signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }
    }, res => {
      res.on('error', fail)
      if (signal.aborted) return res.destroy()
      if (res.statusCode !== 200) {
        reject(Error(({401:'AUTH',403:'AUTH',429:'RATE'})[res.statusCode] || 'PROVIDER'))
        res.destroy()
        return
      }
      const chunks = []
      let bytes = 0
      res.on('data', chunk => {
        bytes += chunk.length
        if (bytes > 128 * 1024) { fail(); res.destroy(); return }
        chunks.push(chunk)
      })
      res.on('end', () => {
        try {
          const value = JSON.parse(Buffer.concat(chunks).toString('utf8')).choices[0].message.content
          if (typeof value !== 'string' || !value.trim() || value.includes(key)) return fail()
          resolve(value.trim().slice(0, 8000))
        } catch { fail() }
      })
    })
    req.on('error', fail)
    req.end(JSON.stringify({ model, messages, max_tokens: 512, temperature: 0.8 }))
  }).finally(() => signal.removeEventListener('abort', onAbort))
}
