import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import https from 'node:https'
import dns from 'node:dns'
import fs from 'node:fs'
import os from 'node:os'
import { join } from 'node:path'
import childProcess from 'node:child_process'
import { EventEmitter } from 'node:events'
import { syncBuiltinESMExports } from 'node:module'
import { configure, complete } from '../provider.js'
import { registerNewborn } from '../whiteboard.js'
import { PassThrough } from 'node:stream'
import { preview } from './live-preview.mjs'
import { savePath, startRuntime } from '../runtime.js'

// Resolve developer settings before isolating both host and child from real saves.
const localConfig = join(os.homedir(), '.dsh', 'fisharium-runtime.json')
if (fs.existsSync(localConfig)) {
  const local = JSON.parse(fs.readFileSync(localConfig,'utf8'))
  for (const key of ['FISHARIUM_ROOT','FISHARIUM_PYTHON'])
    if (local[key]) process.env[key] ||= local[key]
}
const sandbox = fs.mkdtempSync(join(os.tmpdir(),'fish-live-'))
process.env.HOME = process.env.USERPROFILE = sandbox
assert.equal(os.homedir(),sandbox)
let app = await preview()
const secret = process.argv.includes('--browser') ? 'mock-only-browser' : randomUUID()
let count = 0, session = '', answer = '小鱼挥鳍'
const browser = process.argv.includes('--browser')
const original = https.request
let delayed
https.request = (url, opts, done) => {
  assert.equal(url.href,'https://example.invalid/v1/chat/completions')
  assert.ok(opts.headers.Authorization === 'Bearer ' + secret)
  const req = new PassThrough()
  req.on('data', raw => {
    const payload = JSON.parse(raw)
    assert.equal(payload.model,'stub')
    assert.ok(!raw.toString().includes(secret))
    assert.equal(payload.messages[1].content,'你好')
    assert.ok(payload.messages[0].content.includes('tokens_heard'))
    count++
    const res = new PassThrough()
    res.statusCode = answer === 'reject' ? 401 : 200
    const finish = () => {
      done(res)
      res.end(JSON.stringify({ choices:[{ message:{ content: answer === 'reject' ? secret : answer } }] }))
    }
    if (delayed) delayed({ signal:opts.signal, finish, res })
    else setTimeout(finish, browser && count === 2 ? 1200 : 150)
  })
  return req
}
async function post(op, extra = {}, headers = {}) {
  const res = await fetch(app.origin + '/api/fisharium/v1/newborn', {
    method:'POST', headers:{...(op === 'create' ? {} : {origin:app.origin}), 'content-type':'application/json',
      'x-fisharium':'1','x-fish-session':session,...headers}, body:JSON.stringify({op,...extra})
  })
  const raw = await res.text()
  assert.ok(!raw.includes(secret))
  return JSON.parse(raw)
}

