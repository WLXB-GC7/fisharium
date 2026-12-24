![Fisharium Room 0.26 home: digital-life room, fish, HUD and a call entry](preview-room-026.webp)

**Fisharium** is a digital-life room and read-only observation panel for DeepSeek Harness. With a state adapter installed, 0.26.0 opens in the Room: a greyscale bedroom, the large fish, the reference HUD, a frosted call card and captions. The older 7-system / 37-subsystem / 15-organ skin still lives in Default mode.

- **State is read-only**: numbers come from an external `window.Fisharium.registerAdapter(...)` (`fisharium.state.v1/v1.1/v1.2` or the recommended `fisharium.state.v2`). Missing organs show 未适配 or `?`; nothing is invented. There is no built-in real fish adapter.
- **Voice, microphone and camera are separate optional bridges**: a CallProvider may declare `audioOut`, `audioIn` + `pushToTalk`; camera presence uses `provider.camera`. This package renders UI and captions only. It ships no TTS/ASR and never handles API keys. Without a bridge, config or running service those controls say not connected / blocked / failed — no fake dialing or fake video/data.
- **Reference bridge**: `optional/fisharium-call-lanwei/` in the repository is the author's local bridge (AstrBot/8899, SenseVoice/8898, ffmpeg, Python+OpenCV YuNet, Breeze Blue config). It carries local paths and service dependencies and is **not a universal one-click package**. Change its settings for your machine; the main plugin and Default mode do not depend on it.
- **Install**: point DSH's plugin manager at this directory, or download the GitHub ZIP and select the extracted directory that contains `package.json`. Rebuild with `node tools/build-client.mjs`; test with `node tools/test.mjs` (0.26.0: 903 / 0).
- See the repository README for full sections, privacy boundaries and limitations.
