/* Fisharium mobile / narrow "看鱼" view.
   DOM-only alternative to the 1080×563 Room and 1920×1032 ABYSS canvas.
   It reads the same adapter state; desktop paths stay untouched. */

function useMobileWidth() {
  const query = '(max-width: 760px)'
  const read = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
    ? window.matchMedia(query).matches : false
  const [narrow, setNarrow] = useState(read)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mq = window.matchMedia(query)
    const onChange = () => setNarrow(mq.matches)
    onChange()
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange)
    else if (typeof mq.addListener === 'function') mq.addListener(onChange)
    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange)
      else if (typeof mq.removeListener === 'function') mq.removeListener(onChange)
    }
  }, [])
  return narrow
}

function mobClock(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const p = (n) => String(n).padStart(2, '0')
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
}

function mobVideoSrc(name) {
  // Same-origin URL: DSH Mobile's CSP allows media from 'self' only, so the
  // desktop data: video blobs would be blocked on a phone. The Fisharium host
  // half serves these package media files read-only.
  return '/api/fisharium/media/pet-' + encodeURIComponent(name) + '.webm'
}

function mobNum(value, unit) {
  const s = (typeof value === 'number' && Number.isFinite(value)) ? fmtNumber(value) : '？'
  const u = typeof unit === 'string' ? unit : ''
  return s + (u ? (/^\d/.test(u) ? ' ' : '') + u : '')
}

function mobItemValue(item) {
  if (!item) return '？'
  if (item.enum !== undefined) return String(item.enum)
  if (typeof item.value === 'number' && Number.isFinite(item.value)) return mobNum(item.value, item.unit)
  if (typeof item.pct === 'number' && Number.isFinite(item.pct)) return fmtNumber(item.pct) + '%'
  return '？'
}

function mobOrganStateMap(state) {
  const out = {}
  const list = state && Array.isArray(state.organs) ? state.organs : []
  for (const o of list) if (o && o.id) out[o.id] = o
  return out
}

function mobSubStatus(organStates, subId) {
  const linked = ORGANS_BY_SUB[subId] || []
  return aggregateStatus(linked.map((o) => (organStates[o.id] && organStates[o.id].status) || 'locked'))
}

function mobStatusText(status) {
  if (status === 'locked' || !status) return '未接入'
  if (status === 'live') return '在线'
  if (status === 'partial') return '部分'
  if (status === 'design_only') return '仅设计'
  if (status === 'unavailable') return '不可用'
  return String(status)
}

function MobileTop(props) {
  const { t, state, onBack, showSource, adapterList, effectiveAdapterId, onChooseAdapter, onOpenSettings } = props
  const src = state && state.source ? state.source : null
  const kind = src && src.kind ? String(src.kind).toUpperCase() : ''
  const sample = !!(src && (src.kind === 'demo' || src.kind === 'fixture' || src.kind === 'replay'))
  return h('header', { className: 'mob-head' },
    h('div', { className: 'mob-headrow' },
      onBack ? h('button', { type: 'button', className: 'mob-backbtn', onClick: onBack, 'aria-label': '返回' }, '‹') : null,
      h('div', { className: 'mob-brandline' },
        h(BrandMark, { className: 'mob-brandmark', size: 20 }),
        h('b', null, 'FISHARIUM'),
        h('span', { className: 'mob-brandcn' }, '鱼境')
      ),
      h('div', { className: 'mob-headacts' },
        adapterList && adapterList.length > 1 && onChooseAdapter
          ? h('select', {
              className: 'mob-adapterselect', 'aria-label': t('adapter.choose'), value: effectiveAdapterId || '',
              onChange: (e) => onChooseAdapter(e.target.value),
            }, adapterList.map((a) => h('option', { key: a.id, value: a.id }, a.label || a.id)))
          : null,
        onOpenSettings ? h('button', { type: 'button', className: 'mob-ghostbtn', onClick: onOpenSettings }, '设置') : null
      )
    ),
    showSource && src ? h('div', { className: 'mob-sourcerow' },
      h('span', { className: 'mob-kindchip', 'data-kind': src.kind || '' }, kind || '—'),
      h('span', { className: 'mob-srclabel' }, src.label || '未接入'),
      h('span', { className: 'mob-srcmeta' },
        (sample ? (src.kind === 'replay' ? '一次性回放 · 不是实时' : '示例 · 非实时') : '当前适配器')
        + ' · ' + mobClock(state.generated_at))
    ) : null
  )
}

