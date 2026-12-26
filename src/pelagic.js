// Optional, local-only navigation. No device controls are exposed to this reducer.
function makeNavigator(send) {
  let pose = '',
    since = 0,
    last = -Infinity,
    cool = 0,
    x = 0,
    y = 0,
    sx = 0,
    sy = 0,
    hx = 0,
    hy = 0,
    still = 0,
    done = false
  return (hand, time) => {
    if (!hand || !Number.isFinite(hand.x) || !Number.isFinite(hand.y) || time - last > 235) {
      pose = ''
      done = false
      send('lost')
    }
    if (!hand || !Number.isFinite(hand.x) || !Number.isFinite(hand.y)) return
    last = time
    const p = hand.pose
    if (p !== pose) {
      pose = p
      since = time
      sx = hand.x
      sy = hand.y
      hx = hand.x
      hy = hand.y
      still = time
      done = false
    }
    if (time < cool || done) return
    const age = time - since
    function fire(action) {
      send(action)
      cool = time + 590
      done = true
    }
    if (p === 'point') {
      if (age === 0) {
        x = sx
        y = sy
      }
      x += (hand.x - x) * 0.42
      y += (hand.y - y) * 0.42
      send('aim', x, y)
      return
    }
    if (p === 'fist' && age >= 360) fire('back')
    if (p === 'palm') {
      // A swipe is a displacement from where this palm pose began. It stays
      // available even after a pause; holding a still palm charges DIVE, but
      // any real hand movement restarts that stillness timer so a slow start
      // never steals the swipe window.
      if (Math.hypot(hand.x - hx, hand.y - hy) > 0.045) {
        hx = hand.x
        hy = hand.y
        still = time
      }
      const dx = hand.x - sx,
        dy = hand.y - sy
      if (Math.abs(dx) > 0.15 && Math.abs(dy) < 0.19) fire(dx > 0 ? 'next' : 'prev')
      else if (time - still >= 900) fire('dive')
      else send('charge', (time - still) / 900)
    }
  }
}

function hasReadings(linked, organs) {
  return linked.some((link) => organs.some((o) => o.id === link.id && o.status !== 'locked'))
}

function navigationTag(tag, connected) {
  return connected ? tag : '未接入 · ' + tag.slice(0, 22)
}

