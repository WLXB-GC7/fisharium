import { validateStateV2, FISHARIUM_SCHEMA_V2 } from './validator.js'

export const SNAPSHOT_BYTES = 2 * 1024 * 1024
class SnapshotError extends Error {}
function rejectSnapshot(message = 'JSON 格式错误，请选择 UTF-8 JSON 文件。') {
  throw new SnapshotError(message)
}

// Parse one bounded frame. JSON.parse alone loses duplicate keys and number spelling.
function parseSnapshot(text) {
  if (text.length > SNAPSHOT_BYTES || new TextEncoder().encode(text).length > SNAPSHOT_BYTES)
    rejectSnapshot('文件超过 2 MiB，请拆分。')
  let at = 0, nodes = 0, leaves = 0
  const numbers = new WeakMap()
  const token = /"(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"|true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y
  function peek() {
    while (' \n\r\t'.includes(text[at]) && at < text.length) at++
    return text[at]
  }
  function atom() {
    token.lastIndex = at
    const match = token.exec(text)
    if (!match) rejectSnapshot()
    at = token.lastIndex
    return JSON.parse(match[0])
  }
  function read(depth, parent, key) {
    if (depth > 16 || ++nodes > 30000) rejectSnapshot('超过 16 层或 30000 个节点，请拆分。')
    const c = peek()
    if (c !== '[' && c !== '{') {
      if (++leaves > 10000) rejectSnapshot('超过 10000 个叶子，请拆分。')
      const start = at, value = atom()
      if (typeof value === 'number') {
        if (!Number.isFinite(value)) rejectSnapshot('存在非有限数值。')
        if (!numbers.has(parent)) numbers.set(parent, new Map())
        numbers.get(parent).set(String(key), text.slice(start, at))
      }
      return value
    }
    at++
    const list = c === '[', end = list ? ']' : '}', obj = list ? [] : Object.create(null)
    if (peek() !== end) {
      for (;;) {
        let k = obj.length
        if (!list) {
          if (peek() !== '"') rejectSnapshot()
          k = atom()
          if (['__proto__','prototype','constructor'].includes(k) || Object.hasOwn(obj,k))
            rejectSnapshot('发现重复键或危险键。')
          if (peek() !== ':') rejectSnapshot()
          at++
        }
        obj[k] = read(depth + 1, obj, k)
        if (peek() === end) break
        if (text[at++] !== ',') rejectSnapshot()
      }
    }
    at++
    return obj
  }
  const box = Object.create(null)
  box.root = read(0,box,'root')
  if (peek() !== undefined) rejectSnapshot()
  return { box, numbers, leaves }
}

