import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bodyAvailable, bodyGeometry, bodyHit, bodyRead } from '../src/body-atlas.js'
import { createNewborn, projectNewborn, NB_MINUTE } from '../src/newborn.js'

const read = p => JSON.parse(readFileSync(new URL('../'+p, import.meta.url),'utf8'))
const {entries} = read('src/body-atlas.json')
const registry = read('src/registry.json')
const byId = id => entries.find(e=>e.meshId===id)
const kinds = set => new Set(set.map(m=>m.kind))
assert.equal(entries.length,35)
assert.equal(kinds(entries).size,28)
assert.equal(new Set(entries.map(m=>m.meshId)).size,35)
assert.equal(kinds(entries.filter(m=>m.relation==='direct')).size,1)
assert.equal(kinds(entries.filter(m=>m.relation==='analogy')).size,4)
for (const id of 'brain cord eyeL eyeR heart lungL lungR stomach liver kidneyL kidneyR colon small bladder adrenalL adrenalR armL armR legL legR'.split(' ')) assert.ok(byId(id))
for (const m of entries) {
  assert.ok(['direct','analogy','structure'].includes(m.relation))
  assert.equal(m.bindings.length===0,m.relation==='structure')
  if(m.side==='L') assert.equal(byId(m.kind+'R').kind,m.kind)
  for (const b of m.bindings) {
    assert.equal(b.relation,m.relation)
    assert.equal(b.transform,'identity')
    assert.equal(b.unit,'source')
    if (b.source==='fisharium.newborn') {
      assert.equal(m.kind,'pineal')
      assert.equal(b.moduleId,'S1.3')
    } else assert.ok(registry.organs.find(o=>o.id===b.organ).covers.some(c=>('S'+c).startsWith(b.moduleId)))
  }
}

const geo=bodyGeometry(entries)
assert.ok(geo.vertices.every(Number.isFinite))
assert.ok(geo.indices.every(i=>i<geo.vertices.length/6))
assert.equal(kinds(entries.filter(m=>m.relation==='structure')).size,23)
assert.ok(geo.vertices.length/6 < 30000)
assert.equal(new Set(geo.meshes.map(m=>m.center.join(','))).size,36)
const front=geo.vertices.filter((_,i)=>i%6<3)
const back=front.map((v,i)=>i%3===1?v:-v)
for(const m of geo.meshes) {
  assert.ok(m.count>0 && m.count%3===0 && m.span>0)
  if(!m.kind) continue
  // Even internal structures must admit a ray when isolated.
  // Skip collapsed pole triangles, including seams between disconnected lobes.
  let i=m.start
  for(;i<m.start+m.count;i+=3) {
    const [a,b,c]=Array.from(geo.indices.slice(i,i+3),n=>3*n)
    if(Math.abs((front[b]-front[a])*(front[c+1]-front[a+1])-
      (front[c]-front[a])*(front[b+1]-front[a+1]))>1e-5) break
  }
  assert.ok(i<m.start+m.count)
  const mean=k=>[0,1,2].reduce((n,j)=>n+front[geo.indices[i+j]*3+k]/3,0)
  assert.equal(bodyHit(geo,[m],front,mean(0),mean(1)),m,m.meshId)
}
// Landmarks on the unfiltered chibi, including the tapered apex and gastric notch.
for(const [x,y,id] of [[-16,110,'lungR'],[16,110,'lungL'],[2,117,'heart'],
  [-13,126,'liver'],[14,127,'stomach'],[6,125,undefined],[0,141,'small']]) {
  assert.equal(bodyHit(geo,geo.meshes,front,x,y)?.meshId,id)
}
assert.equal(bodyHit(geo,geo.meshes,front,0,110).kind,'heart')
assert.equal(bodyHit(geo,geo.meshes,back,0,110).kind,'cord')
assert.equal(bodyHit(geo,geo.meshes,front,80,120),null)
assert.equal(bodyHit(geo,geo.meshes,back,-15,131).meshId,'kidneyL')

const start=createNewborn(0)
const awake=projectNewborn(start,0)
const sleeping=projectNewborn(start,16*60*NB_MINUTE)
const get=(id,state=awake)=>bodyRead(byId(id),state)
assert.equal(get('brain').binding.field,'idle')
assert.equal(get('pineal').binding.field,'waking')
assert.equal(get('pineal',sleeping).binding.field,'sleeping')
assert.equal(get('pineal',{...awake,source:{id:'external'}}),null)
assert.equal(entries.filter(m=>bodyRead(m,awake)).length,2)
for(const id of ['heart','stomach','adrenalL','lungL']) assert.equal(get(id),null)
assert.equal(bodyAvailable(entries,null,true),false)
assert.equal(bodyAvailable(entries,read('fixtures/example.state.v1.2.json'),false),false)
assert.equal(bodyAvailable(entries,{organs:[]},true),true)
assert.equal(bodyAvailable(entries,awake,true),true)

// Contract samples only. No data from these tests enters either client.
function sample(id,key,value,status='partial') {
  return {generated_at:'2026-12-23T10:20:00Z',organs:[{id,status,metrics:[
    {key,value,unit:'raw',updated_at:'2026-12-23T10:00:00Z'}]}]}
}
for(const [id,organ,key] of [
  ['brain','attention_workspace','ignited'],['heart','affect_modulators','arousal'],
  ['stomach','homeostasis_energy','feeding'],['adrenalR','guard_budget_immune','stress']
]) {
  const state=sample(organ,key,0)
  const copy=structuredClone(state)
  const reading=get(id,state)
  assert.equal(reading.value,0)
  assert.equal(reading.unit,'raw')
  assert.ok(Date.parse(reading.sampled)<Date.parse(reading.snapshot))
  assert.deepEqual(state,copy)
  for(const status of ['unavailable','design_only','locked']) assert.equal(get(id,sample(organ,key,1,status)),null)
  assert.equal(get(id,sample(organ,key,NaN)),null)
  assert.equal(get(id,sample(organ,'other',2)),null)
  assert.equal(get(id,sample('other',key,2)),null)
}
for(const n of [0.62,0.21]) assert.equal(get('stomach',sample('homeostasis_energy','feeding_need',n)).value,n)
console.log('Body atlas passed: 28 categories, 35 meshes, depth picks, sleep, raw bindings and missing data')
