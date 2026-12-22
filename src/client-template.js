window.__ModuleLoader__.load({
  id: '@local/fisharium',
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
    const DEFAULT_SETTINGS = { bgMode: 'space', veil: 20, showSupport: true, example: false }
    function loadStoredSettings() {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY)
        if (!raw) return Object.assign({}, DEFAULT_SETTINGS)
        const parsed = JSON.parse(raw)
        const settings = Object.assign({}, DEFAULT_SETTINGS, parsed && typeof parsed === 'object' ? parsed : {})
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
      const listeners = new Set()
      const hub = {
        contract: 'fisharium.adapter.v3',
        revision: 0,
        registerAdapter(adapter) {
          if (!adapter || typeof adapter !== 'object') throw new TypeError('adapter must be an object')
          if (typeof adapter.id !== 'string' || adapter.id.length === 0 || adapter.id.length > 64) throw new TypeError('adapter.id must be a non-empty string (max 64)')
          if (!FISHARIUM_SCHEMAS.includes(adapter.capability)) throw new TypeError('adapter.capability must be one of ' + FISHARIUM_SCHEMAS.join(', '))
          if (typeof adapter.read !== 'function') throw new TypeError('adapter.read must be a function returning FishariumState v1')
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
        subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn) } },
      }
      return hub
    }
    function getHub() {
      const existing = window[HUB_KEY]
      if (existing && existing.contract === 'fisharium.adapter.v3' && typeof existing.registerAdapter === 'function' && typeof existing.get === 'function') return existing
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
    const CLIPS = ['idle', 'seek', 'wave', 'sleep', 'happy', 'eat', 'explore', 'uneasy']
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

1. 在当前 DSH 已安装插件里找 @local/fisharium 与任何 fisharium-adapter 插件。列出 adapter 的 id、label、capability；如果已有能用的适配器，安装/启用它，打开「鱼境」，关掉顶栏「默认模式」，确认来源 chip 不是“默认模式 / 示例”，并告诉我它读的是什么来源。
2. 如果没有可用适配器：参考已安装的外部适配器插件（例如 fisharium-adapter-xiaocheng）的最小 bundle 形状，新建一个独立的 DSH client 插件；不要改 @local/fisharium 源码。在 apply(ctx) 里等 window.Fisharium 出现后调用：
   window.Fisharium.registerAdapter({ id: 'external.<唯一名>', label: '<来源> · 只读', capability: 'fisharium.state.v1.2', read: async () => state })
   并用 ctx.effect cleanup 调返回值里的 unregister；不要留 interval。
3. 契约以本机 @local/fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为准：只用 15 个规范器官 id、37 个规范小系统 id；缺失器官标 locked；不写 custom_organs、原始文本、HTML、URL 或 color。source.kind 按真实来源填（live/fixture/demo/replay）；没有数据就留空或 locked，不要编。
4. 完成后 node --check 并启用插件；回到鱼境（默认模式关）验收：来源 chip 是你的 label；缺失器官显示「未适配」或「？」。最后告诉我 adapter id、插件路径、启用/停用方式，以及哪些器官没有数据。

若我暂时没有自己的鱼，先不要做假 adapter；改成告诉我怎么先用「默认模式」看界面。`,
      file: `# 任务：用本地文件给 Fisharium 接一条只读的鱼

我的鱼状态文件（把下一行换成真实绝对路径；不知道就先问我，不要扫描硬盘）：
D:\\path\\to\\fish-state.json

请新建一个独立 DSH adapter 插件，不要改 @local/fisharium 本体。
- 以本机已安装 @local/fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为契约，capability 用 fisharium.state.v1.2。
- 通过 window.Fisharium.registerAdapter({ id, label, capability, read }) 注册；用 ctx.effect 清理 unregister 和定时器。读文件若要用 Host 侧能力，请用只读方式，并把结果交给 client adapter，不要上传外网。
- 只读取这个文件，不修改它；source.kind 用 fixture / replay（除非它确实是实时源）；label 里不要放路径、token 或原文。若 JSON 不是 v1.2 形状，先列出字段映射给我确认，再做转换；缺失的器官写 locked，绝不编数据。
- 启用后回到「鱼境」关掉「默认模式」，确认来源 chip、有数据的器官、未适配和「？」空槽；文件更新后重新打开能读新快照。完成后报告 adapter id、文件路径、启停方法和没提供的器官。`,
      api: `# 任务：把已有养鱼服务接进 Fisharium（只读 API 桥接）

我的服务信息（先问我/我给出真实值后再写）：
- 接口基址：<我的服务主机名或本机端口（请补全；不要用示例地址发请求）>
- 读取方式：<GET / SSE / MQTT / 其它>
- 鉴权：<从环境变量或凭据库读取；不要写进源码，不要在对话或日志里显示 token>

请新建一个独立 DSH adapter 插件，不要改 @local/fisharium 本体：
- 先用只读请求探测；不要发送写操作、控制指令或删除请求。先跟我确认字段映射，再映射成 FishariumState v1.2（以本机 @local/fisharium 的 STATE_CONTRACT.md 为准）。
- 通过 window.Fisharium.registerAdapter({ id:'external.<唯一名>', label:'<服务名> · 只读', capability:'fisharium.state.v1.2', read: async () => state }) 注册；用 ctx.effect 清理 unregister、abort 和定时器。
- 缺失的器官写 locked；缺字段不要编。source.kind 必须是真实来源（实时才写 live，否则 fixture/replay/demo）；label 和错误信息不含密钥、完整 URL 或原始响应。失败时让 Fisharium 显示读取失败，不要回退成旧 DEMO 数字。
- 完成后 node --check 并启用；回到鱼境关掉「默认模式」，确认来源 chip、读到的真值和未适配槽位。报告 adapter id、调用地址（脱敏）、启停和轮询方式。`,
      preview: `# 任务：先在 Fisharium 看预览，不接真实数据

1. 打开「鱼境」，点顶栏「默认模式」，确认来源 chip 是「默认模式 · 未接入（预览）」。这是原站旧回放外观，所有数字只显示「？」，不读 adapter，也不会卸载我已装的其他适配器。
2. 如果只是想看内置样例：设置里「加载内置示例数据（仅预览）」可以打开；它是合成样例，不是我的鱼；看完记得关闭。
3. 以后我的鱼接入后：关闭「默认模式」，再回到「接入你的鱼」复制对应养鱼方式的提示词。现在不要为我的鱼编造任何数据，也不要让预览数值看起来像实时遥测。`,
    }
    const CONNECT_METHODS = [
      { key: 'adapter', titleKey: 'connect.method.adapter.title', descKey: 'connect.method.adapter.desc', badgeKey: 'connect.badge.native' },
      { key: 'file', titleKey: 'connect.method.file.title', descKey: 'connect.method.file.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'api', titleKey: 'connect.method.api.title', descKey: 'connect.method.api.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'preview', titleKey: 'connect.method.preview.title', descKey: 'connect.method.preview.desc', badgeKey: 'connect.badge.native' },
    ]

    function ConnectView(props) {
      const { t, isZh, adapters, defaultMode, exampleOn, onBack, onHome, headingRef } = props
      const [method, setMethod] = useState('adapter')
      const [copyState, setCopyState] = useState('')
      const active = CONNECT_METHODS.find(m => m.key === method) || CONNECT_METHODS[0]
      const prompt = CONNECT_PROMPTS[active.key] || ''
      const adapterNames = Array.isArray(adapters) ? adapters.map(a => a.label || a.id).slice(0, 4) : []
      const copyPrompt = () => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(prompt).then(() => setCopyState('copied')).catch(() => setCopyState('failed'))
          } else setCopyState('failed')
        } catch (e) { setCopyState('failed') }
      }
      return h('section', { className: 'fh-detail fh-connect-view' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, '01'), t('connect.kicker')),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, t('connect.title')),
            h('p', { className: 'fh-dsub' }, t('connect.subtitle'))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-connect-status', role: 'status' },
          h('span', { className: 'fh-connect-pill', 'data-on': defaultMode ? 'true' : 'false' }, defaultMode ? t('connect.status.defaultOn') : (adapterNames.length ? t('connect.status.adapters', { n: adapterNames.length }) : t('connect.status.none'))),
          h('span', { className: 'fh-connect-pill' }, exampleOn ? t('connect.status.exampleOn') : t('connect.status.exampleOff')),
          adapterNames.length ? h('span', { className: 'fh-connect-adapters', title: adapterNames.join(' / ') }, adapterNames.join(' / ')) : null
        ),
        h('div', { className: 'fh-connect-section-head' }, h('h2', null, t('connect.ways.title')), h('p', null, t('connect.ways.nativeNote'))),
        h('div', { className: 'fh-connect-methods', role: 'tablist' },
          CONNECT_METHODS.map(m => h('button', {
            key: m.key, type: 'button', role: 'tab', 'aria-selected': m.key === method,
            className: 'fh-connect-method' + (m.key === method ? ' on' : ''), onClick: () => { setMethod(m.key); setCopyState('') },
          },
            h('span', { className: 'fh-connect-method-top' }, h('b', null, t(m.titleKey)), h('em', null, t(m.badgeKey))),
            h('span', { className: 'fh-connect-method-desc' }, t(m.descKey))
          ))
        ),
        h('div', { className: 'fh-connect-guide' },
          h('h2', null, t('connect.steps.title')),
          h('ol', null,
            h('li', null, t('connect.step1')),
            h('li', null, t('connect.step2')),
            h('li', null, t('connect.step3'))
          )
        ),
        h('div', { className: 'fh-connect-md' },
          h('div', { className: 'fh-connect-md-head' },
            h('h2', null, t('connect.prompt.title')),
            h('span', { className: 'fh-connect-md-hint' }, t('connect.prompt.raw')),
            h('button', { type: 'button', className: 'fh-btn fh-connect-copy', onClick: copyPrompt }, copyState === 'copied' ? t('connect.prompt.copied') : t('connect.prompt.copy')),
            copyState === 'failed' ? h('span', { className: 'fh-connect-copy-fail', role: 'alert' }, t('connect.prompt.failed')) : null
          ),
          h('p', { className: 'fh-connect-prompt-note' }, t('connect.prompt.note')),
          h('pre', { className: 'fh-connect-prompt', tabIndex: 0, 'aria-label': t('connect.prompt.title') }, prompt)
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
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
    const PET_ONESHOT = new Set(['wave', 'happy', 'eat'])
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
      const onEndedRef = useRef(onEnded)
      onEndedRef.current = onEnded

      useEffect(() => {
        if (!desiredClip) return
        const current = activeSlot === 'a' ? slotClips.a : slotClips.b
        if (desiredClip === current) return
        const target = activeSlot === 'a' ? 'b' : 'a'
        if (slotClips[target] !== desiredClip) {
          setSlotClips(prev => prev[target] === desiredClip ? prev : Object.assign({}, prev, { [target]: desiredClip }))
          setPendingSlot(target)
          return
        }
        const targetEl = target === 'a' ? videoARef.current : videoBRef.current
        if (targetEl && targetEl.readyState >= 2) {
          const previous = activeSlot === 'a' ? videoARef.current : videoBRef.current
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
        if (activeEl && activeEl.readyState >= 2) { const play = activeEl.play(); if (play && typeof play.catch === 'function') play.catch(() => {}) }
      }, [motionActive, activeSlot, slotClips.a, slotClips.b])

      const onSlotCanPlay = (slot) => {
        const el = slot === 'a' ? videoARef.current : videoBRef.current
        if (!el || !motionActive) return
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
        if (PET_ONESHOT.has(ended) && typeof onEndedRef.current === 'function') onEndedRef.current(ended)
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

    function V02Stage(props) {
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, onReplay, onOpenSystem, onOpenOrgans, lifetime, hidden, organStates, headingRef, result, showDefaultVisual, onToggleDefaultVisual } = props
      const stageRef = useRef(null)
      const [fullscreen, setFullscreen] = useState(false)
      const [now, setNow] = useState(() => Date.now())
      const [hoverSysId, setHoverSysId] = useState(null)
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
              h('div', { className: 'life-caption' },
                h('div', { className: 'caption-id' }, h('b', null, capName), h('span', { id: 'v20HeroSub' }, capLine)),
                h('div', { className: 'caption-en' }, t('stage.caption.sub')),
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
        )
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

      return function FishariumPage() {
        const localeSnap = useSyncExternalStore(subscribeLocale, getLocaleSnap, getLocaleSnap)
        const lang = String(localeSnap && localeSnap.active || 'zh').toLowerCase()
        const isZh = lang.indexOf('zh') === 0
        const t = useCallback((key, params) => tBound(key, params), [])

        const hubRevision = useSyncExternalStore(subscribeHub, getHubRevision, getHubRevision)
        const hidden = useSyncExternalStore(subscribeVisibility, getVisibility, getVisibility)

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
        const [settingsError, setSettingsError] = useState('')
        const [chosenAdapterId, setChosenAdapterId] = useState(null)
        const [defaultMode, setDefaultMode] = useState(() => {
          try { return window.localStorage.getItem('fh_default_mode') === '1' } catch (e) { return false }
        })
        const [showDefaultVisual, setShowDefaultVisual] = useState(true)
        const [themeLight, setThemeLight] = useState(false)
        const fileInputRef = useRef(null)
        const fhRootRef = useRef(null)
        const edgeRef = useRef(null)

        useEffect(() => {
          try { window.localStorage.setItem('fh_default_mode', defaultMode ? '1' : '0') } catch (e) {}
        }, [defaultMode])

        // v0.3-restore r3: one red comet ring — border only — slowly walks
        // through the visible interactive buttons. No fills, no text glow.
        useEffect(() => {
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
        }, [])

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

        useEffect(() => { saveStoredSettings(settings) }, [settings])

        useEffect(() => {
          if (!settings.example) return undefined
          let unregister
          try { unregister = pageHub.registerAdapter(createExampleAdapter()) } catch (e) { unregister = null }
          return () => { if (typeof unregister === 'function') unregister() }
        }, [settings.example])

        useEffect(() => {
          if (settings.bgMode !== 'theme') { setThemeLight(false); return }
          try {
            const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--dsw-alias-bg-base').trim()
            const lum = colorLuminance(raw)
            setThemeLight(lum !== null && lum > 0.55)
          } catch (e) { setThemeLight(false) }
        }, [settings.bgMode])

        const adapterList = pageHub.listAdapters()
        const effectiveAdapterId = defaultMode ? null : ((chosenAdapterId && adapterList.some(a => a.id === chosenAdapterId))
          ? chosenAdapterId : (adapterList[0] ? adapterList[0].id : null))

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
          Promise.resolve().then(() => adapter.read()).then((raw) => {
            if (!alive) return
            const checked = validateFishariumState(raw, ORGANS.map(o => o.id), SUBSYSTEMS.map(s => s.id))
            if (!checked.ok) setReadResult({ phase: 'invalid', state: null, error: checked.errors[0] || 'invalid', adapter: meta })
            else setReadResult({ phase: 'ready', state: checked.state, error: '', adapter: meta })
          }).catch((err) => {
            if (!alive) return
            setReadResult({ phase: 'error', state: null, error: String(err && err.message ? err.message : err), adapter: meta })
          })
          return () => { alive = false }
        }, [hubRevision, retryNonce, effectiveAdapterId])

        const activeResult = readResult

        const organStates = useMemo(() => {
          const out = {}
          const byId = {}
          if (activeResult.state && Array.isArray(activeResult.state.organs)) {
            for (const o of activeResult.state.organs) byId[o.id] = o
          }
          for (const o of ORGANS) {
            const d = byId[o.id]
            out[o.id] = d
              ? {
                  status: d.status,
                  metrics: Array.isArray(d.metrics) ? d.metrics : [],
                  source: d.source || (activeResult.state && activeResult.state.source && activeResult.state.source.label) || '',
                  updated_at: d.updated_at || null,
                  name: d.name || '',
                }
              : lockedOrganState()
          }
          return out
        }, [activeResult.state])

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
            if (e.key !== 'Escape' || e.defaultPrevented) return
            if (supportOpen) { e.preventDefault(); setSupportOpen(false); return }
            if (settingsOpen) { e.preventDefault(); setSettingsOpen(false); return }
            if (document.fullscreenElement) return
            if (stack.length > 1) { e.preventDefault(); back() }
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [stack.length, back, settingsOpen, supportOpen])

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
          if (crumb.name === 'organs') return t('nav.organs')
          if (crumb.name === 'connect') return t('connect.crumb')
          return ''
        }

        const motionActiveNow = motionOn && !prefersReduced && hidden !== 'hidden'
        let content = null
        if (route.name === 'stage') {
          content = h(V02Stage, {
            key: replayNonce,
            t, isZh, hidden,
            motionActive: motionActiveNow,
            motionOn, prefersReduced,
            onToggleMotion: () => setMotionOn(v => !v),
            onReplay: () => setReplayNonce(n => n + 1),
            onOpenSystem: openSystem,
            onOpenOrgans: openOrgans,
            lifetime, organStates, headingRef, result: activeResult,
            showDefaultVisual, onToggleDefaultVisual: () => setShowDefaultVisual(v => !v),
          })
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
          content = h(OrgansView, {
            t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenOrgan: openOrgan,
            headingRef,
          })
        } else if (route.name === 'connect') {
          content = h(ConnectView, {
            t, isZh, adapters: adapterList, defaultMode, exampleOn: settings.example,
            onBack: back, onHome: home, headingRef,
          })
        }

        const topbar = h('header', { className: 'fh-top' },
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
            h('button', { type: 'button', className: 'fh-topbtn fh-connect-open', onClick: openConnect }, t('connect.open')),
            h('button', {
              type: 'button', className: 'fh-topbtn fh-mode-btn', 'aria-pressed': defaultMode,
              title: defaultMode ? t('mode.defaultHint') : t('mode.switchHint'),
              onClick: () => setDefaultMode(v => !v),
            }, t('mode.default')),
            !defaultMode && adapterList.length > 1
              ? h('select', {
                  className: 'fh-adapter-select', 'aria-label': t('adapter.choose'), value: effectiveAdapterId || '',
                  onChange: (e) => { setDefaultMode(false); setChosenAdapterId(e.target.value) },
                }, adapterList.map(a => h('option', { key: a.id, value: a.id }, a.label)))
              : null,
            h('span', { className: 'fh-src', 'data-kind': source.kind, title: activeResult.error || source.text, role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'fh-src-dot', 'aria-hidden': 'true' }),
              source.text
            ),
            (source.kind === 'invalid' || source.kind === 'error')
              ? h('button', { type: 'button', className: 'fh-topbtn', onClick: () => setRetryNonce(n => n + 1) }, t('action.retry'))
              : null,
            h('button', { type: 'button', className: 'fh-topbtn', onClick: openOrgans }, t('action.organs')),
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

        const bgLabelKey = (mode) => 'settings.bg' + mode[0].toUpperCase() + mode.slice(1)
        const settingsPop = settingsOpen ? h('div', { className: 'fh-pop-layer' },
          h('button', { type: 'button', className: 'fh-pop-scrim', 'aria-label': t('action.close'), tabIndex: -1, onClick: () => setSettingsOpen(false) }),
          h('section', { className: 'fh-pop fh-settings', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings.title') },
            h('div', { className: 'fh-pop-head' },
              h('h2', null, t('settings.title')),
              h('button', { type: 'button', className: 'fh-pop-close', onClick: () => setSettingsOpen(false) }, t('action.close'))
            ),
            h('div', { className: 'fh-pop-group' },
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
            h('div', { className: 'fh-pop-group' },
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
            h('div', { className: 'fh-pop-foot' },
              h('button', { type: 'button', className: 'fh-pop-btn', onClick: resetSettings }, t('settings.reset'))
            )
          )
        ) : null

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

        const isV02View = route.name === 'stage' || route.name === 'system'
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

        return h('div', { className: 'fh-root', ref: fhRootRef },
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('style', { dangerouslySetInnerHTML: { __html: ORIGIN_CSS } }),
          h('input', { ref: fileInputRef, type: 'file', accept: 'image/png,image/jpeg,image/webp', style: { display: 'none' }, tabIndex: -1, 'aria-hidden': 'true', onChange: onBgFile }),
          topbar,
          stateNotice,
          settingsPop,
          supportPop,
          h('div', { className: 'fh-sr', role: 'status', 'aria-live': 'polite' }, t('route.nowAt', { name: crumbLabel(route) })),
          h('div', { className: 'fh-viewport', ref: viewportRef }, viewportContent),
          h('div', { className: 'fh-edge-light', 'aria-hidden': 'true', ref: edgeRef })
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
          contract: 'fisharium.adapter.v2',
          stateSchema: 'fisharium.state.v1.1',
          registerAdapter: (adapter) => hub.registerAdapter(adapter),
          listAdapters: () => hub.listAdapters(),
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
