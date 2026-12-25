// All times are injected epoch milliseconds. A burst belongs to its last tap.
export const NEWBORN_KEY = 'fisharium.newborn.v1'
export const NEWBORN_GAP = 500

// kernel/systems/s1_circadian.py, default + w1-calib. Keep the calibration
// test's minute grid across taps, timer jitter, reloads and offline intervals.
export const NB_MINUTE = 60000
const NB_TAU = 2 * Math.PI
const nbRise = Math.exp(-1 / 60 / 18.2)
const nbDecay = Math.exp(-1 / 60 / 4.2)

export function newbornThresholds(c) {
  // Both sine ranges are strictly inside the kernel's clamp bounds.
  const upper = 0.512 + 0.12 * Math.sin(c.theta - 3.926990817)
  const lower = 0.12 + 0.015 * Math.sin(c.theta - 0.261799388)
  return { upper, lower, gate: c.asleep ? 1 : 1 / (1 + Math.exp((upper - c.pressure) / 0.01)) }
}

export function newbornMidnight(at) {
  return { at, theta: 0, pressure: 0.55, debt: 0, asleep: true, minutes: 0 }
}

function advanceMinute(c) {
  c.at += NB_MINUTE
  c.theta = (c.theta + NB_TAU / 24 * (1 / 60)) % NB_TAU
  if (c.asleep) {
    c.pressure = 0.05 + (c.pressure - 0.05) * nbDecay
    c.debt = Math.max(0, c.debt - 0.10 / 60)
  } else {
    c.pressure = 0.95 - (0.95 - c.pressure) * nbRise
    c.debt = Math.min(1, c.debt + 0.04 / 60)
  }
  const { upper, lower } = newbornThresholds(c)
  if (++c.minutes >= 20 && (c.asleep ? c.pressure <= lower : c.pressure >= upper)) {
    c.asleep = !c.asleep
    c.minutes = 0
  }
}

const firstWake = newbornMidnight(0)
while (firstWake.asleep) advanceMinute(firstWake)

function advanceRhythm(s, now) {
  const c = s.rhythm
  while (now - c.at >= NB_MINUTE) {
    advanceMinute(c)
    if (c.minutes === 0) {
      // A half-heard burst or an unanswered question cannot cross sleep.
      s.pending = s.count = s.interval = 0
      s.lastTap = null
      s.attention = 'idle'
      s.action = c.asleep ? 'rest' : 'observe'
      s.response = c.asleep ? 'sleep' : s.learned ? 'remember' : 'awake'
    }
  }
}

export function createNewborn(now) {
  return {
    rhythm: { ...firstWake, at: now },
    energy: 80, energyAt: now, calm: 50, calmAt: now,
    pending: 0, count: 0, lastTap: null, interval: 0,
    attention: 'idle', action: 'observe', response: 'start',
    learned: false, familiar: 0,
  }
}

function recover(s, now) {
  const gain = Math.max(0, Math.floor((now - s.energyAt) / 10000))
  const fade = Math.max(0, Math.floor((now - s.calmAt) / 30000))
  s.energy = Math.min(80, s.energy + gain)
  s.energyAt += gain * 10000
  s.calm = Math.max(50, s.calm - fade)
  s.calmAt += fade * 30000
  if (s.lastTap !== null && now >= s.lastTap + 3000) s.attention = 'idle'
}

function approach(s, now, response) {
  if (s.energy < 5) {
    s.action = 'rest'
    s.response = response === 'learned' ? 'learnedRest' : 'rest'
    return
  }
  s.energy -= 5
  s.energyAt = now
  s.action = 'approach'
  s.response = response
}

export function tickNewborn(state, now) {
  const s = { ...state, rhythm: { ...state.rhythm } }
  const due = s.lastTap + NEWBORN_GAP
  // Resolve at the deadline even when the tab was asleep for hours.
  if (s.pending && now >= due) advanceRhythm(s, due)
  if (s.pending && now >= due) {
    recover(s, due)
    s.count = s.pending
    s.pending = 0
    if (s.count !== 2) {
      s.action = 'hesitate'
      s.response = 'miss'
    } else if (!s.learned) {
      s.action = 'observe'
      s.response = 'ask'
    } else {
      s.familiar++
      approach(s, due, s.familiar >= 3 ? 'echo' : 'hit')
    }
  }
  advanceRhythm(s, now)
  recover(s, now)
  return s
}

