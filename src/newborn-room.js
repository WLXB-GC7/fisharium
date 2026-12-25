function MotionSwitch({ t, reduced, motionOn, toggle }) {
  const label = t(reduced ? 'action.motionReduced' : motionOn ? 'action.motionPause' : 'action.motionPlay')
  return h('button', { className: 'tw-motion', type: 'button', disabled: reduced, onClick: toggle,
    title: label, 'aria-label': label }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
    h('path', { fill: 'currentColor', d: motionOn && !reduced ? 'M4 2h3v12H4zM9 2h3v12H9z' : 'M4 2l10 6-10 6z' })))
}

// The plate is painted only at resize. Signals and the probe share a transparent overlay.
function Backplane({ active, signal, learned }) {
  const ref = useRef(null)
  const newborn = signal !== undefined
  React.useLayoutEffect(() => {
    const board = ref.current,
      root = board.closest('.backplane')
    const [plate, overlay] = board.querySelectorAll('canvas')
    const base = plate.getContext('2d'),
      fx = overlay.getContext('2d')
    if (!base || !fx) return
    const abyss = root.querySelector('.fh-pelagic')
    const figure = newborn ? null : root.querySelector('.fh-room-figure')
    const amber = '#ffb448',
      cyan = '#85f5f3'
    let w,
      h,
      x,
      y,
      r,
      mobile,
      rect,
      frame,
      last = 0,
      clock = 0,
      probe
    let tracks = [],
      taps = []
    const line = (ctx, points, color, width = 1) => {
      ctx.beginPath()
      for (const [a, b] of points) ctx.lineTo(a, b)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
    function metal(top, bottom, colors) {
      const g = base.createLinearGradient(0, top, 0, bottom)
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
      return g
    }
    function octagon(size) {
      const a = size * 0.64
      const path = new Path2D()
      for (const [i, j] of [
        [-a, -size],
        [a, -size],
        [size, -a],
        [size, a],
        [a, size],
        [-a, size],
        [-size, a],
        [-size, -a],
      ])
        path.lineTo(x + i, y + j)
      path.closePath()
      return path
    }
    function socket() {
      const unit = r / 250
      const rim = (size, fill, edge) => {
        const path = octagon(size * unit)
        base.fillStyle = fill
        base.fill(path)
        base.strokeStyle = edge
        base.lineWidth = 1
        base.stroke(path)
      }
      const alloy = metal(y - r, y + r, [
        '#bbc3c9',
        '#414950',
        '#21282e',
        '#68727b',
        '#20252b',
        '#12161b',
        '#77818b',
      ])
      const bevel = metal(y - r, y + r, ['#15191d', '#6c7780', '#24292d', '#b8c2c8'])
      rim(249, '#050708', '#56606a')
      rim(245, alloy, '#10161c')
      rim(239, '#20252b', '#080b0e')
      rim(229, bevel, '#747e85')
      rim(224, '#06090b', '#000')
      rim(216, metal(y - r, y + r, ['#10161a', '#1e2a30', '#10161c']), '#596973')
      base.save()
      base.clip(octagon(215 * unit))
      for (let i = -12; i <= 12; i++) {
        const k = (r * i) / 12
        const ink = i % 4 ? '#9fc0cc12' : '#9fc0cc28'
        line(
          base,
          [
            [x + k, y - r],
            [x + k, y + r],
          ],
          ink,
        )
        line(
          base,
          [
            [x - r, y + k],
            [x + r, y + k],
          ],
          ink,
        )
      }
      for (let i = -r; i < r; i += 4)
        line(
          base,
          [
            [x - r, y + i],
            [x + r, y + i],
          ],
          '#0002',
        )
      base.restore()
      base.save()
      base.translate(x, y)
      base.scale(unit, unit)
      for (let side = 0; side < 4; side++) {
        for (let i = -28; i <= 28; i++) {
          const big = i % 5 === 0
          line(
            base,
            [
              [i * 5, -210],
              [i * 5, big ? -199 : -206],
            ],
            big ? '#ccdae0' : '#617681',
            1.3,
          )
          if (Math.abs(i) > 12)
            line(
              base,
              [
                [i * 5, -237],
                [i * 5, -231],
              ],
              '#0a0d0f',
              3,
            )
        }
        line(
          base,
          [
            [-6, -195],
            [0, -190],
            [6, -195],
          ],
          amber,
          2,
        )
        // Machined diagonal clamp, twin recessed fasteners and a keyed insert.
        base.save()
        base.rotate(Math.PI / 4)
        base.fillStyle = metal(-297, -265, ['#dde4e7', '#646f77', '#414b52', '#242c32', '#9ca7ae'])
        base.beginPath()
        for (const [i, j] of [
          [-57, -296],
          [57, -296],
          [66, -287],
          [49, -266],
          [-49, -266],
          [-66, -287],
        ])
          base.lineTo(i, j)
        base.closePath()
        base.fill()
        base.strokeStyle = '#090b0d'
        base.stroke()
        for (const i of [-43, 43]) {
          base.fillStyle = '#12161a'
          base.beginPath()
          base.arc(i, -282, 6, 0, Math.PI * 2)
          base.fill()
          line(
            base,
            [
              [i - 3, -279],
              [i + 3, -285],
            ],
            '#899299',
            2,
          )
        }
        line(
          base,
          [
            [-27, -281],
            [27, -281],
          ],
          '#101316',
          10,
        )
        for (let i = -21; i <= 21; i += 7)
          line(
            base,
            [
              [i - 1, -278],
              [i + 2, -284],
            ],
            side % 2 ? amber : '#dce4e9',
            4,
          )
        base.restore()
        base.rotate(Math.PI / 2)
      }
      base.font = 'bold 13px Consolas,monospace'
      base.textAlign = 'center'
      base.fillStyle = '#e6edf3'
      base.fillText(newborn ? 'N E W B O R N' : 'D S H', 0, -229)
      base.restore()
    }
    function trace(i) {
      const n = i - 3,
        live = !newborn || i === 1
      const start = mobile ? 30 : Math.max(68, w * 0.085)
      const end = (mobile ? y : x) - r + 2
      // Leave room for a full diagonal and a straight run at each terminal.
      const pitch = r * 0.17
      const step = Math.min(
        mobile ? w * 0.122 : h * 0.128,
        mobile ? 52 : 80,
        pitch + Math.max(0, end - start - 22) / 3,
      )
      const port = n * step,
        pin = n * pitch
      const bend = Math.abs(port - pin)
      const elbow = start + 14 + Math.max(0, end - start - 22 - 3 * Math.abs(step - pitch)) * 0.45
      const point = (a, b) => (mobile ? [x + b, a] : [a, y + b])
      const route = [point(start, port), point(elbow, port), point(elbow + bend, pin), point(end, pin)]
      if (!mobile)
        line(
          base,
          [
            [0, y + port],
            [start - 53, y + port],
          ],
          '#73818c',
          1,
        )
      line(base, route, '#050709', 9)
      line(base, route, live ? '#84929b' : '#79838a', 5)
      line(base, route, '#171c22', 3)
      line(base, route, live ? cyan : '#a2abb2', 1)
      const [px, py] = point(start, port)
      base.save()
      base.translate(px, py)
      base.fillStyle = live ? cyan : '#abb6bc'
      base.font = 'bold ' + (mobile ? 12 : 16) + 'px Consolas,monospace'
      base.textAlign = 'center'
      base.fillText('0' + (i + 1), mobile ? 0 : -32, mobile ? -14 : 5)
      if (mobile) base.rotate(Math.PI / 2)
      base.fillStyle = '#090c0f'
      base.fillRect(-13, -9, 29, 18)
      for (let j = -1; j <= 1; j++)
        line(
          base,
          [
            [j * 6, -6],
            [j * 6, 6],
          ],
          live ? cyan : '#606970',
          3,
        )
      base.restore()
      const lengths = [0]
      route
        .slice(1)
        .forEach(([a, b], j) => lengths.push(lengths[j] + Math.hypot(a - route[j][0], b - route[j][1])))
      return (f) => {
        const dist = f * lengths.at(-1)
        const j = Math.max(
          1,
          lengths.findIndex((v) => v >= dist),
        )
        const k = (dist - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1)
        return route[j].map((v, m) => v * k + route[j - 1][m] * (1 - k))
      }
    }
    function resize() {
      rect = board.getBoundingClientRect()
      w = rect.width
      h = rect.height
      if (!w || !h) return
      mobile = w <= 760
      x = w / 2
      y = h / 2 + (mobile ? 18 : 0)
      r = Math.max(1, Math.min(w * (mobile ? 0.434 : 0.267), h * 0.45 - (mobile ? 57 : 0)))
      // Fit the transparent padding of the existing idle clip to this exact aperture.
      if (figure) {
        figure.style.top = board.offsetTop + y - r * 1.325 + 'px'
        figure.style.height = r * 2.55 + 'px'
      }
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      for (const canvas of [plate, overlay]) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
        canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      for (let i = -8; i <= 8; i++)
        for (let j = -3; j <= 3; j++) {
          const a = x + (w * i) / 16,
            b = h / 2 + (j * h) / 7
          if (mobile ? b < 54 || b > h - 42 : a < w * 0.11 || a > w * 0.8 || !j) continue
          line(
            base,
            [
              [a - 4, b],
              [a + 4, b],
            ],
            '#75808a',
          )
          line(
            base,
            [
              [a, b - 4],
              [a, b + 4],
            ],
            '#75808a',
          )
        }
      if (!mobile) {
        for (const b of [12, h - 12])
          for (let i = -90; i <= 90; i++) {
            const a = x + i * 10
            line(
              base,
              [
                [a, b],
                [a, b + (b === 12 ? 1 : -1) * (i % 5 ? 3 : 9)],
              ],
              '#78828b88',
            )
          }
        line(
          base,
          [
            [x + r, y],
            [w * 0.8, y],
            [w * 0.83, y - w * 0.03],
            [w * 0.96, y - w * 0.03],
          ],
          '#8e9ba6',
        )
        line(
          base,
          [
            [w * 0.83, y - w * 0.03],
            [w * 0.86, y - w * 0.03],
          ],
          amber,
          3,
        )
      }
      tracks = Array.from({ length: 7 }, (_, i) => trace(i))
      socket()
      draw()
    }
    function packet(i, f, color) {
      if (f < 0 || f > 1) return
      for (let j = 0; j < 8; j++) {
        fx.globalAlpha = 1 - j / 8
        line(fx, [tracks[i](Math.max(0, f - j * 0.024)), tracks[i](Math.max(0, f - (j + 1) * 0.024))], color, 4)
      }
      fx.globalAlpha = 1
      const [a, b] = tracks[i](f)
      fx.fillStyle = color
      fx.fillRect(a - 3, b - 3, 6, 6)
    }
    function draw() {
      if (!r) return
      fx.clearRect(0, 0, w, h)
      const phase = clock / 1800
      const lane = newborn ? 1 : Math.floor(phase) % 7
      packet(lane, active ? phase % 1 : 0.56, !newborn && lane === 4 ? amber : cyan)
      taps = taps.filter((t) => clock - t < 280)
      for (const t of taps) {
        const f = (clock - t) / 280
        packet(1, Math.min(1, f * 1.35), amber)
        if (f > 0.74) {
          const [a, b] = tracks[1](1)
          const k = (f - 0.74) / 0.26
          line(
            fx,
            [
              [a, b],
              [a + (x - a) * k * 0.55, b + (y - b) * k * 0.55],
            ],
            amber,
            2,
          )
        }
      }
      fx.save()
      fx.clip(octagon(r * 0.85))
      const b = y + r * (((clock / 8500 + 0.13) % 1) - 0.5) * 1.7
      line(
        fx,
        [
          [x - r, b],
          [x + r, b],
        ],
        '#a9faff55',
      )
      line(
        fx,
        [
          [x - r, b - 4],
          [x + r, b - 4],
        ],
        '#a9faff0a',
        7,
      )
      if (probe && active) {
        const [u, v] = probe
        line(
          fx,
          [
            [u - 11, v],
            [u + 11, v],
          ],
          amber,
        )
        line(
          fx,
          [
            [u, v - 11],
            [u, v + 11],
          ],
          amber,
        )
      }
      fx.restore()
    }
    function loop(now) {
      if (now - last >= 30) {
        clock += Math.min(65, now - last)
        last = now
        draw()
      }
      frame = requestAnimationFrame(loop)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (active && !document.hidden && (!abyss?.dataset.layer || abyss.dataset.layer === 'room'))
        frame = requestAnimationFrame(loop)
    }
    function pulse(e) {
      if (active && newborn && e.target.closest('.nb-tap,.nb-socket')) taps = [...taps.slice(-7), clock]
    }
    function move(e) {
      if (rect) probe = [e.clientX - rect.left, e.clientY - rect.top]
    }
    function leave() {
      probe = null
    }
    const observer = new ResizeObserver(resize)
    observer.observe(board)
    const changes = new MutationObserver(sync)
    if (abyss) changes.observe(abyss, { attributes: true, attributeFilter: ['data-layer'] })
    root.addEventListener('click', pulse)
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      if (figure) {
        figure.style.removeProperty('height')
        figure.style.removeProperty('top')
      }
      observer.disconnect()
      changes.disconnect()
      root.removeEventListener('click', pulse)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [active, newborn])
  return h(
    'div',
    { className: 'bp-board', ref, 'aria-hidden': true },
    h('canvas'),
    h('canvas', { className: 'bp-scan' }),
    h(
      'div',
      { className: 'bp-meter' },
      h('span', null, newborn ? 'INPUT SIGNAL' : 'BUS CHANNELS'),
      h(
        'strong',
        null,
        String(newborn ? signal : 7).padStart(2, '0'),
        h('small', null, newborn ? ' / 02' : ' / 07'),
      ),
      h(
        'div',
        null,
        Array.from({ length: newborn ? 2 : 7 }, (_, i) => h('i', { key: i, 'data-lit': !newborn || signal > i })),
      ),
      h('b', { key: learned ? 'stamp' : 'mode' }, newborn ? (learned ? 'MEM   #01' : 'CALIBRATION') : 'CONNECTED'),
    ),
  )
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
  return h('section', { className: 'nb-room backplane', 'data-still': reduced || !motionOn || hidden === 'hidden', 'data-response': s.response, 'data-action': s.action },
    h('div', { className: 'nb-main' },
      h('header', null,
        h('strong', null, h(BrandMark, { size: 26 }), 'dsh-fisharium', h('small', null, 'SEVEN-BUS BACKPLANE')),
        demo ? button('sample', () => setSample(true)) : button('exit', () => onExit(false))),
      h('div', { className: 'nb-socket', 'aria-hidden': true, onClick: () => respond('tap') },
        h(Backplane, { signal: s.pending || s.count, learned: s.learned, active: !reduced && motionOn && hidden !== 'hidden' }),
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
