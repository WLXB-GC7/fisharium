// Static, decorative instrument. No motion or simulated telemetry.
function OrbitalCore() {
  return h('svg',{className:'orbital-core',viewBox:'-160 -160 320 320',fill:'none',stroke:'currentColor','aria-hidden':true},
    h('circle',{r:141,strokeDasharray:'1 4.54',strokeWidth:5,opacity:.55}),
    h('circle',{r:130,opacity:.32}),
    h('circle',{r:126,strokeDasharray:'76 122',strokeWidth:3}),
    h('path',{d:'M-160 0h64M96 0h64M0 -160v64M0 96v64',opacity:.7}),
    ...Array.from({length:24},(_,i)=>h('ellipse',{key:i,rx:56,ry:108,
      transform:'rotate('+i*7.5+')',opacity:.28+.5*Math.sin(i*.13)})),
    h('circle',{r:45,strokeDasharray:'2 5'}),
    h('circle',{r:29,stroke:'#ff674c',strokeWidth:3}),
    h('path',{d:'M0 -21L5 -5L21 0L5 5L0 21L-5 5L-21 0L-5 -5Z',fill:'#fff2dd'}))
}

function MotionSwitch({ t, reduced, motionOn, toggle }) {
  const label = t(reduced ? 'action.motionReduced' : motionOn ? 'action.motionPause' : 'action.motionPlay')
  return h('button', { className: 'tw-motion', type: 'button', disabled: reduced, onClick: toggle,
    title: label, 'aria-label': label }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
    h('path', { fill: 'currentColor', d: motionOn && !reduced ? 'M4 2h3v12H4zM9 2h3v12H9z' : 'M4 2l10 6-10 6z' })))
}

function InputMeter({ signal, learned }) {
  return h('div', { className: 'bp-meter' },
    h('span', null, 'INPUT SIGNAL'),
    h('strong', null, String(signal).padStart(2, '0'), h('small', null, ' / 02')),
    h('div', null, [0,1].map(i => h('i', { key: i, 'data-lit': signal > i }))),
    h('b', { key: learned ? 'stamp' : 'mode' }, learned ? 'MEM   #01' : 'CALIBRATION'))
}