try {
  if (browser) {
    console.log(app.origin)
    // The browser runner signals completion on stdin.
    await new Promise(resolve => process.stdin.once('data',resolve))
  } else {
    await testProvider()
    await testHeaders()
    testRuntime()
    if ((process.env.FISHARIUM_PYTHON && process.env.FISHARIUM_ROOT) || fs.existsSync(localConfig)) {
      const timed = startRuntime(() => {},1)
      await assert.rejects(timed.ready,/TIMEOUT/)
      const first = await post('create')
      assert.ok(first.session,first.error)
      session = first.session
      assert.equal(first.state.registry_implemented_count,34)
      assert.equal(first.state.registry_module_count,34)
      assert.equal(first.state.direct,5)
      const reads = await Promise.all([post('snapshot'),post('snapshot'),post('snapshot')])
      assert.ok(reads.every(r => r.state.tokens_heard === 0))
      assert.equal((await post('snapshot',{}, {'x-fish-session':'wrong'})).error,'SESSION')
      assert.equal((await post('create')).error,'BUSY')
      assert.equal((await post('say',{text:'你好'})).state.tokens_heard,2)
      assert.equal(count,0)
      assert.ok((await post('feed')).state.ticks >= 3)
      const config = {baseUrl:'https://example.invalid/v1', model:'stub', key:secret}
      for (const baseUrl of ['http://example.invalid','https://127.0.0.1','https://u:p@example.invalid'])
        assert.equal((await post('configure',{...config,baseUrl})).error,'CONFIG')
      assert.ok((await post('configure',config)).configured)
      const say = () => post('say',{text:'你好'})
      const pair = await Promise.all([say(),say()])
      assert.ok(pair.some(r => r.reply === answer) && pair.some(r => r.error === 'BUSY'))
      assert.equal((await post('snapshot')).state.tokens_heard,4)
      answer = 'reject'
      assert.equal((await say()).modelError,'AUTH')
      answer = secret
      assert.equal((await say()).modelError,'PROVIDER')
      // Deliberately deliver a valid late reply despite the abort signal.
      const started = new Promise(resolve => { delayed = resolve })
      answer = 'late reply'
      const pending = say()
      const flight = await Promise.race([started,pending.then(() => assert.fail('Model never started'))])
      delayed = null
      assert.equal((await post('disconnect', {}, {'x-fish-session': 'x'.repeat(36)})).error,'SESSION')
      assert.equal(flight.signal.aborted,false)
      assert.deepEqual(await post('disconnect'),{configured:false})
      assert.equal(flight.signal.aborted,true)
      const before = (await post('snapshot')).state
      let timer
      const deadline = new Promise((_,reject) => {
        timer = setTimeout(() => reject(Error('Disconnect waited for upstream')),2000)
      })
      const cancelled = await Promise.race([pending,deadline]).finally(() => clearTimeout(timer))
      assert.equal(cancelled.modelError,'DISCONNECTED')
      assert.equal(cancelled.reply,undefined)
      assert.equal(cancelled.state.tokens_heard,before.tokens_heard)
      assert.equal((await say()).reply,undefined)
      assert.equal(count,4)
      assert.ok((await post('snapshot')).state.ticks > before.ticks)
      assert.ok((await post('configure',config)).configured)
      flight.finish()
      assert.ok(flight.res.destroyed)
      answer = 'new connection'
      assert.equal((await say()).reply,answer)
      assert.equal(count,5)
      assert.ok((await post('shutdown')).closed)
      assert.equal((await post('snapshot')).error,'SESSION')
      app.close()
      app = await preview()
      assert.deepEqual(await post('status'), {exists:true})
      const bytes = fs.readFileSync(savePath())
      for (const value of [secret, 'example.invalid', '小鱼挥鳍', answer]) assert.ok(!bytes.includes(value))
      assert.equal((await post('create')).error, 'EXISTS')
      assert.equal((await post('replace')).error, 'INPUT')
      assert.deepEqual(fs.readFileSync(savePath()), bytes)
      const resumed = await post('resume')
      assert.ok(resumed.saved, resumed.error)
      session = resumed.session
      assert.equal(resumed.state.tokens_heard, before.tokens_heard + 4)
      assert.ok(resumed.state.ticks >= before.ticks + 2)
      assert.equal((await say()).reply, undefined)
      assert.equal(count,5)
      await post('shutdown')
      const fresh = await post('replace',{confirm:true})
      assert.equal(fresh.state.tokens_heard,0)
      session = fresh.session
      await post('shutdown')
      fs.writeFileSync(savePath(),'v0')
      const fallback = await post('resume')
      assert.equal(fallback.warning,'DAMAGED')
      assert.equal(fallback.state.ticks,1)
      session = fallback.session
      const heard = (await say()).state.tokens_heard
      const now = Date.now
      try {
        Date.now = () => now() + 91000
        await new Promise(resolve => setTimeout(resolve,1250))
      } finally { Date.now = now }
      assert.equal((await post('snapshot')).error, 'SESSION')
      const afterTimeout = await post('resume')
      assert.equal(afterTimeout.state.tokens_heard, heard)
      session = afterTimeout.session
      await post('shutdown')
      console.log('Live host, real Python and mock HTTPS passed')
    } else console.log('Host guard passed. Set FISHARIUM_ROOT and FISHARIUM_PYTHON for kernel integration.')
  }
} finally {
  https.request = original
  app.close()
  fs.rmSync(sandbox,{recursive:true,force:true,maxRetries:10})
}