function Pelagic({ result, blocked, reduced, newbornT, tidal, isZh, t }) {
  const ref = useRef(null),
    engine = useRef(null),
    state = useRef(result),
    btn = useRef(null)
  state.current = result
  const [guide, show] = useState(false)
  const groups = useRef(null)
  const dynamic = result.state?.anatomy?.mode === 'dynamic'
  useEffect(() => {
    const ctl = mountPelagic(ref.current, state, btn, reduced, groups)
    engine.current = ctl
    return () => ctl.dispose()
  }, [])
  useEffect(() => engine.current.setReduced(reduced), [reduced])
  useEffect(() => {
    if (blocked) {
      show(false)
      engine.current.close()
    }
  }, [blocked])
  useEffect(() => {
    function key(e) {
      if (
        blocked || engine.current?.inLens() || groups.current?.open ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest?.('input,textarea,select,[contenteditable=true]')
      )
        return
      if (guide) {
        if (e.key === 'Escape') {
          e.preventDefault()
          show(false)
        }
        return
      }
      if (ref.current.closest('.fh-root').querySelector('[aria-modal=true]')) return
      if (!ref.current.getClientRects().length && !ref.current.parentElement.getClientRects().length) return
      const entry = ref.current.parentElement.querySelector('.bl-entry')
      if (entry && ref.current.dataset.layer === 'overview') {
        if (e.key.toLowerCase() === 'b') {
          e.preventDefault()
          entry.click()
          return
        }
        const bodyEntry = e.target.matches?.('.ba-entry')
        if (e.target === entry || bodyEntry) {
          if (['Enter', ' '].includes(e.key)) return
          if (e.key === 'Tab' && (bodyEntry ? e.shiftKey : !e.shiftKey && entry.nextElementSibling?.matches('.ba-entry'))) return
          ref.current.focus()
        }
        else if (e.key === 'Tab' && e.shiftKey) {
          e.preventDefault()
          entry.focus()
          return
        }
      }
      if (e.target !== entry && !e.target.matches?.('.ba-entry') && e.target.closest?.('button,summary') && e.key !== 'Escape') return
      engine.current.key(e)
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [blocked, guide])
  return h(
    React.Fragment,
    null,
    h(
      'div',
      { className: 'fh-dive-tools' },
      h(
        'button',
        {
          ref: btn,
          disabled: blocked,
          title: blocked ? '请先收起通话并结束活动通话' : 'Enter',
          onClick: () => {
            show(false)
            engine.current.open()
          },
        },
        newbornT ? newbornT('nb.dive') : tidal ? '潜入内层   DIVE' : '↓ 下潜  DIVE',
      ),
      newbornT ? null : h('button', { disabled: blocked, onClick: () => show(!guide), 'aria-expanded': guide }, '操作指南'),
    ),
    guide
      ? h(
          'div',
          { className: 'fh-dive-help', role: 'dialog', 'aria-label': '操作指南' },
          h('button', { onClick: () => show(false) }, '关闭 ×'),
          h('small', null, 'PELAGIC     /     KEYBOARD & MOUSE'),
          h('h2', null, '操作指南'),
          ...[
            '1—7｜选择对应系统 / 子系统',
            '← →｜切换系统 / 子系统',
            'Tab｜在画面中移动焦点',
            'Enter / 空格｜确认',
            'Esc｜返回上一层',
            'M｜减弱动态',
          ].map((s) => h('p', { key: s }, s)),
          h('p', null, '鼠标也可以直接点击画面中的目标。'),
          h('p', null, '画面是只读展示；键鼠操作不会开摄像头、麦克风或通话。通话打开时，下潜与导航会自动收起。'),
          h('p', null, '本版不启用手势识别，全部操作都由键盘和鼠标完成。'),
        )
      : null,
    h('canvas', {
      ref,
      tabIndex: -1,
      className: 'fh-pelagic',
      'aria-label': '浮沉：数字选择，左右切换，Tab 移动焦点，Enter 确认，Esc 返回，M 减弱动态',
    }),
    tidal ? h('button', { className: 'tw-surface', onClick: () => engine.current.close() }, '返回背板') : null,
    newbornT ? h('div', { className: 'nb-surface' },
      h('button', { onClick: () => engine.current.close() }, newbornT('nb.surface')),
      h('ol', null, result.state.organs.map((o, i) => h('li', { key: o.id },
        SYSTEMS[i].name, h('b', null, newbornReading(o)))))) : null,
    dynamic && h('dialog', { ref: groups, className: 'bl-groups', 'aria-label': t('dyn.kicker'),
      onCancel: e => { e.preventDefault(); engine.current.close() } },
      h('button', { type: 'button', onClick: () => engine.current.close() }, isZh ? '← 返回 Room' : '← Room'),
      h(DynamicAnatomyView, { t, isZh, state: result.state, result, readOnly: true })),
    !blocked && h(BrainGate, { result, isZh, engine, reduced }),
  )
}

function newbornReading(organ) {
  const m = organ.metrics[0]
  return ['attention_workspace', 'drives_motivation'].includes(organ.id)
    ? m.label : m.label + '  ' + readingText(m)
}

function linkedMetrics(links, organs) {
  return links.flatMap(link => organs.find(o => o.id === link.id)?.metrics || [])
}
function readingText(v) {
  if (!Number.isFinite(v.value)) return '—'
  return String(v.value) + (v.unit ? (/^\d/.test(v.unit) ? ' ' : '') + v.unit : '')
}

function mountPelagic(canvas, state, btn, reduced, groups) {
  let readingPage = 0
  let data = SYSTEMS.map((s) => ({
    ...s,
    en: s.tag,
    items: SUBS_BY_SYS[s.id].map((z) => ({ ...z, en: z.tag })),
  }))
  let raf,
    src = '',
    stamp = '',
    organs = [],
    health = '',
    target = -1,
    hand = false,
    selected = -1,
    dwell = -1,
    dwellAt = 0
  function sync() {
    const st = projectV2LegacySkin(state.current).state || {}
    organs = (st.organs || []).filter(o => reportedMetrics(o).length)
    src = ['demo', 'fixture', 'replay'].includes(st.source?.kind)
      ? st.source.kind.toUpperCase()
      : st.source?.label || '未接入'
    stamp = st.generated_at?.slice?.(11, 19) || '—'
    for (const [index, d] of data.entries()) {
      d.connected = hasReadings(ORGANS_BY_SYS[d.id], organs)
      d.reading = state.current.newborn ? newbornReading(organs[index]) : ''
    }
    health =
      page === 3
        ? data[sys].connected
          ? '有读数'
          : '未映射'
        : organs.length
          ? '已映射'
          : st.anatomy?.mode === 'dynamic'
            ? '动态源'
            : '未接入'
  }
  const c = canvas.getContext('2d'),
    { sin, cos, PI, abs, pow } = Math,
    T = PI * 2,
    W = 1920,
    H = 1032,
    O = '#ff5a36',
    B = '#f1eee5',
    G = '#a8b0b4',
    K = '#131517',
    mono = 'Consolas,monospace',
    sans = 'Arial,Microsoft YaHei,sans-serif'
  let page = 0,
    sys = 4,
    sub = 1,
    start = 0,
    hold = null,
    reduce = reduced, manualReduce = false,
    areas = [],
    px = -1,
    py = -1,
    last = -1e4,
    focus = -1,
    manual = false,
    dirty = true,
    now = () => performance.now()
  function resize() {
    let innerWidth = canvas.clientWidth,
      innerHeight = canvas.clientHeight
    if (!innerWidth) return
    canvas.width = innerWidth
    canvas.height = innerHeight
    c.setTransform(innerWidth / W, 0, 0, innerHeight / H, 0, 0)
    dirty = true
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const lim = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => ((x = lim(x)), x * x * (3 - 2 * x)),
    mix = (a, b, t) => a + (b - a) * t
  function txt(s, x, y, n = 15, col = B, align = 'left', weight = 400, font = mono, sp = 0) {
    c.fillStyle = col
    c.textAlign = align
    c.textBaseline = 'middle'
    c.font = weight + ' ' + n + 'px ' + font
    c.letterSpacing = sp + 'px'
    c.fillText(s, x, y)
  }
  function box(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function path(fn, N, col, l = 1) {
    c.beginPath()
    for (let i = 0; i <= N; i++) {
      let p = fn(i / N)
      c.lineTo(p[0], p[1])
    }
    c.strokeStyle = col
    c.lineWidth = l
    c.stroke()
  }
  function line(x, y, X, Y, col = '#ffffff44', l = 1) {
    c.strokeStyle = col
    c.lineWidth = l
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.stroke()
  }
  function arc(x, y, r, col, l = 1, a = 0, b = T) {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.lineWidth = l
    c.strokeStyle = col
    c.stroke()
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    box(x - r, y - r, r * 2, r * 2, g)
  }
  function spot(x, y, w, h, f) {
    areas.push({ x, y, w, h, f })
    return focus === areas.length - 1 || (abs(px - x) < w / 2 && abs(py - y) < h / 2)
  }
  function go(p, i) {
    readingPage = 0
    if (p === 3) sys = i
    if (p === 4) sub = i
    if (!page) epoch = now()
    page = p
    target = -1
    dwell = -1
    dwellAt = 0
    selected = -1
    px = py = -1
    start = now()
    canvas.dataset.layer = ['room', 'entry', 'overview', data[sys].id, data[sys].items[sub]?.id][p]
    canvas.style.display = p ? 'block' : 'none'
    if (groups.current && p) {
      canvas.dataset.layer = 'overview'
      groups.current.showModal()
      return
    }
    groups.current?.close()
    if (p) {
      if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) resize()
      canvas.focus()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(raf)
      btn.current?.focus()
    }
    focus = -1
    hold = null
    dirty = true
  }
  function back() {
    go([1, 2, 0, 2, 3][page], sys)
  }
  function stage(t) {
    return reduce ? (t >= 0.25 ? 3.4 : 3.39) : t
  }

  // ABYSS — spectral sky, photon shell and the two images of a lensed dust disk.
  const ice = '#8aefff',
    gold = '#ff9151',
    ink = '#01040b',
    white = '#effbff'
  const colors = ['#ff6235', '#4ddfff', '#ff4576', '#73e4ff', '#ff944a', '#ff7348', '#53ffda']
  let sky = null,
    lens = null,
    mx = 0,
    my = 0,
    epoch = 0,
    focusId = -1
  function random(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  function layer(w, h) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el
  }
  function buildSky() {
    const bg = layer(2048, 1152),
      b = bg.getContext('2d'),
      rand = random(682)
    const fog = layer(768, 432),
      f = fog.getContext('2d'),
      im = f.createImageData(768, 432)
    let field = Float32Array.from({ length: 65536 }, rand)
    function noise(x, y) {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = ease(x - i),
        v = ease(y - j),
        p = (i + j * 256) & 65535
      return mix(
        mix(field[p], field[(p + 1) & 65535], u),
        mix(field[(p + 256) & 65535], field[(p + 257) & 65535], u),
        v,
      )
    }
    for (let y = 0, i = 0; y < 432; y++)
      for (let x = 0; x < 768; x++, i += 4) {
        let X = x / 768 - 0.5,
          Y = y / 432 - 0.5,
          F = 0
        for (let k = 1; k <= 64; k *= 2) F += noise(31 + X * 6 * k, 43 + Y * 5 * k + X * k * 2) / Math.sqrt(k)
        let q = Math.exp(-Math.abs(Y + X * 0.6 + 0.18 * sin(6 * X) + 0.13 * (F - 1.5)) * 5) * F * F
        im.data[i] = 2 + q * 2
        im.data[i + 1] = 5 + q * 7
        im.data[i + 2] = 13 + q * 13
        im.data[i + 3] = 255
      }
    f.putImageData(im, 0, 0)
    b.drawImage(fog, 0, 0, 2048, 1152)
    for (let i = 0; i < 8700; i++) {
      let x = rand() * 2048,
        y = rand() * 1152,
        r = 0.38 + rand() ** 9 * 1.5
      b.fillStyle = 'rgba(185,224,255,' + rand() ** 2 * 0.77 + ')'
      b.fillRect(x, y, r, r)
      if (i % 183 === 0) {
        b.fillStyle = '#a8deff88'
        b.fillRect(x - 4, y, 9, 0.7)
        b.fillRect(x, y - 4, 0.7, 9)
      }
    }
    return bg
  }
  function buildLens() {
    const el = layer(2200, 1250),
      b = el.getContext('2d'),
      rand = random(61)
    b.translate(1100, 625)
    function halo(x, y, r, col) {
      let g = b.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      b.fillStyle = g
      b.fillRect(x - r, y - r, r * 2, r * 2)
    }
    halo(0, 0, 550, '#035faba3')
    b.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 3500; i++) {
      let a = rand() * T,
        r = 261 + rand() ** 2 * 290,
        tail = rand() ** 5 * 145
      b.beginPath()
      b.moveTo(r * cos(a), r * sin(a))
      b.lineTo((r + tail) * cos(a + 0.06), (r + tail) * sin(a + 0.06))
      b.strokeStyle = i % 4 ? '#349dff11' : '#ccefff15'
      b.lineWidth = rand() * 1.2
      b.stroke()
    }
    // Back image bends into a crown. The foreground disk cuts across the umbra.
    function disk(front) {
      for (let i = 0; i < 1750; i++) {
        let f = rand(),
          r = 285 + f * f * 870,
          offset = (rand() - 0.5) * (12 + f * 80),
          h = (front ? 0.215 : 0.25) * r,
          phase = rand() * 6
        let a0 = rand() * PI,
          a1 = Math.min(PI, a0 + 0.035 + rand() ** 4 * 2.5)
        b.beginPath()
        for (let j = 0; j <= 40; j++) {
          let a = a0 + ((a1 - a0) * j) / 40,
            x = r * cos(a)
          let y = h * sin(a) + offset + sin(12 * a + phase) * (1 + f * 3)
          if (!front) y = -Math.sqrt(y * y + Math.max(0, 1 - (x * x) / (r * r)) * (64000 + f * 25000))
          b.lineTo(x, y)
        }
        b.globalAlpha = (0.055 + 0.35 * rand() ** 4) * (1 - f * 0.8)
        b.lineWidth = rand() ** 4 * 4 + 0.4
        b.strokeStyle = f < 0.23 ? '#d2f8ff' : f < 0.48 ? '#209cff' : f < 0.68 ? '#3055cd' : '#ff7039'
        b.stroke()
      }
    }
    disk(false)
    b.globalAlpha = 1
    b.globalCompositeOperation = 'source-over'
    b.fillStyle = '#000107'
    b.beginPath()
    b.arc(0, 0, 256, 0, T)
    b.fill()
    b.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 750; i++) {
      let r = 257 + rand() ** 3 * 145,
        a = rand() * T
      b.strokeStyle = i % 5 ? '#43baff19' : '#d3fbff27'
      b.lineWidth = rand() * 1.6 + 0.15
      b.beginPath()
      b.arc(0, 0, r, a, a + rand() * 0.7)
      b.stroke()
    }
    for (let j = 0; j < 3; j++) {
      b.shadowBlur = 32
      b.shadowColor = '#03bfff'
      b.strokeStyle = '#b5f6ff'
      b.lineWidth = 2
      b.beginPath()
      b.arc(0, 0, 256 + j, 0, T)
      b.stroke()
    }
    b.shadowBlur = 0
    disk(true)
    b.globalAlpha = 1
    for (let i = 0; i < 460; i++) {
      let r = 288 + rand() ** 2 * 128
      b.beginPath()
      b.ellipse(0, 0, r, 66 + (r - 288) * 0.18 + rand() * 10, 0, 0, PI)
      b.strokeStyle = i % 3 ? '#118aff09' : '#ff783609'
      b.stroke()
    }
    b.globalAlpha = 1
    for (let j = 0; j < 34000; j++) {
      let a = rand() * PI,
        r = 282 + rand() ** 1.6 * 830,
        x = r * cos(a),
        y = 0.22 * r * sin(a) + (rand() - 0.5) * rand() * (50 + r * 0.23)
      if (j % 3 === 0) y = -Math.sqrt(y * y + Math.max(0, 1 - (x * x) / (r * r)) * 72000)
      let size = rand() ** 6 * 2.2 + 0.35
      b.fillStyle = j % 6 ? '#7fcfff71' : '#ff994dc0'
      b.fillRect(x, y, size, size)
    }
    halo(-316, 10, 211, '#ff400096')
    halo(291, 18, 160, '#25a8ff99')
    return el
  }
  function flare(x, y, r, col) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    glow(x, y, r, col + '50')
    glow(x, y, r * 0.38, col + 'ac')
    glow(x, y, r * 0.11, '#fffffffb')
    c.translate(x, y)
    c.scale(1, 0.016)
    glow(0, 0, r * 2.6, col + 'ca')
    c.restore()
  }
  function horizon(t, z) {
    c.save()
    c.translate(960 + mx * 22, 471 + my * 16)
    c.rotate(-0.177 + 0.025 * sin(t * 0.36))
    c.scale(z, z)
    c.drawImage(lens, -1100, -625)
    c.globalCompositeOperation = 'lighter'
    for (let j = 0; j < 870; j++) {
      let r = 295 + ((j * 71.41) % 730),
        a = (j * 11.097 + (t * 106) / r) % T
      let f = Math.sin(a),
        s = f < 0 ? Math.sqrt((r * 0.23) ** 2 + 72000) : r * 0.216
      let x = r * cos(a),
        y = s * f + sin(j * 83) * 32
      line(x, y, x - 9 * f, y + ((9 * s) / r) * cos(a), j % 4 ? '#b8edff80' : '#ff9b4daa', j % 8 ? 1 : 2)
    }
    flare(-292, 12 * sin(t), 190, gold)
    flare(286, -15, 174, ice)
    for (let k = 0; k < 3; k++) {
      let a = t * 0.21 + k * 2.094
      flare(258 * cos(a), 258 * sin(a), 44, ice)
    }
    c.restore()
  }
  function tunnel(t, d) {
    c.save()
    c.translate(960, 490)
    c.rotate(-0.35 + t * 0.22)
    c.globalCompositeOperation = 'lighter'
    const rand = random(7103)
    for (let i = 0; i < 1650; i++) {
      let a = i * 2.39996,
        z = (rand() + t * (0.59 + (i % 4) * 0.061)) % 1
      let r = (20 + 52 * d) / (1.01 - z),
        l = r * (0.03 + d * (0.18 + z * 0.8))
      let x = cos(a),
        y = sin(a)
      line(r * x, r * y, (r + l) * x, (r + l) * y, i % 9 ? '#5cbdff88' : '#ff974cce', 0.28 + z ** 6 * 3.5)
    }
    for (let i = 0; i < 13; i++) {
      let r = 29 / (1.02 - ((t * 0.72 + i / 13) % 1))
      arc(0, 0, r, '#75d4ff55', 2, i, i + 4.6)
      if (r > 80)
        for (let j = 0; j < 9; j++) {
          const a = i * 0.91 + (j * T) / 9
          arc(0, 0, r + 7, j % 4 === 0 ? '#ff7838ce' : '#83e5ffb8', 2 + r * 0.009, a, a + 0.31)
        }
    }
    flare(0, 0, 60 + 280 * d, ice)
    c.restore()
  }

  function fieldCore(id, t, cx, cy, zoom) {
    const col = colors[id],
      rand = random(372)
    c.save()
    c.translate(cx, cy)
    c.scale(zoom, zoom)
    c.globalCompositeOperation = 'lighter'
    glow(0, 0, 366, col + '36')
    if (id === 3) {
      c.rotate(-0.21 + 0.06 * sin(t * 0.6))
      c.scale(1, 0.88)
      let pupil = 76 + 16 * Math.sin(t * 1.65)
      for (let i = 0; i < 780; i++) {
        let a = (i * T) / 780 + 0.08 * t,
          s = cos(a),
          h = sin(a),
          r = pupil + rand() * 58,
          R = 199 + rand() * 62,
          d = 0.21 + rand() * 0.14
        line(s * r, h * r, cos(a + d) * R, sin(a + d) * R, i % 9 ? '#2abaff67' : '#e4fbffdf', rand() * 1.5)
        if (i % 5 === 0) line(s * 272, h * 272, s * (i % 15 ? 281 : 298), h * (i % 15 ? 281 : 298), ice, 2)
      }
      for (let i = 0; i < 12; i++) {
        let a = (i * T) / 12 + t * 0.22
        arc(0, 0, 247, col, 4, a, a + 0.42)
        arc(0, 0, 254, '#ffffff66', 1, a, a + 0.42)
        arc(0, 0, 221, '#298cff99', 13, -a, -a + 0.25)
      }
      arc(0, 0, pupil, white, 2)
      arc(0, 0, pupil + 5, ice, 4)
      for (let j of [-1, 1]) {
        path((u) => [674 * u - 337, j * 163 * sin(PI * u)], 130, '#b9f8ff66', 1)
        flare(252 * j, 0, 75, ice)
      }
      c.rotate(0.21)
      flare(0, 0, 150, ice)
      arc(0, 0, 16, white, 5)
    } else if (id === 5) {
      c.rotate(-0.36)
      const tip = [0, -282],
        base = [0, 282],
        rim = []
      for (let i = 0; i < 9; i++) {
        let a = (i * T) / 9 + t * 0.58
        rim.push([192 * cos(a), -15 + 75 * sin(a)])
      }
      for (let j of [tip, base]) {
        for (let i = 0; i < 9; i++) {
          let a = rim[i],
            b = rim[(i + 1) % 9],
            gap = 11 + sin(t * 1.7 + i * 0.87) * 10
          c.save()
          c.translate(a[0] * gap * 0.013, gap * Math.sign(j[1]))
          let grad = c.createLinearGradient(0, j[1], a[0], a[1])
          grad.addColorStop(0, '#ff440006')
          grad.addColorStop(1, i % 2 ? '#fc421a63' : '#ff670d23')
          c.fillStyle = grad
          c.beginPath()
          c.moveTo(...j)
          c.lineTo(...a)
          c.lineTo(...b)
          c.closePath()
          c.fill()
          line(...a, ...b, '#fff7be', 2)
          line(...a, ...j, col, 1.5)
          for (let l = 0; l < 48; l++) {
            let v = rand()
            line(...j, mix(a[0], b[0], v), mix(a[1], b[1], v), '#ff703912')
          }
          c.restore()
        }
      }
      for (let j = 0; j < 670; j++) {
        let a = rand() * T + t * 0.37,
          r = 217 + rand() * 63,
          y = (((rand() + t * 0.1) % 1) - 0.5) * 440
        line(cos(a) * r, y, cos(a) * r, y - rand() * 20, '#ff7d4166')
      }
      flare(0, 0, 241, col)
      flare(...tip, 76, white)
      flare(...base, 76, col)
    } else {
      const pts = Array.from({ length: 103 }, (_, i) => {
        let a = i * 2.39996 + t * 0.21,
          b = Math.acos(1 - (2 * (i + 0.5)) / 103),
          r = 225 + 32 * sin(i * 8 + t)
        return [r * cos(a) * sin(b), r * cos(b), r * sin(a) * sin(b)]
      })
      for (let i = 0; i < pts.length; i++) {
        let [x, y, z] = pts[i]
        for (let j = 0; j < i; j++) {
          let [X, Y, Z] = pts[j],
            d = Math.hypot(x - X, y - Y, z - Z)
          if (d > 130) continue
          let f = (t * 0.64 + rand() * 7) % 1
          line(x, y, X, Y, z > 0 ? '#69ffdda1' : '#49a4af55', 1)
          if (z > 0 && d < 100) {
            let a = mix(x, X, f),
              b = mix(y, Y, f)
            glow(a, b, 15, '#78fffead')
            box(a - 2, b - 2, 4, 4, white)
          }
        }
        let k = 0.5 + 0.5 * sin(t * 2 + i)
        glow(x, y, 15 + 29 * k, col + '71')
        arc(x, y, 1 + k * 4, white, 2)
        if (i % 16 === 0) flare(x, y, 79 * k + 5, col)
      }
    }
    c.restore()
  }

  // Seven rotating fields, projected from object space, with a quarter-size bloom pass.
  let mesh, bloom
  function sculpture(id, t, cx, cy, zoom) {
    if ([3, 5, 6].includes(id)) return fieldCore(id, t, cx, cy, zoom)
    mesh ||= layer(980, 920)
    bloom ||= layer(245, 230)
    const b = mesh.getContext('2d'),
      g = bloom.getContext('2d')
    b.setTransform(1, 0, 0, 1, 490, 460)
    b.clearRect(-490, -460, 980, 920)
    b.globalCompositeOperation = 'lighter'
    let col = colors[id],
      turn = t * 0.18,
      ct = cos(turn),
      st = sin(turn),
      ca = cos(0.37 + 0.21 * sin(t * 0.47)),
      sa = sin(0.37 + 0.21 * sin(t * 0.47))
    const count = 112,
      N = 174
    for (let i = 0; i < count; i++) {
      let v = (T * i) / count,
        h = sin(v),
        k = cos(v)
      b.beginPath()
      for (let j = 0; j <= N; j++) {
        let u = (T * j) / N,
          x,
          y,
          z,
          r,
          a,
          w
        if (id === 0) {
          r = 218 + 32 * cos(8 * u + 2 * v + t) + 15 * sin(t * 2) + 30 * sin(3 * v)
          a = u + turn
          x = r * cos(a) * k
          y = r * sin(a) * k
          z = r * h
        } else if (id === 1) {
          a = u + v * 0.32 + turn
          r = 178 + 90 * sin(v + 3 * u) + 32 * sin(t + 9 * u)
          x = r * cos(a)
          y = r * sin(a)
          z = 125 * cos(v + 3 * u) + 55 * sin(u * 5 + t)
        } else if (id === 2) {
          a = u + turn
          r = 166 + 104 * sin(5 * a + t) * cos(2 * v)
          x = r * cos(a)
          y = r * sin(a)
          z = 156 * h + 47 * cos(5 * a + t)
        } else if (id === 4) {
          a = 2 * u + 0.23 * sin(v + 5 * u)
          r = 177 + 84 * cos(3 * u + t * 0.3) + 39 * cos(v + 4 * u)
          x = r * cos(a)
          y = r * sin(a)
          z = 113 * sin(3 * u + t * 0.3) + 48 * sin(v + 4 * u)
        }
        let X = x * ct + z * st,
          Y = y * ca - (z * ct - x * st) * sa,
          Z = y * sa + (z * ct - x * st) * ca,
          P = 960 / (1020 - Z)
        let sx = X * P,
          sy = Y * P
        b.lineTo(sx, sy)
        if (j % 3 === 0) {
          b.fillStyle = (j + i) % 11 ? col : '#e7fbff'
          b.globalAlpha = lim((Z + 290) / 460)
          let size = (j + i) % 15 ? 1.25 : 3
          b.fillRect(sx, sy, size, size)
        }
        if (j === (i * 11 + Math.floor(t * 24)) % N) {
          b.globalAlpha = 1
          b.fillStyle = '#fff4da'
          b.fillRect(sx, sy, 3, 3)
        }
      }
      b.globalAlpha = i % 13 ? 0.23 + 0.11 * sin(v * 4 + t) : 0.83
      b.strokeStyle = i % 13 ? col : '#eafcff'
      b.lineWidth = i % 13 ? 0.87 : 1.6
      b.stroke()
    }
    b.globalAlpha = 1
    g.clearRect(0, 0, 245, 230)
    g.drawImage(mesh, 0, 0, 245, 230)
    c.save()
    c.translate(cx, cy)
    c.scale(zoom, zoom)
    c.rotate(-0.21 + 0.09 * sin(t * 0.4))
    c.globalCompositeOperation = 'lighter'
    glow(0, 0, 475, col + '32')
    c.globalAlpha = 0.48
    c.drawImage(bloom, -490, -460, 980, 920)
    c.globalAlpha = 1
    c.drawImage(mesh, -490, -460)
    for (let i = 0; i < 3; i++) {
      let a = t * 0.18 + i * 2.094
      flare(221 * cos(a), 160 * sin(a), 66, col)
    }
    c.restore()
  }
  function badge(str, x, y, col) {
    let w = 25 + str.length * 10
    box(x, y - 15, w, 30, col + '19')
    box(x, y - 15, 3, 30, col)
    txt(str, x + 12, y, 14, col, 'left', 600, mono, 1.35)
  }
  function loc(i, n) {
    let l = Math.ceil(n / 2),
      left = i < l,
      j = left ? i : i - l,
      m = left ? l : n - l
    let v = m === 1 ? 0.5 : j / (m - 1)
    return [left ? 303 + 44 * cos(v * PI) : 1617 + 44 * cos(v * PI), 249 + v * 490]
  }
  function action(s, x, y, fn, w = 175) {
    let hot = spot(x, y, w, 56, fn)
    if (hot) {
      box(x - w / 2, y - 23, w, 46, '#76d9ff22')
      line(x - w / 2, y + 24, x + w / 2, y + 24, ice)
    }
    txt(s, x, y, 18, hot ? white : ice, 'center', 600, sans, 1)
  }
  function nav(t, z) {
    const over = page < 3,
      items = over ? data : data[sys].items,
      n = items.length
    focusId = -1
    for (let i = 0; i < n; i++) {
      let left = i < Math.ceil(n / 2),
        dir = left ? 1 : -1,
        [x, y] = loc(i, n)
      let hot = spot(x, y, 363, 106, () => go(over ? 3 : 4, i))
      if (hot) focusId = i
      let u = ease((z - i * 0.067) * 3.5)
      if (!u) continue
      c.save()
      c.globalAlpha = u
      x -= dir * (1 - u) * 80
      let col = hot ? gold : ice,
        tx = x - 154,
        anchor = x + dir * 169,
        dx = 960 - dir * (over ? 322 : 305),
        dy = 490 + (y - 490) * 0.81
      line(anchor, y, dx - dir * 64, y, hot ? gold : '#95dfff75')
      line(dx - dir * 64, y, dx, dy, hot ? gold : '#95dfff75')
      arc(dx, dy, hot ? 12 : 6, col, 1.5)
      box(dx - 2, dy - 2, 4, 4, white)
      if (hot) {
        flare(dx, dy, 92, gold)
        line(anchor, y, dx - dir * 64, y, gold, 2)
        let prog = (t * 1.3) % 1
        flare(mix(anchor, dx - dir * 64, prog), y, 43, gold)
        line(tx - 15, y + 43, tx + 300, y + 43, gold, 2)
      }
      let bg = c.createLinearGradient(tx - 16, y, tx + 321, y)
      bg.addColorStop(0, hot ? '#67270ecd' : '#030c19e8')
      bg.addColorStop(1, '#04091511')
      box(tx - 16, y - 41, 340, 84, bg)
      box(tx - 16, y - 29, 3, 58, col)
      txt(over ? '0' + (i + 1) : items[i].id, tx, y - 7, over ? 32 : 23, col, 'left', 600, mono)
      txt(
        items[i].name,
        tx + 62,
        y - 9,
        over ? 25 : items[i].name.length > 10 ? 18 : 21,
        white,
        'left',
        600,
        sans,
      )
      txt(
        over
          ? items[i].reading || navigationTag(items[i].tag, items[i].connected)
          : navigationTag(items[i].tag.slice(0, 30), hasReadings(ORGANS_BY_SUB[items[i].id], organs)),
        tx + 2,
        y + 22,
        items[i].reading ? 22 : 14,
        hot ? '#ffe6bb' : '#adc9de',
        'left',
        500,
        mono,
        1.35,
      )
      c.restore()
    }
  }
  function header(t) {
    txt('F I S H A R I U M', 72, 64, 21, white, 'left', 800, sans, 2)
    line(344, 46, 344, 80, '#7dccee80')
    txt('深 潜   /   ABYSS', 376, 64, 17, ice, 'left', 500, sans, 2)
    badge(src.slice(0, 17), 864, 64, ice)
    if (page >= 3) action(page === 4 ? '←  系统核心' : '←  系统总览', 1510, 64, back)
    if (page > 1) action(state.current.surface || '↑   上浮回灰室', 1750, 64, () => go(0))
    else txt('ESC    跳过入场', 1845, 64, 17, ice, 'right')
    for (let i = 0; i < 2; i++) {
      let x = i ? 1881 : 39
      for (let j = 0; j <= 46; j++)
        box(x, 178 + j * 14, (i ? -1 : 1) * (j % 5 ? 3 : 10), 1, j % 5 ? '#83cffa4d' : ice)
    }
    line(70, 931, 1850, 931, '#95dfff44')
    txt(
      page === 1
        ? 'ESC   /   跳过'
        : page === 4
          ? '←  →    切换子系统'
          : '数字键    /    ' + (page === 2 ? '选择系统' : '选择子系统'),
      74,
      978,
      18,
      white,
    )
    txt(
      'ESC    返回      M    减弱动态 ' + (reduce ? '开' : '关'),
      1846,
      978,
      17,
      '#bad5e7',
      'right',
    )
    txt(
      page === 4
        ? 'SUBSYSTEM    •    ' + data[sys].items[sub].id
        : (page === 2 && state.current.trail) || '07    SYSTEMS      /      37    SUBSYSTEMS',
      960,
      978,
      page === 2 && state.current.trail ? 21 : 15,
      ice,
      'center',
      500,
      mono,
      2,
    )
  }
  function detail(u) {
    const d = data[sys],
      v = d.items[sub],
      linked = ORGANS_BY_SUB[v.id] || [],
      values = linkedMetrics(linked, organs),
      system = linkedMetrics(ORGANS_BY_SYS[d.id], organs),
      present = system.filter(m => Number.isFinite(m.value)).length,
      series = (state.current.state?.history?.series || []).find(
        (s) => s.target_id === v.id && s.points?.length >= 2,
      )
    c.save()
    c.globalAlpha = u
    c.translate(120 * (1 - u), 0)
    let X = 1010
    const g = c.createLinearGradient(833, 0, 1920, 0)
    g.addColorStop(0, '#02071400')
    g.addColorStop(0.16, '#030b17e8')
    g.addColorStop(1, '#050d18f5')
    box(833, 115, 1087, 783, g)
    txt(v.id, X, 230, 136, colors[sys], 'left', 800, sans, -4)
    txt(v.name, X, 343, v.name.length > 11 ? 46 : 56, white, 'left', 700, sans, 2)
    txt(v.tag, X, 402, 20, ice, 'left', 500, mono, 3)
    let lineText = '',
      y = 471
    c.font = '22px ' + sans
    c.letterSpacing = '0px'
    for (let ch of v.desc) {
      if (c.measureText(lineText + ch).width > 765) {
        txt(lineText, X, y, 22, '#d2e5ef', 'left', 400, sans)
        lineText = ''
        y += 33
      }
      lineText += ch
    }
    txt(lineText, X, y, 22, '#d2e5ef', 'left', 400, sans)
    function fit(text, x, y, width, size, color, align = 'left', weight = 400) {
      c.font = weight + ' ' + size + 'px ' + sans
      c.letterSpacing = '0px'
      if (c.measureText(text).width > width) {
        const chars = Array.from(text)
        while (chars.length && c.measureText(chars.join('') + '…').width > width) chars.pop()
        text = chars.join('') + '…'
      }
      txt(text, x, y, size, color, align, weight, sans)
    }
    txt('本系统读数覆盖率    ' + present + ' / ' + system.length, X, 551, 18, ice)
    box(X + 310, 548, 458, 6, '#74c2e033')
    if (present) box(X + 310, 548, 458 * present / system.length, 6, ice)
    const pages = Math.ceil(values.length / 9)
    readingPage = Math.min(readingPage, Math.max(0, pages - 1))
    fit('关联器官   /   ' + (linked.map(o => o.name).join(' · ') || '未映射'),
      X, 599, pages > 1 ? 510 : 768, 17, ice)
    if (pages > 1) {
      action('‹', 1568, 599, () => { readingPage = (readingPage + pages - 1) % pages; dirty = true }, 56)
      txt('读数 ' + (readingPage + 1) + '/' + pages, 1668, 599, 17, white, 'center')
      action('›', 1768, 599, () => { readingPage = (readingPage + 1) % pages; dirty = true }, 56)
    }
    const rows = values.slice(readingPage * 9, readingPage * 9 + 9)
    const cols = Math.max(1, Math.ceil(rows.length / 3)), stride = 792 / cols
    if (!rows.length) txt('—    未接入', X, 650, 20, white)
    rows.forEach((metric, i) => {
      const x = X + i % cols * stride, y = 644 + Math.floor(i / cols) * 42
      const value = readingText(metric)
      c.font = '600 19px ' + sans
      c.letterSpacing = '0px'
      const space = Math.min(stride * .52, Math.ceil(c.measureText(value).width))
      fit(String(metric.label || metric.key), x, y, stride - 36 - space, 18, '#c3dbe9')
      fit(value, x + stride - 24, y, space, 19, white, 'right', 600)
      line(x, y + 19, x + stride - 24, y + 19, '#74c2e033')
    })
    fit('HISTORY   /   ' + (series?.metric_key || '历史'), X, 774, 520, 16, ice)
    if (series) {
      for (let i = 0; i < 25; i++) line(X + i * 32, 798, X + i * 32, 865, '#8fcfff26')
      line(X, 865, 1778, 865, '#85dcff80')
      let pts = series.points,
        vs = pts.map((v) => v[1]),
        lo = Math.min(...vs),
        hi = Math.max(...vs)
      path(
        (a) => {
          let p = pts[Math.round(a * (pts.length - 1))]
          return [
            X + (768 * (p[0] - pts[0][0])) / (pts.at(-1)[0] - pts[0][0] || 1),
            860 - (60 * (p[1] - lo)) / (hi - lo || 1),
          ]
        },
        pts.length - 1,
        ice,
        3,
      )
      fit(String(hi), 1778, 774, 230, 16, white, 'right')
    } else txt('暂无可绘制的历史记录', X, 823, 18, '#c3dbe9', 'left', 400, sans)
    c.restore()
  }

  function paint(ms) {
    areas = []
    sync()
    let dt = Math.max(0, (ms - start) / 1000),
      t = reduce ? 0 : (ms - epoch) / 1000
    let m = page === 1 ? stage(dt) : 4
    const q = reduce ? 1 : ease(dt / 0.76)
    mx += ((px < 0 || reduce ? 0 : px / W - 0.5) - mx) * 0.12
    my += ((py < 0 || reduce ? 0 : py / H - 0.5) - my) * 0.12
    box(0, 0, W, H, ink)
    if (!sky) sky = buildSky()
    c.drawImage(sky, -64 - mx * 45, -60 - my * 45)
    if (!lens && m >= 0.9) lens = buildLens()
    if (page <= 2) {
      if (m < 1.37) tunnel(t, ease(m / 1.2))
      if (m >= 1.1) {
        let k = ease((m - 1.1) / 1.23)
        c.save()
        c.globalAlpha = ease((m - 1.1) / 0.42)
        horizon(t, 1 + 3.2 * (1 - k) ** 3 + 0.013 * sin(t * 0.78))
        c.restore()
      }
      if (m < 1.6) {
        box(0, 0, W, H, 'rgba(185,241,255,' + Math.max(0, 1 - abs(1.22 - m) * 5) * 0.85 + ')')
        if (m < 1.1) {
          txt('D I V E', 960, 740, 35, white, 'center', 800, sans, 14)
          txt('穿 越 视 界', 960, 800, 17, ice, 'center', 500, sans, 8)
        }
      }
      if (m > 1.25 && m < 2.5) {
        let front = ease((m - 1.25) / 1.25)
        c.save()
        c.translate(960, 471)
        c.globalAlpha = 1 - front
        for (let i = 0; i < 9; i++) arc(0, 0, 100 + 1100 * front + i * 4, ice, 1, i * 0.86, i * 0.86 + 0.65)
        c.restore()
      }
      if (m > 1.58) {
        let k = ease((m - 1.58) / 0.62),
          fall = ease((m - 2.24) / 0.86)
        c.save()
        c.globalAlpha = k
        c.translate(960, mix(436, 831, fall))
        c.scale(1.2 - 0.75 * fall, 1.2 - 0.75 * fall)
        c.shadowColor = '#000'
        c.shadowBlur = 19
        txt('ABYSS', 0, 0, 138, white, 'center', 900, sans, 19 + (1 - k) * 52)
        c.restore()
        if (fall > 0.75) txt('深  潜     /     系 统 星 图', 960, 891, 16, ice, 'center', 600, sans, 3)
      }
      if (m > 2.47) nav(t, m - 2.47)
    } else {
      let info = page === 4,
        shift = info ? q : 0,
        cx = 960 - 465 * shift,
        cy = 435 + 55 * shift
      c.save()
      c.globalAlpha = 0.25
      c.translate(cx, cy)
      c.rotate(0.11)
      c.drawImage(lens, -1320, -750, 2640, 1500)
      c.restore()
      if (!info && q < 1) {
        c.save()
        c.globalAlpha = 1 - q
        horizon(t, 1 + 4 * q)
        c.restore()
        if (q > 0.06) {
          c.save()
          c.globalAlpha = sin(q * PI) * 0.9
          tunnel(t + q * 0.7, 0.7)
          c.restore()
        }
      }
      c.save()
      c.globalAlpha = info ? 1 : q
      sculpture(
        sys,
        t,
        cx + mx * 28,
        cy + my * 24,
        (sys === 5 ? 0.9 : 1) * (info ? 1.055 : 0.954 + 0.96 * (1 - q)),
      )
      c.restore()
      if (!info) {
        if (q < 1) {
          c.save()
          c.globalAlpha = sin(q * PI)
          txt('0' + (sys + 1), 960, 446, 240 - 130 * q, white, 'center', 900, sans, 24)
          c.restore()
        }
        nav(t, reduce ? 1 : dt * 1.32)
        txt('0' + (sys + 1) + '   /   ' + data[sys].tag, 960, 795, 19, colors[sys], 'center', 600, mono, 3)
        txt(data[sys].name, 960, 861, 55, white, 'center', 700, sans, 5)
      } else {
        txt(data[sys].tag, 480, 826, 21, white, 'center', 600, mono, 4)
        txt(data[sys].name, 480, 873, 21, ice, 'center', 500, sans, 3)
        detail(q)
      }
    }
    header(t)
    if (hand && px > 0) {
      arc(px, py, 22, gold, 2)
      arc(px, py, 6, white, 2)
      if (dwell >= 0 && target === dwell) {
        const k = lim((now() - dwellAt) / 1000)
        if (k > 0) arc(px, py, 31, gold, 4, -PI / 2, -PI / 2 + T * k)
      }
    }
    if (reduce && page === 1) box(0, 0, W, H, 'rgba(1,4,11,' + lim(1 - dt / 0.25) + ')')
    canvas.style.cursor = areas.some((a) => abs(a.x - px) < a.w / 2 && abs(a.y - py) < a.h / 2)
      ? 'pointer'
      : 'default'
  }
  let lensOpen = false
  function tick(ms) {
    if (!page || lensOpen) return
    if (page === 1 && stage((ms - start) / 1000) >= 3.4) {
      go(2)
      return
    }
    if (dirty || page === 1 || ms - start < 750 || ms - last > (reduce ? 1000 : 29)) {
      paint(ms)
      last = ms
      dirty = false
    }
    raf = requestAnimationFrame(tick)
  }
  function point(e) {
    px = (e.offsetX * W) / canvas.clientWidth
    py = (e.offsetY * H) / canvas.clientHeight
    hand = false
    focus = -1
    target = -1
    dwell = -1
    dwellAt = 0
    dirty = true
  }
  canvas.onpointermove = point
  canvas.onclick = (e) => {
    point(e)
    if (page === 1) return go(2)
    paint(now())
    areas.find((a) => abs(a.x - px) < a.w / 2 && abs(a.y - py) < a.h / 2)?.f()
  }
  function step(d) {
    dwell = -1
    dwellAt = 0
    if (page === 4) {
      let n = data[sys].items.length
      go(4, (sub + d + n) % n)
    } else if (page === 3) go(3, (sys + d + 7) % 7)
    else if (page === 2) {
      target = (target + d + 7) % 7
      mark(target)
    }
  }
  function mark(i) {
    ;[px, py] = loc(i, page === 2 ? 7 : data[sys].items.length)
    dirty = true
  }
  function gesture(action, x, y) {
    dirty = true
    btn.current?.style.setProperty('--charge', action === 'charge' ? x * 100 + '%' : '0%')
    if (action === 'lost') {
      if (hand) {
        px = py = -1
        target = -1
      }
      hand = false
      dwell = -1
      dwellAt = 0
      return
    }
    if (!page) {
      if (action === 'dive') go(1)
      return
    }
    if (page === 1) return
    if (action === 'back') return back()
    if (action === 'prev' || action === 'next') return step(action === 'next' ? 1 : -1)
    if (page !== 2 && page !== 3) return
    if (action === 'aim') {
      hand = true
      let X = lim((x - 0.15) / 0.7) * W,
        Y = lim((y - 0.12) / 0.76) * H
      let nearest = -1,
        best = 225
      for (let i = 0; i < (page === 2 ? 7 : data[sys].items.length); i++) {
        mark(i)
        let d = Math.hypot(X - px, Y - py) - (i === target ? 55 : 0)
        if (d < best) {
          nearest = i
          best = d
        }
      }
      target = nearest
      if (target >= 0) mark(target)
      else {
        px = X
        py = Y
      }
      if (target < 0) {
        dwell = -1
        dwellAt = 0
      } else if (target !== dwell) {
        dwell = target
        dwellAt = performance.now()
      } else if (performance.now() - dwellAt >= 1000) {
        const chosen = target
        dwell = -1
        dwellAt = 0
        go(page + 1, chosen)
      }
    }
    if (action === 'confirm' && target >= 0) go(page + 1, target)
  }
  function key(e) {
    const k = e.key
    if (e.repeat) return
    if (!page) {
      if (k === 'Enter') {
        e.preventDefault()
        go(1)
      }
      return
    }
    if (!['Escape', 'Enter', ' ', 'ArrowRight', 'ArrowLeft', 'm', 'M', 'Tab'].includes(k) && !/^[1-7]$/.test(k))
      return
    e.preventDefault()
    if (k === 'Escape') return back()
    if (k.toLowerCase() === 'm') {
      manualReduce = !reduce
      reduce = reduced || manualReduce
      dirty = true
      return
    }
    if (page === 1) return go(2)
    if (k === 'ArrowRight' || k === 'ArrowLeft') return step(k === 'ArrowRight' ? 1 : -1)
    if (k === 'Tab') {
      px = py = -1
      focus = (focus + 1) % areas.length
      dirty = true
      return
    }
    if (k === 'Enter' || k === ' ') {
      if (areas[focus]) areas[focus].f()
      else if (page === 4) back()
      else go(page + 1, Math.max(0, target))
      return
    }
    if (page === 2 || (page === 3 && +k <= data[sys].items.length)) go(page + 1, +k - 1)
  }
  return {
    key,
    gesture,
    inLens: () => lensOpen,
    reduced: () => manualReduce,
    setReduced(value) { reduced = value; reduce = reduced || manualReduce; dirty = true },
    pauseLens(open) {
      lensOpen = open
      cancelAnimationFrame(raf)
      if (!open && page) {
        dirty = true
        raf = requestAnimationFrame(tick)
      }
    },
    open: () => go(1),
    close: () => {
      if (page) go(0)
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.style.display = 'none'
      canvas.onclick = canvas.onpointermove = null
    },
  }
}

