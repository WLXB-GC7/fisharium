![dsh-fisharium 0.30 七路背板：新生鱼与接入后的伴侣](preview-backplane-030.webp)

**dsh-fisharium · 鱼境** 是一个开源的、本地优先的 AI 伴侣内里观测室，以 DeepSeek Harness 插件的形式运行。

**七路背板 · 新的默认主页。** 一台精密仪器，不是水族馆的图：碳黑板和校准网格、七条编号信号总线折入八角遥测井、机加工夹爪和刻度，还有一枚在你轻敲时真的会沿输入线走到鱼身上的琥珀脉冲。同一台机器里有两种生命阶段——新生鱼，或接入后的伴侣（三个真实读数 + 一个小菜单）。旧的密集遥测 HUD 和经典皮肤仍可从菜单进入。

**Newborn · 一个完整的起点。** 它是一条刚出生的鱼：七个系统都已在，却什么都还没学会。轻敲两下，停半秒，确认「是，来这里」——它会写下记忆 #01：两下 → 靠近。再敲两下，它靠近；敲三下，它迟疑。按 `DIVE` 潜入七系统 ABYSS，会看到同一次变化牵动了哪些内里。删掉 #01，它又回到提问。这是界面里写明了的本地规则模拟：无模型、无联网、不假装会聊天。

**背板与 ABYSS。** 装了状态适配器时，背板显示一条数字生命，默认只露三个真实读数；旧的详细 HUD 仍可从菜单打开。`DIVE` / Enter 进入七系统星图、系统核心与 37 个子系统页面，全程支持键鼠。`fisharium.state.v2` 动态适配器可以上报自己的 anatomy；旧 v1 / v1.1 / v1.2 继续可用。经典皮肤仍可在顶栏切换。

- **状态只读。** 数字来自另外安装的 `window.Fisharium.registerAdapter(...)`。没数据写 `未适配` / `？`，不编造；Fisharium 不写回你的伴侣。
- **声音、麦克风、摄像头是另外的可选桥。** CallProvider 可声明 `audioOut`、`audioIn` + `pushToTalk`，摄像头用 `provider.camera`。主包只做 UI 与字幕，不带 TTS / ASR，不接触 API key；没有配置桥时，相关控件明确显示未接入 / 阻塞 / 失败，不假拨号。
- **参考桥。** `optional/fisharium-call-lanwei/` 是作者本机的 AstrBot / SenseVoice / ffmpeg / Python+OpenCV / Breeze Blue 参考实现，不是通用一键包；主插件和新生鱼都不依赖它。
- **独立 demo** 在 `demo/`，用静态服务器即可试玩，不用装 DSH。**安装**：在 DSH 插件页选择本包目录，或从 GitHub 下载 ZIP，选含 `package.json` 的目录。
- 重新构建：`node tools/build-client.mjs`；测试：`node tools/test.mjs`（968 / 0）、`node tools/test-pelagic.mjs`、`node tools/test-newborn.mjs`。完整说明、隐私边界与限制见仓库 README。
