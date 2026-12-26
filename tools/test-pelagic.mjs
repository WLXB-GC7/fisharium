import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const src = readFileSync(new URL('../src/pelagic.js', import.meta.url), 'utf8')
const nav = vm.runInNewContext(src.split('function Pelagic(')[0] + ';makeNavigator')
const run = (steps) => {
  const out = []
  const feed = nav((a) => {
    if (!['aim', 'charge', 'lost'].includes(a)) out.push(a)
  })
  let t = 0
  for (const [pose, n, x = 0.46, y = 0.42, size] of steps)
    for (let i = 0; i < n; i++) feed(pose ? { pose, x, y, ...(size ? { size } : {}) } : null, (t += 65))
  return out
}
const tests = [
  [[['palm', 36]], ['dive']],
  [
    [
      ['palm', 10],
      [null, 6],
      ['palm', 9],
    ],
    [],
  ],
  [
    [
      ['palm', 4],
      ['palm', 2, 0.8],
    ],
    ['next'],
  ],
  [
    [
      ['palm', 4],
      ['palm', 2, 0.1],
    ],
    ['prev'],
  ],
  [
    [
      ['point', 6],
      ['pinch', 20],
    ],
    [],
  ],
  [
    [
      ['point', 6, 0.46, 0.42, 0.1],
      ['point', 3, 0.46, 0.42, 0.125],
    ],
    [],
  ],
  [[['point', 10, 0.46, 0.42, 0.1]], []],
  [
    [
      ['point', 2, 0.46, 0.42, 0.1],
      ['point', 2, 0.46, 0.42, 0.2],
    ],
    [],
  ],
  [
    [
      ['point', 6],
      ['pinch', 2],
    ],
    [],
  ],
  [
    [
      ['point', 6],
      [null, 1],
      ['pinch', 8],
    ],
    [],
  ],
  [
    [
      ['point', 6],
      ['pinch', 10, 0.84],
    ],
    [],
  ],
  [[['pinch', 20]], []],
  [[['fist', 26]], ['back']],
  [[['fist', 4]], []],
  [
    [
      ['point', 2],
      ['pinch', 7],
    ],
    [],
  ],
  [
    [
      ['palm', 2],
      ['point', 2],
      ['fist', 2],
    ],
    [],
  ],
  [
    [
      ['hangup', 30],
      ['send', 30],
      ['camera', 30],
    ],
    [],
  ],
]
for (const [input, want] of tests) assert.deepEqual(run(input), want)
assert.ok(
  /if \(dwell >= 0 && target === dwell\)/.test(src) &&
    /performance\.now\(\) - dwellAt >= 1000/.test(src) &&
    /go\(page \+ 1, chosen\)/.test(src),
  'point cursor must dwell on one target for one second before confirming',
)
assert.ok(
  src.includes("'操作指南'") && !src.includes("'启用本机手势'") && !src.includes("'手势指南'"),
  'the shipped guide must be keyboard/mouse-only; hand gesture controls stay hidden',
)
const { hasReadings, navigationTag } = vm.runInNewContext(
  src.split('function Pelagic(')[0] + ';({ hasReadings, navigationTag })',
)
const tagFor = (...statuses) => navigationTag('TAG', hasReadings(
  [{ id: 0 }, { id: 1 }], statuses.map((status, id) => ({ id, status })),
))
assert.equal(tagFor(), '未接入 · TAG')
assert.equal(tagFor('locked', 'locked'), '未接入 · TAG')
assert.equal(tagFor('locked', 'partial'), 'TAG')
assert.equal(tagFor('live'), 'TAG')
console.log(tests.length + 6, 'navigation checks passed')

// Exercise the real detail renderer without a browser or private adapter files.
const calls = [], actions = [], bars = []
const metrics = Array.from({ length: 9 }, (_, i) => ({ key: 'm' + i, value: i }))
const links = [{ id: 'a', name: 'A' }]
const scene = {
  sys: 0, sub: 0, readingPage: 0, dirty: false,
  data: [{ id: 'S', items: [{ id: 'sub', name: 'N', desc: '', tag: 'T' }] }],
  ORGANS_BY_SYS: { S: [...links, { id: 'b' }] }, ORGANS_BY_SUB: { sub: links },
  organs: [{ id: 'a', metrics }, { id: 'b', metrics: [{ value: null }] }],
  state: { current: {} }, colors: [], white: '', ice: '', sans: '', mono: '',
  c: {
    save() {}, restore() {}, translate() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    measureText: s => ({ width: s.length * 10 }),
  },
  txt: (...args) => calls.push(args), line() {},
  action: (...args) => actions.push(args[3]), box: (...args) => bars.push(args),
}
const render = vm.runInNewContext(
  src.slice(src.indexOf('function linkedMetrics'), src.indexOf('function mountPelagic')) +
  src.slice(src.indexOf('function detail('), src.indexOf('function paint(ms)')) + ';detail', scene,
)
render(1)
const drawn = text => calls.some(([s]) => s === text)
assert.ok(drawn('本系统读数覆盖率    9 / 10') && drawn('0'))
assert.equal(bars.at(-1)[2], 458 * 9 / 10)
assert.ok(metrics.every(m => drawn(m.key) && drawn(String(m.value))))
assert.ok(calls.find(([s]) => s === 'm8')[2] < calls.find(([s]) => s.startsWith('HISTORY'))[2])
assert.ok(drawn('暂无可绘制的历史记录'))
metrics.push({ key: 'missing', value: null, unit: '%' }, { key: 'more', value: 1, unit: '0–1' })
render(1)
actions[1]()
calls.length = 0
render(1)
assert.ok(drawn('missing') && drawn('—') && drawn('more') && drawn('1 0–1'))
console.log('6 detail checks passed')