// ABYSS / Brain lens. A cover is a route to an organ, never a second sensor.
function brainSource(result) {
  if (result?.phase !== 'ready') return null
  const st = result.state
  if (FISHARIUM_SCHEMAS.includes(st?.schema)) return st
  if (st?.schema === FISHARIUM_SCHEMA_V2 && st.anatomy?.mode === 'legacy_15')
    return projectV2LegacySkin(result).state
  return null
}

function reportedMetrics(o) {
  if (o?.status !== 'live' && o?.status !== 'partial') return []
  return o.metrics?.filter(m => Number.isFinite(m.value)) || []
}

function brainMap(state) {
  const states = Object.fromEntries(state.organs.map(o => [o.id, o]))
  const readings = new Map()
  for (const { id } of ORGANS) {
    const metrics = reportedMetrics(states[id])
    if (metrics.length) readings.set(id, metrics)
  }
  const zones = SYSTEMS.map(sys => ({
    sys, status: systemStatus(sys.id, states),
    nodes: SUBS_BY_SYS[sys.id].map(sub => ({
      sub, status: subsystemStatus(sub, states),
      links: ORGANS_BY_SUB[sub.id],
      lit: ORGANS_BY_SUB[sub.id].some(o => readings.has(o.id)),
    })),
  }))
  return { states, zones, readings }
}

