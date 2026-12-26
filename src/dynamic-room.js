// Keep file sessions outside the adapter, nursery, media and settings lifecycles.
function SnapshotHost({Classic,storage}) {
  const picker = useRef(null), ticket = useRef(0)
  const [session,setSession] = useState(null)
  const [resume,setResume] = useState(() => {
    try { return JSON.parse(storage().getItem(NEWBORN_KEY))?.active === true }
    catch { return false }
  })
  const choose = () => picker.current.click()
  const close = () => { ticket.current++; setSession(null) }
  async function readFile(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const current = ++ticket.current
    setSession({message:'正在本机读取…'})
    try {
      if (file.size > SNAPSHOT_BYTES) rejectSnapshot('文件超过 2 MiB，请拆分。')
      const bytes = await file.arrayBuffer()
      if (current !== ticket.current) return
      const scene = discoverSnapshot(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
      setSession({scene,pages:snapshotPages(scene)})
    } catch (err) {
      if (current === ticket.current) setSession({message:err instanceof SnapshotError ? err.message : '读取失败，请检查 UTF-8 JSON 文件。'})
    }
  }
  const local = session || resume
  return h(React.Fragment,null,
    h('input',{type:'file',hidden:true,ref:picker,accept:'.json,application/json',onChange:readFile,'aria-label':'UTF-8 JSON'}),
    !local ? h(Classic,{choose}) : h('div',{className:'fh-root'},
      h('style',null,CSS),
      h('main',{className:'fx-shell'},
        h('div',{className:'fx-wrap'},
          h('header',null,h('strong',null,'FISHARIUM',h('small',null,session ? '外部鱼快照 · 只读' : '选择来源')),
            h('button',{onClick:choose,'data-open-json':true},session?'重新选择 JSON':'打开外部鱼 JSON'),
            session && h('button',{onClick:close},'退出快照')),
          !session ? h('section',{className:'fx-resume'},h(OrbitalCore),h('h2',null,'继续观察哪条鱼？'),
            h('p',null,'打开自己的 UTF-8 JSON 快照，或继续上次的本地存档。'),
            h('button',{'data-resume':true,onClick:()=>setResume(false)},'继续旧版规则鱼')) :
          session.message ? h('p',{role:session.message==='正在本机读取…'?'status':'alert'},session.message) :
          h(SnapshotView,{key:ticket.current,...session})))))
}

function SnapshotView({scene,pages}) {
  const [excluded,setExcluded] = useState(new Set())
  const [mode,setMode] = useState('preview')
  const [index,setIndex] = useState(0)
  const [focus,setFocus] = useState(null)
  const preview = mode==='preview'
  const selected = useMemo(()=>excluded.size ? snapshotPages(scene,excluded) : pages,[scene,excluded,pages])
  const frames = preview ? pages : selected
  const frame = frames[index]
  const summary = scene.summary.filter(f=>preview || !excluded.has(f.stableId))
  const change = (m,i=0) => { setMode(m); setIndex(i); setFocus(null) }
  const toggle = keys => {
    const next = new Set(excluded)
    const off = keys.every(k=>!next.has(k))
    for (const k of keys) off ? next.add(k) : next.delete(k)
    setExcluded(next)
  }
  function check(keys,label) {
    if (!preview) return label
    return h('label',null,h('input',{type:'checkbox',checked:keys.every(k=>!excluded.has(k)),
      ref:el=>{if(el) el.indeterminate=keys.some(k=>excluded.has(k)) && keys.some(k=>!excluded.has(k))},
      onChange:()=>toggle(keys)}),label)
  }
  const keys = p => p.fields.length ? p.fields.map(f=>f.stableId) : [p]
  function field(f) {
    return h('div',{className:'fx-field',key:f.stableId},
      h('span',{title:f.originPath},check([f.stableId],f.label)),
      f.type==='text' ? h(SnapshotText,{key:mode,value:f.value}) : h('b',{'data-type':f.type},f.type==='null'?'未给值':f.value===''?'""':f.literal ?? String(f.value),f.unit?' '+f.unit:''))
  }
  function card(p) {
    return h('article',{key:mode+'-'+p.id},
      h('h4',null,check(keys(p),p.label),p.status && h('small',null,p.status)),
      p.originPath && p.originPath.split('/').length>3 && h('small',{className:'fx-path'},p.originPath),
      p.fields.filter(f=>preview || f.label!=='unit' || !p.fields.some(x=>x.unit && x.unit===f.value)).map(field))
  }
  const c = scene.coverage
  return h(React.Fragment,null,
    h('nav',null,h('h1',null,preview?'预览结构':scene.name),
      preview ? h('button',{className:'fx-go',disabled:!selected.length&&!summary.length,onClick:()=>change('Room')},'进入 Room →') :
      ['Room','ABYSS','preview'].map(m=>h('button',{key:m,'aria-pressed':mode===m,
        onClick:()=>change(m,m==='preview'?0:index)},m==='preview'?'调整字段':m))),
    preview && h('aside',null,
      h('strong',null,scene.groups.length+' 组 · '+scene.parts.length+' 部件 · '+c.leaves+' 项'),
      h('p',null,'可见 '+c.visible+'（含未给值 '+c.missing+'） · 文本折叠 '+c.pending+' · 已屏蔽 '+c.blocked+' · 手动排除 '+excluded.size),
      '仅在本机读取，不保存。自动过滤可能遗漏，请取消勾选不想显示的字段。 ',
      scene.warnings.join(' '),
      scene.empty.length>0 && h('details',null,h('summary',null,'空容器 '+scene.empty.length),scene.empty.join(' · '))),
    frames.length>1 && h('nav',{'aria-label':'分页'},
      h('button',{disabled:!index,onClick:()=>change(mode,index-1)},'上一页'),
      h('span',{'aria-live':'polite'},'第 '+(index+1)+' / '+frames.length+' 页'),
      h('select',{'aria-label':'跳至页',value:index,onChange:e=>change(mode,Number(e.target.value))},
        frames.map((page,i)=>h('option',{key:i,value:i},'第 '+(i+1)+' 页'))),
      h('button',{disabled:index+1>=frames.length,onClick:()=>change(mode,index+1)},'下一页')),
    !frame && !summary.length && h('p',null,'无公开状态'),
    summary.length>0 && h('section',{className:'fx-grid'},summary.map(field)),
    mode==='ABYSS' && frame ? h(SnapshotOrbits,{frame,focus,setFocus,card}) :
      frame?.groups.map((g,i)=>h('section',{key:g.id,style:{'--hue':(178+i*43)%360}},
        h('h3',null,check((preview ? scene.groups.find(x=>x.id===g.id) : g).parts.flatMap(keys),g.label),h('small',null,g.parts.length+' 部件',
          preview && scene.groups.find(x=>x.id===g.id).parts.length>g.parts.length ? ' · 勾选整组跨页生效' : '')),
        h('div',{className:'fx-grid'},g.parts.map(card)))))
}

function SnapshotOrbits({frame,focus,setFocus,card}) {
  const active = frame.parts.find(p=>p.id===focus) || frame.parts[0]
  return h('div',{className:'fx-depth'},
    h('div',{className:'fx-orbits'},frame.groups.map((g,i)=>
      h('section',{key:g.id,style:{'--hue':(178+i*43)%360}},
        h('h3',null,g.label,h('small',null,g.parts.length+' 部件')),
        h('div',{className:'fx-track'},g.parts.map(p=>h('button',{key:p.id,
          'aria-pressed':p.id===active.id,onClick:()=>setFocus(p.id)},
          h('i',{'data-lit':p.fields.some(f=>f.value!==null)}),p.label,
          h('small',null,p.fields.filter(f=>f.value!==null).length+' 项'))))))),
    h('div',{className:'fx-focus'},card(active)))
}

function SnapshotText({value}) {
  const [open,setOpen] = useState(false)
  return h('span',null,h('button',{onClick:()=>setOpen(!open)},open?'收起':'本机展开文本'),open && h('p',null,value))
}
function SnapshotButton({choose}) {
  return h('button',{type:'button',className:'fx-open','data-open-json':true,onClick:choose},'打开外部鱼 JSON · 只读')
}
