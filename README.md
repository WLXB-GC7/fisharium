<div align="center">

# dsh-fisharium

### Teach it a signal. Then dive in to watch it learn.

**An open, local-first observatory for the inner life of AI companions — and a small digital life you can actually raise.**

The original Room HUD stays. Choose a digital-life backdrop behind it. Adopt a zero-setup newborn that sleeps and wakes on a real rule model — or attach an existing companion through a **read-only state adapter**.

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#install-in-deepseek-harness)

[English](README.md) · [简体中文](README.zh-CN.md) · [Try the demo](#try-the-demo) · [Quick preview](https://raw.githack.com/WLXB-GC7/fisharium/v0.32.0/demo/index.html) · [Install](#install-in-deepseek-harness) · [Bring your own fish](#bring-your-own-fish)

</div>

![dsh-fisharium 0.32: the original Room HUD over a digital-life background, and the 3D Brain lens](docs/preview-hud-032.webp)

> **Most AI companions show you what they say. Fisharium shows you what is going on inside — and never invents the missing parts.**

## Two honest ways in

- **No fish yet — one click to adopt.** Choose **Adopt new fish / 领养新鱼**. There is no persona card, no API key and no model call. A local newborn starts at its first natural wake-up and runs a real **S1.3 two-process sleep model** ported from our 大肥鱼 kernel. Teach it a two-tap signal, watch those taps do nothing while it sleeps, and come back later to find it still remembers `#01`.
- **Already have a companion — attach read-only.** Register an adapter through `window.Fisharium.registerAdapter(...)`. Your fish is not moved, written to, or replaced. Its state becomes the **Room HUD**, the seven-system **ABYSS** star map, and an optional **3D Brain lens**. Missing data stays `？` / `未适配`; nothing is filled with demo noise.

---

## Try the demo

No DeepSeek Harness install is needed. The standalone [`demo/`](demo/) ships the same `client.js`, newborn engine, 3D Brain lens and ABYSS renderer as the plugin.

**Quick preview:** <https://raw.githack.com/WLXB-GC7/fisharium/v0.32.0/demo/index.html> — a public, read-only mirror pinned to the v0.32.0 release. If it is slow from your network, run the same files locally:

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000  — add ?lang=en for English UI
```

It loads once and then runs offline. React and the few demo media files are local; no external domain is contacted.

**The first fifteen seconds after Adopt:**

1. It starts at its first natural wake-up. Tap the **Tap / 轻敲** button twice.
2. Pause half a second. It asks: *“Are you calling me?”* — a candidate, not a memory yet.
3. Choose **Yes, come here / 是，来这里**. It writes memory **`#01: two taps → come close`**.
4. Tap twice again — it comes closer. Tap three times — it hesitates. Forget `#01` and it asks again.
5. When its sleep gate closes it closes its eyes and shows sleep pressure and the reason for resting. Tapping while asleep only makes a ripple: no energy is spent, no signal is learned. When it wakes, `#01` and familiarity are still there.
6. Press **DIVE** to inspect the seven systems in ABYSS. Inside ABYSS, open **Brain lens / 脑镜** for the 3D view.

The on-screen label always states the truth: `本地规则模拟 · 无模型 · 无联网` / *local rule simulation · no model · no network*.

---

## The newborn actually sleeps

This is **not** a written persona and not an LLM. The newborn has one real piece of our 大肥鱼 kernel under the hood: the **S1.3 circadian sleep layer** (`kernel/systems/s1_circadian.py`, with the `default` + `w1-calib` parameters). It was compared step by step with the Python implementation:

| Part | What the browser simulation does |
|---|---|
| Clock | 60-second fixed step, 1:1 with wall time; minute remainder preserved |
| Process S | 18.2 h exponential rise while awake; 4.2 h decay while asleep |
| Circadian gate | Two sinusoidal thresholds, 20-minute minimum bout, sleep debt and gate |
| Parity | Python and JS agree over two 24-hour trajectories (2,880 steps): state, pressure, phase and duration have zero error; thresholds stay within 1.12e−16 |
| Boundaries | Only S1.3 is ported; energy and familiarity remain simple local rules. **No 34-module claim, no LLM, no network.** |

A midnight start (`S = 0.55`, asleep) wakes at **07:27** and sleeps at **23:22**. A fresh adopt starting at first wake sleeps after **15 h 55 min**, then wakes at **23 h 51 min**. Close the tab and come back later: elapsed time is caught up minute by minute. Old `fisharium.newborn.v1` saves without rhythm anchors migrate from natural wake while keeping their memories.

---

## The original Room HUD, with digital-life backdrops

The connected Room keeps its original HUD layout frozen: top identity and controls, left data panels, right recognition panel, the large character, the bottom clock. **Only the background changes.** Four local themes ship; pick one in **Settings → Digital life · Room & Newborn** and the choice persists in `localStorage`.

| Theme | What lives behind the HUD |
|---|---|
| **Deep Orbit · 深蓝轨道** | Deep-blue orbital arc, broken orbits, slow light points — the default |
| **Bio-01 · 绿色 01** | Dark-green circuit plate with a low-speed binary light rain |
| **Soft Pulse · 可爱** | Mauve-pink glow, translucent candy bubbles, small stars and hearts |
| **Neon Grid · 未来赛博朋克** | Cyan-violet light columns over a perspective grid, falling cursor marks |

![The four digital-life backdrops behind the same Room HUD](docs/preview-themes-032.webp)

All four are drawn locally with Canvas/CSS, no external images or CDN. They sit behind a readability scrim, pause when the page is hidden, stop when paused or in ABYSS, cap DPR at 1.5 and become a static picture under `prefers-reduced-motion`. Newborn uses the same backdrop family — its old board frame is gone.

---

## ABYSS and the 3D Brain lens

The canonical vocabulary has **7 systems**, **37 subsystems** and **15 organs**. ABYSS is the existing 2D star map: press **DIVE**, then navigate with the keyboard or mouse (`1`–`7`, arrows, `Tab`, `Enter`, `Esc`, `M`). It only shows readings the adapter actually reports; coverage bars and history lines appear only when data exists.

Inside ABYSS, **Brain lens / 脑镜** (or press `B`) is a real-time 3D view built with native WebGL — no external 3D library:

- two point-cloud hemispheres, an ice-translucent shell and seven-colour fibre bundles mapped from the registry's **7 system regions / 37 subsystem nodes**;
- select a region to expand its subsystems; follow an organ's `covers` links to inspect the **15 organs**, their original values, units and source timestamps;
- only `live` / `partial` finite readings light up; zero is a valid value, while missing, locked, `design_only` and `unavailable` data stay dim and read `未适配`;
- drag / pinch / wheel to orbit and zoom, arrow keys or `1`–`7` to navigate, `0` to reset; a keyboard-first DOM list mirrors every node for assistive tech;
- if WebGL is unavailable or lost, it falls back to the 2D ABYSS map. Dynamic-anatomy v2 adapters keep their own grouped view.

For a Newborn, **Freeze / 锁帧** lets you compare the brain before and after a two-tap memory. It is a local, read-only comparison inside the open view; external adapters do not get that comparison button.

![The 3D Brain lens showing the seven systems and their reporting coverage](docs/preview-brain-032.webp)

> The geometry (points, folds, fibre paths) is an illustrative visualisation of the state registry — **not** a physiological measurement or a claim of real neural activity. ABYSS and the lens are read-only projections.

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

These are **software state dimensions**, not a scientific claim that an AI has human feelings or consciousness. We show what a companion reports or simulates — and name the simulation as a simulation. The full contract covers v1, v1.1, v1.2 and v2 (dynamic anatomy).

---

## Why it feels different

### It is not another chat window
No infinite prompt box, no artificial "I missed you" notifications. Fisharium is an observatory of a companion's **interior** — energy, prediction, affect, attention, memory, motivation and social growth.

### A newborn you can actually use
Most dashboards stay empty until you install something. The newborn is a complete, small local system that already lives in the browser: *a signal → a memory → a recognisable behaviour*, plus a real sleep/wake rhythm of its own. It grows from a few honest rules instead of a random chart.

### One open state contract
Any companion can use the same observatory. A tiny read-only adapter hands Fisharium a validated snapshot; no custom UI is required. The state contract is the boundary.

### Local-first and honest by construction
The main plugin makes no network requests, has no iframe, telemetry or cloud account. It reads state through `window.Fisharium.registerAdapter(...)`. Missing values stay `？` / `未适配` — never invented. Voice, microphone and camera are optional external bridges, never silently enabled. **This honesty is the point**: the moment Fisharium starts inventing data, the observatory becomes decoration.

### Your existing companion stays your companion
Feed it from a state file, an API, an agent session or your own simulator. Fisharium does not write back to your fish and does not require moving your identity, memory or model into it.

---

## Install in DeepSeek Harness

Requirements: DeepSeek Harness `0.3.0-rc.4` or newer. `dsh-fisharium` is a DSH plugin bundle.

1. Download this repository as a ZIP (or clone it).
2. In DSH open **Plugins → Add plugin → choose this directory** (or use the plugin manager's `install_bundle` target with the path).
3. Enable **dsh-fisharium**; a **鱼境** entry appears in the sidebar.

The built `client.js` is included. To change source files later:

```sh
node tools/build-client.mjs
node tools/build-client.mjs --demo
node --check client.js
node tools/test.mjs
node tools/test-pelagic.mjs
node tools/test-newborn.mjs
```

The standalone browser demo supports `?lang=en`, and optional theme or brain checks are exposed through `tools/test-newborn-browser.py` (`--themes`, `--brain`). Older material lives in [docs/archive/README-0.27.zh.md](docs/archive/README-0.27.zh.md).

---

## Bring your own fish

Fisharium works with **any** companion that can produce a state snapshot. Register a read-only adapter from a DSH client plugin:

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: 'My fish · read-only',
  capability: 'fisharium.state.v1.2',
  read: async () => myState, // a validated FishariumState snapshot
})
```

- Contract and limits: [STATE_CONTRACT.md](STATE_CONTRACT.md) — v1 / v1.1 / v1.2, plus v2 with dynamic anatomy and history.
- Call providers: [CALL_CONTRACT.md](CALL_CONTRACT.md) — optional, separate from state.
- Validated examples: [`fixtures/`](fixtures/).
- Design rule: **state is read-only**; no arbitrary text, HTML, URLs, colours or values outside the whitelist enter the renderer.

If you cannot connect your companion yet, the newborn is the door.

---

## What is new in 0.32.0

- Original Room HUD restored as the default home; only the background is new — four digital-life themes.
- One-click newborn with the real S1.3 sleep model ported from the 大肥鱼 kernel, persistent and offline-aware.
- 3D Brain lens in ABYSS: 7 regions / 37 subsystem nodes / 15 organs, generic WebGL over real adapter snapshots.
- Plugin id and display name: `dsh-fisharium`.
- Test suite: 975 main checks + Pelagic navigation/detail/entry + Newborn checks + three Chromium suites. See [CHANGELOG.md](CHANGELOG.md) for the full history.

---

## Privacy & trust

- Main plugin: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, iframe or external URL.
- State comes only from a registered adapter; without one, the UI says so. The Newborn is a separate, explicitly labelled local rule simulation.
- All numbers are snapshot values. Missing = `？` / `未适配`, never filled with demo data.
- The newborn stores only its learned signal and rule state in `fisharium.newborn.v1` in your browser, not free-form chat text.
- Voice, microphone and camera are **opt-in** and require an external provider/bridge. The reference bridge under `optional/` is the author's own setup, not a universal package.
- Screenshots in this repo use the author's own character art and licensed assets; see `assets/licenses/` and the notes near each source.

---

## Credits & license

Original code, copy and icons: **MIT**, Copyright (c) 2026 WLXB-GC7. Third-party assets keep their own licenses (see `assets/licenses/` and [LICENSE](LICENSE)). The 3D brain view was inspired by the open-source discussion around bio-inspired, region-based brain visualisations; no third-party brain model is bundled.

Fisharium's contribution is the **open, observable, seven-system interior**, a local newborn you can raise without writing a persona, and the contract that lets existing companions step into the same observatory.

**Teach it a signal. Then dive in.**
