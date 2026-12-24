#!/usr/bin/env node
// Deterministic, dependency-free builder for Fisharium's single-file client bundle.
// It inlines the static registry, locale dictionaries, CSS, validator and the
// small (MIT / credited) media blobs so the client needs no network or asset route.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { scopeOriginCss } from './scope-origin-css.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
const json = (p) => JSON.parse(read(p))

const registry = json('src/registry.json')
const dictionary = json('src/dictionary.json')
const css = read('src/styles.css')
const template = read('src/client-template.js')
const validator = read('src/validator.js').replace(/^export /gm, '')

const exampleState = json('fixtures/example.state.json')

const roomDataUrl = 'data:image/jpeg;base64,' + readFileSync(join(root, 'assets/media/room.jpg')).toString('base64')
const roomSceneDataUrl = 'data:image/webp;base64,' + readFileSync(join(root, 'assets/media/room-yaya.webp')).toString('base64')
const wechatQrDataUrl = 'data:image/png;base64,' + readFileSync(join(root, 'assets/media/wechat-qr.png')).toString('base64')
const originCss = scopeOriginCss(
  read('src/origin/panel.css'),
  read('src/origin/panel-life.css'),
  roomDataUrl,
)

const media = {
  room: roomDataUrl,
  roomScene: roomSceneDataUrl,
  wechatQr: wechatQrDataUrl,
  pet: Object.fromEntries(['idle', 'seek', 'wave', 'sleep', 'happy', 'eat', 'explore', 'uneasy', 'idleBreath', 'listen',
    'approach_01', 'withdraw_01', 'bust_idle_01', 'bust_listen_01', 'bust_speak_01', 'bust_teary_01'].map((name) => [
    name,
    'data:video/webm;base64,' + readFileSync(join(root, `assets/media/pet-${name}.webm`)).toString('base64'),
  ])),
}

const replacements = {
  __PELAGIC__: read('src/pelagic.js'),
  __REGISTRY__: JSON.stringify(registry),
  __DICT__: JSON.stringify(dictionary),
  __CSS__: JSON.stringify(css),
  __MEDIA__: JSON.stringify(media),
  __EXAMPLE_STATE__: JSON.stringify(exampleState),
  __ORIGIN_CSS__: JSON.stringify(originCss),
  __VALIDATOR__: validator.trim(),
}
let out = template
for (const [token, value] of Object.entries(replacements)) {
  if (!out.includes(token)) throw new Error('template token missing: ' + token)
  out = out.split(token).join(value)
}
if (/__[A-Z]+__/.test(out.replace(/__ModuleLoader__/g, ''))) throw new Error('unreplaced template token remains')
writeFileSync(join(root, 'client.js'), out, 'utf8')
const bytes = statSync(join(root, 'client.js')).size
console.log('built client.js', bytes, 'bytes')