function MobileHome(props) {
  const { state, t, isZh, onDive, onCall, onOpenConnect } = props
  const fish = state.fish || {}
  const brand = state.brand || {}
  const overview = state.overview && typeof state.overview === 'object' ? state.overview : {}
  const readouts = state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
  const strip = Array.isArray(overview.strip) ? overview.strip : []
  const kpis = Array.isArray(overview.kpis) ? overview.kpis : []
  const bars = Array.isArray(readouts.bars) ? readouts.bars : []
  const rows = Array.isArray(readouts.rows) ? readouts.rows : []
  const top = strip.slice(0, 4)
  const moreStrip = strip.slice(4)
  const name = fish.name || brand.title || 'Fisharium'
  const extraCount = moreStrip.length + kpis.length + bars.length + rows.length
  return h(React.Fragment, null,
    h('div', { className: 'mob-hero' },
      h(LifeBackdrop, { theme: props.lifeTheme, active: props.backdropActive }),
      h('video', {
        className: 'mob-herovideo', src: mobVideoSrc('idleBreath'), autoPlay: true, loop: true, muted: true,
        playsInline: true, preload: 'auto', 'aria-hidden': 'true',
      }),
      h('div', { className: 'mob-heroshade', 'aria-hidden': 'true' }),
      h('div', { className: 'mob-herotext' },
        h('small', null, 'FISHARIUM / ROOM'),
        h('h1', null, name),
        h('p', null, [fish.variant, brand.observer_label].filter(Boolean).join(' · '))
      )
    ),
    h('section', { className: 'mob-block' },
      h('div', { className: 'mob-blockhead' }, h('h2', null, '此刻'), h('span', null, 'NOW')),
      top.length
        ? h('div', { className: 'mob-statgrid' }, top.map((it, i) => h('div', { key: (it.key || 's') + ':' + i, className: 'mob-stat' },
            h('span', { className: 'mob-statlbl' }, it.label || it.key || '—'),
            h('b', { className: 'mob-statval' }, mobItemValue(it))
          )))
        : h('p', { className: 'mob-muted' }, '这个数据源没有提供 overview.strip。'),
      kpis.length ? h('div', { className: 'mob-kpirow' }, kpis.map((it, i) => h('div', { key: (it.key || 'k') + ':' + i, className: 'mob-kpi' },
        h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
      ))) : null,
      extraCount ? h('details', { className: 'mob-details' },
        h('summary', null, '更多读数 · ' + extraCount + ' 项'),
        moreStrip.length ? h('div', { className: 'mob-readlist' }, moreStrip.map((it, i) => h('div', { key: (it.key || 'm') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
        ))) : null,
        bars.length ? h('div', { className: 'mob-readlist' }, bars.map((it, i) => h('div', { key: (it.key || 'b') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, typeof it.pct === 'number' ? fmtNumber(it.pct) + '%' : mobItemValue(it))
        ))) : null,
        rows.length ? h('div', { className: 'mob-readlist' }, rows.map((it, i) => h('div', { key: (it.key || 'r') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
        ))) : null
      ) : null
    ),
    h('div', { className: 'mob-actions' },
      h('button', { type: 'button', className: 'mob-bigbtn mob-divebtn', onClick: onDive },
        h('span', { className: 'mob-bigicon', 'aria-hidden': 'true' }, '↓'),
        h('span', null, h('b', null, '下潜 · 系统星图'), h('small', null, '7 个系统 · 37 个子系统'))
      ),
      h('button', { type: 'button', className: 'mob-bigbtn mob-callbtn', onClick: onCall },
        h('span', { className: 'mob-bigicon', 'aria-hidden': 'true' }, '☎'),
        h('span', null, h('b', null, '和她视频通话'), h('small', null, '手机麦克风 · 带她看外面'))
      )
    ),
    !state.source ? h('button', { type: 'button', className: 'mob-ghostbtn mob-connectlink', onClick: onOpenConnect }, '接入你的鱼') : null,
    h('p', { className: 'mob-footnote' }, isZh ? '只读观测：这里不会改写你的鱼屋状态。' : 'Read-only: this view never writes back.')
  )
}

function MobileSystems(props) {
  const { state, onOpen } = props
  const organStates = mobOrganStateMap(state)
  return h('div', { className: 'mob-page' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, 'ABYSS / SYSTEMS'),
      h('h1', null, '系统星图'),
      h(BrainGate, { result: props.result, isZh: props.isZh, reduced: props.reduced }),
      h('p', null, '7 个系统 · 点开看子系统，没数据的会写明未接入。')
    ),
    h('div', { className: 'mob-syslist' }, SYSTEMS.map((sys, i) => {
      const subs = SUBSYSTEMS.filter((x) => x.sys === sys.id)
      const mapped = subs.filter((x) => mobSubStatus(organStates, x.id) !== 'locked').length
      return h('button', {
        key: sys.id, type: 'button', className: 'mob-syscard', style: { '--mob-accent': sys.color || '#8aefff' },
        onClick: () => onOpen(sys.id),
      },
        h('span', { className: 'mob-sysnum' }, String(i + 1).padStart(2, '0')),
        h('span', { className: 'mob-systitle' }, h('b', null, sys.name), h('small', null, sys.tag)),
        h('span', { className: 'mob-sysmeta' }, mapped + '/' + subs.length + ' 有读数')
      )
    }))
  )
}

function MobileSystem(props) {
  const { state, sys, isZh, onOpenSub } = props
  const organStates = mobOrganStateMap(state)
  const subs = SUBSYSTEMS.filter((x) => x.sys === sys.id)
  return h('div', { className: 'mob-page' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, sys.code + ' / ' + sys.tag),
      h('h1', null, sys.name),
      h('p', null, isZh ? sys.blurb : (sys.blurbEn || sys.blurb))
    ),
    h('div', { className: 'mob-sublist' }, subs.map((sub) => {
      const status = mobSubStatus(organStates, sub.id)
      return h('button', { key: sub.id, type: 'button', className: 'mob-subcard', onClick: () => onOpenSub(sub.id) },
        h('span', { className: 'mob-subid' }, sub.id),
        h('span', { className: 'mob-submain' }, h('b', null, sub.name), h('small', null, sub.tag)),
        h('i', { className: 'mob-statuschip', 'data-s': status }, mobStatusText(status))
      )
    }))
  )
}