// Newborn has fixed metric slots. The categorical slots change keys (idle → signal, etc.).
function brainDiff(readings, baseline) {
  const changes = new Map()
  if (baseline) for (const [id, metrics] of readings) {
    const before = baseline.readings.get(id)
    if (!before) continue
    const previous = metrics.map((m, i) => {
      const b = before[i]
      return b && (b.key !== m.key || b.value !== m.value) ? b : null
    })
    if (previous.some(Boolean)) changes.set(id, previous)
  }
  return changes
}

function BrainGate({ result, isZh, engine, reduced }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [baseline, lock] = useState(null)
  const state = brainSource(result)
  const available = bodyAvailable(BODY_ATLAS.entries, state, result.newborn)
  const active = !!state && !!open && (open !== 'body' || available)
  useEffect(() => { if (!active && open) setOpen(false) }, [active, open])
  React.useLayoutEffect(() => {
    if (!active || !engine) return
    const ctl = engine.current
    ctl.pauseLens(true)
    return () => ctl.pauseLens(false)
  }, [active, engine])
  if (!state) return null
  return h(React.Fragment, null,
    h('button', { type: 'button', className: 'bl-entry', 'aria-haspopup': 'dialog',
      'aria-keyshortcuts': engine ? 'B' : undefined,
      onClick: () => { setFailed(false); setOpen(true) } },
      failed ? (isZh ? 'WebGL 不可用 · 已回到二维星图' : 'WebGL unavailable · 2D map') :
        isZh ? '◎  脑镜   /   3D' : '◎  Brain lens   /   3D', engine && !failed && h('kbd', null, 'B')),
    available && h('button', { type: 'button', className: 'ba-entry', 'aria-haspopup': 'dialog',
      onClick: () => setOpen('body') }, isZh ? '全身  /  3D' : 'Body  /  3D'),
    open === 'body' && available && h(BodyAtlas, { state, isZh, close: () => setOpen(false),
      brain: () => { setFailed(false); setOpen(true) } }),
    open === true && h(BrainLens, { state, isZh, newborn: result.newborn, baseline, lock,
      reduced: reduced || engine?.current?.reduced(),
      close: () => setOpen(false), fallback: () => { setFailed(true); setOpen(false) } }))
}