function privateLabel(s) {
  const name = s.normalize('NFKC').replace(/[\s_.\-\u200b-\u200f]/g,'')
  return /key|token|secret|credential|password|passwd|passphrase|pwd|auth|cookie|session|conversation|message|chat|dialog|prompt|transcript|memory|memories|history|address|email|phone|mobile|userid|accesscode|contact|mailbox|bearer|zipcode|private|路径|地址|邮箱|电话|手机|身份证|密码|口令|密钥|秘钥|令牌|凭据|凭证|会话|对话|聊天|消息|记忆|隐私|私钥|日志|记录内容|指令/i.test(name)
    || /(?:filepath|baseurl|endpoint|clientip|serverip|remoteip|accessid|chatlog|apikey|realname|username|手机号|姓名|住址|身份证|地理位置|经纬度|联系人|联系方式|历史对话)/i.test(name)
    || /^(?:ip|ipv[46]|url|uri|path|logs?|headers?|mail|location|gps|contact|ssh|user|uid|身份证号)$/i.test(name)
}
function secretValue(s) {
  return /(?:sk|pk|ghp|github_pat|xox[baprs]|AKIA)[_-][\w-]{4,}|AKIA[A-Z0-9]{16}|bearer\s|-----BEGIN|[\w.+-]@|(?:https?|file|data|javascript):|[a-z]:[\\/]|\/(?:Users|home|root|etc)\/|(?:\d{1,3}\.){3}\d{1,3}|(?<!\d)1[3-9]\d{9}(?!\d)|eyJ[\w-]+\.[\w-]+\.|[a-f0-9]{32,}|(?=[a-z0-9_+/=-]{32})(?=[a-z0-9_+/=-]{0,31}\d)[a-z0-9_+/=-]{32,}|(?:key|token|secret|password|cookie|session|密码|密钥|会话)(?:\s*["'])?\s*[:=：]|[<>]|\p{Bidi_Control}/iu.test(s)
}
const snapshotObject = v => v !== null && typeof v === 'object'
const snapshotPointer = k => '/' + k.replace(/~/g,'~0').replace(/\//g,'~1')
const snapshotTitle = (v, fallback) => typeof v === 'string' && v.trim() && v.length <= 24 && /^[\p{L}\p{N}_.-]+$/u.test(v) ? v : fallback

export function discoverSnapshot(text) {
  const {box,numbers,leaves} = parseSnapshot(text)
  const raw = box.root
  const declared = [raw?.schema,raw?.capability].some(s => typeof s === 'string' && s.startsWith('fisharium.state.'))
  if (declared) {
    if (raw.schema !== FISHARIUM_SCHEMA_V2 || raw.anatomy?.mode === 'legacy_15')
      rejectSnapshot('旧版或不支持的状态，请使用经典适配器。')
    const checked = validateStateV2(raw)
    if (!checked.ok || checked.warnings.length) rejectSnapshot('v2 校验失败或引用缺失，请检查文件。')
    return declaredScene(checked.state, numbers)
  }

  const namedGroups = new Map()
  const warnings = new Set(), empty = [], groups = [], ids = new Set()
  let blocked = 0, budget = 0
  function id(kind,path) {
    let hash = 2166136261
    for (let i=0;i<path.length;i++) hash = Math.imul(hash ^ path.charCodeAt(i),16777619)
    const base = kind + (hash >>> 0).toString(36)
    let result = base, n = 1
    while (ids.has(result)) result = base + '_' + n++
    ids.add(result)
    return result
  }
  function count(v) {
    return snapshotObject(v) ? Object.values(v).reduce((n,x)=>n+count(x),0) : 1
  }
  // Remove branches before deriving names, paths, counts or stable identifiers.
  function screen(obj) {
    for (const [k,v] of Object.entries(obj)) {
      const descriptor = snapshotObject(v) && (obj !== box || Object.hasOwn(v,'value') || Object.hasOwn(v,'num') || Object.hasOwn(v,'metrics')) && ['id','name','label','key','group_id','unit','type'].some(
        x => typeof v[x] === 'string' && (privateLabel(v[x]) || secretValue(v[x])))
      if (privateLabel(k) || secretValue(k) || descriptor ||
          (typeof v==='string' && ['label','name','id','unit','type'].includes(k) && privateLabel(v)) ||
          (typeof v === 'string' || typeof v === 'number') && secretValue(String(v))) {
        blocked += count(v)
        delete obj[k]
      } else if (snapshotObject(v)) {
        const hadChildren = Object.keys(v).length
        screen(v)
        if (hadChildren && !Object.keys(v).length) delete obj[k]
      }
    }
  }
  screen(box)
  function group(label,path) {
    const g = {id:id('g',path),label,parts:[]}
    groups.push(g)
    return g
  }
  function walk(obj,path,stable,label,g,root=false) {
    budget += path.length + stable.length
    if (budget > 8000000) rejectSnapshot('展开路径过长，请拆分。')
    const entries = Object.entries(obj)
    if (!entries.length && !root) empty.push(path || '/')
    const fields = [], children = [], list = Array.isArray(obj)
    const siblings = new Set()
    for (const [k,v] of entries) {
      budget += path.length + stable.length + k.length * 2
      if (budget > 8000000) rejectSnapshot('展开路径过长，请拆分。')
      const pointer = path + snapshotPointer(k)
      let identity = stable + snapshotPointer(k)
      const title = list ? '#' + (Number(k)+1) : k || '""'
      if (snapshotObject(v)) {
        if (list) {
          const tag = typeof v.id === 'number' || snapshotTitle(v.id,'') ? String(v.id) : ''
          if (tag && !siblings.has(tag)) identity = stable + '/@' + snapshotPointer(tag)
          else warnings.add('部分数组按序号定位，重排后标识可能改变。')
          siblings.add(tag)
        }
        const fallback = list ? snapshotTitle(v.id,title) : k==='metrics' && g ? label : title
        const name = snapshotTitle(v.label,snapshotTitle(v.name,fallback))
        children.push({v,pointer,identity,name,k})
      } else {
        const type = v === null ? 'null' : typeof v !== 'string' ? typeof v :
          k==='unit' && v.length<=16 || v.length <= 24 && /^[\p{L}\p{N}_.-]*$/u.test(v) ? 'enum' : 'text'
        const unit = typeof v==='number' && ['value','num'].includes(k) && typeof obj.unit === 'string' && obj.unit.length <= 16 ? obj.unit : undefined
        fields.push({stableId:id('f',identity),originPath:pointer,label:title,type,value:v,unit,
          literal:numbers.get(obj)?.get(k),quality:v===null?'missing':'reported',order:fields.length})
      }
    }
    if (fields.length) {
      const owner = g || group('概览','')
      for (let i=0;i<fields.length;i+=12) {
        const pid = id('p',stable + ':' + i)
        owner.parts.push({id:pid,group_id:owner.id,originPath:path,label:i ? label+' · '+(1+i/12) : label,
          fields:fields.slice(i,i+12).map(f=>({...f,parent:pid}))})
      }
    }
    if (path==='' && children.some(c=>c.k==='groups')) children.sort((a,b)=>Number(a.k==='parts')-Number(b.k==='parts'))
    for (const {v,pointer,identity,name,k} of children) {
      if (root && path==='' && ['groups','parts'].includes(k) && snapshotObject(v)) {
        if (!Object.keys(v).length) empty.push(pointer)
        walk(v,pointer,identity,name,null,true)
      } else {
        const owner = g || (path==='/parts' && namedGroups.get(v.group_id)) || group(name,identity)
        if (path==='/groups') namedGroups.set(v.id ?? k,owner)
        walk(v,pointer,identity,name,owner)
      }
    }
  }
  if (snapshotObject(box.root) && !Object.keys(box.root).length) empty.push('/')
  if (snapshotObject(box.root)) walk(box.root,'','', '概览',null,true)
  else if (Object.hasOwn(box,'root')) walk(box,'','', '概览',null,true)
  return snapshotScene(groups,{leaves,blocked,empty,warnings:[...warnings]})
}

// Schema fields such as metric.key and the documented memory group are identifiers,
// not free-form payloads. Inspect their contents separately from untyped JSON.
function declaredScene(state,numbers) {
  let blocked = 0
  const groups = [], summary = []
  const unsafe = s => typeof s === 'string' && (secretValue(s) || privateLabel(s))
  function metric(m,i,parent) {
    if ([m.key,m.label,m.unit,String(m.value ?? m.pct)].some(unsafe)) {
      blocked++
      return []
    }
    const value = m.value ?? m.enum ?? m.pct
    return [{stableId:parent+'_'+i,parent,metricKey:m.key,order:i,label:m.label,value,
      type:typeof value==='number'?'number':'enum',quality:'reported',
      literal:numbers.get(m)?.get(m.value===undefined?'pct':'value'),
      unit:m.unit ?? (m.value===undefined && m.pct!==undefined?'%':undefined)}]
  }
  for (const g of state.anatomy.groups) {
    const parts = []
    // Only schema-constrained numeric telemetry can use a memory category.
    const categoryUnsafe = s => unsafe(s) && (unsafe(s.replace(/memory|记忆/ig,'')) || secretValue(s))
    for (const p of state.anatomy.parts.filter(p=>p.group_id===g.id)) {
      if ([g.id,g.label,p.id,p.label].some(categoryUnsafe)) {
        blocked += p.metrics?.length || 0
        continue
      }
      const fields = (p.metrics||[]).flatMap((m,i)=>metric(m,i,p.id))
      if (fields.length || (!p.metrics?.length && p.status))
        parts.push({id:p.id,label:p.label,group_id:g.id,status:p.status,viz_hint:p.viz_hint,fields})
    }
    if (parts.length) groups.push({id:g.id,label:g.label,order:g.order,parts})
  }
  const items = [...Object.values(state.overview||{}),...Object.values(state.readouts||{})].flat()
  summary.push(...items.flatMap((m,i)=>metric(m,i,'@summary')))
  const warnings = ['v2 计数仅含当前指标及读数。']
  if (state.history) warnings.push('历史序列不在快照视图显示。')
  return snapshotScene(groups,{blocked,empty:[],warnings,summary,generated:state.generated_at,
    name:unsafe(state.fish.name) || !snapshotTitle(state.fish.name,'') ? undefined : state.fish.name})
}

function snapshotScene(input,meta) {
  const groups = input.filter(g=>g.parts.length)
  const parts = groups.flatMap(g=>g.parts)
  const summary = meta.summary || []
  const typedFields = summary.concat(parts.flatMap(p=>p.fields))
  const pending = typedFields.filter(f=>f.type==='text').length
  const missing = typedFields.filter(f=>f.type==='null').length
  const coverage = {leaves:meta.leaves ?? typedFields.length+meta.blocked,blocked:meta.blocked,
    visible:typedFields.length-pending,pending,missing}
  const revision = new Date().toISOString()
  return {sourceId:'external.local',revision,generated:meta.generated||revision,name:meta.name||'外部鱼快照',
    groups,parts,typedFields,summary,coverage,empty:meta.empty,warnings:meta.warnings}
}

export function snapshotPages(scene,excluded = new Set()) {
  const pages = []
  // A hidden source name or unit must also disappear from derived headings/readouts.
  const hiddenNames = new Set(), hiddenUnits = new Set()
  for (const f of scene.typedFields) {
    if (!excluded.has(f.stableId) || !f.originPath) continue
    if (['id','name','label'].includes(f.label)) hiddenNames.add(f.value)
    if (f.label==='unit') hiddenUnits.add(f.originPath.slice(0,-5))
  }
  const heading = (s,fallback) => hiddenNames.has(s.replace(/ · \d+$/,'')) ? fallback : s
  const short = (s,n) => s.replace(/[\x00-\x1f\x7f]/g,' ').slice(0,n).replace(/[\ud800-\udbff]$/,'') || '·'
  let page
  for (const g of scene.groups) {
    for (const p of g.parts) {
      const fields = p.fields.filter(f=>!excluded.has(f.stableId)).map(f=>
        f.unit && hiddenUnits.has(p.originPath) ? {...f,unit:undefined} : f)
      if ((!fields.length && p.fields.length) || excluded.has(p)) continue
      if (!page || page.parts.length===48 || page.groups.length===12 && page.groups.at(-1).id!==g.id) {
        page = {groups:[],parts:[]}
        pages.push(page)
      }
      if (page.groups.at(-1)?.id!==g.id) page.groups.push({id:g.id,label:heading(g.label,'分组'),order:g.order,parts:[]})
      const part = {...p,label:heading(p.label,'部件'),fields}
      page.groups.at(-1).parts.push(part)
      page.parts.push(part)
    }
  }
  for (const frame of pages) {
    const groups = frame.groups.map(g=>({id:g.id,label:short(g.label,24),order:g.order}))
    const parts = frame.parts.map(p=>({
      id:p.id,group_id:p.group_id,label:short(p.label,32),status:p.status,viz_hint:p.viz_hint,
      metrics:p.fields.filter(f=>f.type==='number' && Math.abs(f.value)<=1e12).map(f=>({
        key:f.metricKey || f.stableId,label:short(f.label,40),value:f.value,unit:f.unit ? short(f.unit,16) : undefined
      }))
    }))
    const result = validateStateV2({schema:FISHARIUM_SCHEMA_V2,capability:FISHARIUM_SCHEMA_V2,
      generated_at:scene.generated,fish:{id:scene.sourceId,name:scene.name},
      source:{id:scene.sourceId,label:'外部鱼快照 · 只读',kind:'replay'},anatomy:{mode:'dynamic',groups,parts}})
    if (!result.ok || result.warnings.length) rejectSnapshot('无法安全生成 v2 页面。')
    frame.state = result.state
  }
  return pages
}
