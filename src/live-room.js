async function liveRequest(session, op, fields = {}) {
  const form = op === 'configure'
  const response = await fetch('/api/fisharium/v1/newborn', {
    method: 'POST', mode: 'same-origin', redirect: 'error', cache: 'no-store',
    keepalive: op === 'shutdown', signal: AbortSignal.timeout(40000),
    headers: { 'content-type': form ? 'application/x-www-form-urlencoded' : 'application/json', 'x-fisharium': '1', 'x-fish-session': session },
    body: form ? fields : JSON.stringify({ op, ...fields })
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}

function LiveRoom({ exit }) {
  const session = useRef(''), mounted = useRef(false)
  const configForm = useRef(null), input = useRef(null)
  const [exists, setExists] = useState(null)
  const [confirming, confirmNew] = useState(false)
  const [notice, setNotice] = useState('')
  const [state, show] = useState(null)
  const [connected, connect] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const generation = useRef(0)
  const [busy, working] = useState('')
  const [error, warn] = useState('')
  const [chat, update] = useState([])
  const [offline, freeze] = useState(false)
  const messages = {
    STORE: '无法读写本机存档，请检查目录权限和磁盘空间。最新操作可能未保存。',
    EXISTS: '已有存档，请继续上次养育或确认重新开始。',
    MISSING: '没有找到上次的存档，可以开始养育新鱼。',
    INSTALL: '缺少大肥鱼运行时，请检查宿主的 Python 和项目根目录配置。',
    SESSION: '会话已结束，请返回后选择继续养育。', DENIED: '请从本机同源宿主打开。',
    BUSY: '内核正忙或已有窗口在养鱼。若刚关闭页面，请稍后重试，闲置会话约 90 秒释放。', INPUT: '请输入含汉字、字母或数字的短句。',
    CONFIG: '请检查 HTTPS 地址、模型名和 Key。', AUTH: '模型鉴权失败，请清除后重新填写。',
    RATE: '模型请求受限，请稍后再试。', UNCERTAIN: '模型超时，可能已计费。不会自动重发。',
    DISCONNECTED: '已停止等待模型回复。已发出的请求仍可能计费。',
    PROVIDER: '未取得有效模型回复，请检查服务商。', TIMEOUT: '内核响应超时，已停止。',
    KERNEL: '内核运行出错，已停止。', PROTOCOL: '运行时协议不兼容。',
    EXIT: '内核进程已退出，请检查运行时和项目根目录配置。'
  }
  function accept(frame) {
    show(prev => !prev || prev.ticks <= frame.ticks ? frame : prev)
  }
  function failed(e) {
    warn(messages[e.message] || '无法连接本机宿主，请确认服务可用。请求不会自动重发。')
    if (session.current && !['INPUT','CONFIG','BUSY'].includes(e.message)) {
      freeze(true)
      stop()
    }
  }
  function stop() {
    const id = session.current
    session.current = ''
    if (id) liveRequest(id, 'shutdown').catch(() => {})
  }
  useEffect(() => {
    mounted.current = true
    run('status')
    // A page restored from the back/forward cache has lost its session token.
    const restore = event => { if (event.persisted) exit() }
    window.addEventListener('pagehide', stop)
    window.addEventListener('pageshow', restore)
    return () => {
      mounted.current = false
      window.removeEventListener('pagehide', stop)
      window.removeEventListener('pageshow', restore)
      stop()
    }
  }, [])
  useEffect(() => {
    if (!state || offline) return
    let active = true, polling = false
    const timer = setInterval(async () => {
      if (polling || !session.current) return
      polling = true
      try {
        const result = await liveRequest(session.current, 'snapshot')
        if (active) accept(result.state)
      } catch (e) { if (active && e.message !== 'BUSY') failed(e) }
      finally { polling = false }
    }, 1500)
    return () => { active = false; clearInterval(timer) }
  }, [!!state, offline])
  async function run(op) {
    const turn = generation.current
    if (op === 'disconnect') {
      generation.current++
      setDisconnecting(true)
    } else working(op)
    warn('')
    try {
      let pending
      if (op === 'configure') {
        // Delegate serialization to the browser. Never inspect individual credentials.
        const fields = new URLSearchParams(new FormData(configForm.current))
        pending = liveRequest(session.current, op, fields)
        configForm.current.reset()
      } else if (op === 'say') {
        pending = liveRequest(session.current, op, { text: input.current.value })
      } else pending = liveRequest(session.current, op, op === 'replace' ? { confirm: true } : {})
      const result = await pending
      if (!mounted.current && !result.session) return
      if (op === 'status') setExists(result.exists)
      if (result.session) {
        session.current = result.session
        if (!mounted.current) return stop()
        if (result.warning === 'DAMAGED') setNotice('存档损坏或版本不兼容。原文件已保留为 .broken，已开始养育一条新鱼。')
      }
      if (result.state && result.saved !== true) throw Error('PROTOCOL')
      if (result.state) accept(result.state)
      if (op === 'disconnect' && result.configured !== false) throw Error('PROTOCOL')
      if ('configured' in result) connect(result.configured)
      if (op === 'say') {
        const text = input.current.value
        input.current.value = ''
        const entry = turn === generation.current
          ? { text, reply: result.reply, error: result.modelError }
          : { text, error: 'DISCONNECTED' }
        update(prev => [...prev.slice(-19), entry])
      }
    } catch (e) {
      if (['EXISTS','MISSING'].includes(e.message)) setExists(e.message === 'EXISTS')
      if (op === 'disconnect') warn('未确认清除 Key，请重试或结束会话。')
      else failed(e)
    } finally {
      if (op === 'disconnect') setDisconnecting(false)
      else working('')
    }
  }
  const button = (label, op) => h('button', { type: 'button', className: 'fh-btn',
    disabled: offline || disconnecting || (!!busy && op !== 'disconnect'),
    'aria-busy':busy===op, 'data-live': op, onClick: () => run(op) }, busy === op || (op === 'disconnect' && disconnecting) ? '处理中…' : label)
  return h('div', { className: 'fh-root nb-root' },
    h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
    h('section', { className: 'fh-live', 'data-ready': !!state },
      h('button', { type:'button', className:'fh-btn', disabled: ['create','resume','replace'].includes(busy), onClick: () => { stop(); exit() } },
        state ? '结束会话并清除 Key' : '返回'),
      h('h1', null, state ? '养育大肥鱼' : exists ? '继续养育大肥鱼' : '领养新生大肥鱼'),
      h('p', null, '本机自动保存内核记忆和听到的词元。无需 Key，存档不含模型配置或回复。'),
      !state && h('p', null, '只加载你自己这台机器的存档，勿导入陌生 pickle。'),
      notice && h('p', { role:'alert' }, notice),
      state && !offline && h('strong', { role:'status' }, '已存档·可继续　'),
      h('strong', {role:'status'}, offline ? '连接中断 · 最后快照' : connected ? '模型已配置 · 发送时调用' : '等待连接模型'),
      error && h('p', { role:'alert' }, error),
      !state ? h('div', {className:'live-actions'},
        exists === null ? button('重新检查存档', 'status') :
        !exists ? button('开始养育', 'create') :
        confirming ? h('div', null,
          h('p', { role:'alert' }, '重新开始会覆盖上次的存档，之前的记忆无法恢复。'),
          h('button', { type:'button', className:'fh-btn', disabled:!!busy, onClick:() => confirmNew(false) }, '取消'),
          button('确认覆盖并养育新鱼', 'replace')) :
        h('div', null, button('继续上次的大肥鱼', 'resume'),
          h('button', { type:'button', className:'fh-btn', disabled:!!busy, onClick:() => confirmNew(true) }, '重新开始一条'))) :
      h('div', { className:'live-grid' },
        h('div', null,
          h('h2', null, '7 × 37 · 内核实时状态'),
          h('dl', null, Object.entries({
            '模拟秒':state.sim_time_s, ticks:state.ticks, tokens_heard:state.tokens_heard,
            sleep:state.sleep_state, sleep_gate:state.sleep_gate, events_total:state.events_total,
            registry:state.registry_implemented_count + '/' + state.registry_module_count, 'S1 直装':state.direct
          }).map(([name,value]) => h('div', { key:name }, h('dt', null, name), h('dd', { 'data-field':name }, value ?? '—')))),
          button('喂食', 'feed'),
          h('details', null, h('summary', null, '查看七系统模块'),
            Object.entries(state.systems).map(([id, list]) => h('p', {key:id}, id + ' · ' + list.join(' / '))))),
        h('div', null,
          h('h2', null, '模型连接 · 可选'),
          h('p', null, '仅在可信本机页面填写。连接后，每次发送会把本句和公开状态摘要发给所填服务商，可能计费。Key 仅由宿主在本次会话保管。'),
          connected ? button('断开并清除 Key', 'disconnect') :
          h('form', { ref:configForm, method:'post', onSubmit:e=>e.preventDefault() },
            h('input',{type:'hidden',name:'op',value:'configure'}),
            h('input', { name:'baseUrl', 'aria-label':'Base URL（HTTPS，含版本路径）', placeholder:'Base URL（HTTPS，含版本路径）', autoComplete:'off' }),
            h('input', { name:'model', 'aria-label':'模型名称', placeholder:'模型名称', autoComplete:'off' }),
            h('input', { name:'key', type:'password', 'aria-label':'API Key', placeholder:'API Key', autoComplete:'off' }),
            button('连接模型', 'configure')),
          h('h2', null, '对话'),
          h('p', null, '用户话语进入 S7，每句最多 8 个词元。外部模型表达只供查看，不代表内核已学会说话。'),
          h('input', { ref:input, disabled:!!busy || disconnecting || offline, maxLength:2000, 'aria-label':'对它说句话', placeholder:'对它说句话', autoComplete:'off',
            onKeyDown:e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && !busy && !disconnecting) run('say') } }),
          button(connected ? '发送' : '只让内核听见', 'say'),
          h('div', { 'aria-live':'polite' }, chat.slice().reverse().map((turn,i) =>
            h('div', { key:i }, h('p', null, '我 · ' + turn.text),
              turn.reply && h('p', null, h('strong', null, '外部模型表达 · '), turn.reply),
              turn.error && h('p', {role:'alert'}, messages[turn.error]))))
        ))))
}