export function stepNewborn(state, event, now) {
  const s = tickNewborn(state, now)
  if (s.rhythm.asleep && ['tap', 'confirm'].includes(event.type)) return s
  switch (event.type) {
    case 'reset': return createNewborn(now)
    case 'tap':
      s.interval = s.pending ? Math.max(0, now - s.lastTap) : 0
      s.lastTap = now
      s.pending++
      s.attention = 'signal'
      s.action = 'observe'
      s.response = 'listening'
      break
    case 'confirm':
      if (s.response !== 'ask' || s.learned || s.pending) break
      s.learned = true
      s.calm += 5
      s.calmAt = now
      approach(s, now, 'learned')
      break
    case 'forget':
      return { ...createNewborn(now), energy: s.energy, energyAt: s.energyAt, rhythm: s.rhythm,
        action: s.rhythm.asleep ? 'rest' : 'observe', response: s.rhythm.asleep ? 'sleep' : 'forgot' }
  }
  return s
}

// The energy organ also covers 2.3. Keep one explicit primary reading per system.
export const NEWBORN_ORGANS = ['homeostasis_energy', 'perception_world', 'affect_modulators',
  'attention_workspace', 'memory_vault', 'drives_motivation', 'social_attachment']

export function projectNewborn(state, now, t = key => key.split('.').pop()) {
  const s = tickNewborn(state, now)
  const metric = (key, value, unit = '') => ({ key, label: t('nb.' + key), value, unit })
  const rows = [
    [metric('energy', s.energy), metric('pressure', Math.round(s.rhythm.pressure * 100), '%'),
      metric(s.rhythm.asleep ? 'sleeping' : 'waking', 1)],
    [metric('taps', s.pending || s.count), metric('interval', s.interval, 'ms')],
    [metric('calm', s.calm)],
    [metric(s.attention, 1)],
    [metric(s.learned ? 'memory01' : 'memory', Number(s.learned))],
    [metric(s.action === 'rest' ? 'resting' : s.action, 1)],
    [metric('familiar', s.familiar)],
  ]
  return {
    schema: 'fisharium.state.v1.2', capability: 'fisharium.state.v1.2',
    fish: { id: 'newborn', name: 'Newborn' },
    generated_at: new Date(now).toISOString(),
    source: { id: 'fisharium.newborn', kind: 'demo', label: t('nb.local') },
    capabilities: { organs: [...NEWBORN_ORGANS], systems: rows.map((_, i) => 'S' + (i + 1)) },
    organs: rows.map((metrics, i) => ({ id: NEWBORN_ORGANS[i], status: 'live', metrics })),
  }
}

// Storage is injected so denied access (including a throwing getter) is recoverable.
export function loadNewborn(storage, now) {
  const fresh = { fresh: true, active: false, state: createNewborn(now), volatile: false }
  try {
    const raw = storage().getItem(NEWBORN_KEY)
    if (!raw) return fresh
    const { active, state: s } = JSON.parse(raw)
    // v1 had no rhythm epoch. Start its clock on migration, keeping the old signal.
    const legacy = !Object.hasOwn(s, 'rhythm')
    if (legacy) s.rhythm = fresh.state.rhythm
    const c = s.rhythm
    if (!c || !Number.isSafeInteger(c.at) || c.at < 0 || c.at > now + 86400000 ||
        !Number.isSafeInteger(c.minutes) || c.minutes < 0 || typeof c.asleep !== 'boolean' ||
        !Number.isFinite(c.theta) || c.theta < 0 || c.theta >= NB_TAU ||
        ![c.pressure, c.debt].every(n => Number.isFinite(n) && n >= 0 && n <= 1) ||
        (c.asleep !== (s.response === 'sleep')) || (c.asleep && (s.pending || s.action !== 'rest'))) return fresh
    if (typeof active !== 'boolean' || typeof s.learned !== 'boolean' ||
        !['idle','signal'].includes(s.attention) ||
        !['observe','approach','hesitate','rest'].includes(s.action) ||
        !['start','ask','listening','miss','learned','learnedRest','hit','echo','rest','forgot','sleep','remember','awake'].includes(s.response) ||
        ![s.energy, s.energyAt, s.calm, s.calmAt, s.pending, s.count, s.interval, s.familiar, s.lastTap ?? 0]
          .every(n => Number.isSafeInteger(n) && n >= 0) ||
        s.energy > 80 || s.calm < 50 || s.calm > 55 ||
        s.energyAt > now + 86400000 || s.calmAt > now + 86400000 || s.lastTap > now + 86400000 ||
        (s.pending && s.lastTap === null) || (!s.learned && s.familiar) ||
        Object.keys(s).length !== Object.keys(fresh.state).length ||
        Object.keys(fresh.state).some(key => !Object.hasOwn(s, key))) return fresh
    return { active, state: tickNewborn(s, now), volatile: false }
  } catch {
    return { ...fresh, volatile: true }
  }
}

export function saveNewborn(storage, active, state) {
  try {
    storage().setItem(NEWBORN_KEY, JSON.stringify({ active, state }))
    return true
  } catch { return false }
}
