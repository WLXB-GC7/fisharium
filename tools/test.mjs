#!/usr/bin/env node
// Dependency-free contract & static checks for Fisharium v0.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateFishariumState, FISHARIUM_STATUSES } from '../src/validator.js'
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
check(pkg.name === '@local/fisharium', 'package name is @local/fisharium')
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
check(/- insert:/.test(patch) && /id: fisharium\b/.test(patch) && /name: '@local\/fisharium'/.test(patch), 'cordis.patch.yml inserts id fisharium')
const hostSrc = read('index.js')
check(/export function apply\(\)\s*\{\s*\}/.test(hostSrc), 'Host index.js exports an empty apply()')
check(!/from ['"]|webServer|fs\.|process\.|ctx\.webServer|import\s/.test(hostSrc.replace(/\/\*[\s\S]*?\*\//g, '')), 'Host half imports nothing and touches no service')

/* ── 2. locale metadata & detail docs ─────────────────────────────── */
for (const lang of ['en', 'zh']) {
  const loc = json(`locale/${lang}.json`)
  check(loc.meta && typeof loc.meta.title === 'string' && loc.meta.title.length > 2, `${lang} meta.title present`)
  check(typeof loc.meta.description === 'string' && loc.meta.description.length > 60, `${lang} meta.description is substantive`)
  check(typeof loc.meta.detail === 'string' && file(loc.meta.detail), `${lang} meta.detail resolves to an existing document`)
  const detail = read(loc.meta.detail).trim().split(/\r?\n/)
  check(detail.length === 1 && /^!\[[^\]]+\]\(preview\.svg\)$/.test(detail[0]), `${lang} detail is exactly one preview image line`)
}
const enDesc = json('locale/en.json').meta.description
check(/window\.Fisharium\.registerAdapter/.test(enDesc) && /prefers-reduced-motion/.test(enDesc), 'description states adapter seam and motion behaviour')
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
for (const m of template.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) { if (!m[1].endsWith('.')) literalKeys.add(m[1]) }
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
check(/id:\s*'@local\/fisharium'/.test(client), 'module loader id equals package name')
check(!/__[A-Z]+__/.test(client.replace(/__ModuleLoader__/g, '')), 'no unreplaced template token in client.js')
check(client.includes("ctx.slots.inject('sidebar.panellist'") && client.includes("name: 'sidebar.panellist'") && client.includes("id: 'fisharium'"), 'registers sidebar.panellist id fisharium')
check(client.includes("ctx.slots.inject('main'") && client.includes("name: 'main', key: 'fisharium'"), 'registers main keyed slot fisharium')
check(!/<iframe|createElement\(['"]iframe|document\.body\.appendChild|document\.body\.append\(/.test(client), 'no iframe and no body append')
check(!/\bfetch\s*\(|XMLHttpRequest|new WebSocket|EventSource/.test(client), 'no network request API in the client')
check(!/https?:\/\/(?!www\.w3\.org)/.test(client.replace(/data:[^"']+/g, '')), 'no remote URL literals in client.js')
check((client.match(/require\(/g) || []).length === 1 && client.includes("require('react')"), 'client requires only react')
check(client.includes('window.Fisharium') && client.includes('FISHARIUM_SCHEMAS.includes(adapter.capability)'), 'adapter seam and capability guard are present')
check(client.includes("fisharium.state.v1.1") && client.includes('registerAdapter'), 'v1.1 capability and adapter seam present')
check(client.includes('fh-capsule') && client.includes('fh-cap-rotor') && client.includes('fh-cap-scan'), 'holographic capsule markup and motion hooks are present')
check(client.includes('localStorage') && client.includes('fisharium.bgimage.v1') && client.includes('FileReader'), 'local background settings use local storage and FileReader')
check(client.includes("settings.example") && client.includes('createExampleAdapter'), 'opt-in example adapter exists')
check(client.includes("t('support.title')") && client.includes("t('support.body')") && client.includes('fh-qr-box'), 'voluntary support card exists')
check(client.includes('resolveLifetime') && client.includes('lived_duration_sec') && client.includes('birth_at'), 'lifetime resolver accepts lived_since / birth_at / duration')
check(client.includes('sortByStatus') && client.includes('STATUS_RANK'), 'status-based sorting helper exists')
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
check(client.includes('data:video/webm;base64,') && client.includes('data:image/jpeg;base64,'), 'media is inlined as local data URLs')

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
check(pkg.version === '0.12.1', 'package version bumped to 0.12.1 for the MIT license release');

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
check((client.match(/data:video\/webm;base64,/g) || []).length === 8, 'client inlines all eight HD pet clips')
check(template.includes("const CLIPS = ['idle', 'seek', 'wave', 'sleep', 'happy', 'eat', 'explore', 'uneasy']"), 'CLIPS list carries all 8 names')
check(template.includes("const PET_ONESHOT = new Set(['wave', 'happy', 'eat'])") && template.includes('function petBaseClip(result)') && template.includes('function petMemoryMark(state)'), 'state-driven clip helpers: enum asleep, low energy, memory delta, one-shot set')
check(template.includes('demoStep') && template.includes('demoClip'), 'no-adapter mode keeps its explicitly-labelled DEMO rotation')
check(template.includes("result.phase === 'loading'") && template.includes("wantedClip = 'seek'") && template.includes("wantedClip = 'uneasy'"), 'adapter loading/error drive seek/uneasy on the stage')
check(template.includes('function NeutralAvatar') && template.includes('const showPetVideos = true'), 'the restored stage always shows the big-fish visual (neutral fallback remains only as unreachable fallback)')
check(template.includes("const [showDefaultVisual, setShowDefaultVisual] = useState(true)"), 'default showDefaultVisual state is true')
check(template.includes('onSlotEnded') && template.includes('PET_ONESHOT.has(pet.slotClips.a)'), 'dual-video hook crossfades one-shot and looping clips by source')
check(!template.includes('fh-visual-toggle') && !template.includes('fh-visual-note'), 'later neutral-placeholder / opt-in overlay is gone from the restored stage')
check(icon.includes('fhIconBody') && /#a6e8ff/i.test(icon) && template.includes('function BrandMark'), 'the original site brand icon is restored')
check(!client.includes('--fh-bg-void: #090C10') && !client.includes('hard-industrial terminal'), 'v0.4 hard-industrial visual layer is not shipped any more')
check(!file('src/v04.css') && !read('tools/build-client.mjs').includes('V04_CSS'), 'dead v0.4 CSS layer and its build token are removed')
check(template.includes("const SYS_COLORS2 = { S1: '#E0584A', S2: '#4FC7B0', S3: '#E56F9A', S4: '#79D7FF', S5: '#9B8CE8', S6: '#FF8B4D', S7: '#E9C46A' }"), 'original system colour identities are restored')
check(reg.systems.find(s => s.id === 'S1').color === '#E0584A', 'registry carries the original S1 accent again')
check(client.includes("className: 'life-shell'") && client.includes('caption-id') && client.includes('v20HeroSub') && client.includes("t('stage.caption.mood')"), 'original-site caption markup is restored')
check(!template.includes('stage.caption.demoBase') && dictZh['stage.caption.mood'] === '精力充沛，想东张西望', 'original replay mood caption returned')
check(/00 Y 00 M /.test(template) && template.includes("t('stage.day'"), 'lifetime timecode uses the original Y/M/D rhythm and day counter')
check(client.includes('data:image/png;base64,') && template.includes('MEDIA.wechatQr') && template.includes('fh-qr-img'), 'user-provided WeChat QR is bundled and rendered')
check(dictZh['support.qrTitle'].includes('微信收款码') && /无第三方支付 SDK/.test(dictZh['support.qrBody']), 'support QR copy is the final voluntary-support wording')
check(dictZh['settings.bgSpace'] === '默认实景底' && /原站旧回放同款房间实景/.test(dictZh['settings.bgSpaceHint']), 'settings copy matches the restored room-scene look')
check(file('src/origin/panel-life.css') && file('src/origin/panel.css') && client.includes('holo-leaders') && client.includes('cap-svg'), 'original-site scoped CSS + cap-svg port are shipped again')
check(!client.includes('fh-subtitle-zh') && !client.includes('fh-schematic-art') && !client.includes('fh-has-dot'), 'the rejected v0.5/v0.6 design experiments are not shipped')
check(client.includes('FISHARIUM RENDER ERROR') && client.includes('FishariumErrorBoundary'), 'render errors still surface as a visible fallback instead of a blank main slot')

﻿/* ── 12. r3: roaming red edge-light + default mode (no-adapter preview) ── */
check(template.includes("const [defaultMode, setDefaultMode] = useState") && template.includes("window.localStorage.getItem('fh_default_mode')") && template.includes("window.localStorage.setItem('fh_default_mode'"), 'default mode is persisted in localStorage')
check(template.includes("const effectiveAdapterId = defaultMode ? null :") && template.includes("if (defaultMode) return { kind: 'none', text: t('source.defaultMode') }"), 'default mode stops adapter reads and marks the source chip honestly')
check(template.includes("className: 'fh-topbtn fh-mode-btn', 'aria-pressed': defaultMode") && template.includes("onClick: () => setDefaultMode(v => !v)") && template.includes('!defaultMode && adapterList.length > 1'), 'default mode toggle is wired; adapter picker hidden while in default mode')
check(dictZh['mode.default'] === '默认模式' && dictZh['source.defaultMode'].includes('默认模式') && dictEn['mode.default'] === 'Default mode', 'default-mode labels are bilingual')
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
check(styleNow.includes('.fh-connect-methods') && styleNow.includes('.fh-connect-method.on') && styleNow.includes('.fh-connect-guide ol') && styleNow.includes('.fh-connect-md'), 'connect page visual layer is present (original blue, not a new skin)')



/* ── 15. r6: 主页 rename + carbon connect page + human copy ── */
check(dictZh['action.home'] === '主页' && dictZh['common.backToStage'] === '返回主页' && dictEn['action.home'] === 'Home', '入场舞台 renamed to 主页 in action/home labels')
check(!Object.values(dictZh).some(v => typeof v === 'string' && v.includes('入场舞台')) && !template.includes('入场舞台'), 'no 入场舞台 copy remains in the zh dictionary or template')
check(dictZh['connect.steps.title'] === '怎么接' && dictZh['connect.ways.title'] === '你的鱼养在哪里？' && dictZh['connect.prompt.title'] === '给 DSH / 其他 agent 的话' && dictZh['connect.prompt.copy'] === '复制这段话' && dictZh['connect.badge.bridge'] === '要先搭个桥', 'connect copy rewritten in plain human wording')
check(styleNow.includes('.fh-root .fh-connect-view {') && styleNow.includes('repeating-linear-gradient(45deg') && styleNow.includes('rgba(18,21,24,.90)') && styleNow.includes('max-width: none !important') && styleNow.includes('calc((100% - 1460px) / 2'), 'connect page has full-width black carbon-fibre background and dark-glass controls')
check(styleNow.includes('.fh-root .fh-connect-view .fh-connect-method.on') && styleNow.includes('.fh-root .fh-connect-view .fh-connect-md {') && styleNow.includes('.fh-root .fh-connect-view .fh-connect-guide li'), 'connect carbon overrides cover method cards, steps, status pills and prompt box')

/* ── 16. r7: 1440 responsive header fix ── */
check(styleNow.includes('@media (max-width: 1600px)') && styleNow.includes('.fh-root .fh-v20 .v20-title .st-kicker { display: none !important; }') && styleNow.includes('white-space: nowrap !important;') && styleNow.includes('.fh-root .fh-v20 .v20-title { flex: 0 0 auto; gap: 8px; }'), '1440 viewport fallback hides kicker and keeps the v20 title on one line')
check(styleNow.includes('@container fhroot (max-width: 1320px)') && styleNow.includes('.fh-root .fh-top { gap: 10px; padding: 8px 14px; }') && styleNow.includes('.fh-root .fh-src { max-width: 220px; }'), '1440 responsive topbar spacing and source-chip width are constrained')

/* ── 17. r7: public preview README / metadata cleanup ── */
const readmeNow = read('README.md')
check(readmeNow.startsWith('# 大肥鱼状态面板（预览版）') && readmeNow.includes('## 隐私') && readmeNow.includes('## 素材与许可') && /"license":"MIT"/.test(JSON.stringify(pkg)) && readmeNow.includes('MIT License'), 'README is the clean public preview doc (privacy + MIT license sections)')
check(!readmeNow.includes('OUTBOX') && !readmeNow.includes('team\\') && !readmeNow.includes('T-2026') && !/[A-Z]:\\/i.test(readmeNow), 'README has no team/outbox/absolute workspace paths')
check(json('locale/zh.json').meta.title === '大肥鱼状态面板（预览版）' && json('locale/en.json').meta.title.startsWith('Fisharium'), 'plugin listing name is the requested preview display name')
console.log(`\n${passed} checks passed, ${failures.length} failed`)
if (failures.length) { process.exit(1) }