function BrainLens({ state, isZh, newborn, baseline, lock, reduced, close, fallback }) {
  const dialog = useRef(null), surface = useRef(null), scene = useRef(null), pane = useRef(null)
  const [zone, select] = useState(-1), [node, inspect] = useState(-1)
  const [hover, highlight] = useState(-1)
  const model = useMemo(() => brainMap(state), [state])
  const { zones, readings, states } = model
  const changes = brainDiff(readings, baseline)
  const current = zones[zone], detail = current?.nodes[node]
  const tr = (zh, en) => isZh ? zh : en
  const missing = tr('未适配', 'Unmapped')
  const name = o => isZh ? o.name : o.nameEn || o.tag || o.id
  const statusName = status => ({
    live: tr('有读数', 'Reported'), partial: tr('部分', 'Partial'),
    design_only: tr('仅设计', 'Design only'), unavailable: tr('不可用', 'Unavailable'),
  })[status] || missing
  const tone = (sys, lit) => ({ '--tone': lit ? sys.color : '#84919e' })
  const button = (props, ...children) => h('button', { type: 'button', ...props }, ...children)
  const navigate = (i, j = -1) => {
    highlight(-1)
    select(i)
    inspect(j)
    pane.current.scrollTop = 0
    pane.current.focus({ preventScroll: true })
  }
  const pick = i => current ? navigate(zone, i) : navigate(i)
  const back = () => detail ? navigate(zone) : current ? navigate(-1) : close()
  const items = current ? current.nodes : zones
  const routes = items.map(item => ({
    entity: item.sub || item.sys, status: item.status,
    sys: item.sys || current.sys, lit: item.lit ?? item.nodes.some(n => n.lit),
    count: item.nodes?.filter(n => n.lit).length,
  }))
  const keys = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') back()
    else if (/^[1-7]$/.test(e.key) && routes[e.key - 1]) pick(e.key - 1)
    else if (!scene.current?.key(e.key)) return
    e.preventDefault()
    e.stopPropagation()
  }
  React.useLayoutEffect(() => {
    const el = dialog.current
    if (!el.showModal) { fallback(); return }
    el.showModal()
    const view = mountBrain(surface.current, fallback)
    scene.current = view
    return () => {
      view?.dispose()
      el.close()
    }
  }, [])
  React.useLayoutEffect(() => {
    scene.current?.update(zones, zone, node, hover, reduced)
  }, [model, zone, node, hover, reduced])
  function organView(o) {
    const raw = states[o.id], metrics = readings.get(o.id)
    const before = changes.get(o.id)
    return h('section', { key: o.id, className: 'bl-organ', 'data-organ': o.id },
      h('small', null, o.id, '   /   ', !metrics && (raw?.status === 'live' || raw?.status === 'partial') ? missing : statusName(raw?.status)),
      h('h3', null, name(o)),
      metrics ? metrics.map((m, i) => {
        const old = before?.[i]
        return h('div', { className: 'bl-value', key: i, 'data-metric': m.key },
          h('span', null, m.label), h('b', null, readingText(m)),
          old && h('em', null, tr('锁帧时  ', 'Before  '), old.label, '  ', readingText(old)),
          (m.source || m.updated_at) && h('small', null, [m.source, m.updated_at].filter(Boolean).join(' · ')))
      }) : h('p', null, missing),
      h('small', null, [raw?.source || state.source.label, raw?.updated_at || state.generated_at].filter(Boolean).join(' · ')),
      h('div', { className: 'bl-links' }, tr('覆盖', 'Covers'), o.covers.map(id => {
        const i = zones.findIndex(z => z.sys.id === SUB_BY_ID[id].sys)
        const j = zones[i].nodes.findIndex(n => n.sub.id === id)
        return button({ key: id, 'aria-pressed': id === detail.sub.id, onClick: () => navigate(i, j) }, id)
      })))
  }
  const focus = routes[hover] || routes[node]
  return h('dialog', { ref: dialog, className: 'bl', 'aria-label': tr('脑镜', 'Brain lens'),
    onKeyDown: keys, onCancel: e => { e.preventDefault(); back() },
    'data-quiet': !!reduced },
    h('div', { className: 'bl-top' },
      button({ onClick: close, className: 'bl-exit' }, '←  ABYSS'),
      h('strong', null, tr('脑镜', 'Brain lens')),
      h('span', null, state.source.kind.toUpperCase(), '  /  ', state.source.label),
      newborn && button({ className: 'bl-lock', 'aria-pressed': !!baseline,
        onClick: () => lock(baseline ? null : { readings, time: state.generated_at }) },
        baseline ? tr('解除锁帧', 'Unlock') : tr('锁帧对比', 'Freeze'))),
    h('div', { className: 'bl-space' },
      h('div', { className: 'bl-scope', ref: surface },
        h('canvas', { 'aria-hidden': true }),
        routes.map(({ entity, sys, lit }, i) => button({
          key: entity.id, className: 'bl-pin', 'data-pin': entity.id, style: tone(sys, lit),
          'aria-label': name(entity), 'aria-pressed': i === node || i === hover,
          onMouseEnter: () => highlight(i), onMouseLeave: () => highlight(-1),
          onClick: () => pick(i),
        }, entity.id))),
      h('div', { className: 'bl-caption' }, focus ? name(focus.entity) : tr('拖动旋转   /   滚轮或捏合缩放', 'Drag to orbit   /   Scroll or pinch to zoom')),
      h('div', { className: 'bl-controls' },
        ...[['-', '−'], ['0', tr('复位', 'Reset')], ['+', '+']].map(([key, label]) =>
          button({ key, onClick: () => scene.current?.key(key),
            'aria-label': key === '-' ? tr('缩小', 'Zoom out') : key === '+' ? tr('放大', 'Zoom in') : label }, label)))),
    h('div', { className: 'bl-pane', ref: pane, tabIndex: -1 },
      current ? button({ className: 'bl-back', onClick: back },
        '←  ', detail ? name(current.sys) : tr('全部系统', 'All systems')) :
        h('small', null, 'NEURAL ATLAS   /   ', tr('只读', 'READ ONLY')),
      h('h2', null, detail ? detail.sub.id + '  ' + name(detail.sub) : current ? name(current.sys) : tr('七大系统', 'Seven systems')),
      !current && h('p', null, SUBSYSTEMS.length, tr(' 个子系统   ·   ', ' subsystems   ·   '),
        readings.size, ' / ', ORGANS.length, tr(' 个器官有读数', ' organs reporting')),
      current && !detail && h('p', null, tr(current.sys.blurb, current.sys.blurbEn)),
      baseline && !current && h('div', { className: 'bl-changes' },
        h('small', null, tr('锁帧  ', 'Frozen  '), new Date(baseline.time).toLocaleTimeString(), '  /  ',
          changes.size, tr(' 个器官变化', ' changed')),
        [...changes.keys()].map(id => {
          const o = ORGAN_BY_ID[id], sub = SUB_BY_ID[o.covers[0]]
          const i = zones.findIndex(z => z.sys.id === sub.sys)
          return button({ key: id, 'data-change': id, onClick: () =>
            navigate(i, zones[i].nodes.findIndex(n => n.sub === sub)) }, name(o), ' ↗')
        })),
      detail ? detail.links.map(organView) :
        h('div', { className: 'bl-list' }, routes.map(({ entity, sys, lit, status, count }, i) =>
          button({ key: entity.id, 'data-route': entity.id, style: tone(sys, lit),
            onMouseEnter: () => highlight(i), onMouseLeave: () => highlight(-1),
            'aria-pressed': hover === i, onClick: () => pick(i) },
            h('b', null, entity.id), h('span', null, name(entity)),
            h('small', null, !lit ? missing : current ? statusName(status) : count + ' / ' + zones[i].nodes.length)))),
      h('p', { className: 'bl-note' }, tr('亮点表示有器官读数覆盖。多个节点可共用同一读数。', 'Lit nodes share organ readings across their covers.')),
      !current && h('small', { className: 'bl-keys' }, tr('1–7 选择 · 方向键旋转 · ± 缩放 · 0 复位 · Esc 返回', '1–7 select · Arrows rotate · ± zoom · 0 reset · Esc back')),
      !current && h('small', null, state.source.label, ' · ', state.generated_at)))
}