async function testProvider() {
  const input = { baseUrl:'https://example.invalid/v1/', model:' stub ', key:secret }
  const config = configure(input)
  assert.equal(config.url.href,'https://example.invalid/v1/chat/completions')
  assert.equal(configure({...input,baseUrl:config.url.href}).url.href,config.url.href)
  assert.equal(config.model,'stub')
  for (const baseUrl of [null,'bad','http://example.invalid','https://user:pass@example.invalid',
    'https://example.invalid/?q=1','https://example.invalid/#x','https://localhost.',
    'https://api.localhost','https://single','https://127.1','https://[::1]','https://8.8.8.8',
    'https://example.invalid/' + 'x'.repeat(512)])
    assert.throws(() => configure({...input,baseUrl}),/^Error: CONFIG$/)
  for (const key of [null,123,'','a b','x\r\ny','x\n','鱼','x'.repeat(2049)])
    assert.throws(() => configure({...input,key}),/^Error: CONFIG$/)
  const saved = { lookup:dns.lookup, request:https.request }
  let address, options, res, calls = 0, status = 200, chunks = []
  try {
    dns.lookup = (host,family,cb) => {
      assert.equal(host,'example.invalid')
      assert.equal(family,4)
      cb(address ? null : Error('failure'),address,4)
    }
    syncBuiltinESMExports()
    https.request = (url,opts,done) => {
      calls++
      options = opts
      const req = new PassThrough()
      req.on('data', () => {
        res = new PassThrough()
        res.statusCode = status
        res.headers = {location:'https://other.invalid/'}
        done(res)
        for (const chunk of chunks) if (!res.destroyed) res.write(chunk)
        if (!res.destroyed) res.end()
      })
      return req
    }
    const send = () => complete(config,[],new AbortController().signal)
    const payload = Buffer.from(JSON.stringify({choices:[{message:{content:'鱼'}}]}))
    const padding = Buffer.alloc(128 * 1024 - payload.length,32)
    const split = payload.indexOf('鱼') + 1
    chunks = [payload.subarray(0,split),payload.subarray(split),padding]
    assert.equal(await send(),'鱼')
    assert.equal(options.family,4)
    assert.equal(options.agent,false)
    const resolve = () => new Promise((ok,fail) => options.lookup('example.invalid',{},
      (err,ip,family) => err ? fail(err) : ok([ip,family])))
    for (address of [undefined,'127.0.0.1','127.2.3.4','10.1.2.3','172.31.255.1','192.168.1.2',
      '169.254.169.254','100.64.1.2','0.0.0.0','::1','::ffff:127.0.0.1'])
      await assert.rejects(resolve(),/^Error: DNS$/)
    address = '8.8.8.8'
    assert.deepEqual(await resolve(),[address,4])
    chunks.push(Buffer.from(' '))
    await assert.rejects(send(),/^Error: PROVIDER$/)
    assert.ok(res.destroyed)
    for (status of [301,302,303,307,308]) {
      const before = calls
      await assert.rejects(send(),/^Error: PROVIDER$/)
      assert.equal(calls,before+1)
      assert.ok(res.destroyed)
    }
  } finally {
    dns.lookup = saved.lookup
    https.request = saved.request
    syncBuiltinESMExports()
  }
  console.log('Provider URL/key, DNS, redirect and 128 KiB response tests passed')
}

