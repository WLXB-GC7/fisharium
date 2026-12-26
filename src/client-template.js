window.__ModuleLoader__.load({
  id: 'dsh-fisharium',
  factory(require) {
    'use strict'
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React

    const REGISTRY = __REGISTRY__
    const DICT = __DICT__
    const CSS = __CSS__
    const MEDIA = __MEDIA__
    const EXAMPLE_STATE = __EXAMPLE_STATE__
    const ORIGIN_CSS = __ORIGIN_CSS__

    __VALIDATOR__
    __DISCOVER__
    __NEWBORN__

    const SYSTEMS = REGISTRY.systems
    const SUBSYSTEMS = REGISTRY.subsystems
    const ORGANS = REGISTRY.organs
    const REGIONS = REGISTRY.regions
    const SYS_BY_ID = {}
    const SUB_BY_ID = {}
    const ORGAN_BY_ID = {}
    const SUBS_BY_SYS = {}
    const ORGANS_BY_SUB = {}
    const ORGANS_BY_SYS = {}
    for (const s of SYSTEMS) { SYS_BY_ID[s.id] = s; SUBS_BY_SYS[s.id] = [] }
    for (const s of SUBSYSTEMS) { SUB_BY_ID[s.id] = s; SUBS_BY_SYS[s.sys].push(s); ORGANS_BY_SUB[s.id] = [] }
    for (const o of ORGANS) {
      ORGAN_BY_ID[o.id] = o
      ORGANS_BY_SYS[o.id] = undefined
      for (const sid of o.covers) { if (ORGANS_BY_SUB[sid]) ORGANS_BY_SUB[sid].push(o) }
    }
    for (const s of SYSTEMS) {
      ORGANS_BY_SYS[s.id] = ORGANS.filter(o => o.covers.some(id => SUB_BY_ID[id] && SUB_BY_ID[id].sys === s.id))
    }

    const STATUS_RANK = { live: 0, partial: 1, design_only: 2, unavailable: 3, locked: 4 }
    function aggregateStatus(list) {
      let best = 'locked'
      for (const s of list) {
        if (Object.prototype.hasOwnProperty.call(STATUS_RANK, s) && STATUS_RANK[s] < STATUS_RANK[best]) best = s
      }
      return best
    }
    function lockedOrganState() { return { status: 'locked', metrics: [], source: '', updated_at: null, name: '' } }
    function organStateOf(organStates, organId) { return organStates[organId] || lockedOrganState() }
    function subsystemStatus(subsystem, organStates) {
      return aggregateStatus((ORGANS_BY_SUB[subsystem.id] || []).map(o => organStateOf(organStates, o.id).status))
    }
    function systemStatus(sysId, organStates) {
      return aggregateStatus((SUBS_BY_SYS[sysId] || []).map(sub => subsystemStatus(sub, organStates)))
    }

    function fmtNumber(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '？'
      if (Number.isInteger(value)) return String(value)
      return String(Math.round(value * 1000) / 1000)
    }
    function fmtTime(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return String(iso)
      const p = n => String(n).padStart(2, '0')
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
    }
    function clipText(value, max) {
      const s = String(value == null ? '' : value)
      return s.length > max ? s.slice(0, max - 1) + '…' : s
    }
    function dataName(entity, isZh) { return isZh ? entity.name : (entity.nameEn || entity.name) }
    function regionName(regionId, isZh) {
      const r = REGIONS[regionId]
      return r ? (isZh ? r.zh : r.en) : regionId
    }

    function sortByStatus(items, statusFn) {
      return items.map((item, index) => ({ item, index, rank: STATUS_RANK[statusFn(item)] == null ? 4 : STATUS_RANK[statusFn(item)] }))
        .sort((a, b) => (a.rank - b.rank) || (a.index - b.index))
        .map(entry => entry.item)
    }

    function resolveLifetime(state) {
      if (!state || typeof state !== 'object') return null
      const life = state.lifetime && typeof state.lifetime === 'object' ? state.lifetime : {}
      const fish = state.fish && typeof state.fish === 'object' ? state.fish : {}
      const since = life.lived_since || life.birth_at || fish.lived_since || fish.birth_at
      if (typeof since === 'string') {
        const ms = Date.parse(since)
        if (Number.isFinite(ms)) return { kind: 'since', ms, timeSource: life.time_source || fish.time_source || 'adapter_reported' }
      }
      const candidates = [life.lived_duration_sec, fish.lived_duration_sec]
      for (const value of candidates) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1e12) return { kind: 'duration', secs: Math.floor(value), timeSource: life.time_source || fish.time_source || 'adapter_reported' }
      }
      return null
    }

    function formatLife(totalSeconds, isZh) {
      const sec = Math.max(0, Math.floor(totalSeconds || 0))
      const days = Math.floor(sec / 86400)
      const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0')
      const mm = String(Math.floor(sec / 60) % 60).padStart(2, '0')
      const ss = String(sec % 60).padStart(2, '0')
      // original-site timecode rhythm: 00 Y 00 M 01 D HH:MM:SS
      return '00 Y 00 M ' + String(days).padStart(2, '0') + ' D ' + hh + ':' + mm + ':' + ss
    }

    function colorLuminance(value) {
      if (typeof value !== 'string') return null
      const s = value.trim()
      let r, g, b
      let m = s.match(/^#([0-9a-f]{3,8})$/i)
      if (m) {
        let hex = m[1]
        if (hex.length === 3 || hex.length === 4) hex = hex.slice(0, 3).split('').map(c => c + c).join('')
        if (hex.length < 6) return null
        r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16)
      } else {
        m = s.match(/^rgba?\(([^)]+)\)$/i)
        if (!m) return null
        const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number)
        if (parts.length < 3 || parts.slice(0, 3).some(n => !Number.isFinite(n))) return null
        r = parts[0]; g = parts[1]; b = parts[2]
      }
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    }

    const SETTINGS_KEY = 'fisharium.settings.v1'
    const BG_KEY = 'fisharium.bgimage.v1'
    const LIFE_THEMES = [
      ['orbit', '深蓝轨道', 'Deep Orbit'],
      ['bio', '绿色 01', 'Bio-01'],
      ['soft', '可爱', 'Soft Pulse'],
      ['neon', '未来赛博朋克', 'Neon Grid'],
      ['mobius', '赤环莫比乌斯', 'Crimson Möbius'],
    ]
    const DEFAULT_SETTINGS = { lifeTheme: 'mobius', bgMode: 'space', veil: 20, showSupport: true, example: false }
    function loadStoredSettings() {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY)
        if (!raw) return Object.assign({}, DEFAULT_SETTINGS)
        const parsed = JSON.parse(raw)
        const settings = Object.assign({}, DEFAULT_SETTINGS, parsed && typeof parsed === 'object' ? parsed : {})
        if (!LIFE_THEMES.some(([id]) => id === settings.lifeTheme)) settings.lifeTheme = DEFAULT_SETTINGS.lifeTheme
        if (!['space', 'theme', 'local'].includes(settings.bgMode)) settings.bgMode = 'space'
        if (!(typeof settings.veil === 'number' && settings.veil >= 0 && settings.veil <= 80)) settings.veil = 20
        settings.showSupport = settings.showSupport !== false
        settings.example = settings.example === true
        return settings
      } catch (e) { return Object.assign({}, DEFAULT_SETTINGS) }
    }
    function saveStoredSettings(settings) {
      try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true } catch (e) { return false }
    }
    function loadStoredBg() {
      try { const v = window.localStorage.getItem(BG_KEY); return (typeof v === 'string' && v.indexOf('data:image/') === 0) ? v : null } catch (e) { return null }
    }
    function saveStoredBg(dataUrl) {
      try {
        if (dataUrl) window.localStorage.setItem(BG_KEY, dataUrl)
        else window.localStorage.removeItem(BG_KEY)
        return true
      } catch (e) { return false }
    }
    function createExampleAdapter() {
      return { id: 'fisharium.example.preview', label: '示例适配器 · 非实时预览', capability: 'fisharium.state.v1.1', read: () => EXAMPLE_STATE }
    }

    /* ── adapter hub: a tiny, explicit seam for other fish ─────────── */
    const HUB_KEY = '__FISHARIUM_HUB__'
    function createHub() {
      const adapters = []
      const callProviders = []
      const listeners = new Set()
      const hub = {
        contract: 'fisharium.adapter.v4',
        revision: 0,
        registerAdapter(adapter) {
          if (!adapter || typeof adapter !== 'object') throw new TypeError('adapter must be an object')
          if (typeof adapter.id !== 'string' || adapter.id.length === 0 || adapter.id.length > 64) throw new TypeError('adapter.id must be a non-empty string (max 64)')
          if (!FISHARIUM_ADAPTER_CAPABILITIES.includes(adapter.capability)) throw new TypeError('adapter.capability must be one of ' + FISHARIUM_ADAPTER_CAPABILITIES.join(', '))
          if (typeof adapter.read !== 'function') throw new TypeError('adapter.read must be a function returning FishariumState')
          if (adapters.some(a => a.id === adapter.id)) throw new Error('adapter id already registered: ' + adapter.id)
          adapters.push(adapter)
          hub.revision += 1
          for (const fn of Array.from(listeners)) try { fn() } catch (e) { /* one listener must not break others */ }
          return function unregister() {
            const i = adapters.indexOf(adapter)
            if (i >= 0) { adapters.splice(i, 1); hub.revision += 1; for (const fn of Array.from(listeners)) try { fn() } catch (e) {} }
          }
        },
        listAdapters() { return adapters.map(a => ({ id: a.id, label: typeof a.label === 'string' ? a.label : a.id, capability: a.capability })) },
        primary() { return adapters.length ? adapters[0] : null },
        get(id) { return adapters.find(a => a.id === id) || null },
        registerCallProvider(provider) {
          if (!provider || typeof provider !== 'object') throw new TypeError('call provider must be an object')
          if (typeof provider.id !== 'string' || provider.id.length === 0 || provider.id.length > 64) throw new TypeError('call provider.id must be 1-64 chars')
          if (typeof provider.label !== 'string' || provider.label.length === 0 || provider.label.length > 80) throw new TypeError('call provider.label must be 1-80 chars')
          if (provider.contract !== 'fisharium.call.v1') throw new TypeError('call provider.contract must be fisharium.call.v1')
          if (typeof provider.start !== 'function' || typeof provider.stop !== 'function') throw new TypeError('call provider must implement start(session) and stop(reason)')
          if (callProviders.some(p => p.id === provider.id)) throw new Error('call provider id already registered: ' + provider.id)
          callProviders.push(provider)
          hub.revision += 1
          for (const fn of Array.from(listeners)) try { fn() } catch (e) { /* one listener must not break others */ }
          return function unregisterCallProvider() {
            const i = callProviders.indexOf(provider)
            if (i >= 0) { callProviders.splice(i, 1); hub.revision += 1; for (const fn of Array.from(listeners)) try { fn() } catch (e) {} }
          }
        },
        listCallProviders() { return callProviders.slice() },
        getCallProvider(id) { return callProviders.find(p => p.id === id) || null },
        subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn) } },
      }
      return hub
    }
    function getHub() {
      const existing = window[HUB_KEY]
      if (existing && existing.contract === 'fisharium.adapter.v4' && typeof existing.registerAdapter === 'function' && typeof existing.get === 'function' && typeof existing.listCallProviders === 'function') return existing
      const hub = createHub()
      window[HUB_KEY] = hub
      return hub
    }

    /* ── small presentational atoms ────────────────────────────────── */
    function BrandMark(props) {
      const size = typeof props.size === 'number' ? props.size : undefined
      return h('svg', {
        className: props.className, viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false',
        width: size, height: size,
        style: size ? { display: 'block', width: size, height: size } : { display: 'block' },
      },
        h('circle', { cx: 18, cy: 18, r: 15.2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, opacity: 0.52 }),
        h('circle', { cx: 18, cy: 18, r: 12.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '1 3.6', opacity: 0.45 }),
        h('path', { d: 'M18 2.8a15.2 15.2 0 0 1 12.9 7', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('path', { d: 'M8.6 19.1c2.3-3.9 6.2-5.6 10.1-5.6 3.2 0 5.8 1.4 7.4 3.9-1.6 3.7-4.4 6-7.9 6.7-3.5.7-6.6-.7-9.6-5Z', fill: 'currentColor' }),
        h('path', { d: 'M25.2 17.3l4.6-3.4v8.9l-4.6-3.2Z', fill: 'currentColor' }),
        h('circle', { cx: 12.4, cy: 17.6, r: 1.05, fill: 'var(--dsw-alias-bg-base, #0b1220)' }),
        h('path', { d: 'M5.7 26.2c5.7 2.8 13 3 21.7.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round', opacity: 0.5 })
      )
    }

    function StatusPill(props) {
      const status = Object.prototype.hasOwnProperty.call(STATUS_RANK, props.status) ? props.status : 'locked'
      return h('span', { className: 'fh-st', 'data-s': status },
        h('span', { className: 'fh-st-dot', 'aria-hidden': 'true' }),
        props.t('status.' + status)
      )
    }

    function LockIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 26
      return h('svg', { className: props.className, viewBox: '0 0 24 24', width: size, height: size, style: { flex: 'none', width: size, height: size }, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('rect', { x: 5.5, y: 10.5, width: 13, height: 9.5, rx: 2 }),
        h('path', { d: 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5' }),
        h('path', { d: 'M12 14.5v2' })
      )
    }

    function Chevron(props) {
      return h('svg', { className: 'fh-chev' + (props.className ? ' ' + props.className : ''), viewBox: '0 0 16 16', width: 12, height: 12, 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M6 3.5 10.5 8 6 12.5' })
      )
    }

    function Legend(props) {
      const { t } = props
      return h('div', { className: 'fh-legend', 'aria-label': t('status.legend') },
        ['live', 'partial', 'design_only', 'unavailable', 'locked'].map(s => h(StatusPill, { key: s, status: s, t }))
      )
    }

    function FootNote(props) {
      const { t } = props
      return h('div', { className: 'fh-footline-note' },
        h('span', null, t('footer.shell')),
        h('span', null, t('footer.readonly'))
      )
    }

    function MetricGrid(props) {
      const { metrics, t } = props
      return h('div', { className: 'fh-metrics' },
        metrics.map((m, i) => h('div', { className: 'fh-metric', key: (m.key || 'm') + ':' + i },
          h('span', null, m.label),
          h('b', null, fmtNumber(m.value), m.unit ? h('small', null, m.unit) : null),
          h('i', null,
            t('organ.metricSource', { source: m.source || props.fallbackSource || '？' }) +
            (m.updated_at ? ' · ' + t('organ.updated', { time: fmtTime(m.updated_at) }) : '')
          )
        ))
      )
    }

    function SubCard(props) {
      const { sub, status, t, onOpen } = props
      return h('button', { type: 'button', className: 'fh-card', 'data-s': status, onClick: onOpen },
        h('span', { className: 'fh-card-top' },
          h('span', { className: 'fh-card-id' }, sub.id),
          h(StatusPill, { status, t })
        ),
        h('span', { className: 'fh-card-name' }, sub.name),
        h('span', { className: 'fh-card-tag' }, sub.tag),
        h('span', { className: 'fh-card-desc' }, clipText(sub.desc, 78)),
        h('span', { className: 'fh-card-foot' },
          h('span', null, t('sub.eyebrow')),
          h('span', { className: 'fh-arrow' }, t('card.open'), h(Chevron))
        )
      )
    }

    function OrganCard(props) {
      const { organ, status, t, isZh, onOpen } = props
      return h('button', { type: 'button', className: 'fh-card', 'data-s': status, onClick: onOpen },
        h('span', { className: 'fh-card-top' },
          h('span', { className: 'fh-card-id' }, regionName(organ.region, isZh)),
          h(StatusPill, { status, t })
        ),
        h('span', { className: 'fh-card-name' }, dataName(organ, isZh)),
        h('span', { className: 'fh-card-tag' }, organ.id),
        h('span', { className: 'fh-card-desc' }, isZh ? organ.blurb : (organ.blurbEn || organ.blurb)),
        h('span', { className: 'fh-card-foot' },
          h('span', null, t('organ.eyebrow')),
          h('span', { className: 'fh-arrow' }, t('card.open'), h(Chevron))
        )
      )
    }

    function TransitionNotice(props) {
      const { result, t } = props
      if (!result || (result.phase !== 'invalid' && result.phase !== 'error')) return null
      const text = result.phase === 'invalid'
        ? t('error.adapterRejected', { detail: clipText(result.error || 'invalid', 120) })
        : t('source.error') + (result.error ? ' · ' + clipText(result.error, 120) : '')
      return h('div', { className: 'fh-transition-panel', role: 'status' }, text)
    }

    /* ── the entry stage (demo old-replay look) ────────────────────── */
    __CALL_CLIPS__
    const CLIPS = CALL_CLIPS.filter(c => c.demo).map(c => c.media)
    const CLIP_ORDER = ['idle', 'wave', 'seek', 'happy', 'eat', 'explore', 'sleep', 'uneasy'] // DEMO 视觉轮换（明确非 live）
    const READINGS = [
      { key: 'stage.reading.energy', v: 97, c: '#4ec8f2' },
      { key: 'stage.reading.safety', v: 92, c: '#56d8c2' },
      { key: 'stage.reading.sleep', v: 24, c: '#9aa7ff' },
      { key: 'stage.reading.headroom', v: 99, c: '#ffb463' },
    ]

    function HoloCapsule(props) {
      const { t } = props
      return h('div', { className: 'fh-capsule' },
        h('div', { className: 'fh-capsule-tag' }, h('i', { className: 'fh-capsule-dot', 'aria-hidden': 'true' }), t('stage.capsuleScan')),
        h('svg', { className: 'fh-capsule-svg', viewBox: '0 0 240 310', role: 'img', 'aria-label': t('stage.capsuleAlt'), focusable: 'false' },
          h('defs', null,
            h('linearGradient', { id: 'fhCapWall', x1: 0, y1: 0, x2: 1, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#2a8fc5', stopOpacity: 0.18 }),
              h('stop', { offset: '34%', stopColor: '#0a2a43', stopOpacity: 0.05 }),
              h('stop', { offset: '68%', stopColor: '#1a658f', stopOpacity: 0.13 }),
              h('stop', { offset: '100%', stopColor: '#041321', stopOpacity: 0.4 })
            ),
            h('linearGradient', { id: 'fhCapEdge', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#a8e4ff', stopOpacity: 0.66 }),
              h('stop', { offset: '42%', stopColor: '#418abc', stopOpacity: 0.22 }),
              h('stop', { offset: '100%', stopColor: '#8bdcff', stopOpacity: 0.56 })
            ),
            h('radialGradient', { id: 'fhCapFloor', cx: '50%', cy: '50%', r: '50%' },
              h('stop', { offset: '0%', stopColor: '#7fd4ff', stopOpacity: 0.32 }),
              h('stop', { offset: '52%', stopColor: '#2873a1', stopOpacity: 0.16 }),
              h('stop', { offset: '100%', stopColor: '#04101d', stopOpacity: 0 })
            ),
            h('radialGradient', { id: 'fhCapLid', cx: '50%', cy: '50%', r: '50%' },
              h('stop', { offset: '0%', stopColor: '#06111e', stopOpacity: 0.1 }),
              h('stop', { offset: '72%', stopColor: '#194a6c', stopOpacity: 0.22 }),
              h('stop', { offset: '100%', stopColor: '#71c8f3', stopOpacity: 0.18 })
            ),
            h('linearGradient', { id: 'fhCapGloss', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#c7f0ff', stopOpacity: 0.3 }),
              h('stop', { offset: '22%', stopColor: '#6ac9ff', stopOpacity: 0.02 }),
              h('stop', { offset: '100%', stopColor: '#8cdcff', stopOpacity: 0 })
            )
          ),
          h('ellipse', { cx: 120, cy: 286, rx: 96, ry: 20, fill: 'url(#fhCapFloor)', className: 'fh-cap-glow' }),
          h('path', { d: 'M48 70 C48 24 192 24 192 70 L192 240 C192 292 48 292 48 240 Z', fill: 'url(#fhCapWall)', stroke: 'url(#fhCapEdge)', strokeWidth: 1.2 }),
          h('path', { d: 'M60 84 C60 48 180 48 180 84 L180 232 C180 270 60 270 60 232 Z', fill: 'none', stroke: 'rgba(125,206,249,.2)', strokeWidth: 1 }),
          h('path', { d: 'M72 100 C72 76 168 76 168 100 L168 226 C168 256 72 256 72 226 Z', fill: 'none', stroke: 'rgba(129,209,250,.14)', strokeWidth: 1, strokeDasharray: '2 7' }),
          h('ellipse', { cx: 120, cy: 58, rx: 70, ry: 13, fill: 'url(#fhCapLid)', stroke: 'rgba(132,212,252,.55)', strokeWidth: 1.2 }),
          h('ellipse', { cx: 120, cy: 58, rx: 56, ry: 9.5, fill: 'none', stroke: 'rgba(130,211,250,.28)', strokeWidth: 1 }),
          h('ellipse', { cx: 120, cy: 58, rx: 36, ry: 6, fill: '#061322', fillOpacity: 0.72, stroke: 'rgba(140,217,251,.3)', strokeWidth: 1 }),
          h('ellipse', { cx: 120, cy: 282, rx: 78, ry: 16, fill: 'none', stroke: 'rgba(128,209,250,.48)', strokeWidth: 1.2 }),
          h('ellipse', { cx: 120, cy: 282, rx: 58, ry: 11, fill: 'none', stroke: 'rgba(137,218,252,.26)', strokeWidth: 1 }),
          h('path', { d: 'M62 98 C56 152 56 214 64 252', fill: 'none', stroke: 'url(#fhCapGloss)', strokeWidth: 4, strokeLinecap: 'round', opacity: 0.7 }),
          h('g', { className: 'fh-cap-brackets', fill: 'none', stroke: 'rgba(141,220,255,.7)', strokeWidth: 1.2 },
            h('path', { d: 'M28 72v-26h24' }),
            h('path', { d: 'M212 72v-26h-24' }),
            h('path', { d: 'M28 254v26h24' }),
            h('path', { d: 'M212 254v26h-24' })
          ),
          h('g', { className: 'fh-cap-ticks', fill: 'none', stroke: 'rgba(127,208,250,.42)', strokeWidth: 1 },
            h('path', { d: 'M34 104h8M34 128h5M34 152h8M34 176h5M34 200h8M34 224h5M34 248h8' }),
            h('path', { d: 'M206 104h-8M206 128h-5M206 152h-8M206 176h-5M206 200h-8M206 224h-5M206 248h-8' })
          ),
          h('g', { className: 'fh-cap-rotor' },
            h('circle', { cx: 120, cy: 170, r: 50, fill: 'none', stroke: 'rgba(130,210,251,.34)', strokeWidth: 1, strokeDasharray: '3 9' }),
            h('path', { d: 'M120 120 A50 50 0 0 1 170 170', fill: 'none', stroke: 'rgba(178,232,255,.82)', strokeWidth: 1.8, strokeLinecap: 'round' }),
            h('circle', { cx: 170, cy: 170, r: 3, fill: '#c6f0ff' })
          ),
          h('circle', { cx: 120, cy: 170, r: 26, fill: 'none', stroke: 'rgba(124,198,239,.45)', strokeWidth: 1 }),
          h('circle', { cx: 120, cy: 170, r: 16, fill: 'rgba(64,140,196,.16)', stroke: 'rgba(170,230,255,.7)', strokeWidth: 1.2 }),
          h('path', { d: 'M108 170c4-7 11-10 18-8 5 1 8 4 10 8-3 6-8 9-14 10-6 1-11-2-14-10Z', fill: 'rgba(175,232,255,.78)' }),
          h('circle', { cx: 114, cy: 169, r: 1.4, fill: '#06111e' }),
          h('rect', { x: 66, y: 100, width: 108, height: 2, rx: 1, fill: '#9be3ff', opacity: 0.6, className: 'fh-cap-scan' })
        ),
        h('div', { className: 'fh-capsule-foot' }, t('stage.capsuleTag'))
      )
    }

    function Stage(props) {
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, onReplay, onOpenSystem, onOpenOrgans, hidden,
        bgMode, veil, bgImage, lifetime, themeLight, organStates } = props
      const stageRef = useRef(null)
      const videoARef = useRef(null)
      const videoBRef = useRef(null)
      const [fullscreen, setFullscreen] = useState(false)
      const [step, setStep] = useState(0)
      const appliedStep = useRef(0)
      const [activeSlot, setActiveSlot] = useState('a')
      const [pendingSlot, setPendingSlot] = useState(null)
      const [slotClips, setSlotClips] = useState({ a: 0, b: 1 })
      const [now, setNow] = useState(() => Date.now())

      useEffect(() => {
        const onFs = () => setFullscreen(document.fullscreenElement === stageRef.current)
        document.addEventListener('fullscreenchange', onFs)
        return () => document.removeEventListener('fullscreenchange', onFs)
      }, [])

      useEffect(() => {
        if (!motionActive) return undefined
        const id = window.setTimeout(() => setStep(s => s + 1), 10000)
        return () => window.clearTimeout(id)
      }, [motionActive, step])

      useEffect(() => {
        if (step === 0 || appliedStep.current === step) return
        appliedStep.current = step
        const target = activeSlot === 'a' ? 'b' : 'a'
        setPendingSlot(target)
        setSlotClips(prev => Object.assign({}, prev, { [target]: CLIP_ORDER[step % CLIP_ORDER.length] }))
      }, [step])

      // Play the active clip while motion is allowed; pause in place (do not reseek) otherwise.
      useEffect(() => {
        const va = videoARef.current
        const vb = videoBRef.current
        const activeEl = activeSlot === 'a' ? va : vb
        if (!motionActive) {
          if (va) va.pause()
          if (vb) vb.pause()
          return
        }
        if (activeEl) {
          const p = activeEl.play()
          if (p && typeof p.catch === 'function') p.catch(() => {})
        }
        if (pendingSlot) {
          const pendEl = pendingSlot === 'a' ? va : vb
          if (pendEl && pendEl.readyState >= 2) {
            const p2 = pendEl.play()
            if (p2 && typeof p2.catch === 'function') p2.catch(() => {})
            setActiveSlot(pendingSlot)
            setPendingSlot(null)
          }
        }
      }, [motionActive, activeSlot, pendingSlot])

      const onSlotCanPlay = (slot) => {
        if (!motionActive || pendingSlot !== slot) return
        const el = slot === 'a' ? videoARef.current : videoBRef.current
        if (!el) return
        const p = el.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
        setActiveSlot(slot)
        setPendingSlot(null)
      }

      useEffect(() => {
        if (hidden === 'hidden') return undefined
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [hidden])

      const toggleFullscreen = useCallback(() => {
        const el = stageRef.current
        if (!el) return
        if (document.fullscreenElement) {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {})
        } else if (typeof el.requestFullscreen === 'function') {
          el.requestFullscreen().catch(() => {})
        }
      }, [])

      const lifeSeconds = lifetime
        ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs)
        : null
      const lifeText = lifetime ? formatLife(lifeSeconds, isZh) : '？'
      const lifeHint = lifetime
        ? (lifetime.kind === 'since' ? t('life.basisSince') : t('life.basisDuration'))
        : t('life.basisNone')
      const lifeLabel = lifetime && lifetime.kind === 'duration' ? t('life.accumLabel') : t('life.label')

      const bg = bgMode || 'space'
      const roomSrc = bg === 'local' ? (bgImage || null) : (bg === 'space' ? MEDIA.room : null)
      const sortedSystems = sortByStatus(SYSTEMS, s => systemStatus(s.id, organStates || {}))
      const stageClass = 'fh-stage fh-anim-fade' + (motionActive ? ' fh-motion-on' : '') + (themeLight ? ' fh-light-bg' : '')

      return h('section', {
        className: stageClass,
        ref: stageRef,
        'data-bg': bg,
        'aria-label': t('common.demoLong'),
      },
        roomSrc ? h('img', { className: 'fh-room', src: roomSrc, alt: '', 'aria-hidden': 'true' }) : null,
        h('div', { className: 'fh-veil', 'aria-hidden': 'true', style: { '--fh-veil-extra': String(Math.max(0, Math.min(80, veil == null ? 30 : veil)) / 100) } }),
        h('div', { className: 'fh-stars', 'aria-hidden': 'true' }),

        h('header', { className: 'fh-hudtop fh-anim-drop' },
          h('div', { className: 'fh-lifebrand' },
            h('div', { className: 'fh-eye', 'aria-hidden': 'true' }, h('i')),
            h('div', null,
              h('h1', null, t('stage.brand'), h('small', null, '550W')),
              h('p', null, t('stage.brandSub'))
            )
          ),
          h('div', { className: 'fh-sysname' },
            h('span', { className: 'fh-sys-tag' }, 'S1 — LIFE SUPPORT'),
            h('strong', null, isZh ? SYSTEMS[0].name : SYSTEMS[0].nameEn),
            h('span', { className: 'fh-sys-day' }, '// ' + t('common.demoLong'))
          ),
          h('div', { className: 'fh-hudright' },
            h('span', { className: 'fh-badge' }, h('i', { className: 'fh-badge-dot' }), t('common.demoLong')),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: onReplay, title: t('action.replay') }, t('action.replay')),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: onToggleMotion, disabled: prefersReduced, title: prefersReduced ? t('action.motionReduced') : '' }, prefersReduced ? t('action.motionReduced') : (motionOn ? t('action.motionPause') : t('action.motionPlay'))),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: toggleFullscreen }, fullscreen ? t('action.exitFullscreen') : t('action.fullscreen'))
          )
        ),

        h('div', { className: 'fh-strip fh-anim-drop', style: { '--i': 1 } },
          h('span', { className: 'fh-strip-flag', 'aria-hidden': 'true' }, t('stage.stripFlag')),
          h('div', { className: 'fh-cell' },
            h('span', null, t('stage.strip.load')),
            h('b', null, '1%', h('i', { className: 'fh-bar', 'aria-hidden': 'true' }, h('i', { style: { width: '3%' } })))
          ),
          h('div', { className: 'fh-cell' },
            h('span', null, t('stage.strip.memory')),
            h('b', null, '79', h('i', { className: 'fh-bar', 'aria-hidden': 'true' }, h('i', { style: { width: '96%' } })))
          ),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.actions')), h('b', null, '8')),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.milestones')), h('b', null, '？')),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.attachment')), h('b', { style: { fontSize: '12px', fontFamily: 'var(--fh-sans)', fontWeight: 600 } }, t('stage.val.attachment'))),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.stage')), h('b', null, 'L0'))
        ),

        h('div', { className: 'fh-main' },
          h('aside', { className: 'fh-left fh-anim-rise', style: { '--i': 1 }, 'aria-label': t('stage.block.system') },
            h('div', { className: 'fh-obs' },
              h('i', { className: 'fh-obs-dot', 'aria-hidden': 'true' }),
              h('div', null, h('b', null, t('stage.observer')), h('span', null, t('stage.observerSub')))
            ),
            h(HoloCapsule, { t }),
            h('div', { className: 'fh-block' },
              h('div', { className: 'fh-blockh' }, h('span', null, t('stage.block.system')), h('i', null, 'DEMO')),
              h('div', { className: 'fh-kpis' },
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.valence')), h('b', null, '？'), h('em', null, t('stage.kpi.valenceNote'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.memory')), h('b', null, '？'), h('em', null, t('stage.kpi.memoryUnit'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.actions')), h('b', null, '？'), h('em', null, t('stage.kpi.actionsUnit'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.milestones')), h('b', null, '7', h('em', null, '/ 13')))
              )
            )
          ),

          h('div', { className: 'fh-center' },
            h('div', { className: 'fh-art' },
              h('div', { className: 'fh-wm', 'aria-hidden': 'true' }, '550W'),
              h('div', { className: 'fh-ringwrap fh-anim-ring', 'aria-hidden': 'true' },
                h('svg', { className: 'fh-ring', viewBox: '0 0 800 800', focusable: 'false' },
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 292 }),
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 324 }),
                  h('circle', { className: 'fh-r-ticks', cx: 400, cy: 400, r: 340 }),
                  h('g', { className: 'fh-ring-rot' },
                    h('path', { className: 'fh-r-arc', d: 'M400 60 A340 340 0 0 1 695 218' }),
                    h('circle', { className: 'fh-r-dot', cx: 695, cy: 218, r: 3 }),
                    h('path', { className: 'fh-r-arc-soft', d: 'M700 420 A300 300 0 0 1 640 560' })
                  ),
                  h('g', { className: 'fh-ring-rot-rev' },
                    h('path', { className: 'fh-r-arc-soft', d: 'M400 740 A340 340 0 0 1 105 582' }),
                    h('path', { className: 'fh-r-arc', d: 'M170 150 A330 330 0 0 1 300 95' })
                  ),
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 228 })
                )
              ),
              h('span', { className: 'fh-wincode', 'aria-hidden': 'true' }, t('stage.windowCode')),
              h('i', { className: 'fh-scanline', 'aria-hidden': 'true' }),
              h('div', { className: 'fh-pethalo', 'aria-hidden': 'true' }),
              h('video', {
                ref: videoARef, className: 'fh-petvid' + (activeSlot === 'a' ? ' is-on' : ''), src: MEDIA.pet[CLIPS[slotClips.a]],
                muted: true, loop: true, playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1,
                onCanPlay: () => onSlotCanPlay('a'),
              }),
              h('video', {
                ref: videoBRef, className: 'fh-petvid' + (activeSlot === 'b' ? ' is-on' : ''), src: MEDIA.pet[CLIPS[slotClips.b]],
                muted: true, loop: true, playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1,
                onCanPlay: () => onSlotCanPlay('b'),
              })
            ),
            h('div', { className: 'fh-caption' },
              h('div', { className: 'fh-capname' },
                h('b', null, t('stage.caption.name')),
                h('span', { className: 'fh-demo-tag' }, t('common.demo')),
                h('span', { className: 'fh-capmood' }, t('stage.caption.mood'))
              ),
              h('div', { className: 'fh-capsub' }, t('stage.caption.sub')),
              h('div', { className: 'fh-capmeta' },
                h('span', null, t('stage.caption.metaMood')),
                h('span', null, t('stage.caption.metaLang'))
              )
            )
          ),

          h('aside', { className: 'fh-right fh-anim-rise', style: { '--i': 2 }, 'aria-label': t('stage.readings.title') },
            h('div', { className: 'fh-recog' },
              h('div', { className: 'fh-rechead' }, h('span', null, t('stage.recog.title')), h('i', null, 'DEMO')),
              h('div', { className: 'fh-orbrow' },
                h('div', { className: 'fh-orb', 'aria-hidden': 'true' },
                  h('svg', { viewBox: '0 0 120 120', focusable: 'false' },
                    h('g', { className: 'fh-orb-rot' },
                      h('circle', { className: 'fh-orbline', cx: 60, cy: 60, r: 51 }),
                      h('ellipse', { className: 'fh-orbline', cx: 60, cy: 60, rx: 52, ry: 20 }),
                      h('ellipse', { className: 'fh-orbline', cx: 60, cy: 60, rx: 22, ry: 52 }),
                      h('path', { className: 'fh-orbline', d: 'M15 47C34 58 86 74 106 63' }),
                      h('circle', { className: 'fh-orbdot', cx: 34, cy: 30, r: 1.4 }),
                      h('circle', { className: 'fh-orbdot', cx: 72, cy: 19, r: 1.1 }),
                      h('circle', { className: 'fh-orbdot', cx: 93, cy: 41, r: 1.5 }),
                      h('circle', { className: 'fh-orbdot', cx: 79, cy: 72, r: 1.2 }),
                      h('circle', { className: 'fh-orbdot', cx: 46, cy: 84, r: 1.4 }),
                      h('circle', { className: 'fh-orbdot', cx: 21, cy: 64, r: 1.1 })
                    )
                  )
                ),
                h('div', { className: 'fh-reclist' },
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.object')), h('b', null, t('stage.recog.objectValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.id')), h('b', null, t('stage.recog.idValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.state')), h('b', null, t('stage.recog.stateValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.attach')), h('b', null, t('stage.val.attachment'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.stage')), h('b', null, 'L0'))
                )
              )
            ),
            h('div', { className: 'fh-readings' },
              h('div', { className: 'fh-rechead' }, h('span', null, t('stage.readings.title')), h('i', null, t('stage.readings.now'))),
              READINGS.map(r => h('div', { className: 'fh-reading', key: r.key },
                h('div', { className: 'fh-reading-top' }, h('span', null, t(r.key)), h('b', null, r.v + '%')),
                h('div', { className: 'fh-readingtrack' }, h('i', { className: 'fh-readingfill', style: { '--v': r.v + '%', '--c': r.c } }))
              ))
            )
          )
        ),

        h('nav', { className: 'fh-dock fh-anim-rise', style: { '--i': 2 }, 'aria-label': t('stage.dock.label') },
          h('span', { className: 'fh-docklabel' }, t('stage.dock.label')),
          h('div', { className: 'fh-dockitems' },
            sortedSystems.map(s => h('button', {
              key: s.id, type: 'button', className: 'fh-dockchip',
              style: { '--c': s.color }, onClick: () => onOpenSystem(s.id),
              title: t('stage.enter', { name: dataName(s, isZh) }),
            },
              h('span', { className: 'fh-dockdot', 'aria-hidden': 'true' }),
              h('b', null, s.code),
              h('span', null, dataName(s, isZh)),
              h(Chevron, { className: 'fh-dockchev' })
            ))
          ),
          h('div', { className: 'fh-dockmore' },
            h('button', { type: 'button', onClick: onOpenOrgans }, t('stage.dock.organs'))
          )
        ),

        h('footer', { className: 'fh-hudfoot fh-anim-rise', style: { '--i': 3 } },
          h('div', { className: 'fh-clockbox' },
            h('div', { className: 'fh-clocklabel' }, lifeLabel),
            h('div', { className: 'fh-clock' + (lifetime ? '' : ' is-locked') }, lifeText),
            h('div', { className: 'fh-clockhint' }, lifeHint)
          ),
          h('div', { className: 'fh-footmeter' },
            h('div', { className: 'fh-footline' }, h('span', null, t('stage.footer.mem'), h('em', { className: 'fh-footdemo' }, 'DEMO')), h('b', null, t('stage.footer.memValue'))),
            h('div', { className: 'fh-foottrack' }, h('i', { style: { '--v': '99%' } }))
          ),
          h('div', { className: 'fh-footmeter' },
            h('div', { className: 'fh-footline' }, h('span', null, t('stage.footer.strength'), h('em', { className: 'fh-footdemo' }, 'DEMO')), h('b', null, t('stage.footer.strengthValue'))),
            h('div', { className: 'fh-foottrack' }, h('i', { style: { '--v': '68%' } }))
          )
        )
      )
    }

    /* ── level 1: one big system ───────────────────────────────────── */
    function SystemView(props) {
      const { sys, t, isZh, organStates, result, onBack, onHome, onOpenSubsystem, onOpenOrgan, headingRef } = props
      const subs = sortByStatus(SUBS_BY_SYS[sys.id] || [], sub => subsystemStatus(sub, organStates))
      const organs = sortByStatus(ORGANS_BY_SYS[sys.id] || [], organ => organStateOf(organStates, organ.id).status)
      const st = systemStatus(sys.id, organStates)
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, sys.code), t('system.eyebrow') + ' · ' + sys.tag),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, dataName(sys, isZh), h('small', null, sys.tag)),
            h('p', { className: 'fh-dsub' }, isZh ? sys.blurb : sys.blurbEn)
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: st, t }),
          h('span', null, t('system.coverage', { n: subs.length, m: organs.length })),
          result.phase === 'ready' && result.state && result.state.source
            ? h('span', { className: 'fh-statline' }, h('span', { className: 'fh-dot', style: { color: '#7ee8ae' } }), t('state.readingsFrom', { label: result.state.source.label }))
            : null,
          h('span', null, t('system.pick'))
        ),
        h(TransitionNotice, { result, t }),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('system.subsystems'), h('span', null, 'SUBSYSTEMS · ' + String(subs.length).padStart(2, '0'))),
            h('p', null, t('sub.statusLine'))
          ),
          h('div', { className: 'fh-grid' },
            subs.map(sub => h(SubCard, {
              key: sub.id, sub, t, status: subsystemStatus(sub, organStates),
              onOpen: () => onOpenSubsystem(sys.id, sub.id),
            }))
          )
        ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('system.organs'), h('span', null, 'ORGANS · ' + String(organs.length).padStart(2, '0')))
          ),
          h('div', { className: 'fh-grid fh-grid-organs' },
            organs.map(organ => h(OrganCard, {
              key: organ.id, organ, t, isZh, status: organStateOf(organStates, organ.id).status,
              onOpen: () => onOpenOrgan(organ.id),
            }))
          )
        ),
        st === 'locked' ? h('p', { className: 'fh-note' }, t('system.lockedNote')) : null,
        result.phase === 'none' ? h('div', { className: 'fh-transition-panel', role: 'status' },
          h('b', null, t('state.noAdapterTitle') + ' · '), t('state.noAdapterBody')) : null,
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ── level 2: one subsystem ────────────────────────────────────── */
    function SubsystemView(props) {
      const { sub, sys, t, isZh, organStates, result, onBack, onHome, onOpenOrgan, onOpenSubsystem, headingRef } = props
      const organs = sortByStatus(ORGANS_BY_SUB[sub.id] || [], organ => organStateOf(organStates, organ.id).status)
      const st = subsystemStatus(sub, organStates)
      const withMetrics = organs.map(o => ({ organ: o, state: organStateOf(organStates, o.id) })).filter(x => x.state.metrics.length > 0)
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, sub.id), t('sub.eyebrow') + ' · ' + sys.code + ' ' + dataName(sys, isZh)),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, sub.name),
            h('p', { className: 'fh-dsub' }, sub.desc)
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: st, t }),
          h('span', null, sub.tag),
          h('span', null, t('sub.statusLine'))
        ),
        h(TransitionNotice, { result, t }),
        h('div', { className: 'fh-two' },
          h('div', { className: 'fh-panel' },
            h('h3', null, t('sub.role')),
            h('p', null, sub.desc),
            h('dl', { className: 'fh-kv' },
              h('dt', null, 'SYSTEM'), h('dd', null, sys.code + ' · ' + dataName(sys, isZh)),
              h('dt', null, 'TAG'), h('dd', null, sub.tag),
              h('dt', null, 'ORGANS'), h('dd', null, organs.length ? organs.map(o => dataName(o, isZh)).join('、') : t('sub.noOrgans'))
            )
          ),
          h('div', { className: 'fh-panel' },
            h('h3', null, t('status.aggregate')),
            st === 'locked'
              ? h(LockIcon, { className: 'fh-lockmark' })
              : null,
            h('p', null, st === 'locked' ? t('sub.locked') : t('sub.mappedOrgans')),
            st !== 'locked' && withMetrics.length
              ? withMetrics.map(x => h('div', { key: x.organ.id },
                  h('p', { style: { marginTop: '8px', fontWeight: 600 } }, dataName(x.organ, isZh)),
                  h(MetricGrid, { metrics: x.state.metrics, t, fallbackSource: x.state.source })
                ))
              : null
          )
        ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' }, h('h2', null, t('sub.mappedOrgans'), h('span', null, 'ORGANS · ' + String(organs.length).padStart(2, '0')))),
          h('div', { className: 'fh-grid fh-grid-organs' },
            organs.length
              ? organs.map(o => h(OrganCard, { key: o.id, organ: o, t, isZh, status: organStateOf(organStates, o.id).status, onOpen: () => onOpenOrgan(o.id) }))
              : h('p', { className: 'fh-note' }, t('sub.noOrgans'))
          )
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ── level 3: one organ ────────────────────────────────────────── */
    function OrganView(props) {
      const { organ, t, isZh, organStates, result, onBack, onHome, onOpenSubsystem, headingRef } = props
      const state = organStateOf(organStates, organ.id)
      const mappedSubs = organ.covers.map(id => SUB_BY_ID[id]).filter(Boolean)
      const adapted = state.status !== 'locked'
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, organ.id), t('organ.eyebrow') + ' · ' + regionName(organ.region, isZh)),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, dataName(organ, isZh), h('small', null, isZh ? organ.nameEn : organ.name)),
            h('p', { className: 'fh-dsub' }, isZh ? organ.blurb : (organ.blurbEn || organ.blurb))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: state.status, t }),
          h('span', null, t('organ.region') + ' · ' + regionName(organ.region, isZh)),
          h('span', null, t('organ.covers') + ' · ' + organ.covers.join(' / ')),
          result.phase === 'ready' && result.state && result.state.generated_at
            ? h('span', null, t('state.generated', { time: fmtTime(result.state.generated_at) }))
            : null
        ),
        h(TransitionNotice, { result, t }),
        !adapted
          ? h('div', { className: 'fh-plain fh-lockedbox', role: 'status' },
              h(LockIcon, { className: 'fh-lockmark' }),
              h('h3', null, t('organ.lockedTitle')),
              h('p', null, t('organ.lockedBody')),
              h('p', { className: 'fh-note' }, t('organ.adapterHint'))
            )
          : h('div', { className: 'fh-panel' },
              h('h3', null, t('organ.metrics')),
              state.name ? h('p', null, state.name) : null,
              state.source ? h('p', { className: 'fh-note' }, t('organ.source') + ' · ' + state.source + (state.updated_at ? ' · ' + t('organ.updated', { time: fmtTime(state.updated_at) }) : '')) : null,
              state.metrics.length
                ? h(MetricGrid, { metrics: state.metrics, t, fallbackSource: state.source })
                : h('p', null, t('organ.noMetrics'))
            ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('organ.covers'), h('span', null, 'SUBSYSTEMS · ' + String(mappedSubs.length).padStart(2, '0'))),
            h('p', null, t('system.pick'))
          ),
          h('div', { className: 'fh-grid' },
            mappedSubs.map(sub => h(SubCard, {
              key: sub.id, sub, t, status: subsystemStatus(sub, organStates),
              onOpen: () => onOpenSubsystem(sub.sys, sub.id),
            }))
          )
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    const CONNECT_PROMPTS = {
      adapter: `# 任务：把我的鱼接入 Fisharium 大肥鱼状态面板

请只读接入，不修改 Fisharium 本体，不编造任何遥测或数字。

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。

1. 在当前 DSH 已安装插件里找 dsh-fisharium 与任何 fisharium-adapter 插件。列出 adapter 的 id、label、capability；如果已有能用的适配器，安装/启用它，打开「鱼境」，关掉顶栏「经典皮肤」，确认来源 chip 不是“经典皮肤 / 示例”，并告诉我它读的是什么来源。
2. 如果没有可用适配器：参考已安装的外部适配器插件（例如 fisharium-adapter-xiaocheng）的最小 bundle 形状，新建一个独立的 DSH client 插件；不要改 dsh-fisharium 源码。在 apply(ctx) 里等 window.Fisharium 出现后调用：
   window.Fisharium.registerAdapter({ id: 'external.<唯一名>', label: '<来源> · 只读', capability: 'fisharium.state.v1.2', read: async () => state })
   并用 ctx.effect cleanup 调返回值里的 unregister；不要留 interval。
3. 契约以本机 dsh-fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为准：只用 15 个规范器官 id、37 个规范小系统 id；缺失器官标 locked；不写 custom_organs、原始文本、HTML、URL 或 color。source.kind 按真实来源填（live/fixture/demo/replay）；没有数据就留空或 locked，不要编。
4. 完成后 node --check 并启用插件；回到鱼境（经典皮肤关）验收：来源 chip 是你的 label；缺失器官显示「未适配」或「？」。最后告诉我 adapter id、插件路径、启用/停用方式，以及哪些器官没有数据。

若我暂时没有自己的鱼，先不要做假 adapter；改成告诉我怎么先用「经典皮肤」看界面。`,
      file: `# 任务：用本地文件给 Fisharium 接一条只读的鱼

我的鱼状态文件（把下一行换成真实绝对路径；不知道就先问我，不要扫描硬盘）：
D:\\path\\to\\fish-state.json

请新建一个独立 DSH adapter 插件，不要改 dsh-fisharium 本体。

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。
- 以本机已安装 dsh-fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为契约，capability 用 fisharium.state.v1.2。
- 通过 window.Fisharium.registerAdapter({ id, label, capability, read }) 注册；用 ctx.effect 清理 unregister 和定时器。读文件若要用 Host 侧能力，请用只读方式，并把结果交给 client adapter，不要上传外网。
- 只读取这个文件，不修改它；source.kind 用 fixture / replay（除非它确实是实时源）；label 里不要放路径、token 或原文。若 JSON 不是 v1.2 形状，先列出字段映射给我确认，再做转换；缺失的器官写 locked，绝不编数据。
- 启用后回到「鱼境」关掉「经典皮肤」，确认来源 chip、有数据的器官、未适配和「？」空槽；文件更新后重新打开能读新快照。完成后报告 adapter id、文件路径、启停方法和没提供的器官。`,
      api: `# 任务：把已有养鱼服务接进 Fisharium（只读 API 桥接）

我的服务信息（先问我/我给出真实值后再写）：
- 接口基址：<我的服务主机名或本机端口（请补全；不要用示例地址发请求）>
- 读取方式：<GET / SSE / MQTT / 其它>
- 鉴权：<从环境变量或凭据库读取；不要写进源码，不要在对话或日志里显示 token>

请新建一个独立 DSH adapter 插件，不要改 dsh-fisharium 本体：

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。

- 先用只读请求探测；不要发送写操作、控制指令或删除请求。先跟我确认字段映射，再映射成 FishariumState v1.2（以本机 dsh-fisharium 的 STATE_CONTRACT.md 为准）。
- 通过 window.Fisharium.registerAdapter({ id:'external.<唯一名>', label:'<服务名> · 只读', capability:'fisharium.state.v1.2', read: async () => state }) 注册；用 ctx.effect 清理 unregister、abort 和定时器。
- 缺失的器官写 locked；缺字段不要编。source.kind 必须是真实来源（实时才写 live，否则 fixture/replay/demo）；label 和错误信息不含密钥、完整 URL 或原始响应。失败时让 Fisharium 显示读取失败，不要回退成旧 DEMO 数字。
- 完成后 node --check 并启用；回到鱼境关掉「经典皮肤」，确认来源 chip、读到的真值和未适配槽位。报告 adapter id、调用地址（脱敏）、启停和轮询方式。`,
      preview: `# 任务：先在 Fisharium 看预览，不接真实数据

1. 打开「鱼境」，点顶栏「经典皮肤」，确认来源 chip 是「经典皮肤 · 未接入（预览）」。这是原站旧回放外观，所有数字只显示「？」，不读 adapter，也不会卸载我已装的其他适配器。
2. 如果只是想看内置样例：设置里「加载内置示例数据（仅预览）」可以打开；它是合成样例，不是我的鱼；看完记得关闭。
3. 以后我的鱼接入后：关闭「经典皮肤」，再回到「接入你的鱼」复制对应养鱼方式的提示词。现在不要为我的鱼编造任何数据，也不要让预览数值看起来像实时遥测。预览模式本身不请求麦克风、摄像头，也不接通话或外置桥；要这些功能得另装 provider 并在界面里明确开启。`,
    }
    const GROUP_PROMPT = __GROUP_PROMPT__
    const CONNECT_METHODS = [
      { key: 'adapter', titleKey: 'connect.method.adapter.title', descKey: 'connect.method.adapter.desc', badgeKey: 'connect.badge.native' },
      { key: 'file', titleKey: 'connect.method.file.title', descKey: 'connect.method.file.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'api', titleKey: 'connect.method.api.title', descKey: 'connect.method.api.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'preview', titleKey: 'connect.method.preview.title', descKey: 'connect.method.preview.desc', badgeKey: 'connect.badge.native' },
    ]

    function ConnectView(props) {
      const { t, isZh, adapters, defaultMode, exampleOn, onBack, onHome, headingRef, sampleActive, onTrySample, onExitSample } = props
      const [method, setMethod] = useState('adapter')
      const [copyState, setCopyState] = useState('')
      const [guide, setGuide] = useState(!!props.have)
      const tr = (zh,en) => isZh ? zh : en
      const prompt = guide ? CONNECT_PROMPTS[method] : GROUP_PROMPT
      const changeGuide = next => { setGuide(next); setCopyState('') }
      const adapterNames = Array.isArray(adapters) ? adapters.map(a => a.label || a.id).slice(0, 4) : []
      const copyPrompt = () => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(prompt).then(() => setCopyState('copied')).catch(() => setCopyState('failed'))
          } else setCopyState('failed')
        } catch (e) { setCopyState('failed') }
      }
      const button = (label, onClick, attrs) => h('button', { type:'button', onClick, ...attrs }, label)
      const status = [defaultMode && t('connect.status.defaultOn'), exampleOn && t('connect.status.exampleOn'), ...adapterNames].filter(Boolean).join(' · ')
      return h('section', { className: 'fh-connect-view' },
        h('main', { className:'access' },
          guide ? button(tr('返回','Back'), () => changeGuide(false), {className:'fh-connect-restart'})
            : !props.firstRun && button(t('action.back'), onBack),
          h('h1', { tabIndex:-1, ref:headingRef }, t('connect.open')),
          sampleActive ? h('div', {className:'access-glass'},
            h('h2', null, t('connect.sample.activeTitle')), h('p', null, t('connect.sample.activeBody')),
            button(t('connect.sample.continue'), onHome, {className:'primary'}),
            button(t('connect.sample.exit'), () => { onExitSample(); changeGuide(false) })
          ) : h(React.Fragment, null,
            h('p', {role:'status'}, status || (guide ? tr('选择接入方式，复制对应的提示词。','Choose a source and copy its prompt.')
              : tr('让 DSH 帮你接入已有的鱼。','Use DSH to connect your fish.'))),
            h('div', {className:'access-glass'},
              guide ? h('div', { className:'fh-connect-methods', role:'tablist', 'aria-label':t('connect.ways.title') },
                CONNECT_METHODS.map((m,i) => h('button', {
                  tabIndex: m.key === method ? 0 : -1,
                  onKeyDown: e => {
                    const n = CONNECT_METHODS.length
                    const index = {ArrowRight:(i+1)%n, ArrowLeft:(i+n-1)%n, Home:0, End:n-1}[e.key]
                    if (!Number.isInteger(index)) return
                    e.preventDefault()
                    const tab = e.currentTarget.parentElement.children[index]
                    tab.focus()
                    tab.click()
                  },
                  key: m.key, type: 'button', role: 'tab', 'aria-selected': m.key === method,
                  className: 'fh-connect-method' + (m.key === method ? ' on' : ''), onClick: () => { setMethod(m.key); setCopyState('') },
                }, tr(['适配器','文件','接口','预览'][i],['Adapter','File','API','Preview'][i]))))
                : h('p', null, tr('把提示词发给你的 DSH，它会读取你养着的鱼，并在你授权后帮你配置通话。','Send this prompt to DSH. It will read your fish and help set up calls with your permission.')),
              guide && h('p',null,t(CONNECT_METHODS.find(m=>m.key===method).descKey)),
              button(copyState === 'copied' ? t('connect.prompt.copied') : tr('复制提示词','Copy prompt'), copyPrompt, {className:'primary fh-connect-copy'}),
              copyState === 'failed' && h('p',{role:'alert'}, t('connect.prompt.failed')),
              h('details',{key:method + guide + copyState,open:copyState==='failed'},
                h('summary',null,tr('查看提示词','View prompt')),
                h('pre', { className: 'fh-connect-prompt', tabIndex: 0, 'aria-label': t('connect.prompt.title') }, prompt))),
            guide ? h('details', { className: 'fh-connect-extra', key:'bridges' },
              h('summary',null,t('connect.extra.title')),
              h('p',null,t('connect.extra.note')),h('p',null,t('connect.extra.voice')),h('p',null,t('connect.extra.mic')),
              h('p',null,t('connect.extra.camera')),h('p',null,t('connect.extra.own')),h(SnapshotButton,{choose:props.choose}))
              : h('details', {className:'access-other'},
                h('summary',null,tr('其他方式','Other options')),
                props.onNewborn ? button(tr('从新生大肥鱼开始','Start with a newborn'), props.onNewborn, {'data-connect-choice':'newborn'})
                  : h('p',null,tr('预览版不提供新生鱼运行时。','The newborn runtime is unavailable in preview.')),
                h(SnapshotButton,{choose:props.choose}),
                button(props.resume ? tr('继续旧版规则鱼','Resume legacy fish') : tr('旧版规则鱼','Legacy fish'), props.onLegacy, {'data-connect-choice':'legacy'}),
                button(tr('手动接入已有的鱼','Manual setup'), () => changeGuide(true), {'data-connect-choice':'have', title:t('connect.start.haveDesc')}),
                button(tr('查看本地示例','Preview local sample'),onTrySample,{'data-connect-choice':'sample',title:t('connect.start.sampleDesc')}))
          )))
    }

    /* ── 15-organ index ────────────────────────────────────────────── */
    function OrgansView(props) {
      const { t, isZh, organStates, result, onBack, onHome, onOpenOrgan, headingRef } = props
      const regionIds = Object.keys(REGIONS)
      const unlockedCount = ORGANS.filter(o => organStateOf(organStates, o.id).status !== 'locked').length
      return h('section', { className: 'fh-detail fh-organs-index' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, '15'), t('organs.eyebrow')),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, t('organs.title')),
            h('p', { className: 'fh-dsub' }, t('organs.note'))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h(TransitionNotice, { result, t }),
        h('div', { className: 'fh-meta-row' }, h('span', null, t('organs.count', { n: unlockedCount, m: 15 - unlockedCount }))),
        regionIds.map(rid => {
          const organs = sortByStatus(ORGANS.filter(o => o.region === rid), organ => organStateOf(organStates, organ.id).status)
          if (!organs.length) return null
          return h('section', { className: 'fh-section', key: rid },
            h('div', { className: 'fh-section-head' },
              h('h2', null, isZh ? REGIONS[rid].zh : REGIONS[rid].en, h('span', null, rid)),
              h('p', null, String(organs.length).padStart(2, '0'))
            ),
            h('div', { className: 'fh-grid fh-grid-organs' },
              organs.map(organ => h(OrganCard, {
                key: organ.id, organ, t, isZh, status: organStateOf(organStates, organ.id).status,
                onOpen: () => onOpenOrgan(organ.id),
              }))
            )
          )
        }),
        result.phase === 'none' ? h('div', { className: 'fh-transition-panel', role: 'status' },
          h('b', null, t('state.noAdapterTitle') + ' · '), t('state.noAdapterBody')) : null,
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ══════════════════════════════════════════════════════════════════
       v0.2 — direct port of the original site's visual layer.
       Markup / class names / SVG / charts follow view/index.html,
       view/panel.css and view/panel-life.css (project-owned MIT visual code).
       The React wrapper only binds Fisharium state; no global DOM side effects.
       ══════════════════════════════════════════════════════════════════ */
    const SYS_META2 = {
      S1: { name: '生命底盘', en: 'LIFE SUPPORT' },
      S2: { name: '预测与感知', en: 'PREDICT & SENSE' },
      S3: { name: '调制与情感', en: 'MODULATE & AFFECT' },
      S4: { name: '注意与意识舞台', en: 'ATTENTION & STAGE' },
      S5: { name: '记忆与自我', en: 'MEMORY & SELF' },
      S6: { name: '动机·价值·行动', en: 'MOTIVE · VALUE · ACT' },
      S7: { name: '社会与成长', en: 'SOCIAL & GROWTH' },
    }
    const SYS_COLORS2 = { S1: '#E0584A', S2: '#4FC7B0', S3: '#E56F9A', S4: '#79D7FF', S5: '#9B8CE8', S6: '#FF8B4D', S7: '#E9C46A' }
    const OV_VIZ = {
      '1.1': 'radar', '1.2': 'wave', '1.3': 'wave', '1.4': 'gauge', '1.5': 'bars',
      '2.1': 'bars', '2.2': 'wave', '2.3': 'field', '2.4': 'field', '2.5': 'wave',
      '3.1': 'radar', '3.2': 'field', '3.3': 'bars', '3.4': 'wave',
      '4.1': 'gauge', '4.2': 'field', '4.3': 'bars', '4.4': 'gauge', '4.5': 'wave',
      '5.1': 'lattice', '5.2': 'bars', '5.3': 'radar', '5.4': 'wave', '5.5': 'gauge', '5.6': 'steps',
      '6.1': 'bars', '6.2': 'wave', '6.3': 'steps', '6.4': 'radar', '6.5': 'gauge',
      '7.1': 'gauge', '7.2': 'bars', '7.3': 'field', '7.4': 'wave', '7.5': 'steps', '7.6': 'bars', '7.7': 'wave',
    }
    const DEMO_STATE_ROWS = [
      ['stage.rows.language', 'L0'],
      ['stage.rows.vocab', '0'],
      ['stage.rows.lexicon', '0'],
      ['stage.rows.encoded', '80'],
      ['stage.rows.reconsolidated', '6'],
      ['stage.rows.meanStrength', '68%'],
      ['stage.rows.sleep', 'sleep'],
      ['stage.rows.lastAction', 'lastAction'],
      ['stage.rows.attachment', 'attachment'],
      ['stage.rows.mode', 'mode'],
    ]
    const DEMO_READINGS2 = [
      ['stage.reading.energy', 97, '#59c3ff'],
      ['stage.reading.safety', 92, '#54d3bc'],
      ['stage.reading.sleep', 24, '#8fa8ff'],
      ['stage.reading.headroom', 99, '#ffb454'],
    ]

    function escHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    }
    function hexToRgbStr(hex) {
      const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
      if (!m) return '121, 215, 255'
      return parseInt(m[1], 16) + ', ' + parseInt(m[2], 16) + ', ' + parseInt(m[3], 16)
    }
    function demoRowValue(v, t) {
      if (v === 'sleep') return t('stage.val.sleepAwake')
      if (v === 'lastAction') return t('stage.val.lastAction')
      if (v === 'attachment') return t('stage.val.attachment')
      if (v === 'mode') return t('stage.val.mode')
      return v
    }
    // default / DEMO preview must not invent numbers: any numeric value
    // becomes a full-width question mark (mystery, not fake telemetry).
    function demoMaskValue(v) { return /[0-9]/.test(String(v == null ? '' : v)) ? '？' : v }

    const CAPSULE_SVG = `<svg class="cap-svg" viewBox="0 0 460 800" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="fh-capWall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a8fc5" stop-opacity=".16"/><stop offset="34%" stop-color="#0a2a43" stop-opacity=".04"/>
          <stop offset="68%" stop-color="#1a658f" stop-opacity=".12"/><stop offset="100%" stop-color="#041321" stop-opacity=".34"/>
        </linearGradient>
        <linearGradient id="fh-capEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a8e4ff" stop-opacity=".62"/><stop offset="42%" stop-color="#418abc" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#8bdcff" stop-opacity=".52"/>
        </linearGradient>
        <radialGradient id="fh-capFloor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#7fd4ff" stop-opacity=".30"/><stop offset="52%" stop-color="#2873a1" stop-opacity=".16"/>
          <stop offset="100%" stop-color="#04101d" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fh-capLid" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#06111e" stop-opacity=".1"/><stop offset="72%" stop-color="#194a6c" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#71c8f3" stop-opacity=".18"/>
        </radialGradient>
        <linearGradient id="fh-capGloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c7f0ff" stop-opacity=".28"/><stop offset="22%" stop-color="#6ac9ff" stop-opacity=".02"/>
          <stop offset="100%" stop-color="#8cdcff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <ellipse cx="230" cy="716" rx="172" ry="48" fill="url(#fh-capFloor)"/>
      <path d="M66 112 C66 54 394 54 394 112 L394 580 C394 708 66 708 66 580 Z" fill="url(#fh-capWall)" stroke="url(#fh-capEdge)" stroke-width="1.3"/>
      <path d="M88 128 C88 82 372 82 372 128 L372 570 C372 682 88 682 88 570 Z" fill="none" stroke="rgba(125,206,249,.17)" stroke-width="1"/>
      <path d="M110 152 C110 126 350 126 350 152 L350 562 C350 648 110 648 110 562 Z" fill="none" stroke="rgba(129,209,250,.09)" stroke-width="1" stroke-dasharray="2 7"/>
      <ellipse cx="230" cy="93" rx="148" ry="30" fill="url(#fh-capLid)" stroke="rgba(132,212,252,.50)" stroke-width="1.4"/>
      <ellipse cx="230" cy="93" rx="118" ry="22" fill="none" stroke="rgba(130,211,250,.26)" stroke-width="1"/>
      <ellipse cx="230" cy="93" rx="78" ry="14" fill="#061322" fill-opacity=".72" stroke="rgba(140,217,251,.28)" stroke-width="1"/>
      <ellipse cx="230" cy="714" rx="156" ry="39" fill="none" stroke="rgba(128,209,250,.46)" stroke-width="1.5"/>
      <ellipse cx="230" cy="714" rx="119" ry="28" fill="none" stroke="rgba(137,218,252,.28)" stroke-width="1"/>
      <ellipse cx="230" cy="714" rx="78" ry="18" fill="url(#fh-capLid)" stroke="rgba(158,226,255,.33)" stroke-width="1"/>
      <path d="M90 152 C78 280 78 480 92 618" fill="none" stroke="url(#fh-capGloss)" stroke-width="5" stroke-linecap="round" opacity=".72"/>
      <path d="M124 119 C153 107 306 107 336 119" fill="none" stroke="rgba(195,238,255,.48)" stroke-width="1.5" stroke-linecap="round"/>
      <g class="cap-measure" fill="none" stroke="rgba(127,208,250,.34)" stroke-width="1">
        <path d="M37 168h12M37 198h8M37 228h12M37 258h8M37 288h12M37 318h8M37 348h12M37 378h8M37 408h12M37 438h8M37 468h12M37 498h8M37 528h12M37 558h8M37 588h12M37 618h8"/>
        <path d="M423 168h-12M423 198h-8M423 228h-12M423 258h-8M423 288h-12M423 318h-8M423 348h-12M423 378h-8M423 408h-12M423 438h-8M423 468h-12M423 498h-8M423 528h-12M423 558h-8M423 588h-12M423 618h-8"/>
        <path d="M54 132v498M406 132v498" opacity=".40"/>
      </g>
      <g class="cap-corner" fill="none" stroke="rgba(141,220,255,.74)" stroke-width="1.4">
        <path d="M28 158v-32h32M432 158v-32h-32M28 650v32h32M432 650v32h-32"/>
      </g>
      <path d="M133 714h194" stroke="rgba(137,221,255,.22)" stroke-width="1" stroke-dasharray="3 8"/>
      <g class="cap-bars" fill="rgba(130,220,255,.22)">
        <rect x="173" y="748" width="22" height="4"/><rect x="201" y="748" width="34" height="4"/><rect x="241" y="748" width="14" height="4"/><rect x="261" y="748" width="26" height="4"/>
      </g>
    </svg>`

    // Shared dual-video crossfade hook (8 HD dsh-pet clips). Pausing freezes the current frame.
    const PET_ONESHOT = new Set(CALL_CLIPS.filter(c => c.pulse).map(c => c.media))
    const ROOM_ONESHOT = new Set(CALL_CLIPS.filter(c => !c.loop).map(c => c.media))
    const CAMERA_PRESENCE_EMPTY = { visible: false, nearness: '', light: '', motion: false, centered: false, mode: 'none' }
    function petBaseClip(result) {
      const state = result && result.state ? result.state : null
      if (!state) return 'idle'
      const readouts = state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const rows = Array.isArray(readouts.rows) ? readouts.rows : []
      if (rows.some(r => r && r.enum === 'asleep')) return 'sleep'
      const bars = Array.isArray(readouts.bars) ? readouts.bars : []
      const low = bars.find(b => b && typeof b.key === 'string' && /^(energy|stamina|health)$/i.test(b.key) && typeof b.pct === 'number' && b.pct <= 20)
      if (low) return 'uneasy'
      return 'idle'
    }
    function petMemoryMark(state) {
      if (!state || !Array.isArray(state.organs)) return null
      let total = 0
      let seen = false
      for (const organ of state.organs) {
        if (!organ || organ.id !== 'memory_vault' || !Array.isArray(organ.metrics)) continue
        for (const metric of organ.metrics) {
          if (metric && typeof metric.key === 'string' && /(episodic_items|memory_items|episodic_count)$/i.test(metric.key) && typeof metric.value === 'number') { total += metric.value; seen = true }
        }
      }
      return seen ? total : null
    }

    function usePetClips(motionActive, desiredClip, onEnded) {
      const videoARef = useRef(null)
      const videoBRef = useRef(null)
      const [slotClips, setSlotClips] = useState(() => ({ a: desiredClip || 'idle', b: desiredClip || 'idle' }))
      const [activeSlot, setActiveSlot] = useState('a')
      const [pendingSlot, setPendingSlot] = useState(null)
      const loadedClipsRef = useRef({ a: null, b: null })
      const onEndedRef = useRef(onEnded)
      onEndedRef.current = onEnded

      useEffect(() => {
        if (!desiredClip) return
        const current = activeSlot === 'a' ? slotClips.a : slotClips.b
        if (desiredClip === current) {
          if (pendingSlot) setPendingSlot(null)
          return
        }
        const target = activeSlot === 'a' ? 'b' : 'a'
        const targetEl = target === 'a' ? videoARef.current : videoBRef.current
        if (slotClips[target] !== desiredClip) {
          // The outgoing Room frame can still be visible if decoding was slow.
          // Keep it intact until the actual opacity fade has finished.
          let frame
          function prepare() {
            if (motionActive && targetEl?.classList.contains('fh-room-vid') && Number(getComputedStyle(targetEl).opacity) > 0) {
              frame = requestAnimationFrame(prepare)
              return
            }
            loadedClipsRef.current[target] = null
            setSlotClips(prev => prev[target] === desiredClip ? prev : Object.assign({}, prev, { [target]: desiredClip }))
            setPendingSlot(target)
          }
          prepare()
          return () => cancelAnimationFrame(frame)
        }
        if (targetEl && targetEl.readyState >= 2 && loadedClipsRef.current[target] === desiredClip) {
          const previous = activeSlot === 'a' ? videoARef.current : videoBRef.current
          // A cached one-shot must decode its first frame again before fading in.
          if (ROOM_ONESHOT.has(desiredClip) && targetEl.currentTime > 0) {
            try {
              targetEl.currentTime = 0
              loadedClipsRef.current[target] = null
              setPendingSlot(target)
              return
            } catch (e) {}
          }
          if (previous) previous.pause()
          setActiveSlot(target)
          setPendingSlot(null)
          if (motionActive) { const play = targetEl.play(); if (play && typeof play.catch === 'function') play.catch(() => {}) }
        } else if (pendingSlot !== target) {
          setPendingSlot(target)
        }
      }, [desiredClip, activeSlot, slotClips.a, slotClips.b, pendingSlot, motionActive])

      useEffect(() => {
        const va = videoARef.current
        const vb = videoBRef.current
        if (!va || !vb) return
        if (!motionActive) { va.pause(); vb.pause(); return }
        const activeEl = activeSlot === 'a' ? va : vb
        if (activeEl && !activeEl.ended && activeEl.readyState >= 2) { const play = activeEl.play(); if (play && typeof play.catch === 'function') play.catch(() => {}) }
      }, [motionActive, activeSlot, slotClips.a, slotClips.b])

      const onSlotCanPlay = (slot) => {
        const el = slot === 'a' ? videoARef.current : videoBRef.current
        if (!el || el.readyState < 2 || el.currentSrc !== el.src) return
        // canplay is the only proof this slot has decoded the clip that is in
        // slotClips now. Never trust the old clip's readyState after a src swap:
        // otherwise the first frame of the new shot can be the previous shot's
        // far/near image (a one-frame flash at approach/withdraw handoff).
        loadedClipsRef.current[slot] = slot === 'a' ? slotClips.a : slotClips.b
        if (pendingSlot === slot && slotClips[slot] !== desiredClip) return
        if (!motionActive) {
          if (pendingSlot === slot) { setActiveSlot(slot); setPendingSlot(null) }
          return
        }
        if (pendingSlot === slot) {
          const previous = activeSlot === 'a' ? videoARef.current : videoBRef.current
          if (previous && previous !== el) previous.pause()
          const play = el.play(); if (play && typeof play.catch === 'function') play.catch(() => {})
          setActiveSlot(slot)
          setPendingSlot(null)
        } else if (slot === activeSlot && el.readyState >= 2) {
          const play = el.play(); if (play && typeof play.catch === 'function') play.catch(() => {})
        }
      }
      const onSlotEnded = (slot) => {
        if (slot !== activeSlot) return
        const ended = activeSlot === 'a' ? slotClips.a : slotClips.b
        if ((PET_ONESHOT.has(ended) || ROOM_ONESHOT.has(ended)) && typeof onEndedRef.current === 'function') onEndedRef.current(ended)
      }
      return { videoARef, videoBRef, activeSlot, slotClips, onSlotCanPlay, onSlotEnded }
    }

    function NeutralAvatar(props) {
      const label = props.label || '未提供形象素材'
      const nameText = props.name || '？'
      const initial = Array.from(String(nameText).trim())[0] || '？'
      return h('div', { className: 'fh-avatar-void', role: 'img', 'aria-label': label },
        h('div', { className: 'fh-avatar-core', 'aria-hidden': 'true' },
          h('span', { className: 'fh-avatar-initial' }, initial),
          h('small', null, 'NO-SRC')
        ),
        h('div', { className: 'fh-avatar-caption' }, label, h('small', null, nameText))
      )
    }

    function fmtCallClock(seconds) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0))
      const m = Math.floor(total / 60)
      const s = total % 60
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
    }

    // Built-in LOCAL MOCK: off by default. It exercises the UI/state path only;
    // it never claims to be a real provider, an LLM or a voice channel.
    function createCallMockProvider() {
      let active = false
      let session = null
      const timers = new Set()
      const later = (ms, fn) => {
        const id = window.setTimeout(() => { timers.delete(id); if (active) fn() }, ms)
        timers.add(id)
      }
      const emit = (kind, payload) => { if (active && session && typeof session.emit === 'function') session.emit(kind, payload) }
      return {
        id: 'fisharium.call.mock',
        label: 'LOCAL MOCK · 非真实通话/未接大模型',
        contract: 'fisharium.call.v1',
        capabilities: { audioIn: false, audioOut: false, videoIn: false, videoOut: false, text: true, captions: true },
        start(nextSession) {
          if (active) return
          active = true
          session = nextSession
          emit('state', { state: 'connecting' })
          later(260, () => emit('state', { state: 'connected' }))
          later(520, () => emit('caption', { role: 'system', text: 'LOCAL MOCK · 只验证接通/字幕/挂断；不接大模型，也不发送语音。', final: true, ts: Date.now() }))
        },
        stop() {
          active = false
          for (const id of timers) window.clearTimeout(id)
          timers.clear()
          session = null
        },
        sendText(text) {
          if (!active) throw new Error('LOCAL MOCK is not active')
          emit('caption', { role: 'user', text: String(text), final: true, ts: Date.now() })
          later(180, () => emit('caption', { role: 'peer', text: 'LOCAL MOCK · 收到：' + String(text), final: true, ts: Date.now() }))
        },
        setMuted() {},
      }
    }

    function CallView(props) {
      const { t, isZh, callProviders, onOpenConnect, embedded, onLiveSubtitle, compact } = props
      const [selectedId, setSelectedId] = useState(null)
      const [mockOn, setMockOn] = useState(false)
      const mock = useMemo(() => createCallMockProvider(), [])
      const providers = Array.isArray(callProviders) ? callProviders.slice() : []
      const allProviders = mockOn ? providers.concat([mock]) : providers
      const activeProvider = allProviders.find(p => p.id === selectedId) || allProviders[0] || null
      const providerIds = allProviders.map(p => p.id).join('|')
      const caps = activeProvider && activeProvider.capabilities && typeof activeProvider.capabilities === 'object' ? activeProvider.capabilities : {}

      const [phase, setPhase] = useState('idle')
      const [captions, setCaptions] = useState([])
      const [muted, setMuted] = useState(false)
      const [outputMuted, setOutputMuted] = useState(false)
      const [textOpen, setTextOpen] = useState(false)
      const [talking, setTalking] = useState(false)
      const [draft, setDraft] = useState('')
      const [micIssue, setMicIssue] = useState(null)
      const [callError, setCallError] = useState(null)
      const [audioError, setAudioError] = useState(null)
      const [now, setNow] = useState(0)

      const localStreamRef = useRef(null)
      const sessionRef = useRef(null)
      const generationRef = useRef(0)
      const connectedAtRef = useRef(null)
      const audioCtxRef = useRef(null)
      const remoteAudioRef = useRef(null)
      const [handsFree,setHandsFree] = useState(false)
      const [playing,setPlaying] = useState(false)
      const [action,setAction] = useState(null)
      const [queued,setQueued] = useState(false)
      const inputBar = useRef(null), outputBar = useRef(null)
      const inputFrame = useRef(0)
      const [offline,setOffline] = useState(()=>navigator.onLine===false)
      useEffect(()=>{
        const update = ()=>setOffline(navigator.onLine===false)
        window.addEventListener('online',update)
        window.addEventListener('offline',update)
        return ()=>{
          window.removeEventListener('online',update)
          window.removeEventListener('offline',update)
        }
      },[])
      const meter = (ref,rms) => {
        if (ref.current) ref.current.style.transform = 'scaleX(' + Math.min(1,Math.max(0,rms*5)) + ')'
      }
      const outputMutedRef = useRef(false)
      const startingRef = useRef(false)

      const inCall = phase === 'requesting' || phase === 'connecting' || phase === 'connected' || phase === 'speaking' || phase === 'listening' || phase === 'thinking'
      const callConnected = phase === 'connected' || phase === 'speaking' || phase === 'listening' || phase === 'thinking'
      const canUseText = !!(activeProvider && caps.text === true)
      const canUseAudioIn = !!(activeProvider && caps.audioIn === true)
      const canPushToTalk = !!(activeProvider && caps.audioIn === true && activeProvider.pushToTalk === true && typeof activeProvider.beginTalk === 'function' && typeof activeProvider.endTalk === 'function')
      const isMock = !!(activeProvider && activeProvider.id === 'fisharium.call.mock')

      const releaseStream = stream => stream?.getTracks?.().forEach(track => track.stop())
      const clearAudio = useCallback(active => {
        if (!active) return
        active.hints.reset()
        setAction(null)
        active.dispose?.()
        for (const item of active.queue) {
          if (item.turnId != null) active.cancelled.add(item.turnId)
          releaseStream(item.stream)
        }
        clearTimeout(active.reorder)
        active.queue.length = 0
        setQueued(false)
        setPlaying(false)
        meter(outputBar,0)
      }, [])

      const enqueue = useCallback((active,item) => {
        const {queue,provider} = active
        if (!item.blob && !item.stream) return
        const ordered = Number.isInteger(item.seq)
        const key = JSON.stringify([item.turnId,item.seq])
        if (active.cancelled.has(item.turnId) || (ordered && item.turnId != null && active.seen.has(key))) {
          if (!queue.some(q=>q.stream === item.stream)) releaseStream(item.stream)
          return
        }
        if (ordered && item.turnId != null) active.seen.add(key)
        const index = queue.findIndex((q,i) => (i>0 || !active.dispose) && q.turnId === item.turnId && q.seq > item.seq)
        queue.splice(index<0 ? queue.length : index,0,item)
        if (queue.length !== 1) return
        setAction(null)
        setQueued(true)
        provider.onPlayback?.('started')
        function playNext() {
          if (sessionRef.current !== active) return
          const part = queue[0]
          if (!part) {
            setQueued(false)
            provider.onPlayback?.('ended')
            return
          }
          const el = remoteAudioRef.current = new Audio()
          let url, raf, source, analyser
          const dispose = active.dispose = () => {
            active.dispose = null
            el.onplaying = el.onended = el.onerror = el.onwaiting = el.onpause = null
            el.pause()
            cancelAnimationFrame(raf)
            source?.disconnect()
            analyser?.disconnect()
            el.srcObject = null
            el.removeAttribute('src')
            el.load()
            if (url) URL.revokeObjectURL(url)
            remoteAudioRef.current = null
            setPlaying(false)
            meter(outputBar,0)
          }
          const finish = error => {
            if (active.dispose !== dispose) return
            dispose()
            queue.shift()
            const ticket = active.hints.finish(part.turnId, error, !queue.length, outputMutedRef.current)
            if (ticket) setAction(ticket)
            releaseStream(part.stream)
            if (error) setAudioError(String(error.message || '音频播放失败'))
            playNext()
          }
          el.onplaying = () => { if (!el.muted) active.hints.audible(); setPlaying(true); provider.onPlayback?.('playing') }
          el.onwaiting = el.onpause = () => { setPlaying(false); meter(outputBar,0) }
          el.onended = () => finish()
          el.onerror = () => finish(el.error || true)
          try {
            el.muted = outputMutedRef.current
            if (part.stream) el.srcObject = part.stream
            else el.src = url = URL.createObjectURL(part.blob)
            const ctx = audioCtxRef.current
            if (ctx?.state === 'running' && ctx.createMediaElementSource) {
              analyser = ctx.createAnalyser()
              source = ctx.createMediaElementSource(el)
              source.connect(analyser).connect(ctx.destination)
              const buf = new Float32Array(analyser.fftSize)
              function read() {
                analyser.getFloatTimeDomainData(buf)
                let sum = 0
                for (const v of buf) sum += v*v
                meter(outputBar,el.muted || el.paused ? 0 : Math.sqrt(sum/buf.length))
                raf = requestAnimationFrame(read)
              }
              read()
            }
            el.play()?.catch(finish)
          } catch (error) { finish(error) }
        }
        // Allow a short reorder window when a nonzero segment arrives first.
        if (ordered && item.seq > 0) active.reorder = setTimeout(playNext,60)
        else playNext()
      }, [])

      const interrupt = () => {
        const active = sessionRef.current
        if (!active) return
        clearAudio(active)
        if (active.provider.interrupt) active.provider.interrupt()
        else active.provider.onPlayback?.('interrupted')
      }

      const cleanupMedia = useCallback(() => {
        cancelAnimationFrame(inputFrame.current)
        const ls = localStreamRef.current
        localStreamRef.current = null
        if (ls && typeof ls.getTracks === 'function') {
          for (const track of ls.getTracks()) { try { track.stop() } catch (e) {} }
        }
        const ac = audioCtxRef.current
        audioCtxRef.current = null
        if (ac && typeof ac.close === 'function' && ac.state !== 'closed') {
          try { const closing = ac.close(); if (closing && typeof closing.catch === 'function') closing.catch(() => {}) } catch (e) {}
        }
        meter(inputBar,0)
      }, [])

      const endCall = useCallback(async (reason, nextPhase, opts) => {
        const options = opts || {}
        const active = sessionRef.current
        sessionRef.current = null
        generationRef.current += 1
        startingRef.current = false
        active?.abort?.abort()
        clearAudio(active)
        setHandsFree(false)
        cleanupMedia()
        connectedAtRef.current = null
        outputMutedRef.current = false
        setNow(Date.now())
        setMuted(false)
        setOutputMuted(false)
        setCaptions([])
        setTextOpen(false)
        setTalking(false)
        setDraft('')
        setMicIssue(null)
        setAudioError(null)
        if (!options.keepError) setCallError(null)
        setPhase(nextPhase || 'idle')
        if (active && typeof active.provider.stop === 'function') {
          try { const r = active.provider.stop(reason); if (r && typeof r.then === 'function') await r } catch (e) {}
        }
      }, [cleanupMedia])

      const addCaption = useCallback((payload) => {
        if (!payload || typeof payload !== 'object') return
        const role = payload.role === 'user' || payload.role === 'peer' || payload.role === 'system' ? payload.role : null
        if (!role) return
        const raw = typeof payload.text === 'string' ? payload.text.trim().slice(0, 1200) : ''
        const rawEn = typeof payload.textEn === 'string' ? payload.textEn.trim().slice(0, 1200) : ''
        if (!raw) return
        const ts = typeof payload.ts === 'number' && Number.isFinite(payload.ts) ? payload.ts : Date.now()
        setCaptions(prev => {
          const id = payload.id == null ? null : role + ':' + payload.id
          const i = id ? prev.findIndex(c=>c.id===id) : -1
          if (i>=0 && prev[i].final) return prev
          const cap = {id:id || 'cap-'+ts+'-'+prev.length, role, text:raw, textEn:rawEn, final:payload.final!==false, ts}
          return i<0 ? prev.concat(cap).slice(-24) : prev.map((c,j)=>j===i ? cap : c)
        })
      }, [])

      const handleProviderEvent = useCallback((gen, kind, payload) => {
        const current = sessionRef.current
        if (!current || current.gen !== gen) { releaseStream(payload?.stream); return }
        const data = payload && typeof payload === 'object' ? payload : {}
        if (kind === 'state') {
          const next = data.state
          if (next === 'ended') { void endCall('hangup', 'ended'); return }
          if (next === 'error') { setCallError(String(data.detail || '通话提供方报告错误')); void endCall('error', 'error', { keepError: true }); return }
          if (next === 'connecting' || next === 'connected' || next === 'speaking' || next === 'listening' || next === 'thinking') {
            if (next !== 'connecting' && connectedAtRef.current == null) connectedAtRef.current = Date.now()
            if (next === 'listening' || next === 'thinking') {
              current.hints.reset()
              setAction(null)
            }
            setPhase(next)
            if (next !== 'listening') setTalking(false)
          }
        } else if (kind === 'action') {
          current.hints.action(data.id)
        } else if (kind === 'caption') {
          if (data.role === 'user') { current.hints.reset(); setAction(null) }
          current.hints.caption(data)
          addCaption(data)
        } else if (kind === 'audio') {
          enqueue(current,data)
        } else if (kind === 'level') {
          meter(inputBar,Number(data.rms)||0)
        } else if (kind === 'handsFree') {
          setHandsFree(!!data.on)
        } else if (kind === 'error') {
          setCallError(String(data.message || data.code || '通话提供方错误'))
          void endCall('error', 'error', { keepError: true })
        } else if (kind === 'notice') {
          setCallError(String(data.message || data.text || '通话提示').slice(0, 240))
        }
        // video events are intentionally not rendered in P0 (P1 interface only)
      }, [addCaption, endCall])

      useEffect(() => {
        const s = sessionRef.current
        if (s && !allProviders.some(p => p.id === s.provider.id)) void endCall('switch', 'idle')
      }, [providerIds, endCall])

      useEffect(() => {
        if (!callConnected) return undefined
        if (connectedAtRef.current == null) connectedAtRef.current = Date.now()
        setNow(Date.now())
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [callConnected, phase])

      useEffect(() => {
        const onVisibility = () => { if ((document.hidden || document.visibilityState === 'hidden') && (sessionRef.current || startingRef.current)) void endCall('blur', 'idle') }
        const onWindowBlur = () => { if (sessionRef.current || startingRef.current) void endCall('blur', 'idle') }
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('blur', onWindowBlur)
        window.addEventListener('pagehide', onWindowBlur)
        return () => {
          document.removeEventListener('visibilitychange', onVisibility)
          window.removeEventListener('blur', onWindowBlur)
          window.removeEventListener('pagehide', onWindowBlur)
          if (sessionRef.current || startingRef.current) void endCall('unmount', 'idle')
        }
      }, [endCall])

      useEffect(() => {
        outputMutedRef.current = outputMuted
        if (remoteAudioRef.current) remoteAudioRef.current.muted = outputMuted
      }, [outputMuted])

      React.useLayoutEffect(() => {
        if (!embedded || typeof onLiveSubtitle !== 'function') return
        if (!inCall) { onLiveSubtitle(null); return }
        const last = captions.slice().reverse().find(c=>c.role==='peer')
        onLiveSubtitle({ active: true, talking, handsFree, action, queued, outputMuted, audible:playing && !outputMuted, connected: callConnected, phase, text: last ? last.text : '', textEn: last ? (last.textEn || '') : '', role: last ? last.role : '', ts: last ? last.ts : 0 })
      }, [embedded, inCall, captions, onLiveSubtitle, phase, talking, handsFree, playing, outputMuted, action, queued])

      const startCall = useCallback(async () => {
        const provider = activeProvider
        if (!provider || startingRef.current || sessionRef.current) return
        startingRef.current = true
        const gen = ++generationRef.current
        setCaptions([])
        setCallError(null)
        setAudioError(null)
        setMicIssue(null)
        setMuted(false)
        setTalking(false)
        setOutputMuted(false)
        outputMutedRef.current = false
        connectedAtRef.current = null
        setNow(Date.now())
        props.onDial?.()
        setPhase('requesting')
        let stream = null
        let issue = null
        const provCaps = provider.capabilities && typeof provider.capabilities === 'object' ? provider.capabilities : {}
        const manualMic = provider.pushToTalk === true && typeof provider.beginTalk === 'function' && typeof provider.endTalk === 'function'
        if (provCaps.audioIn === true && !manualMic) {
          try {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
              const err = new Error('getUserMedia unavailable'); err.name = 'NotSupportedError'; throw err
            }
            stream = await navigator.mediaDevices.getUserMedia({ audio: {echoCancellation:true,noiseSuppression:true,autoGainControl:true} })
          } catch (err) {
            const name = err && err.name ? String(err.name) : ''
            issue = (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') ? 'permission_denied'
              : (name === 'NotFoundError' || name === 'DevicesNotFoundError') ? 'no_device'
                : (name === 'NotReadableError' || name === 'TrackStartError') ? 'unreadable' : 'unsupported'
            if (gen === generationRef.current) setMicIssue(issue)
          }
        }
        if (gen !== generationRef.current) { if (stream) for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }; return }
        if (issue && provCaps.text !== true) {
          setCallError(t('call.mic.' + issue))
          setPhase('error')
          startingRef.current = false
          return
        }
        if (stream) {
          localStreamRef.current = stream
          for (const track of stream.getAudioTracks()) {
            track.enabled = true
            const settings = track.getSettings?.() || {}
            if (['echoCancellation','noiseSuppression','autoGainControl'].some(k=>settings[k]!==true)) setCallError('麦克风处理设置未全部确认，建议戴耳机')
          }
        }
        try {
          const AC = window.AudioContext || window.webkitAudioContext
          if (AC) { audioCtxRef.current = new AC(); if (audioCtxRef.current.state === 'suspended' && audioCtxRef.current.resume) audioCtxRef.current.resume().catch(() => {}) }
        } catch (e) { audioCtxRef.current = null }
        if (stream && audioCtxRef.current) {
          try {
            const ctx = audioCtxRef.current
            const analyser = ctx.createAnalyser()
            ctx.createMediaStreamSource(stream).connect(analyser)
            const samples = new Float32Array(analyser.fftSize)
            const read = () => {
              if (localStreamRef.current !== stream) return
              analyser.getFloatTimeDomainData(samples)
              let sum = 0
              for (const sample of samples) sum += sample*sample
              meter(inputBar,stream.getAudioTracks().some(t=>t.enabled) ? Math.sqrt(sum/samples.length) : 0)
              inputFrame.current = requestAnimationFrame(read)
            }
            read()
          } catch { meter(inputBar,0) }
        }
        const abort = typeof AbortController === 'function' ? new AbortController() : null
        const session = {
          callId: 'fhc-' + Date.now(),
          signal: abort ? abort.signal : undefined,
          localAudioStream: stream || undefined,
          emit: (kind, payload) => handleProviderEvent(gen, kind, payload),
        }
        sessionRef.current = { gen, provider, session, abort, hints:createCallHints(), queue:[], seen:new Set(), cancelled:new Set() }
        setPhase('connecting')
        try {
          const ret = provider.start(session)
          if (ret && typeof ret.then === 'function') await ret
        } catch (err) {
          if (gen === generationRef.current) {
            setCallError(String(err && err.message || err))
            await endCall('error', 'error', { keepError: true })
          }
        }
        if (gen === generationRef.current) startingRef.current = false
      }, [activeProvider, endCall, handleProviderEvent, t, props.onDial])

      const chooseProvider = (id) => {
        if (!id) return
        if (activeProvider && id === activeProvider.id) return
        if (sessionRef.current || startingRef.current) void endCall('switch', 'idle')
        setSelectedId(id)
      }

      const toggleMute = () => {
        const next = !muted
        setMuted(next)
        const stream = localStreamRef.current
        if (stream) for (const track of stream.getAudioTracks()) track.enabled = !next
        const active = sessionRef.current
        if (active && typeof active.provider.setMuted === 'function') {
          try { const r = active.provider.setMuted(next); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {}
        }
      }

      const toggleOutputMute = () => {
        const next = !outputMuted
        outputMutedRef.current = next
        setOutputMuted(next)
        if (next) meter(outputBar,0)
        if (remoteAudioRef.current) remoteAudioRef.current.muted = next
      }

      const sendText = async () => {
        const text = draft.trim()
        const active = sessionRef.current
        if (busy || !text || !active || !canUseText || !callConnected) return
        if (typeof active.provider.sendText !== 'function') { setCallError('CallProvider 未实现 sendText'); return }
        active.hints.reset()
        setAction(null)
        addCaption({ role: 'user', text, final: true, ts: Date.now() })
        setDraft('')
        try { const r = active.provider.sendText(text); if (r && typeof r.catch === 'function') r.catch(err => setCallError(String(err && err.message || err))) } catch (err) { setCallError(String(err && err.message || err)) }
      }

      const beginTalk = () => {
        const active = sessionRef.current
        if (!active || !canPushToTalk || talking || !callConnected || phase !== 'connected') return
        setCallError(null)
        setTalking(true)
        try {
          const r = active.provider.beginTalk()
          if (r && typeof r.catch === 'function') r.catch(err => {
            if (sessionRef.current === active) {
              setTalking(false)
              setCallError(String(err && err.message || err))
            }
          })
        } catch (err) {
          setTalking(false)
          setCallError(String(err && err.message || err))
        }
      }
      const finishTalk = () => {
        const active = sessionRef.current
        if (!talking) return
        setTalking(false)
        if (!active) return
        try {
          const r = active.provider.endTalk()
          if (r && typeof r.catch === 'function') r.catch(err => setCallError(String(err && err.message || err)))
        } catch (err) { setCallError(String(err && err.message || err)) }
      }
      const toggleTalk = () => { if (talking) finishTalk(); else beginTalk() }

      let statusLabel = 'IDLE'
      if (!activeProvider) statusLabel = 'DISABLED'
      else if (micIssue) statusLabel = micIssue === 'permission_denied' ? 'DENIED' : micIssue === 'no_device' ? 'NO MIC' : micIssue === 'unreadable' ? 'MIC BUSY' : 'NO MIC API'
      else if (phase === 'requesting' || phase === 'connecting') statusLabel = 'CONNECTING'
      else if (phase === 'connected' || phase === 'speaking' || phase === 'listening' || phase === 'thinking') statusLabel = muted ? 'MUTED' : 'LIVE'
      else if (phase === 'error') statusLabel = 'ERROR'
      else if (phase === 'ended') statusLabel = 'ENDED'
      if (callConnected) statusLabel = playing && !outputMuted ? (isZh?'在说':'Speaking')
        : phase === 'thinking' ? (isZh?'正在想':'Thinking')
        : phase === 'listening' && !muted ? (isZh?'在听':'Listening')
        : queued && outputMuted ? (isZh?'已静音':'Muted') : (isZh?'已接通':'Connected')
      const seconds = connectedAtRef.current != null ? Math.max(0, Math.floor((now - connectedAtRef.current) / 1000)) : 0
      const micMessage = micIssue ? t('call.mic.' + micIssue) : ''
      const providerLabel = activeProvider ? (activeProvider.label || activeProvider.id) : t('call.noProvider')
      const timerLabel = callConnected ? fmtCallClock(seconds) : '00:00'
      const primaryLabel = inCall ? t('call.hangup') : t('call.start')
      const compactCall = !!compact
      const compactProvider = compactCall ? String(providerLabel).split(/[·（(]/)[0].trim() : providerLabel
      const textToggleLabel = compactCall ? (textOpen ? (isZh ? '收起' : 'Hide') : (isZh ? '文字' : 'Text')) : (textOpen ? t('call.textClose') : t('call.textOpen'))
      const textPlaceholder = compactCall ? (isZh ? '说点什么…' : 'Say something…') : t('call.textPlaceholder')
      const outputToggleLabel = compactCall ? (isZh ? (outputMuted ? '开声' : '静音') : (outputMuted ? 'Sound' : 'Mute')) : (outputMuted ? t('call.outputUnmute') : t('call.outputMute'))
      const talkLabel = talking ? t('call.talkStop') : t('call.talk')
      const talkAria = talking ? (isZh ? '说完并发送' : 'Done speaking, send') : (isZh ? '点击说话' : 'Speak now')
      const talkDisabled = queued || handsFree || !canPushToTalk || !callConnected || (!talking && phase !== 'connected')

      const freeCap = activeProvider?.handsFree && typeof activeProvider.setHandsFree === 'function'
      const busy = queued || talking || phase==='thinking' || (phase==='listening' && !handsFree)
      const toggleHandsFree = () => { setCallError(null); void activeProvider.setHandsFree(!handsFree) }
      const lastLocal = captions.slice().reverse().find(c=>c.role!=='peer')
      const textForm = canUseText && textOpen ? h('form', { className: 'fh-stage-call-form', onSubmit: e => { e.preventDefault(); void sendText() } },
            h('label', { htmlFor: 'fhStageCallTextInput', className: 'fh-sr' }, t('call.textInput')),
            h('input', { id: 'fhStageCallTextInput', type: 'text', value: draft, onChange: e => setDraft(e.target.value), placeholder: textPlaceholder, disabled: !callConnected, maxLength: 500, autoComplete: 'off' }),
            h('button', { type: 'submit', className: 'fh-btn', disabled: busy || !callConnected || !draft.trim() }, t('call.send'))
          ) : null
      const phone = props.phone
      if (phone) {
        const tr = (zh,en) => isZh ? zh : en
        const ready = phone.cameraState === 'ready'
        const paths = {
          mic:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0ZM5 11a7 7 0 0014 0M12 18v4',
          camera:'M3 6h12v12H3z M15 10l6-4v12l-6-4',
          sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 5q6 7 0 14',
          text:'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 13h6',
          talk:'M3 11v2 M7 7v10 M12 3v18 M17 7v10 M21 11v2',
          stop:'M6 6h12v12H6z',
          call:'M2 15v-3q10-9 20 0v3l-5 1-1-4q-4-2-8 0l-1 4z',
          back:'M15 5l-7 7 7 7'
        }
        const control = (icon,label,onClick,disabled=false,pressed,cls='') =>
          h('button',{type:'button',className:cls,onClick,disabled,'aria-pressed':pressed,'aria-label':label},
            h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
              h('path',{d:paths[icon]})),label)
        const state = callConnected ? statusLabel : inCall ? tr('正在接通…','Connecting…')
          : !activeProvider ? tr('未接入通话服务','No call provider')
          : phase==='error' ? tr('连接失败','Connection failed') : phase==='ended' ? tr('通话已结束','Call ended') : tr('等待接通','Ready')
        const issue = micMessage || callError || audioError ||
          (phone.camera && ['blocked','unavailable'].includes(phone.cameraState) && phone.cameraBlockedLabel)
        const caption = captions[captions.length-1]?.text
        return h('div',{className:'fh-stage-call phone-panel'+(inCall?' is-live':''),role:'region','aria-label':t('call.title')},
          h('div',{className:'phone-heading'},h('strong',null,phone.name),
            h('div',{role:'status'},isMock && tr('模拟 · ','Mock · '),offline && tr('离线 · ','Offline · '),
              h('span',{className:'fh-call-status'},state),callConnected && h('time',null,timerLabel)),
            !inCall && allProviders.length>1 && h('select',{'aria-label':t('call.provider.choose'),value:activeProvider?.id,onChange:e=>chooseProvider(e.target.value)},
              allProviders.map(p=>h('option',{key:p.id,value:p.id},p.label||p.id)))),
          ready && phone.cameraFrameUrl && h('img',{src:phone.cameraFrameUrl,alt:tr('你 · 本机','You · local')}),
          issue && h('div',{role:'alert'},issue),
          !issue && caption && h('div',{className:'phone-caption',role:'status'},caption),
          !inCall && !issue && activeProvider && (freeCap || canPushToTalk || canUseAudioIn) &&
            h('small',null,freeCap ? tr('连续语音会自动分句发送并写入聊天记录','Hands free sends each turn to chat history.') : canPushToTalk ? t('call.privacyTalk') : t('call.privacy')),
          !activeProvider && h('button',{className:'phone-link',onClick:onOpenConnect},tr('查看接入方式','Set up calls')),
          textForm,
          h('div',{className:'fh-stage-call-controls'},
            !inCall && control('back',t('action.back'),phone.close),
            callConnected && freeCap && control('mic',handsFree?tr('关闭连续','Mic off'):tr('连续语音','Hands free'),
              toggleHandsFree,!handsFree && busy,handsFree,'fh-free'),
            callConnected && canPushToTalk && !handsFree && control('talk',talkLabel,toggleTalk,talkDisabled,talking),
            callConnected && canUseAudioIn && !canPushToTalk && !freeCap && control('mic',muted?t('call.unmute'):t('call.mute'),toggleMute,!localStreamRef.current,muted),
            callConnected && phone.camera && control('camera',tr('摄像头','Camera'),ready?phone.stopCamera:phone.startCamera,phone.cameraState==='requesting',ready),
            callConnected && caps.audioOut && control('sound',outputToggleLabel,toggleOutputMute,false,outputMuted),
            callConnected && canUseText && control('text',textToggleLabel,()=>setTextOpen(v=>!v),false,textOpen),
            queued && control('stop',tr('打断','Stop'),interrupt,false,undefined,'fh-cut'),
            activeProvider && control('call',primaryLabel,()=>{if(inCall){void endCall('hangup','idle');phone.close()}else void startCall()},false,undefined,'fh-call-mainbtn'+(inCall?' is-hangup':''))))
      }
      return h('div', { className: 'fh-stage-call' + (inCall ? ' is-live' : '') + (activeProvider ? ' has-provider' : ' no-provider'), 'data-phase': statusLabel.toLowerCase().replace(/\s+/g, '-'), role: 'region', 'aria-label': t('call.title') },
          h('div', { className: 'fh-stage-call-top', role:'status' },
            h('span', { className: 'fh-stage-call-kicker' }, isMock?'MOCK · 非真实通话':handsFree?(isZh?'连续':'MIC ON'):'CALL'),
            callConnected && h('span',{className:'fh-call-linkstate',title:isZh?'浏览器联网状态，不代表链路质量':'Browser network status'},offline?(isZh?'离线':'Offline'):(isZh?'在线':'Online')),
            h('span',{className:'fh-levels','aria-label':'输入 / 输出 RMS'},h('i',{ref:inputBar}),h('i',{ref:outputBar})),
            activeProvider && !compactCall ? h('span', { className: 'fh-stage-call-mode' }, canUseAudioIn ? 'VOICE' : 'TEXT') : null,
            h('b', { className: 'fh-stage-call-provider' }, compactProvider),
            h('span', { className: 'fh-call-status', 'data-phase': statusLabel.toLowerCase().replace(/\s+/g, '-') }, statusLabel),
            h('span', { className: 'fh-stage-call-timer', 'aria-label': t('call.timer') }, timerLabel),
            allProviders.length > 1 ? h('select', { className: 'fh-stage-call-select', 'aria-label': t('call.provider.choose'), value: activeProvider ? activeProvider.id : '', onChange: e => chooseProvider(e.target.value) }, allProviders.map(p => h('option', { key: p.id, value: p.id }, p.label || p.id))) : null,
            (providers.length === 0 || mockOn) ? h('label', { className: 'fh-stage-call-mock' }, h('input', { type: 'checkbox', checked: mockOn, onChange: e => setMockOn(e.target.checked) }), h('span', null, t('call.mockShort'))) : null
          ),
          micMessage ? h('div', { className: 'fh-call-alert is-mic', role: 'alert' }, h('span', null, micMessage), canUseText ? h('em', null, t('call.mic.textFallback')) : null) : null,
          callError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('span', null, callError)) : null,
          audioError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('span', null, audioError)) : null,
          !activeProvider ? h('p', { className: 'fh-stage-call-empty' }, t('call.noProviderHint'), h('button', { type: 'button', className: 'fh-stage-call-link', onClick: onOpenConnect }, t('call.openConnect'))) : null,
          h('div',{className: 'fh-call-captions', role: 'log', 'aria-live': 'polite', 'aria-label': t('call.captions')},
            lastLocal ? lastLocal.text : freeCap ? (isZh?'连续语音自动分句发送，写入聊天记录 · 播报时闭麦':'Hands free sends each turn to chat history. Mic pauses during playback.') : canPushToTalk ? t('call.privacyTalk') : ''),
          h('div', { className: 'fh-stage-call-controls' },
            freeCap && h('button',{type:'button',className:'fh-call-btn fh-free'+(handsFree?' is-on':''),'aria-pressed':handsFree,disabled:!callConnected || (!handsFree && busy),
              onClick:toggleHandsFree},handsFree?(isZh?'关闭连续':'Stop mic'):(isZh?'连续语音':'Hands free')),
            caps.audioOut && h('button',{type:'button',className:'fh-call-btn fh-cut',disabled:!queued,onClick:interrupt},isZh?'打断':'Stop'),
            props.fullscreen && h('button',{type:'button',className:'fh-call-btn',onClick:props.fullscreen},isZh?'全屏':'Full'),
            h('button', { type: 'button', className: 'fh-call-mainbtn' + (inCall ? ' is-hangup' : ''), disabled: !activeProvider, onClick: () => { if (inCall) void endCall('hangup', 'idle'); else void startCall() } }, primaryLabel),
            canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (talking ? ' is-on is-talking' : ''), disabled: talkDisabled, 'aria-pressed': talking, 'aria-label': talkAria, title: talkAria, onClick: toggleTalk }, talkLabel) : null,
            canUseAudioIn && !canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (muted ? ' is-on' : ''), disabled: !localStreamRef.current || !inCall, 'aria-pressed': muted, onClick: toggleMute }, muted ? t('call.unmute') : t('call.mute')) : null,
            caps.audioOut === true ? h('button', { type: 'button', className: 'fh-call-btn' + (outputMuted ? ' is-on' : ''), disabled: !inCall, 'aria-pressed': outputMuted, 'aria-label': outputMuted ? t('call.outputUnmute') : t('call.outputMute'), title: outputMuted ? t('call.outputUnmute') : t('call.outputMute'), onClick: toggleOutputMute }, outputToggleLabel) : null,
            canUseText ? h('button', { type: 'button', className: 'fh-call-btn' + (textOpen ? ' is-on' : ''), disabled: !inCall, 'aria-expanded': textOpen, 'aria-label': textOpen ? t('call.textClose') : t('call.textOpen'), title: textOpen ? t('call.textClose') : t('call.textOpen'), onClick: () => setTextOpen(v => !v) }, textToggleLabel) : null,
            compactCall ? null : h('span', { className: 'fh-stage-call-privacy' }, t('call.privacy'))
          ),
          textForm,
        )
    }
    function dynVal(metric) {
      return fmtNumber(metric.value) + (metric.unit ? metric.unit : '')
    }
    function dynStatusName(part, t) {
      if (!part.status) return t('dyn.statusReported')
      const key = 'status.' + part.status
      const value = t(key)
      return value === key ? part.status : value
    }
    function dynRange(status) { return status || 'reported' }
    function dynSeriesFor(state, partId) {
      const series = state && state.history && Array.isArray(state.history.series) ? state.history.series : []
      return series.filter(s => s && s.target_id === partId && Array.isArray(s.points) && s.points.length >= 2)
    }
    function dynStatusBadge(props) {
      const { part, t } = props
      return h('span', { className: 'dyn-status', 'data-status': dynRange(part.status) }, dynStatusName(part, t))
    }
    function DynSparkline(props) {
      const points = props.points
      if (!Array.isArray(points) || points.length < 2) return null
      let min = Infinity
      let max = -Infinity
      for (const p of points) { if (p[1] < min) min = p[1]; if (p[1] > max) max = p[1] }
      const span = max - min || 1
      const coords = points.map((p, i) => (i / (points.length - 1) * 100).toFixed(2) + ',' + (37 - ((p[1] - min) / span) * 31).toFixed(2)).join(' ')
      return h('svg', { className: 'dyn-spark', viewBox: '0 0 100 40', preserveAspectRatio: 'none', role: 'img', 'aria-label': props.label || 'trend' },
        h('line', { x1: 0, y1: 37, x2: 100, y2: 37, className: 'dyn-spark-axis' }),
        h('polyline', { points: coords, className: 'dyn-spark-line', vectorEffect: 'non-scaling-stroke' })
      )
    }
    function DynGauge(props) {
      const metric = props.metric
      const pct = Math.max(0, Math.min(100, metric.value))
      return h('div', { className: 'dyn-gauge', role: 'img', 'aria-label': metric.label + ' ' + dynVal(metric) },
        h('div', { className: 'dyn-gauge-cells', 'aria-hidden': 'true' }, Array.from({ length: 24 }, (_, i) => h('i', { key: i, className: i < Math.round(pct / 100 * 24) ? 'on' : '' }))),
        h('b', { className: 'dyn-gauge-value' }, dynVal(metric))
      )
    }
    function DynBars(props) {
      const list = Array.isArray(props.metrics) ? props.metrics.slice(0, 4) : []
      if (list.length < 2) return null
      let max = 1
      for (const m of list) max = Math.max(max, Math.abs(m.value))
      return h('div', { className: 'dyn-bars' }, list.map(m => h('div', { key: m.key, className: 'dyn-bar-row' },
        h('span', { className: 'dyn-bar-label' }, m.label),
        h('i', { className: 'dyn-bar-track' }, h('b', { style: { width: (Math.abs(m.value) / max * 100).toFixed(1) + '%' } })),
        h('em', { className: 'dyn-bar-value' }, dynVal(m))
      )))
    }
    function DynMetricList(props) {
      const list = Array.isArray(props.metrics) ? props.metrics.slice(0, props.limit || 3) : []
      if (!list.length) return h('p', { className: 'dyn-muted' }, props.t('dyn.noMetrics'))
      return h('dl', { className: 'dyn-metrics' }, list.map(m => h('div', { key: m.key },
        h('dt', null, m.label),
        h('dd', null, dynVal(m))
      )))
    }
    function DynamicPartCard(props) {
      const { part, state, t, onOpen } = props
      const hint = part.viz_hint || 'metric_only'
      const metrics = Array.isArray(part.metrics) ? part.metrics : []
      const series = dynSeriesFor(state, part.id)
      let viz = null
      let degrade = ''
      if (hint === 'sparkline' && series.length) viz = h(DynSparkline, { points: series[0].points, label: part.label + ' · ' + series[0].metric_key })
      else if (hint === 'gauge_pct' && metrics.some(m => m.unit === '%' && m.value >= 0 && m.value <= 100)) viz = h(DynGauge, { metric: metrics.find(m => m.unit === '%' && m.value >= 0 && m.value <= 100) })
      else if (hint === 'bars' && metrics.length >= 2) viz = h(DynBars, { metrics })
      else if (hint === 'counter' && metrics.length) viz = h('div', { className: 'dyn-counter' }, h('b', null, fmtNumber(metrics[0].value)), h('span', null, metrics[0].unit || ''), h('small', null, metrics[0].label))
      else if (hint === 'badge') viz = h('div', { className: 'dyn-badge-big' }, dynStatusName(part, t))
      else viz = h(DynMetricList, { metrics, t, limit: 3 })
      if (hint === 'sparkline' && !series.length) degrade = t('dyn.noTrend')
      else if (hint === 'gauge_pct' && !metrics.some(m => m.unit === '%' && m.value >= 0 && m.value <= 100)) degrade = t('dyn.noPct')
      else if (hint === 'bars' && metrics.length < 2) degrade = t('dyn.noBars')
      if (hint !== 'metric_only' && hint !== 'badge' && degrade) viz = h(DynMetricList, { metrics, t, limit: 2 })
      return h('article', { className: 'dyn-card', 'data-viz': hint },
        h('div', { className: 'dyn-card-head' }, h('span', { className: 'dyn-card-code' }, part.short_code || part.id.slice(0, 4).toUpperCase()), dynStatusBadge({ part, t })),
        h('h3', { className: 'dyn-card-title' }, h('button', { type: 'button', className: 'dyn-card-open', onClick: () => onOpen(part.id) }, part.label)),
        h('p', { className: 'dyn-card-id' }, part.id),
        viz,
        degrade ? h('p', { className: 'dyn-degrade' }, degrade) : null,
        hint !== 'metric_only' && hint !== 'badge' && !degrade ? h(DynMetricList, { metrics, t, limit: 2 }) : null
      )
    }
    function DynamicPartDetail(props) {
      const { part, state, t, onBack } = props
      const metrics = Array.isArray(part.metrics) ? part.metrics : []
      const series = dynSeriesFor(state, part.id)
      const group = state.anatomy.groups.find(g => g.id === part.group_id)
      return h('section', { className: 'dyn-detail', 'aria-label': t('dyn.detail') },
        h('div', { className: 'dyn-detail-top' },
          h('button', { type: 'button', className: 'dyn-back', onClick: onBack }, '← ' + t('dyn.back')),
          dynStatusBadge({ part, t })
        ),
        h('p', { className: 'dyn-kicker' }, t('dyn.detail') + ' / ' + (group ? group.label : part.group_id)),
        h('h2', { className: 'dyn-detail-title' }, part.label, h('span', { className: 'dyn-detail-code' }, part.short_code || '')),
        h('p', { className: 'dyn-detail-id' }, part.id + ' · ' + part.group_id),
        h('div', { className: 'dyn-detail-grid' },
          h('section', { className: 'dyn-panel' },
            h('h3', null, t('dyn.metrics')),
            metrics.length ? h('dl', { className: 'dyn-detail-metrics' }, metrics.map(m => h('div', { key: m.key },
              h('dt', null, m.label),
              h('dd', null, dynVal(m)),
              m.source || m.updated_at ? h('small', null, [m.source, m.updated_at].filter(Boolean).join(' · ')) : null
            ))) : h('p', { className: 'dyn-muted' }, t('dyn.noMetrics'))
          ),
          h('section', { className: 'dyn-panel' },
            h('h3', null, t('dyn.history')),
            series.length ? series.slice(0, 6).map(s => h('div', { key: s.metric_key + '-' + s.points.length, className: 'dyn-history-item' },
              h('span', { className: 'dyn-history-key' }, s.metric_key),
              h(DynSparkline, { points: s.points, label: s.metric_key + ' history' }),
              h('small', null, s.points.length + ' points')
            )) : h('p', { className: 'dyn-muted' }, t('dyn.noTrend'))
          )
        ),
        h('p', { className: 'dyn-detail-meta' }, [part.source || state.source.label, part.updated_at].filter(Boolean).join(' · '))
      )
    }
    function DynamicAnatomyView(props) {
      const { t, isZh, state, headingRef, onOpenConnect, result, callProviders } = props
      const groups = state.anatomy.groups || []
      const parts = state.anatomy.parts || []
      const [groupId, setGroupId] = useState(groups[0] ? groups[0].id : null)
      const [partId, setPartId] = useState(null)
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      useEffect(() => {
        setGroupId(groups[0] ? groups[0].id : null)
        setPartId(null)
        setLiveSubtitle(null)
      }, [state])
      const activeGroup = groups.find(g => g.id === groupId) || groups[0] || null
      const groupParts = activeGroup ? parts.filter(p => p.group_id === activeGroup.id) : parts
      const activePart = partId ? parts.find(p => p.id === partId) || null : null
      const summary = state.overview || {}
      const readouts = state.readouts || {}
      const strip = Array.isArray(summary.strip) ? summary.strip : []
      const kpis = Array.isArray(summary.kpis) ? summary.kpis : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows : []
      const isSample = state.source && (state.source.kind === 'demo' || state.source.kind === 'fixture' || state.source.kind === 'replay')
      const sourceLine = isSample ? t('source.demo', { label: state.source.label }) : t('source.adapter', { label: state.source.label })
      const title = state.brand && state.brand.title ? state.brand.title : state.fish.name
      const sub = state.brand && state.brand.subtitle ? state.brand.subtitle : state.fish.name
      const groupsClass = groups.length >= 6 ? 'dyn-groups is-scroll' : 'dyn-groups is-few'
      const gridClass = groupParts.length <= 2 ? 'is-wide' : groupParts.length <= 6 ? 'is-three' : 'is-compact'
      const liveCaption = liveSubtitle && liveSubtitle.active ? liveSubtitle.text : ''
      return h('section', { className: 'dyn-root', 'aria-label': t('dyn.kicker') },
        h('div', { className: 'dyn-head' },
          h('div', { className: 'dyn-head-main' },
            h('p', { className: 'dyn-kicker' }, 'FISHARIUM / ' + t('dyn.kicker')),
            h('h1', { className: 'dyn-title', tabIndex: -1, ref: headingRef }, title),
            h('p', { className: 'dyn-sub' }, (state.brand && state.brand.observer_label ? state.brand.observer_label + ' · ' : '') + sub + ' · ' + state.fish.name)
          ),
          h('div', { className: 'dyn-head-meta' },
            h('span', { className: 'dyn-source' + (isSample ? ' is-sample' : '') }, sourceLine),
            h('span', { className: 'dyn-count' }, groups.length + ' groups / ' + parts.length + ' parts')
          )
        ),
        strip.length ? h('div', { className: 'dyn-strip' }, strip.map(s => h('span', { key: s.key }, s.label, h('b', null, fmtNumber(s.value) + (s.unit || ''))))) : null,
        (kpis.length || bars.length || rows.length) ? h('div', { className: 'dyn-summary' },
          kpis.length ? h('section', { className: 'dyn-kpi-row' }, kpis.map(k => h('div', { key: k.key, className: 'dyn-kpi' }, h('span', null, k.label), h('b', null, fmtNumber(k.value) + (k.unit || ''))))) : null,
          bars.length ? h('section', { className: 'dyn-readout-bars' }, bars.map(b => h('div', { key: b.key, className: 'dyn-readout-bar' }, h('span', null, b.label), h('i', null, h('b', { style: { width: Math.max(0, Math.min(100, b.pct)) + '%' } })), h('em', null, fmtNumber(b.pct) + '%')))) : null,
          rows.length ? h('section', { className: 'dyn-readout-rows' }, rows.map(r => h('div', { key: r.key }, h('span', null, r.label), h('b', null, r.enum !== undefined ? (t('status.' + r.enum) === 'status.' + r.enum ? r.enum : t('status.' + r.enum)) : fmtNumber(r.value) + (r.unit || ''))))) : null
        ) : null,
        activePart ? h(DynamicPartDetail, { part: activePart, state, t, onBack: () => setPartId(null) }) : h('section', { className: 'dyn-group' },
          groups.length > 1 ? h('nav', { className: groupsClass, 'aria-label': t('dyn.groupsAria') }, groups.map(g => h('button', { key: g.id, type: 'button', className: 'dyn-group-tab', 'aria-pressed': activeGroup && g.id === activeGroup.id, onClick: () => { setGroupId(g.id); setPartId(null) } }, h('small', null, g.short_code), h('span', null, g.label)))) : null,
          h('div', { className: 'dyn-group-head' },
            h('h2', null, activeGroup ? activeGroup.label : t('dyn.noGroup')),
            h('span', null, t('dyn.partsCount', { n: groupParts.length })),
            activeGroup ? h('small', null, activeGroup.short_code) : null
          ),
          groupParts.length ? h('div', { className: 'dyn-grid ' + gridClass + (groupParts.length <= 2 ? ' two' : '') }, groupParts.map(p => h(DynamicPartCard, { key: p.id, part: p, state, t, onOpen: setPartId }))) : h('div', { className: 'dyn-empty' }, h('b', null, t('dyn.noParts')), h('p', null, t('dyn.noPartsHint'))),
          liveCaption ? h('p', { className: 'dyn-live-sub', 'aria-live': 'polite' }, liveCaption) : null,
          result && Array.isArray(result.warnings) && result.warnings.length ? h('p', { className: 'dyn-warn' }, t('dyn.warnings') + ' · ' + result.warnings.slice(0, 2).join(' · ')) : null
        ),
        !props.readOnly && h(CallView, { embedded: true, t, isZh, callProviders: callProviders || [], motionActive: false, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
      )
    }

    // 0.17 · reference-replica Room HUD. The background and the big fish are the
    // two free elements; the overlay is a 1080×563-equivalent scene.
    __PELAGIC__
    __BODY_ATLAS__
    __NEWBORN_ROOM__
    __MOBILE__
    function mobiusPhase(seconds) {
      const time = seconds % 16
      const stage = time < 8.5 ? 'assembled' : time < 11.1 ? 'split' :
        time < 12.55 ? 'vortex' : time < 15.05 ? 'return' : 'lock'
      return {time,stage}
    }
    function LifeBackdrop({ theme = DEFAULT_SETTINGS.lifeTheme, active = false, preview = false, nursery = false }) {
      const ref = useRef(null)
      const phase = useRef(0)
      const setPlaying = useRef(null)
      React.useLayoutEffect(() => { setPlaying.current?.(active) }, [active])
      React.useLayoutEffect(() => {
        const canvas = ref.current, room = canvas.parentElement
        const dive = room.querySelector('.fh-pelagic')
        const plate = document.createElement('canvas')
        const sky = plate.getContext('2d'), ctx = canvas.getContext('2d')
        if (!sky || !ctx) return
        let w, h, scale, raf, last, unit, centerY, details, playing = active
        const tau = Math.PI*2
        function glow(c, x, y, r, color) {
          const g = c.createRadialGradient(x, y, 0, x, y, r)
          g.addColorStop(0, color)
          g.addColorStop(1, 'transparent')
          c.fillStyle = g
          c.fillRect(x-r, y-r, r*2, r*2)
        }
        function line(c, color, ...points) {
          c.beginPath()
          c.moveTo(points[0], points[1])
          for (let i=2; i<points.length; i+=2) c.lineTo(points[i], points[i+1])
          c.strokeStyle = color
          c.stroke()
        }
        function crimsonBand() {
          const {sin, cos, abs, min, max} = Math
          const portrait = !preview && h > w * 1.22
          const rx = (portrait ? h : w) * (preview ? .407 : .475)
          const ry = (portrait ? w : h) * (preview ? .68 : .805)
          const economy = budget === 520000
          const size = min(rx,ry), n = preview ? 48 : portrait ? 80 : economy ? 72 : 112
          const lanes = preview ? [-1,-.62,.62,1] : [-1,-.80,-.28,.28,.80,1]
          const smooth = x => (x = min(1,max(0,x)), x*x*(3-2*x))
          let seed = 4027
          const rand = () => (seed = seed*16807%2147483647)/2147483647
          // A shared jagged cut at each station. Mirror the last cut across the seam.
          const cuts = Array.from({length:n},(_,i)=>lanes.map((v,j)=>
            [i+.42*v+.24*(rand()-.5), v+(abs(v)<1 ? .12*(rand()-.5) : 0)]))
          cuts.push(cuts[0].slice().reverse().map(([i,v])=>[i+n,-v]))
          const tiles = []
          for (let i=0;i<n;i++) for (let j=0;j<lanes.length-1;j++) {
            const u = tau*(i+.5)/n
            tiles.push({i,j,u, delay:.76*((i*2/n+.11)%1)+.24*rand(),
              a:rand()*tau, reach:.11+rand()**1.3*.42, speed:rand()+.5,
              spin:(rand()>.5?1:-1)*(1+rand()*2), metal:rand(), depth:rand()-.5})
          }
          // Cache the soft light kernel only. Panels and specular accents move every frame.
          const flare = document.createElement('canvas')
          flare.width = flare.height = 96
          const f = flare.getContext('2d')
          for (const [r,c] of [[48,'#ff061945'],[26,'#ff170c7a'],[10,'#ff421aba'],[4,'#fff3bd']]) glow(f,48,48,r,c)
          function bloom(x,y,r,alpha) {
            ctx.globalAlpha = alpha
            ctx.drawImage(flare,x-r,y-r,2*r,2*r)
            ctx.globalAlpha = 1
          }
          let roll, pitch, twist, breathe
          // Half-twist around the tangent of a lifted circle, with a small camera orbit.
          function project(u,v) {
            const c=cos(u), s=sin(u), slope=.76*cos(2*u), a=u*.5+twist
            const r=1+.234*v*cos(a), b=.234*v*sin(a)/Math.sqrt(1+slope*slope)
            const z=r*s-b*c*slope, k=breathe/(1-.075*z)
            const x=k*rx*(r*c+b*s*slope)
            const y=k*ry*(.38*sin(2*u)+b+pitch*z+roll*x/rx)
            return portrait ? [y,-x,z] : [x,y,z]
          }
          function path(points) {
            ctx.beginPath()
            for (const p of points) ctx.lineTo(p[0],p[1])
            ctx.closePath()
          }
          return t => {
            const {time,stage} = mobiusPhase(t)
            if (!preview && canvas.dataset.phase !== stage) canvas.dataset.phase = stage
            const scatter = smooth((time-8.6)/2.3)*(1-smooth((time-12.6)/2.3))
            const shock = Math.exp(-(((time-15.02)/.24)**2))
            roll = -.175+.063*sin(t*.57)-.12*scatter
            pitch = .084+.076*sin(.71*t)
            twist = .59+.33*sin(t*.52)+.23*scatter
            breathe = 1+.022*sin(t*1.24)-.16*scatter
            const rows = cuts.map(row=>row.map(([i,v])=>project(i*tau/n,v)))
            ctx.lineJoin='round'
            ctx.globalCompositeOperation='lighter'
            for(let i=0;i<n;i+=economy?3:2) {
              const [x,y] = project(tau*i/n,0)
              bloom(x,y,size*.54,((economy ? .43 : .25)+.10*sin(i*.24-t*2))*(1-.77*scatter))
            }
            // Continuous guide wires remain visible through the vortex.
            for (const v of [1.055,1.13,1.34]) {
              ctx.beginPath()
              for(let i=0;i<=2*n;i++) {
                const [x,y]=project(i*tau/n,v+.027*sin(i*tau*4/n-t*2))
                ctx.lineTo(x,y)
              }
              ctx.lineWidth=.85
              ctx.strokeStyle=v>1.3?'#ff544229':'#ff3b2861'
              ctx.stroke()
            }
            ctx.globalCompositeOperation='source-over'
            for (const p of tiles) {
              const {i,j,a,delay,spin,speed,reach}=p
              const out=smooth((time-8.5-delay*1.18)/1.38)
              const back=smooth((time-12.55-delay*1.42)/1.08)
              const loose=out*(1-back)
              const age=time-8.5
              const corners=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]]
              const [x,y,z]=corners[0], q=corners[2]
              const cx=(x+q[0])*.5, cy=(y+q[1])*.5
              p.z=z+loose*p.depth*2
              p.loose=loose
              p.lock=Math.exp(-(((time-13.63-delay*1.42)/.16)**2))
              if (!loose) { p.points=corners; continue }
              const orbit=loose*(.19*age+.32*back)*(.62+speed*.38)
              const dx=cx*cos(orbit)-cy*sin(orbit)-cx+size*reach*cos(a+age*speed)*loose
              const dy=cx*sin(orbit)+cy*cos(orbit)-cy+size*reach*sin(a+age*speed)*loose
              // Finish a whole turn on recall instead of reversing an accumulated spin.
              const ang=spin*age*loose+Math.sign(spin)*tau*Math.round(abs(spin)*.93)*back
              const tilt=cos(loose*speed*age+tau*back)
              const k=1+loose*(p.depth-.19), C=k*cos(ang), S=k*sin(ang)
              p.points=corners.map(([X,Y])=>[cx+dx+C*(X-cx)-S*tilt*(Y-cy),cy+dy+S*(X-cx)+C*tilt*(Y-cy)])
            }
            tiles.sort((a,b)=>a.z-b.z || a.i-b.i || a.j-b.j)
            const weight=max(.65,size/655)
            for (const p of tiles) {
              const {points,j,i,u,metal,loose,lock}=p
              const [A,B,C,D]=points
              const edge=j===0 || j===lanes.length-2
              const pulse=(.5+.5*cos(5*u-4*t+j*.62))**9
              const spec=(.5+.5*sin(7*u-2.3*t+metal*.8+loose*p.spin*5))**14
              const energy=min(1,.13+metal*.24+spec*.46+pulse*.42+lock+shock*.46+loose*.15)
              const red=15+energy**1.65*205
              const hot=energy**3
              if (loose>.03) {
                const d=weight*loose*4
                path([A,D,[D[0]+d,D[1]+d],[A[0]+d,A[1]+d]])
                ctx.fillStyle=metal>.52?'#ff5037':'#840e1e'
                ctx.fill()
              }
              path(points)
              ctx.strokeStyle=loose>.15?'#8c1620':'#3f0714'
              ctx.lineWidth=weight*(2.7+loose*2)
              ctx.stroke()
              ctx.fillStyle='rgb('+red+','+(4+hot*75)+','+(16+hot*43)+')'
              ctx.fill()
              ctx.strokeStyle='#0e0311'
              ctx.lineWidth=weight*1.12
              ctx.stroke()
              ctx.lineWidth=weight*(edge?1.9:1.18)
              line(ctx,hot>.31?'#ffdac0':energy>.42?'#ff7350':'#e92625',A[0],A[1],B[0],B[1],C[0],C[1])
              if (!preview) {
                // Inlaid bus bars, gaps and pale contact tabs.
                const F=j===0?.14:j===lanes.length-2?.86:.38
                const x=A[0]+(D[0]-A[0])*F, y=A[1]+(D[1]-A[1])*F
                const dx=B[0]+(C[0]-B[0])*F-x, dy=B[1]+(C[1]-B[1])*F-y
                ctx.lineWidth=weight*(edge?2.4:1.3)
                line(ctx,edge||pulse>.6?'#ffd4ac':'#ff5345aa',x,y,x+dx*.94,y+dy*.94)
                if (metal>.55) {
                  ctx.lineWidth=weight*3
                  line(ctx,metal>.84?'#fff1cb':'#400416',x,y,x+dx*.26,y+dy*.26)
                }
                if (!edge && (!economy || metal>.76)) {
                  const ax=D[0]-A[0], ay=D[1]-A[1], bx=C[0]-B[0], by=C[1]-B[1]
                  ctx.lineWidth=weight*.85
                  ctx.beginPath()
                  for (const f of [.08,.16,.72,.94]) {
                    ctx.moveTo(A[0]+ax*f,A[1]+ay*f)
                    ctx.lineTo(B[0]+bx*f,B[1]+by*f)
                  }
                  ctx.strokeStyle=pulse>.35?'#ff8c68b0':'#ff362d73'
                  ctx.stroke()
                  if (metal>.39) {
                    ctx.lineWidth=weight*1.2
                    line(ctx,metal>.8?'#ffd093':'#ff523e',x,y,x+dx*.38,y+dy*.38,
                      x+dx*.57+ax*.16,y+dy*.57+ay*.16,x+dx*.86+ax*.16,y+dy*.86+ay*.16)
                  }
                }
                if (lock>.06 || pulse>.8 && edge) bloom(x,y,size*.116,min(1,lock+.44))
              }
            }
            if (preview) return
            ctx.globalCompositeOperation='lighter'
            // Each packet follows a two-turn path, including the opposite rail.
            for(let i=0;i<(economy?16:26);i++) {
              const u=i*2.39+t*(i%3?1.23:-1.73)
              const v=[1.02,.74,.24,1.17,.96,.49][i%6]
              const [x,y,z]=project(u,v)
              const gain=(.85+.15*z)*(1-scatter*.69)
              const [bx,by]=project(u-(i%3?.58:-.58),v)
              const g=ctx.createLinearGradient(bx,by,x,y)
              g.addColorStop(0,'#f1040800')
              g.addColorStop(.67,'#ff3018bd')
              g.addColorStop(1,'#fff2cb')
              ctx.beginPath()
              for(let k=24;k>=0;k--) {
                const [X,Y]=project(u-k*(i%3?.024:-.024),v)
                ctx.lineTo(X,Y)
              }
              ctx.strokeStyle=g
              for (const l of [9,2]) {
                ctx.lineWidth=weight*l
                ctx.globalAlpha=gain*(l===9?.21:1)
                ctx.stroke()
              }
              bloom(x,y,size*.163,gain)
            }
            if (time>14.9) {
              const r=(time-14.9)/1.1
              ctx.globalAlpha=(1-r)**2
              ctx.beginPath()
              ctx.ellipse(0,0,w*r*.89,h*r*.89,0,0,tau)
              ctx.strokeStyle='#ff6246'
              ctx.lineWidth=weight*2
              ctx.stroke()
            }
            ctx.globalCompositeOperation='source-over'
            ctx.globalAlpha=1
          }
        }
        // The cached plate and the animated accents use the same seeded composition at every size.
        function setOrigin(c) {
          // Canvas translations use backing pixels, even when the axes are scaled.
          const ratio = theme === 'mobius' ? scale : 1
          c.setTransform(scale,0,0,scale,ratio*w/2,ratio*centerY)
        }
        let budget = 3200000, sampleTime = 0, samples = 0
        function resize() {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5,
            theme === 'mobius' ? Math.sqrt(budget/(canvas.clientWidth*canvas.clientHeight)) : Infinity)
          if (w === canvas.clientWidth && h === canvas.clientHeight && scale === dpr) return
          w = canvas.clientWidth
          h = canvas.clientHeight
          if (!w || !h) return
          scale = dpr
          canvas.width = plate.width = Math.ceil(w * scale)
          canvas.height = plate.height = Math.ceil(h * scale)
          unit = Math.min(w, h*1.75)
          centerY = h * (theme === 'mobius' ? (preview ? .5 : nursery ? .41 : .49) : nursery ? .355 : .446)
          details = []
          let seed = 713
          const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
          const [base, halo, light] = {
            mobius: ['#07060c','#320610','#ff6351'],
            orbit: ['#020817','#194e80','#9edaff'],
            bio: ['#02100e','#0b513f','#67ffd0'],
            soft: ['#180f23','#803758','#ffb6d9'],
            neon: ['#08071a','#311963','#bb9aff'],
          }[theme]
          setOrigin(sky)
          sky.fillStyle = base
          if (theme === 'mobius') sky.fillRect(-w/2-1,-centerY-1,w+2,h+2)
          else sky.fillRect(-w/2,-centerY,w,h)
          glow(sky,0,0,unit*.52,halo)
          for (let i=0; i<w*h/(theme === 'mobius' ? 5200 : 1050); i++) {
            const x = (random()-.5)*w, y = random()*h-centerY, r = random()**6
            sky.fillStyle = light + (r>.72 ? 'd0' : '55')
            sky.fillRect(x,y,.8+r,.8+r)
            if (r>.86) glow(sky,x,y,5,light+'77')
          }
          if (theme === 'mobius') {
            details.push(crimsonBand())
          } else if (theme === 'orbit') {
            glow(sky,unit*.23,-unit*.16,unit*.32,'#555fb577')
            // Atmospheric limb beneath the inclined, interrupted orbital tracks.
            const radius = w*1.28, horizon = h*(nursery ? .155 : .31)
            const limb = sky.createRadialGradient(0,horizon+radius,radius-h*.14,0,horizon+radius,radius+h*.12)
            for (const [stop,color] of [[0,'#010818'],[.47,'#0b3356'],[.53,'#308cc2'],[.54,'#b4eeff'],[.55,'#2785c588'],[1,'transparent']])
              limb.addColorStop(stop,color)
            sky.fillStyle = limb
            sky.fillRect(-w/2,horizon-h*.12,w,h)
            for (const [a,b,tilt] of [[.244,.237,0],[.251,.244,0],[.332,.098,-.39],[.297,.125,.52]]) {
              const rx = a*unit, ry = b*unit
              details.push({rx,ry,tilt})
              sky.save()
              sky.rotate(tilt)
              sky.beginPath()
              sky.ellipse(0,0,rx,ry,0,0,tau)
              sky.strokeStyle = tilt ? '#a5ddff88' : '#73c7ff66'
              sky.setLineDash(tilt ? [unit*.34,unit*.018] : [unit*.002,unit*.004])
              sky.stroke()
              sky.restore()
            }
          } else if (theme === 'bio') {
            const step = Math.max(4,Math.min(17,unit/80))
            sky.font = Math.max(5,step*.82)+'px monospace'
            for (let col=0; col<w/step; col++) {
              const x = (col+.5)*step-w/2
              if (Math.abs(x)<unit*.12 || random()<.25) continue
              const y = random()*h-centerY, span = 6+random()*24
              const strength = (.34+random()*.62)*Math.min(1,Math.abs(x)/unit*4)
              details.push({x,y,step})
              for (let j=0; j<span; j++) {
                sky.globalAlpha = strength*(1-j/span)
                sky.fillStyle = '#67ffc1'
                sky.fillText(random()>.5?'1':'0',x,y-j*step)
              }
              sky.globalAlpha = 1
            }
            for (const side of [-1,1]) {
              sky.save()
              sky.scale(side,1)
              const u = unit/100
              for (let i=0; i<7; i++) {
                const y = (i-3)*u*1.45, end = (14+random()*9)*u
                line(sky,'#65eab966',w/2,y+6*u,30*u-i*u,y+6*u,24*u-i*u,y,end,y)
                glow(sky,end,y,4,'#83ffcb')
              }
              sky.restore()
            }
          } else if (theme === 'soft') {
            glow(sky,-unit*.26,-h*.12,unit*.32,'#b8548177')
            glow(sky,unit*.26,h*.03,unit*.31,'#795cc1aa')
            for (let i=0; i<36; i++) {
              const x = (i%2?1:-1)*(.19*unit+random()*(w*.40-unit*.19))
              const y = random()*h-centerY, r = unit*(.003+.038*random()**3)
              const bubble = sky.createRadialGradient(x,y,0,x,y,r)
              bubble.addColorStop(0,'#ffd2e111')
              bubble.addColorStop(.82,'#ffd3e942')
              bubble.addColorStop(1,'#ffcbe987')
              sky.fillStyle = bubble
              sky.beginPath()
              sky.arc(x,y,r,0,tau)
              sky.fill()
              glow(sky,x-r*.46,y-r*.62,r*.33,'#fff8ef')
              details.push({x,y,r})
            }
          } else {
            const horizon = h*.115
            for (const side of [-1,1]) {
              const ink = side<0 ? '#28deff' : '#e85aff'
              glow(sky,side*unit*.27,horizon,unit*.32,ink+'66')
              for (let i=0; i<55; i++) {
                const x = side*(unit*.13+random()*(w*.4-unit*.13))
                const y = horizon-h*(.04+random()**2*.45)
                sky.fillStyle = ink+'18'
                sky.fillRect(x,y,side*unit*.009,horizon-y)
                line(sky,ink+'66',x,horizon,x,y,x+side*unit*.009,y)
                details.push({x,y,ink})
              }
              line(sky,ink,0,horizon,side*w/2,horizon)
              for (let i=0; i<=28; i++)
                line(sky,ink+'66',0,horizon,side*i*w/14,h)
              for (let i=1; i<=16; i++) {
                const y = horizon+h*.0024*i*i
                line(sky,ink+'69',0,y,side*w/2,y)
              }
            }
          }
          paint()
        }
        function paint() {
          if (!w || !h) return
          ctx.setTransform(1,0,0,1,0,0)
          ctx.drawImage(plate,0,0)
          setOrigin(ctx)
          const t = phase.current
          details.forEach((d,i) => {
            if (theme === 'mobius') d(t)
            else if (theme === 'orbit') {
              if (i===1) return
              const p = t*(i%2 ? -.036 : .046)+i*2.83+.36
              ctx.save()
              ctx.rotate(d.tilt)
              for (const q of [p,p+Math.PI]) {
                const x = d.rx*Math.cos(q), y = d.ry*Math.sin(q)
                const beam = ctx.createLinearGradient(d.rx*Math.cos(q-.52),d.ry*Math.sin(q-.52),x,y)
                beam.addColorStop(0,'transparent')
                beam.addColorStop(1,'#b6fcff')
                ctx.beginPath()
                ctx.ellipse(0,0,d.rx,d.ry,0,q-.52,q)
                ctx.strokeStyle = beam
                ctx.stroke()
                glow(ctx,x,y,Math.min(20,unit*.022),'#32cdffcc')
                glow(ctx,x,y,4,'#ffffff')
              }
              ctx.restore()
            } else if (theme === 'bio') {
              const k = (t*(.52+i%3*.12)+i*7)%16
              ctx.globalAlpha = Math.sin(k*Math.PI/16)
              ctx.font = Math.max(5,d.step*.82)+'px monospace'
              ctx.fillStyle = '#bbffdb'
              const y = d.y+(Math.floor(k)-10)*d.step
              ctx.fillText((i+Math.floor(k))%2?'1':'0',d.x,y)
              glow(ctx,d.x+d.step*.25,y-d.step*.3,d.step,'#43ff9977')
            } else if (theme === 'soft') {
              const r = Math.max(2,Math.min(9,d.r*.6))
              ctx.globalAlpha = .62+.32*Math.sin(t*.6+i)
              ctx.save()
              ctx.translate(d.x*.86,d.y+22+Math.sin(t*.36+i)*5)
              ctx.scale(r,r)
              ctx.fillStyle = '#ffd9e6'
              ctx.beginPath()
              if (i%4===0) {
                ctx.moveTo(0,1)
                ctx.bezierCurveTo(-2,-.4,-.6,-1.55,0,-.59)
                ctx.bezierCurveTo(.6,-1.55,2,-.4,0,1)
              } else {
                ctx.moveTo(0,-1)
                for (let j=0;j<4;j++) { ctx.quadraticCurveTo(0,0,1,0); ctx.rotate(Math.PI/2) }
              }
              ctx.fill()
              ctx.restore()
            } else if (i%3===0) {
              const k = (i*.37+t*.065)%1
              ctx.globalAlpha = Math.sin(k*Math.PI)
              const y = d.y+(h*.115-d.y)*k
              line(ctx,d.ink,d.x,y,d.x,y+9)
              glow(ctx,d.x,y,7,d.ink)
            }
          })
          ctx.globalAlpha = 1
        }
        function tick(now) {
          if (theme === 'mobius' && now > last) {
            const elapsed = now-last
            phase.current += elapsed/1000
            last = now
            // Only change tessellation while closed. Never replace fragments in flight.
            if (budget > 520000 && w >= 760) {
              sampleTime += elapsed
              if (++samples === 10) {
                if (sampleTime > 520 && phase.current % 16 < 7.5) {
                  budget = 520000
                  canvas.dataset.economy = 'true'
                  resize()
                }
                samples = sampleTime = 0
              }
            }
            paint()
          } else if (now-last >= 80) {
            phase.current += Math.min(now-last, 100)/1000
            last = now
            paint()
          }
          raf = requestAnimationFrame(tick)
        }
        function sync() {
          cancelAnimationFrame(raf)
          if (playing && !document.hidden && !(theme === 'mobius' && reduced.matches) && (!dive?.dataset.layer || dive.dataset.layer === 'room')) {
            last = performance.now()
            raf = requestAnimationFrame(tick)
          }
        }
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
        function freezeBand() {
          if (!reduced.matches) return
          cancelAnimationFrame(raf)
          phase.current = samples = sampleTime = 0
          budget = 3200000
          delete canvas.dataset.economy
          resize()
          paint()
        }
        if (theme === 'mobius' && !preview) {
          phase.current = 0
          reduced.addEventListener('change', freezeBand)
        }
        const size = new ResizeObserver(resize)
        const layer = new MutationObserver(sync)
        size.observe(canvas)
        if (dive) layer.observe(dive, { attributes:true, attributeFilter:['data-layer'] })
        setPlaying.current = value => { playing = value; sync() }
        if (!preview) document.addEventListener('visibilitychange', sync)
        resize()
        sync()
        return () => {
          cancelAnimationFrame(raf)
          delete canvas.dataset.economy
          delete canvas.dataset.phase
          setPlaying.current = null
          reduced.removeEventListener('change', freezeBand)
          size.disconnect()
          layer.disconnect()
          document.removeEventListener('visibilitychange', sync)
        }
      }, [theme, nursery, preview])
      return h('canvas', { ref, className: preview ? 'life-preview' : 'fh-room-bg life-bg', 'data-life': theme, 'aria-hidden': true })
    }
    let roomEntered = false
    function roomEntry(root, enabled) {
      if (!root || roomEntered) return
      roomEntered = true
      try {
        const key = 'fisharium.room.entered'
        if (sessionStorage.getItem(key)) return
        sessionStorage.setItem(key, '1')
      } catch (_) { /* In restricted storage contexts keep the in-memory guard. */ }
      const w = root.clientWidth, h = root.clientHeight
      if (!enabled || window.innerWidth <= 760 || w <= 760 || !h ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

      const bg = root.querySelector('.fh-room-bg')
      if (!bg) return
      let canvas, frame, done = false
      function escape(e) { if (e.key === 'Escape') finish() }
      function finish() {
        if (done) return
        done = true
        window.removeEventListener('keydown', escape)
        window.removeEventListener('resize', finish)
        window.removeEventListener('pagehide', finish)
        cancelAnimationFrame(frame)
        canvas?.remove()
      }
      function start() {
        if (!bg.width || !bg.height) return finish()
        canvas = document.createElement('canvas')
        canvas.className = 'fh-room-entry'
        canvas.setAttribute('aria-hidden', 'true')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return finish()
        ctx.drawImage(bg, 0, 0, w, h)
        root.appendChild(canvas)
        const cells = []
        for (let y = 0; y < h; y += 32) {
          for (let x = 0; x < w; x += 32) {
            const distance = Math.hypot(x + 16 - w / 2, y + 16 - h / 2)
            cells.push({ x, y, radius: distance + Math.random() * 52 })
          }
        }
        cells.sort((a, b) => b.radius - a.radius)
        const max = cells[0].radius
        let began
        function reveal(now) {
          // Paint one intact grey frame.
          if (began === undefined) began = now
          const radius = max * (now - began) / 560
          while (cells.length && cells[cells.length - 1].radius <= radius) {
            const { x, y } = cells.pop()
            ctx.clearRect(x, y, 32, 32)
          }
          if (!cells.length) return finish()
          frame = requestAnimationFrame(reveal)
        }
        frame = requestAnimationFrame(reveal)
      }
      window.addEventListener('keydown', escape)
      window.addEventListener('resize', finish)
      window.addEventListener('pagehide', finish)
      start()
      return finish
    }

    function RoomStage(props) {
      const backplane = !props.reference
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, headingRef, result, lifetime, callProviders, onOpenConnect } = props
      const cameraBridge = (Array.isArray(callProviders) ? callProviders : []).map(p => p && p.camera).find(c => c && typeof c.subscribe === 'function' && typeof c.start === 'function' && typeof c.stop === 'function') || null
      const rootRef = useRef(null)
      React.useLayoutEffect(() => backplane ? undefined : roomEntry(rootRef.current, motionActive && !props.obstructed),
        [backplane, motionActive, props.obstructed])
      const [roomScale, setRoomScale] = useState({ x: 1, y: 1 })
      const [now, setNow] = useState(() => Date.now())
      const [cameraState, setCameraState] = useState('idle')
      const [cameraPresence, setCameraPresence] = useState(CAMERA_PRESENCE_EMPTY)
      const [cameraIssue, setCameraIssue] = useState('')
      const [cameraFrameUrl, setCameraFrameUrl] = useState('')
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      const [callOpen, setCallOpen] = useState(!!props.openTray)
      useEffect(() => { if (props.openTray) setCallOpen(true) },[props.openTray])
      const [roomDirector, setRoomDirector] = useState('full')
      const [roomTake, setRoomTake] = useState(0)
      const roomKeepNearRef = useRef(false)
      useEffect(() => {
        const el = rootRef.current
        if (!el) return undefined
        if (backplane) return
        const fit = () => {
          const rect = el.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            const sx = Math.min(rect.width / 1080, rect.height / 563)
            setRoomScale(prev => Math.abs(prev.x - sx) < 0.0005 ? prev : { x: sx, y: sx })
          }
        }
        fit()
        if (typeof ResizeObserver === 'function') {
          const ro = new ResizeObserver(fit)
          ro.observe(el)
          return () => ro.disconnect()
        }
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
      }, [backplane])
      const liveOn = !!(liveSubtitle && liveSubtitle.active)
      const livePeer = !!(liveOn && liveSubtitle.role === 'peer')
      const liveText = livePeer ? (liveSubtitle.text || '') : ''
      const liveEn = livePeer && liveSubtitle.textEn ? String(liveSubtitle.textEn).slice(0, 1200) : ''
      const roomConnected = !!(liveOn && liveSubtitle.connected)
      const roomSeen = !!(cameraState === 'ready' && cameraPresence.visible)
      const phone = props.narrow && (callOpen || liveOn || props.openTray)
      // Only a local dial starts the steps. Restoring an active session is already front.
      const [stepping, setStepping] = useState(false)
      // Page hide still ends capture. Carry only the framing across a reload.
      const frontKey = 'fisharium.room.front'
      const [restoredFront, setRestoredFront] = useState(() => {
        try {
          return performance.getEntriesByType('navigation')[0]?.type === 'reload' &&
            sessionStorage.getItem(frontKey) === '1'
        } catch (_) { return false }
      })
      useEffect(() => {
        try { sessionStorage.removeItem(frontKey) } catch (_) {}
        if (!roomConnected || phone) return
        const remember = () => {
          try { sessionStorage.setItem(frontKey, '1') } catch (_) {}
        }
        window.addEventListener('pagehide', remember, true)
        return () => window.removeEventListener('pagehide', remember, true)
      }, [roomConnected, phone])
      useEffect(() => { if (liveOn || phone) setRestoredFront(false) }, [liveOn, phone])
      const onDial = useCallback(() => setStepping(motionActive && !phone && !restoredFront),
        [motionActive, phone, restoredFront])
      const callFront = !phone && (liveOn || stepping || restoredFront)
      const roomKeepNear = roomSeen && !callFront
      useEffect(() => {
        if (!motionActive || phone) setStepping(false)
      }, [motionActive, phone])
      useEffect(()=>props.pinRoom?.(callOpen || liveOn || cameraState==='ready' || cameraState==='requesting'),[callOpen,liveOn,cameraState,props.pinRoom])
      roomKeepNearRef.current = roomKeepNear

      // Camera presence only: fullbody idle → approach → bust states → withdraw → fullbody idle.
      // prefersReduced skips both transitions (no autoplay of a moving clip).
      useEffect(() => {
        if (callFront) {
          if (roomDirector !== 'full') setRoomDirector('full')
          return
        }
        if (prefersReduced || !motionOn) {
          const next = roomKeepNear ? 'bust' : 'full'
          if (roomDirector !== next) setRoomDirector(next)
          return
        }
        if (roomKeepNear) {
          if (roomDirector === 'full' || roomDirector === 'withdraw') {
            setRoomTake(n => n + 1)
            setRoomDirector('approach')
          }
        } else if (roomDirector === 'bust' || roomDirector === 'approach') {
          setRoomDirector('withdraw')
        }
      }, [callFront, roomKeepNear, roomDirector, prefersReduced, motionOn])

      const wide = callFront || (!phone && roomDirector === 'full')
      const allowAction = motionActive && (phone || roomDirector === 'bust' || (wide && roomConnected))
      const [gesture, setGesture] = useState({})
      useEffect(() => {
        const now = performance.now()
        setGesture(prev => directCall(prev, liveSubtitle, allowAction, now, undefined, wide))
      }, [liveSubtitle, allowAction, wide])
      const actionId = allowAction && liveSubtitle?.action && gesture.id
      const roomNearClip = nearMedia(liveSubtitle, actionId)

      const onRoomClipEnded = useCallback((ended) => {
        if (callFront && (ended === 'approach_01' || ended === 'withdraw_01')) return
        if (ended === 'approach_01') setRoomDirector(roomKeepNearRef.current ? 'bust' : 'withdraw')
        else if (ended === 'withdraw_01') {
          if (roomKeepNearRef.current) {
            setRoomTake(n => n + 1)
            setRoomDirector('approach')
          } else setRoomDirector('full')
        } else {
          const now = performance.now()
          setGesture(prev => directCall(prev, liveSubtitle, allowAction, now, ended, wide))
        }
      }, [liveSubtitle, allowAction, wide, callFront])
      const requestedClip = phone ? roomNearClip
        : wide ? (roomConnected && motionActive ? wideMedia(liveSubtitle, actionId) : 'idleBreath')
          : roomDirector === 'approach' ? 'approach_01'
            : roomDirector === 'withdraw' ? 'withdraw_01' : roomNearClip
      const [scheduledClip, setDesired] = useState(requestedClip)
      // Do not admit a pending gesture after a new voice/transition takes over.
      const roomDesiredClip = CALL_CLIPS.some(c => c.media === scheduledClip && (c.action || (callFront && c.shot !== 'wide')))
        ? requestedClip : scheduledClip
      const changedAt = useRef(0)
      useEffect(()=>{
        if (requestedClip === scheduledClip) return
        // A short decoder gap between queued sentences is not a new shot.
        // This delays only idle, never releases a gesture or infers playback.
        const gap = liveSubtitle?.queued && !liveSubtitle.outputMuted &&
          (wide ? roomDesiredClip === wideStates.speak && requestedClip === wideStates.idle
            : roomDesiredClip === callStates.get('speak') && requestedClip === callStates.get('idle'))
        const delay = motionActive ? Math.max(gap ? 250 : 0,400-(performance.now()-changedAt.current)) : 0
        const id = setTimeout(()=>{ changedAt.current = performance.now(); setDesired(requestedClip) },delay)
        return ()=>clearTimeout(id)
      },[requestedClip,scheduledClip,roomDesiredClip,motionActive,wide,liveSubtitle?.queued,liveSubtitle?.outputMuted])
      const pet = usePetClips(motionActive, roomDesiredClip, onRoomClipEnded)
      const state = result && result.state ? result.state : null
      const fish = state && state.fish ? state.fish : null
      useEffect(() => {
        if (backplane) return
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [backplane])
      useEffect(() => {
        if (!cameraBridge) {
          setCameraState('unavailable')
          setCameraIssue('')
          setCameraPresence(CAMERA_PRESENCE_EMPTY)
          setCameraFrameUrl('')
          return undefined
        }
        const apply = snapshot => {
          if (!snapshot) return
          setCameraState(String(snapshot.state || 'idle'))
          setCameraIssue(String(snapshot.issue || '').slice(0, 160))
          setCameraPresence(snapshot.presence || CAMERA_PRESENCE_EMPTY)
          setCameraFrameUrl(String(snapshot.frameUrl || ''))
        }
        apply(cameraBridge.snapshot ? cameraBridge.snapshot() : null)
        return cameraBridge.subscribe(apply)
      }, [cameraBridge])
      useEffect(() => {
        if (!cameraBridge) return undefined
        return () => { try { const r = cameraBridge.stop(); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {} }
      }, [cameraBridge])
      const startCamera = useCallback(async () => {
        if (!cameraBridge) { setCameraIssue('camera bridge unavailable'); setCameraState('unavailable'); return }
        setCameraState('requesting')
        setCameraIssue('')
        try { await cameraBridge.start() } catch (err) {
          setCameraIssue(String(err && err.message || err).slice(0, 160))
          setCameraState('blocked')
        }
      }, [cameraBridge])
      const stopCamera = useCallback(() => {
        if (!cameraBridge || cameraBridge.snapshot?.()?.state === 'idle') return
        try { const r = cameraBridge.stop(); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {}
      }, [cameraBridge])
      const wasLive = useRef(false)
      useEffect(()=>{
        if (wasLive.current && !liveOn) { setStepping(false); stopCamera() }
        wasLive.current = liveOn
      },[liveOn,stopCamera])
      useEffect(()=>{
        const hide = ()=>{ if (document.hidden) stopCamera() }
        window.addEventListener('blur',stopCamera)
        window.addEventListener('pagehide',stopCamera)
        document.addEventListener('visibilitychange',hide)
        return ()=>{
          window.removeEventListener('blur',stopCamera)
          window.removeEventListener('pagehide',stopCamera)
          document.removeEventListener('visibilitychange',hide)
        }
      },[stopCamera])
      const fullscreen = async ()=>{
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await rootRef.current.closest('.fh-root').requestFullscreen()
        } catch { setScreenError(isZh?'浏览器未允许全屏':'Fullscreen unavailable') }
      }
      const [screenError,setScreenError] = useState('')
      const motionLabel = prefersReduced ? t('action.motionReduced') : motionOn ? t('action.motionPause') : t('action.motionPlay')
      let cameraSenseLabel = ''
      if (cameraState === 'ready') {
        if (cameraPresence.mode === 'none') cameraSenseLabel = 'LOCAL · …'
        else if (cameraPresence.visible) {
          const near = cameraPresence.nearness === 'near' ? 'NEAR' : cameraPresence.nearness === 'mid' ? 'MID' : 'FAR'
          cameraSenseLabel = (cameraPresence.mode === 'face' ? '' : 'EST · ') + near + (cameraPresence.centered ? ' · CENTER' : '')
        } else {
          cameraSenseLabel = cameraPresence.light === 'dark' ? 'DARK' : cameraPresence.light === 'dim' ? 'DIM · AWAY' : (cameraPresence.mode === 'face' ? 'AWAY' : 'NO FACE')
        }
      }
      const cameraPresenceTitle = isZh ? '只在本机分析画面，不上传。' : 'Analyzed locally on this device; video is not uploaded.'
      const cameraBlockedLabel = /NotAllowed|SecurityError|denied|拒绝/i.test(cameraIssue) ? (isZh?'未授权 · 重试':'CAMERA DENIED · RETRY')
        : /NotReadable|TrackStart/.test(cameraIssue) ? (isZh?'设备占用 · 重试':'CAMERA BUSY · RETRY')
        : /NotFound|NoCamera|no device/i.test(cameraIssue) ? (isZh?'没有摄像头':'NO CAMERA')
        : /bridge|offline|fetch/i.test(cameraIssue) ? (isZh?'摄像头桥不可用':'NO BRIDGE')
        : (isZh?'摄像头不可用 · 重试':'CAMERA UNAVAILABLE')
      // The 0.17 composition stays; these are now live adapter fields.
      // The reference's invented SSGA/SSOA/neuron numbers intentionally die here.
      const source = state && state.source ? state.source : null
      const sourceKind = source && source.kind ? source.kind : null
      const sampleSource = sourceKind === 'fixture' || sourceKind === 'demo' || sourceKind === 'replay'
      const overview = state && state.overview && typeof state.overview === 'object' ? state.overview : {}
      const readouts = state && state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const strip = Array.isArray(overview.strip) ? overview.strip.slice(0, 4) : []
      const kpis = Array.isArray(overview.kpis) ? overview.kpis.slice(0, 3) : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars.slice(0, 3) : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows.slice(0, 5) : []
      const upperKey = (item) => item ? String(item.key || item.label || '').replace(/[_-]+/g, ' ').toUpperCase() : ''
      const plainValue = (item) => {
        if (!item) return '？'
        if (item.enum !== undefined) return String(item.enum).toUpperCase()
        if (typeof item.value === 'number' && Number.isFinite(item.value)) {
          const unit = typeof item.unit === 'string' ? item.unit : ''
          return fmtNumber(item.value) + (unit ? (/^\d/.test(unit) ? ' ' : '') + unit : '')
        }
        if (typeof item.pct === 'number' && Number.isFinite(item.pct)) return fmtNumber(item.pct) + '%'
        return '？'
      }
      const leftSections = [
        { id: 'overview', title: 'OVERVIEW', rows: strip.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
        { id: 'inner', title: 'INNER SIGNAL', rows: kpis.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
        { id: 'readout', title: 'ACTIVE READOUT', rows: bars.map(item => ({ label: upperKey(item), value: typeof item.pct === 'number' ? fmtNumber(item.pct) + '%' : plainValue(item) })) },
        { id: 'trace', title: 'TRACE', rows: rows.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
      ].filter(section => section.rows.length)
      if (!leftSections.length) {
        leftSections.push({ id: 'source', title: 'SOURCE', rows: [
          { label: 'FISH', value: fish && fish.name ? fish.name : '？' },
          { label: 'ADAPTER', value: sourceKind ? String(sourceKind).toUpperCase() : '？' },
        ] })
      }
      const topOne = strip[0] || kpis[0] || bars[0] || null
      const topTwo = strip[1] || kpis[1] || bars[1] || null
      const topThree = strip[2] || kpis[2] || bars[2] || null
      const topText = (item) => item ? upperKey(item) + ' ' + plainValue(item) : '？'
      const gaugeItem = bars.find(item => /attention|focus|memory/i.test(String(item.key || ''))) || bars[0] || null
      const gaugePct = gaugeItem && typeof gaugeItem.pct === 'number' ? Math.max(0, Math.min(100, gaugeItem.pct)) : null
      const gaugeLabel = gaugeItem ? upperKey(gaugeItem) + ' RATIO' : 'ACTIVE RATIO'
      const gaugeValue = gaugePct === null ? '？' : fmtNumber(gaugePct) + '%'
      const memoryItem = strip.concat(kpis).find(item => /memory|remember|记忆/i.test(String(item.key || '') + ' ' + String(item.label || ''))) || null
      const capacityLabel = memoryItem ? upperKey(memoryItem) : 'SOURCE'
      const capacityValue = memoryItem ? plainValue(memoryItem) : (sourceKind ? (sampleSource ? 'SAMPLE' : 'ADAPTER') : '？')
      const stamp = (() => {
        if (!state || !state.generated_at) return '？'
        const d = new Date(state.generated_at)
        if (Number.isNaN(d.getTime())) return '？'
        const p = n => String(n).padStart(2, '0')
        return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
      })()
      const warnCount = result && Array.isArray(result.warnings) ? result.warnings.length : 0
      const lifeSeconds = lifetime ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs) : null
      const lifeText = lifetime ? formatLife(lifeSeconds, false) : '？'
      const lifeParts = /^(\d+) Y (\d+) M (\d+) D /.exec(lifeText)
      const clockDate = new Date(now)
      const realClock = String(clockDate.getHours()).padStart(2, '0') + ':' + String(clockDate.getMinutes()).padStart(2, '0') + ':' + String(clockDate.getSeconds()).padStart(2, '0')
      const dayProgress = Math.max(0, Math.min(100, ((clockDate.getHours() * 3600 + clockDate.getMinutes() * 60 + clockDate.getSeconds()) / 86400) * 100))
      const recognitionRows = [
        ['SUBJECT', fish && fish.name ? fish.name : '？'],
        ['SOURCE', sourceKind ? String(sourceKind).toUpperCase() : (sampleSource ? 'SAMPLE' : '？')],
        ['STATE', state ? 'READY' : '？'],
        ['SYNC', stamp],
      ]
      const roomClipClass = (clip) => clip === 'approach_01' ? ' is-approach'
        : clip === 'withdraw_01' ? ' is-withdraw'
          : CALL_CLIPS.some(c => c.media === clip && c.shot === 'call') ? ' is-bust'
            : ''
      const roomAnimationName = (clip) => clip === 'approach_01'
        ? (roomTake % 2 ? 'fh-room-approach-b' : 'fh-room-approach')
        : clip === 'withdraw_01'
          ? (roomTake % 2 ? 'fh-room-withdraw-b' : 'fh-room-withdraw')
          : 'none'
      const readings = [...strip, ...kpis, ...bars, ...rows].filter(Boolean).slice(0, 3)
      return h('section', { className: 'fh-room-stage fh-room-reference' + (phone ? ' phone-room' : '') + (backplane ? ' backplane tw-room' : '') + (callOpen ? ' is-callopen' : ''), ref: rootRef, 'aria-label': t('room.aria') },
        !phone && h(Pelagic, { result, t, isZh, tidal: backplane, bridge:cameraBridge, ready:cameraState==='ready', blocked:callOpen||liveOn||props.obstructed, reduced:prefersReduced||!motionOn }),
        phone ? null : backplane ? h(React.Fragment, null,
          h(LifeBackdrop, { theme: props.lifeTheme, active: motionActive }),
          h('div', { className: 'tw-readings' }, [0, 1, 2].map(i => {
            const item = readings[i], value = plainValue(item)
            return h('div', { key: i }, h('span', null, item ? (isZh && item.label || upperKey(item)) : 'CH 0' + (i+1)),
              h('strong', null, value === '？' || !value ? (isZh ? '未适配' : 'Unmapped') : value))
          })),
          h(MotionSwitch, { t, reduced: prefersReduced, motionOn, toggle: onToggleMotion })
        ) : h(LifeBackdrop, { theme: props.lifeTheme, active: motionActive && !props.obstructed }),
        !phone && !backplane && h('div', { className: 'fh-room-shade', 'aria-hidden': 'true' }),
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, fish && fish.name ? fish.name : 'Fisharium'),
        !phone && h('div', { className: 'fh-ref-canvas', style: { '--fh-ref-sx': String(roomScale.x), '--fh-ref-sy': String(roomScale.y) } },
          !backplane && h('div', { className: 'fh-ref-top' },
            h('span', { className: 'fh-ref-logo', 'aria-hidden': 'true' }),
            h('div', { className: 'fh-ref-top-a' },
              h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' }),
              h('span', null, topText(topOne))
            ),
            h('div', { className: 'fh-ref-top-b' },
              h('span', { className: 'fh-ref-top-line1' }, topText(topTwo), h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' })),
              h('span', { className: 'fh-ref-top-line2' }, h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' }), ' ' + topText(topThree))
            ),
            h('div', { className: 'fh-ref-alerts' }, h('span', null, 'ALERTS'), h('b', null, String(warnCount))),
            h('div', { className: 'fh-ref-neuron' },
              h('span', null, gaugeLabel + ' ' + gaugeValue),
              h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' })
            )
          ),
          !backplane && h('aside', { className: 'fh-ref-left' },
            leftSections.map(section => h('section', { key: section.title, className: 'fh-ref-block' },
              h('h2', null, section.title),
              section.rows.map((row, i) => h('div', { key: i, className: 'fh-ref-row' },
                h('span', null, row.label),
                h('b', null, row.value)
              ))
            ))
          ),
          h('aside', { className: 'fh-ref-right' },
            (!backplane || cameraBridge) && h('div', { className: 'fh-ref-camera' + (cameraState === 'ready' ? ' is-live' : '') + (cameraState === 'ready' && cameraPresence.visible ? ' has-you' : ''), 'aria-label': 'FRONT CAMERA', 'data-state': cameraState, 'data-presence': cameraState === 'ready' ? (cameraPresence.visible ? cameraPresence.nearness || 'mid' : cameraPresence.mode === 'none' ? 'sensing' : 'away') : 'off' },
              cameraState === 'ready'
                ? h(React.Fragment, null,
                    cameraFrameUrl
                      ? h('img', { className: 'fh-ref-camera-video', src: cameraFrameUrl, alt: '前置摄像头画面', draggable: false, onClick: stopCamera })
                      : h('div', { className: 'fh-ref-camera-wait', 'aria-hidden': 'true' }, '…'),
                    h('button', { type: 'button', className: 'fh-ref-camera-stop', onClick: stopCamera, 'aria-label': '关闭前置摄像头', title: '关闭前置摄像头' }, isZh?'你 · 本机':'You · local'),
                    cameraSenseLabel ? h('span', { className: 'fh-ref-camera-sense', title: cameraPresenceTitle }, cameraSenseLabel) : null
                  )
                : h('div', { className: 'fh-ref-camera-idle' },
                    h('span', { className: 'fh-ref-camera-title' }, 'FRONT CAMERA'),
                    h('button', {
                      type: 'button', className: 'fh-ref-camera-start',
                      disabled: cameraState === 'requesting' || cameraState === 'unavailable',
                      title: cameraIssue || undefined,
                      onClick: () => { void startCamera() },
                    }, cameraState === 'requesting' ? 'REQUESTING…' : cameraState === 'unavailable' ? (isZh?'摄像头桥不可用':'NO BRIDGE') : cameraState === 'blocked' ? cameraBlockedLabel : 'ENABLE CAMERA')
                  )
            ),
            !backplane && h('h2', { className: 'fh-ref-recog-title' }, 'RECOGNITION'),
            !backplane && h('div', { className: 'fh-ref-recog' }, recognitionRows.map((item, i) => h('div', { key: item[0], className: 'fh-ref-reco' + ((i === 0 || i === 3) ? ' is-hi' : '') },
              h('span', null, item[0]), h('b', { title: item[1] }, item[1])
            ))),
            h('button', {
              type: 'button', className: 'fh-ref-calltoggle' + (liveOn ? ' is-live' : ''),
              'aria-expanded': !!callOpen, onClick: () => setCallOpen(v => !v),
            }, callOpen ? (isZh?'收起通话':'Hide call') : (liveOn ? (liveSubtitle.handsFree?'连续语音 · 开':'CALL · LIVE') : 'CALL')),
          )
        ),
        h('div',{className:'fh-call-dock'},
          screenError && h('span',null,screenError),
          !phone && liveText ? h('div', { className: 'fh-room-livecaption', title: liveText, role: 'status', 'aria-live': 'polite' },
            h('p', { className: 'fh-room-livezh' }, liveText),
            liveEn ? h('p', { className: 'fh-room-liveen' }, liveEn) : null
          ) : null,
            h('div', { className: 'fh-room-calltray', hidden: !callOpen && !phone, 'aria-hidden': !callOpen && !phone },
              h(CallView, { fullscreen, phone:phone && {
                name:fish?.name || (isZh?'大肥鱼':'Da Fei Yu'),
                close:()=>{ stopCamera(); setCallOpen(false); if (props.openTray) props.back() },
                camera:!!cameraBridge, cameraState, cameraFrameUrl, cameraBlockedLabel, startCamera, stopCamera
              }, compact: true, embedded: true, onDial, t, isZh, callProviders: callProviders || [], motionActive: false, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
            )
        ),
        !backplane && !phone && h('div', { className: 'fh-ref-bottomcanvas', style: { '--fh-ref-sx': String(roomScale.x) } },
          h('div', { className: 'fh-ref-bottom' },
            h('button', { type: 'button', className: 'fh-ref-pause', disabled: !!prefersReduced, onClick: onToggleMotion, 'aria-label': motionLabel, title: motionLabel },
              h('span', { className: (motionOn && !prefersReduced) ? 'fh-ref-pause-glyph is-pause' : 'fh-ref-pause-glyph is-play', 'aria-hidden': 'true' })
            ),
            h('div', { className: 'fh-ref-count' },
              lifeParts ? h(React.Fragment, null,
                h('span', { key: 'y' }, lifeParts[1]), h('small', { key: 'yu' }, 'Y'),
                h('span', { key: 'm' }, lifeParts[2]), h('small', { key: 'mu' }, 'M'),
                h('span', { key: 'd' }, lifeParts[3]), h('small', { key: 'du' }, 'D'),
                h('span', { key: 't' }, realClock)
              ) : h('span', null, lifeText)
            ),
            h('div', { className: 'fh-ref-ratio' }, h('span', null, gaugeLabel), h('b', null, gaugeValue)),
            h('div', { className: 'fh-ref-capacity' }, h('span', null, capacityLabel + ' ' + capacityValue), h('i', { className: 'fh-ref-capacity-code', 'aria-hidden': 'true' }))
          )
        ),
        !backplane && !phone && h('div', { className: 'fh-room-daybar', role: 'progressbar', 'aria-label': '24 小时进度', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(dayProgress) }, h('i', { style: { width: dayProgress + '%' } })),
        h('div', {
          className: 'fh-room-figure' + (callFront ? ' in-call' : '') + (callFront && roomSeen ? ' sees-user' : '') +
            (motionActive && stepping && !phone ? ' is-stepping' : '') + (motionActive ? '' : ' is-still'),
          onAnimationEnd: e => { if (e.target === e.currentTarget) setStepping(false) },
          'aria-hidden': 'true'
        },
          h('video', { ref: pet.videoARef, className: 'fh-room-vid' + (pet.activeSlot === 'a' ? ' is-on' : '') + roomClipClass(pet.slotClips.a), style: { animationPlayState: motionActive ? 'running' : 'paused', animationName: roomAnimationName(pet.slotClips.a) }, src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !ROOM_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
          h('video', { ref: pet.videoBRef, className: 'fh-room-vid' + (pet.activeSlot === 'b' ? ' is-on' : '') + roomClipClass(pet.slotClips.b), style: { animationPlayState: motionActive ? 'running' : 'paused', animationName: roomAnimationName(pet.slotClips.b) }, src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !ROOM_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') }),
          // Keep a decoded wide first frame behind camera shots for an immediate cut on dial.
          (roomClipClass(pet.slotClips.a) || roomClipClass(pet.slotClips.b)) && h('video', {
            className:'fh-room-vid call-cover', src:MEDIA.pet.idleBreath, muted:true, playsInline:true, preload:'auto', tabIndex:-1
          })
        )
      )
    }

    function projectV2LegacySkin(result) {
      if (!result || result.phase !== 'ready' || !result.state || result.state.schema !== FISHARIUM_SCHEMA_V2 || !result.state.anatomy || result.state.anatomy.mode !== 'legacy_15') return result
      const byId = new Map((result.state.anatomy.parts || []).map(p => [p.id, p]))
      const organs = []
      for (const o of ORGANS) {
        const part = byId.get(o.id)
        if (!part) continue
        organs.push({ id: o.id, name: part.label, status: part.status || 'unavailable', source: part.source, updated_at: part.updated_at, metrics: Array.isArray(part.metrics) ? part.metrics : [] })
      }
      return Object.assign({}, result, { state: Object.assign({}, result.state, { organs, capabilities: { organs: organs.map(o => o.id) } }) })
    }

    function V02Stage(props) {
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, onReplay, onOpenSystem, onOpenOrgans, lifetime, hidden, organStates, headingRef, result, showDefaultVisual, onToggleDefaultVisual, callProviders, onOpenConnect } = props
      const stageRef = useRef(null)
      const [fullscreen, setFullscreen] = useState(false)
      const [now, setNow] = useState(() => Date.now())
      const [hoverSysId, setHoverSysId] = useState(null)
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      const fullscreenTarget = () => {
        const s = stageRef.current
        return s && s.closest ? (s.closest('.fh-viewport') || s) : s
      }
      useEffect(() => {
        const onFs = () => setFullscreen(document.fullscreenElement === fullscreenTarget())
        document.addEventListener('fullscreenchange', onFs)
        onFs()
        return () => document.removeEventListener('fullscreenchange', onFs)
      }, [])
      useEffect(() => {
        if (hidden === 'hidden' || !lifetime || lifetime.kind !== 'since') return undefined
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [hidden, lifetime && lifetime.kind, lifetime && lifetime.ms])
      const toggleFullscreen = () => {
        const el = fullscreenTarget()
        if (!el) return
        if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen().catch(() => {}) }
        else if (typeof el.requestFullscreen === 'function') el.requestFullscreen().catch(() => {})
      }
      const lifeSeconds = lifetime ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs) : null
      const lifeText = lifetime ? formatLife(lifeSeconds, isZh) : '？'
      const lifeHint = lifetime ? (lifetime.kind === 'since' ? t('life.basisSince') : t('life.basisDuration')) : t('life.basisNone')
      const lifeLabel = lifetime && lifetime.kind === 'duration' ? t('life.accumLabel') : t('life.label')

      // v1.2: adapter mode never falls back to the old 大肥鱼 DEMO numbers.
      const demoMode = !result || result.phase === 'none'
      const adapterMode = !demoMode
      const state = result && result.state ? result.state : null
      const loading = !!result && result.phase === 'loading'
      const invalid = !!result && (result.phase === 'invalid' || result.phase === 'error')
      const brand = state && state.brand && typeof state.brand === 'object' ? state.brand : {}
      const overview = state && state.overview && typeof state.overview === 'object' ? state.overview : {}
      const readouts = state && state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const strip = Array.isArray(overview.strip) ? overview.strip.slice(0, 6) : []
      const kpis = Array.isArray(overview.kpis) ? overview.kpis.slice(0, 4) : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars.slice(0, 6) : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows.slice(0, 12) : []
      const fish = state && state.fish ? state.fish : null
      const sourceKind = state && state.source ? state.source.kind : null
      const sourceLabel = state && state.source ? state.source.label : (result && result.adapter ? result.adapter.label : '')
      const sampleSource = sourceKind === 'fixture' || sourceKind === 'demo' || sourceKind === 'replay'
      const enumRow = rows.find(r => r.enum !== undefined)
      const toneColor = { info: '#59c3ff', ok: '#54d3bc', warn: '#ffb454', danger: '#ff6b6b' }

      // v0.4: eight HD clips. In DEMO mode this is an explicitly-labelled preview
      // rotation only; with an adapter the clip follows that state's safe fields.
      const [demoStep, setDemoStep] = useState(0)
      const [pulseClip, setPulseClip] = useState(null)
      const prevPhaseRef = useRef(result ? result.phase : 'none')
      const prevAdapterRef = useRef(result && result.adapter ? result.adapter.id : null)
      const prevMemoryRef = useRef(petMemoryMark(result && result.state))
      useEffect(() => {
        if (!demoMode || hidden === 'hidden') return undefined
        const id = window.setInterval(() => setDemoStep(s => s + 1), 5200)
        return () => window.clearInterval(id)
      }, [demoMode, hidden])
      useEffect(() => {
        if (demoMode) return
        const prevPhase = prevPhaseRef.current
        const prevAdapter = prevAdapterRef.current
        const nextAdapter = result && result.adapter ? result.adapter.id : null
        const nextPhase = result ? result.phase : 'none'
        const prevMemory = prevMemoryRef.current
        const nextMemory = petMemoryMark(result && result.state)
        let pulse = null
        if (prevAdapter === null && nextAdapter !== null) pulse = 'wave'
        else if (prevAdapter !== null && nextAdapter !== null && prevAdapter !== nextAdapter) pulse = 'wave'
        else if (prevPhase === 'loading' && nextPhase === 'ready') pulse = 'happy'
        else if (prevMemory !== null && nextMemory !== null && nextMemory > prevMemory) pulse = 'eat'
        if (pulse) setPulseClip(pulse)
        prevPhaseRef.current = nextPhase
        prevAdapterRef.current = nextAdapter
        prevMemoryRef.current = nextMemory
      }, [result && result.phase, result && result.adapter && result.adapter.id, result && result.state])
      useEffect(() => {
        if (!pulseClip) return undefined
        const id = window.setTimeout(() => setPulseClip(null), 6000)
        return () => window.clearTimeout(id)
      }, [pulseClip])
      const demoClip = CLIP_ORDER[demoStep % CLIP_ORDER.length]
      let wantedClip
      if (demoMode) wantedClip = demoClip
      else if (loading) wantedClip = 'seek'
      else if (invalid) wantedClip = 'uneasy'
      else if (state) wantedClip = pulseClip || petBaseClip(result)
      else wantedClip = pulseClip || 'idle'
      const showPetVideos = true
      const pet = usePetClips(motionActive && showPetVideos, wantedClip, () => setPulseClip(null))

      const focusSys = useMemo(() => {
        if (demoMode) return SYSTEMS[0]
        let best = SYSTEMS[0]
        let bestRank = 99
        let bestCount = -1
        for (const s of SYSTEMS) {
          const st = systemStatus(s.id, organStates || {})
          const rank = Object.prototype.hasOwnProperty.call(STATUS_RANK, st) ? STATUS_RANK[st] : 99
          let unlocked = 0
          for (const sub of (SUBS_BY_SYS[s.id] || [])) if (subsystemStatus(sub, organStates || {}) !== 'locked') unlocked += 1
          if (rank < bestRank || (rank === bestRank && unlocked > bestCount)) { best = s; bestRank = rank; bestCount = unlocked }
        }
        return best
      }, [demoMode, organStates])
      const shownSys = hoverSysId ? (SYS_BY_ID[hoverSysId] || focusSys) : focusSys
      const sysMeta = SYS_META2[shownSys.id] || { name: shownSys.name, en: shownSys.tag }
      const col = SYS_COLORS2[shownSys.id] || shownSys.color
      const dockSystems = sortByStatus(SYSTEMS, s => systemStatus(s.id, organStates || {}))

      const brandTitle = demoMode ? '大肥鱼意识' : (brand.title || (fish && fish.name) || 'Fisharium')
      const brandSub = demoMode ? '数字生命计划 / DIGITAL LIFE PROJECT' : (brand.subtitle || sourceLabel || t('stage.caption.adapterSub'))
      const observerText = demoMode ? t('stage.observer') : (brand.observer_label || (fish && fish.name) || '？')
      const observerSub = demoMode ? t('stage.observerSub') : (sourceLabel || '？')
      let badgeText = t('common.demoLong')
      if (adapterMode) {
        if (loading) badgeText = t('source.loading')
        else if (invalid) badgeText = t('source.invalid')
        else if (state) badgeText = sampleSource ? t('stage.badgeSample') : t('stage.badgeAdapter')
        else badgeText = t('stage.badgeAdapter')
      }
      const dayText = demoMode ? t('common.demoLong') : (lifetime ? t('stage.day', { n: Math.floor(lifeSeconds / 86400) + 1 }) : t('stage.adapterDay'))
      const clockMain = demoMode ? '旧回放示例' : (sourceLabel ? clipText(sourceLabel, 34) : '？')
      const clockSub = demoMode ? 'DEMO 数值 · 非新鱼 live' : (state && state.generated_at ? String(state.generated_at).replace('T', ' ').slice(0, 19) : (loading ? t('source.loading') : t('stage.readings.fromAdapter')))

      const capName = demoMode ? t('stage.caption.name') : (fish ? (fish.name + (fish.variant ? ' · ' + fish.variant : '')) : '？')
      const capLine = demoMode ? t('stage.caption.mood') : (brand.subtitle || sourceLabel || t('stage.caption.adapterSub'))
      const recogObject = demoMode ? t('stage.recog.objectValue') : (fish ? (fish.name + (fish.variant ? ' · ' + fish.variant : '')) : '？')
      const recogId = demoMode ? demoMaskValue(t('stage.recog.idValue')) : (fish ? fish.id : '？')
      const recogState = demoMode ? t('stage.recog.stateValue') : (enumRow ? t('enum.' + enumRow.enum) : (state ? t('status.' + systemStatus(shownSys.id, organStates)) : '？'))
      const recogAttach = demoMode ? demoMaskValue(t('stage.val.attachment')) : '？'
      const recogStage = demoMode ? '？' : '？'
      const capMetaMain = demoMode ? t('stage.caption.metaMood') : (sourceLabel || '？')
      const capMetaSub = demoMode ? t('stage.caption.metaLang') : t('status.' + systemStatus(shownSys.id, organStates))
      const liveCaptionOn = !!(liveSubtitle && liveSubtitle.active)
      const liveCaptionText = liveCaptionOn ? (liveSubtitle.text || t('call.subtitle.waiting')) : capLine
      const liveCaptionRole = liveSubtitle && liveSubtitle.role ? liveSubtitle.role : ''
      const liveCaptionEn = liveCaptionOn
        ? (liveCaptionRole === 'peer' ? t('call.subtitle.peer') : liveCaptionRole === 'user' ? t('call.subtitle.user') : t('call.subtitle.system'))
        : t('stage.caption.sub')

      const demoStrip = [
        [t('stage.strip.load'), '？', 3, null],
        [t('stage.strip.memory'), '？', 96, null],
        [t('stage.strip.actions'), '？', null, null],
        [t('stage.strip.milestones'), '？', null, null],
        [t('stage.strip.attachment'), t('stage.val.attachment'), null, null],
        [t('stage.strip.stage'), '？', null, null],
      ]
      let stripNodes
      if (demoMode) {
        stripNodes = demoStrip.map(([label, val, bar, small], i) => h('div', { className: 'ms-cell', key: i },
          h('span', null, label, i === 0 ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null),
          h('b', { id: i === 0 ? 'msLoad' : i === 1 ? 'msMem' : i === 2 ? 'msActions' : i === 3 ? 'msMiles' : i === 4 ? 'msAttach' : 'msStage', style: i === 4 ? { fontSize: '12px' } : null }, val, small ? h('small', null, small) : null),
          bar != null ? h('div', { className: 'ms-bar' }, h('i', { id: i === 0 ? 'msLoadBar' : 'msMemBar', style: { width: '0%' } })) : null
        ))
      } else if (strip.length) {
        stripNodes = strip.map((item, i) => {
          const pct = item.pct === undefined ? null : Math.max(0, Math.min(100, item.pct))
          return h('div', { className: 'ms-cell', key: 's-' + item.key + '-' + i },
            h('span', null, item.label),
            h('b', null, fmtNumber(item.value) + (item.unit || '')),
            pct != null ? h('div', { className: 'ms-bar' }, h('i', { style: { width: pct + '%' } })) : null
          )
        })
        for (let i = strip.length; i < 6; i += 1) stripNodes.push(h('div', { className: 'ms-cell fh-cell-empty', key: 's-empty-' + i }, h('span', null, '？'), h('b', null, '？')))
      } else {
        stripNodes = [h('div', { className: 'ms-cell fh-strip-empty', key: 's-empty', style: { gridColumn: '1 / -1' } }, h('span', null, t('stage.noOverview')), h('b', null, '？'))]
      }

      let kpiNodes
      if (demoMode) {
        kpiNodes = [
          h('div', { className: 'v20-kpi', key: 'k0' }, h('span', null, t('stage.kpi.valence')), h('b', null, '？'), h('em', null, t('stage.kpi.valenceNote'))),
          h('div', { className: 'v20-kpi', key: 'k1' }, h('span', null, t('stage.kpi.memory')), h('b', null, '？'), h('em', null, t('stage.kpi.memoryUnit'))),
          h('div', { className: 'v20-kpi', key: 'k2' }, h('span', null, t('stage.kpi.actions')), h('b', null, '？'), h('em', null, t('stage.kpi.actionsUnit'))),
          h('div', { className: 'v20-kpi', key: 'k3' }, h('span', null, t('stage.kpi.milestones')), h('b', null, '？')),
        ]
      } else if (kpis.length) {
        kpiNodes = kpis.map((item, i) => h('div', { className: 'v20-kpi', key: 'k-' + item.key + '-' + i },
          h('span', null, item.label),
          h('b', null, fmtNumber(item.value)),
          item.unit ? h('em', null, item.unit) : null
        ))
        for (let i = kpis.length; i < 4; i += 1) kpiNodes.push(h('div', { className: 'v20-kpi fh-kpi-empty', key: 'k-empty-' + i }, h('span', null, '？'), h('b', null, '？')))
      } else {
        kpiNodes = [h('div', { className: 'v20-kpi fh-kpi-empty', key: 'k-empty', style: { gridColumn: '1 / -1' } }, h('span', null, t('stage.noOverview')), h('b', null, '？'))]
      }

      let stateRowNodes
      if (demoMode) {
        stateRowNodes = DEMO_STATE_ROWS.map(([key, val]) => h('div', { className: 'mrow', key }, h('span', null, t(key)), h('b', null, demoMaskValue(demoRowValue(val, t)))))
      } else if (rows.length) {
        stateRowNodes = rows.map((row, i) => h('div', { className: 'mrow', key: 'r-' + row.key + '-' + i },
          h('span', null, row.label),
          h('b', null, row.enum !== undefined ? t('enum.' + row.enum) : fmtNumber(row.value) + (row.unit || ''))
        ))
      } else {
        stateRowNodes = [h('div', { className: 'mrow fh-row-empty', key: 'r-empty' }, h('span', null, t('stage.noStateRows')), h('b', null, '？'))]
      }

      let readoutNodes
      if (demoMode) {
        readoutNodes = DEMO_READINGS2.map(([key, v, c]) => h('div', { className: 'reading-row', key },
          h('span', { className: 'rk' }, t(key)),
          h('div', { className: 'bar' }, h('i', { style: { width: '0%', background: c } })),
          h('b', { className: 'rv' }, '？')
        ))
      } else if (bars.length) {
        readoutNodes = bars.map((bar, i) => h('div', { className: 'reading-row', key: 'b-' + bar.key + '-' + i },
          h('span', { className: 'rk' }, bar.label),
          h('div', { className: 'bar' }, h('i', { style: { width: bar.pct + '%', background: toneColor[bar.tone || 'info'] } })),
          h('b', { className: 'rv' }, bar.pct + '%')
        ))
      } else {
        readoutNodes = [h('div', { className: 'reading-row fh-reading-empty', key: 'b-empty' }, h('span', { className: 'rk' }, t('stage.noBars')), h('b', { className: 'rv' }, '？'))]
      }

      return h('div', { className: 'stage life-stage', ref: stageRef, 'data-fh-demo': demoMode ? 'true' : 'false' },
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, 'Fisharium 鱼境 · ' + t('action.home') + ' · ' + (demoMode ? t('common.demoLong') : badgeText)),
        showPetVideos
          ? h('div', { className: 'pet-wrap', 'aria-hidden': 'true' },
              h('video', { ref: pet.videoARef, className: 'pet-vid' + (pet.activeSlot === 'a' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
              h('video', { ref: pet.videoBRef, className: 'pet-vid' + (pet.activeSlot === 'b' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') })
            )
          : h('div', { className: 'pet-wrap fh-avatar-wrap', 'aria-hidden': 'true' }, h(NeutralAvatar, { name: fish ? fish.name : '？', label: t('visual.placeholderLabel') })),
        h('div', { className: 'life-shell' },
          h('header', { className: 'v20-top' },
            h('div', { className: 'life-brand' },
              h('div', { className: 'life-mark life-eye', 'aria-hidden': 'true' }, h('i')),
              h('div', null,
                h('h1', null, brandTitle, demoMode ? [' ', h('span', { className: 'brand-model', key: 'bm' }, '550W')] : null),
                h('p', null, brandSub)
              )
            ),
            h('div', { className: 'v20-title' },
              h('div', { className: 'sys-title-wrap on', style: { '--tc': col, '--tc-rgb': hexToRgbStr(col) } },
                h('div', { className: 'st-kicker mono' }, h('span', { className: 'st-code' }, shownSys.id), h('i'), h('span', { className: 'st-en' }, sysMeta.en)),
                h('div', { className: 'st-name' }, sysMeta.name),
                h('div', { className: 'st-line', 'aria-hidden': 'true' }),
                h('div', { className: 'st-sub mono' }, String((SUBS_BY_SYS[shownSys.id] || []).length).padStart(2, '0') + ' 个小系统')
              ),
              h('span', { className: 'v20-day' }, dayText)
            ),
            h('div', { className: 'v20-status' },
              h('span', { className: 'v20-badge' }, h('i', { className: 'dot' }), h('span', { id: 'modeBadge' }, badgeText)),
              h('div', { className: 'v20-clock' }, h('span', { id: 'simClock', title: sourceLabel || undefined }, clockMain), h('small', { id: 'simSub' }, clockSub)),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onReplay }, t('action.replay')),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onToggleMotion, disabled: prefersReduced, title: prefersReduced ? t('action.motionReduced') : '' }, prefersReduced ? t('action.motionReduced') : (motionOn ? t('action.motionPause') : t('action.motionPlay'))),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: toggleFullscreen }, fullscreen ? t('action.exitFullscreen') : t('action.fullscreen'))
            )
          ),
          h('div', { className: 'moss-strip' }, ...stripNodes),
          h('main', { className: 'life-main' },
            h('aside', { className: 'life-left' },
              h('div', { className: 'life-tag' },
                h('span', { className: 'life-pulse', 'aria-hidden': 'true' }),
                h('div', null, h('b', null, observerText), h('span', null, observerSub)),
                demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null
              ),
              h('section', { className: 'hud-block' },
                h('div', { className: 'hud-h' }, h('span', null, t('stage.block.system')), h('i', null, demoMode ? '01' : 'ADAPTER')),
                h('div', { className: 'v20-kpis', id: 'v20Kpis' }, ...kpiNodes)
              ),
              h('section', { className: 'hud-block' },
                h('div', { className: 'hud-h' }, h('span', null, t('stage.block.state')), h('i', null, demoMode ? 'DEMO' : 'v1.2')),
                h('div', { className: 'moss-rows', id: 'mossRows' }, ...stateRowNodes)
              )
            ),
            h('section', { className: 'life-center' },
              h('div', { className: 'life-window', id: 'heroStage', 'aria-hidden': 'true' }),
              h('div', { className: 'life-caption' + (liveCaptionOn ? ' is-live-sub' : '') },
                h('div', { className: 'caption-id' }, h('b', null, capName), h('span', { id: 'v20HeroSub', 'aria-live': liveCaptionOn ? 'polite' : undefined }, liveCaptionText)),
                h('div', { className: 'caption-en' }, liveCaptionEn),
                h('div', { className: 'caption-meta', id: 'v20Mood' }, h('span', null, capMetaMain), h('span', null, capMetaSub))
              )
            ),
            h('aside', { className: 'life-right' },
              h('section', { className: 'moss-orb' },
                h('div', { className: 'orb-head' }, h('span', null, t('stage.recog.title')), h('i', null, demoMode ? 'DEMO' : 'ADAPTER')),
                h('div', { className: 'orb-wrap' },
                  h('div', { className: 'orb', 'aria-hidden': 'true' },
                    h('svg', { viewBox: '0 0 120 120', focusable: 'false' },
                      h('circle', { cx: 60, cy: 60, r: 51 }),
                      h('ellipse', { cx: 60, cy: 60, rx: 52, ry: 20 }),
                      h('ellipse', { cx: 60, cy: 60, rx: 22, ry: 52 }),
                      h('path', { d: 'M15 47C34 58 86 74 106 63' }),
                      h('circle', { cx: 34, cy: 30, r: 1.4 }),
                      h('circle', { cx: 72, cy: 19, r: 1.1 }),
                      h('circle', { cx: 93, cy: 41, r: 1.5 }),
                      h('circle', { cx: 79, cy: 72, r: 1.2 }),
                      h('circle', { cx: 46, cy: 84, r: 1.4 }),
                      h('circle', { cx: 21, cy: 64, r: 1.1 })
                    )
                  ),
                  h('div', { className: 'rec-list' },
                    h('div', null, h('span', null, t('stage.recog.object')), h('b', null, recogObject)),
                    h('div', null, h('span', null, t('stage.recog.id')), h('b', null, recogId)),
                    h('div', null, h('span', null, t('stage.recog.state')), h('b', null, recogState)),
                    h('div', null, h('span', null, t('stage.recog.attach')), h('b', null, recogAttach)),
                    h('div', null, h('span', null, t('stage.recog.stage')), h('b', null, recogStage))
                  )
                )
              ),
              h('section', { className: 'v20-card readings' },
                h('div', { className: 'card-head' }, h('h3', null, t('stage.readings.title')), h('span', { id: 'v20ReadingNote' }, demoMode ? t('stage.readings.now') : t('stage.readings.fromAdapter'))),
                h('div', { className: 'reading-list', id: 'v20Readings' }, ...readoutNodes)
              )
            )
          ),
          h('nav', { className: 'life-dock', 'aria-label': t('stage.dock.label') },
            h('span', { className: 'dock-label' }, t('stage.dock.label')),
            h('div', { className: 'wheel-dock', id: 'wheelDock' },
              dockSystems.map(s => h('button', { key: s.id, type: 'button', className: 'dock-item', style: { '--c': SYS_COLORS2[s.id] || s.color, '--c-rgb': hexToRgbStr(SYS_COLORS2[s.id] || s.color) }, onClick: () => onOpenSystem(s.id), onMouseEnter: () => setHoverSysId(s.id), onMouseLeave: () => setHoverSysId(v => v === s.id ? null : v), title: t('stage.enter', { name: dataName(s, isZh) }) },
                h('i', null), h('b', null, s.code), h('span', null, dataName(s, isZh))
              ))
            ),
            h('button', { type: 'button', className: 'life-all', onClick: onOpenOrgans }, t('stage.dock.organs'))
          ),
          h('footer', { className: 'moss-foot' },
            h('div', { className: 'mf-clock' },
              h('span', { className: 'mf-label' }, lifeLabel),
              h('div', { className: 'mf-time', id: 'bigClock', title: lifeHint }, lifeText)
            ),
            h('div', { className: 'mf-meter' },
              h('div', { className: 'mf-line' }, h('span', null, t('stage.footer.mem'), demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null), h('b', null, '？')),
              h('div', { className: 'mf-bar' }, h('i', { id: 'memFill', style: { width: '0%' } }))
            ),
            h('div', { className: 'mf-meter' },
              h('div', { className: 'mf-line' }, h('span', null, t('stage.footer.strength'), demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null), h('b', null, '？')),
              h('div', { className: 'mf-bar' }, h('i', { id: 'memStrengthFill', style: { width: '0%' } }))
            )
          )
        ),
        h(CallView, { embedded: true, t, isZh, callProviders, motionActive, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
      )
    }

    function subPrimaryMetric(sub, organStates) {
      const organs = ORGANS_BY_SUB[sub.id] || []
      for (const organ of organs) {
        const st = organStateOf(organStates, organ.id)
        if (st.status !== 'locked' && st.metrics.length) return { metric: st.metrics[0], organ, state: st, all: st.metrics }
      }
      return null
    }
    function traceSvgHtml(points) {
      if (!Array.isArray(points) || points.length === 0) return ''
      let min = Infinity
      let max = -Infinity
      for (const pt of points) { const val = Number(pt[1]); if (val < min) min = val; if (val > max) max = val }
      if (!Number.isFinite(min) || !Number.isFinite(max)) return ''
      if (min === max) { min -= 1; max += 1 }
      const t0 = points[0][0]
      const t1 = points[points.length - 1][0]
      const span = t1 - t0
      const xy = points.map(pt => {
        const x = span > 0 ? ((pt[0] - t0) / span) * 100 : 50
        const y = 30 - ((pt[1] - min) / (max - min)) * 26 - 2
        return [Number(x.toFixed(1)), Number(y.toFixed(1))]
      })
      const line = xy.map(p => p[0] + ',' + p[1]).join(' ')
      return '<svg class="trace" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="adapter-submitted history">' +
        '<polygon class="ta" points="0,32 ' + line + ' 100,32"/>' +
        '<polyline class="tl" fill="none" style="stroke-dasharray:none;stroke-dashoffset:0;animation:none" points="' + line + '"/></svg>'
    }
    function ovVizHtml(type, metric, statusLabel, series, windowSec) {
      // r4: draw only what the adapter actually supplies.
      // - direct target history → line chart (regardless of the old OV_VIZ guess)
      // - a real percentage → the original gauge ring
      // - everything else: no skeleton chart; missing values already show ？
      const pct = metric && typeof metric.value === 'number' && /%/.test(metric.unit || '') ? Math.max(0, Math.min(100, metric.value)) / 100 : null
      if (series && Array.isArray(series.points) && series.points.length >= 2) {
        const hours = Math.round((Number(windowSec) || 86400) / 3600)
        return '<div class="ov-viz ov-viz-wave" title="适配器历史 · ' + hours + 'h 窗口"><div class="ov-spark">' + traceSvgHtml(series.points) + '</div></div>'
      }
      if (metric && pct !== null) {
        return `<div class="ov-viz ov-viz-gauge"><span class="ov-vg-ring" data-ov-ring style="--p:${pct}"><i></i></span><b class="ov-vg-val">${escHtml(fmtNumber(metric.value) + (metric.unit || ''))}</b></div>`
      }
      return ''
    }
    function ovCardHtml(sub, sysId, organStates, t, color, historySeries, windowSec) {
      const m = subPrimaryMetric(sub, organStates)
      const st = subsystemStatus(sub, organStates)
      const metric = m ? m.metric : null
      const organ = m ? m.organ : null
      const shared = !!(metric && organ && Array.isArray(organ.covers) && organ.covers.length > 1)
      const minors = []
      minors.push(`<div class="ov-minor"><span>状态</span><b>${escHtml(t('status.' + st))}</b></div>`)
      if (m && m.all.length > 1 && !shared) minors.push(`<div class="ov-minor"><span>${escHtml(m.all[1].label)}</span><b>${escHtml(fmtNumber(m.all[1].value) + (m.all[1].unit || ''))}</b></div>`)
      // Only a series addressed directly to this subsystem may be drawn here.
      const series = Array.isArray(historySeries) ? (historySeries.find(s => s && s.target_id === sub.id) || null) : null
      const primaryLabel = metric
        ? metric.label + (shared ? ' · ' + t('stage.ov.sharedValue') + ' ' + organ.id : '')
        : (sub.tag || '')
      return `<div class="ov-card${shared ? ' fh-shared' : ''}" role="button" tabindex="0" data-ov-sub="${escHtml(sub.id)}" style="--mc:${escHtml(color)}">` +
        `<div class="ov-card-head"><span class="ov-id">${escHtml(sub.sys)} / ${escHtml(sub.id)}</span><span class="ov-open">OPEN ↗</span></div>` +
        `<div class="ov-name">${escHtml(sub.name)}</div>` +
        `<div class="ov-main"><span class="ov-val">${metric ? escHtml(fmtNumber(metric.value)) : '？'}</span>${metric && metric.unit ? `<span class="ov-unit">${escHtml(metric.unit)}</span>` : ''}<span class="ov-primary-label">${escHtml(primaryLabel)}</span></div>` +
        ovVizHtml(null, metric, t('status.' + st), series, windowSec) +
        `<div class="ov-minors">${minors.join('')}</div></div>`
    }
    function ovSummaryHtml(sys, subs, organStates, t, isZh, color) {
      const meta = SYS_META2[sys.id] || { name: sys.name, en: sys.tag }
      const rows = []
      for (const organ of (ORGANS_BY_SYS[sys.id] || [])) {
        const st = organStateOf(organStates, organ.id)
        if (st.metrics.length) for (const mm of st.metrics) { if (rows.length < 3) rows.push({ label: mm.label, value: fmtNumber(mm.value) + (mm.unit || '') }) }
        if (rows.length >= 3) break
      }
      const fallback = (ORGANS_BY_SYS[sys.id] || []).map(o => dataName(o, isZh))
      while (rows.length < 3) rows.push({ label: fallback[rows.length] || '？', value: '？' })
      return `<div class="ov-card ov-summary" style="--mc:${escHtml(color)}">` +
        `<div class="ov-card-head"><span class="ov-id">SYSTEM ${escHtml(sys.id)}</span><span class="ov-open">${subs.length} SUBSYSTEMS</span></div>` +
        `<div class="ov-name">${escHtml(meta.name)} · 系统总览</div>` +
        `<div class="ov-sum-list">${rows.map(r => `<div><span>${escHtml(r.label)}</span><b class="${r.value === '？' ? 'fh-ov-sum-empty' : ''}">${escHtml(r.value)}</b></div>`).join('')}</div>` +
        `<div class="ov-sum-note">点一张小系统卡 → 进入它的专属特写。<br>未提供遥测的标注保持 ？。</div>` +
        `<div class="ov-sum-foot">SELECT A SUBSYSTEM // DEEP DIVE</div></div>`
    }

    function systemHoloCalls(sys, subs, isZh, t, st) {
      if (sys.id === 'S1') {
        return [
          { pos: 'tr', zh: '神经负荷', en: 'SLEEP-DEBT // 睡眠债', val: '？', note: isZh ? '未接入遥测' : 'no data' },
          { pos: 'lm', zh: '生物核心', en: 'CORE // 体力稳态', val: '？', note: isZh ? '未接入遥测' : 'no data' },
          { pos: 'rl', zh: '情绪场', en: 'AFFECT // 情绪色彩', val: '？', note: isZh ? '未接入遥测' : 'no data' },
        ]
      }
      return subs.slice(0, 3).map((s, i) => ({
        pos: ['tr', 'lm', 'rl'][i], zh: s.name, en: s.tag || s.id, val: '？', note: t('status.' + st),
      }))
    }

    function V02System(props) {
      const { sys, t, isZh, organStates, result, onBack, onHome, onPrevSystem, onNextSystem, onOpenSubsystem, motionActive, headingRef, showDefaultVisual } = props
      const rootRef = useRef(null)
      const subsAll = SUBS_BY_SYS[sys.id] || []
      const subs = sortByStatus(subsAll, s => subsystemStatus(s, organStates))
      const meta = SYS_META2[sys.id] || { name: sys.name, en: sys.tag }
      const color = SYS_COLORS2[sys.id] || sys.color
      const sysIdx = SYSTEMS.findIndex(s => s.id === sys.id) + 1
      const st = systemStatus(sys.id, organStates)
      const cols = subs.length === 5 || subs.length === 4 ? 3 : (subs.length === 7 ? 4 : 3)
      const totalCells = cols * Math.ceil((subs.length + 1) / cols)
      const state0 = result && result.state ? result.state : null
      const demoMode = !result || result.phase === 'none'
      const adapterMode = !demoMode
      const [demoStep, setDemoStep] = useState(0)
      useEffect(() => {
        if (!demoMode) return undefined
        const id = window.setInterval(() => setDemoStep(s => s + 1), 5200)
        return () => window.clearInterval(id)
      }, [demoMode])
      const demoClip = CLIP_ORDER[demoStep % CLIP_ORDER.length]
      const baseClip = petBaseClip(result)
      const wantedClip = 'idle'
      const showPetVideos = true
      const pet = usePetClips(motionActive && showPetVideos, wantedClip)
      const hist = state0 && state0.history && typeof state0.history === 'object' ? state0.history : null
      const histSeries = hist && Array.isArray(hist.series) ? hist.series : []
      const histWindow = hist && Number.isFinite(hist.window_sec) ? hist.window_sec : 86400
      const brand = state0 && state0.brand && typeof state0.brand === 'object' ? state0.brand : {}
      const cards = subs.map(s => ovCardHtml(s, sys.id, organStates, t, color, histSeries, histWindow)).join('') + ovSummaryHtml(sys, subs, organStates, t, isZh, color)
      const calls = systemHoloCalls(sys, subsAll, isZh, t, st)
      const fishName = state0 && state0.fish ? state0.fish.name : (result && result.phase === 'none' ? (isZh ? '大肥鱼 · 蓝尾' : 'Da Fei Yu · Blue') : '？')
      const stateValue = t('status.' + st)
      const sourceLabel = result.phase === 'ready' && result.state && result.state.source ? result.state.source.label : t('source.none')
      const brandTitle = brand.title || (state0 && state0.fish ? state0.fish.name : '大肥鱼意识')
      const brandSub = brand.subtitle || (state0 && state0.source ? state0.source.label : '生物计算终端 // OBSERVATION DECK · 示例回放')
      const feelingText = state0 ? (brand.subtitle || sourceLabel || t('stage.caption.adapterSub')) : t('stage.caption.mood')
      const feelingNote = state0 ? (sourceLabel || t('stage.readings.fromAdapter')) : 'SIMULATION · 示例回放'
      const scanStatus = state0 ? 'SCANNING · ADAPTER' : 'SCANNING · DEMO'
      const footSuffix = state0 ? '只读适配器' : 'SIMULATION · 示例回放'

      useEffect(() => {
        const root = rootRef.current
        if (!root) return undefined
        let raf = 0
        const draw = () => {
          const svg = root.querySelector('.holo-leaders')
          const holo = root.querySelector('.dt-holo')
          const petEl = root.querySelector('.fh-dt-pet')
          if (!svg || !holo || !petEl) return
          const hr = holo.getBoundingClientRect()
          const pr = petEl.getBoundingClientRect()
          const W = Math.max(1, holo.clientWidth), H = Math.max(1, holo.clientHeight)
          svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H)
          const cx = pr.left + pr.width / 2 - hr.left
          const cy = pr.top + pr.height / 2 - hr.top
          const rx = Math.max(34, pr.width * 0.245), ry = Math.max(48, pr.height * 0.25)
          let out = ''
          root.querySelectorAll('.holo-call').forEach((el) => {
            const r = el.getBoundingClientRect()
            if (!r.width || !r.height) return
            const bx = r.left - hr.left, by = r.top - hr.top
            const ccx = bx + r.width / 2, ccy = by + r.height / 2
            const vx = cx - ccx, vy = cy - ccy
            const tt = Math.min(vx ? (r.width / 2) / Math.abs(vx) : Infinity, vy ? (r.height / 2) / Math.abs(vy) : Infinity) * 0.94
            const sx = ccx + vx * tt, sy = ccy + vy * tt
            const ang = Math.atan2(ccy - cy, ccx - cx)
            const tx = cx + Math.cos(ang) * rx, ty = cy + Math.sin(ang) * ry
            if (![sx, sy, tx, ty].every(Number.isFinite)) return
            out += '<path class="ll" d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>' +
              '<circle class="ll-dot" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="2.3"/>' +
              '<circle class="ll-origin" cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="1.4"/>'
          })
          svg.innerHTML = out
        }
        const schedule = () => { window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(draw) }
        schedule()
        const timer = window.setTimeout(schedule, 300)
        window.addEventListener('resize', schedule)
        return () => { window.cancelAnimationFrame(raf); window.clearTimeout(timer); window.removeEventListener('resize', schedule) }
      }, [sys.id, subs.length, motionActive])

      const onGridClick = (event) => {
        const card = event.target && event.target.closest ? event.target.closest('[data-ov-sub]') : null
        if (card && card.getAttribute) {
          const sid = card.getAttribute('data-ov-sub')
          if (sid) onOpenSubsystem(sys.id, sid)
        }
      }
      const onGridKey = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        const card = event.target && event.target.closest ? event.target.closest('[data-ov-sub]') : null
        if (!card) return
        event.preventDefault()
        const sid = card.getAttribute('data-ov-sub')
        if (sid) onOpenSubsystem(sys.id, sid)
      }
      const dtState = result.phase === 'ready' ? stateValue : '未适配'
      return h('div', { className: 'dt-layer on', id: 'detailLayer', ref: rootRef, style: { '--sc': color }, 'aria-hidden': 'false' },
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, sys.id + ' ' + meta.name + ' · ' + meta.en),
        h('div', { className: 'dt-top' },
          h('div', { className: 'dt-brand' },
            h('svg', { className: 'mark', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': 'true' },
              h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M7.5 12h4l1.5-3 2 6 1.4-3h1.6' })),
            h('div', null, h('h1', null, brandTitle), h('p', null, brandSub))
          ),
          h('div', { className: 'dt-subject' }, h('span', null, '系统状态'), h('b', null, fishName), h('span', { className: 'mono' }, sys.id + ' · 0' + sysIdx + ' / 07')),
          h('div', { className: 'dt-actions' },
            h('span', { className: 'dt-state mono', id: 'dtState' }, h('i'), dtState + ' ' + (st === 'locked' ? 'LOCKED' : 'ADAPTER')),
            h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onPrevSystem, title: '上一个系统' }, '◀ 上一系统'),
            h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onNextSystem, title: '下一个系统' }, '下一系统 ▶'),
            h('button', { type: 'button', className: 'fsbtn v20-btn strong', onClick: onHome, title: '返回主面板（Esc）' }, '返回主面板')
          )
        ),
        h('div', { className: 'dt-wrap' },
          h('section', { className: 'dt-holo', id: 'dtHolo', 'data-sys': sys.id, 'data-num': sys.id.replace('S', '') },
            h('span', { dangerouslySetInnerHTML: { __html: CAPSULE_SVG } }),
            h('div', { className: 'fh-dt-pet' },
              showPetVideos
                ? [
                    h('video', { ref: pet.videoARef, key: 'va', className: 'pet-vid' + (pet.activeSlot === 'a' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
                    h('video', { ref: pet.videoBRef, key: 'vb', className: 'pet-vid' + (pet.activeSlot === 'b' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') })
                  ]
                : h(NeutralAvatar, { name: fishName, label: t('visual.placeholderLabel') })
            ),
            h('svg', { className: 'holo-leaders', id: 'holoLeaders', 'aria-hidden': 'true' }),
            h('div', { className: 'holo-grid', 'aria-hidden': 'true' }),
            h('i', { className: 'holo-scan-line', 'aria-hidden': 'true' }),
            h('div', { className: 'bio-scan-status' }, h('i'), scanStatus),
            h('div', { className: 'holo-title' }, h('b', null, '全息生物体'), h('span', null, 'HOLO-BIOSCAN')),
            h('div', { className: 'holo-calls', id: 'holoCalls' },
              calls.map((c, i) => h('div', { className: 'holo-call ' + c.pos, key: i },
                h('span', { className: 'hc-zh' }, c.zh),
                h('span', { className: 'hc-en mono' }, c.en),
                h('span', { className: 'hc-val' }, c.val),
                h('span', { className: 'hc-note fh-call-note-empty' }, c.note)
              ))
            ),
            h('div', { className: 'holo-bottom', id: 'holoBottom' },
              h('div', { className: 'hb-item' },
                h('div', { className: 'hb-k' }, '身体感觉 FEELING'),
                h('div', { className: 'hb-v warm' }, feelingText),
                h('div', { className: 'hb-sub' }, feelingNote)
              ),
              h('div', { className: 'hb-item' },
                h('div', { className: 'hb-k' }, '状态 STATE'),
                h('div', { className: 'hb-v cool' }, stateValue),
                h('div', { className: 'hb-sub' }, sourceLabel)
              )
            ),
            h('div', { className: 'holo-foot', id: 'holoFoot' }, 'SPECIMEN 01 // ' + fishName + ' · ' + sys.id + ' ' + meta.name + ' · 只读看板 · ' + footSuffix)
          ),
          h('section', { className: 'dt-main', id: 'dtMain' },
            h('div', { className: 'dash-head', id: 'dashHead' },
              h('div', { className: 'dh-title' }, h('span', { className: 'dh-code mono' }, sys.id), h('h2', null, meta.name), h('span', { className: 'dh-tag mono' }, meta.en)),
              h('div', { className: 'sub-nav', id: 'subNav' },
                h('button', { type: 'button', className: 'sn-chip on', 'data-sub': '' }, h('span', null, '总览')),
                subs.map(s => h('button', { key: s.id, type: 'button', className: 'sn-chip', 'data-sub': s.id, onClick: () => onOpenSubsystem(sys.id, s.id) }, h('b', null, s.id), h('span', null, s.name)))
              )
            ),
            h('div', { className: 'dash-body', id: 'dtDash' },
              h('div', { className: 'ov-grid', style: { '--cols': cols }, onClick: onGridClick, onKeyDown: onGridKey, dangerouslySetInnerHTML: { __html: cards } })
            )
          )
        )
      )
    }


    class FishariumErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null } }
      static getDerivedStateFromError(error) { return { error } }
      componentDidCatch(error, info) { try { console.error('[fisharium] render error', error, info) } catch (e) {} }
      render() {
        if (this.state.error) {
          return h('div', { className: 'fh-root fh-crash' },
            h('div', { className: 'fh-crash-panel' },
              h('b', null, 'FISHARIUM RENDER ERROR'),
              h('pre', null, String(this.state.error && this.state.error.stack || this.state.error))
            )
          )
        }
        return this.props.children
      }
    }

    /* ── page ──────────────────────────────────────────────────────── */
    function makePage(ctx, tBound) {
      const subscribeLocale = (fn) => ctx.locale.subscribe(fn)
      const getLocaleSnap = () => ctx.locale.getSnapshot()
      const getVisibility = () => (typeof document !== 'undefined' && document.visibilityState === 'hidden' ? 'hidden' : 'visible')
      const subscribeVisibility = (fn) => {
        if (typeof document === 'undefined') return () => {}
        document.addEventListener('visibilitychange', fn)
        return () => document.removeEventListener('visibilitychange', fn)
      }
      const getReducedMotion = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false)
      const pageHub = getHub()
      const subscribeHub = (fn) => pageHub.subscribe(fn)
      const getHubRevision = () => pageHub.revision

      const storage = () => window.localStorage
      const demo = typeof window !== 'undefined' && window.__FISHARIUM_DEMO__ === true
      return function FishariumPage() { return h(SnapshotHost,{Classic,storage}) }
      function Classic({choose}) {
        const [live, setLive] = useState(false)
        return live ? h(LiveRoom, { exit: () => setLive(false) }) : h(Observatory, { choose, openLive: () => setLive(true) })
      }
      function Observatory({choose, openLive}) {
        const [newborn, updateNewborn] = useState(() => {
          const now = Date.now()
          const saved = loadNewborn(storage, now)
          return { ...saved, now, active: demo || saved.active }
        })
        useEffect(() => {
          if (newborn.active && !newborn.fresh && !newborn.volatile && !saveNewborn(storage, true, newborn.state))
            updateNewborn(prev => ({ ...prev, volatile: true }))
        }, [newborn])
        const adopt = () => {
          const now = Date.now()
          updateNewborn(prev => ({ ...prev, active: true, fresh: false, state: prev.fresh ? createNewborn(now) : tickNewborn(prev.state, now), now }))
        }
        const leave = have => {
          const saved = !newborn.volatile && saveNewborn(storage, false, newborn.state)
          updateNewborn({ ...newborn, active: false, volatile: !saved })
          setStack(have ? [{ name: 'stage' }, { name: 'connect', have: true }] : [{ name: 'stage' }])
        }
        const localeSnap = useSyncExternalStore(subscribeLocale, getLocaleSnap, getLocaleSnap)
        const lang = String(localeSnap && localeSnap.active || 'zh').toLowerCase()
        const isZh = lang.indexOf('zh') === 0
        const t = useCallback((key, params) => tBound(key, params), [])

        const hubRevision = useSyncExternalStore(subscribeHub, getHubRevision, getHubRevision)
        const hidden = useSyncExternalStore(subscribeVisibility, getVisibility, getVisibility)
        const callProviders = pageHub.listCallProviders()

        const [stack, setStack] = useState(() => [{ name: 'stage' }])
        const route = stack[stack.length - 1]
        const viewportRef = useRef(null)
        const headingRef = useRef(null)
        const firstRouteEffect = useRef(true)
        const [replayNonce, setReplayNonce] = useState(0)
        const [retryNonce, setRetryNonce] = useState(0)
        const [prefersReduced, setPrefersReduced] = useState(getReducedMotion)
        const [motionOn, setMotionOn] = useState(() => !getReducedMotion())
        const [settings, setSettings] = useState(loadStoredSettings)
        const [bgImage, setBgImage] = useState(loadStoredBg)
        const [settingsOpen, setSettingsOpen] = useState(false)
        const [supportOpen, setSupportOpen] = useState(false)
        const [phoneNotice, setPhoneNotice] = useState('')
        const [settingsError, setSettingsError] = useState('')
        const [chosenAdapterId, setChosenAdapterId] = useState(() => {
          try { return window.localStorage.getItem('fisharium.adapter.v1') || null } catch (e) { return null }
        })
        useEffect(() => {
          try {
            if (newborn.active) return
            if (chosenAdapterId) window.localStorage.setItem('fisharium.adapter.v1', chosenAdapterId)
            else window.localStorage.removeItem('fisharium.adapter.v1')
          } catch (e) {}
        }, [chosenAdapterId])
        const [sampleActive, setSampleActive] = useState(false)
        const samplePrevRef = useRef(null)
        const [defaultMode, setDefaultMode] = useState(() => {
          try { return window.localStorage.getItem('fh_default_mode') === '1' } catch (e) { return false }
        })
        const [showDefaultVisual, setShowDefaultVisual] = useState(true)
        const [themeLight, setThemeLight] = useState(false)
        const fileInputRef = useRef(null)
        const fhRootRef = useRef(null)
        const edgeRef = useRef(null)
        const narrow = useMobileWidth()

        useEffect(() => {
          if (newborn.active) return
          try { window.localStorage.setItem('fh_default_mode', defaultMode ? '1' : '0') } catch (e) {}
        }, [defaultMode])

        useEffect(() => {
          if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
          const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
          const onChange = (e) => { setPrefersReduced(e.matches); if (e.matches) setMotionOn(false) }
          if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange)
          else if (typeof mq.addListener === 'function') mq.addListener(onChange)
          return () => {
            if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange)
            else if (typeof mq.removeListener === 'function') mq.removeListener(onChange)
          }
        }, [])

        const lastSettings = useRef(settings)
        useEffect(() => {
          if (lastSettings.current !== settings) saveStoredSettings(settings)
          lastSettings.current = settings
        }, [settings])

        useEffect(() => {
          if (newborn.active) return undefined
          if (!settings.example && !sampleActive) return undefined
          let unregister
          try { unregister = pageHub.registerAdapter(createExampleAdapter()) } catch (e) { unregister = null }
          return () => { if (typeof unregister === 'function') unregister() }
        }, [settings.example, sampleActive, newborn.active])

        useEffect(() => {
          if (settings.bgMode !== 'theme') { setThemeLight(false); return }
          try {
            const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--dsw-alias-bg-base').trim()
            const lum = colorLuminance(raw)
            setThemeLight(lum !== null && lum > 0.55)
          } catch (e) { setThemeLight(false) }
        }, [settings.bgMode])

        const adapterList = pageHub.listAdapters()
        const samplePreviewId = sampleActive && adapterList.some(a => a.id === 'fisharium.example.preview')
          ? 'fisharium.example.preview' : null
        const effectiveAdapterId = newborn.active || defaultMode ? null : (samplePreviewId
          || ((chosenAdapterId && adapterList.some(a => a.id === chosenAdapterId))
            ? chosenAdapterId : (adapterList[0] ? adapterList[0].id : null)))

        const [readResult, setReadResult] = useState({ phase: 'none', state: null, error: '', adapter: null })
        useEffect(() => {
          let alive = true
          const adapter = effectiveAdapterId ? pageHub.get(effectiveAdapterId) : null
          if (!adapter) {
            setReadResult({ phase: 'none', state: null, error: '', adapter: null })
            return undefined
          }
          const meta = { id: adapter.id, label: typeof adapter.label === 'string' ? adapter.label : adapter.id }
          setReadResult(prev => ({ phase: 'loading', state: prev.state, error: '', adapter: meta }))
          let timeoutId = null
          const timedOut = new Promise((_, reject) => {
            timeoutId = window.setTimeout(() => reject(new Error('adapter read timed out after 5000ms')), 5000)
          })
          Promise.race([Promise.resolve().then(() => adapter.read()), timedOut]).then((raw) => {
            if (timeoutId !== null) window.clearTimeout(timeoutId)
            if (!alive) return
            const wantsV2 = adapter.capability === FISHARIUM_SCHEMA_V2 || !!(raw && (raw.schema === FISHARIUM_SCHEMA_V2 || raw.capability === FISHARIUM_SCHEMA_V2))
            const checked = wantsV2 ? validateStateV2(raw) : validateFishariumState(raw, ORGANS.map(o => o.id), SUBSYSTEMS.map(s => s.id))
            if (!checked.ok) setReadResult({ phase: 'invalid', state: null, error: checked.errors[0] || 'invalid', adapter: meta })
            else setReadResult({ phase: 'ready', state: checked.state, error: '', adapter: meta, warnings: checked.warnings || [] })
          }).catch((err) => {
            if (timeoutId !== null) window.clearTimeout(timeoutId)
            if (!alive) return
            setReadResult({ phase: 'error', state: null, error: String(err && err.message ? err.message : err), adapter: meta })
          })
          return () => { alive = false; if (timeoutId !== null) window.clearTimeout(timeoutId) }
        }, [hubRevision, retryNonce, effectiveAdapterId])

        const activeResult = readResult
        const legacySkinResult = useMemo(() => projectV2LegacySkin(activeResult), [activeResult])
        const dynamicState = activeResult.phase === 'ready' && activeResult.state && activeResult.state.schema === FISHARIUM_SCHEMA_V2 && activeResult.state.anatomy && activeResult.state.anatomy.mode === 'dynamic' ? activeResult.state : null
        const isDynamicAnatomy = !!dynamicState
        const noAdapterNeutral = activeResult.phase === 'none' && !defaultMode

        const organStates = useMemo(() => {
          const out = {}
          const byId = {}
          if (legacySkinResult.state && Array.isArray(legacySkinResult.state.organs)) {
            for (const o of legacySkinResult.state.organs) byId[o.id] = o
          }
          for (const o of ORGANS) {
            const d = byId[o.id]
            out[o.id] = d
              ? {
                  status: d.status,
                  metrics: Array.isArray(d.metrics) ? d.metrics : [],
                  source: d.source || (legacySkinResult.state && legacySkinResult.state.source && legacySkinResult.state.source.label) || '',
                  updated_at: d.updated_at || null,
                  name: d.name || '',
                }
              : lockedOrganState()
          }
          return out
        }, [legacySkinResult.state])

        const lifetime = activeResult.phase === 'ready' ? resolveLifetime(activeResult.state) : null

        const pickBgFile = () => {
          const input = fileInputRef.current
          if (!input) return
          input.value = ''
          input.click()
        }
        const onBgFile = (event) => {
          const file = event.target && event.target.files && event.target.files[0]
          if (!file) return
          if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { setSettingsError('bad'); return }
          if (file.size > 4 * 1024 * 1024) { setSettingsError('big'); return }
          const reader = new FileReader()
          reader.onload = () => {
            const data = typeof reader.result === 'string' ? reader.result : null
            if (!data) { setSettingsError('bad'); return }
            setBgImage(data)
            const stored = saveStoredBg(data)
            setSettings(prev => Object.assign({}, prev, { bgMode: 'local', veil: Math.max(prev.veil, 45) }))
            setSettingsError(stored ? '' : 'storage')
          }
          reader.onerror = () => setSettingsError('bad')
          reader.readAsDataURL(file)
        }
        const clearBg = () => {
          setBgImage(null)
          saveStoredBg(null)
          setSettings(prev => Object.assign({}, prev, { bgMode: prev.bgMode === 'local' ? 'space' : prev.bgMode }))
          setSettingsError('')
        }
        const chooseBgMode = (mode) => {
          setSettingsError('')
          setSettings(prev => Object.assign({}, prev, { bgMode: mode }))
          if (mode === 'local' && !bgImage) pickBgFile()
        }
        const resetSettings = () => {
          setSettings(Object.assign({}, DEFAULT_SETTINGS))
          setBgImage(null)
          saveStoredBg(null)
          setSettingsError('')
        }

        const go = useCallback((next) => setStack(prev => [...prev, next]), [])
        const back = useCallback(() => setStack(prev => prev.length > 1 ? prev.slice(0, -1) : prev), [])
        const home = useCallback(() => setStack((prev) => (prev.length === 1 && prev[0].name === 'stage') ? prev : [{ name: 'stage' }]), [])
        const jump = useCallback((index) => setStack(prev => prev.slice(0, index + 1)), [])
        const openSystem = useCallback((sysId) => go({ name: 'system', sysId }), [go])
        const openSubsystem = useCallback((sysId, subId) => setStack([{ name: 'stage' }, { name: 'system', sysId }, { name: 'subsystem', sysId, subId }]), [])
        const openOrgan = useCallback((organId) => go({ name: 'organ', organId }), [go])
        const openOrgans = useCallback(() => setStack([{ name: 'stage' }, { name: 'organs' }]), [])
        const openConnect = useCallback(() => setStack(prev => (prev[prev.length - 1] && prev[prev.length - 1].name === 'connect') ? prev : [...prev, { name: 'connect' }]), [])
        const openCall = useCallback(() => setStack(prev => (prev[prev.length - 1] && prev[prev.length - 1].name === 'call') ? prev : [...prev, { name: 'call' }]), [])
        const startSample = useCallback(() => {
          if (!sampleActive) samplePrevRef.current = { defaultMode }
          setSampleActive(true)
          setDefaultMode(false)
          setStack([{ name: 'stage' }])
        }, [sampleActive, defaultMode])
        const exitSample = useCallback(() => {
          setSampleActive(false)
          const prev = samplePrevRef.current
          samplePrevRef.current = null
          if (prev) setDefaultMode(prev.defaultMode)
        }, [])
        const cycleSystem = useCallback((delta) => setStack(prev => {
          const top = prev[prev.length - 1]
          if (!top || top.name !== 'system') return prev
          const idx = SYSTEMS.findIndex(s => s.id === top.sysId)
          if (idx < 0) return prev
          const next = SYSTEMS[(idx + delta + SYSTEMS.length) % SYSTEMS.length]
          const copy = prev.slice()
          copy[copy.length - 1] = { name: 'system', sysId: next.id }
          return copy
        }), [])

        useEffect(() => {
          if (viewportRef.current && typeof viewportRef.current.scrollTo === 'function') viewportRef.current.scrollTo({ top: 0, left: 0 })
        }, [stack.length, route.name, route.sysId, route.subId, route.organId])

        useEffect(() => {
          if (firstRouteEffect.current) { firstRouteEffect.current = false; return undefined }
          const id = window.setTimeout(() => {
            const el = headingRef.current
            if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
          }, 30)
          return () => window.clearTimeout(id)
        }, [stack.length, route.name, route.sysId, route.subId, route.organId])

        useEffect(() => {
          const onKey = (e) => {
            if ((newborn.active && !settingsOpen) || e.key !== 'Escape' || e.defaultPrevented) return
            if (supportOpen) { e.preventDefault(); setSupportOpen(false); return }
            if (settingsOpen) { e.preventDefault(); setSettingsOpen(false); return }
            if (document.fullscreenElement) return
            if (stack.length > 1) { e.preventDefault(); back() }
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [stack.length, back, settingsOpen, supportOpen, newborn.active])

        const source = (() => {
          if (defaultMode) return { kind: 'none', text: t('source.defaultMode') }
          if (activeResult.phase === 'loading') return { kind: 'loading', text: t('source.loading') }
          if (activeResult.phase === 'invalid') return { kind: 'invalid', text: t('source.invalid') }
          if (activeResult.phase === 'error') return { kind: 'error', text: t('source.error') }
          if (activeResult.phase === 'ready' && activeResult.state && activeResult.state.source) {
            const rawKind = activeResult.state.source.kind
            const sample = rawKind === 'fixture' || rawKind === 'demo' || rawKind === 'replay'
            return {
              kind: sample ? 'demo' : 'adapter',
              text: sample ? t('source.demo', { label: activeResult.state.source.label }) : t('source.adapter', { label: activeResult.state.source.label }),
            }
          }
          return { kind: 'none', text: t('source.none') }
        })()

        const crumbLabel = (crumb) => {
          if (crumb.name === 'stage') return t('action.home')
          if (crumb.name === 'system') { const s = SYS_BY_ID[crumb.sysId]; return s ? s.code + ' ' + dataName(s, isZh) : 'S' }
          if (crumb.name === 'subsystem') { const s = SUB_BY_ID[crumb.subId]; return s ? s.id + ' ' + s.name : 'Subsystem' }
          if (crumb.name === 'organ') { const o = ORGAN_BY_ID[crumb.organId]; return o ? dataName(o, isZh) : 'Organ' }
          if (crumb.name === 'organs') return isDynamicAnatomy ? t('nav.parts') : t('nav.organs')
          if (crumb.name === 'connect') return t('connect.crumb')
          if (crumb.name === 'call') return t('call.crumb')
          return ''
        }

        const motionActiveNow = motionOn && !prefersReduced && hidden !== 'hidden'
        const [roomPinned,pinRoom] = useState(false)
        useEffect(()=>{ if (route.name!=='stage' && route.name!=='call') pinRoom(false) },[route.name])
        const isRoomHome = route.name === 'call' || (route.name === 'stage' && activeResult.phase === 'ready' && !!activeResult.state)
        const reference = true
        const backplaneHome = isRoomHome && !reference
        const mobileView = route.name !== 'call' && !roomPinned && reference && narrow && isRoomHome && !isDynamicAnatomy && !!legacySkinResult.state
        // v0.3-restore r3: one red comet ring — border only — slowly walks
        // through the visible interactive buttons. No fills, no text glow.
        useEffect(() => {
          if (newborn.active || backplaneHome) return
          const root = fhRootRef.current
          const ring = edgeRef.current
          if (!root || !ring) return undefined
          let current = null
          let hover = null
          let tickId = 0
          let firstId = 0
          const visible = (el) => {
            if (!el || !el.isConnected || el.disabled) return false
            const r = el.getBoundingClientRect()
            const cs = window.getComputedStyle(el)
            return r.width > 6 && r.height > 6 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none'
          }
          const candidates = () => {
            const pop = root.querySelector('.fh-pop')
            const scope = pop || root
            return Array.from(scope.querySelectorAll('button:not([disabled]):not(.fh-pop-scrim), [data-ov-sub]')).filter(visible)
          }
          const place = (el) => {
            if (!visible(el)) { ring.style.opacity = '0'; return }
            const r = el.getBoundingClientRect()
            const cs = window.getComputedStyle(el)
            const layer = root.querySelector('.dt-layer.on')
            const sc = layer && layer.style ? layer.style.getPropertyValue('--sc') : ''
            ring.style.setProperty('--fh-edge', sc || '#ff5b46')
            ring.style.left = r.left + 'px'
            ring.style.top = r.top + 'px'
            ring.style.width = r.width + 'px'
            ring.style.height = r.height + 'px'
            ring.style.borderRadius = cs.borderRadius
            ring.style.opacity = '1'
          }
          const step = () => {
            if (document.hidden) return
            if (hover && visible(hover)) { current = hover; place(hover); return }
            const list = candidates()
            if (!list.length) { ring.style.opacity = '0'; current = null; return }
            const idx = current && current.isConnected ? list.indexOf(current) : -1
            const next = list[(idx + 1) % list.length]
            current = next
            place(next)
          }
          const interactiveFrom = (ev) => (ev.target && ev.target.closest ? ev.target.closest('button:not([disabled]):not(.fh-pop-scrim), [data-ov-sub]') : null)
          const onOver = (ev) => {
            const target = interactiveFrom(ev)
            if (!target || !root.contains(target) || !visible(target)) return
            hover = target
            current = target
            place(target)
          }
          const onOut = (ev) => {
            if (!hover) return
            const next = ev.relatedTarget
            if (!next || !hover.contains(next)) hover = null
          }
          const onResize = () => { if (current) place(current) }
          const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => {
            if (document.hidden) return
            if (current && visible(current)) place(current)
            else step()
          }) : null
          firstId = window.setTimeout(step, 1200)
          tickId = window.setInterval(step, 4200)
          root.addEventListener('pointerover', onOver)
          root.addEventListener('pointerout', onOut)
          window.addEventListener('resize', onResize)
          if (mo) mo.observe(root, { childList: true, subtree: true })
          return () => {
            window.clearTimeout(firstId); window.clearInterval(tickId); window.removeEventListener('resize', onResize)
            root.removeEventListener('pointerover', onOver); root.removeEventListener('pointerout', onOut)
            if (mo) mo.disconnect()
          }
        }, [newborn.active, backplaneHome])

        const bgLabelKey = (mode) => 'settings.bg' + mode[0].toUpperCase() + mode.slice(1)
        const settingsPop = settingsOpen ? h('div', { className: 'fh-pop-layer' },
          h('button', { type: 'button', className: 'fh-pop-scrim', 'aria-label': t('action.close'), tabIndex: -1, onClick: () => setSettingsOpen(false) }),
          h('section', { className: 'fh-pop fh-settings', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings.title') },
            h('div', { className: 'fh-pop-head' },
              h('h2', null, t('settings.title')),
              h('button', { type: 'button', className: 'fh-pop-close', onClick: () => setSettingsOpen(false) }, t('action.close'))
            ),
            h('div', { className: 'fh-pop-group' },
              h('h3', null, isZh ? '数字生命 · 房间与新生鱼' : 'Digital life · Room & Newborn'),
              h('div', { className: 'life-options' }, LIFE_THEMES.map(([id, zh, en]) =>
                h('label', { key: id },
                  h('input', { type: 'radio', name: 'life-theme', value: id, checked: settings.lifeTheme === id,
                    onChange: () => setSettings(prev => ({ ...prev, lifeTheme: id })) }),
                  h(LifeBackdrop, { theme: id, preview: true }),
                  h('span', null, isZh ? zh : en, isZh && h('small', null, en)))))),
            !newborn.active && h('div', { className: 'fh-pop-group' },
              h('h3', null, t('settings.bgTitle')),
              ['space', 'theme', 'local'].map(mode => h('label', { key: mode, className: 'fh-radio' },
                h('input', { type: 'radio', name: 'fh-bg-mode', checked: settings.bgMode === mode, onChange: () => chooseBgMode(mode) }),
                h('span', null, h('b', null, t(bgLabelKey(mode))), h('em', null, t(bgLabelKey(mode) + 'Hint')))
              )),
              h('div', { className: 'fh-bgrow' },
                bgImage ? h('img', { className: 'fh-bgthumb', src: bgImage, alt: '' }) : null,
                h('button', { type: 'button', className: 'fh-pop-btn', onClick: pickBgFile }, t('settings.bgPick')),
                bgImage ? h('button', { type: 'button', className: 'fh-pop-btn', onClick: clearBg }, t('settings.bgClear')) : null
              ),
              !bgImage ? h('p', { className: 'fh-pop-note' }, t('settings.bgNoImage')) : null,
              h('label', { className: 'fh-range' },
                h('span', null, t('settings.bgVeil', { v: settings.veil })),
                h('input', { type: 'range', min: 0, max: 80, step: 5, value: settings.veil, onChange: (e) => setSettings(prev => Object.assign({}, prev, { veil: Number(e.target.value) })) })
              ),
              h('p', { className: 'fh-pop-note' }, t('settings.bgPrivacy')),
              settingsError
                ? h('p', { className: 'fh-pop-error', role: 'alert' }, t(settingsError === 'big' ? 'settings.bgTooBig' : settingsError === 'bad' ? 'settings.bgBadType' : 'settings.storageError'))
                : null
            ),
            !newborn.active && h('div', { className: 'fh-pop-group' },
              h('h3', null, t('settings.exampleTitle')),
              h('label', { className: 'fh-check' },
                h('input', { type: 'checkbox', checked: settings.example, onChange: (e) => setSettings(prev => Object.assign({}, prev, { example: e.target.checked })) }),
                h('span', null, h('b', null, t('settings.example')), h('em', null, t('settings.exampleHint')))
              ),
              h('label', { className: 'fh-check' },
                h('input', { type: 'checkbox', checked: settings.showSupport, onChange: (e) => { const v = e.target.checked; setSettings(prev => Object.assign({}, prev, { showSupport: v })); if (!v) setSupportOpen(false) } }),
                h('span', null, h('b', null, t('settings.supportShow')), h('em', null, t('settings.supportShowHint')))
              )
            ),
            !newborn.active && h('div', { className: 'fh-pop-foot' },
              h('button', { type: 'button', className: 'fh-pop-btn', onClick: resetSettings }, t('settings.reset'))
            )
          )
        ) : null

        if (newborn.active) return h('div', { className: 'fh-root nb-root' },
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('style', { dangerouslySetInnerHTML: { __html: ORIGIN_CSS } }),
          h(NewbornRoom, { choose, t, isZh, lifeTheme: settings.lifeTheme, settingsOpen, openSettings: () => setSettingsOpen(true), session: newborn, update: updateNewborn, onExit: leave, adopt, demo, hidden, reduced: prefersReduced }), settingsPop)

        const connectProps = {
          t, isZh, adapters: adapterList, defaultMode, exampleOn: settings.example,
          onBack: back, onHome: home, headingRef, choose, onNewborn: LiveRoom && openLive, onLegacy: adopt, resume: !newborn.fresh, have: route.have, firstRun: route.name === 'stage',
          sampleActive, onTrySample: startSample, onExitSample: exitSample,
        }
        let content = null
        if (route.name === 'stage' || route.name === 'call') {
          if (isRoomHome) {
            content = mobileView
              ? h(MobileFisharium, { onCall:openCall,
                  key: (activeResult.adapter ? activeResult.adapter.id : 'room') + ':mobile:' + replayNonce,
                  state: legacySkinResult.state, result: activeResult, t, isZh, headingRef, callProviders, reduced: prefersReduced || !motionOn,
                  lifeTheme: settings.lifeTheme, backdropActive: motionActiveNow && !settingsOpen,
                  onOpenConnect: openConnect, viewportRef, adapterList, effectiveAdapterId,
                  onChooseAdapter: (id) => { setDefaultMode(false); setSampleActive(false); samplePrevRef.current = null; setChosenAdapterId(id) },
                  onOpenSettings: () => { setSettingsOpen(true); setSupportOpen(false) },
                })
              : h(RoomStage, { openTray:route.name==='call',pinRoom,narrow,back,
                  key: (activeResult.adapter ? activeResult.adapter.id : 'room') + ':' + replayNonce,
                  t, isZh, hidden, motionActive: motionActiveNow, motionOn, prefersReduced,
                  onToggleMotion: () => setMotionOn(v => !v),
                  reference, lifeTheme: settings.lifeTheme, headingRef, result: activeResult, lifetime, obstructed: settingsOpen || supportOpen || hidden==='hidden',
                  callProviders, onOpenConnect: openConnect,
                })
          } else if (dynamicState) {
            content = h(DynamicAnatomyView, {
              t, isZh, state: dynamicState, headingRef, result: activeResult,
              callProviders, onOpenConnect: openConnect,
            })
          } else if (noAdapterNeutral) {
            content = h(ConnectView, connectProps)
          } else {
            content = h(V02Stage, {
              key: replayNonce,
              t, isZh, hidden,
              motionActive: motionActiveNow,
              motionOn, prefersReduced,
              onToggleMotion: () => setMotionOn(v => !v),
              onReplay: () => setReplayNonce(n => n + 1),
              onOpenSystem: openSystem,
              onOpenOrgans: openOrgans,
              lifetime, organStates, headingRef, result: legacySkinResult,
              showDefaultVisual, onToggleDefaultVisual: () => setShowDefaultVisual(v => !v),
              callProviders, onOpenConnect: openConnect,
            })
          }
        } else if (route.name === 'system') {
          const sys = SYS_BY_ID[route.sysId]
          content = sys ? h(V02System, {
            sys, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenSubsystem: openSubsystem,
            onPrevSystem: () => cycleSystem(-1), onNextSystem: () => cycleSystem(1),
            motionActive: motionActiveNow, headingRef,
            showDefaultVisual,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'System not found')))
        } else if (route.name === 'subsystem') {
          const sub = SUB_BY_ID[route.subId]
          const sys = SYS_BY_ID[route.sysId] || (sub && SYS_BY_ID[sub.sys])
          content = sub && sys ? h(SubsystemView, {
            sub, sys, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenOrgan: openOrgan, onOpenSubsystem: openSubsystem,
            headingRef,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'Subsystem not found')))
        } else if (route.name === 'organ') {
          const organ = ORGAN_BY_ID[route.organId]
          content = organ ? h(OrganView, {
            organ, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenSubsystem: openSubsystem,
            headingRef,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'Organ not found')))
        } else if (route.name === 'organs') {
          content = dynamicState
            ? h(DynamicAnatomyView, { t, isZh, state: dynamicState, headingRef, result: activeResult, callProviders, onOpenConnect: openConnect })
            : h(OrgansView, {
                t, isZh, organStates, result: activeResult,
                onBack: back, onHome: home, onOpenOrgan: openOrgan,
                headingRef,
              })
        } else if (route.name === 'connect') {
          content = h(ConnectView, { ...connectProps, key: 'connect' })
        }

        const openMobileAccess = () => {
          setSettingsOpen(false)
          setSupportOpen(false)
          const entry = Array.from(document.querySelectorAll('button, [role="button"]')).find(el => {
            if (el.closest && el.closest('.fh-root')) return false
            const aria = (el.getAttribute('aria-label') || '').trim()
            const title = (el.getAttribute('title') || '').trim()
            const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
            return [aria, title, text].some(value => value === '移动访问' || /^mobile access$/i.test(value))
          })
          if (!entry) { setPhoneNotice(t('action.mobileMissing')); return }
          setPhoneNotice('')
          if (entry.getAttribute('aria-expanded') !== 'true') entry.click()
          window.setTimeout(() => {
            const gen = Array.from(document.querySelectorAll('button')).find(el => !el.closest('.fh-root') && (el.textContent || '').trim() === '生成配对二维码' && !el.disabled && el.getClientRects().length > 0)
            if (gen) gen.click()
          }, 450)
        }

        const topbar = h(backplaneHome ? 'details' : 'header', {
          className: backplaneHome ? 'tw-menu' : 'fh-top',
          onClick: backplaneHome ? e => {
            if (e.target.closest('button')) e.currentTarget.open = false
          } : undefined,
          onKeyDown: backplaneHome ? e => {
            if (e.key === 'Escape' && e.currentTarget.open) {
              e.preventDefault()
              e.currentTarget.open = false
              e.currentTarget.querySelector('summary').focus()
            }
          } : undefined,
          onBlur: backplaneHome ? e => {
            if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
          } : undefined,
        },
          backplaneHome ? h('summary', null, isZh ? '菜单' : 'Menu',
            h('svg', { width: 17, height: 14, 'aria-hidden': true },
              h('path', { d: 'M0 4h17M5 10h12', stroke: 'currentColor', strokeWidth: 1.5 }))) : null,
          h('div', { className: 'fh-brand' },
            h(BrandMark, { className: 'fh-brand-mark' }),
            h('div', null,
              h('span', { className: 'fh-brand-title' }, t('page.title')),
              h('span', { className: 'fh-brand-sub' }, t('page.tagline'))
            )
          ),
          h('nav', { className: 'fh-crumbs', 'aria-label': 'Fisharium' },
            stack.map((crumb, index) => h(React.Fragment, { key: index + ':' + crumb.name + (crumb.subId || crumb.organId || crumb.sysId || '') },
              index > 0 ? h('span', { className: 'fh-crumb-sep', 'aria-hidden': 'true' }, '/') : null,
              h('button', {
                type: 'button', className: 'fh-crumb',
                'aria-current': index === stack.length - 1 ? 'page' : undefined,
                onClick: () => jump(index),
              }, crumbLabel(crumb))
            ))
          ),
          h('div', { className: 'fh-top-meta' },
            !isRoomHome ? h('button', { type: 'button', className: 'fh-topbtn fh-call-open', onClick: openCall }, t('call.open')) : null,
            h('button', { type: 'button', className: 'fh-topbtn fh-connect-open', onClick: openConnect }, t('connect.open')),
            sampleActive ? h('button', { type: 'button', className: 'fh-topbtn fh-sample-exit', onClick: exitSample }, t('connect.sample.exitShort')) : null,
            h('button', { type: 'button', className: 'fh-topbtn fh-phone-open', onClick: openMobileAccess, title: t('action.mobileHint'), 'data-fh-phone-open': 'true' }, t('action.mobile')),
            h('button', {
              type: 'button', className: 'fh-topbtn fh-mode-btn', 'aria-pressed': defaultMode,
              title: defaultMode ? t('mode.defaultHint') : t('mode.switchHint'),
              onClick: () => setDefaultMode(v => !v),
            }, t('mode.default')),
            !defaultMode && !sampleActive && adapterList.length > 1
              ? h('select', {
                  className: 'fh-adapter-select', 'aria-label': t('adapter.choose'), value: effectiveAdapterId || '',
                  onChange: (e) => { setDefaultMode(false); setSampleActive(false); samplePrevRef.current = null; setChosenAdapterId(e.target.value) },
                }, adapterList.map(a => h('option', { key: a.id, value: a.id }, a.label)))
              : null,
            h('span', { className: 'fh-src', 'data-kind': source.kind, title: activeResult.error || source.text, role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'fh-src-dot', 'aria-hidden': 'true' }),
              source.text
            ),
            (source.kind === 'invalid' || source.kind === 'error')
              ? h('button', { type: 'button', className: 'fh-topbtn', onClick: () => setRetryNonce(n => n + 1) }, t('action.retry'))
              : null,
            !isRoomHome && !isDynamicAnatomy && !noAdapterNeutral ? h('button', { type: 'button', className: 'fh-topbtn', onClick: openOrgans }, t('action.organs')) : null,
            settings.showSupport
              ? h('button', { type: 'button', className: 'fh-topbtn', 'aria-haspopup': 'dialog', onClick: () => { setSupportOpen(v => !v); setSettingsOpen(false) } }, t('action.support'))
              : null,
            h('button', { type: 'button', className: 'fh-topbtn', 'aria-haspopup': 'dialog', onClick: () => { setSettingsOpen(v => !v); setSupportOpen(false) } }, t('action.settings'))
          )
        )

        const stateNotice = (activeResult.phase === 'invalid' || activeResult.phase === 'error')
          ? h('div', { className: 'fh-alert', role: 'alert' },
              activeResult.phase === 'invalid'
                ? t('error.adapterRejected', { detail: clipText(activeResult.error || 'invalid', 120) })
                : t('source.error') + (activeResult.error ? ' · ' + clipText(activeResult.error, 120) : '')
            )
          : null

        const supportPop = supportOpen ? h('div', { className: 'fh-pop-layer' },
          h('button', { type: 'button', className: 'fh-pop-scrim', 'aria-label': t('action.close'), tabIndex: -1, onClick: () => setSupportOpen(false) }),
          h('section', { className: 'fh-pop fh-support', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('support.title') },
            h('div', { className: 'fh-pop-head' },
              h('h2', null, t('support.title')),
              h('button', { type: 'button', className: 'fh-pop-close', onClick: () => setSupportOpen(false) }, t('support.close'))
            ),
            h('p', { className: 'fh-support-copy' }, t('support.body')),
            h('div', { className: 'fh-qr' },
              MEDIA.wechatQr
                ? h('img', { className: 'fh-qr-img', src: MEDIA.wechatQr, alt: t('support.qrTitle') })
                : h('div', { className: 'fh-qr-box', 'aria-hidden': 'true' }, h('span', null, 'QR')),
              h('div', { className: 'fh-qr-text' }, h('b', null, t('support.qrTitle')), h('p', null, t('support.qrBody')))
            ),
            h('p', { className: 'fh-pop-note' }, t('support.note'))
          )
        ) : null

        const isV02View = isRoomHome || (route.name === 'stage' && !noAdapterNeutral) || route.name === 'system'
        const viewportContent = isV02View
          ? h('div', {
              className: 'fh-v20 v20 life' + (motionActiveNow ? ' fh-motion-on' : '') + (themeLight ? ' fh-light-bg' : ''),
              'data-bg': settings.bgMode,
              style: {
                '--fh-veil-alpha': String(Math.max(0, Math.min(80, settings.veil)) / 100),
                '--fh-bg-image': bgImage ? 'url("' + bgImage + '")' : 'none',
              },
            }, content)
          : content

        const accessPage = content?.type === ConnectView
        return h('div', { className: 'fh-root' + (mobileView ? ' fh-mobile' : ''), ref: fhRootRef },
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('style', { dangerouslySetInnerHTML: { __html: ORIGIN_CSS } }),
          h('input', { ref: fileInputRef, type: 'file', accept: 'image/png,image/jpeg,image/webp', style: { display: 'none' }, tabIndex: -1, 'aria-hidden': 'true', onChange: onBgFile }),
          backplaneHome ? h('header', { className: 'tw-brand' },
            h('strong', null, h(BrandMark, { size: 26 }), 'dsh-fisharium', h('small', null, 'SEVEN-BUS BACKPLANE')),
            h('span', { role: 'status', title: source.text }, source.text)) : null,
          !accessPage && !(narrow && route.name === 'call') && topbar,
          !accessPage && phoneNotice ? h('div', { className: 'fh-phone-notice', role: 'status' },
            h('span', null, phoneNotice),
            h('button', { type: 'button', onClick: () => setPhoneNotice(''), 'aria-label': t('action.close') }, '×')
          ) : null,
          !(narrow && route.name === 'call') && stateNotice,
          settingsPop,
          supportPop,
          h('div', { className: 'fh-sr', role: 'status', 'aria-live': 'polite' }, t('route.nowAt', { name: crumbLabel(route) })),
          h('div', { className: 'fh-viewport', ref: viewportRef }, viewportContent),
          !backplaneHome && h('div', { className: 'fh-edge-light', style:accessPage ? { display:'none' } : undefined, 'aria-hidden': 'true', ref: edgeRef })
        )
      }
    }

    function FishariumIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 18
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, opacity: props && props.active ? 1 : 0.86 },
        'aria-hidden': 'true',
      }, h(BrandMark, { className: 'fh-sidebar-mark', size }))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const tBound = ctx.locale.bind('fisharium')
        ctx.effect(() => ctx.locale.register('fisharium', DICT), 'fisharium: locale dictionaries')

        const hub = getHub()
        const api = {
          version: 1,
          contract: 'fisharium.adapter.v4',
          stateSchema: 'fisharium.state.v1.1',
          registerAdapter: (adapter) => hub.registerAdapter(adapter),
          listAdapters: () => hub.listAdapters(),
          registerCallProvider: (provider) => hub.registerCallProvider(provider),
          listCallProviders: () => hub.listCallProviders(),
          callContract: 'fisharium.call.v1',
          subscribe: (fn) => hub.subscribe(fn),
        }
        ctx.effect(() => {
          const previous = window.Fisharium
          window.Fisharium = api
          return () => { if (window.Fisharium === api) window.Fisharium = previous }
        }, 'fisharium: adapter bridge')

        const Page = makePage(ctx, tBound)
        const SafePage = (props) => h(FishariumErrorBoundary, null, h(Page, props))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'fisharium', order: 3,
          label: () => tBound('nav.label'),
        }, FishariumIcon))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'fisharium' }, SafePage))
      },
    }
  },
})