// Deterministic display geometry only. The seven locations are diagrammatic;
// no position, strand count, or motion is a physiological measurement.
function brainGeometry() {
  const { sin, cos, PI, pow, abs } = Math, tau = 2 * PI
  let seed = 7321
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
  const noise = () => random() - .5
  const positions = [
    [0, -.49, .34], [-.61, -.22, .56], [.61, -.22, .56],
    [-.32, .56, -.39], [.77, .29, .17], [-.77, .29, .17], [.32, .56, -.39],
  ]
  const vertices = [], indices = [], bundles = []
  const count = () => vertices.length / 8
  // The medial wall flattens into the central fissure. Two warped
  // crossing waves trace sulci continuously across the parameter seam.
  function surface(side, u, v, ice) {
    const x = cos(u) * cos(v), y = sin(v), z = sin(u) * cos(v)
    const a = z + .12 * sin(5*y + 3*x) + .055 * cos(10*x + 3*z)
    const b = y + .10 * cos(5*z - 2*x) + .052 * sin(12*z + 7*y)
    const ridge = sin(12*a + 5*x + 1.2*sin(8*b + side)) + .85*cos(13*b - 4*x + 2*a)
    const fold = 1 - Math.exp(-2.3 * ridge * ridge)
    const r = ice ? .978 + .064*fold : .889 + .137*fold
    const medial = 1 - .38*x
    return [side * (.024 + .98 * pow(.5+.5*x,1.34) * r * (1+.14*y-.08*z*z)),
      .135 + .665*y*medial*r + .025*z - .04*z*z,
      .93*z*r*medial*(1 - .04*y), fold]
  }
  function cortex(side, u, v, ice) {
    const [x,y,z,fold] = surface(side,u,v,ice)
    const [a,b,c] = surface(side,u+.004,v,ice)
    const [d,e,f] = surface(side,u,v+.004,ice)
    const nx = (c-z)*(e-y)-(b-y)*(f-z)
    const ny = (a-x)*(f-z)-(c-z)*(d-x)
    const nz = (b-y)*(d-x)-(a-x)*(e-y)
    const norm = side / (Math.hypot(nx,ny,nz) || 1)
    const sparkle = pow(random(), 8)
    vertices.push(x,y,z,nx*norm,ny*norm,nz*norm,ice ? 0 : 1.27 + sparkle * 1.8,
      ice ? .22+.78*fold : (.03+.97*fold) * (.22 + .36*random() + sparkle*.53))
  }
  for (const side of [-1, 1]) {
    const base = count(), cols = 184, rows = 108
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const k = count(), l = k - cols - 1
      cortex(side, tau*i/cols, PI*(j/rows - .5), true)
      if (i && j && l > base) indices.push(l-1, l, k, k, k-1, l-1)
    }
  }
  const cloud = count()
  for (const side of [-1, 1]) for (let i = 0; i < 72000; i++)
    cortex(side, tau*random(), Math.asin(2*random()-1), false)
  for (let i = 0; i < 4300; i++) {
    vertices.push(noise()*4,noise()*3,noise()*3,0,0,1,1+random()**6*2,random()**4*.64)
  }
  const endCloud = count()

  // Sweep curved axons from the stem into the two lobes. The final
  // interpolation weight lets one bundle unfold without moving the stem.
  SYSTEMS.forEach((sys, i) => {
    const origin = positions[i], subs = SUBS_BY_SYS[sys.id]
    const color = sys.color.match(/[a-f0-9]{2}/gi).map(s => parseInt(s, 16) / 255)
    subs.forEach((sub, j) => {
      const angle = tau*j/subs.length
      const tip = [origin[0]+.18*sin(angle), origin[1]+.15*cos(angle), origin[2]+.29*sin(angle+.8)]
      const fan = [.72*sin(angle), .64*cos(angle), .22*sin(2*angle)]
      const start = count()
      for (let s = 0; s < 19; s++) {
        const a = tau * (s + random()) / 19, radius = .016 + random()**2*.13
        const twist = 1 + random() * 2
        const left = (Math.sign(tip[0]) || 1) * (j%2 ? 1 : -1)
        let last
        for (let k = 0; k <= 48; k++) {
          const t = k / 48, q = 1-t, e = t*t*(3-2*t)
          const envelope = sin(PI*t), w = radius * (q*.56 + envelope), phase = a + t*twist
          const x = tip[0]*e + left*envelope*(.09-.23*cos(PI*t)) + w*sin(phase) + q*.039*sin(10*t+i)
          const y = -1.13*q*q*q + tip[1]*e + envelope*(.07+.18*cos(angle)) + w*.69*cos(phase)
          const z = .12*q + tip[2]*e + envelope*(.42*sin(angle)-.08) + w*cos(phase)
          const point = [x,y,z, e,0,0, 0, (.067 + .49*t)*(s%4 ? .48 : 1.7)]
          if (last) vertices.push(...last, ...point)
          last = point
        }
      }
      const lights = count()
      for (let k = 0; k < 80; k++) {
        const r = .16 * random()**2
        vertices.push(...tip.map(x => x + r*noise()), 1,0,0, 1+random()*2, .65)
      }
      vertices.push(...tip, 1,0,0, 50, .27, ...tip, 1,0,0, 13, .86, ...tip, 1,0,0, 6, 1)
      bundles.push({ i, j, tip, fan, color, start, lights, end: count() })
    })
  })
  return { points: new Float32Array(vertices), mesh: new Uint16Array(indices), cloud, endCloud, bundles, positions }
}

