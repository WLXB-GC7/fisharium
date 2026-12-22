// Scope the original site's stylesheet to the plugin wrapper (.fh-v20).
// The source CSS is the project's own MIT visual layer (view/panel.css, view/panel-life.css).
// Rules: body.v20 -> .fh-v20; :root -> .fh-v20; bare element selectors get the .fh-v20 ancestor;
// @media/@supports contents are transformed recursively; @keyframes bodies stay untouched.

function stripComments(css) {
  let out = ''
  let i = 0
  while (i < css.length) {
    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2)
      if (end < 0) break
      i = end + 2
      continue
    }
    out += css[i]
    i += 1
  }
  return out
}

function splitSelectors(text) {
  const parts = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) { if (ch === '\\') i += 1; else if (ch === quote) quote = ''; continue }
    if (ch === '"' || ch === "'") { quote = ch; continue }
    if (ch === '(' || ch === '[') depth += 1
    else if (ch === ')' || ch === ']') depth -= 1
    else if (ch === ',' && depth === 0) { parts.push(text.slice(start, i)); start = i + 1 }
  }
  parts.push(text.slice(start))
  return parts
}

function scopeSelector(selector) {
  let s = selector.trim()
  if (!s) return s
  s = s.replace(/body\.v20/g, '.fh-v20')
  s = s.replace(/(^|[\s>+~])html(?=$|[\s.#:[>+~,])/g, '$1.fh-v20')
  s = s.replace(/(^|[\s>+~])body(?=$|[\s.#:[>+~,])/g, '$1.fh-v20')
  s = s.replace(/:root\b/g, '.fh-v20')
  if (s.startsWith('.fh-v20')) return s
  // any selector that already mentions .fh-v20 somewhere (e.g. ":is(.fh-v20) .x") is kept as-is
  if (s.includes('.fh-v20')) return s
  return '.fh-v20 ' + s
}

function scopeSelectors(prelude) {
  return splitSelectors(prelude).map(scopeSelector).join(',')
}

function findBlock(css, open) {
  // open points at '{'; returns index of matching '}'
  let depth = 0
  let quote = ''
  for (let i = open; i < css.length; i += 1) {
    const ch = css[i]
    if (quote) { if (ch === '\\') i += 1; else if (ch === quote) quote = ''; continue }
    if (ch === '"' || ch === "'") { quote = ch; continue }
    if (ch === '{') depth += 1
    else if (ch === '}') { depth -= 1; if (depth === 0) return i }
  }
  throw new Error('unbalanced CSS block')
}

function readPrelude(css, start) {
  let i = start
  let quote = ''
  let depth = 0
  while (i < css.length) {
    const ch = css[i]
    if (quote) { if (ch === '\\') i += 1; else if (ch === quote) quote = ''; i += 1; continue }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue }
    if (ch === '(' || ch === '[') depth += 1
    else if (ch === ')' || ch === ']') depth -= 1
    else if ((ch === '{' || ch === ';') && depth === 0) return { prelude: css.slice(start, i), delim: ch, at: i }
    i += 1
  }
  return { prelude: css.slice(start), delim: '', at: css.length }
}

function transformCss(css) {
  let out = ''
  let i = 0
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i += 1
    if (i >= css.length) break
    const { prelude, delim, at } = readPrelude(css, i)
    if (!delim) { out += prelude; break }
    if (delim === ';') { out += prelude + ';'; i = at + 1; continue }
    const close = findBlock(css, at)
    const body = css.slice(at + 1, close)
    const p = prelude.trim()
    if (/^@(media|supports|layer|container|scope)\b/i.test(p)) {
      out += p + '{' + transformCss(body) + '}\n'
    } else if (/^@/i.test(p)) {
      out += p + '{' + body + '}\n'
    } else {
      out += scopeSelectors(p) + '{' + body + '}\n'
    }
    i = close + 1
  }
  return out
}

export function scopeOriginCss(panelCss, panelLifeCss, roomDataUrl) {
  let combined = stripComments(panelCss) + '\n' + stripComments(panelLifeCss)
  // room photo used by the original detail backgrounds -> our inlined, credited room data URL
  combined = combined.replace(/url\((["']?)assets\/backgrounds\/room_A_graded\.jpg\1\)/g, () => `url("${roomDataUrl}")`)
  const scoped = transformCss(combined)
  const overrides = `
/* ── Fisharium v0.2 wrapper overrides (inside .fh-v20 only) ───────────── */
.fh-v20 { position: relative; width: 100%; height: 100%; min-height: 0; overflow: hidden; --s: 1; }
.fh-v20 .stage { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
.fh-v20 .dt-layer { position: absolute !important; inset: 0 !important; }
.fh-v20 .pet-wrap { height: 100%; width: auto; aspect-ratio: 16 / 9; transform: translate(-50%, -50%); }
.fh-v20 .pet-wrap .pet-vid, .fh-v20 .pet-wrap .pet-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.fh-v20 .pet-wrap .pet-vid { opacity: 0; transition: opacity .32s ease; }
.fh-v20 .pet-wrap .pet-vid.is-on { opacity: 1; }
.fh-v20 .dt-layer .dt-holo .fh-dt-pet { position: absolute; left: 50%; top: 56%; height: 55%; aspect-ratio: 16 / 9; transform: translate(-50%, -50%); z-index: 1; pointer-events: none; }
.fh-v20 .dt-layer .dt-holo .fh-dt-pet .pet-vid { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; opacity: 0; transition: opacity .32s ease; }
.fh-v20 .dt-layer .dt-holo .fh-dt-pet .pet-vid.is-on { opacity: 1; }
.fh-v20 .fh-no-pointer { pointer-events: none; }
.fh-v20 .fh-ov-empty { display: block; padding-top: 12px; font-size: 9px; letter-spacing: .04em; color: #5c7d96; }
.fh-v20 .fh-demo-flag { display: inline-block; margin-left: 5px; padding: 1px 4px; border: 1px solid rgba(255, 189, 107, .4); border-radius: 2px; font: 600 7px/1.4 Bahnschrift, Consolas, monospace; letter-spacing: .06em; color: #ffd08a; vertical-align: 1px; }
.fh-v20 .fh-call-note-empty { color: #6d8ca4 !important; }
.fh-v20 .fh-ov-sum-empty { color: #6d8ca4 !important; }
.fh-v20 .wheel-dock .dock-item.fh-dock-btn { cursor: pointer; }
.fh-v20[data-bg="theme"] .stage.life-stage { background: var(--dsw-alias-bg-base, #050b15) !important; }
.fh-v20.fh-light-bg[data-bg="theme"] .stage.life-stage { background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 22%, #06101c 78%) !important; }
.fh-v20[data-bg="theme"] .stage.life-stage::before { opacity: .22 !important; }
.fh-v20[data-bg="local"] .stage.life-stage { background: linear-gradient(180deg, rgba(2,7,14,var(--fh-veil-alpha,.3)), rgba(2,7,14,calc(var(--fh-veil-alpha,.3) + .35))), var(--fh-bg-image) center/cover no-repeat !important; }
.fh-v20::after { content: ""; position: absolute; inset: 0; z-index: 4; pointer-events: none; background: rgba(0, 0, 0, var(--fh-veil-alpha, .2)); }
.fh-v20 .fh-pet-badge { display: none; }
.fh-v20 .ov-card .fh-hidden { display: none; }
.fh-v20:not(.fh-motion-on) *, .fh-v20:not(.fh-motion-on) *::before, .fh-v20:not(.fh-motion-on) *::after {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  .fh-v20 *, .fh-v20 *::before, .fh-v20 *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }
}
`
  return scoped + '\n' + overrides
}
