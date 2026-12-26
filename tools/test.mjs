#!/usr/bin/env node
// Dependency-free contract & static checks for Fisharium v0.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateFishariumState, FISHARIUM_STATUSES, validateStateV2 } from '../src/validator.js'
import { CALL_CLIPS, createCallHints, inferCallAction, nearMedia, wideMedia, directCall } from '../src/call-clips.js'
import { scopeOriginCss } from './scope-origin-css.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')
const json = (p) => JSON.parse(read(p))
let passed = 0
const failures = []
function check(condition, label) {
  if (condition) { passed += 1; return }
  failures.push(label)
  console.error('FAIL: ' + label)
}
function file(path) { return existsSync(join(root, path)) }

/* ── 1. manifest & resources ─────────────────────────────────────── */
const pkg = json('package.json')
check(pkg.name === 'dsh-fisharium', 'package name is dsh-fisharium')
check(pkg.type === 'module' && pkg.private === true, 'package is private ESM')
check(pkg.exports['.'] === './index.js' && pkg.exports['./client'] === './client.js', 'exports . and ./client')
check(pkg.exports['./locale/*.json'] === './locale/*.json' && pkg.exports['./icon'] === './icon.svg', 'exports locale and icon')
check(pkg.dsh && pkg.dsh.bundle && pkg.dsh.bundle.patch === './cordis.patch.yml', 'dsh.bundle.patch declared')
check(pkg.dsh && pkg.dsh.client && pkg.dsh.client.platform === 'web' && pkg.dsh.client.immediately === true, 'dsh.client web + immediately')
check(Array.isArray(pkg.dsh.client.inject) && pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-conversation'), 'dsh.client.inject list present')
check(typeof pkg.engines.dsh === 'string' && pkg.engines.dsh.startsWith('^0.3.0-rc.4'), 'engines.dsh starts at the running 0.3.0-rc.4')
for (const f of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/en.json', 'locale/zh.json', 'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/preview.svg', 'README.md', 'STATE_CONTRACT.md']) {
  check(file(f) && statSync(join(root, f)).size > 0, 'required file exists and is non-empty: ' + f)
}
const patch = read('cordis.patch.yml')
check(/- insert:/.test(patch) && /id: fisharium\b/.test(patch) && /name: 'dsh-fisharium'/.test(patch), 'cordis.patch.yml inserts id fisharium')
const hostSrc = read('index.js')
check(/export const inject = \['webServer'\]/.test(hostSrc) && /export function apply\(ctx\)/.test(hostSrc), 'Host index.js injects webServer for the read-only media route')
check(hostSrc.includes("MEDIA_ROUTE = '/api/fisharium/media'") && hostSrc.includes('createReadStream') && !/\bprocess\.|\bfetch\s*\(|child_process|\bnet\.|\bhttp\./.test(hostSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'Media handler remains isolated from the newborn service')
check(!/readFileSync|writeFileSync|\.state\b|registerAdapter/.test(hostSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'Host media route never reads live state or writes files')

/* ── 2. locale metadata & detail docs ─────────────────────────────── */
for (const lang of ['en', 'zh']) {
  const loc = json(`locale/${lang}.json`)
  check(loc.meta && typeof loc.meta.title === 'string' && loc.meta.title.length > 2, `${lang} meta.title present`)
  check(typeof loc.meta.description === 'string' && loc.meta.description.length > 60, `${lang} meta.description is substantive`)
  check(typeof loc.meta.detail === 'string' && file(loc.meta.detail), `${lang} meta.detail resolves to an existing document`)
  const detail = read(loc.meta.detail).trim().split(/\r?\n/)
check(detail.length > 4 && /^!\[[^\]]+\]\(preview-hud-035\.webp\)$/.test(detail[0]) && /optional\/fisharium-call-lanwei/.test(detail.join('\n')) && (/bridge/i.test(detail.join('\n')) || /桥/.test(detail.join('\n'))), `${lang} detail uses the current 0.35 HUD preview and explains optional bridges`)
}
const enDesc = json('locale/en.json').meta.description
check(/read-only state adapter/i.test(enDesc) && /prefers-reduced-motion/.test(enDesc) && /external model/i.test(enDesc), 'description states adapter seam, motion behaviour and the external model boundary')
const preview = read('docs/preview.svg')
check(/width="640"/.test(preview) && /height="300"/.test(preview) && /viewBox="0 0 640 300"/.test(preview), 'preview.svg is 640x300')
check(!/<(text|script|foreignObject|style|image|animate)|on[a-z]+\s*=|href\s*=\s*["']http/i.test(preview), 'preview.svg is text-free, static and self-contained')
const icon = read('icon.svg')
check(/width="36"/.test(icon) && /height="36"/.test(icon) && /viewBox="0 0 36 36"/.test(icon), 'icon.svg is 36x36')
check(statSync(join(root, 'icon.svg')).size <= 256 * 1024, 'icon.svg under 256 KiB')
check(!/<(script|style|text|foreignObject|image)|on[a-z]+\s*=/i.test(icon), 'icon.svg self-contained, no script/style/text')
check(pkg.license === 'MIT' && file('LICENSE') && /^MIT License/.test(read('LICENSE')) && /Copyright \(c\) 2026 WLXB-GC7/.test(read('LICENSE')), 'project code declares MIT and ships the LICENSE file')

/* ── 3. registry counts & coverage ────────────────────────────────── */
const reg = json('src/registry.json')
check(reg.systems.length === 7, 'registry has 7 big systems')
check(reg.subsystems.length === 37, 'registry has 37 subsystems')
check(reg.organs.length === 15, 'registry has 15 organs')
check(new Set(reg.organs.map(o => o.id)).size === 15, 'organ ids are unique')
const covered = new Set(reg.organs.flatMap(o => o.covers))
check(covered.size === 37 && reg.subsystems.every(s => covered.has(s.id)), 'every subsystem is covered by at least one organ')
check(reg.organs.every(o => o.covers.every(id => reg.subsystems.some(s => s.id === id))), 'all organ covers point to real subsystems')
check(reg.subsystems.every(s => reg.systems.some(x => x.id === s.sys)), 'all subsystems belong to a real system')
check(reg.organs.every(o => reg.regions[o.region] && reg.regions[o.region].zh && reg.regions[o.region].en), 'organs have bilingual regions')
check(!reg.subsystems.some(s => /https?:\/\//.test(s.desc)), 'subsystem descriptions contain no links')
for (const s of reg.subsystems) check(s.name.length > 1 && s.tag.length > 1 && s.desc.length > 8, 'subsystem has name/tag/desc: ' + s.id)

/* ── 4. dictionary parity & literal keys ──────────────────────────── */
const dict = json('src/dictionary.json')
const zhKeys = Object.keys(dict.zh).sort()
const enKeys = Object.keys(dict.en).sort()
check(JSON.stringify(zhKeys) === JSON.stringify(enKeys), 'zh/en dictionaries have identical key sets')
const template = read('src/client-template.js')
const literalKeys = new Set()
for (const m of (template + read('src/newborn-room.js')).matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) { if (!m[1].endsWith('.')) literalKeys.add(m[1]) }
for (const k of literalKeys) {
  check(Object.prototype.hasOwnProperty.call(dict.zh, k), 'literal t key in zh dictionary: ' + k)
  check(Object.prototype.hasOwnProperty.call(dict.en, k), 'literal t key in en dictionary: ' + k)
}
check(literalKeys.size > 60, 'client uses a broad set of localized literal keys (' + literalKeys.size + ')')
for (const s of FISHARIUM_STATUSES) {
  check(dict.zh['status.' + s] && dict.en['status.' + s], 'status dictionary entry exists: ' + s)
}
for (const d of ['zh', 'en']) {
  check(!Object.values(dict[d]).some(v => typeof v !== 'string' || v.length === 0), 'dictionary values are non-empty strings: ' + d)
  check(!Object.values(dict[d]).some(v => /\u200b|\ufeff/.test(v)), 'no zero-width/BOM chars: ' + d)
}

/* ── 5. validator positive & negative cases ───────────────────────── */
const known = reg.organs.map(o => o.id)
const knownSubs = reg.subsystems.map(s => s.id)
const fixture = json('fixtures/example.state.json')
const good = validateFishariumState(fixture, known, knownSubs)
check(good.ok && good.errors.length === 0, 'fixture example.state.json validates')
check(fixture.schema === 'fisharium.state.v1.1' && fixture.source.kind === 'fixture' && /示例|样例/.test(fixture.source.label), 'v1.1 fixture is clearly labelled a non-live sample')
check(good.warnings.length === 1 && /ignored/.test(good.warnings[0]), 'unknown organ id is reported as an ignored warning')
const v1Fixture = json('fixtures/example.state.v1.json')
const v1Good = validateFishariumState(v1Fixture, known, knownSubs)
check(v1Good.ok && v1Good.warnings.length === 0 && v1Fixture.schema === 'fisharium.state.v1', 'old v1 fixture stays valid (backwards compatible)')
check(v1Fixture.lifetime === undefined && v1Fixture.capabilities === undefined, 'v1 fixture has no v1.1-only fields')
const clone = () => JSON.parse(JSON.stringify(fixture))
const badCases = {
  'missing capability': (s) => { delete s.capability },
  'wrong schema': (s) => { s.schema = 'fisharium.state.v0' },
  'unknown top-level field': (s) => { s.raw_dialogue = 'private text' },
  'extra organ field': (s) => { s.organs[0].raw_text = 'private text' },
  'bad status': (s) => { s.organs[0].status = 'online' },
  'duplicate organ': (s) => { s.organs.push(JSON.parse(JSON.stringify(s.organs[0]))) },
  'string metric value': (s) => { s.organs[0].metrics[0].value = 'seventy nine' },
  'infinite metric value': (s) => { s.organs[0].metrics[0].value = 1e300 },
  'missing metric label': (s) => { delete s.organs[0].metrics[0].label },
  'overlong label': (s) => { s.organs[0].metrics[0].label = 'x'.repeat(41) },
  'bad timestamp': (s) => { s.generated_at = 'yesterday' },
  'bad source kind': (s) => { s.source.kind = 'mystery' },
  'negative lived_duration_sec': (s) => { s.lifetime.lived_duration_sec = -5 },
  'bad time_source': (s) => { s.lifetime.time_source = 'guess' },
  'bad lifetime field type': (s) => { s.lifetime.lived_since = 12345 },
  'extra lifetime field': (s) => { s.lifetime.raw_text = 'nope' },
  'capabilities not an array': (s) => { s.capabilities.organs = 'memory_vault' },
  'capability wrong type': (s) => { s.capabilities.systems = [1, 2] },
}
for (const [label, mutate] of Object.entries(badCases)) {
  const s = clone()
  mutate(s)
  const r = validateFishariumState(s, known, knownSubs)
  check(!r.ok && r.errors.length > 0, 'validator rejects: ' + label)
}
check(!validateFishariumState(null, known, knownSubs).ok && !validateFishariumState([], known, knownSubs).ok && !validateFishariumState({}, known, knownSubs).ok, 'validator rejects non-object/empty values')
const durationOnly = clone(); delete durationOnly.lifetime; delete durationOnly.fish.lived_since; durationOnly.fish.lived_duration_sec = 123456
check(validateFishariumState(durationOnly, known, knownSubs).ok, 'fish.lived_duration_sec fallback is accepted')
const fishSince = clone(); delete fishSince.lifetime; fishSince.fish.birth_at = '2026-01-15T08:00:00Z'
check(validateFishariumState(fishSince, known, knownSubs).ok, 'fish.birth_at alias is accepted')
const liveKind = clone(); liveKind.source.kind = 'live'
check(validateFishariumState(liveKind, known, knownSubs).ok, 'source.kind live is accepted for real adapters')

/* ── 6. client.js static checks ───────────────────────────────────── */
const client = read('client.js')
check(client.startsWith('window.__ModuleLoader__.load({'), 'client.js registers through window.__ModuleLoader__.load')
check(/id:\s*'dsh-fisharium'/.test(client), 'module loader id equals package name')
check(!template.includes('ctx.fishariumDemo'), 'client never reads the demo flag as an undeclared DSH service')
check(!/__[A-Z]+__/.test(client.replace(/__ModuleLoader__/g, '')), 'no unreplaced template token in client.js')
check(client.includes("ctx.slots.inject('sidebar.panellist'") && client.includes("name: 'sidebar.panellist'") && client.includes("id: 'fisharium'"), 'registers sidebar.panellist id fisharium')
check(client.includes("ctx.slots.inject('main'") && client.includes("name: 'main', key: 'fisharium'"), 'registers main keyed slot fisharium')
check(!/<iframe|createElement\(['"]iframe|document\.body\.appendChild|document\.body\.append\(/.test(client), 'no iframe and no body append')
check((client.match(/\bfetch\s*\(/g) || []).length === 1 && client.includes("fetch('/api/fisharium/v1/newborn',") && !/XMLHttpRequest|new WebSocket|EventSource/.test(client), 'only the fixed newborn endpoint is called')
check(!/\bfetch\s*\(|XMLHttpRequest|new WebSocket|EventSource/.test(read('demo/client.js')), 'static demo remains offline')
const promptBody = read('docs/FAN-GROUP-PROMPT.md').split(/^## 👇.*$/m)[1].split(/^## 👆.*$/m)[0].trim()
check(client.includes(JSON.stringify(promptBody)) && !/https?:\/\/(?!www\.w3\.org)/.test(client.replace(JSON.stringify(promptBody),'').replace(/data:[^"']+/g, '')), 'offline client has no remote URLs outside the exact group prompt')
check((client.match(/require\(/g) || []).length === 1 && client.includes("require('react')"), 'client requires only react')
check(client.includes('window.Fisharium') && client.includes('FISHARIUM_ADAPTER_CAPABILITIES.includes(adapter.capability)'), 'adapter seam and capability guard are present')
check(client.includes("fisharium.state.v1.1") && client.includes('registerAdapter'), 'v1.1 capability and adapter seam present')
check(client.includes('fh-capsule') && client.includes('fh-cap-rotor') && client.includes('fh-cap-scan'), 'holographic capsule markup and motion hooks are present')
check(client.includes('localStorage') && client.includes('fisharium.bgimage.v1') && client.includes('FileReader'), 'local background settings use local storage and FileReader')
check(client.includes("settings.example") && client.includes('createExampleAdapter'), 'opt-in example adapter exists')
check(client.includes("t('support.title')") && client.includes("t('support.body')") && client.includes('fh-qr-box'), 'voluntary support card exists')
check(client.includes('resolveLifetime') && client.includes('lived_duration_sec') && client.includes('birth_at'), 'lifetime resolver accepts lived_since / birth_at / duration')
check(client.includes('sortByStatus') && client.includes('STATUS_RANK'), 'status-based sorting helper exists')
check(template.includes('new Date(state.generated_at)') && template.includes("p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())"), 'Room SYNC renders generated_at in local time, not a raw UTC slice')
check(template.includes("unit ? (/^\\d/.test(unit) ? ' ' : '') + unit : ''"), 'Room separates numeric units (0–1) from their value')
check(read('src/pelagic.js').includes("v.unit ? (/^\\d/.test(v.unit) ? ' ' : '') + v.unit : ''"), 'ABYSS detail separates numeric units (0–1) from their value')
check(client.includes('prefers-reduced-motion: no-preference'), 'CSS animation is gated by prefers-reduced-motion')
check(client.includes('visibilitychange') && client.includes('document.visibilityState'), 'tab visibility is observed')
check(client.includes('fh-motion-on') && client.includes('fh-motion-off') === false, 'motion uses an opt-in state class')
check(client.includes('aria-current') && client.includes('aria-label') && client.includes('role'), 'basic accessibility markup is present')
const syntax = spawnSync(process.execPath, ['--check', join(root, 'client.js')], { encoding: 'utf8' })
check(syntax.status === 0, 'node --check client.js passes: ' + (syntax.stderr || '').slice(0, 300))
const hostSyntax = spawnSync(process.execPath, ['--check', join(root, 'index.js')], { encoding: 'utf8' })
check(hostSyntax.status === 0, 'node --check index.js passes')

/* ── 7. media bytes & licenses ────────────────────────────────────── */
function head(path) { return readFileSync(join(root, path)).subarray(0, 16) }
for (const clip of ['pet-idle.webm', 'pet-seek.webm', 'pet-wave.webm']) {
  const b = head('assets/media/' + clip)
  check(b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3, 'webm EBML header: ' + clip)
  const clipBytes = statSync(join(root, 'assets/media/' + clip)).size
  check(clipBytes > 2 * 1024 * 1024 && clipBytes < 5 * 1024 * 1024, 'clip is the 1600x900 HD copy: ' + clip)
}
const jpg = head('assets/media/room.jpg')
check(jpg[0] === 0xff && jpg[1] === 0xd8, 'room.jpg has a JPEG header')
check(file('assets/licenses/dsh-pet-LICENSE.txt') && /MIT License/.test(read('assets/licenses/dsh-pet-LICENSE.txt')), 'dsh-pet MIT license retained')
check(file('assets/licenses/room-CREDITS.md') && /Pexels/.test(read('assets/licenses/room-CREDITS.md')), 'room background credit retained')
check(!client.includes('data:video/webm;base64,') && client.includes('/api/fisharium/media/pet-idleBreath.webm') && client.includes('/api/fisharium/media/room.jpg'), 'clips and room media use the read-only same-origin media route')

/* ── 8. v0.1 copy & css contract ──────────────────────────────────── */
const dictZh = dict.zh, dictEn = dict.en
check(/大学生/.test(dictZh['support.body']) && /自愿/.test(dictZh['support.body']) && /不打赏/.test(dictZh['support.body']), 'support copy names the student developer, is voluntary and non-pressuring')
check(/不上传|不收集/.test(dictZh['support.qrBody'] + dictZh['support.note']), 'support copy states no upload / no data collection')
for (const banned of ['一键赞赏', '立即打赏', '求支持', '停更', '今日不再提示']) {
  check(!Object.values(dictZh).some(v => v.includes(banned)), 'support copy avoids pressure phrase: ' + banned)
}
check(dictZh['settings.bgSpace'] === '默认实景底' && dictZh['settings.bgTheme'] === '跟随 DSH 主题' && dictZh['settings.bgLocal'] === '本地图片', 'three background modes are labelled for the restored original room look')
check(/不上传/.test(dictZh['settings.bgPrivacy']) && /不写日志/.test(dictZh['settings.bgLocalHint']), 'local image privacy copy present')
check(dictZh['life.unlocked'] === '未适配' && /起始时间/.test(dictZh['life.basisNone']), 'missing lifetime / no-adapter labels use the 未适配 wording')
const css = read('src/styles.css')
check(/\.fh-card\[data-s="locked"\][^{]*\{[^}]*opacity:\s*\.55/.test(css) && /\.fh-card\[data-s="locked"\][^{]*\{[^}]*dashed/.test(css), 'locked cards are dimmed and dashed')
check(/\.fh-card\[data-s="locked"\]:hover/.test(css) && /opacity:\s*\.86/.test(css), 'locked cards recover readability on hover/focus')
check(/\.fh-petvid\s*\{[^}]*opacity:\s*0/.test(css) && /\.fh-petvid\.is-on/.test(css), 'dual video crossfade CSS present')
check(!/saturate\(1\.05\)/.test(css), 'old pet saturate filter removed')
check(/data-bg="theme"/.test(css) && /--fh-veil-extra/.test(css), 'theme background and veil CSS present')
check(!/\.fh-card\s*\{[^}]*box-shadow/.test(css), 'cards do not add heavy glow shadows')
check(pkg.version === '0.38.3', 'package version bumped to 0.38.3 for the forward CALL approach');

/* ── 9. v0.2: original-site visual layer port ─────────────────────── */
const v02StageSrc = template.slice(template.indexOf('function V02Stage'), template.indexOf('function subPrimaryMetric'))
const v02SysSrc = template.slice(template.indexOf('function V02System'), template.indexOf('/* ── page'))
check(v02StageSrc.length > 5000 && v02StageSrc.includes("h('div', { className: 'life-shell' }"), 'V02Stage builds the original life-shell markup')
check(v02StageSrc.includes('moss-strip') && v02StageSrc.includes('life-main') && v02StageSrc.includes('moss-foot'), 'V02Stage uses original moss-strip / life-main / moss-foot classes')
check(v02StageSrc.includes('v20-kpis') && v02StageSrc.includes('moss-rows') && v02StageSrc.includes('wheel-dock'), 'V02Stage uses original KPI / state-rows / dock classes')
check(!v02StageSrc.includes('HoloCapsule') && !v02StageSrc.includes('fh-capsule'), 'main stage no longer contains the invented mini capsule')
check(v02SysSrc.includes('dt-layer on') && v02SysSrc.includes('dt-holo') && v02SysSrc.includes('holo-leaders'), 'V02System ports dt-layer / dt-holo / holo-leaders')
check(v02SysSrc.includes('ov-grid') && template.includes('ov-summary') && template.includes('ovSummaryHtml') && v02SysSrc.includes('cap-svg') === false, 'V02System ports overview grid with summary card; capsule svg lives in CAPSULE_SVG string')
check(template.includes('class="cap-svg"') && template.includes('viewBox="0 0 460 800"') && template.includes('fh-capWall') && template.includes('fh-capEdge') && template.includes('fh-capGloss'), 'original 460x800 cap-svg ported with prefixed defs ids')
check(template.includes("'1.1': 'radar'") && template.includes("'1.4': 'gauge'") && template.includes("'1.5': 'bars'") && template.includes('ovVizHtml'), 'OV_VIZ mapping and chart renderer exist')
check(template.includes('function ovVizHtml') && !template.includes('ov-viz-radar') && !template.includes('ov-viz-field') && !template.includes('ov-viz-lattice') && !template.includes('ov-viz-steps') && !template.includes('trace-empty') && template.includes('if (series && Array.isArray(series.points)'), 'charts render only direct history or a real percent gauge; no empty skeleton charts')
const scopedCss = scopeOriginCss(read('src/origin/panel.css'), read('src/origin/panel-life.css'), 'data:image/jpeg;base64,AA')
check(scopedCss.includes('.fh-v20 .dt-layer') && scopedCss.includes('.fh-v20 .pet-wrap') && !scopedCss.includes('body.v20'), 'original CSS is scoped under .fh-v20 (no body.v20 leak)')
check(scopedCss.includes('[data-bg="theme"] .stage.life-stage') && template.includes("'--fh-bg-image'"), 'background settings remain wired into the ported stage')
check(client.includes('prefers-reduced-motion: reduce') && client.includes(':not(.fh-motion-on)'), 'ported animations are gated by motion state and reduced-motion')
check(!/document\.body\.classList|document\.documentElement\.style|history\.replaceState|location\.hash|location\.search/.test(template), 'port has no document.body / history / location side effects')
check(client.includes('holo-leaders') && client.includes('requestAnimationFrame(draw)') && !client.includes('setInterval(draw'), 'leader lines are drawn via one-shot rAF, not a permanent animation loop')
check(client.includes('onGridClick') && client.includes('data-ov-sub'), 'overview cards are clickable (data-ov-sub delegation)')
check(file('src/origin/panel.css') && file('src/origin/panel-life.css') && file('tools/scope-origin-css.mjs'), 'original CSS sources + scoping tool are kept in the bundle source')

/* ── 10. v1.2: four optional blocks (map-only; no custom organs) ──── */
const v12Fixture = json('fixtures/example.state.v1.2.json')
const v12Good = validateFishariumState(v12Fixture, known, knownSubs)
check(v12Good.ok && v12Good.errors.length === 0, 'v1.2 fixture validates')
check(v12Fixture.schema === 'fisharium.state.v1.2' && v12Fixture.capability === 'fisharium.state.v1.2', 'v1.2 schema/capability pair is accepted')
check(v12Fixture.brand && v12Fixture.overview && v12Fixture.readouts && v12Fixture.history, 'all four v1.2 optional blocks are present in the fixture')
check(v12Fixture.history.window_sec === 21600 && v12Fixture.history.series.length === 3, 'fixture history has a bounded window + series')
const clone12 = () => JSON.parse(JSON.stringify(v12Fixture))
const v12BadCases = {
  'custom_organs is forbidden': (s) => { s.custom_organs = [{ id: 'x', name: 'x' }] },
  'brand raw_text is forbidden': (s) => { s.brand.raw_text = 'private' },
  'brand title over 24': (s) => { s.brand.title = 'x'.repeat(25) },
  'brand subtitle over 40': (s) => { s.brand.subtitle = 'x'.repeat(41) },
  'brand observer_label over 24': (s) => { s.brand.observer_label = 'x'.repeat(25) },
  'brand newline control char': (s) => { s.brand.title = 'a\nb' },
  'brand title wrong type': (s) => { s.brand.title = 7 },
  'strip over 6': (s) => { while (s.overview.strip.length < 7) s.overview.strip.push({ key: 'k' + s.overview.strip.length, label: 'x', value: 1 }) },
  'kpis over 4': (s) => { while (s.overview.kpis.length < 5) s.overview.kpis.push({ key: 'k' + s.overview.kpis.length, label: 'x', value: 1 }) },
  'overview unknown key': (s) => { s.overview.extra = 1 },
  'overview item color injected': (s) => { s.overview.strip[0].color = '#fff' },
  'overview value infinite': (s) => { s.overview.strip[0].value = 1e300 },
  'overview percent over 100': (s) => { s.overview.strip[0].pct = 101 },
  'overview label over 24': (s) => { s.overview.kpis[0].label = 'x'.repeat(25) },
  'overview unit over 16': (s) => { s.overview.kpis[0].unit = 'x'.repeat(17) },
  'readouts bars over 6': (s) => { while (s.readouts.bars.length < 7) s.readouts.bars.push({ key: 'b' + s.readouts.bars.length, label: 'x', pct: 1 }) },
  'readouts bars bad tone': (s) => { s.readouts.bars[0].tone = 'red' },
  'readouts bars color injected': (s) => { s.readouts.bars[0].color = '#fff' },
  'readouts bars pct > 100': (s) => { s.readouts.bars[0].pct = 100.1 },
  'readouts rows over 12': (s) => { while (s.readouts.rows.length < 13) s.readouts.rows.push({ key: 'r' + s.readouts.rows.length, label: 'x', enum: 'unknown' }) },
  'readouts row both value and enum': (s) => { s.readouts.rows[0].value = 1 },
  'readouts row bad enum': (s) => { s.readouts.rows[0].enum = 'happy' },
  'readouts row missing enum and value': (s) => { delete s.readouts.rows[2].value },
  'readouts row unit with enum': (s) => { s.readouts.rows[0].unit = '%' },
  'readouts row label over 24': (s) => { s.readouts.rows[0].label = 'x'.repeat(25) },
  'history window over 604800': (s) => { s.history.window_sec = 604801 },
  'history window zero': (s) => { s.history.window_sec = 0 },
  'history window non-integer': (s) => { s.history.window_sec = 12.5 },
  'history series over 32': (s) => { while (s.history.series.length < 33) s.history.series.push(JSON.parse(JSON.stringify(s.history.series[0]))) },
  'history target_id unknown': (s) => { s.history.series[0].target_id = 'organ_not_real' },
  'history metric_key invalid': (s) => { s.history.series[0].metric_key = 'Bad Key!' },
  'history points over 288': (s) => { s.history.series[0].points = Array.from({ length: 289 }, (_, i) => [s.history.series[0].points[0][0] + i, 1]) },
  'history points going backwards': (s) => { s.history.series[0].points[5][0] = s.history.series[0].points[0][0] - 1 },
  'history point wrong shape': (s) => { s.history.series[0].points[0] = [1] },
  'history point nonfinite number': (s) => { s.history.series[0].points[0][1] = Infinity },
  'history unknown key': (s) => { s.history.series[0].color = '#fff' },
  'history series custom field': (s) => { s.history.series[0].raw_text = 'nope' },
}
for (const [label, mutate] of Object.entries(v12BadCases)) {
  const s = clone12()
  mutate(s)
  const r = validateFishariumState(s, known, knownSubs)
  check(!r.ok && r.errors.length > 0, 'v1.2 validator rejects: ' + label)
}
const v12NoHistory = clone12(); delete v12NoHistory.history
check(validateFishariumState(v12NoHistory, known, knownSubs).ok, 'v1.2 optional blocks may be omitted')
const v12HistoryNoWindow = clone12(); delete v12HistoryNoWindow.history.window_sec
check(validateFishariumState(v12HistoryNoWindow, known, knownSubs).ok, 'history.window_sec defaults to 86400 when omitted')
const v12OrganTarget = clone12(); v12OrganTarget.history.series[0].target_id = 'memory_vault'
check(validateFishariumState(v12OrganTarget, known, knownSubs).ok, 'history accepts the 15 canonical organ ids as target_id')
const v12SubTarget = clone12(); v12SubTarget.history.series[0].target_id = '5.4'
check(validateFishariumState(v12SubTarget, known, knownSubs).ok, 'history accepts the 37 subsystem ids as target_id')
const v11WithNew = clone(); v11WithNew.overview = clone12().overview
check(!validateFishariumState(v11WithNew, known, knownSubs).ok, 'new v1.2 blocks are rejected on a v1.1 document (strict whitelist)')
const v12OldOnly = clone12(); delete v12OldOnly.brand; delete v12OldOnly.overview; delete v12OldOnly.readouts; delete v12OldOnly.history
check(validateFishariumState(v12OldOnly, known, knownSubs).ok, 'v1.2 without the optional blocks is still valid')
const v1WithNew = clone(); v1WithNew.brand = clone12().brand
check(!validateFishariumState(v1WithNew, known, knownSubs).ok, 'new v1.2 block is rejected on v1.1')
check(!validateFishariumState(Object.assign({}, v12Fixture, { custom_organs: [] }), known, knownSubs).ok, 'custom_organs never validates')

/* v1.2 wiring in the main stage + history renderer */
check(client.includes('fisharium.state.v1.2') && client.includes('FISHARIUM_SCHEMA_V12'), 'v1.2 schema constant + version string compiled into client')
check(v02StageSrc.includes('result.phase === \'none\'') && v02StageSrc.includes('const demoMode = !result'), 'only a phase-none (no adapter) view can use DEMO stage values')
check(v02StageSrc.includes("t('stage.noOverview')") && v02StageSrc.includes("t('stage.noStateRows')") && v02StageSrc.includes("t('stage.noBars')"), 'adapter-missing fields show explicit “not reported” / — states')
check(v02StageSrc.includes('overview.strip') && v02StageSrc.includes('overview.kpis') && v02StageSrc.includes('readouts.bars') && v02StageSrc.includes('readouts.rows'), 'stage reads all four adapter-driven regions')
check(v02StageSrc.includes('brand.title') && v02StageSrc.includes('brand.observer_label') && v02StageSrc.includes('fish.name'), 'brand + fish identity feed the stage header/observer/caption')
check(v02StageSrc.includes("className: 'v20-badge'") && v02StageSrc.includes("h('span', { id: 'modeBadge' }, badgeText)"), 'source badge text is independent badgeText (brand does not overwrite it)')
check(v02StageSrc.includes("t('stage.badgeSample')") && v02StageSrc.includes("t('stage.badgeAdapter')"), 'source badge shows adapter / sample-replay kinds separately from brand')
check(v02StageSrc.includes('onMouseEnter') && v02StageSrc.includes('hoverSysId') && v02StageSrc.includes('bestRank'), 'stage title follows hover and picks an adapter-significant system instead of fixing S1')
check(template.includes('function traceSvgHtml') && template.includes('historySeries') && template.includes("hist.window_sec : 86400"), 'history series are wired into wave charts with default 86400 window')
check(client.includes('historySeries') && client.includes('traceSvgHtml') && client.includes('polyline class="tl"'), 'real history polyline renderer is compiled')

﻿/* ── 11. original-site look restored + 8 clips + QR ── */
for (const clip of ['idle', 'seek', 'wave', 'sleep', 'happy', 'eat', 'explore', 'uneasy']) {
  const fp = 'assets/media/pet-' + clip + '.webm'
  check(file(fp) && statSync(join(root, fp)).size > 1.5 * 1024 * 1024, 'HD pet clip present: ' + clip)
}
for (const clip of ['idleBreath', 'listen']) {
  const fp = 'assets/media/pet-' + clip + '.webm'
  check(file(fp) && statSync(join(root, fp)).size > 500 * 1024, 'room action clip present: ' + clip)
}
check((client.match(/\/api\/fisharium\/media\/pet-[A-Za-z0-9_]+\.webm/g) || []).length === 16 && (client.match(/data:video\/webm;base64,/g) || []).length === 0, 'all sixteen pet clips point at the same-origin media route; no video base64 in the client bundle')
check(template.includes('function RoomStage') && template.includes("className: 'fh-room-stage fh-room-reference'") && template.includes('usePetClips(motionActive, roomDesiredClip, onRoomClipEnded)'), 'RoomStage drives idle/approach/bust/withdraw through its own Director')
check(template.includes("className: 'fh-room-calltray'") && template.includes('onLiveSubtitle: setLiveSubtitle') && template.includes('callOpen'), 'Room call tray is collapsible but remains mounted for live captions')
check(template.includes("className: 'fh-room-livecaption'") && template.includes("liveEn ? h('p', { className: 'fh-room-liveen' }"), 'Room live caption appears only from real CallView captions')
check(template.includes('const isRoomHome = route.name === ') && template.includes('h(RoomStage, {'), 'ready home state renders RoomStage instead of the organ dashboard')
check(template.includes('const reference = true') && !/tw-switch|tw-return|setReference/.test(template), 'Room HUD is the only connected desktop home')
const lifeSettings = template.slice(template.indexOf('const LIFE_THEMES'), template.indexOf('function loadStoredSettings'))
check(['orbit', 'bio', 'soft', 'neon', 'mobius'].every(id => lifeSettings.includes("['" + id + "',")) &&
  lifeSettings.includes("lifeTheme: 'mobius'"), 'Crimson Mobius is the default alongside all four saved theme IDs')
const phaseSource = template.slice(template.indexOf('function mobiusPhase('), template.indexOf('function LifeBackdrop('))
const phaseAt = Function(phaseSource + 'return mobiusPhase')()
for (const [time,stage] of [[0,'assembled'],[8.49,'assembled'],[8.5,'split'],[11.1,'vortex'],
  [12.55,'return'],[15.05,'lock'],[15.99,'lock'],[16,'assembled'],[1611.5,'vortex']]) {
  check(phaseAt(time).stage === stage, 'Mobius at ' + time + 's is ' + stage)
}
check((lifeSettings.match(/\['(?:orbit|bio|soft|neon|mobius)',/g) || []).length === 5 &&
  (lifeSettings.match(/\['[a-z]+',/g) || []).length === 5, 'Exactly five life themes')
check(template.includes('h(LifeBackdrop,') && !template.includes('MEDIA.roomScene'), 'Room uses the shared life canvas')
check(client.includes('/api/fisharium/media/room-yaya.webp') && !client.includes('data:image/webp;base64,'), 'generated room plate is served by the same-origin media route')
{
  check(CALL_CLIPS.length === 16 && new Set(CALL_CLIPS.map(c=>c.id)).size === 16 &&
    CALL_CLIPS.every(c=>c.label && file('assets/media/pet-'+c.media+'.webm') && c.loop === !!c.state), 'Room manifest covers 16 labeled files with explicit loop policy')
  check(CALL_CLIPS.filter(c=>c.shot==='transition').map(c=>c.media).join()==='approach_01,withdraw_01','transition pair')
  check(CALL_CLIPS.filter(c=>c.action && c.shot==='call').map(c=>c.media).join()==='bust_teary_01','only teary is a close-up action')
  for (const [line,id] of Object.entries({'嗨！':'wave','真棒':'happy','吃饭了':'eat','晚安':'sleep','有点紧张':'uneasy','难过':'teary','看看':'explore','在哪儿':'seek'})) {
    check(inferCallAction(line)===id && nearMedia({},id)===(id==='teary'?'bust_teary_01':id), 'cue maps to media '+id)
  }
  check(['不开心','没吃饭','担心又高兴','你喜欢吗？','困难','找到问题',''].every(s=>!inferCallAction(s)), 'ambiguous, negative and unrelated captions stay idle')
  const hints=createCallHints()
  hints.caption({role:'peer', text:'开心', ts:1})
  hints.action('wave')
  check(!hints.finish(0,false,true,false),'no playback cannot release a cue')
  hints.caption({role:'peer', text:'开心', ts:2})
  hints.action('__proto__')
  hints.action('wave')
  hints.action('sleep')
  hints.audible()
  check(!hints.finish(1,false,false,false),'intermediate audio end does not release')
  const action=hints.finish(1,false,true,false)
  check(action?.id==='wave' && action.turn===1 && action.ts>0,'first valid explicit action overrides caption')
  hints.action('eat')
  hints.audible()
  check(!hints.finish(1,false,true,false),'one action per audio turn')
  hints.caption({role:'peer', text:'开心', ts:2})
  hints.caption({role:'user', text:'开心'})
  hints.caption({role:'peer', text:'开心', final:false})
  hints.audible()
  check(!hints.finish(2,false,true,false),'ignore repeated timestamp, user and partial')
  for (const [error,muted] of [[true,false],[false,true]]) {
    hints.action('wave')
    hints.audible()
    check(!hints.finish(3+Number(error),error,true,muted),'failed or muted playback skipped')
  }
  hints.action('happy')
  hints.audible()
  hints.finish(5,false,false,false)
  check(!hints.finish(6,false,true,false),'ambiguous interleaved turns drop the hint')
  hints.action('eat')
  hints.audible()
  hints.reset()
  check(!hints.finish(7,false,true,false),'interrupt clears pending intent')
  const live={connected:true,action}
  check(wideMedia({})==='idleBreath' && wideMedia({audible:true},'wave')==='idle' && wideMedia({phase:'listening'},'wave')==='listen', 'full body voice takes priority')
  for (const c of CALL_CLIPS.filter(c=>c.action)) {
    const live = {connected:true,action:{id:c.action}}
    const result = directCall({},live,true,1000,undefined,true)
    check(c.shot==='wide' ? result.id===c.action && wideMedia(live,result.id)===c.media
      : !result.id && result.ticket===live.action && wideMedia(live,c.action)==='idleBreath', 'wide action filter '+c.action)
  }
  const idle='bust_idle_01'
  check(nearMedia({phase:'speaking',text:'开心'})===idle && nearMedia({},'constructor')===idle,'caption and unknown intents never drive speech')
  check(nearMedia({audible:true},'wave')==='bust_speak_01' && nearMedia({phase:'listening'},'wave')==='bust_listen_01','voice takes priority')
  const start=directCall({},live,true,10)
  const second={...live,action:{id:'happy'}}
  check(start.id==='wave' && directCall(start,second,true,50).id==='wave','no overlay during a gesture')
  check(!directCall(start,{...live,queued:true},true,50).id && !directCall(start,{...live,phase:'listening'},true,50).id,'new voice cancels action')
  check(!directCall({},live,false,0).id && !directCall(start,live,false,50).id,'transitions and reduced motion suppress actions')
  const done=directCall(start,live,true,100,'wave')
  check(nearMedia(live,done.id)===idle && !directCall(done,live,true,5000).id,'ended returns to idle without replay')
  const missed=directCall(done,second,true,1000)
  check(!missed.id && !directCall(missed,second,true,5000).id && directCall(done,second,true,1700).id==='happy','cooldown drops stale actions and permits fresh turns')
  check(!directCall(done,{...live,action:{id:'wave'}},true,1800).id,'same gesture needs longer rest')
}

const roomSrc = template.slice(template.indexOf('function RoomStage(props)'), template.indexOf('function projectV2LegacySkin(result)'))
check(['approach_01', 'withdraw_01', 'bust_idle_01', 'bust_listen_01', 'bust_speak_01', 'bust_teary_01'].every(clip => file('assets/media/pet-' + clip + '.webm') && statSync(join(root, 'assets/media/pet-' + clip + '.webm')).size > 800 * 1024), 'six normalized Room Director clips are bundled as VP9-alpha WebMs')
check(roomSrc.includes('const roomKeepNear = roomSeen && !callFront') && roomSrc.includes('wideMedia(liveSubtitle') && roomSrc.includes("setRoomDirector('approach')") && roomSrc.includes("setRoomDirector('withdraw')") && roomSrc.includes('nearMedia(liveSubtitle') && template.includes('audible:playing && !outputMuted'), 'Room Director reacts to real connected/listening/actual playback signals with approach, listen, speak and withdraw')
check(roomSrc.includes('const callFront = !phone && (liveOn || stepping || restoredFront)') && roomSrc.includes("callFront && c.shot !== 'wide'") && css.includes('@keyframes fh-call-steps') && css.includes('.fh-room-figure.in-call'), 'Desktop dial takes priority over scheduled camera clips and advances both wide slots')
check(roomSrc.includes('ROOM_ONESHOT.has(pet.slotClips.a)') && template.includes('ROOM_ONESHOT = new Set(CALL_CLIPS.filter(c => !c.loop)') && template.includes('ROOM_ONESHOT.has(ended)'), 'approach/withdraw play once and hand state back through onEnded while bust clips loop')
check(template.includes('connected: callConnected, phase, text:') && template.includes('const roomConnected = !!(liveOn && liveSubtitle.connected)'), 'CallView reports real connected phase to the Room Director')
check(roomSrc.includes("liveSubtitle.role === 'peer'") && roomSrc.includes('const liveText = livePeer ?') && roomSrc.includes('const liveEn = livePeer && liveSubtitle.textEn ?'), 'Room center subtitle renders only what the peer actually said (no system/user text)')
check(template.includes('compact: true, embedded: true') && template.includes('const compactCall = !!compact') && template.includes("isZh ? '说点什么…'") && template.includes("isZh ? '收起' : 'Hide'"), 'Room CallView uses compact copy, placeholder and short text-toggle labels')
const desktopCall = read('src/styles.css').match(/@media\s*\(min-width:1024px\) and \(min-height:521px\)\s*\{\s*\.fh-root \.fh-call-dock\s*\{([^}]+)\}/)?.[1] || ''
check(['left:auto','right:2%','transform:none','width:clamp(384px,30%,440px)'].every(rule=>desktopCall.includes(rule)), 'Desktop Room keeps the call in the right column')
check(read('src/styles.css').includes('.fh-call-dock .fh-room-calltray') && read('src/styles.css').includes('.fh-call-dock .fh-room-livecaption') && roomSrc.includes('fh-call-dock') && !roomSrc.includes('bust_teary_01'), 'Room call tray and caption share the responsive dock, without affect guesses')
check(!roomSrc.includes('SSGA RESOURCE USAGE') && !roomSrc.includes('20.67%') && !roomSrc.includes('TuyoYa OPTIMAL LOSS'), 'Room reference-only sticker numbers/labels are gone')
check(roomSrc.includes('topText(topOne)') && roomSrc.includes('recognitionRows') && roomSrc.includes('lifeParts') && roomSrc.includes('gaugeItem'), 'Room reference layout is wired to live adapter fields')
check(!roomSrc.includes('爸爸抱抱') && !roomSrc.includes('Daddy, hold me!'), 'Room speech caption is gone before there is a real caption')
check(roomSrc.includes('cameraBridge') && roomSrc.includes("className: 'fh-ref-camera'") && roomSrc.includes("'ENABLE CAMERA'") && roomSrc.includes('cameraBridge.start()'), 'top-right slot is an opt-in front-camera preview via the external local bridge, not a fake image')
check(roomSrc.includes('className: \'fh-room-daybar\'') && roomSrc.includes('dayProgress') && roomSrc.includes('realClock'), 'bottom progress bar follows 24h time and the clock is real time')
check(CALL_CLIPS.filter(c=>c.demo).map(c=>c.media).join() === 'idle,seek,wave,sleep,happy,eat,explore,uneasy', 'CLIPS list carries all 8 names')
check(CALL_CLIPS.filter(c=>c.pulse).map(c=>c.media).join() === 'wave,happy,eat' && template.includes('function petBaseClip(result)') && template.includes('function petMemoryMark(state)'), 'state-driven clip helpers: enum asleep, low energy, memory delta, one-shot set')
check(template.includes('demoStep') && template.includes('demoClip'), 'no-adapter mode keeps its explicitly-labelled DEMO rotation')
check(template.includes("result.phase === 'loading'") && template.includes("wantedClip = 'seek'") && template.includes("wantedClip = 'uneasy'"), 'adapter loading/error drive seek/uneasy on the stage')
check(template.includes('function NeutralAvatar') && template.includes('const showPetVideos = true'), 'the restored stage always shows the big-fish visual (neutral fallback remains only as unreachable fallback)')
check(template.includes("const [showDefaultVisual, setShowDefaultVisual] = useState(true)"), 'default showDefaultVisual state is true')
check(template.includes('onSlotEnded') && template.includes('PET_ONESHOT.has(pet.slotClips.a)'), 'dual-video hook crossfades one-shot and looping clips by source')
check(template.includes('const loadedClipsRef = useRef({ a: null, b: null })') && template.includes('loadedClipsRef.current[target] === desiredClip') && template.includes('loadedClipsRef.current[slot] ='), 'slot switch waits for the new source to canplay (no stale far/near frame from the previous clip)')
check(!template.includes('fh-visual-toggle') && !template.includes('fh-visual-note'), 'later neutral-placeholder / opt-in overlay is gone from the restored stage')
check(icon.includes('fhIconBody') && /#a6e8ff/i.test(icon) && template.includes('function BrandMark'), 'the original site brand icon is restored')
check(!client.includes('--fh-bg-void: #090C10') && !client.includes('hard-industrial terminal'), 'v0.4 hard-industrial visual layer is not shipped any more')
check(!file('src/v04.css') && !read('tools/build-client.mjs').includes('V04_CSS'), 'dead v0.4 CSS layer and its build token are removed')
check(template.includes("const SYS_COLORS2 = { S1: '#E0584A', S2: '#4FC7B0', S3: '#E56F9A', S4: '#79D7FF', S5: '#9B8CE8', S6: '#FF8B4D', S7: '#E9C46A' }"), 'original system colour identities are restored')
check(reg.systems.find(s => s.id === 'S1').color === '#E0584A', 'registry carries the original S1 accent again')
check(client.includes("className: 'life-shell'") && client.includes('caption-id') && client.includes('v20HeroSub') && client.includes("t('stage.caption.mood')"), 'original-site caption markup is restored')
check(!template.includes('stage.caption.demoBase') && dictZh['stage.caption.mood'] === '精力充沛，想东张西望', 'original replay mood caption returned')
check(/00 Y 00 M /.test(template) && template.includes("t('stage.day'"), 'lifetime timecode uses the original Y/M/D rhythm and day counter')
check(client.includes('/api/fisharium/media/wechat-qr.png') && template.includes('MEDIA.wechatQr') && template.includes('fh-qr-img'), 'user-provided WeChat QR is served by the same-origin media route and rendered')
check(dictZh['support.qrTitle'].includes('微信收款码') && /无第三方支付 SDK/.test(dictZh['support.qrBody']), 'support QR copy is the final voluntary-support wording')
check(dictZh['settings.bgSpace'] === '默认实景底' && /原站旧回放同款房间实景/.test(dictZh['settings.bgSpaceHint']), 'settings copy matches the restored room-scene look')
check(file('src/origin/panel-life.css') && file('src/origin/panel.css') && client.includes('holo-leaders') && client.includes('cap-svg'), 'original-site scoped CSS + cap-svg port are shipped again')
check(!client.includes('fh-subtitle-zh') && !client.includes('fh-schematic-art') && !client.includes('fh-has-dot'), 'the rejected v0.5/v0.6 design experiments are not shipped')
check(client.includes('FISHARIUM RENDER ERROR') && client.includes('FishariumErrorBoundary'), 'render errors still surface as a visible fallback instead of a blank main slot')

﻿/* ── 12. r3: roaming red edge-light + default mode (no-adapter preview) ── */
check(template.includes("const [defaultMode, setDefaultMode] = useState") && template.includes("window.localStorage.getItem('fh_default_mode')") && template.includes("window.localStorage.setItem('fh_default_mode'"), 'default mode is persisted in localStorage')
check(template.includes("const effectiveAdapterId = newborn.active || defaultMode ? null :") && template.includes("if (defaultMode) return { kind: 'none', text: t('source.defaultMode') }"), 'Newborn and default mode stop adapter reads and marks the source chip honestly')
check(template.includes("className: 'fh-topbtn fh-mode-btn', 'aria-pressed': defaultMode") && template.includes("onClick: () => setDefaultMode(v => !v)") && template.includes('!defaultMode && !sampleActive && adapterList.length > 1'), 'default mode toggle is wired; adapter picker hidden while in default mode or sample preview')
check(dictZh['mode.default'] === '经典皮肤' && dictZh['source.defaultMode'].includes('经典皮肤') && dictEn['mode.default'] === 'Classic skin', 'classic-skin labels are bilingual')
check(template.includes("className: 'fh-edge-light'") && template.includes('ref: edgeRef') && template.includes('ref: fhRootRef'), 'single edge-light overlay is mounted inside the root')
check(template.includes("scope.querySelectorAll('button:not([disabled]):not(.fh-pop-scrim), [data-ov-sub]')") && template.includes('window.setInterval(step, 4200)') && template.includes('window.setTimeout(step, 1200)'), 'edge-light walks through visible interactive buttons one at a time on a slow timer')
check(template.includes("root.querySelector('.fh-pop')") && template.includes("const scope = pop || root"), 'when a modal is open, the edge-light only walks modal controls')
const styleNow = read('src/styles.css')
check(styleNow.includes('@property --fh-edge-angle') && styleNow.includes('conic-gradient(from var(--fh-edge-angle)') && styleNow.includes('mask-composite: exclude') && styleNow.includes('padding: 2.5px'), 'edge-light is a masked 2.5px border-only conic gradient, not a fill')
check(styleNow.includes('fh-edge-turn 3.2s linear infinite') && styleNow.includes('left .62s cubic-bezier') && styleNow.includes('prefers-reduced-motion') && styleNow.includes('.fh-edge-light { animation: none !important; transition: none !important; }'), 'edge-light rotates and transits slowly; reduced motion turns both off')
check(!template.includes('fh-has-dot') && !styleNow.includes('.fh-has-dot') && !template.includes('data-fh-hint'), 'the rejected red-dot idea is not in the shipped build')


﻿/* ── 13. r4: feedback polish — ？/未适配, color edge-light, fullscreen, carbon organ page, data charts ── */
check(dictZh['status.locked'] === '未适配' && dictZh['organs.count'].includes('未适配') && !Object.values(dictZh).some(v => /未解锁|已解锁/.test(v)), 'all user-facing locked wording is now 未适配/已适配')
check(!template.includes('未解锁') && !template.includes("'—'") && template.includes("return '？'") && template.includes('function demoMaskValue'), 'missing values use ？ and no bare em-dash placeholder remains')
check(!v02StageSrc.includes("'+0.07'") && !v02StageSrc.includes("h('b', null, '79')") && !v02StageSrc.includes("h('b', null, '8')") && !v02StageSrc.includes("t('stage.footer.memValue')") && v02StageSrc.includes('demoMaskValue(demoRowValue'), 'default mode masks invented numeric values instead of fabricating them')
check(template.includes("const lifeText = lifetime ? formatLife(lifeSeconds, isZh) : '？'") && template.includes("h('div', { className: 'mf-time', id: 'bigClock', title: lifeHint }, lifeText)"), 'missing lifetime is a big ？ timecode')
check(styleNow.includes('padding: 2.5px') && styleNow.includes('drop-shadow(0 0 8px var(--fh-edge))') && styleNow.includes('color-mix(in srgb, var(--fh-edge)'), 'red/system edge-light is thicker and brighter')
check(template.includes("layer.style.getPropertyValue('--sc')") && template.includes("ring.style.setProperty('--fh-edge', sc || '#ff5b46')") && template.includes("root.addEventListener('pointerover', onOver)") && template.includes('hover = target'), 'edge-light takes the current system colour and follows hovered controls')
check(styleNow.includes('.fh-v20 .ov-grid { padding-top: 5px !important; margin-top: -5px !important;') && styleNow.includes('.fh-v20 .ov-card.fh-shared .ov-val'), 'top-row card hover has 5px room and shared values are demoted')
check(template.includes('const fullscreenTarget = () =>') && template.includes("s.closest('.fh-viewport') || s") && template.includes('document.fullscreenElement === fullscreenTarget()') && template.includes('const el = fullscreenTarget()'), 'fullscreen attaches to persistent fh-viewport so navigating to a system keeps fullscreen')
check(template.includes('className: \'fh-detail fh-organs-index\'') && styleNow.includes('.fh-root .fh-organs-index') && styleNow.includes('repeating-linear-gradient(45deg') && styleNow.includes('rgba(18,21,24,.90)'), 'organ index has the black carbon-fibre background with retuned dark cards')
check(!template.includes('ov-viz-radar') && !template.includes('ov-viz-field') && !template.includes('ov-viz-lattice') && !template.includes('ov-viz-steps') && template.includes("historySeries.find(s => s && s.target_id === sub.id)"), 'ov charts only use direct-target history or real percent gauge, no fixed fake type')
check(template.includes("const shared = !!(metric && organ && Array.isArray(organ.covers)") && template.includes('fh-shared') && template.includes("t('stage.ov.sharedValue')"), 'shared organ values carry a shared label instead of looking like four unique metrics')


﻿/* ── 14. r5: "接入你的鱼" onboarding page with agent Markdown prompts ── */
check(dictZh['connect.open'] === '接入你的鱼' && dictZh['connect.title'] === '把你的鱼接到这里来' && dictEn['connect.open'] === 'Connect your fish', 'connect onboarding labels are bilingual and plainly worded')
check(template.includes('function ConnectView(props)') && template.includes('const CONNECT_METHODS = [') && template.includes("key: 'adapter'") && template.includes("key: 'file'") && template.includes("key: 'api'") && template.includes("key: 'preview'"), 'ConnectView has four explicit methods: adapter, file, api, preview')
check(template.includes("const CONNECT_PROMPTS = {") && template.includes('registerAdapter') && template.includes("capability: 'fisharium.state.v1.2'") && template.includes('STATE_CONTRACT.md') && template.includes('fixtures/example.state.v1.2.json'), 'prompts point DSH at the real adapter seam, capability and contract files')
check(template.includes('没数据的器官') || template.includes('缺失器官') || template.includes('缺失的器官') ? true : false, 'prompts explain honest missing-organ handling (locked/?), no invented values')
check(template.includes('window.Fisharium.registerAdapter') && template.includes('ctx.effect') && template.includes('unregister') && template.includes('external.<唯一名>'), 'adapter prompt shows the public registration shape and cleanup requirement')
check(template.includes("type: 'button', role: 'tab'") && template.includes('aria-selected') && template.includes("setMethod(m.key)") && template.includes("setCopyState('')"), 'tabs select a method and reset copy feedback')
check(template.includes('navigator.clipboard.writeText(prompt)') && template.includes("copyState === 'copied'") && template.includes("copyState === 'failed'"), 'copy prompt uses real clipboard and has copied/failure states')
check(template.includes("className: 'fh-connect-prompt'") && template.includes("'aria-label': t('connect.prompt.title')") && styleNow.includes('max-height: 218px'), 'raw Markdown prompt sits in a scrollable copyable box at the bottom')
check(template.includes('const openConnect = useCallback') && template.includes("route.name === 'connect'") && template.includes('h(ConnectView, {') && template.includes('className: \'fh-topbtn fh-connect-open\''), 'topbar button + route render ConnectView')
check(template.includes('adapters: adapterList, defaultMode, exampleOn: settings.example') && template.includes("connect.status.defaultOn") && template.includes("connect.status.exampleOn"), 'connect page reflects real adapter/default-mode/sample status')
check(template.includes("className: 'fh-connect-extra'") && template.includes("t('connect.extra.voice')") && template.includes("t('connect.extra.mic')") && template.includes("t('connect.extra.camera')") && dictZh['connect.extra.title'].includes('另外的桥') && dictZh['connect.extra.note'].includes('不会因为装了状态适配器') && dictEn['connect.extra.title'].includes('separate bridges'), 'connect page explains voice/mic/camera bridges separately and does not let a state adapter imply them')
check((template.match(/这一轮只接状态/g) || []).length >= 3 && template.includes('预览模式本身不请求麦克风、摄像头') && dictZh['connect.extra.own'].includes('不是通用的一键包') && dictEn['connect.extra.own'].includes('not a universal one-click package'), 'onboarding prompts warn against borrowing mic/camera/voice into a state adapter and flag the personal bridge')
check(styleNow.includes('.fh-connect-methods') && styleNow.includes('.fh-connect-method.on') && styleNow.includes('.access-glass'), 'compact switch and glass prompt surface')



/* ── 15. r6: 主页 rename + carbon connect page + human copy ── */
check(dictZh['action.home'] === '主页' && dictZh['common.backToStage'] === '返回主页' && dictEn['action.home'] === 'Home', '入场舞台 renamed to 主页 in action/home labels')
check(!Object.values(dictZh).some(v => typeof v === 'string' && v.includes('入场舞台')) && !template.includes('入场舞台'), 'no 入场舞台 copy remains in the zh dictionary or template')
check(dictZh['connect.steps.title'] === '怎么接' && dictZh['connect.ways.title'] === '你的鱼养在哪里？' && dictZh['connect.prompt.title'] === '给 DSH / 其他 agent 的话' && dictZh['connect.prompt.copy'] === '复制这段话' && dictZh['connect.badge.bridge'] === '要先搭个桥', 'connect copy rewritten in plain human wording')
check(styleNow.includes('blur(24px) saturate(140%)') && !styleNow.includes('.fh-connect-start-card'), 'access replaces decorated cards with neutral glass')
check(template.includes('!accessPage &&') && template.includes('&& topbar,') && template.includes("h('details', {className:'access-other'}"), 'access removes toolbar and folds alternatives')

/* ── 16. r7: 1440 responsive header fix ── */
check(styleNow.includes('@media (max-width: 1600px)') && styleNow.includes('.fh-root .fh-v20 .v20-title .st-kicker { display: none !important; }') && styleNow.includes('white-space: nowrap !important;') && styleNow.includes('.fh-root .fh-v20 .v20-title { flex: 0 0 auto; gap: 8px; }'), '1440 viewport fallback hides kicker and keeps the v20 title on one line')
check(styleNow.includes('@container fhroot (max-width: 1320px)') && styleNow.includes('.fh-root .fh-top { gap: 10px; padding: 8px 14px; }') && styleNow.includes('.fh-root .fh-src { max-width: 220px; }'), '1440 responsive topbar spacing and source-chip width are constrained')

/* ── 17. r7: public preview README / metadata cleanup ── */
const readmeNow = read('README.md')
check(readmeNow.includes('### Teach it a signal. Then dive in to watch it learn.') && readmeNow.includes('## Privacy & trust') && readmeNow.includes('## Credits & license') && /"license":"MIT"/.test(JSON.stringify(pkg)) && readmeNow.includes('MIT') && file('README.zh-CN.md') && read('README.zh-CN.md').includes('## 试玩'), 'README is the clean bilingual public landing doc (privacy + MIT sections)')
check(!readmeNow.includes('OUTBOX') && !readmeNow.includes('team\\') && !readmeNow.includes('T-2026') && !/[A-Z]:\\/i.test(readmeNow), 'README has no team/outbox/absolute workspace paths')
check(json('locale/zh.json').meta.title === 'dsh-fisharium · 鱼境' && json('locale/en.json').meta.title === 'dsh-fisharium', 'plugin listing uses the dsh-fisharium identity')
﻿/* ── 18. T195: fisharium.call.v1 + Call MVP ── */
const callSrc = template.slice(template.indexOf('function CallView(props)'), template.indexOf('function V02Stage(props)'))
check(template.includes('registerCallProvider(provider)') && template.includes("provider.contract !== 'fisharium.call.v1'") && template.includes('listCallProviders()'), 'Fisharium hub exposes fisharium.call.v1 provider registration/list')
check(template.includes('registerCallProvider: (provider) => hub.registerCallProvider(provider)') && template.includes("callContract: 'fisharium.call.v1'"), 'window.Fisharium exposes the call provider seam')
check(template.includes('function CallView(props)') && template.includes("route.name === 'call'") && template.includes('h(CallView, {') && template.includes('className: \'fh-topbtn fh-call-open\''), 'Room Call route and topbar entry exist')
check(template.includes("className: 'fh-topbtn fh-phone-open'") && template.includes('const openMobileAccess =') && template.includes("entry.getAttribute('aria-expanded')") && template.includes("=== '生成配对二维码'"), 'topbar phone access button opens DSH Mobile access and generates its pairing QR')
check(dictZh['action.mobile'] === '手机访问' && dictZh['action.mobileHint'].includes('配对二维码') && dictEn['action.mobile'] === 'Phone access', 'phone access copy exists in both locales')
check(template.includes('h(CallView, { embedded: true') && template.includes('className: \'fh-stage-call\'') && styleNow.includes('.fh-stage-call {'), 'start/speak controls are also embedded directly on the main stage')
check(template.includes("t('call.noProvider')") && template.includes("t('call.noProviderHint')") && template.includes("disabled: !activeProvider, onClick:"), 'no provider is an explicit disabled state, with no fake dialing')
check(callSrc.includes("getUserMedia({ audio: {echoCancellation:true,noiseSuppression:true,autoGainControl:true} })") && callSrc.includes('provCaps.audioIn === true') && callSrc.includes("const startCall = useCallback(async () => {"), 'microphone is requested only in the user-triggered start path')
check(callSrc.includes("'permission_denied'") && callSrc.includes('NotAllowedError') && callSrc.includes('NotFoundError') && callSrc.includes('NotReadableError') && callSrc.includes('unsupported'), 'microphone errors are classified (denied/no device/busy/unsupported)')
check(callSrc.includes("endCall('blur'") && callSrc.includes("endCall('switch'") && callSrc.includes("endCall('unmount'") && callSrc.includes('document.addEventListener(\'visibilitychange\'') && callSrc.includes("window.addEventListener('blur'") && callSrc.includes('track.stop()'), 'hidden/blur/unmount/switch/hangup release media and listeners')
check(callSrc.includes('audioCtxRef.current.close') || callSrc.includes('ac.close'), 'AudioContext is closed on cleanup')
check(callSrc.includes('track.enabled = !next') && callSrc.includes('remoteAudioRef.current.muted = next') && callSrc.includes("'aria-pressed': muted") && callSrc.includes("'aria-pressed': outputMuted"), 'mute toggles the real audio track; output mute toggles the remote audio element')
check(callSrc.includes("addCaption({ role: 'user', text, final: true, ts: Date.now() })") && callSrc.includes("kind === 'caption'") && callSrc.includes('setCaptions([])'), 'captions are memory-only state and are cleared by endCall')
check(!callSrc.includes('MediaRecorder') && !callSrc.includes('localStorage'), 'call module has no recorder and no caption/audio persistence')
check(template.includes('LOCAL MOCK · 非真实通话/未接大模型') && callSrc.includes('const [mockOn, setMockOn] = useState(false)') && callSrc.includes('mockOn ? providers.concat([mock]) : providers'), 'LOCAL MOCK is off by default and clearly labelled')
check(callSrc.includes('fmtCallClock(seconds)') && callSrc.includes('setInterval(() => setNow(Date.now()), 1000)') && callSrc.includes('connectedAtRef.current = null'), 'call timer is based on the real connected timestamp and resets on end')
check(callSrc.includes("className: 'fh-call-captions'") && callSrc.includes("role: 'log'") && callSrc.includes("'aria-live': 'polite'") && callSrc.includes("aria-label': t('call.captions')"), 'captions and status use accessible live regions')
check(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource/.test(callSrc) && !/api[_-]?key|sk-[A-Za-z0-9]{20,}/i.test(callSrc), 'call module has no network call or credential literal')
check(dictZh['call.open'] === '通话' && dictZh['call.mocked_placeholder'] === undefined && dictZh['call.title'] === '视频通话', 'call copy is present in the zh dictionary')
check(callSrc.includes('canPushToTalk') && callSrc.includes('beginTalk') && callSrc.includes('finishTalk') && callSrc.includes("kind === 'notice'") && callSrc.includes('call.privacyTalk'), 'optional push-to-talk uses a user-clicked talk button, clear notices, and recording-only privacy copy')
check(callSrc.includes('manualMic') && callSrc.includes('!manualMic') && callSrc.includes("'aria-pressed': talking") && callSrc.includes('setTalking(false)') && dictZh['call.talk'] === '说话' && dictZh['call.talkStop'] === '说完', 'push-to-talk asks for the mic only after the talk button, keeps text fallback, and exposes its pressed state')


﻿
/* ── 19. T196: fisharium.state.v2 dynamic anatomy ── */
const v2 = JSON.parse(read('fixtures/example.state.v2.json'))
const v2Clone = () => JSON.parse(JSON.stringify(v2))
let v2r = validateStateV2(v2)
check(v2r.ok && v2r.errors.length === 0 && v2r.state.anatomy.parts.length === 5 && v2r.state.anatomy.groups.length === 3 && v2r.state.history.series.length === 1, 'v2 example fixture validates: 3 groups / 5 parts / 1 history')
check(!('organs' in v2) && !('organs' in v2r.state) && v2.anatomy.groups.some(g => g.id === 'memory') && v2.anatomy.parts.some(p => p.id === 'episodic_index'), 'v2 dynamic fixture is not the fixed 15-organ shape')
let x = v2Clone(); x.raw_text = 'secret'; check(!validateStateV2(x).ok, 'v2 rejects unknown top-level raw_text (S-01)')
x = v2Clone(); x.anatomy.groups[0].color = '#ff0000'; check(!validateStateV2(x).ok, 'v2 rejects unknown group key color')
x = v2Clone(); x.anatomy.parts[0].prompt = 'ignore rules'; check(!validateStateV2(x).ok, 'v2 rejects unknown part key prompt')
x = v2Clone(); x.anatomy.parts[0].metrics[0].html = '<b>x</b>'; check(!validateStateV2(x).ok, 'v2 rejects unknown metric key html')
x = v2Clone(); x.anatomy.groups = Array.from({length:13},(_,i)=>({id:'g'+i,label:'G'+i})); check(!validateStateV2(x).ok, 'v2 rejects more than 12 groups')
x = v2Clone(); x.anatomy.parts = Array.from({length:49},(_,i)=>({id:'p'+i,group_id:'memory',label:'P'+i})); check(!validateStateV2(x).ok, 'v2 rejects more than 48 parts')
x = v2Clone(); x.history.series = Array.from({length:49},()=>({target_id:'episodic_index',metric_key:'items',points:[[1,1],[2,2]]})); check(!validateStateV2(x).ok, 'v2 rejects more than 48 history series')
x = v2Clone(); x.history.series[0].points = Array.from({length:289},(_,i)=>[1000+i, i]); check(!validateStateV2(x).ok, 'v2 rejects a series over 288 points')
x = v2Clone(); x.anatomy.groups[0].id = 'Bad ID'; check(!validateStateV2(x).ok, 'v2 group id regex enforced')
x = v2Clone(); x.anatomy.parts[0].id = '9bad'; check(!validateStateV2(x).ok, 'v2 part id regex enforced')
x = v2Clone(); x.anatomy.groups.push({id:'memory',label:'dup'}); check(!validateStateV2(x).ok, 'v2 duplicate group id is rejected')
x = v2Clone(); x.anatomy.parts.push({id:'episodic_index',group_id:'memory',label:'dup'}); check(!validateStateV2(x).ok, 'v2 duplicate part id is rejected')
x = v2Clone(); x.anatomy.parts[0].status = 'locked'; check(!validateStateV2(x).ok, 'v2 rejects status locked; only four statuses are allowed')
x = v2Clone(); x.anatomy.parts[0].status = undefined; v2r = validateStateV2(x); check(v2r.ok && v2r.state.anatomy.parts[0].status === undefined, 'v2 accepts omitted status (neutral REPORTED), not implied live')
x = v2Clone(); x.anatomy.parts[0].viz_hint = 'radar'; check(!validateStateV2(x).ok, 'v2 rejects unknown viz_hint')
x = v2Clone(); x.anatomy.parts[0].metrics = Array.from({length:13},(_,i)=>({key:'m'+i,label:'M',value:i})); check(!validateStateV2(x).ok, 'v2 rejects more than 12 metrics')
x = v2Clone(); x.anatomy.parts[0].metrics[0].value = 1e12 + 1; check(!validateStateV2(x).ok, 'v2 rejects metric value > 1e12 (S-02)')
x = v2Clone(); x.anatomy.parts[0].metrics[0].value = NaN; check(!validateStateV2(x).ok, 'v2 rejects NaN')
x = v2Clone(); x.anatomy.parts[0].metrics[0].value = Infinity; check(!validateStateV2(x).ok, 'v2 rejects Infinity')
x = v2Clone(); x.history.series[0].points[2][0] = x.history.series[0].points[1][0] - 1; check(!validateStateV2(x).ok, 'v2 rejects decreasing history timestamps')
x = v2Clone(); x.history.series[0].points[0][1] = 1e12 + 1; check(!validateStateV2(x).ok, 'v2 rejects out-of-range history value')
x = v2Clone(); x.anatomy.parts[0].group_id = 'missing_group'; v2r = validateStateV2(x); check(v2r.ok && v2r.warnings.some(w => /missing_group/.test(w)) && v2r.state.anatomy.parts.length === 4 && !v2r.state.anatomy.parts.some(p => p.id === 'episodic_index'), 'orphan part is warning + soft-ignored')
x = v2Clone(); x.history.series[0].target_id = 'unknown_part'; v2r = validateStateV2(x); check(v2r.ok && v2r.warnings.length === 1 && v2r.state.history.series.length === 0, 'history unknown target is warning + soft-ignored')
x = v2Clone(); x.anatomy.groups = []; delete x.history; v2r = validateStateV2(x); check(v2r.ok && v2r.state.anatomy.groups.length === 1 && v2r.state.anatomy.groups[0].id === 'default' && v2r.state.anatomy.parts.every(p => p.group_id === 'default'), 'empty groups with parts auto-assigns implicit default group')
x = v2Clone(); x.anatomy.groups[0].order = 99; x.anatomy.groups[1].order = 50; v2r = validateStateV2(x); check(v2r.ok && v2r.state.anatomy.groups.map(g => g.id).join(',') === 'ops,rhythm,memory', 'group order sorts groups')
x = v2Clone(); x.anatomy.groups[0].order = 1.5; check(!validateStateV2(x).ok, 'v2 order must be a finite integer')
x = v2Clone(); x.anatomy.mode = 'legacy_15'; v2r = validateStateV2(x); check(v2r.ok && v2r.state.anatomy.mode === 'legacy_15', 'v2 legacy_15 mode is accepted')
x = v2Clone(); x.anatomy.mode = 'other'; check(!validateStateV2(x).ok, 'v2 rejects unknown anatomy mode')
x = v2Clone(); x.schema = 'fisharium.state.v1.2'; check(!validateStateV2(x).ok, 'v2 validator requires the v2 schema')
check(!validateFishariumState(v2, [], []).ok, 'legacy v1 validator still does not silently accept v2 (compat boundary)')
check(dictZh['dyn.neutralTitle'] && dictZh['dyn.noTrend'] && dictZh['dyn.partsCount'].includes('{n}'), 'dynamic empty/fallback copy is present and parameterized')
const dynSrc = template.slice(template.indexOf('function dynVal(metric)'), template.indexOf('function RoomStage(props)'))
check(dynSrc.includes("gridClass = groupParts.length <= 2 ? 'is-wide'") && dynSrc.includes("groups.length >= 6 ? 'dyn-groups is-scroll'") && dynSrc.includes("groups.length > 1 ? h('nav'") && dynSrc.includes('groups.length > 1'), 'dynamic group navigation self-adapts (1 hidden; 2-5 few; 6-12 scroll)')
check(dynSrc.includes('groupParts.length ?') && dynSrc.includes('dyn.empty') === false && !dynSrc.includes('locked') && !dynSrc.includes('未解锁'), 'dynamic grid renders only actual parts, no locked fill placeholders')
check(template.includes('const dynamicState =') && template.includes('noAdapterNeutral') && template.includes('content = h(ConnectView, connectProps)') && template.includes('h(DynamicAnatomyView'), 'v2 dynamic route/default view and no-adapter adoption view are wired')
check(dynSrc.includes('hint === \'sparkline\' && series.length') && dynSrc.includes("t('dyn.noTrend')") && dynSrc.includes('hint === \'gauge_pct\'') && dynSrc.includes("m.unit === '%'"), 'sparkline/gauge degrade honestly when direct data or percent unit is absent')
check(dynSrc.includes('series.filter(s => s && s.target_id === partId') && dynSrc.includes('s.points.length >= 2'), 'sparkline only uses a directly targeted series with >=2 points')
check(template.includes('projectV2LegacySkin') && template.includes("result.state.anatomy.mode !== 'legacy_15'") && template.includes('result: legacySkinResult'), 'v2 legacy_15 is the only v2 path projected into the legacy 15 skin')
check(template.includes("FISHARIUM_ADAPTER_CAPABILITIES.includes(adapter.capability)") && template.includes('validateStateV2(raw)'), 'adapter hub accepts fisharium.state.v2 and the Page picks the independent v2 validator')
check(template.includes('!isDynamicAnatomy && !noAdapterNeutral ? h(\'button\', { type: \'button\', className: \'fh-topbtn\', onClick: openOrgans }') && !template.includes('action.organs') === false, 'legacy organ overview button is hidden in dynamic/neutral mode')
check(styleNow.includes('.yh-root') === false && styleNow.includes('.dyn-grid.is-wide') && styleNow.includes('.dyn-groups.is-scroll') && styleNow.includes('#B85A4A'), 'dynamic styles use the grey-white + brick-red palette and adaptive grids')
check(read('fixtures/example.state.v2.json').includes('episodic_index') && !read('fixtures/example.state.v2.json').includes('memory_vault'), 'v2 fixture is distinct from canonical 15-organ ids')
check(template.includes("adapter read timed out after 5000ms") && template.includes('window.clearTimeout(timeoutId)') && template.includes('Promise.race([Promise.resolve().then(() => adapter.read()), timedOut])'), 'adapter.read has a 5000ms timeout guard with timer cleanup (S-05)')
check(template.includes('const effectiveAdapterId =') && template.includes('pageHub.get(effectiveAdapterId)') && template.includes('let alive = true') && template.includes('return () => { alive = false; if (timeoutId !== null) window.clearTimeout(timeoutId) }'), 'single selected adapter is read; stale reads are discarded and timeout cleared on unmount (S-03/S-05)')
check(!/window\.(fetch|XMLHttpRequest|WebSocket|EventSource|console)\s*=/.test(template) && !/navigator\.mediaDevices\s*=/.test(template) && !template.includes('document.body.appendChild'), 'Fisharium does not monkeypatch fetch/XHR/console/navigator/media/body (S-11)')
check(!template.includes('writeFileSync') && !template.includes('readFileSync') && !template.includes('require(\'fs\')') && !template.includes('localStorage.setItem(\'fisharium.caption') && !template.includes('MediaRecorder'), 'client does no host file writes, caption persistence, or recorder (S-09/S-10/S-12)')
check(template.includes('if (window.Fisharium === api) window.Fisharium = previous') && template.includes('const previous = window.Fisharium'), 'window.Fisharium is restored on plugin unload, no global pollution')
check(template.includes("const dynamicState = activeResult.phase === 'ready'") && template.includes("activeResult.state.schema === FISHARIUM_SCHEMA_V2") && template.includes('validateStateV2(raw)'), 'v1 and v2 validators are chosen per adapter capability and kept independent')
check(template.includes('warnings: checked.warnings || []') && template.includes('result.warnings.slice(0, 2)'), 'validator soft-ignore warnings are surfaced, not hidden')
check(template.includes("if (detectV2)") === false && template.includes('const isV2 = raw &&') === false, 'no hidden auto-detection helper bypasses the v2 adapter contract')
check(template.includes('const cameraBridge =') && template.includes('cameraBridge.subscribe(apply)') && template.includes('cameraBridge.snapshot') && template.includes('cameraBridge.start()') && template.includes('cameraBridge.stop()') && !roomSrc.includes('getUserMedia'), 'camera preview/presence is opt-in through an external provider bridge; Fisharium itself stays network-free')
check(template.includes('cameraSenseLabel') && template.includes('const roomSeen = !!(cameraState === \'ready\' && cameraPresence.visible)') && template.includes('roomKeepNear ? \'bust\' : \'full\'') && template.includes('setRoomDirector(roomKeepNearRef.current ? \'bust\' : \'withdraw\')') && template.includes('cameraPresenceTitle'), 'camera presence drives the HUD strip and keeps her near while she can see you')

/* ── 15. r6: honest first-run choice + local SAMPLE preview ── */
const connectStartSrc = template.slice(template.indexOf('function ConnectView'), template.indexOf('/* ── 15-organ index'))
check(['newborn','have','legacy','sample'].every(k=>connectStartSrc.includes("'data-connect-choice':'"+k+"'")) && connectStartSrc.indexOf('fh-connect-copy')<connectStartSrc.indexOf('access-other'), 'prompt first, other choices retained')
check(connectStartSrc.includes('changeGuide(true)') && connectStartSrc.includes('changeGuide(false)') && connectStartSrc.includes('useState(!!props.have)'), 'manual guide opens, supports direct entry and returns')
check(connectStartSrc.includes('sampleActive ?') && connectStartSrc.includes('connect.sample.activeTitle') && connectStartSrc.includes('onExitSample'), 'active sample has its own clearly-labelled exit state')
check(dictZh['connect.start.sampleTag'].includes('SAMPLE') && dictEn['connect.start.sampleTag'].includes('SAMPLE') && /不联网、不调模型、不申请/.test(dictZh['connect.start.sampleDesc']) && /No network, no model call/.test(dictEn['connect.start.sampleDesc']), 'sample fork is labelled honestly in both languages')
check(template.includes('if (!settings.example && !sampleActive) return undefined') && template.includes('const samplePreviewId = sampleActive && adapterList.some') && template.includes("? 'fisharium.example.preview' : null"), 'sample reuses the local built-in fixture without enabling example settings')
check(template.includes('samplePrevRef.current = { defaultMode }') && template.includes('if (prev) setDefaultMode(prev.defaultMode)') && template.includes('setSampleActive(true)') && template.includes('setSampleActive(false)'), 'sample preview preserves and restores the pre-existing default-mode choice')
check(template.includes("sampleActive, onTrySample: startSample, onExitSample: exitSample") && template.includes("className: 'fh-topbtn fh-sample-exit'") && template.includes('const startSample = useCallback') && template.includes('const exitSample = useCallback'), 'sample entry/exit callbacks reach the connect page and top bar')
check(template.includes("t('connect.start.sampleDesc')") && template.includes("t('connect.start.haveDesc')") && template.includes("t('connect.sample.activeBody')"), 'first-run copy is dictionary-driven')
check(styleNow.includes('width:min(100%,448px)') && styleNow.includes('overflow-wrap:anywhere'), 'access scales down for narrow screens')

const newbornCore = read('src/newborn.js')
check(!/Math\.random|Date\.now|React|document\.|window\.|fetch\(|WebSocket/.test(newbornCore), 'local Newborn core only uses injected time and storage')
check(newbornCore.includes('fisharium.newborn.v1') && !newbornCore.includes('fisharium.settings.v1'), 'Newborn has a private storage key')
check(read('src/newborn-room.js').includes('h(Pelagic,') && read('src/pelagic.js').includes('newbornReading('), 'Newborn drives Pelagic overview readings')
check(file('demo/index.html') && !/https?:/.test(read('demo/index.html')), 'static host loads only relative local assets')
check(file('demo/vendor/react.production.min.js') && file('demo/vendor/react-dom.production.min.js'), 'React is vendored for offline use')
check(!file('demo/wechat-qr.png') && !read('demo/client.js').includes('wechat-qr.png'), 'static build excludes support QR')
console.log(`\n${passed} checks passed, ${failures.length} failed`)
if (failures.length) { process.exit(1) }