function brainRenderer(gl) {
  const program = gl.createProgram()
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, source)
    gl.compileShader(part)
    gl.attachShader(program, part)
    gl.deleteShader(part)
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 pos, normal;
    attribute vec2 ink;
    uniform mat3 turn;
    uniform vec3 scale, offset, tint;
    uniform float alpha;
    uniform mediump float pass;
    varying vec4 color;
    void main(){
      vec3 p = turn * (pos + offset * normal.x);
      float w = 1.0 - p.z * .19;
      gl_Position = vec4(p.xy * scale.xy, -p.z*.33, w);
      gl_PointSize = max(1., scale.z * ink.x / w);
      float depth = clamp(.78 + p.z*.37,.26,1.22);
      if(pass < 1.5){
        vec3 n = normalize(turn * normal);
        float rim = pow(1.-min(abs(n.z),1.), 3.);
        float top = max(0., dot(n, vec3(-.32,.8,.5)));
        vec3 ice = mix(vec3(.03,.28,.66), vec3(.56,.9,1.), min(1., rim + top*.77));
        float light = pass < .5 ? ink.y*(.017 + .22*rim + .24*pow(top,5.)) :
          ink.y*(.23 + .62*rim + .82*top);
        color = vec4(ice, light * depth * alpha);
      } else {
        color = vec4(tint, ink.y * depth * alpha);
      }
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform float pass;
    varying vec4 color;
    void main(){
      float a = color.a;
      if(pass == 1. || pass == 3.){
        vec2 xy = gl_PointCoord*2.-1.;
        float d = max(0.,1.-dot(xy,xy));
        a *= pass == 3. ? d*d*d : d;
      }
      gl_FragColor = vec4(color.rgb,a);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const geo = brainGeometry()
  const vbo = gl.createBuffer(), ibo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, geo.points, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.mesh, gl.STATIC_DRAW)
  for (const [name, n, offset] of [['pos',3,0],['normal',3,12],['ink',2,24]]) {
    const loc = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, offset)
  }
  const u = {}
  for (const key of ['turn','scale','pass','alpha','tint','offset']) u[key] = gl.getUniformLocation(program, key)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE)
  // Transparent additive layers are order independent. Keep the CSS deep-water backdrop.
  gl.colorMask(true, true, true, false)
  const { bundles, positions, cloud, endCloud } = geo, indexCount = geo.mesh.length
  function render(turn, scale, zones, zone, node, hover, spread) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniformMatrix3fv(u.turn, false, turn)
    gl.uniform3fv(u.scale, scale)
    gl.uniform3f(u.offset, 0, 0, 0)
    gl.uniform1f(u.alpha, 1 - spread*.68)
    gl.uniform1f(u.pass, 0)
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0)
    gl.uniform1f(u.pass, 1)
    gl.drawArrays(gl.POINTS, cloud, endCloud-cloud)
    const pins = zone < 0 ? positions : []
    for (const b of bundles) {
      const { i, j, tip, fan, color, start, lights, end } = b
      const active = zone === i
      const lit = zones[i].nodes[j].lit
      const emphasized = zone < 0 ? hover === i : active && (hover === j || node === j)
      const dim = zone >= 0 && !active || (hover >= 0 || node >= 0) && !emphasized
      const delta = fan.map((v, k) => active ? (v-tip[k])*spread : 0)
      if (active) pins[j] = tip.map((v, k) => v + delta[k])
      gl.uniform3fv(u.offset, delta)
      gl.uniform3fv(u.tint, lit ? color : [.32,.38,.44])
      gl.uniform1f(u.pass, 2)
      gl.uniform1f(u.alpha, !lit ? .018 : dim ? .16 : emphasized ? 1.8 : 1)
      gl.drawArrays(gl.LINES, start, lights-start)
      gl.uniform1f(u.pass, 3)
      gl.uniform1f(u.alpha, !lit ? .1 : dim ? .17 : emphasized ? 1.5 : 1)
      gl.drawArrays(gl.POINTS, lights, lit ? end-lights : 5)
    }
    return pins
  }
  return { render, dispose() {
    gl.deleteBuffer(vbo)
    gl.deleteBuffer(ibo)
    gl.deleteProgram(program)
  } }
}

