![Fisharium 0.29 Tidal Window: the newborn fish and a connected companion](preview-tidal-029.webp)

**Fisharium (鱼境)** is an open, local-first observatory for the inner life of AI companions, built as a DeepSeek Harness plugin.

**Tidal Window · the new default home.** You and the fish are separated by a pane of glass: a beam of light, slow water, drifting particles and a sonar ring that answers your taps. The same window has two life stages — the newborn below, or your connected companion with three real readings and a small menu. The old dense telemetry HUD and the classic skin remain available from that menu.

**Newborn · a complete little starting point.** Meet a newborn fish whose seven systems are already present but which has not learned anything yet. Tap twice, pause half a second, confirm “yes, come here” — it writes memory #01 (two taps → come close). Two taps then bring it close; three taps make it hesitate. Press `DIVE` to see the same change across the seven-system ABYSS. Delete the memory and it asks again. This is a clearly labelled local rule simulation — no model, no network, no fake chat.

**Room and ABYSS.** With a state adapter installed, the Room shows a digital life and a HUD built from real state. `DIVE` or Enter opens the seven-system star map, system cores and 37 subsystem pages, with keyboard and mouse. A `fisharium.state.v2` dynamic adapter may define its own anatomy; older v1 / v1.1 / v1.2 adapters keep working. The classic skin remains available from the topbar.

- **State is read-only.** Numbers come from an external `window.Fisharium.registerAdapter(...)`. Missing data is `未适配` / `？`; nothing is invented. Fisharium does not write to your companion.
- **Voice, microphone and camera are separate optional bridges.** A CallProvider may declare `audioOut`, `audioIn` + `pushToTalk`, and `provider.camera`. The main package renders UI and captions only; it ships no TTS/ASR and never handles API keys. Without a configured bridge those controls say not connected / blocked / failed — no fake dialing.
- **Reference bridge.** `optional/fisharium-call-lanwei/` is the author's local bridge (AstrBot, SenseVoice, ffmpeg, Python/OpenCV, Breeze Blue). It is not a universal package; change it for your machine. The main plugin and Newborn do not depend on it.
- **Try the standalone demo** in `demo/` with a static server; no DSH install required. **Install** from this directory with the DSH plugin manager, or download the GitHub ZIP and select the folder containing `package.json`.
- Rebuild with `node tools/build-client.mjs`; tests: `node tools/test.mjs` (966 / 0), `node tools/test-pelagic.mjs`, `node tools/test-newborn.mjs`. Full guide, privacy boundaries and limitations are in the repository README.
