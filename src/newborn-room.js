function MotionSwitch({ t, reduced, motionOn, toggle }) {
  const label = t(reduced ? 'action.motionReduced' : motionOn ? 'action.motionPause' : 'action.motionPlay')
  return h('button', { className: 'tw-motion', type: 'button', disabled: reduced, onClick: toggle,
    title: label, 'aria-label': label }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
    h('path', { fill: 'currentColor', d: motionOn && !reduced ? 'M4 2h3v12H4zM9 2h3v12H9z' : 'M4 2l10 6-10 6z' })))
}

// Shared optical layer. Only layout changes measure the scene, taps never drive the engine here.
function TidalWindow({ newborn, active }) {
  const ref = useRef(null)
  React.useLayoutEffect(() => {
    const canvas = ref.current, root = canvas.parentElement
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const target = root.querySelector('.nb-sea') || root
    const abyss = root.querySelector('.fh-pelagic')
    const tau = Math.PI * 2
    let w, h, x, y, radius, floor, frame, last = 0, time = 0, aim = 0, drift = 0
    let pulses = []
    const texture = document.createElement('canvas')
    texture.width = 800
    texture.height = 112
    const water = texture.getContext('2d')
    // Foreshortened ridges of intersecting waves catch the skylight.
    const pixels = water.createImageData(800, 112)
    for (let j = 0; j < 112; j++) for (let i = 0; i < 800; i++) {
      const u = (i - 400) / (12 + j * .07), v = Math.log(1 + j / 60) * 58
      const a = Math.sin(u + Math.sin(v)) + Math.cos(v + Math.cos(u * .73))
      const b = Math.cos(2.3 * u + v + a) + Math.sin(v * 2.4 - u + a * 2)
      const k = (j * 800 + i) * 4
      pixels.data.set([150, 246, 255, (32 + 180 / (1 + 40 * (a + b * .42) ** 2)) *
        (1 - j / 112) ** 2 * Math.exp(-u * u / 130)], k)
    }
    water.putImageData(pixels, 0, 0)
    function halo(cx, cy, rx, ry, color) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(rx, ry)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, color)
      g.addColorStop(1, 'rgba(6,72,128,0)')
      ctx.fillStyle = g
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    function ring(cx, cy, r, ratio, color, width = 1, from = 0, length = tau) {
      ctx.beginPath()
      ctx.ellipse(cx, cy, r, r * ratio, 0, from, from + length)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
    function draw() {
      const r = radius, t = time, dx = drift * r * .055
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const beam = Math.min(w * .85, h * .93)
      ctx.save()
      ctx.translate(x + dx, 0)
      ctx.transform(1, 0, .06 * Math.sin(t * .29) - .1, 1, 0, 0)
      for (let i = 0; i < 29; i++) {
        const offset = Math.sin(i * 71) * .34 + Math.sin(i * 4 + .27 * t) * .024
        const spread = (.012 + (i % 6) ** 2 * .002) * beam
        const start = offset * beam, end = start * 2.3
        const g = ctx.createLinearGradient(0, 0, 0, floor)
        g.addColorStop(0, 'rgba(82,211,245,' + (.054 + .035 * Math.cos(i + t * .51)) + ')')
        g.addColorStop(1, 'rgba(20,99,184,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(start, 0)
        ctx.lineTo(end - spread, floor)
        ctx.lineTo(end + spread, floor)
        ctx.lineTo(start + spread, 0)
        ctx.fill()
      }
      ctx.restore()
      ctx.drawImage(texture, x - beam * .68 + Math.sin(t * .32) * 12, 0, beam * 1.36, h * .135)
      halo(x, 0, beam * .52, h * .12, '#80f4ff99')
      halo(x + dx, y, r * 1.52, r * 1.4, '#146d9e80')
      halo(x + dx, y * .45, r * .88, y * 1.5, '#16729745')
      const warm = root.dataset.response === 'ask'
      const ice = warm ? '#ffbd70' : '#76efff'
      ring(x, y, r, 1, ice + '50')
      ring(x, y, r * 1.035, 1, ice + '26')
      ring(x, y, r * 1.22, 1, '#65dbff18')
      for (let i = 0; i < 120; i++) {
        const angle = tau * i / 120
        const major = !(i % 10)
        ring(x, y, r * 1.09, 1, ice + (major ? 'bb' : '50'), major ? 8 : 2, angle, 1 / r)
      }
      for (let i = 0; i < 4; i++) {
        const angle = .3 + i * tau / 4 + .14 * Math.sin(t * .42)
        ring(x, y, r, 1, ice + 'cc', 1.6, angle, .32)
        halo(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 14, 14, ice + '90')
      }
      halo(x, floor, r * 2.8, r * .26, '#0a7cee66')
      halo(x, floor, r * 1.3, r * .13, ice + '68')
      for (let i = 1; i <= 6; i++) {
        const size = r * (.32 + i * .19 + .03 * Math.sin(i + t))
        ring(x, floor, size, .095, ice + '41')
        ring(x, floor, size, .095, ice + '95', 1.2, i + t * .12, .8)
      }
      for (let i = 0; i < Math.min(225, w / 6); i++) {
        const px = ((i * .618034) % 1) * w + Math.sin(t * .3 + i) * 9 + dx * (i % 3)
        const py = h * (1 - (i * .3767 + t * (.004 + i % 6 * .002)) % 1)
        const size = .45 + (i % 7) * .17
        ctx.globalAlpha = (.48 + .31 * Math.sin(t + i)) * Math.min(1, (h - py) / (h * .4))
        if (!(i % 6)) halo(px, py, size * 6, size * 6, '#59defdaa')
        ctx.beginPath()
        ctx.arc(px, py, size, 0, tau)
        ctx.fillStyle = '#bcffff'
        ctx.fill()
      }
      for (const p of pulses) {
        if (p.at > t) continue
        if (p.echo) {
          const age = (t - p.at) / .65
          ctx.globalAlpha = Math.max(0, 1 - age)
          ring(x, y, r * (.5 + age), 1, ice, 2)
          continue
        }
        const f = Math.min(1, (t - p.at) / .65), k = (1 - f) ** 2
        ctx.globalAlpha = 1 - f ** 3
        ring(p.x, p.y, 8 + f * 90, .8, '#b1ffff90')
        ring(x + (p.x - x) * k, y + (p.y - y) * k, 5 + r * f ** 2, 1, ice, 2)
        if (f > .55) halo(x, y, r, r, ice + '80')
      }
      pulses = pulses.filter(p => t - p.at < .65)
      ctx.restore()
    }
    function resize() {
      const rect = root.getBoundingClientRect(), box = target.getBoundingClientRect()
      w = rect.width
      h = rect.height
      x = w / 2
      y = newborn ? box.top - rect.top + box.height * .48 : h * .425
      radius = Math.max(1, Math.min(w * (newborn ? .38 : .476), newborn ? box.height * .382 : h * .292))
      floor = newborn ? y + radius * 1.09 : Math.min(h * .753, h * .445 + w * .535)
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }
    function loop(now) {
      if (now - last >= 30) {
        time += Math.min(60, now - last) / 1000
        last = now
        drift += (aim - drift) * .08
        draw()
      }
      frame = requestAnimationFrame(loop)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (active && !document.hidden && (!abyss?.dataset.layer || abyss.dataset.layer === 'room'))
        frame = requestAnimationFrame(loop)
      else draw()
    }
    function move(e) { aim = e.clientX / window.innerWidth * 2 - 1 }
    function pulse(e) {
      if (!active || e.target.closest('button:not(.nb-tap),aside,.fh-dive-help,.fh-pelagic,header,footer')) return
      const rect = root.getBoundingClientRect()
      pulses = pulses.slice(-7)
      pulses.push({ at: time, x: e.detail ? e.clientX - rect.left : x, y: e.detail ? e.clientY - rect.top : floor })
    }
    const observer = new ResizeObserver(resize)
    observer.observe(root)
    if (newborn) observer.observe(target)
    const changes = new MutationObserver(records => {
      if (active && root.dataset.response === 'echo' && records.some(m => m.attributeName === 'data-response')) {
        pulses.push({ at: time, echo: true }, { at: time + .28, echo: true })
      }
      sync()
    })
    if (abyss) changes.observe(abyss, { attributes: true, attributeFilter: ['data-layer'] })
    changes.observe(root, { attributes: true, attributeFilter: ['data-response'] })
    root.addEventListener('click', pulse)
    root.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', sync)
    resize()
    sync()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      changes.disconnect()
      document.removeEventListener('visibilitychange', sync)
      root.removeEventListener('click', pulse)
      root.removeEventListener('pointermove', move)
    }
  }, [active, newborn])
  return h('canvas', { className: 'tw-water', ref, 'aria-hidden': true })
}

