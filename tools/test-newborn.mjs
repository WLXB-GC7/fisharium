import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createNewborn, stepNewborn, tickNewborn, projectNewborn, NEWBORN_KEY,
  loadNewborn, saveNewborn } from '../src/newborn.js'
import { validateFishariumState } from '../src/validator.js'

const json = path => JSON.parse(readFileSync(new URL('../src/' + path, import.meta.url)))
const registry = json('registry.json')
const dict = json('dictionary.json')
const step = (s, type, at) => stepNewborn(Object.freeze(s), { type }, at)
const pair = (s, at) => step(step(s, 'tap', at), 'tap', at + 100)
const fresh = createNewborn(0)
assert.deepEqual([fresh.energy, fresh.calm, fresh.familiar, fresh.learned], [80,50,0,false])
const pending = pair(fresh, 0)
assert.equal(step(pending, 'confirm', 599).learned, false)
assert.equal(tickNewborn(pending, 600).response, 'ask')
const learned = step(pending, 'confirm', 601)
assert.deepEqual([learned.energy, learned.calm, learned.familiar, learned.learned], [75,55,0,true])
assert.deepEqual(step(learned, 'confirm', 650), learned)
const second = pair(learned, 1000)
assert.equal(tickNewborn(second, 1599).familiar, 0)
const hit = tickNewborn(second, 1600)
assert.deepEqual([hit.action,hit.familiar,hit.energy,hit.interval], ['approach',1,70,100])
assert.equal(tickNewborn(hit, 4099).attention, 'signal')
assert.equal(tickNewborn(hit, 4100).attention, 'idle')
const third = step(second, 'tap', 1599)
const miss = tickNewborn(third, 2099)
assert.deepEqual([miss.action,miss.count,miss.energy,miss.familiar], ['hesitate',3,75,0])
assert.equal(step(second, 'tap', 1600).familiar, 1)
const echo = tickNewborn(pair(pair(hit, 2000), 3000), 3600)
assert.deepEqual([echo.response,echo.familiar], ['echo',3])
const tired = tickNewborn(pair({ ...hit, energy: 4 }, 2000), 2600)
assert.deepEqual([tired.action,tired.energy,tired.familiar], ['rest',4,2])
assert.equal(tickNewborn(tired,11600).energy, 5)
assert.equal(tickNewborn(learned,30601).calm, 54)
assert.deepEqual(tickNewborn(second,210000), tickNewborn(hit,210000))
assert.equal(tickNewborn(second,210000).calm, 50)
assert.equal(tickNewborn(second,210000).energy, 80)
const forgotten = step(hit, 'forget', 2000)
assert.equal(tickNewborn(pair(forgotten,2100),2700).response, 'ask')
assert.equal(forgotten.familiar, 0)
assert.deepEqual(step(hit,'reset',3000), createNewborn(3000))

const data = new Map()
const store = () => ({ getItem: k => data.get(k), setItem: (k,v) => data.set(k,v) })
assert.ok(saveNewborn(store,true,hit))
assert.deepEqual([...data.keys()], [NEWBORN_KEY])
assert.deepEqual(loadNewborn(store,1600), { state: hit, active: true, volatile: false })
assert.equal(tickNewborn(pair(loadNewborn(store,1600).state,2000),2600).familiar, 2)
assert.ok(saveNewborn(store,false,forgotten))
assert.equal(loadNewborn(store,2100).active, false)
assert.equal(loadNewborn(store,2100).state.learned, false)
const denied = () => { throw Error('blocked') }
assert.ok(loadNewborn(denied,0).volatile)
assert.equal(saveNewborn(() => ({ setItem: denied }), true, hit), false)
data.set(NEWBORN_KEY, 'broken')
assert.ok(loadNewborn(store,0).volatile)

