// All times are injected epoch milliseconds. A burst belongs to its last tap.
export const NEWBORN_KEY = 'fisharium.newborn.v1'
export const NEWBORN_GAP = 500

export function createNewborn(now) {
  return {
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
  const s = { ...state }
  const due = s.lastTap + NEWBORN_GAP
  // Resolve at the deadline even when the tab was asleep for hours.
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
  recover(s, now)
  return s
}

export function stepNewborn(state, event, now) {
  const s = tickNewborn(state, now)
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
      return { ...createNewborn(now), energy: s.energy, energyAt: s.energyAt, response: 'forgot' }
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
    [metric('energy', s.energy)],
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
  const fresh = { active: false, state: createNewborn(now), volatile: false }
  try {
    const raw = storage().getItem(NEWBORN_KEY)
    if (!raw) return fresh
    const { active, state: s } = JSON.parse(raw)
    if (typeof active !== 'boolean' || typeof s.learned !== 'boolean' ||
        !['idle','signal'].includes(s.attention) ||
        !['observe','approach','hesitate','rest'].includes(s.action) ||
        !['start','ask','listening','miss','learned','learnedRest','hit','echo','rest','forgot'].includes(s.response) ||
        ![s.energy, s.energyAt, s.calm, s.calmAt, s.pending, s.count, s.interval, s.familiar, s.lastTap ?? 0]
          .every(n => Number.isSafeInteger(n) && n >= 0) ||
        s.energy > 80 || s.calm < 50 || s.calm > 55 ||
        s.energyAt > now + 86400000 || s.calmAt > now + 86400000 || s.lastTap > now + 86400000 ||
        (s.pending && s.lastTap === null) || (!s.learned && s.familiar) ||
        Object.keys(s).length !== Object.keys(fresh.state).length || !Object.hasOwn(s, 'lastTap')) return fresh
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
