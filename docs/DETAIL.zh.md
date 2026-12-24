![Fisharium 0.27 ABYSS 总览：7 个系统的星图](preview-abyss-027.webp)

**Fisharium（鱼境）** 是装在 DeepSeek Harness 里的数字生命房间 / 只读观察面板。0.27.0 在有适配器状态时默认进 Room：灰阶卧室、大肥鱼、参考 HUD、右栏毛玻璃通话卡和字幕；点 `↓ 下潜 DIVE`（或按 Enter）进入新的 **ABYSS / 深潜**：7 系统星图、系统核心场与 37 个子系统详情，全程键鼠可操作。旧的 7 系统 / 37 小系统 / 15 器官皮肤仍保留在顶栏「经典皮肤」里，默认关闭。

- **状态只读**：状态数字来自另行安装的 `window.Fisharium.registerAdapter(...)`（`fisharium.state.v1/v1.1/v1.2`，或推荐的 `fisharium.state.v2`）；缺失写未适配或 `？`，不编数据。没有内置真实鱼适配器。
- **声音、麦克风、摄像头是另外的可选桥**：CallProvider 可声明 `audioOut`、`audioIn` + `pushToTalk`，摄像头用 `provider.camera`。本包只做 UI 与字幕；不内置 TTS 或 ASR，不接触 API key。没有桥、没配置或服务没开时相关控件会明确显示未接入 / 阻塞 / 失败，不会假拨号或伪造视频或数据。
- **参考实现**：仓库 `optional/fisharium-call-lanwei/` 是作者本机参考桥（真实 AstrBot/8899、Voice/SenseVoice 8898、ffmpeg、Python+OpenCV YuNet、Breeze Blue 配置），带本机路径与服务依赖，**不是通用一键包**。别的机器要自己改配置；主插件和经典皮肤不依赖它。
- **安装**：在 DSH 插件页选择本包目录；从 GitHub 下载 ZIP 时解压并选有 `package.json` 的目录。需要重新构建用 `node tools/build-client.mjs`，测试用 `node tools/test.mjs`（903 / 0）；ABYSS 导航用 `node tools/test-pelagic.mjs`（19 项）。
- 手势入口不启用；详细章节、隐私边界与限制见仓库根 README。