for (const s of [fresh, learned, hit, miss, echo, tired, forgotten]) {
  const before = JSON.stringify(s)
  for (const lang of ['zh','en']) {
    const read = () => projectNewborn(s, 5000, k => dict[lang][k])
    const snapshot = read()
    const checked = validateFishariumState(snapshot, registry.organs.map(o => o.id), registry.subsystems.map(o => o.id))
    assert.ok(checked.ok, checked.errors.join(', '))
    assert.deepEqual(checked.warnings, [])
    assert.equal(snapshot.organs.length, 7)
    snapshot.organs.forEach(({ id, metrics }, i) => {
      assert.ok(metrics.length && metrics.every(m => m.label && Number.isFinite(m.value)))
      assert.ok(registry.organs.find(o => o.id === id).covers.some(c => c.startsWith((i+1) + '.')))
    })
    for (let i=0; i<10; i++) assert.deepEqual(read(), snapshot)
  }
  assert.equal(JSON.stringify(s), before)
}
// Isolated S1.3 regressions. Expected edges from the Python calibration run.
function testSleep() {
  const minute = 60000
  const sleepAt = 955 * minute
  const wakeAt = 1431 * minute
  assert.equal(fresh.rhythm.asleep, false)
  assert.equal(tickNewborn(fresh, sleepAt - 1).rhythm.asleep, false)
  const asleep = tickNewborn(hit, sleepAt)
  assert.equal(asleep.rhythm.asleep, true)
  assert.equal(asleep.rhythm.minutes, 0)
  assert.ok(asleep.rhythm.pressure > fresh.rhythm.pressure)
  assert.equal(tickNewborn(asleep, wakeAt - 1).rhythm.asleep, true)
  const awake = tickNewborn(asleep, wakeAt)
  assert.equal(awake.response, 'remember')
  assert.equal(awake.rhythm.asleep, false)
  assert.ok(awake.rhythm.pressure < asleep.rhythm.pressure)
  assert.equal(awake.familiar, 1)
  assert.equal(tickNewborn(pair(awake, wakeAt), wakeAt + 600).familiar, 2)
  for (const state of [asleep, tickNewborn(fresh, sleepAt)]) {
    const tapped = step(pair(state, sleepAt), 'confirm', sleepAt + 600)
    assert.deepEqual(tapped, tickNewborn(state, sleepAt + 600))
    assert.equal(projectNewborn(tapped, sleepAt + 600).source.kind, 'demo')
  }
  // Sleep wins a tie. Earlier replies still cost energy exactly once.
  const tie = pair(hit, sleepAt - 600)
  assert.deepEqual(tickNewborn(tie, sleepAt), asleep)
  const justBefore = tickNewborn(pair(hit, sleepAt - 601), sleepAt)
  assert.equal(justBefore.energy, 75)
  assert.equal(justBefore.familiar, 2)
  assert.equal(step(pair(fresh, sleepAt - 900), 'confirm', sleepAt).learned, false)
  assert.deepEqual(step(asleep, 'forget', sleepAt).rhythm, asleep.rhythm)
  for (const sleeping of [true, false]) {
    const forced = { ...fresh, rhythm: { ...fresh.rhythm, asleep: sleeping, pressure: sleeping ? 0 : 1 } }
    assert.equal(tickNewborn(forced, 20 * minute - 1).rhythm.asleep, sleeping)
    assert.equal(tickNewborn(forced, 20 * minute).rhythm.asleep, !sleeping)
  }
  // Off-grid save, multiple days offline and old v1 migration.
  const end = 3 * 1440 * minute + 8123
  let continuous = hit
  for (let t = minute; t < end; t += minute) continuous = tickNewborn(continuous, t)
  saveNewborn(store, true, tickNewborn(hit, sleepAt + 2123))
  assert.deepEqual(loadNewborn(store, end).state, tickNewborn(continuous, end))
  const { rhythm, ...legacy } = hit
  saveNewborn(store, true, legacy)
  assert.deepEqual(loadNewborn(store, 1600).state, { ...hit, rhythm: { ...rhythm, at: 1600 } })
  saveNewborn(store, true, { ...hit, rhythm: { ...rhythm, pressure: null } })
  assert.equal(loadNewborn(store, 1600).active, false)
  console.log('S1.3 sleep, debounce, deadline ties, offline replay and v1 migration passed')
}
testSleep()
console.log('Newborn timing, recognition, fatigue, storage, idempotence and 14 bilingual projections passed')