async function testHeaders() {
  let route
  const dispose = registerNewborn({register(r) { route = r }})
  async function check(headers, allowed, remoteAddress = '127.0.0.1', payload='{"op":"snapshot"}') {
    const req = new PassThrough()
    req.method = 'POST'
    req.url = route.path
    req.headers = {host:'127.0.0.1:52011','x-fisharium':'1','content-type':'application/json',...headers}
    req.socket = {remoteAddress}
    req.end(payload)
    const res = {setHeader(){},end(raw){ this.body = JSON.parse(raw) }}
    await route.handler(req,res)
    if (allowed === 'INPUT') {
      assert.equal(res.statusCode,400)
      assert.deepEqual(res.body,{error:'INPUT'})
      return
    }
    assert.equal(res.statusCode,403)
    // No session exists. SESSION proves the request passed the origin gate.
    assert.deepEqual(res.body,{error:allowed ? 'SESSION' : 'DENIED'})
  }
  try {
    await check({},true)
    const form = {'content-type':'application/x-www-form-urlencoded'}
    const config = 'op=configure&model=stub&baseUrl=stub&key=stub'
    await check(form,true,undefined,config)
    await check({...form,'x-fisharium':undefined},false,undefined,config)
    await check({...form,origin:'https://example.invalid'},false,undefined,config)
    await check(form,'INPUT',undefined,'op=create')
    await check(form,'INPUT',undefined,config+'&op=replace')
    await check({host:'app',origin:'dsh-app://app'},true)
    await check({origin:'http://127.0.0.1:52011'},true,'::ffff:127.0.0.1')
    await check({host:'[::1]:80'},true,'::1')
    await check({},false,'192.168.1.1')
    await check({host:'app',origin:'dsh-app://app'},false,'192.168.1.1')
    for (const headers of [{host:'app'},{host:'example.invalid'},{origin:'null'},
      {origin:'https://example.invalid'},{origin:'http://127.0.0.1:52012'},
      {origin:'dsh-app://app'},{host:'app',origin:'dsh-app://other'},
      {'x-fisharium':undefined},{'content-type':'text/plain'},{forwarded:'for=127.0.0.1'},
      {'x-forwarded-for':'127.0.0.1'},{'x-forwarded-host':'localhost'},{'x-real-ip':'127.0.0.1'}])
      await check(headers,false)
  } finally { dispose() }
  console.log('DSH gateway, desktop, loopback and denial response tests passed')
}

function testRuntime() {
  const saved = { read:fs.readFileSync, spawn:childProcess.spawn, warn:console.warn, env:process.env }
  const child = Object.assign(new EventEmitter(), {
    stdin:new PassThrough(), stdout:new PassThrough(), stderr:new PassThrough(), exitCode:1
  })
  const logs = [], root = join(os.homedir(),'private-root'), python = join(root,'python')
  let config = '{}'
  try {
    process.env = {...saved.env}
    delete process.env.FISHARIUM_ROOT
    delete process.env.FISHARIUM_PYTHON
    fs.readFileSync = path => {
      assert.equal(path,join(os.homedir(),'.dsh','fisharium-runtime.json'))
      return config
    }
    childProcess.spawn = (exe,args,opts) => {
      assert.equal(exe,python)
      assert.equal(opts.cwd,root)
      assert.equal(opts.shell,false)
      assert.deepEqual(opts.stdio,['pipe','pipe','pipe'])
      assert.ok(Object.keys(opts.env).every(k => ['SystemRoot','HOME','USERPROFILE'].includes(k)))
      assert.equal(opts.env.HOME || opts.env.USERPROFILE,sandbox)
      return child
    }
    console.warn = (...args) => logs.push(args)
    syncBuiltinESMExports()
    assert.throws(() => startRuntime(() => {}),/INSTALL/)
    config = JSON.stringify({FISHARIUM_ROOT:'relative',FISHARIUM_PYTHON:'relative'})
    assert.throws(() => startRuntime(() => {}),/INSTALL/)
    process.env.FISHARIUM_ROOT = root
    config = JSON.stringify({FISHARIUM_ROOT:python,FISHARIUM_PYTHON:python,API_KEY:secret})
    startRuntime(() => {})
    const raw = Buffer.from('鱼 ' + secret + ' ' + python)
    child.stderr.write(raw)
    child.stderr.write(raw)
    child.stdout.write('{"ready":true,"v":1,"store":1}\n')
    child.stderr.write(raw)
    assert.deepEqual(logs,[['PYSTART',raw.length],['KERNEL_STDERR',raw.length]])
  } finally {
    child.emit('close')
    fs.readFileSync = saved.read
    childProcess.spawn = saved.spawn
    process.env = saved.env
    console.warn = saved.warn
    syncBuiltinESMExports()
  }
  console.log('Runtime fallback, environment priority and redacted diagnostics passed')
}
