#!/usr/bin/env node
// Deterministic, dependency-free builder for Fisharium's single-file client bundle.
// The main build uses the read-only same-origin host route for Room media.
// The standalone demo embeds just its Room plate and idle clip, with no QR.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CALL_CLIPS } from '../src/call-clips.js'
import { scopeOriginCss } from './scope-origin-css.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
const json = (p) => JSON.parse(read(p))

const registry = json('src/registry.json')
const dictionary = json('src/dictionary.json')
const css = read('src/styles.css') + '\n' + read('src/newborn.css') + '\n' + read('src/dynamic-room.css') + '\n' + read('src/body-atlas.css')
const template = read('src/client-template.js')
const validator = read('src/validator.js').replace(/^export /gm, '')

const demo = process.argv.includes('--demo')
const exampleState = json(demo ? 'fixtures/example.state.v1.2.json' : 'fixtures/example.state.json')
const base = process.env.FISHARIUM_MEDIA_BASE || (demo ? './api/fisharium/media/' : '/api/fisharium/media/')
if (!/^\.?\/(?!\/)[a-zA-Z0-9._/-]*\/$/.test(base)) throw Error('Expected a local media directory ending in /')
const data = (path, mime) => 'data:' + mime + ';base64,' + readFileSync(join(root, path)).toString('base64')

const roomDataUrl = base + 'room.jpg'
const roomSceneDataUrl = base + 'room-yaya.webp'
const wechatQrDataUrl = demo ? null : base + 'wechat-qr.png'
const originCss = scopeOriginCss(
  read('src/origin/panel.css'),
  read('src/origin/panel-life.css'),
  roomDataUrl,
)

const media = {
  room: roomDataUrl,
  roomScene: roomSceneDataUrl,
  wechatQr: wechatQrDataUrl,
  pet: Object.fromEntries(CALL_CLIPS.map(c => c.media).map((name) => [
    name,
    base + 'pet-' + name + '.webm',
  ])),
}

// Inline the two Room files for the static build: no first-use request after going offline.
if (demo) {
  media.roomScene = data('assets/media/room-yaya.webp', 'image/webp')
  media.pet.idleBreath = data('assets/media/pet-idleBreath.webm', 'video/webm')
}

const groupPrompt = read('docs/FAN-GROUP-PROMPT.md').match(/^## 👇.*$([\s\S]*?)^## 👆/m)?.[1].trim()
if (!groupPrompt) throw Error('Missing DSH prompt')
const replacements = {
  __GROUP_PROMPT__: JSON.stringify(groupPrompt),
  __DISCOVER__: read('src/discover.js').replace(/^import .*$/gm, '').replace(/^export /gm, '') + '\n' + read('src/dynamic-room.js'),
  __NEWBORN__: read('src/newborn.js').replace(/^export /gm, ''),
  __NEWBORN_ROOM__: read('src/newborn-room.js') + '\n' + (demo ? 'const LiveRoom = null' : read('src/live-room.js')),
  __PELAGIC__: read('src/pelagic.js'),
  __BODY_ATLAS__: 'const BODY_ATLAS = ' + JSON.stringify(json('src/body-atlas.json')) + '\n' + read('src/body-atlas.js').replace(/^export /gm, ''),
  __CALL_CLIPS__: read('src/call-clips.js').replace(/^export /gm, ''),
  __MOBILE__: read('src/mobile.js'),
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
const target = demo ? 'demo/client.js' : 'client.js'
writeFileSync(join(root, target), out, 'utf8')
const bytes = statSync(join(root, target)).size
console.log('built', target, bytes, 'bytes')
