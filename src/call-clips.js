// Room playback policy. Legacy demo order and pulse behavior are separate metadata.
function clip(media, shot, label, tags = {}) {
  return { id: media, media, shot, label, loop: !!tags.state, ...tags }
}
export const CALL_CLIPS = [
  clip('idle', 'wide', '待机', {state:'idle', demo:true}),
  clip('seek', 'wide', '寻找', {action:'seek', demo:true}),
  clip('wave', 'wide', '挥手', {action:'wave', demo:true, pulse:true}),
  clip('sleep', 'wide', '睡觉', {action:'sleep', demo:true}),
  clip('happy', 'wide', '开心', {action:'happy', demo:true, pulse:true}),
  clip('eat', 'wide', '吃东西', {action:'eat', demo:true, pulse:true}),
  clip('explore', 'wide', '探索', {action:'explore', demo:true}),
  clip('uneasy', 'wide', '不安', {action:'uneasy', demo:true}),
  clip('idleBreath', 'wide', '呼吸待机', {state:'idle'}),
  clip('listen', 'wide', '倾听', {state:'listen'}),
  clip('approach_01', 'transition', '靠近'),
  clip('withdraw_01', 'transition', '退远'),
  clip('bust_idle_01', 'call', '近景待机', {state:'idle'}),
  clip('bust_listen_01', 'call', '近景倾听', {state:'listen'}),
  clip('bust_speak_01', 'call', '近景说话', {state:'speak'}),
  clip('bust_teary_01', 'call', '近景含泪', {action:'teary'}),
]
const callStates = new Map(CALL_CLIPS.filter(c => c.shot === 'call' && c.state).map(c => [c.state,c.media]))
const callActions = new Map(CALL_CLIPS.filter(c => c.action).map(c => [c.action,c.media]))
const wideActions = new Set(CALL_CLIPS.filter(c => c.shot === 'wide' && c.action).map(c => c.action))
// There is no wide lip-sync clip. Use the active idle loop only during audible playback.
const wideStates = { idle: 'idleBreath', listen: 'listen', speak: 'idle' }
const cues = {
  wave: /^(你好呀?|嗨|早安|哈喽)[啊呀哦啦！!，,。～~\s]*$/,
  happy: /开心|高兴|喜欢|太棒|真棒|好棒/,
  eat: /吃饭|吃点|吃东西|好吃|饿了|零食|开饭/,
  sleep: /睡觉|睡了|困了|好困|晚安/,
  uneasy: /害怕|担心|紧张/,
  teary: /难过|伤心|哭了|想哭/,
  explore: /好奇|看看/,
  seek: /找找|寻找|在哪儿|找你/,
}
export function inferCallAction(text) {
  if (!text || text.length > 48 || /不|没|别|无|莫|假如|如果|是否|[？?]|[“”「」"]/.test(text)) return null
  const hits = Object.keys(cues).filter(key => cues[key].test(text))
  return hits.length === 1 ? hits[0] : null
}

// One instance per session. A caption can prepare a hint, never release it.
// Only the natural end of the last audible queue item releases a ticket.
export function createCallHints() {
  const finals = new Set(), used = new Set()
  let explicit, text, failed, heard, queueTurn
  function reset() {
    queueTurn = null
    explicit = null
    text = ''
    failed = heard = false
  }
  reset()
  return {
    reset,
    action(id) { if (!explicit && callActions.has(id)) explicit = id },
    caption(data) {
      if (data.role !== 'peer' || data.final === false || typeof data.text !== 'string') return
      const line = data.text.trim().slice(0,49)
      const key = data.id != null ? 'id:' + data.id : data.ts != null ? JSON.stringify([data.ts,line]) : null
      if (!line || (key && finals.has(key))) return
      if (key) {
        finals.add(key)
        if (finals.size > 24) finals.delete(finals.values().next().value)
      }
      text = (text ? text + '，' + line : line).slice(0,49)
    },
    audible() { heard = true },
    finish(turn, error, last, muted) {
      // Overlapping numbered replies cannot safely share an unnumbered hint.
      if (turn != null && queueTurn == null) queueTurn = turn
      failed ||= !!error || (turn != null && turn !== queueTurn)
      if (!last) return null
      const id = explicit || inferCallAction(text)
      turn = queueTurn
      const allow = heard && !failed && !muted && id && (turn == null || !used.has(turn))
      if (turn != null) used.add(turn)
      reset()
      return allow ? { id, turn, ts: Date.now() } : null
    },
  }
}

function nearState(live) {
  return live?.audible ? 'speak' : live?.phase === 'listening' || live?.talking ? 'listen' : 'idle'
}
export function nearMedia(live, action) {
  const state = nearState(live)
  return state === 'idle' && !live?.queued && callActions.has(action) ? callActions.get(action) : callStates.get(state)
}

export function wideMedia(live, action) {
  const state = nearState(live)
  return state === 'idle' && !live?.queued && wideActions.has(action) ? callActions.get(action) : wideStates[state]
}

// Drop missed cues instead of replaying them later. Object identity distinguishes
// anonymous turns even when the provider omits turnId or reuses a timestamp.
export function directCall(prev, live, enabled, now, ended, wide = false) {
  const ticket = live?.action
  const blocked = !enabled || live?.queued || nearState(live) !== 'idle' || live?.phase === 'thinking'
  if (!live?.connected) return prev.ticket || prev.until ? {} : prev
  if (prev.id && (blocked || ended === callActions.get(prev.id) || !ticket)) {
    return { ticket, until: now + 1600, last: prev.id }
  }
  if (!ticket || ticket === prev.ticket) return prev
  if ((wide && !wideActions.has(ticket.id)) || blocked || prev.id || now < prev.until || !callActions.has(ticket.id) ||
      (ticket.id === prev.last && now < prev.until + 1600)) return { ...prev, ticket }
  return { ticket, id: ticket.id }
}