function NewbornRoom({ t, isZh, session, update, onExit, demo, reduced, hidden }) {
  const s = session.state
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
    const due = Math.min(
      s.pending ? s.lastTap + NEWBORN_GAP : Infinity,
      s.attention === 'signal' ? s.lastTap + 3000 : Infinity,
      s.energy < 80 ? s.energyAt + 10000 : Infinity,
      s.calm > 50 ? s.calmAt + 30000 : Infinity)
    if (!Number.isFinite(due)) return
    const id = window.setTimeout(() => send('tick'), Math.min(30000, Math.max(0, due - Date.now())))
    return () => window.clearTimeout(id)
  }, [s, send])
  useEffect(() => { if (!sample) tap.current?.focus({ preventScroll: true }) }, [sample])
  const button = (key, onClick, attrs) => h('button', { type: 'button', onClick, ...attrs }, t('nb.' + key))
  if (sample) return h(React.Fragment, null,
    h('div', { className: 'nb-sample' }, t('connect.start.sampleTag'), button('back', () => setSample(false))),
    h('div', { className: 'fh-viewport' }, h('div', { className: 'fh-v20 v20 life' },
      h(RoomStage, { t, isZh, result: { phase: 'ready', state: EXAMPLE_STATE }, lifetime: resolveLifetime(EXAMPLE_STATE), callProviders: [],
        prefersReduced: reduced, motionOn, motionActive: !reduced && motionOn && hidden !== 'hidden',
        onToggleMotion: () => setMotion(v => !v), onOpenConnect: () => setSample(false) }))))
  const state = projectNewborn(s, session.now, t)
  const trail = s.learned && !s.pending
    ? t('nb.taps') + ' ' + s.count + '  →  ' + (s.count === 2 ? '#01' : '×') + '  →  ' + state.organs[5].metrics[0].label
    : ''
  const asking = s.response === 'ask'
  const respond = type => { send(type); tap.current?.focus() }
  return h('section', { className: 'nb-room tidal', 'data-still': reduced || !motionOn || hidden === 'hidden', 'data-response': s.response, 'data-action': s.action },
    h(TidalWindow, { newborn: true, active: !reduced && motionOn && hidden !== 'hidden' }),
    h('div', { className: 'nb-main' },
      h('header', null,
        h('strong', null, h(BrandMark, { size: 26 }), 'Fisharium', h('small', null, 'NEWBORN')),
        demo ? button('sample', () => setSample(true)) : button('exit', () => onExit(false))),
      h('div', { className: 'nb-sea', 'aria-hidden': true, onClick: () => respond('tap') },
        h('img', { alt: '', src: MEDIA.newborn, draggable: false })),
      h('div', { className: 'nb-dialog' },
        h('h1', { 'aria-live': 'polite' }, t('nb.' + s.response, { n: s.pending || s.count })),
        h('p', null, t(asking ? 'nb.teach' : s.learned ? 'nb.retry' : 'nb.hint')),
        h('div', { className: 'nb-actions' },
          button('tap', () => send('tap'), { className: 'nb-tap', ref: tap,
            onKeyDown: e => { if (e.repeat) e.preventDefault() } }),
          asking ? button('confirm', () => respond('confirm'), { className: 'nb-confirm' }) : null),
        h('div', { className: 'nb-memory' }, s.learned ? h(React.Fragment, null,
          h('span', null, t('nb.record')), button('forget', () => respond('forget'))) : t('nb.empty'))),
      h('footer', null,
        h('span', null, t('nb.local'), session.volatile ? h('b', { role: 'alert' }, ' · ' + t('nb.volatile')) : null),
        h(MotionSwitch, { t, reduced, motionOn, toggle: () => setMotion(v => !v) }),
        button('connect', () => demo ? setInfo(v => !v) : onExit(true), demo ? { 'aria-expanded': info } : {}),
        info ? h('p', { role: 'status' }, t('nb.info')) : null)),
    h(Pelagic, { result: { phase: 'ready', state, newborn: true, trail, surface: t('nb.surface') }, reduced: reduced || !motionOn, blocked: false, newbornT: t }))
}
