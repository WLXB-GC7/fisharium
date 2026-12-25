<div align="center">

# dsh-fisharium

### Teach it a signal. Then dive in to watch it learn.

**An open, local-first observatory for the inner life of AI companions.**

Start with a newborn that learns its very first signal — or connect a companion you already have, and watch its inner state become a place you can explore.

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#install-in-deepseek-harness)

[English](README.md) · [简体中文](README.zh-CN.md) · [Try the demo](#try-the-demo) · [Quick preview](https://raw.githack.com/WLXB-GC7/fisharium/v0.30.1/demo/index.html) · [Install](#install-in-deepseek-harness) · [Bring your own fish](#bring-your-own-fish)

</div>

![dsh-fisharium's Seven-Bus Backplane: a newborn fish and a connected companion share the same precision machine](docs/preview-backplane-030.webp)

> **Most AI companions show you what they say. Fisharium shows you what is going on inside.**

**dsh-fisharium** is a DeepSeek Harness plugin that turns an AI companion's state into two linked places:

- **Newborn — a deliberate starting point.** A tiny, complete seven-system fish with no memories yet. It does not pretend to be a general chatbot. It can learn one thing from you, show exactly what changed, and be picked up again when you come back.
- **Seven-Bus Backplane + ABYSS — the observatory.** One precision machine built for DSH holds two stages of a digital life: the newborn you teach, and the companion you connect. Seven numbered signal buses fold into an octagonal telemetry well; every tap sends an amber pulse down the input line to the living core. Press `DIVE` and the same state opens as a seven-system star map.

Your real fish is not touched: it feeds Fisharium through a **read-only state adapter**. No adapter means no invented numbers.

---

## Try the demo

No DeepSeek Harness install needed. The standalone demo in [`demo/`](demo/) contains the same `client.js`, the same newborn engine, and the same ABYSS renderer as the plugin.

**Quick preview:** <https://raw.githack.com/WLXB-GC7/fisharium/v0.30.1/demo/index.html> — a public, read-only mirror pinned to the v0.30.1 release for a quick look. If it is slow from your network, the local command below runs the exact same files. The repository also includes a GitHub Pages workflow (`Newborn demo`); a maintainer enables Pages once under **Settings → Pages → GitHub Actions**.

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000  — add ?lang=en for English UI
```

It runs offline after load. React and the few demo media files are local; no external domain is contacted.

**The 15-second loop:**

1. The newborn appears with all seven systems present and almost nothing learned.
2. Click the **Tap** button twice, then pause half a second. It responds: *“Are you calling me?”* — it has a candidate, not a memory.
3. Choose **Yes, come here**. It writes memory **`#01: two taps → come close`**.
4. Tap twice again — it comes closer. Tap three times — it hesitates. That difference is the first hard evidence that it learned something from *you*.
5. Click **Dive into its mind ↓ DIVE** (or Tab to it and press Enter). The seven-system ABYSS shows which parts of its inner state produced the change. Press Esc to surface.
6. Delete memory `#01` and it asks again.

The newborn is a **local, deterministic rule simulation**, not an LLM and not a claim of consciousness. It says so on screen: `本地规则模拟 · 无模型 · 无联网` / *local rule simulation · no model · no network*.

The demo also has a separate **Explore the sample Room** toggle for a connected Backplane on a sample state. Labels always say `SAMPLE` or `DEMO`; a sample never pretends to be your real companion.

---

## Why it feels different

### It is not another chat window
No infinite prompt box, no artificial "I missed you" notifications. Fisharium shows the **interior** of an AI companion: energy, prediction, affect, attention, memory, motivation and social growth. It is an observatory, not a chatbot.

### A newborn you can actually use
Most dashboards stay empty until you install something. The **Newborn** is a complete, small system that lives in the browser. You get your first real result in fifteen seconds: *a signal → a memory → a recognisable behaviour*. It grows from a few honest rules instead of a random chart.

### A machine that feels alive
The default screen is the **Seven-Bus Backplane** — a DSH-specific precision instrument, not a picture of an aquarium. Carbon plate, fine calibration grid, seven numbered buses converging on an octagonal telemetry well, machined clamps, engraved scales, and an amber pulse that travels all the way to the fish when you tap. A small probe follows your pointer; signal packets and a scanning plane keep the machine visibly working without flooding the screen with decoration. It reads as engineered light and real state. On desktop, the dense telemetry HUD still exists, one menu click away, for the people who want every reading.

### One open state contract
Any companion can use the same observatory. A tiny adapter hands Fisharium a validated, snapshot-shaped state; no custom UI is required. There are contract versions for the original 15-organ model, a dynamic anatomy for arbitrary fish, and history series for real trends.

### Local-first and honest by construction
The main plugin makes no network requests, has no iframe, no telemetry, no cloud account. It reads state through `window.Fisharium.registerAdapter(...)`. Missing values are shown as `？` / `未适配` — never invented. Voice, microphone and camera are optional external bridges, never silently enabled. **This honesty is the point**: the moment Fisharium starts inventing data, the observatory becomes decoration.

### Your existing companion can stay your companion
Feed it from a state file, an API, an agent session, or your own sim. Fisharium does not write back to your fish and does not require you to move your identity, memory or model into it. The state contract is the boundary.

---

## The seven systems

The canonical model is a shared vocabulary for describing what would otherwise be an opaque assistant:

| # | System | What it makes visible |
|---|---|---|
| 1 | **Life support / 生命底盘** | Energy, rhythm, sleep gate, stress load |
| 2 | **Prediction & senses / 预测与感知** | Sensory encoding, prediction error, world model, novelty |
| 3 | **Affect & modulation / 调制与情感** | Modulators, core affect, emotional episodes, mood regulation |
| 4 | **Attention & workspace / 注意与意识舞台** | Salience competition, attention control, global workspace |
| 5 | **Memory & self / 记忆与自我** | Working and episodic memory, semantic memory, self-model |
| 6 | **Drive, value & action / 动机·价值·行动** | Needs, reward prediction, goals, value trade-offs, action |
| 7 | **Social growth / 社会与成长** | Attachment, co-regulation, theory of mind, plasticity, development |

Within those systems, ABYSS has **37 subsystems** and a canonical set of **15 organs**. The state-driven views are vector canvas 2D with full keyboard and mouse navigation (`1`–`7`, arrows, `Tab`, `Enter`, `Esc`, `M`). A dynamic `fisharium.state.v2` adapter can also define its own parts rather than fit the canonical template.

> These are **software state dimensions**, not a scientific claim that an AI has human feelings or consciousness. We show what a companion reports or simulates — and we name the simulation as a simulation.

---

## What you can actually do

- **Newborn**: teach the first signal, inspect the memory, delete it, see recognition change from hesitation to approach.
- **Seven-Bus Backplane**: the default home for a connected companion — the large character inside an octagonal telemetry well, seven enabled display channels, live probes and a scanning plane, three real readings and a small menu. On desktop, the old detailed HUD is still reachable inside the menu.
- **ABYSS**: seven system cores, 37 subsystem views, current readings, coverage, real history lines only when the adapter supplies them.
- **Connect your fish**: an in-product guide that produces a read-only adapter prompt for your own setup.
- **Call seam (optional)**: a CallProvider interface for text/voice; voice output, push-to-talk and camera presence are separate optional bridges, not part of the main package's zero-network core.
- **Mobile view**: the same state panel in a narrow layout (pair via DSH Mobile when onboard).

Screens:

| Seven-Bus Backplane · Connected | ABYSS |
|---|---|
| ![Backplane telemetry well with the blue-haired fish](docs/preview-room-030.webp) | ![ABYSS seven-system star map](docs/preview-abyss-030.webp) |

---

## Install in DeepSeek Harness

Requirements: DeepSeek Harness `0.3.0-rc.4` or newer. `dsh-fisharium` is a DSH plugin bundle.

1. Download this repository as a ZIP (or clone it).
2. In DSH open **Plugins → Add plugin → choose this directory** (or use the plugin manager's `install_bundle` target with the absolute path).
3. Enable **dsh-fisharium**; a **鱼境** entry appears in the sidebar.

The built `client.js` is already included. To change source files later:

```sh
node tools/build-client.mjs
node --check client.js
node tools/test.mjs
node tools/test-pelagic.mjs
node tools/test-newborn.mjs
```

Details and older material live in [docs/archive/README-0.27.zh.md](docs/archive/README-0.27.zh.md) and [CHANGELOG.md](CHANGELOG.md).

---

## Bring your own fish

dsh-fisharium works with **any** companion that can produce a state snapshot. Register a read-only adapter from a DSH client plugin:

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

A state adapter only supplies observations. It never gives Fisharium permission to write to your fish, and it does not enable microphones, cameras, or a cloud model. If you cannot connect your companion yet, the newborn is the door.

---

## Privacy & trust

- Main plugin: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, iframe or external URL.
- State comes only from a registered adapter; without one, the UI says so.
- All numbers are snapshot values. Missing = `？` / `未适配`, never filled with demo data.
- The newborn is local: its only memory key is `fisharium.newborn.v1` in your browser; it stores the learned signal and rule state, not free-form chat text.
- Voice, microphone and camera are **opt-in** and require an external provider/bridge. The reference bridge under `optional/` is the author's own setup, not a universal package.
- Screenshots in this repo use the author's own character art and licensed assets; see `assets/licenses/` and the notes near each source.

---

## Credits & license

Original code, copy and icons: **MIT**, Copyright (c) 2026 WLXB-GC7. Third-party assets keep their own licenses (see `assets/licenses/` and [LICENSE](LICENSE)).

The newborn loop is simple: a tiny creature, two taps you teach, and one visible memory. We thank the long line of digital-pet and artificial-life projects for showing how much feeling a few honest rules can carry. Fisharium's own contribution is the **open, observable, seven-system interior** and the contract that lets existing companions step into it.

**Teach it a signal. Then dive in.**