function MobileSubsystem(props) {
  const { state, sub, isZh } = props
  const organStates = mobOrganStateMap(state)
  const linked = ORGANS_BY_SUB[sub.id] || []
  const series = (state.history && Array.isArray(state.history.series) ? state.history.series : [])
    .filter((s) => s && s.target_id === sub.id && Array.isArray(s.points) && s.points.length >= 2)
  return h('div', { className: 'mob-page mob-detailpage' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, sub.id + ' / ' + sub.tag),
      h('h1', null, sub.name),
      h('p', { className: 'mob-desc' }, sub.desc)
    ),
    linked.map((organ) => {
      const o = organStates[organ.id]
      const status = (o && o.status) || 'locked'
      const metrics = o && Array.isArray(o.metrics) ? o.metrics : []
      return h('section', { key: organ.id, className: 'mob-panel' },
        h('div', { className: 'mob-panelhead' },
          h('h2', null, dataName(organ, isZh)),
          h('i', { className: 'mob-statuschip', 'data-s': status }, mobStatusText(status))
        ),
        metrics.length
          ? h('dl', { className: 'mob-metriclist' }, metrics.map((m) => h('div', { key: m.key, className: 'mob-metricrow' },
              h('dt', null, m.label || m.key), h('dd', null, mobNum(m.value, m.unit))
            )))
          : h('p', { className: 'mob-muted' }, '未接入 — 这个数据源没有提供这组器官的读数。')
      )
    }),
    h('section', { className: 'mob-panel' },
      h('div', { className: 'mob-panelhead' }, h('h2', null, '历史'), h('small', null, 'HISTORY')),
      series.length
        ? series.map((s, i) => h('div', { key: (s.metric_key || 's') + ':' + i, className: 'mob-history' },
            h('div', { className: 'mob-historykey' }, String(s.metric_key || 'series')),
            h('div', { className: 'mob-spark' }, h(DynSparkline, { points: s.points, label: String(s.metric_key || 'series') + ' history' })),
            h('small', null, s.points.length + ' 点')
          ))
        : h('p', { className: 'mob-muted' }, '还没有历史 — 数据源没有提供时间序列，不画假线。')
    )
  )
}