const template = readFileSync(new URL('../src/client-template.js', import.meta.url), 'utf8')
const entrySource = template.slice(template.indexOf('let roomEntered'), template.indexOf('function RoomStage'))
function roomTest(width, reduced, enabled, exit) {
  const listeners = new Map(), storage = new Map(), cleared = []
  let frame, created = 0, removed = false
  const bg = { width: 1440, height: 900 }
  const root = { clientWidth: width, clientHeight: 900, querySelector: () => bg, appendChild() {} }
  const env = {
    performance: { now: () => 0 },
    sessionStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    window: {
      innerWidth: width, matchMedia: () => ({ matches: reduced }),
      addEventListener: (k, f) => listeners.set(k, f), removeEventListener: k => listeners.delete(k),
    },
    document: { createElement() {
      created++
      return {
        setAttribute() {}, remove() { removed = true },
        getContext: () => ({ drawImage() {}, clearRect: (x, y) => cleared.push([x, y]) }),
      }
    } },
    requestAnimationFrame: f => { frame = f; return 1 },
    cancelAnimationFrame: () => { frame = null },
  }
  const enter = () => vm.runInNewContext(entrySource + ';roomEntry', { ...env })
  const leave = enter()(root, enabled)
  assert.equal(created, exit ? 1 : 0)
  if (!exit) return
  if (exit === 'esc') listeners.get('keydown')({ key: 'Escape' })
  if (exit === 'leave') leave()
  if (exit === 'end') {
    frame(0)
    assert.equal(cleared.length, 0)
    frame(150)
    assert.ok(cleared.some(([x, y]) => x === 704 && y === 448))
    assert.ok(!cleared.some(([x, y]) => x === 0 && y === 0))
    frame(580)
  }
  assert.ok(removed && !frame && !listeners.size)
  enter()(root, enabled)
  assert.equal(created, 1)
}
for (const exit of ['end', 'esc', 'leave']) roomTest(1440, false, true, exit)
roomTest(760, false, true)
roomTest(390, false, true)
roomTest(1440, true, true)
roomTest(1440, false, false)
console.log('7 Room entry scenarios passed')

// Exercise the shipped registry, projection and geometry together.
const json = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const registry = json('src/registry.json')
const { FISHARIUM_SCHEMAS, FISHARIUM_SCHEMA_V2 } = await import('../src/validator.js')
const brain = vm.runInNewContext(
  template.slice(template.indexOf('const SYSTEMS ='), template.indexOf('function fmtNumber')) +
  template.slice(template.indexOf('function projectV2LegacySkin'), template.indexOf('function V02Stage')) +
  src.slice(src.indexOf('function brainSource')) + ';({brainMap,brainSource,brainDiff,brainGeometry})',
  { REGISTRY: registry, FISHARIUM_SCHEMAS, FISHARIUM_SCHEMA_V2 },
)
const project = state => brain.brainSource({phase:'ready', state})
for (const file of ['v1', 'v1.2', 'v2.legacy15']) {
  const state = json('fixtures/example.state.' + file + '.json')
  const snapshot = JSON.stringify(state)
  const model = brain.brainMap(project(state))
  assert.equal(JSON.stringify(state), snapshot)
  for (const organ of state.organs || state.anatomy.parts) {
    const expected = ['live','partial'].includes(organ.status) && organ.metrics?.some(m => Number.isFinite(m.value)) ? organ.metrics : undefined
    assert.deepEqual(model.readings.get(organ.id), expected)
  }
}
assert.equal(project(json('fixtures/example.state.v2.json')), null)
assert.equal(brain.brainSource({phase:'invalid'}), null)
const empty = brain.brainMap({organs: ['locked','design_only','unavailable','partial','live'].map((status,i) =>
  ({id:registry.organs[i].id,status,metrics:i < 3 ? [{value:42}] : [{value:NaN}]}))})
assert.equal(empty.readings.size, 0)
assert.ok(empty.zones.every(z => z.nodes.every(n => !n.lit)))
const sample = {organs:registry.organs.map(o => ({id:o.id,status:'live',metrics:[{key:'v',value:0}]}))}
const full = brain.brainMap(sample)
assert.equal(full.zones.length, 7)
assert.equal(full.readings.size, 15)
const nodes = full.zones.flatMap(z => z.nodes)
assert.equal(nodes.length, 37)
assert.equal(new Set(nodes.map(n => n.sub.id)).size, 37)
for (const n of nodes) {
  assert.ok(n.lit)
  assert.equal(n.links.length, ['1.3','5.4'].includes(n.sub.id) ? 2 : 1)
  assert.deepEqual(Array.from(n.links), registry.organs.filter(o => o.covers.includes(n.sub.id)))
}
const changed = structuredClone(sample)
changed.organs[1].metrics[0].key = 'other'
changed.organs[3].metrics[0].value = 1
assert.deepEqual([...brain.brainDiff(brain.brainMap(changed).readings, full).keys()], [sample.organs[1].id,sample.organs[3].id])
const geo = brain.brainGeometry()
assert.ok(geo.points.every(Number.isFinite) && geo.mesh.every(i => i < geo.cloud))
assert.equal(geo.bundles.length, 37)
assert.equal(new Set(geo.bundles.map(b => b.color.join())).size, 7)
assert.deepEqual(Array.from(geo.bundles,b => full.zones[b.i].nodes[b.j].sub.id), Array.from(nodes,n => n.sub.id))
console.log('Brain lens registry, coverage, source, diff and WebGL geometry passed')
