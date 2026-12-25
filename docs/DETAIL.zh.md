![dsh-fisharium 0.32.1：原版 Room HUD 配数字生命背景，以及 3D 脑镜](preview-hud-032.webp)

**dsh-fisharium · 鱼境** 是一个开源的、本地优先的 AI 伴侣内里观测室，以 DeepSeek Harness 插件的形式运行。

**连接后的默认主页仍是原版 Room HUD。** 顶部控件、左侧数据面板、右侧识别面板、大肥鱼与底部时钟的排版都不动，只换后面的背景：四款本地数字生命主题——深蓝轨道、绿色 01（Bio-01）、可爱（Soft Pulse）、未来赛博朋克（Neon Grid），在设置里选。新生鱼也使用同一背景家族。没有外域图片、字体或 CDN。

**Newborn · 一条完整的本地小生命。** 没有 adapter 时点 **领养新鱼**——不写人设卡、不要 API key、不调模型。它从第一次自然醒开始。轻敲两下，停半秒，确认「是，来这里」——它写下记忆 #01：两下 → 靠近。再敲两下靠近，敲三下迟疑。按 DIVE 看同一次变化牵动的七系统 ABYSS。睡着时敲击只泛起涟漪：不耗精力，不学暗号；记忆与熟悉度会在醒来后保留。睡醒节律移植自大肥鱼内核的 S1.3 双过程模型（60 秒步长，18.2 小时 / 4.2 小时指数睡压，双正弦阈值，20 分钟最短持续，睡眠债）。只移植了这一层——精力与熟悉度是简单的本地规则。界面写明 `本地规则模拟 · 无模型 · 无联网`。

**ABYSS 与 3D 脑镜。** 二维星图仍在：七系统、37 个子系统视图、真实读数与覆盖率，只有 adapter 给 history 才画历史线。在 ABYSS 里打开 **脑镜**（或按 `B`）是一套原生 WebGL 的 3D 视图：两个点云半球、半透明壳、七色纤维，registry 的 7 区 37 节点，以及沿 `covers` 反查的 15 个器官。它只读投影 adapter 数值；零是有效值，缺报 / locked / design_only / unavailable 灰显并写 `未适配`。拖动 / 捏合 / 滚轮、方向键、`1–7`、`0` 复位；每个节点另有无障碍 DOM 列表。WebGL 不可用时回退二维星图。几何只是示意，不是生理测量或意识声称。

**状态只读。** 数字来自另外安装的 `window.Fisharium.registerAdapter(...)`。没数据写 `未适配` / `？`，不编造；Fisharium 不写回你的伴侣。

**声音、麦克风、摄像头是另外的可选桥。** CallProvider 可声明 `audioOut`、`audioIn` + `pushToTalk`，摄像头用 `provider.camera`。主包只做 UI 与字幕，不带 TTS / ASR，不接触 API key；没有配置桥时，相关控件明确显示未接入 / 阻塞 / 失败，不假拨号。

**参考桥。** `optional/fisharium-call-lanwei/` 是作者本机的 AstrBot / SenseVoice / ffmpeg / Python+OpenCV / Breeze Blue 参考实现，不是通用一键包；主插件和新生鱼都不依赖它。

**独立 demo** 在 `demo/`，用静态服务器即可试玩，不用装 DSH。**安装**：在 DSH 插件页选择本包目录，或从 GitHub 下载 ZIP，选含 `package.json` 的目录。重新构建：`node tools/build-client.mjs`；测试：`node tools/test.mjs`（975 / 0）、`node tools/test-pelagic.mjs`、`node tools/test-newborn.mjs`，以及 Python/Playwright 浏览器测试（`--themes`、`--brain`）。完整说明、隐私边界与限制见仓库 README。
