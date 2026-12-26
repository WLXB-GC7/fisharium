import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { createInterface } from 'node:readline'

function runtimeEnvironment() {
  let cwd = process.env.FISHARIUM_ROOT
  let python = process.env.FISHARIUM_PYTHON
  if (!isAbsolute(cwd || '') || !isAbsolute(python || '')) {
    // Optional per-user developer setup. Never part of the repository or a
    // key store: it only pins the trusted local kernel root and interpreter.
    try {
      const local = JSON.parse(readFileSync(join(homedir(), '.dsh', 'fisharium-runtime.json'), 'utf8'))
      if (!isAbsolute(cwd || '') && isAbsolute(local?.FISHARIUM_ROOT || '')) cwd = local.FISHARIUM_ROOT
      if (!isAbsolute(python || '') && isAbsolute(local?.FISHARIUM_PYTHON || '')) python = local.FISHARIUM_PYTHON
    } catch {}
  }
  return { cwd, python }
}

export function savePath() {
  return join(homedir(), '.dsh', 'fisharium', 'newborn-v1.pkl')
}

export function startRuntime(onStop, timeout = 5000) {
  const { cwd, python } = runtimeEnvironment()
  const { SystemRoot } = process.env
  if (!isAbsolute(cwd || '') || !isAbsolute(python || '')) throw Error('INSTALL')
  const child = spawn(python, ['-I', '-B', '-X', 'utf8', '-u', '-c',
    "import sys,runpy;sys.path.insert(0,'.');runpy.run_module('fish_runtime.ipc',run_name='__main__')"],
    { cwd, windowsHide: true, shell: false, env: {
      ...(SystemRoot ? { SystemRoot } : {}),
      [process.platform === 'win32' ? 'USERPROFILE' : 'HOME']: homedir()
    },
      stdio: ['pipe', 'pipe', 'pipe'] })
  // Drain continuously, report only the first chunk size in each phase.
  let started = false, lastCategory
  function diagnostic(bytes) {
    const category = started ? 'KERNEL_STDERR' : 'PYSTART'
    if (category === lastCategory) return
    lastCategory = category
    console.warn(category, bytes)
  }
  child.stderr.on('data', chunk => diagnostic(chunk.length))
  child.stderr.on('error', () => diagnostic(0))
  const lines = createInterface({ input: child.stdout })
  let next = 0, closed = false, pending, timer, force
  const kill = () => child.kill()
  process.once('exit', kill)
  function stop(code = 'EXIT') {
    if (closed) return
    closed = true
    clearTimeout(timer)
    pending?.reject(Error(code))
    pending = null
    if (child.exitCode === null && child.signalCode === null) kill()
    onStop(code)
  }
  child.once('close', () => {
    clearTimeout(force)
    process.off('exit', kill)
    stop(next === 1 ? 'INSTALL' : 'EXIT')
  })
  child.on('error', () => { diagnostic(0); stop('INSTALL') })
  child.stdin.on('error', () => stop())
  lines.on('error', () => stop())
  lines.on('line', line => {
    let message
    try { message = JSON.parse(line) } catch { return stop('PROTOCOL') }
    if (!pending || !(pending.id === 0 ? message?.ready && message.v === 1 : message?.id === pending.id))
      return stop('PROTOCOL')
    clearTimeout(timer)
    const task = pending
    pending = null
    if (task.id === 0 && message.store !== 1) {
      task.reject(Error('PROTOCOL'))
      stop('PROTOCOL')
    } else if (['INPUT','EXISTS','MISSING','STORE','BUSY'].includes(message.error)) task.reject(Error(message.error))
    else if (message.error) { task.reject(Error('KERNEL')); stop('KERNEL') }
    else {
      if (task.id === 0) started = true
      task.resolve(message)
    }
  })
  function request(op, text) {
    if (closed || pending) return Promise.reject(Error(closed ? 'EXIT' : 'BUSY'))
    return new Promise((resolve, reject) => {
      const id = next++
      pending = { id, resolve, reject }
      timer = setTimeout(() => stop('TIMEOUT'), timeout)
      if (op) child.stdin.write(JSON.stringify({ v: 1, id, op, text }) + '\n')
    })
  }
  // Serialize reads and ticks with inputs. Reject excess work instead of
  // buffering an unbounded backlog from multiple simultaneous requests.
  const ready = request()
  let tail = ready.catch(() => {}), queued = 0, closing
  return {
    ready,
    request(op, text) {
      if (closing) return Promise.reject(Error('EXIT'))
      if (queued >= 4) return Promise.reject(Error('BUSY'))
      queued++
      const task = tail.then(() => request(op, text))
      tail = task.catch(() => {}).finally(() => { queued-- })
      return task
    },
    get busy() { return !!pending || queued > 0 },
    close() {
      if (closed || closing) return closing
      // Mutations are durable before their replies. Drain accepted work before EOF.
      closing = tail.then(async () => {
        if (closed) return
        force = setTimeout(() => stop(), 800)
        try {
          await request('shutdown')
          child.stdin.end()
        } catch { stop() }
      })
      return closing
    }
  }
}