function mountBrain(root, fallback) {
  const canvas = root.querySelector('canvas')
  let gl, renderer
  try {
    gl = canvas.getContext('webgl', { alpha: false, depth: false, antialias: true, preserveDrawingBuffer: false })
    if (!gl) throw Error('WebGL unavailable')
    renderer = brainRenderer(gl)
  } catch {
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    fallback()
    return
  }
  let yaw, pitch, zoom, frame, started, spread = 0
  let zones, zone = -1, node = -1, hover = -1, quiet, signature
  const points = new Map()
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  function reset() {
    yaw = zone < 0 ? -.13 : 0
    pitch = zone < 0 ? .5 : .08
    zoom = 1
  }
  reset()
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(ms) {
    frame = null
    const w = root.clientWidth, h = root.clientHeight
    if (!w || !h || !zones || document.hidden) return
    const ratio = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3400000/(w*h)))
    const width = Math.round(w*ratio), height = Math.round(h*ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (zone >= 0 && spread < 1) {
      started ??= ms
      spread = quiet ? 1 : 1 - (1 - Math.min(1,(ms-started)/460))**3
      if (spread < 1) schedule()
    }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch)
    // Column-major yaw then pitch. DOM targets use the same perspective divide as WebGL.
    const turn = [a,b*d,-b*c, 0,c,d, b,-a*d,a*c]
    const size = Math.min(w*.41,h*.395)*zoom
    const pins = renderer.render(turn, [2*size/w,2*size/h,ratio*clamp(size/300,.76,1.8)],
      zones, zone, node, hover, spread)
    root.querySelectorAll('.bl-pin').forEach((el, i) => {
      const [x,y,z] = pins[i]
      const depth = x*turn[2] + y*turn[5] + z*turn[8]
      const k = size/(1-depth*.19)
      el.style.left = w/2 + k*(x*a+z*b) + 'px'
      el.style.top = h/2 - k*(x*turn[1]+y*c+z*turn[7]) + 'px'
      el.style.zIndex = String(30 + Math.round(depth*10))
    })
    root.dataset.view = [yaw,pitch,zoom].map(n => n.toFixed(3)).join(',')
  }
  function key(k) {
    if (k === '0') reset()
    else if (k === '+' || k === '=') zoom *= 1.2
    else if (k === '-') zoom /= 1.2
    else if (k === 'ArrowLeft') yaw -= .18
    else if (k === 'ArrowRight') yaw += .18
    else if (k === 'ArrowUp') pitch -= .16
    else if (k === 'ArrowDown') pitch += .16
    else return false
    zoom = clamp(zoom, .55, 2.6)
    pitch = clamp(pitch,-1.55,1.55)
    schedule()
    return true
  }
  function distance() {
    const [a,b] = points.values()
    return Math.max(1, Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  function down(e) {
    if (e.button !== 0 || points.size >= 2) return
    points.set(e.pointerId, e)
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const last = points.get(e.pointerId)
    if (!last) return
    const pinch = points.size === 2 && distance()
    points.set(e.pointerId, e)
    if (pinch) zoom = clamp(zoom*distance()/pinch,.55,2.6)
    else {
      yaw += (e.clientX-last.clientX)*.009
      pitch = clamp(pitch+(e.clientY-last.clientY)*.009,-1.55,1.55)
    }
    schedule()
  }
  function wheel(e) {
    e.preventDefault()
    zoom = clamp(zoom*Math.exp(-e.deltaY*(e.deltaMode ? .04 : .0015)),.55,2.6)
    schedule()
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(root)
  const events = { pointerdown: down, pointermove: move, lostpointercapture: e => points.delete(e.pointerId),
    wheel, webglcontextlost: fallback }
  for (const [k, fn] of Object.entries(events)) canvas.addEventListener(k, fn, { passive: false })
  document.addEventListener('visibilitychange', schedule)
  return { key,
    update(next, i, j, over, reduced) {
      const mask = next.map(z => z.nodes.map(n => +n.lit).join('')).join('')
      if (i === zone && j === node && over === hover && reduced === quiet && signature === mask) return
      zones = next
      signature = mask
      quiet = reduced
      hover = over
      node = j
      if (i !== zone) {
        zone = i
        started = null
        spread = 0
        reset()
      }
      schedule()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      for (const [k, fn] of Object.entries(events)) canvas.removeEventListener(k, fn)
      renderer.dispose()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
