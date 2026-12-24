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
console.log(tests.length + 2, 'navigation checks passed')
