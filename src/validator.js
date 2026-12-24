export const FISHARIUM_SCHEMA = 'fisharium.state.v1'
export const FISHARIUM_SCHEMA_V11 = 'fisharium.state.v1.1'
export const FISHARIUM_SCHEMA_V12 = 'fisharium.state.v1.2'
export const FISHARIUM_SCHEMAS = [FISHARIUM_SCHEMA, FISHARIUM_SCHEMA_V11, FISHARIUM_SCHEMA_V12]
export const FISHARIUM_SCHEMA_V2 = 'fisharium.state.v2'
export const FISHARIUM_ADAPTER_CAPABILITIES = FISHARIUM_SCHEMAS.concat([FISHARIUM_SCHEMA_V2])
export const FISHARIUM_STATUSES = ['live', 'partial', 'design_only', 'unavailable', 'locked']
export const FISHARIUM_SOURCE_KINDS = ['adapter', 'live', 'replay', 'demo', 'fixture']
export const FISHARIUM_TIME_SOURCES = ['adapter_reported', 'inferred_from_first_event', 'unavailable']
export const FISHARIUM_TONES = ['info', 'ok', 'warn', 'danger']
export const FISHARIUM_ENUMS = ['awake', 'asleep', 'idle', 'active', 'unknown']
const SIMPLE_KEY = /^[a-z][a-z0-9_.-]{0,31}$/i
const NO_CONTROLS = /[\u0000-\u001f\u007f]/

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/**
 * Validate one FishariumState v1 / v1.1 / v1.2 document.
 *
 * Strict whitelist: extra fields are errors, so raw dialogue, memory text,
 * paths or credentials cannot ride along unnoticed. Unknown organ ids are the
 * one soft failure: they are ignored with a warning and the matching slot
 * stays locked. This is a shape/safety screen, not a privacy proof; adapters
 * are still responsible for never putting private text in the document.
 *
 * v1.2 adds four OPTIONAL, map-only presentation blocks: brand, overview,
 * readouts, history. Nothing here adds custom organs or free-form text.
 *
 * @param {unknown} raw parsed JSON value
 * @param {string[]} knownOrganIds the 15 canonical organ ids
 * @param {string[]} [knownSubsystemIds] the 37 subsystem ids (for history target_id)
 * @returns {{ ok: boolean, errors: string[], warnings: string[], state: object | null }}
 */
