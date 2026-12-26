import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { discoverSnapshot, snapshotPages, SNAPSHOT_BYTES } from '../src/discover.js'
import { validateStateV2 } from '../src/validator.js'

const fixture = name => readFileSync(new URL('../fixtures/'+name+'.json',import.meta.url),'utf8')
function check(text) {
  const scene = discoverSnapshot(text)
  const c = scene.coverage
  assert.equal(c.leaves,c.visible+c.pending+c.blocked)
  const pages = snapshotPages(scene)
  assert.equal(pages.flatMap(p=>p.parts).length,scene.parts.length)
  for (const frame of pages) {
    assert.equal(frame.state.anatomy.mode,'dynamic')
    assert.ok(validateStateV2(JSON.parse(JSON.stringify(frame.state))).ok)
    assert.equal(frame.state.anatomy.parts.length,frame.parts.length)
  }
  return scene
}
const raw = x=>check(JSON.stringify(x))
const flat = check(fixture('discover-flat'))
assert.deepEqual(snapshotPages(flat)[0].state.anatomy.parts[0].metrics.map(m=>m.value),[0,5])
const reef = check(fixture('discover-reef'))
assert.equal(reef.coverage.blocked,2)
assert.equal(reef.coverage.pending,1)
assert.equal(reef.coverage.missing,1)
assert.ok(reef.typedFields.some(f=>f.value===false))
assert.ok(reef.typedFields.some(f=>f.value===22.75 && f.unit==='°C'))
assert.equal(snapshotPages(reef,new Set(reef.typedFields.map(f=>f.stableId))).length,0)
const swarm = check(fixture('discover-swarm'))
assert.deepEqual(snapshotPages(swarm).map(p=>p.parts.length),[48,2])
assert.equal(swarm.typedFields.at(-1).value,49)
assert.ok(swarm.warnings.length)
const many = (n,fn)=>Object.fromEntries(Array.from({length:n},(_,i)=>['a'+i,fn(i)]))
assert.deepEqual(snapshotPages(raw(many(25,i=>({n:i})))).map(p=>p.groups.length),[12,12,1])
assert.deepEqual(raw(many(25,i=>i)).parts.map(p=>p.fields.length),[12,12,1])
assert.equal(raw({water:{ph:7},pods:[{n:1},{n:2}],enabled:false}).typedFields.length,4)
assert.equal(raw([0,false,'',null,{},[],{n:1}]).typedFields.length,5)
assert.equal(raw({}).parts.length,0)
assert.equal(raw(0).typedFields[0].literal,'0')
assert.equal(raw('idle').typedFields[0].type,'enum')
assert.equal(raw({'a/b~':false}).typedFields[0].originPath,'/a~1b~0')
assert.equal(check('{"x":9007199254740993}').typedFields[0].literal,'9007199254740993')
assert.equal(check('{"x":0.800}').typedFields[0].literal,'0.800')
assert.equal(snapshotPages(raw({x:1e14}))[0].state.anatomy.parts[0].metrics.length,0)
const ordered = [{id:'east',n:1},{id:'west',n:3}]
assert.equal(raw({a:ordered}).parts[0].id,raw({a:ordered.reverse()}).parts[1].id)
assert.equal(raw({a:1}).typedFields.length,1)
const special = raw({parts:[{group_id:'sea',label:'Bay',metrics:{x:2}}],groups:[{id:'sea',label:'Ocean'}]})
assert.deepEqual(special.groups.map(g=>g.label),['Ocean'])
assert.ok(special.parts.some(p=>p.label==='Bay' && p.fields[0].value===2))
const blocked = raw({ok:1,apiKey:{name:'HIDDEN'},token:['HIDDEN'],会话:{a:2},cookie:{x:2},
  messages:[{value:'HIDDEN'}],memory:{x:1},a:'Bearer HIDDEN',b:'HIDDEN@example.invalid',
  c:'<img src=x>',d:{label:'password',value:'HIDDEN'},e:'https://example.invalid',
  'HIDDEN@example.invalid':{show:false},f:{key:'token',value:'HIDDEN'}})
assert.equal(blocked.typedFields.length,1)
assert.doesNotMatch(JSON.stringify(blocked),/HIDDEN|会话|token|cookie|memory|img src/)
for (const bad of ['{"a":1,"\\u0061":2}','{"__proto__":0}','{"constructor":{}}','{"prototype":1}',
  '[1,]','true false','1e999','[HIDDEN]','{"schema":"fisharium.state.v2"}',
  fixture('example.state.v1'),fixture('example.state.v2.legacy15'),
  ' '.repeat(SNAPSHOT_BYTES)+'0','['.repeat(17)+'1'+']'.repeat(17),JSON.stringify(Array(10001).fill(0))])
  assert.throws(()=>discoverSnapshot(bad),e=>!e.message.includes('HIDDEN'))
assert.equal(raw(Array(10000).fill(0)).coverage.leaves,10000)
assert.equal(raw({['水'.repeat(80)]:1}).coverage.leaves,1)
const heron = check(fixture('example.state.v2'))
assert.equal(heron.groups.length,3)
assert.equal(heron.parts.length,5)
assert.equal(heron.parts[0].viz_hint,'sparkline')
assert.equal(snapshotPages(heron)[0].state.generated_at,JSON.parse(fixture('example.state.v2')).generated_at)
console.log('Snapshot discovery, privacy, coverage, pagination, limits and v2 validation passed')
