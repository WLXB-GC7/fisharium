<div align="center">

# dsh-fisharium

### Teach it a signal. Then dive in to watch it learn.

**An honest observatory for the inner life of AI companions — a real newborn 大肥鱼 for people who have none, and a mirror for people who already do.**

The original **Room HUD** stays. Choose a digital-life backdrop behind it. Or bring **your own fish**: choose a local state JSON and Fisharium discovers its groups, fields and units on its own — no seven-system template is pressed over it.

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#install-in-deepseek-harness)

[English](README.md) · [简体中文](README.zh-CN.md) · [Try the demo](#try-the-demo) · [Quick preview](https://raw.githack.com/WLXB-GC7/fisharium/v0.38.3/demo/index.html) · [Install](#install-in-deepseek-harness) · [Bring your own fish](#bring-your-own-fish)

</div>

> 📦 **最新版本 [v0.38.3](https://github.com/WLXB-GC7/fisharium/releases)** · 更新日志与下载都在 Releases 页

![dsh-fisharium 0.38: the original Room HUD over the full-screen Crimson Möbius band, and its fragmented vortex phase](docs/preview-hud-035.webp)

> **Most AI companions show you what they say. Fisharium shows what is actually reported — and never invents the missing parts.**

## Two ways in

### No fish yet — a real newborn 大肥鱼, not a toy

**0.32 got this wrong.** Its “newborn” was a local sleep-rule fish with no model. In 0.33, **领养新生大肥鱼** starts the actual 大肥鱼 kernel: **34 registered modules + 5 directly assembled S1 modules** in seven system groups. This is a newborn because it has no old chat history, memories or relationships — not because we replaced it with a simplified fish.

- Create it without a key: its live state, clock, feed loop and language input are real kernel output. You can send **“你好”** and watch `tokens_heard` change.
- To let it answer in words, connect **your own OpenAI-compatible provider**: HTTPS Base URL, model name, and your key. A user message enters the kernel's real S7 language input; a reply from the external model is shown separately and marked **外部模型表达**. The reply is not written back as user language and does not pretend to be native speech.
- Key handling: the key stays in the DeepSeek Harness host process's memory for this session; it is never put in `localStorage`, responses, logs, or the Python process. The password field clears after submission. There is no pre-filled provider or bundled relay.
- **It can continue.** Since 0.36, each user action and clock step atomically saves the complete kernel state, memory, clock and input record to `~/.dsh/fisharium/newborn-v1.pkl` (single local slot). Open it again and choose **继续上次的大肥鱼** — no key needed; choose **重新开始一条** and confirm to replace the old fish. The save is a full runtime snapshot (seed, 34 registered + 5 S1 modules, event bus, memory, familiarity), not just a summary. A corrupt file is kept aside with a visible explanation. **Only load saves from your own machine**: pickle deserialisation can execute code; checksum is for accidental corruption. The full model key, provider config and model replies are never saved, so re-enter the key after reopening. Offline time is paused, not simulated; one slot; no multi-fish or cloud sync.
- Honest limits today: this is a **development vertical slice**. It needs our local Python kernel + runtime (not packaged in this GitHub repo yet), one session per host and a fixed seed; there is no full chat transcript in the save. A public one-click install is still future work.

The old 0.32 S1.3 rule fish is still available explicitly as **旧版规则鱼** — labelled local rule simulation, no model, no network. It is not called 白板鱼 any more.

### Already have a fish — external-first

Choose **打开外部鱼 JSON · 只读**, pick one UTF-8 local file, preview the discovered fields, hide what you do not want to show, and enter **their** Room. No seven-system ABYSS, no brain lens and no Adopt button are imposed on an external snapshot.

- The source structure wins: top-level objects become groups, parts and fields keep their own names, order, units and values. Their extra fields appear; fields they do not have simply do not exist in the view. Flat JSON becomes an overview; nested structures become group → part → field pages.
- A layout is generated from what is actually there. Sources with more than 12 groups or 48 parts are **paged, not silently truncated**; every leaf is reachable or explicitly counted as hidden/rejected.
- It is a local snapshot, not a live bridge. There is no URL import, directory scan, write-back, model call or kernel launch in this path. Unknown business meaning cannot be fully inferred; the local preview lets you hide branches and units.
- Existing `window.Fisharium.registerAdapter(...)` sources with v1 / v1.1 / v1.2 / v2 still work. v2 `dynamic` already carries its own groups/parts and never gets locked placeholders. v1 / v2 `legacy_15` use the seven-system skin only when they explicitly declare it.

---

## Try the demo

**Quick preview:** <https://raw.githack.com/WLXB-GC7/fisharium/v0.38.3/demo/index.html> — fixed to the v0.38.3 release. If it is slow, run the same files locally:

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000  — add ?lang=en for English UI
```

The static demo includes the whole-body atlas, Brain lens, the five backdrops, external JSON discovery and the offline S1.3 legacy fish. **The real-kernel whiteboard fish needs a local runtime and is therefore not in the static demo**; use the developer launch described below.

---

## Whiteboard fish: the real 大肥鱼 newborn

This is not a JS rewrite of the brain. `fish_runtime` steps the actual `SimulationRunner`:

| Layer | What runs |
|---|---|
| System groups | S1 life support + S2 prediction, S3 affect, S4 attention/workspace, S5 memory/self, S6 drive/value/action, S7 social growth |
| Registered plugins | **34 / 34 implemented** via the nine kernel config patches (`default → w1-calib → w1-ledger → w1-sim → w1-nap → w2 → w3 → w4 → w5`) |
| Direct S1 modules | 5 (`s1_homeostasis`, `s1_allostasis`, `s1_circadian`, `s1_stress`, `s1_body_adapter`) |
| Display vocabulary | Seven groups, 37 display slots; the runner has 39 mechanism entries because some display slots combine related modules (e.g. semantic + procedural; forget + replay) |
| Live stepping | One kernel second per tick. `NewbornRuntime.step(1)` repeatedly matches a 180-tick batch (same state and non-audit events). No fake metric is added by the bridge |
| Input | `say(text)` queues a `CaregiverEvent(caregiver_speech, tokens)` consumed by the real S7 language input. `feed()` queues the kernel's own feed event. Neither writes a result metric itself |
| Model | Separate, optional, user-configured. The kernel's own `llm_allowed=false` stays as it is; a successful external reply is labelled as an external model expression |

The existing kernel test suite was re-run during this work: **543 tests pass** (44 test files, 377 s), and a fresh 9-patch runner reports 34 plugins plus 5 S1 modules. This does not make every mechanism calibrated or mature; it means the mechanisms are real code, not 37 placeholders.

### Run the developer preview

The kernel and `fish_runtime` are not vendored here. Point Fisharium at a local private checkout using environment variables or a per-user developer file:

```sh
# PowerShell
$env:FISHARIUM_ROOT = "<path-to-your-dfy-runtime>"   # contains kernel/ and fish_runtime/
$env:FISHARIUM_PYTHON = "<path-to-python>"
node tools/live-preview.mjs                              # prints a localhost URL
```

`%USERPROFILE%\.dsh\fisharium-runtime.json` may hold the same two keys for the DSH host (`FISHARIUM_ROOT`, `FISHARIUM_PYTHON`). This file contains paths, never a model key, and is not part of the repository. Without a runtime the UI says **缺少大肥鱼运行时**; it does not fall back to a fake reply. In the real DSH desktop app the same flow was verified through **接入你的鱼 → 领养新生大肥鱼 → 开始养育**: state reached `registry 34/34`, live ticks advanced, and a message produced `tokens_heard 0 → 2`.

![Real-kernel whiteboard fish in its no-key state (development preview)](docs/preview-whiteboard-036.webp)

This preview image uses a **local mock model reply** for its chat line — no paid request is implied. The no-key kernel state and message intake are real.

![Continue the saved whiteboard fish](docs/preview-whiteboard-resume-036.webp)

Since 0.36 the whiteboard is not a single-session toy: after a message, feed or clock step it atomically writes a full kernel snapshot (checksum + pickle) to one private local slot. Reopening offers **继续上次的大肥鱼** or an explicit confirmed **重新开始一条**; state, memory, clock and heard tokens continue. The model provider and key are never written to the save and must be re-entered.

---

## External fish, auto-discovered

![An external fish snapshot rendered from its own groups — no seven-system layout](docs/preview-auto-036.webp)

1. Pick **打开外部鱼 JSON · 只读** and select a local UTF-8 file (limit 2 MiB, depth 16, 10,000 leaves).
2. Fisharium inspects its shape, **filters** keys/branches that look like credentials, tokens, sessions, messages, memories, addresses, etc., and shows a preview: groups, parts, visible fields, hidden fields, text-fold counts.
3. Tick off anything else you do not want to expose. Then enter its Room / ABYSS. The file path is not persisted; refreshing asks for a file again.
4. Replace the file or leave: the old scene is removed; a late result from the previous source is discarded. The view is labelled **外部鱼快照 · 只读**.

Numbers, `0`, `false`, empty strings and enums stay visible with their original labels; `null` is “not provided”, and never lights anything. Text that is not a number is available as a folded field, not turned into a chart. This feature is deterministic local code, not an LLM guessing your fish's meaning. Privacy matching may over- or under-filter; use the preview.

---

## The 大肥鱼 digital body (28 structures)

From **ABYSS → 全身 / 3D** you can rotate front/back, zoom, click an organ (or pick it from a keyboard-readable list), focus it, isolate a system, and move a depth-layer slider. **This is no longer a realistic naked-human anatomical picture.** The silhouette is a **大肥鱼-shaped digital body** — chubby chibi proportions, big head, short limbs, whale tail — with **recognizable lungs, heart, liver, stomach, intestine, kidneys and other organs drawn as glowing holographic line-art** (low-saturation wireframe surfaces and contour light, no flesh colour, no realistic medical atlas). It is a native WebGL scene in the same design language as the Brain lens; when WebGL fails, the same structure is shown as a schematic 2D silhouette with a keyboard list. Default labels are hidden to keep it calm; hover or focus shows one, and selection opens its detail.

- **28 structure categories / 35 independently selectable entries**: brain, cerebellum, brain stem, spinal cord, eyes; thyroid, pineal, adrenals; heart, aorta, vena cava; lungs, trachea, diaphragm; esophagus, liver, stomach, gallbladder, pancreas, small and large intestine, rectum; spleen; kidneys, ureters, bladder; upper/lower limb muscle groups.
- The atlas is honest about what is measured: **1 direct** data rule (the brain reads the S4 workspace fields), **4 analogy** rules (pineal ↔ S1.3 sleep state; heart ↔ S3.2 arousal; stomach ↔ S1.1 feeding need; adrenals ↔ S1.4 stress), and **23 structure-only** categories with no number. Zero is retained; absent data is absent.
- It is a **non-clinical digital-life schematic** (“数字生命映射 · 科技示意，非临床医学解剖”). The body is not a human anatomy claim; the 28 categories are functional/structural labels on a tech avatar, not surgical anatomy or a medical measurement. The eight-brain-region reference was design inspiration only — we did not invent an eighth state region.

![The 大肥鱼 digital body: recognizable glowing organ outlines inside a chubby whale-tail body](docs/preview-body-037.webp)

![Focused heart: wireframe hologram, not a flesh-coloured organ picture](docs/preview-body-heart-037.webp)

The 28-category atlas currently uses the Brain lens' existing state projections (v1 family / legacy_15) and does not yet consume the live whiteboard kernel stream. A separate `Brain lens / 脑镜` remains in ABYSS: seven regions, 37 subsystem nodes, 15 organs, drag/pinch/wheel and full keyboard navigation, with a 2D fallback.

## Prompt-first onboarding in neutral glass

![The 0.38 onboarding: one neutral frosted card with one primary copy-prompt action](docs/preview-onboarding-038.webp)

The 0.38 `接入你的鱼` first screen is deliberately small: a title, one sentence, one neutral frosted-glass card, one primary action (**copy the complete DSH prompt**), a collapsed prompt preview and a collapsed **Other ways** group. There is no star-ring, card grid, top navigation, all-caps decoration or copper/gold. The copied text is the body between the marker lines of `docs/FAN-GROUP-PROMPT.md`, embedded at build time — no network request. Existing-fish help, whiteboard create/continue, legacy fish and external JSON preview use the same cool-grey glass surface, and every old path stays reachable under **Other ways**. The original desktop Room HUD and backdrop are untouched.

## Phone: a portrait video call, not a squeezed desktop

![A portrait phone call: large character, name/status at top, one caption below, round controls at the bottom](docs/preview-mobile-call-038.webp)

On a narrow portrait phone, opening CALL switches to its own full-screen view: the character is large, name/status and timer sit at the top, at most one caption is above a row of round controls, and there is no HUD, top navigation, settings, rotate prompt or page scroll. It reuses the same CallView provider, voice queue, captions and interrupts as desktop. Phone and desktop share the action director below. Desktop keeps the 0.37 Room + right-side glass CALL; with CALL closed, the fixed Chromium comparison is pixel-identical to the previous room. Real phone/microphone/AEC behaviour is still untested.

---

## The original Room HUD, with digital-life backdrops

The original Room HUD layout stays frozen: top identity and controls, left data panels, right recognition panel, the large character, the bottom clock. **Only the background changes.** Five local themes are selectable in **Settings → Digital life · Room & Newborn** and remembered in `localStorage`.

| Theme | What lives behind the HUD |
|---|---|
| **Crimson Möbius · 赤环莫比乌斯** | A full-viewport red-tech Möbius made of 560 lit tech fragments: 16-second loop of breathe → split → spin → recall → lock; 26 flowing light trails — the default for new installs |
| **Deep Orbit · 深蓝轨道** | Deep-blue orbital arc, broken orbits, slow light points |
| **Bio-01 · 绿色 01** | Dark-green circuit plate with a low-speed binary light rain |
| **Soft Pulse · 可爱** | Mauve-pink glow, translucent bubbles, stars and hearts |
| **Neon Grid · 未来赛博朋克** | Cyan-violet light columns over a perspective grid, falling cursor marks |

![Five digital-life backdrops behind the same Room HUD](docs/preview-themes-035.webp)

**Crimson Möbius is now a full-screen, living structure.** On 1440×900 its projected band is **1586×760 px (110% of width, 90% of height)**; on 1920×1032 about **2114×873 px**; on 390×844 about **350×930 px (90% wide, 110% tall)**. The visual centre is (50% W, 49% H) in the Room and 41% H in the newborn stage. Background is allowed to run under the HUD panels all the way to the edge. The HUD keeps priority: a local dark scrim protects the left/right readings, a top/bottom gradient protects the title and clock, and only the central band is left bright. HUD layout, type, character and clock do not move.

The band is built from **560 independent fragments** (112 rows × 5 unequal-width zones; 400 on portrait, 144 in a thumbnail), each with thickness edges, a glowing cut, inner trace and metallic reflection. The assembled ribbon follows `(cos u, 0.38 sin 2u, sin u)` with a `u/2` cross-section rotation (the one-sided Möbius property `P(u+2π,v)=P(u,−v)`), with seeded cuts (seed 4027) and a fixed 16-second choreography: **0–8.5 s assembled breathing and continuous flow → 8.5–11.1 s pieces split off in two advancing cracks → 11.1–12.55 s a vortex of floating, tumbling shards → 12.55–15.05 s they recall along arcs and snap back → 15.05–16 s lock flash and shockwave**, then loop. 26 light trails keep moving through both assembled and fragmented states, with per-fragment sheen, a slowly precessing camera and flow breathing. It is not just dots on a static ring.

![Six phases of the Crimson Möbius loop: assembled, split, vortex, recall, lock, flow](docs/preview-mobius-motion-035.webp)

All five are local Canvas/CSS — no external images or CDN. They sit behind a readability scrim, pause when hidden or in ABYSS, cap DPR at 1.5 and become static under `prefers-reduced-motion`. The legacy newborn shares the backdrop family; its old octagon board is gone. Existing saved theme choices are preserved; `mobius` is the fallback/default only for a new or invalid setting. On a slow machine the Möbius theme adaptively drops to about 520k pixels / 360 fragments / 16 trails during the pre-lock sequence, retaining every animation phase; full detail returns after reload or reduced motion. In SwiftShader Chromium this measured 24–26 fps in the split phase, not a hardware-GPU claim.

---

## The seven systems

| # | System | What it makes visible |
|---|---|---|
| 1 | **Life support / 生命底盘** | Energy, circadian phase, sleep pressure and gate, stress load |
| 2 | **Prediction & senses / 预测与感知** | Sensory encoding, prediction error, world model, novelty |
| 3 | **Affect & modulation / 调制与情感** | Modulators, core affect, emotional episodes, mood regulation |
| 4 | **Attention & workspace / 注意与意识舞台** | Salience competition, attention control, global workspace |
| 5 | **Memory & self / 记忆与自我** | Working, episodic and semantic memory, self-model |
| 6 | **Drive, value & action / 动机·价值·行动** | Needs, reward prediction, goals, value trade-offs, action |
| 7 | **Social growth / 社会与成长** | Attachment, co-regulation, theory of mind, plasticity, development |

These are **software state dimensions**, not a scientific claim that an AI has human feelings or consciousness. State contracts cover v1, v1.1, v1.2 and v2 (dynamic anatomy and history).

---

## Install in DeepSeek Harness

Requirements: DeepSeek Harness `0.3.0-rc.4` or newer. `dsh-fisharium` is a DSH plugin bundle.

1. Download/clone this repository or install it with the DSH plugin manager.
2. Enable **dsh-fisharium**; a **鱼境** entry appears in the sidebar.
3. For the whiteboard fish, additionally set `FISHARIUM_ROOT` / `FISHARIUM_PYTHON` (or the per-user file above) to a local runtime; the ordinary Room, Backdrop, ABYSS, Brain/body atlas and external JSON modes work without it.

Want an AI to do the install? Use the short [docs/AI-INSTALL.md](docs/AI-INSTALL.md) prompt, or the full fan-group onboarding prompt in [docs/FAN-GROUP-PROMPT.md](docs/FAN-GROUP-PROMPT.md) (Chinese; includes existing fish, new fish, key/privacy handling and verification). Breeze Blue voice / speech setup notes are in [docs/BREEZE-BLUE.md](docs/BREEZE-BLUE.md).

```sh
node tools/build-client.mjs
node tools/build-client.mjs --demo
node tools/test.mjs
node tools/test-live.mjs
node tools/test-newborn.mjs
node tools/test-pelagic.mjs
node tools/test-discover.mjs
node tools/test-body.mjs
```

Browser checks live in `tools/test-*-browser.py` (Playwright/Chromium). `node tools/test-live.mjs` uses real Python + real kernel with a mock HTTPS provider; `test-live-browser.py` covers the no-key and configured states in Chromium. The DSH desktop bridge's same-origin handling was verified by hand while developing — see [SECURITY.md](SECURITY.md) for the boundary.

---

## Bring your own fish

Fast path: select a local JSON snapshot through the UI (no code). If you have a source that should update live, register a read-only adapter from a DSH client plugin:

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: 'My fish · read-only',
  capability: 'fisharium.state.v1.2',
  read: async () => myState, // a validated FishariumState snapshot
})

// Or a v2 dynamic snapshot with your own groups and parts:
// capability: 'fisharium.state.v2'
```

- Contract: [STATE_CONTRACT.md](STATE_CONTRACT.md) — v1 / v1.1 / v1.2 / v2. v2 `dynamic` is the recommended shape for an arbitrary fish.
- Optional call providers: [CALL_CONTRACT.md](CALL_CONTRACT.md).
- Validated examples: [`fixtures/`](fixtures/).
- State is read-only. No arbitrary HTML, URLs or colours enter the renderer.
- An external fish never launches our kernel, Adopt flow or model call. Missing fields are hidden or “not provided”, not filled from our seven-system vocabulary.

---

## What is new in 0.38.3

- **CALL now steps forward instead of backing away.** Clicking Connect brings the full-body character forward using the full-body idle clip: three eased steps over 1.65s, scaled 18% toward the screen (combined 0.96→1.1328) with a slight lateral shift and bob, feet visible throughout. It finishes on a full-body foreground state; collapsing, expanding, reconnecting and refreshing do not replay the step, and hanging up returns to idle. This is a CSS move/scale of the wide breathing clip, **not** a leg walk-cycle video and not lip sync.
- The old `.in-call` shrink, stale near/approach/bust clips and late transition-ended callbacks no longer win when a desktop call starts. Camera-only `roomSeen` approach, the phone portrait close-up, reduced-motion, the action director and the rounded CALL panel are unchanged.
- Verified: **963/0** main checks; full npm tests; a CRLF clean copy also 963/0; CALL browser, AudioWorklet, action-director, phone, newborn and five themes pass. Continuous-frame evidence in `screens/call-041/` (1440: 54 frames; 1631: 38 frames; monotonic 0.96→1.1328, no bust, retreat or clipped feet). Real DSH/live person-call and a fresh GitHub clone are Lead-verified separately.

## What is new in 0.38.1

_0.38.2 is a CI-only assertion fix; there is no visible or behavior change from 0.38.1._

- **The desktop CALL no longer crops the character.** Since 0.36 a connected call counted as “near”, so the frame zoomed to a bust and the lower body disappeared. 0.38.1 makes the close-up camera-only again: a desktop CALL stays full-body through connect, fold and expand, and only an actual person seen by the camera bridge triggers the near view. Listening/speaking feedback and the action director now use full-body clips (near-only `teary` is skipped); timing, cooldown and crossfade are unchanged.
- **The rounded 25 Dec CALL glass is back.** The right-side panel keeps its 0.38 size and every control, with the v0.29 rounded language: 24px panel radius, milky translucent gradient, white edge and inner highlight, capsule status/inputs/buttons (≥44px targets) and a 9px select radius. The phone portrait view is untouched.
- Verified: **962/0** main checks; full `npm test`, CALL browser, AudioWorklet, action-director, newborn and theme regressions pass. Evidence: `screens/call-039/` (before/after comparison, 1440/1631/1920/1024, listening/speaking/wave/idle). The real DSH instance has not been re-tested with a live call; these screenshots use the mock provider.

## What is new in 0.38

- **Subtraction, not another skin.** The prompt-first `接入你的鱼` screen now has one primary action and collapses its other paths. The remaining onboarding/preview/whiteboard-create pages use the same neutral cool-grey glass tokens with a small system-blue accent. The 0.36 reddish/copper direction is gone; no large pale-blue fill returned. Desktop Room is frozen.
- **Portrait phone call.** On a narrow phone, CALL is a separate vertical call screen: large character video, compact name/status, at most one caption, round ≥44px controls, no HUD/navigation/settings/scroll, and no rotate request. The old desktop-squeezed layout remains only on desktop/wide screens.
- **A continuity-first action director for calls.** All 16 silent clips are in one manifest (`src/call-clips.js`): 4 near/call loops and the larger set of wide action shots. CallProvider may send an optional `action { id }`; without one, only high-confidence, short captions are mapped (8 actions: wave, happy, eat, sleep, uneasy, teary, explore, seek; negated/question/multi-action sentences are skipped). An action is released **only after the real audible queue ends naturally**, never while speaking/listening; one action per turn, 1.6s cooldown; an explicit wide action crossfades over 400ms through the existing dual-video buffers and returns to `bust_idle_01` on its real `ended` event. Reduced motion skips auto-actions. It is a controlled state director, **not lip sync**, not emotion detection, and not true server-side streaming.
- Tests: main **953/0**; full npm tests, call browser + AudioWorklet + clean-UI + pixel-compare scripts, the new Chromium action sampler (134 transition frames, no double-play/black frame), five themes, newborn, body, discover and live tests pass. See `CODEX_038_CLEAN_UI.md` and `CODEX_038_ACTION_DIRECTOR.md`; four action samples are in `screens/call-038-actions/`.

![A wide action shot after speech has ended](docs/preview-action-038.webp)

## What is new in 0.37

- **Desktop CALL is back on the right.** The 0.36 centred call console was wrong for the user-expected layout: on desktop (≥1024×521) CALL now expands as a compact **right-side frosted-glass window** with its captions inside, leaving the rabbit-eared character, the left HUD and the clock clear. Collapsed, it takes no central space. The 1440/1920/1280/1024 layouts are checked; mobile landscape stays bottom-centre and portrait stays as-is. Call P0 behaviour, audio queue and hands-free VAD are unchanged.
- **The 大肥鱼 tech body's organs are visible again.** The over-abstract 0.36 hex chips were replaced with recognizable wireframe organ shapes (lungs, heart, liver, stomach, intestine, kidneys…) inside the same chubby whale-tail silhouette. It keeps the dark holographic tech look without flesh, blood or realistic textures, hides label clutter until hover/focus/selection, and retains 28 categories / 35 selectable entries and all 1 direct + 4 analogy + 23 structure-only bindings. Body list/keyboard, front/back, zoom, isolate, layer slider and 2D fallback still work.
- Verified: main **960/0**, full `npm test`, call browser + AudioWorklet synthetic tests, body browser (WebGL + 2D), newborn regression; `CODEX_CALL_ORGAN_037.md` records the assertions and 24 screenshots. Real-device call checks remain untested.

![Desktop CALL as a right-side frosted-glass window, with the character and HUD still visible](docs/preview-call-037.webp)

## What is new in 0.36

- **Whiteboard autosave and continue.** Full `NewbornRuntime` snapshot (seed, clock, 34 registered + 5 S1 modules, event bus, memory, heard tokens) saved atomically after each action/tick to `~/.dsh/fisharium/newborn-v1.pkl` (checksum; verified). Reopen: `继续上次的大肥鱼` resumes; `重新开始一条` requires explicit confirmation so the old fish is not overwritten. Corrupt saves are kept aside and visibly reported. Key, provider config and replies are excluded from the archive; offline time pauses; no multi-slot/cloud sync.
- **Tech restyle, without the cartoon fish.** The file picker / existing-fish / newborn / whiteboard / legacy onboarding is now dark graphite with crimson/copper accents. `newborn.svg` and all `MEDIA.newborn` art are removed from the build. The `ABYSS → 全身 / 3D` atlas is now the **大肥鱼 digital body** — a chubby whale-tail silhouette with holographic tech organ modules (28 categories / 35 entries and 1 direct + 4 analogy + 23 structure-only bindings unchanged), not realistic flesh-coloured organs. Phone landscape uses a desktop-ratio Room; portrait shows a rotate guide.
- **Call P0 — continuous voice and the Room leans in.** CALL now expands inside the original Room instead of a separate stage: approach → `bust_idle`, active listening → `bust_listen`, real unmuted playback → `bust_speak`, hangup → withdraw. The updated optional 蓝尾 bridge adds opt-in **连续语音** (AudioWorklet energy VAD, 300 ms pre-roll, ~720 ms silence end, 15 s max, 16 kHz WAV → existing voice-input → chat; closed while thinking/playing; auto-listen after the real queue `ended`; manual interrupt). Real input/output RMS, a manual local-camera single-frame preview, live captions and ≥44 px touch controls were added. **Still P0 half-duplex**: no automatic barge-in, streaming ASR/TTS, reconnection, remote video or lip sync, and real mic/speaker/AEC/latency are untested. See `CODEX_CALL_P0_01.md` and [CALL_CONTRACT.md](CALL_CONTRACT.md).
- Tests: **959** main checks (old call tests were consolidated), Python IPC **13** tests (two hard-kill restarts; tokens 4→6→8→12), live host restart/resume, Chromium continue/restart, call PCM/AudioWorklet/browser tests, the bridge voice-input suite and both external adapters pass. Client and demo rebuilt. Client/demo sizes and all evidence are in the reports.

![A mock call inside the original Room: the character in close-up, live-level bar, captions and call controls](docs/preview-call-036.webp)

*The screenshot uses the built-in mock call provider (visibly labelled MOCK) — it is not a real model call. The optional bridge is the real path. See `screens/call-p0/` for listening/speaking/portrait/landscape and "no camera" evidence.*

## What is new in 0.35

- **Crimson Möbius V2 — fragmented full-screen loop**: the 0.34 ribbon was too still. It is now 560 glowing fragments that assemble into a one-sided band, hold with 26 flowing light trails, then split (8.5 s), tumble in a vortex (11.1 s), recall and lock (15.05 s) on a 16-second loop. Full viewport: 110% of desktop width / 90% of mobile height, HUD left readable by a local scrim. Same `mobius` theme id and new-install default; old saved choices untouched. See `docs/preview-hud-035.webp`, `preview-mobius-035.webp`, `preview-mobius-motion-035.webp`, `preview-themes-035.webp`.
- Test suite now **987** main checks; five-theme Chromium regression (phase timing, HUD boundary equality, persistence, mobile, motion, sleep) passes, plus discover/body/live/brain. Full evidence in `CODEX_RED_MOBIUS_02.md` and `screens/red-mobius-v2/`.

## What was new in 0.33

- **Whiteboard fish vertical:** 领养新生大肥鱼 now really starts the 34/34+5-module 大肥鱼 kernel; host-managed Python bridge; user-provided model provider; real `say`/`feed`; old S1.3 fish demoted to legacy. Development preview requires the local runtime.
- **External-first auto snapshot:** arbitrary local JSON → privacy preview → own groups/parts → own Room/ABYSS; no seven-system skin; pagination, hidden fields and text/reject counts implemented.
- **Whole-body atlas:** 28 categories / 35 entries, 1 direct + 4 analogy + 23 structure-only bindings, WebGL + 2D fallback, keyboard list.
- **Privacy pass:** optional bridge no longer contains author-specific default paths; future commits use the GitHub noreply identity. See notes below.
- **Tests:** 976 main checks plus `test-live`, `test-discover`, `test-body`, `test-newborn`, `test-pelagic`, and Chromium scenarios for live fish, auto snapshot, whole-body atlas, brain, themes and legacy newborn. Full history: [CHANGELOG.md](CHANGELOG.md).

---

## Privacy & trust

- The ordinary Room/ABYSS/Brain/body/external-JSON paths make no external network requests. External JSON stays in local page memory and is never uploaded or written back.
- The **whiteboard fish** is the exception: after you configure a provider, it sends your message plus a small public state summary to the HTTPS provider you chose. It does not send keys, memory records or file paths to the model. The host keeps the key only in process memory for that session; no browser storage, response, log or Python process receives it.
- This requires a trusted single-user desktop. It is not hardened against malicious same-origin code, browser extensions or DevTools; do not use it on a shared untrusted machine.
- The whiteboard **autosaves** its kernel snapshot to `~/.dsh/fisharium/newborn-v1.pkl` (one local slot, checksum, atomic replace). Continue from the same file after reopening; the file can contain heard tokens, so protect your user directory. Pickle deserialisation can execute code — never import or copy an untrusted save file. Model provider config, key and replies are not in the save. Offline time pauses; the old S1.3 rule fish still stores only its rule state in `fisharium.newborn.v1`.
- Voice, microphone and camera remain opt-in external bridges, never silently enabled. The reference bridge under `optional/` is a local example and is not a universal package.
- No API key, token or private key is included in this repository. We found and removed author-specific default paths from the optional bridge; the public commit history still contains an old author email. The optional support QR is a WeChat payment code (自愿支持), not a credential.

---

## Credits & license

Original code, copy and icons: **MIT**, Copyright (c) 2026 WLXB-GC7. Third-party assets keep their own licenses (see `assets/licenses/` and [LICENSE](LICENSE)). The Brain lens and whole-body atlas are native, local procedural geometry; no third-party anatomy model is bundled. The 7×37 kernel implementation belongs to the private 大肥鱼 project and is not included in this MIT package.

**Teach it a signal. Then dive in.**