export function validateFishariumState(raw, knownOrganIds, knownSubsystemIds) {
  const errors = []
  const warnings = []
  const push = (message) => { if (errors.length < 60) errors.push(message) }
  const warn = (message) => { if (warnings.length < 20) warnings.push(message) }
  const known = new Set(Array.isArray(knownOrganIds) ? knownOrganIds : [])
  const knownSubs = new Set(Array.isArray(knownSubsystemIds) ? knownSubsystemIds : [])

  const text = (value, max, path, optional = false) => {
    if (value === undefined && optional) return true
    if (typeof value !== 'string') { push(`${path} must be a string`); return false }
    if (value.length === 0) { push(`${path} must not be empty`); return false }
    if (value.length > max) { push(`${path} is longer than ${max} characters`); return false }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) { push(`${path} contains control characters`); return false }
    return true
  }
  // new v1.2 text slots do not even allow newlines/tabs
  const shortText = (value, max, path, optional = false) => {
    const ok = text(value, max, path, optional)
    if (ok && typeof value === 'string' && NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const knownKeys = (obj, allowed, path) => {
    for (const key of Object.keys(obj)) {
      if (!allowed.includes(key)) push(`${path}.${key} is not part of FishariumState v1.2`)
    }
  }
  const timestamp = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) push(`${path} must be an ISO-like timestamp`)
  }
  const duration = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e12) push(`${path} must be a non-negative finite number of seconds (<= 1e12)`)
  }
  const timeFields = (obj, path) => {
    timestamp(obj.lived_since, `${path}.lived_since`, true)
    timestamp(obj.birth_at, `${path}.birth_at`, true)
    duration(obj.lived_duration_sec, `${path}.lived_duration_sec`, true)
    if (obj.time_source !== undefined && !FISHARIUM_TIME_SOURCES.includes(obj.time_source)) {
      push(`${path}.time_source must be one of ${FISHARIUM_TIME_SOURCES.join(', ')}`)
    }
  }
  const finiteNum = (value, path, min, max) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) { push(`${path} must be a finite number`); return false }
    if (value < min || value > max) { push(`${path} must be within ${min}..${max}`); return false }
    return true
  }
  const simpleKey = (value, path) => {
    if (typeof value !== 'string' || !SIMPLE_KEY.test(value)) push(`${path} must be a simple identifier (a-z, 0-9, _ . -, max 32 chars)`)
  }
  const unitText = (value, path, optional = true) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || value.length > 16) push(`${path} must be a string of at most 16 characters`)
    else if (NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const listLimit = (value, name, path, max) => {
    if (!Array.isArray(value)) { push(`${path}.${name} must be an array`); return false }
    if (value.length > max) push(`${path}.${name} has more than ${max} entries`)
    return true
  }
  const overviewItem = (item, path) => {
    if (!isPlainObject(item)) { push(`${path} must be an object`); return }
    knownKeys(item, ['key', 'label', 'value', 'unit', 'pct'], path)
    simpleKey(item.key, `${path}.key`)
    shortText(item.label, 24, `${path}.label`)
    finiteNum(item.value, `${path}.value`, -1e12, 1e12)
    unitText(item.unit, `${path}.unit`)
    if (item.pct !== undefined) finiteNum(item.pct, `${path}.pct`, 0, 100)
  }

  if (!isPlainObject(raw)) return { ok: false, errors: ['state must be an object'], warnings, state: null }
  const isV12 = raw.schema === FISHARIUM_SCHEMA_V12 || raw.capability === FISHARIUM_SCHEMA_V12
  knownKeys(raw, isV12
    ? ['schema', 'capability', 'fish', 'generated_at', 'source', 'organs', 'capabilities', 'lifetime', 'brand', 'overview', 'readouts', 'history']
    : ['schema', 'capability', 'fish', 'generated_at', 'source', 'organs', 'capabilities', 'lifetime'], 'state')
  if (!FISHARIUM_SCHEMAS.includes(raw.schema)) push(`state.schema must be one of ${FISHARIUM_SCHEMAS.join(', ')}`)
  if (!FISHARIUM_SCHEMAS.includes(raw.capability)) push(`state.capability must be one of ${FISHARIUM_SCHEMAS.join(', ')}`)
  timestamp(raw.generated_at, 'state.generated_at')

  if (!isPlainObject(raw.fish)) push('state.fish must be an object')
  else {
    knownKeys(raw.fish, ['id', 'name', 'variant', 'lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.fish')
    text(raw.fish.id, 64, 'state.fish.id')
    text(raw.fish.name, 64, 'state.fish.name')
    text(raw.fish.variant, 32, 'state.fish.variant', true)
    timeFields(raw.fish, 'state.fish')
  }

  if (!isPlainObject(raw.source)) push('state.source must be an object')
  else {
    knownKeys(raw.source, ['id', 'label', 'kind'], 'state.source')
    text(raw.source.id, 80, 'state.source.id')
    text(raw.source.label, 80, 'state.source.label')
    if (!FISHARIUM_SOURCE_KINDS.includes(raw.source.kind)) push(`state.source.kind must be one of ${FISHARIUM_SOURCE_KINDS.join(', ')}`)
  }

  if (raw.lifetime !== undefined) {
    if (!isPlainObject(raw.lifetime)) push('state.lifetime must be an object')
    else {
      knownKeys(raw.lifetime, ['lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.lifetime')
      timeFields(raw.lifetime, 'state.lifetime')
    }
  }

  if (raw.capabilities !== undefined) {
    if (!isPlainObject(raw.capabilities)) push('state.capabilities must be an object')
    else {
      knownKeys(raw.capabilities, ['organs', 'systems'], 'state.capabilities')
      for (const key of ['organs', 'systems']) {
        const value = raw.capabilities[key]
        if (value === undefined) continue
        if (!Array.isArray(value) || value.length > 64) { push(`state.capabilities.${key} must be an array of at most 64 ids`); continue }
        value.forEach((entry, i) => text(entry, 64, `state.capabilities.${key}[${i}]`))
      }
    }
  }

  if (!Array.isArray(raw.organs)) push('state.organs must be an array')
  else {
    if (raw.organs.length > 64) push('state.organs must hold at most 64 entries')
    const seen = new Set()
    raw.organs.forEach((organ, index) => {
      const path = `state.organs[${index}]`
      if (!isPlainObject(organ)) { push(`${path} must be an object`); return }
      knownKeys(organ, ['id', 'name', 'status', 'source', 'updated_at', 'metrics'], path)
      if (typeof organ.id !== 'string' || organ.id.length === 0 || organ.id.length > 64) { push(`${path}.id must be a short string`); return }
      if (!known.has(organ.id)) { warn(`${organ.id} is not one of the 15 canonical organs and was ignored`); return }
      if (seen.has(organ.id)) push(`${path}.id duplicates ${organ.id}`)
      seen.add(organ.id)
      text(organ.name, 40, `${path}.name`, true)
      if (!FISHARIUM_STATUSES.includes(organ.status)) push(`${path}.status must be one of ${FISHARIUM_STATUSES.join(', ')}`)
      text(organ.source, 80, `${path}.source`, true)
      timestamp(organ.updated_at, `${path}.updated_at`, true)
      if (organ.metrics === undefined) return
      if (!Array.isArray(organ.metrics)) { push(`${path}.metrics must be an array`); return }
      if (organ.metrics.length > 24) push(`${path}.metrics has more than 24 readings`)
      organ.metrics.forEach((metric, mi) => {
        const mp = `${path}.metrics[${mi}]`
        if (!isPlainObject(metric)) { push(`${mp} must be an object`); return }
        knownKeys(metric, ['key', 'label', 'value', 'unit', 'source', 'updated_at'], mp)
        if (typeof metric.key !== 'string' || !SIMPLE_KEY.test(metric.key)) push(`${mp}.key must be a simple identifier`)
        text(metric.label, 40, `${mp}.label`)
        if (typeof metric.value !== 'number' || !Number.isFinite(metric.value) || Math.abs(metric.value) > 1e12) push(`${mp}.value must be a finite number within ±1e12`)
        if (metric.unit !== undefined) {
          if (typeof metric.unit !== 'string' || metric.unit.length > 16) push(`${mp}.unit must be a string of at most 16 characters`)
          else if (NO_CONTROLS.test(metric.unit)) push(`${mp}.unit contains control characters`)
        }
        text(metric.source, 80, `${mp}.source`, true)
        timestamp(metric.updated_at, `${mp}.updated_at`, true)
      })
    })
  }

  /* ── v1.2 optional presentation blocks ──────────────────────────── */
  if (isV12 && raw.brand !== undefined) {
    if (!isPlainObject(raw.brand)) push('state.brand must be an object')
    else {
      knownKeys(raw.brand, ['title', 'subtitle', 'observer_label'], 'state.brand')
      shortText(raw.brand.title, 24, 'state.brand.title', true)
      shortText(raw.brand.subtitle, 40, 'state.brand.subtitle', true)
      shortText(raw.brand.observer_label, 24, 'state.brand.observer_label', true)
    }
  }

  if (isV12 && raw.overview !== undefined) {
    if (!isPlainObject(raw.overview)) push('state.overview must be an object')
    else {
      knownKeys(raw.overview, ['strip', 'kpis'], 'state.overview')
      if (raw.overview.strip !== undefined && listLimit(raw.overview.strip, 'strip', 'state.overview', 6)) {
        raw.overview.strip.forEach((item, i) => overviewItem(item, `state.overview.strip[${i}]`))
      }
      if (raw.overview.kpis !== undefined && listLimit(raw.overview.kpis, 'kpis', 'state.overview', 4)) {
        raw.overview.kpis.forEach((item, i) => overviewItem(item, `state.overview.kpis[${i}]`))
      }
    }
  }

  if (isV12 && raw.readouts !== undefined) {
    if (!isPlainObject(raw.readouts)) push('state.readouts must be an object')
    else {
      knownKeys(raw.readouts, ['bars', 'rows'], 'state.readouts')
      if (raw.readouts.bars !== undefined && listLimit(raw.readouts.bars, 'bars', 'state.readouts', 6)) {
        raw.readouts.bars.forEach((bar, i) => {
          const bp = `state.readouts.bars[${i}]`
          if (!isPlainObject(bar)) { push(`${bp} must be an object`); return }
          knownKeys(bar, ['key', 'label', 'pct', 'tone'], bp)
          simpleKey(bar.key, `${bp}.key`)
          shortText(bar.label, 24, `${bp}.label`)
          finiteNum(bar.pct, `${bp}.pct`, 0, 100)
          if (bar.tone !== undefined && !FISHARIUM_TONES.includes(bar.tone)) push(`${bp}.tone must be one of ${FISHARIUM_TONES.join(', ')}`)
        })
      }
      if (raw.readouts.rows !== undefined && listLimit(raw.readouts.rows, 'rows', 'state.readouts', 12)) {
        raw.readouts.rows.forEach((row, i) => {
          const rp = `state.readouts.rows[${i}]`
          if (!isPlainObject(row)) { push(`${rp} must be an object`); return }
          knownKeys(row, ['key', 'label', 'value', 'unit', 'enum'], rp)
          simpleKey(row.key, `${rp}.key`)
          shortText(row.label, 24, `${rp}.label`)
          const hasEnum = row.enum !== undefined
          const hasValue = row.value !== undefined
          if (hasEnum && hasValue) push(`${rp} must use either value+unit or enum, not both`)
          if (hasEnum) {
            if (!FISHARIUM_ENUMS.includes(row.enum)) push(`${rp}.enum must be one of ${FISHARIUM_ENUMS.join(', ')}`)
            if (row.unit !== undefined) push(`${rp}.unit is only allowed with value`)
          } else if (hasValue) {
            finiteNum(row.value, `${rp}.value`, -1e12, 1e12)
            unitText(row.unit, `${rp}.unit`)
          } else {
            push(`${rp} must have either a finite value or a preset enum`)
          }
        })
      }
    }
  }

  if (isV12 && raw.history !== undefined) {
    if (!isPlainObject(raw.history)) push('state.history must be an object')
    else {
      knownKeys(raw.history, ['window_sec', 'series'], 'state.history')
      if (raw.history.window_sec !== undefined) {
        if (typeof raw.history.window_sec !== 'number' || !Number.isFinite(raw.history.window_sec) || !Number.isInteger(raw.history.window_sec) || raw.history.window_sec <= 0 || raw.history.window_sec > 604800) {
          push('state.history.window_sec must be a positive integer <= 604800')
        }
      }
      if (raw.history.series !== undefined && listLimit(raw.history.series, 'series', 'state.history', 32)) {
        raw.history.series.forEach((series, i) => {
          const sp = `state.history.series[${i}]`
          if (!isPlainObject(series)) { push(`${sp} must be an object`); return }
          knownKeys(series, ['target_id', 'metric_key', 'points'], sp)
          if (typeof series.target_id !== 'string' || !(known.has(series.target_id) || knownSubs.has(series.target_id))) {
            push(`${sp}.target_id must be one of the 15 canonical organ ids or 37 subsystem ids`)
          }
          if (typeof series.metric_key !== 'string' || !/^[a-z][a-z0-9_.-]{0,31}$/.test(series.metric_key)) {
            push(`${sp}.metric_key must match ^[a-z][a-z0-9_.-]{0,31}$`)
          }
          if (!Array.isArray(series.points)) { push(`${sp}.points must be an array`); return }
          if (series.points.length > 288) push(`${sp}.points has more than 288 points`)
          let lastT = -Infinity
          series.points.forEach((point, pi) => {
            const pp = `${sp}.points[${pi}]`
            if (!Array.isArray(point) || point.length !== 2) { push(`${pp} must be [unix_sec, finite number]`); return }
            const t = point[0]
            const v = point[1]
            if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > 1e12) push(`${pp}[0] must be a finite unix timestamp in seconds`)
            else {
              if (t < lastT) push(`${pp}[0] goes backwards (timestamps must be non-decreasing)`)
              lastT = t
            }
            if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e12) push(`${pp}[1] must be a finite number within ±1e12`)
          })
        })
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings, state: errors.length === 0 ? raw : null }
}

/**
 * Independent validator for fisharium.state.v2 (dynamic anatomy).
 * Legacy validateFishariumState above is intentionally untouched.
 *
 * Two references are intentionally soft: parts whose group_id does not exist
 * are dropped with a warning, and history series whose target_id is not a kept
 * part are dropped with a warning. All shape, whitelist, limit and numeric
 * failures reject the whole snapshot.
 */
export function validateStateV2(raw) {
  const errors = []
  const warnings = []
  const push = (message) => { if (errors.length < 60) errors.push(message) }
  const warn = (message) => { if (warnings.length < 30) warnings.push(message) }
  if (!isPlainObject(raw)) return { ok: false, errors: ['state must be an object'], warnings, state: null }

  const text = (value, max, path, optional = false) => {
    if (value === undefined && optional) return true
    if (typeof value !== 'string') { push(`${path} must be a string`); return false }
    if (value.length === 0) { push(`${path} must not be empty`); return false }
    if (value.length > max) { push(`${path} is longer than ${max} characters`); return false }
    if (NO_CONTROLS.test(value)) { push(`${path} contains control characters`); return false }
    return true
  }
  const knownKeys = (obj, allowed, path) => {
    for (const key of Object.keys(obj)) {
      if (!allowed.includes(key)) push(`${path}.${key} is not part of FishariumState v2`)
    }
  }
  const timestamp = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) push(`${path} must be an ISO-like timestamp`)
  }
  const duration = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e12) push(`${path} must be a non-negative finite number of seconds (<= 1e12)`)
  }
  const timeFields = (obj, path) => {
    timestamp(obj.lived_since, `${path}.lived_since`, true)
    timestamp(obj.birth_at, `${path}.birth_at`, true)
    duration(obj.lived_duration_sec, `${path}.lived_duration_sec`, true)
    if (obj.time_source !== undefined && !FISHARIUM_TIME_SOURCES.includes(obj.time_source)) {
      push(`${path}.time_source must be one of ${FISHARIUM_TIME_SOURCES.join(', ')}`)
    }
  }
  const finiteNum = (value, path, min, max) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) { push(`${path} must be a finite number`); return false }
    if (value < min || value > max) { push(`${path} must be within ${min}..${max}`); return false }
    return true
  }
  const simpleKey = (value, path) => {
    if (typeof value !== 'string' || !SIMPLE_KEY.test(value)) push(`${path} must be a simple identifier (a-z, 0-9, _ . -, max 32 chars)`)
  }
  const unitText = (value, path) => {
    if (value === undefined) return
    if (typeof value !== 'string' || value.length > 16) push(`${path} must be a string of at most 16 characters`)
    else if (NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const listLimit = (value, name, path, max) => {
    if (!Array.isArray(value)) { push(`${path}.${name} must be an array`); return false }
    if (value.length > max) push(`${path}.${name} has more than ${max} entries`)
    return true
  }
  const overviewItem = (item, path) => {
    if (!isPlainObject(item)) { push(`${path} must be an object`); return }
    knownKeys(item, ['key', 'label', 'value', 'unit', 'pct'], path)
    simpleKey(item.key, `${path}.key`)
    text(item.label, 24, `${path}.label`)
    finiteNum(item.value, `${path}.value`, -1e12, 1e12)
    unitText(item.unit, `${path}.unit`)
    if (item.pct !== undefined) finiteNum(item.pct, `${path}.pct`, 0, 100)
  }

  knownKeys(raw, ['schema', 'capability', 'fish', 'generated_at', 'source', 'lifetime', 'brand', 'overview', 'readouts', 'anatomy', 'history'], 'state')
  if (raw.schema !== FISHARIUM_SCHEMA_V2) push(`state.schema must be ${FISHARIUM_SCHEMA_V2}`)
  if (raw.capability !== FISHARIUM_SCHEMA_V2) push(`state.capability must be ${FISHARIUM_SCHEMA_V2}`)
  timestamp(raw.generated_at, 'state.generated_at')

  if (!isPlainObject(raw.fish)) push('state.fish must be an object')
  else {
    knownKeys(raw.fish, ['id', 'name', 'variant', 'lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.fish')
    text(raw.fish.id, 64, 'state.fish.id')
    text(raw.fish.name, 64, 'state.fish.name')
    text(raw.fish.variant, 32, 'state.fish.variant', true)
    timeFields(raw.fish, 'state.fish')
  }

  if (!isPlainObject(raw.source)) push('state.source must be an object')
  else {
    knownKeys(raw.source, ['id', 'label', 'kind'], 'state.source')
    text(raw.source.id, 80, 'state.source.id')
    text(raw.source.label, 80, 'state.source.label')
    if (!FISHARIUM_SOURCE_KINDS.includes(raw.source.kind)) push(`state.source.kind must be one of ${FISHARIUM_SOURCE_KINDS.join(', ')}`)
  }

  if (raw.lifetime !== undefined) {
    if (!isPlainObject(raw.lifetime)) push('state.lifetime must be an object')
    else {
      knownKeys(raw.lifetime, ['lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.lifetime')
      timeFields(raw.lifetime, 'state.lifetime')
    }
  }

  if (raw.brand !== undefined) {
    if (!isPlainObject(raw.brand)) push('state.brand must be an object')
    else {
      knownKeys(raw.brand, ['title', 'subtitle', 'observer_label'], 'state.brand')
      text(raw.brand.title, 24, 'state.brand.title', true)
      text(raw.brand.subtitle, 40, 'state.brand.subtitle', true)
      text(raw.brand.observer_label, 24, 'state.brand.observer_label', true)
    }
  }

  if (raw.overview !== undefined) {
    if (!isPlainObject(raw.overview)) push('state.overview must be an object')
    else {
      knownKeys(raw.overview, ['strip', 'kpis'], 'state.overview')
      if (raw.overview.strip !== undefined && listLimit(raw.overview.strip, 'strip', 'state.overview', 6)) {
        raw.overview.strip.forEach((item, i) => overviewItem(item, `state.overview.strip[${i}]`))
      }
      if (raw.overview.kpis !== undefined && listLimit(raw.overview.kpis, 'kpis', 'state.overview', 4)) {
        raw.overview.kpis.forEach((item, i) => overviewItem(item, `state.overview.kpis[${i}]`))
      }
    }
  }

  if (raw.readouts !== undefined) {
    if (!isPlainObject(raw.readouts)) push('state.readouts must be an object')
    else {
      knownKeys(raw.readouts, ['bars', 'rows'], 'state.readouts')
      if (raw.readouts.bars !== undefined && listLimit(raw.readouts.bars, 'bars', 'state.readouts', 6)) {
        raw.readouts.bars.forEach((bar, i) => {
          const bp = `state.readouts.bars[${i}]`
          if (!isPlainObject(bar)) { push(`${bp} must be an object`); return }
          knownKeys(bar, ['key', 'label', 'pct', 'tone'], bp)
          simpleKey(bar.key, `${bp}.key`)
          text(bar.label, 24, `${bp}.label`)
          finiteNum(bar.pct, `${bp}.pct`, 0, 100)
          if (bar.tone !== undefined && !FISHARIUM_TONES.includes(bar.tone)) push(`${bp}.tone must be one of ${FISHARIUM_TONES.join(', ')}`)
        })
      }
      if (raw.readouts.rows !== undefined && listLimit(raw.readouts.rows, 'rows', 'state.readouts', 12)) {
        raw.readouts.rows.forEach((row, i) => {
          const rp = `state.readouts.rows[${i}]`
          if (!isPlainObject(row)) { push(`${rp} must be an object`); return }
          knownKeys(row, ['key', 'label', 'value', 'unit', 'enum'], rp)
          simpleKey(row.key, `${rp}.key`)
          text(row.label, 24, `${rp}.label`)
          const hasEnum = row.enum !== undefined
          const hasValue = row.value !== undefined
          if (hasEnum && hasValue) push(`${rp} must use either value+unit or enum, not both`)
          if (hasEnum) {
            if (!FISHARIUM_ENUMS.includes(row.enum)) push(`${rp}.enum must be one of ${FISHARIUM_ENUMS.join(', ')}`)
            if (row.unit !== undefined) push(`${rp}.unit is only allowed with value`)
          } else if (hasValue) {
            finiteNum(row.value, `${rp}.value`, -1e12, 1e12)
            unitText(row.unit, `${rp}.unit`)
          } else push(`${rp} must have either a finite value or a preset enum`)
        })
      }
    }
  }

  const v2statuses = ['live', 'partial', 'design_only', 'unavailable']
  const v2hints = ['metric_only', 'gauge_pct', 'bars', 'sparkline', 'counter', 'badge']
  let groups = []
  let parts = []
  if (!isPlainObject(raw.anatomy)) push('state.anatomy must be an object')
  else {
    knownKeys(raw.anatomy, ['mode', 'groups', 'parts'], 'state.anatomy')
    const mode = raw.anatomy.mode === undefined ? 'dynamic' : raw.anatomy.mode
    if (mode !== 'dynamic' && mode !== 'legacy_15') push('state.anatomy.mode must be dynamic or legacy_15')
    const groupList = raw.anatomy.groups === undefined ? [] : raw.anatomy.groups
    const partList = raw.anatomy.parts === undefined ? [] : raw.anatomy.parts
    const groupsOk = listLimit(groupList, 'groups', 'state.anatomy', 12)
    const partsOk = listLimit(partList, 'parts', 'state.anatomy', 48)
    if (groupsOk) {
      const seen = new Set()
      groupList.forEach((g, i) => {
        const gp = `state.anatomy.groups[${i}]`
        if (!isPlainObject(g)) { push(`${gp} must be an object`); return }
        knownKeys(g, ['id', 'label', 'short_code', 'order'], gp)
        if (typeof g.id !== 'string' || !/^[a-z][a-z0-9_-]{0,31}$/.test(g.id)) { push(`${gp}.id must match ^[a-z][a-z0-9_-]{0,31}$`); return }
        if (seen.has(g.id)) push(`${gp}.id duplicates ${g.id}`)
        seen.add(g.id)
        text(g.label, 24, `${gp}.label`)
        if (g.short_code !== undefined) text(g.short_code, 6, `${gp}.short_code`)
        if (g.order !== undefined && (typeof g.order !== 'number' || !Number.isFinite(g.order) || !Number.isInteger(g.order))) push(`${gp}.order must be a finite integer`)
        groups.push(Object.assign({}, g, { short_code: g.short_code === undefined ? g.id.slice(0, 3).toUpperCase() : g.short_code }))
      })
    }
    if (partsOk) {
      const seen = new Set()
      const kept = []
      partList.forEach((p, i) => {
        const pp = `state.anatomy.parts[${i}]`
        if (!isPlainObject(p)) { push(`${pp} must be an object`); return }
        knownKeys(p, ['id', 'group_id', 'label', 'short_code', 'status', 'viz_hint', 'metrics', 'source', 'updated_at'], pp)
        if (typeof p.id !== 'string' || !/^[a-z][a-z0-9_.-]{0,47}$/.test(p.id)) { push(`${pp}.id must match ^[a-z][a-z0-9_.-]{0,47}$`); return }
        if (seen.has(p.id)) push(`${pp}.id duplicates ${p.id}`)
        seen.add(p.id)
        if (typeof p.group_id !== 'string' || p.group_id.length === 0) push(`${pp}.group_id must be a non-empty string`)
        text(p.label, 32, `${pp}.label`)
        if (p.short_code !== undefined) text(p.short_code, 8, `${pp}.short_code`)
        if (p.status !== undefined && !v2statuses.includes(p.status)) push(`${pp}.status must be one of ${v2statuses.join(', ')}`)
        if (p.viz_hint !== undefined && !v2hints.includes(p.viz_hint)) push(`${pp}.viz_hint must be one of ${v2hints.join(', ')}`)
        text(p.source, 80, `${pp}.source`, true)
        timestamp(p.updated_at, `${pp}.updated_at`, true)
        if (p.metrics !== undefined) {
          if (!listLimit(p.metrics, 'metrics', pp, 12)) return
          p.metrics.forEach((m, mi) => {
            const mp = `${pp}.metrics[${mi}]`
            if (!isPlainObject(m)) { push(`${mp} must be an object`); return }
            knownKeys(m, ['key', 'label', 'value', 'unit', 'source', 'updated_at'], mp)
            simpleKey(m.key, `${mp}.key`)
            text(m.label, 40, `${mp}.label`)
            finiteNum(m.value, `${mp}.value`, -1e12, 1e12)
            unitText(m.unit, `${mp}.unit`)
            text(m.source, 80, `${mp}.source`, true)
            timestamp(m.updated_at, `${mp}.updated_at`, true)
          })
        }
        kept.push(p)
      })
      if (groups.length === 0 && kept.length > 0) {
        groups = [{ id: 'default', label: 'Default', short_code: 'DEF' }]
        parts = kept.map(p => Object.assign({}, p, { group_id: 'default' }))
      } else {
        const validGroups = new Set(groups.map(g => g.id))
        parts = kept.filter(p => {
          if (validGroups.has(p.group_id)) return true
          warn(`anatomy part ${p.id} has unknown group_id ${String(p.group_id)} and was ignored`)
          return false
        })
      }
    }
  }

  // Stable group order: explicit finite integer order wins; otherwise declaration order.
  if (groups.length) {
    groups = groups.map((g, i) => ({ g, i })).sort((a, b) => {
      const ao = typeof a.g.order === 'number' ? a.g.order : null
      const bo = typeof b.g.order === 'number' ? b.g.order : null
      if (ao !== null && bo !== null && ao !== bo) return ao - bo
      if (ao !== null && bo === null) return -1
      if (ao === null && bo !== null) return 1
      return a.i - b.i
    }).map(x => x.g)
  }

  let historyOut
  if (raw.history !== undefined) {
    if (!isPlainObject(raw.history)) push('state.history must be an object')
    else {
      knownKeys(raw.history, ['window_sec', 'series'], 'state.history')
      if (raw.history.window_sec !== undefined) {
        if (typeof raw.history.window_sec !== 'number' || !Number.isFinite(raw.history.window_sec) || !Number.isInteger(raw.history.window_sec) || raw.history.window_sec <= 0 || raw.history.window_sec > 604800) push('state.history.window_sec must be a positive integer <= 604800')
      }
      const partIds = new Set(parts.map(p => p.id))
      let keptSeries = []
      if (raw.history.series !== undefined && listLimit(raw.history.series, 'series', 'state.history', 48)) {
        raw.history.series.forEach((series, i) => {
          const sp = `state.history.series[${i}]`
          if (!isPlainObject(series)) { push(`${sp} must be an object`); return }
          knownKeys(series, ['target_id', 'metric_key', 'points'], sp)
          if (typeof series.metric_key !== 'string' || !/^[a-z][a-z0-9_.-]{0,31}$/.test(series.metric_key)) push(`${sp}.metric_key must match ^[a-z][a-z0-9_.-]{0,31}$`)
          if (!Array.isArray(series.points)) { push(`${sp}.points must be an array`); return }
          if (series.points.length > 288) push(`${sp}.points has more than 288 points`)
          let lastT = -Infinity
          series.points.forEach((point, pi) => {
            const pp = `${sp}.points[${pi}]`
            if (!Array.isArray(point) || point.length !== 2) { push(`${pp} must be [unix_sec, finite number]`); return }
            const t = point[0]
            const v = point[1]
            if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > 1e12) push(`${pp}[0] must be a finite unix timestamp in seconds`)
            else { if (t < lastT) push(`${pp}[0] goes backwards (timestamps must be non-decreasing)`); lastT = t }
            if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e12) push(`${pp}[1] must be a finite number within ±1e12`)
          })
          const targetOk = typeof series.target_id === 'string' && partIds.has(series.target_id)
          if (!targetOk) warn(`history series ${i} targets unknown part ${String(series.target_id)} and was ignored`)
          if (targetOk) keptSeries.push({ target_id: series.target_id, metric_key: series.metric_key, points: series.points })
        })
      }
      historyOut = Object.assign({}, raw.history, { series: keptSeries })
    }
  }

  if (errors.length) return { ok: false, errors, warnings, state: null }
  const state = Object.assign({}, raw, {
    anatomy: Object.assign({}, raw.anatomy, { mode: raw.anatomy.mode === undefined ? 'dynamic' : raw.anatomy.mode, groups, parts }),
  })
  if (historyOut !== undefined) state.history = historyOut
  return { ok: true, errors, warnings, state }
}