function NewbornRoom({ choose, lifeTheme, openSettings, settingsOpen, t, isZh, session, update, adopt, onExit, demo, reduced, hidden }) {
  const s = session.state
  const asleep = s.rhythm.asleep
  const [ripple, setRipple] = useState(0)
  const [sample, setSample] = useState(false)
  const [motionOn, setMotion] = useState(true)
  const [info, setInfo] = useState(false)
  const tap = useRef(null)
  const send = useCallback(type => {
    const now = Date.now()
    update(prev => ({ ...prev, state: stepNewborn(prev.state, { type }, now), now }))
  }, [update])
  // Wake only at the next boundary. All elapsed time is settled by the engine.
  useEffect(() => {
    if (session.fresh || hidden === 'hidden') return
    const due = Math.min(
      s.rhythm.at + NB_MINUTE,
      s.pending ? s.lastTap + NEWBORN_GAP : Infinity,
      s.attention === 'signal' ? s.lastTap + 3000 : Infinity,
      s.energy < 80 ? s.energyAt + 10000 : Infinity,
      s.calm > 50 ? s.calmAt + 30000 : Infinity)
    if (!Number.isFinite(due)) return
    const id = window.setTimeout(() => send('tick'), Math.max(0, due - Date.now()))
    return () => window.clearTimeout(id)
  }, [s, send, hidden, session.fresh])
  useEffect(() => { if (!sample) tap.current?.focus({ preventScroll: true }) }, [sample, session.fresh])
  const button = (key, onClick, attrs) => h('button', { type: 'button', onClick, ...attrs }, t('nb.' + key))
  if (sample) return h(React.Fragment, null,
    h('div', { className: 'nb-sample' }, t('connect.start.sampleTag'), button('back', () => setSample(false))),
    h('div', { className: 'fh-viewport' }, h('div', { className: 'fh-v20 v20 life' },
      h(RoomStage, { lifeTheme, reference: true, t, isZh, result: { phase: 'ready', state: EXAMPLE_STATE }, lifetime: resolveLifetime(EXAMPLE_STATE), callProviders: [],
        prefersReduced: reduced, motionOn, motionActive: !reduced && motionOn && hidden !== 'hidden',
        onToggleMotion: () => setMotion(v => !v), onOpenConnect: () => setSample(false) }))))
  const backdrop = h(LifeBackdrop, { theme: lifeTheme, nursery: !session.fresh,
    active: !reduced && motionOn && hidden !== 'hidden' && !settingsOpen && !asleep })
  if (session.fresh) return h('section', { className: 'nb-room backplane nb-adoption' },
    h('div', { className: 'nb-dialog' },
      h(OrbitalCore),
      h('h1', null, t('nb.first')),
      h('p', null, t('nb.invite')),
      h(SnapshotButton,{choose}),
      h('div', { className: 'nb-actions' }, button('adopt', adopt, { className: 'nb-adopt' })),
      h('p', null, t('nb.local')),
      button('sample', () => setSample(true))))
  const state = projectNewborn(s, session.now, t)
  const trail = s.learned && s.count && !s.pending
    ? t('nb.taps') + ' ' + s.count + '  →  ' + (s.count === 2 ? '#01' : '×') + '  →  ' + state.organs[5].metrics[0].label
    : ''
  const asking = s.response === 'ask'
  const respond = type => {
    if (type === 'tap' && asleep) setRipple(v => v + 1)
    send(type)
    tap.current?.focus({ preventScroll: true })
  }
  return h('section', { className: 'nb-room backplane', 'data-still': reduced || !motionOn || hidden === 'hidden', 'data-response': s.response, 'data-action': s.action },
    backdrop,
    h('div', { className: 'nb-main' },
      h('header', null,
        h('strong', null, h(BrandMark, { size: 26 }), 'dsh-fisharium', h('small', null, 'LEGACY / 旧版规则鱼')),
        h('div', { className: 'nb-links' },
          h('button', { type: 'button', className: 'nb-settings', 'aria-haspopup': 'dialog', onClick: openSettings }, t('action.settings')),
          demo ? button('sample', () => setSample(true)) : button('exit', () => onExit(false)))),
      h('div', { className: 'nb-socket', 'aria-hidden': true, onClick: () => respond('tap') },
        asleep ? h('div', { className: 'nb-water' }, ripple ? h('i', { key: ripple }) : null)
          : h(InputMeter, { signal: s.pending || s.count, learned: s.learned }),
        h(OrbitalCore)),
      h('div', { className: 'nb-dialog' },
        h('div', { className: 'nb-rhythm' },
          h('strong', null, t(asleep ? 'nb.sleeping' : 'nb.waking')),
          h('span', null, t('nb.pressure') + ' ' + Math.round(s.rhythm.pressure * 100) + '%'),
          !asleep && h('span', null, t('nb.energy') + ' ' + s.energy)),
        h('h1', { 'aria-live': 'polite' }, t('nb.' + s.response, { n: s.pending || s.count })),
        h('p', null, t(asleep ? 'nb.quiet' : asking ? 'nb.teach' : s.learned ? 'nb.retry' : 'nb.hint')),
        h('div', { className: 'nb-actions' },
          button('tap', () => respond('tap'), { className: 'nb-tap', ref: tap,
            onKeyDown: e => { if (e.repeat) e.preventDefault() } }),
          asking ? button('confirm', () => respond('confirm'), { className: 'nb-confirm' }) : null),
        h('div', { className: 'nb-memory' }, asleep ? null : s.learned ? h(React.Fragment, null,
          h('span', null, t('nb.record')), button('forget', () => respond('forget'))) : t('nb.empty'))),
      h('footer', null,
        h('span', null, t('nb.local'), session.volatile ? h('b', { role: 'alert' }, ' · ' + t('nb.volatile')) : null),
        h(MotionSwitch, { t, reduced, motionOn, toggle: () => setMotion(v => !v) }),
        demo && h(SnapshotButton,{choose}),
        button('connect', () => demo ? setInfo(v => !v) : onExit(true), demo ? { 'aria-expanded': info } : {}),
        info ? h('p', { role: 'status' }, t('nb.info')) : null)),
    h(Pelagic, { isZh, result: { phase: 'ready', state, newborn: true, trail, surface: t('nb.surface') }, reduced: reduced || !motionOn, blocked: false, newbornT: t }))
}