function MobileCamera(props) {
  const { provider, canLook, isZh } = props
  const [phase, setPhase] = useState('idle')
  const [facing, setFacing] = useState('environment')
  const [issue, setIssue] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const generation = useRef(0)

  const stopStream = () => {
    const stream = streamRef.current
    streamRef.current = null
    if (stream && typeof stream.getTracks === 'function') {
      for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }
    }
    if (videoRef.current) { try { videoRef.current.srcObject = null } catch (e) {} }
  }

  const stop = () => {
    generation.current += 1
    stopStream()
    setPhase('idle')
    setIssue('')
    setNotice('')
  }

  const open = async (nextFacing) => {
    const mode = nextFacing || facing
    generation.current += 1
    const token = generation.current
    stopStream()
    setIssue('')
    setNotice('')
    setPhase('requesting')
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        const err = new Error('getUserMedia unavailable')
        err.name = 'NotSupportedError'
        throw err
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      if (token !== generation.current) {
        for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }
        return
      }
      streamRef.current = stream
      setFacing(mode)
      setPhase('ready')
    } catch (err) {
      if (token !== generation.current) return
      const name = err && err.name ? String(err.name) : ''
      setPhase('error')
      setIssue(name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError'
        ? '摄像头权限没有开：请在浏览器地址栏允许摄像头，再点一次。'
        : (name === 'NotFoundError' || name === 'DevicesNotFoundError')
          ? '没找到可用的摄像头。'
          : (name === 'NotReadableError' || name === 'TrackStartError')
            ? '摄像头被别的应用占着，关掉它再试。'
            : '摄像头打不开：' + (err && err.message ? String(err.message).slice(0, 120) : '未知原因'))
    }
  }

  const flip = () => { void open(facing === 'environment' ? 'user' : 'environment') }

  const look = async () => {
    if (busy) return
    if (!provider) { setNotice('这个通话提供方不支持「让她看看」。'); return }
    if (!canLook) { setNotice('先点下面的「接通」，接通后再让她看。'); return }
    const v = videoRef.current
    if (phase !== 'ready' || !v || !v.videoWidth) { setNotice('先把手机摄像头打开。'); return }
    setBusy(true)
    setNotice('把这张画面递给她…')
    try {
      const maxSide = 1024
      const scale = Math.min(1, maxSide / Math.max(v.videoWidth, v.videoHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(v.videoWidth * scale))
      canvas.height = Math.max(1, Math.round(v.videoHeight * scale))
      const g = canvas.getContext('2d')
      g.drawImage(v, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
      await provider.sendPhoto(dataUrl, '')
      setNotice('发出去了。等她的字幕和声音。')
    } catch (err) {
      setNotice(String(err && err.message ? err.message : err))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => () => {
    generation.current += 1
    stopStream()
  }, [])

  useEffect(() => {
    if (phase !== 'ready') return
    const v = videoRef.current
    const stream = streamRef.current
    if (!v || !stream || v.srcObject === stream) return
    v.srcObject = stream
    const p = typeof v.play === 'function' ? v.play() : null
    if (p && typeof p.catch === 'function') p.catch(() => {})
  }, [phase])

  return h('section', { className: 'mob-panel mob-camera' },
    h('div', { className: 'mob-panelhead' },
      h('h2', null, '带她看外面'),
      h('i', { className: 'mob-statuschip', 'data-s': phase === 'ready' ? 'live' : 'locked' },
        phase === 'ready' ? '摄像头开着' : phase === 'requesting' ? '请求权限…' : phase === 'error' ? '打不开' : '没开')
    ),
    phase === 'ready'
      ? h('div', { className: 'mob-camstage' },
          h('video', { ref: videoRef, className: 'mob-campreview', autoPlay: true, muted: true, playsInline: true, 'aria-label': '手机摄像头预览' }),
          h('div', { className: 'mob-camcontrols' },
            h('button', { type: 'button', className: 'mob-primarybtn', onClick: () => { void look() }, disabled: busy || !canLook }, busy ? '递过去中…' : '让她看看'),
            h('button', { type: 'button', className: 'mob-ghostbtn', onClick: flip, disabled: busy }, '翻转'),
            h('button', { type: 'button', className: 'mob-ghostbtn', onClick: stop, disabled: busy }, '关闭')
          )
        )
      : h('div', { className: 'mob-camidle' },
          h('p', null, isZh
            ? '打开手机摄像头（默认后置）。画面只在你点「让她看看」时发一张给她；不传视频流，不录像。'
            : 'Opens the phone camera. A single photo is sent only when you tap “让她看看”; no video stream is uploaded or recorded.'),
          h('button', { type: 'button', className: 'mob-primarybtn', onClick: () => { void open(facing) }, disabled: phase === 'requesting' }, phase === 'requesting' ? '请求权限…' : '打开手机摄像头')
        ),
    issue ? h('p', { className: 'mob-issue', role: 'alert' }, issue) : null,
    notice ? h('p', { className: 'mob-notice', role: 'status' }, notice) : null,
    h('p', { className: 'mob-fineprint' }, canLook ? '通话已接通 · 点「让她看看」会往她的正式聊天里送一张图，她会像平时一样回你。' : '需要先接通「蓝尾 · 真实对话」；否则只能看预览，不能递给她。')
  )
}

function MobileCall(props) {
  const { state, t, isZh, callProviders, onOpenConnect } = props
  const [live, setLive] = useState(null)
  const [transcript, setTranscript] = useState([])
  const lastKeyRef = useRef('')
  const providers = Array.isArray(callProviders) ? callProviders : []
  const photoProvider = (providers.find((p) => p && typeof p.sendPhoto === 'function') || null)

  const onLive = useCallback((next) => {
    setLive(next || null)
    if (!next || !next.text) return
    const key = String(next.ts || 0) + '|' + String(next.role || '') + '|' + next.text
    if (lastKeyRef.current === key) return
    lastKeyRef.current = key
    setTranscript((prev) => prev.concat([{ key, role: next.role || 'system', text: next.text }]).slice(-12))
  }, [])

  const phase = live && live.active ? live.phase : ''
  const connected = !!(live && live.connected)
  const clip = phase === 'speaking' ? 'bust_speak_01' : phase === 'listening' ? 'bust_listen_01'
    : (phase === 'connected' || phase === 'connecting') ? 'bust_idle_01' : 'idleBreath'
  const status = phase === 'speaking' ? '她正在说…' : phase === 'listening' ? '在听 / 在想…'
    : phase === 'connected' ? '已接通' : phase === 'connecting' ? '接通中…' : '待接通'

  return h('div', { className: 'mob-page mob-callpage' },
    h('div', { className: 'mob-callhero' },
      h('video', {
        key: clip, className: 'mob-callvideo', src: mobVideoSrc(clip), autoPlay: true, loop: true, muted: true,
        playsInline: true, preload: 'auto', 'aria-hidden': 'true',
      }),
      h('div', { className: 'mob-callheroshade', 'aria-hidden': 'true' }),
      h('div', { className: 'mob-callstatus' }, h('span', { className: 'mob-callkick' }, 'FISHARIUM CALL · 视频通话'), h('b', null, status)),
      transcript.length ? h('div', { className: 'mob-captionlast', role: 'status', 'aria-live': 'polite' }, transcript[transcript.length - 1].text) : null
    ),
    transcript.length > 1 ? h('div', { className: 'mob-captions', 'aria-label': '通话字幕' },
      transcript.slice().reverse().slice(0, 4).reverse().map((c, i) => h('p', {
        key: c.key + ':' + i, className: 'mob-cap ' + (c.role === 'peer' ? 'is-peer' : c.role === 'user' ? 'is-user' : 'is-system'),
      }, c.text))
    ) : null,
    h('div', { className: 'mob-callpanel' },
      h(CallView, {
        embedded: true, compact: true, t, isZh, callProviders: providers, motionActive: false,
        onOpenConnect: onOpenConnect || (() => {}), onLiveSubtitle: onLive,
      })
    ),
    h('p', { className: 'mob-callhint' }, '先点「接通」。然后点「说话」录一句再说，或者展开「文字」打字。屏幕熄灭/切到后台，通话会自动挂断。'),
    h(MobileCamera, { provider: photoProvider, canLook: connected, isZh })
  )
}

function MobileFisharium(props) {
  const { state, result, t, isZh, headingRef, callProviders, onOpenConnect, viewportRef,
    adapterList, effectiveAdapterId, onChooseAdapter, onOpenSettings } = props
  const [screen, setScreen] = useState({ name: 'home' })
  const sys = screen.sysId ? (SYS_BY_ID[screen.sysId] || null) : null
  const sub = screen.subId ? (SUB_BY_ID[screen.subId] || null) : null
  useEffect(() => {
    const v = viewportRef && viewportRef.current
    if (v && typeof v.scrollTo === 'function') v.scrollTo({ top: 0, left: 0 })
    else if (v) v.scrollTop = 0
  }, [screen.name, screen.sysId, screen.subId])
  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    document.documentElement.classList.add('fisharium-mob-active')
    return () => document.documentElement.classList.remove('fisharium-mob-active')
  }, [])

  const goHome = () => setScreen({ name: 'home' })
  const goSystems = () => setScreen({ name: 'systems' })
  const goSystem = (id) => setScreen({ name: 'system', sysId: id })
  const goSub = (id) => setScreen({ name: 'subsystem', sysId: screen.sysId || (SUB_BY_ID[id] && SUB_BY_ID[id].sys), subId: id })
  const goCall = () => setScreen({ name: 'call' })
  let back = null
  if (screen.name === 'systems' || screen.name === 'call') back = goHome
  else if (screen.name === 'system') back = goSystems
  else if (screen.name === 'subsystem') back = () => goSystem(screen.sysId || (sub && sub.sys))
  const showSource = screen.name === 'home'

  let body = null
  if (screen.name === 'systems') body = h(MobileSystems, { state, result, isZh, reduced: props.reduced, onOpen: goSystem })
  else if (screen.name === 'system' && sys) body = h(MobileSystem, { state, sys, isZh, onOpenSub: goSub })
  else if (screen.name === 'subsystem' && sub) body = h(MobileSubsystem, { state, sub, isZh })
  else if (screen.name === 'call') body = h(MobileCall, { state, t, isZh, callProviders, onOpenConnect })
  else body = h(MobileHome, { lifeTheme: props.lifeTheme, backdropActive: props.backdropActive, state, t, isZh, onDive: goSystems, onCall: goCall, onOpenConnect })

  return h('section', { className: 'mob-root', 'data-mob-screen': screen.name, 'aria-label': 'Fisharium 手机版' },
    h(MobileTop, {
      t, state: screen.name === 'home' ? state : null, onBack: back, showSource,
      adapterList: screen.name === 'home' ? adapterList : [],
      effectiveAdapterId, onChooseAdapter: screen.name === 'home' ? onChooseAdapter : null, onOpenSettings,
    }),
    body
  )
}
