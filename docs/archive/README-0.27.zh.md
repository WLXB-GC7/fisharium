# 大肥鱼状态面板（预览版） / Fisharium

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)

**English:** Fisharium is a digital-life Room and ABYSS seven-system explorer for DeepSeek Harness — read-only state adapters, a room HUD with director shots and captioned calls. Voice, microphone and camera are optional external bridges; the main plugin makes no network requests. See [installation](#安装) and `optional/` for the local reference bridge.

一个装在 DeepSeek Harness 里的**数字生命房间**。默认首页（有适配器状态时）是 Fisharium Room：大肥鱼住在自己的数字房间里，用大字幕和它视频通话。旧的 7 系统 / 37 小系统 / 15 器官观测面板仍留在源码和「经典皮肤」里，但不再是默认入口。

**状态只读**：状态数字来自你单独安装的适配器，主包不写鱼、不调用模型、不访问网络。通话/语音/麦克风/摄像头只走你另行安装的 CallProvider / camera 桥（见下）；作者本机的参考桥在 `optional/fisharium-call-lanwei/`，不是通用开箱包。没有适配器时显示中性空态，不铺模板；显式开启「经典皮肤」才回旧回放 DEMO，缺的数值仍显示 `？`，不会编一份假数据。

![Fisharium 0.27 ABYSS 总览：7 个系统的星图](docs/preview-abyss-027.webp)

- 当前版本：**0.27.0**
- GitHub：<https://github.com/WLXB-GC7/fisharium>
- 引擎：DeepSeek Harness `0.3.0-rc.4` 及以上（`engines.dsh: ^0.3.0-rc.4`）
- 包名：`@local/fisharium`（bundle id：`fisharium`）
- Host 端是空 `apply`；Client 端除 React 外无依赖。
- 变更记录：[CHANGELOG.md](CHANGELOG.md)

## 0.27.0 · ABYSS / 深潜（新默认）

![Fisharium 0.27 系统核心：记忆与自我](docs/preview-abyss-core-027.webp)

从 Room 的 `↓ 下潜 DIVE`（或按 Enter）开始：短入场 → 7 系统引力透镜总览 → 系统核心 → 子系统详情。

- **键鼠完整可玩**：`1–7` 选择系统 / 子系统，`← →` 切换，`Tab` 移动焦点，`Enter` / 空格确认，`Esc` 返回上一层，`M` 减弱动态；画面上的按钮可以用鼠标直接点击。Room 左上「操作指南」列了同一套快捷键。
- **7 大系统 / 37 小系统**：每个系统有自己的 ABYSS 核心场；系统核心可看到关联器官、当前指标与历史；没有对应数据时仍如实显示空历史 / 未映射。
- **旧皮肤还在**：顶栏「经典皮肤」点亮时回到原版 7×37 / 15 器官旧回放，不读适配器、不伪造数值；关掉它即回到新的 ABYSS 默认体验。旧皮肤保留原有布局、HUD 与帧动画，仍可正常切换。
- **外壳统一**：顶栏、接入页、设置/支持弹层、通话页和详情页标题统一为深蓝 + 冰蓝细线 + 方角控件，内容、按钮顺序与数据契约不变。
- **手势入口不启用**：0.27 的公开界面只使用键盘和鼠标；手势实验不进入发布包。

## Fisharium Room（0.27.0 默认首页）

![Fisharium Room 0.26 主页：数字生命房间、大肥鱼、HUD 与通话入口](docs/preview-room-026.webp)

- 有 adapter 状态时，首页进入 Room：用户按提示词生成的数字生命房间清板（不是电影截图）、居中放大的大肥鱼、参考图式 HUD。
- **0.23.0 · reference layout，live state**：沿用 0.17 的 1080×563 参考图字位/白灰细框/码条/暂停块，但所有读数和功能字段来自真实 adapter state：顶栏是 `overview.strip` 的真实项目（例如 `WORKING SET 63条` / `CONTEXT LOAD 37%` / `OPEN LOOPS 4件`），左栏分组是 `OVERVIEW`（strip）、`INNER SIGNAL`（kpis）、`ACTIVE READOUT`（bars）、`TRACE`（rows）；`ALERTS` 是 `result.warnings.length`；右上 `RECOGNITION` 是真实 `SUBJECT`（fish.name）/`SOURCE`（state.source.kind）/`STATE`（READY）/`SYNC`（generated_at）；底部左侧年/月/日来自 `lifetime`，D 右边是现实时钟 `HH:MM:SS`（每秒走）；底部 ratio 来自真实 bars，右侧 memory 字段或 source 来自 state。没有对应值时显示 `？`，不回退参考图假数。
- 背景改为中性灰而不是暖色：`grayscale(1)` + 提亮 + 虚化 + 灰阶渐晕；HUD 全部白/灰。中心大肥鱼仍用 `idleBreath` 动画并放大 1.18×，是画面里除了房间之外唯一不照抄参考图的部分。
- **右上角前置摄像头槽位**：默认 `FRONT CAMERA` + `ENABLE CAMERA`，点击才启用（不自动请求），成功/被拒/无设备在槽内显示。0.26 起由本机 Lanwei Host 的 camera helper 提供画面与在场感（DSH 主窗口的 Electron 权限只允许麦克风，直接 getUserMedia 会被拒）；画面只在本机，不发给 AstrBot，不上传。
- **0.21.0 · 可折叠真通话**：Room 默认还是参考图画面，没有常驻大卡片；右侧 `RECOGNITION` 下方有小 `CALL` 按钮。点击才展开嵌入的 `CallView`（provider 选择、接通/挂断、文字输入）；可 `HIDE CALL` 收起，`CallView` 保持挂载所以通话不断。接通后 `onLiveSubtitle` 把真实字幕送到原先参考字幕的位置（只在真实 caption 或 captions 为空时留位，不再放“爸爸抱抱”占位）。
- **0.22.0 · Director：全身 → 靠近 → 近景 → 退回**。真实 call connected 后，Director 先播 `approach_01`（A 全身到 B 胸像，4.04s，不循环），结束后才换 `bust_idle_01`；用户发文字/状态 listening → `bust_listen_01`；她的真实回复 → `bust_speak_01`（按文字长度保持约 3–9s）；回复里有抱抱/累/泪/委屈等情绪词 → `bust_teary_01` 并至少保持 5.2s；回到 connected 的空档回 `bust_idle_01`。挂断 → `withdraw_01`（B 到 A，5.54s）→ 全身 `idleBreath`。中途挂断会等 approach 结束再退场；reconnect 在 withdraw 中途会等它结束后再 approach。`prefers-reduced-motion` 跳过两个过渡直接 bust/full，暂停块会暂停视频和 transition transform。新素材是归一化过的 1280×720，按参考 B 对齐后上色键控 + despill 成 VP9-alpha WebMs；`CALL · LIVE` 按钮/可收起 tray 仍在。
- **0.23.0 · 右栏毛玻璃通话卡 / 只显示她的话**：`CallView` tray 从居中长条改成挂在 `CALL` 下面的右栏小卡（仍在同一个 1080×563 HUD 坐标里，所以会跟 HUD 一起缩放）。236px 设计宽、22px 圆角、半透明渐变 + `backdrop-filter:blur(18px)`，边框/高光很像玻璃；隐藏了原来居中长条里的 privacy 行、provider 长标签和 TEXT 标签（Room 传 `compact:true`，只显示 `CALL` / provider 短名 `蓝尾` / 状态 / 计时 / `挂断`·`接通` / `文字`·`收起`）；输入框 placeholder 缩成 `说点什么…`，字号也缩小。展开输入时是一张竖向小卡，不再是横贯屏幕的长条。中间大字幕现在**只渲染 `role==='peer'` 的真实回复**：系统提示“已接上…”，用户自己发的文字都不再出现在中间。字幕 `top` 从原 394px / tray 打开时 330px 统一改成 **450px**（下移），且托盘打开时不再上移；右卡和字幕各自不挡对方。旧 CallView 全页没改（compact 只在 Room 传）。
- **0.24.0 · 声音第一步：Breeze Blue 出声**：Lanwei provider `audioOut:true`。文字回复到了后，经 DSH Host 的 `/api/fisharium-call/lanwei/tts` 用 `voice_on_demand` 里同一条 Breeze Blue 音色合成 MP3，`session.emit("audio", {blob})` 给 CallView 的 `<audio>` 播放；右侧卡多一个短按钮 `静音`/`开声`。如果她自己在 AstrBot 里选择 `reply_in_voice` 并返回 voice-only Record，bridge 走 `/api/fisharium-call/lanwei/audio?id=` 下载 WAV，同时 `/api/fisharium-call/lanwei/transcribe` 用本机 SenseVoice 转回她的原话作为 peer caption，再播放原声。Host 只在运行时读取现有 `voice_on_demand/main.py` 的 Breeze 配置，不把 key 写进 client/log/交付物；source 文本会发给 Breeze TTS。说话时长的 Director state 由 provider 的 `speaking → connected` 控制，audio/video 更齐。
- **0.25.0 · 麦克风输入：点「说话」→ 说 → 点「说完」**：Lanwei 参考桥升到 0.3.0（现 0.4.0），`audioIn:true` + `pushToTalk:true`。接通时不自动请求麦克风；第一次点右侧卡的「说话」才 `getUserMedia({audio:true})`，授权后才开始 MediaRecorder，按钮变「说完」，再点结束。录音（WebM/Opus）走 `/api/fisharium-call/lanwei/voice-input` → Host ffmpeg 转 16k 单声道 WAV → 本机 8898 SenseVoice → 识别文本交给同一个 `provider.sendText` → 写进她 AstrBot 会话 → 她的文字/原生语音回复照 0.24 回声。用户说的识别字不挂在中间字幕，中间仍只显示她说的。麦克风拒绝/没听清/ASR 失败只用可读的 notice + system caption，通话和文字输入继续可用；`call.privacyTalk` 文案改成“只在点说话时录音”。新增 `optional/fisharium-call-lanwei/tools/test-voice-input.mjs` 6 条隔离测试（含 0.26 camera）（正常、取消、拒绝、只识别出标点当没听清、零电平录音）；静音/房间声再送标点时不会当用户消息写进她的会话。
- **0.26.0 · 摄像头在场感：她看见你**：右上摄像头走 `provider.camera` 外置 bridge（Lanwei provider 0.4.0）→ 本机 Python/OpenCV helper（`optional/fisharium-call-lanwei/tools/camera_presence.py`，YuNet `face_detection_yunet_2023mar.onnx`，只绑 127.0.0.1）。点 `ENABLE CAMERA` 才启动 helper / 开摄像头；右上出现约 4fps 小预览和 `NEAR`/`MID`/`FAR`/`AWAY`/`DARK`/`DIM` 小 badge，同时读光线、动作和是否在画面中间（人脸识别失败时用保守的肤色/亮度 fallback，标 `EST ·`）。检测到人 → Director 自动 approach 并保持 bust（即使没接通话）；看不到/关闭摄像头且没通话 → withdraw 回全身；已接通时仍保持通话的 near 状态。画面/人脸信号只在本机 Host→client，客户端 Fisharium 本身仍无 fetch/网络；provider 停用/卸载会杀 helper 并释放摄像头。helper 没起起来时只显示 CAMERA BLOCKED，不伪造画面。
- 左下暂停块接原来的 motion gate（`暂停动效`/`继续动效`，`prefers-reduced-motion` 也可停）。
- **底部几何 / 24 小时进度条**：白条已挪到屏幕最底端（不再被画布上下留白顶起来）；白条是 24 小时进度条，明亮填充宽度 = 当前本地时间占 24h 的比例，每秒更新，带 `role=progressbar`。底部数据块上移到白条上方（含参考图那条细白分隔线），时间整体左移 7px 去掉暂停块后多余空隙。
- **0.20.0 窗口模式修复·三层响应式**：不再用一整张 1080×563 画布“硬撑满高”。现在 `.fh-ref-canvas`（顶栏、左栏、摄像头/识别）**贴住 Room 顶端**用宽度算比例（`s=min(w/1080,h/563)`），`.fh-ref-bottomcanvas`（分隔线/暂停块/生活时长/ratio）**单独贴住屏幕底部并在进度条上方**，`.fh-room-daybar` 固定在屏幕 `bottom:0`。中间多出的/不足的高度由背景吸收，不再把顶部推离；删掉 1080/1050px 下隐藏 HUD 的旧规则，小窗口是等比缩小而不是消失。1415×887 窗口与 1920 全屏都检查过，顶部和最底部均贴住，无互相遮挡。
- 已移除 `room-ref-memory-map.png` 和所有 `roomRefMap` 引用；背景和大肥鱼已去色成灰阶/白灰。
- 默认主页**不展示** 7 系统 / 15 器官 / 动态 anatomy。这些旧的观察、开关和数据仍留在源码以及「经典皮肤」回退里，adapter 契约不因此改变。
- 0.15.0 新素材：`assets/media/room-yaya.webp`（数字房间清板）、`assets/media/pet-idleBreath.webm`（待机呼吸、眨眼、轻歪头）、`assets/media/pet-listen.webm`（看镜头、歪头、轻点头）。后两条由用户按 `docs/ROOM_PROMPTS.md` 用图生视频生成，经 chroma key / despill 做成透明 VP9-alpha（1280×720，24fps，10s）。
- Room 的 0.22 Director 使用 `idleBreath`（全身）、`approach_01`、`withdraw_01`、`bust_idle_01`、`bust_listen_01`、`bust_speak_01`、`bust_teary_01`。更早的 `listen`、8 段 dsh-pet HD 素材和 `usePetClips` A/B 双视频切换还在（旧舞台/回退用）。播放顺序由 `roomDirector`（full / approach / bust / withdraw）与真实 call 状态驱动：`onLiveSubtitle` 带 `connected/phase/role/ts`。`prefers-reduced-motion` 或暂停块会停视频和 CSS transition。
- 来源说明：`assets/licenses/fisharium-room-2026-12-23.md`。素材不是从电影截图抠的，也没有图丫丫的脸或演员 likeness。
- 公开来源参考过：1905 美术访谈（对称房间、双床、双门、桌、竖线、时间切片），科学顾问访谈（70 年、37℃），NGA / 小红书影迷对参数区 / 倒计时的观察；这些只作为设计方向，不把影迷复刻当官方 UI 规范。

## 旧主舞台（经典皮肤 / 回退）

- 原站样式的蓝黑 HUD：550W 环、实景房间、大胶囊舱、7 系统 dock、生活时长和原站动作片段。
- 8 段 dsh-pet 1600×900 动作（idle、seek、wave、sleep、happy、eat、explore、uneasy），双视频淡入；支持 `prefers-reduced-motion`、页面隐藏时暂停、手动暂停动效。
- **经典皮肤**：顶栏一键切换。开着时不读任何适配器，回到大肥鱼旧回放；所有带数字的值都显示 `？`，进度条 0 宽。状态存在本机 `localStorage`。
- 顶栏的「接入你的鱼」是一页给 DSH / 其他 agent 的接入提示词：按你的养鱼方式（已有 DSH 适配器 / 本地 JSON 文件 / HTTP API 等）选一张卡，再点「复制这段话」。`file` 和 `api` 两种方式要先让 DSH 写一层只读适配器；在那之前页面不会把它们说成已支持。**接状态只做状态**——页面下方的「声音、麦克风、摄像头是另外的桥」明确说明这几项是可选 provider / camera bridge，不会随状态适配器自动启用；四段 prompt 也都要求不要顺带安装/调用这些桥。
- 单点流光：一次只有一个 2.5px 的边光。主页是暖红色，7 个系统页各用对应系统色；鼠标停在某个按钮或小系统卡上时它跟过去。它只描边，不填按钮，不染文字。
- 全屏：全屏时点系统页不会退出全屏，按 Esc 才退出。
- 15 器官页、接入页用黑色碳纤维底，其它页面保留原站蓝黑样式。

## 动态部件 v2（推荐）

- 新契约 `fisharium.state.v2` / capability `fisharium.state.v2`，由独立 `validateStateV2` 校验；旧 v1 / v1.1 / v1.2 的校验和旧 15 器官皮肤保持原样，旧 adapter 不用改。
- v2 的 `anatomy.mode: "dynamic"` 只画这条鱼自己上报的 groups / parts，默认没有 locked 栅格、不补空槽，也不拿大肥鱼 7×37 模板套别的鱼；1 / 2–5 / 6–12 组自适应导航，1–2 / 3–6 / 7+ 个部件自适应网格。
- 部件详情显示 label、short_code、可选 status（省略是中性 REPORTED，不是 live）、完整 metrics、直系 target 的 history 折线和 source/updated_at。`viz_hint` 缺数据会诚实降级：sparkline→NO TREND，gauge_pct 没有 0–100 的 % 指标就不画 gauge，bars 少于两个指标就不画条。
- v2 `anatomy.mode: "legacy_15"` 才会把规范器官 id 投影回旧的 7×37 / 15 器官皮肤；旧 v1/v1.1/v1.2 adapter 继续旧皮肤。没有 adapter 或动态 v2 空数据时是中性空态，不再自动铺 DEMO 骨架。
- 合成样例：`fixtures/example.state.v2.json`（3 groups / 5 parts / 1 direct history）与 `fixtures/example.state.v2.legacy15.json`。独立外部演示 adapter bundle 只走 `window.Fisharium.registerAdapter`，不是内置示例开关，也不打在产品包里。
- 字段表、白名单与上限见 `STATE_CONTRACT.md` §9。

## 视频通话（Call 接缝 + 真实 provider）

- **Fisharium Room 底部**内嵌通话控制台，不用离开主页就能接通、看说中的实时字幕和发文字。旧顶栏「通话」入口的独立通话页还在源码里作完整调试；Room 里隐藏这个入口与器官快捷入口。
- `window.Fisharium.registerCallProvider(...)`（`fisharium.call.v1`）接 provider；无 provider 时明确禁用、不假拨号、不请求麦克风。
- 麦克风请求有两条路径：没有 `pushToTalk` 的 provider，在点「接通」且 `capabilities.audioIn` 为真时请求；声明 `pushToTalk:true` 的 provider（蓝尾参考桥就是）接通**不**请求麦克风，只有用户点「说话」才由 provider 请求，`说完` 结束录音并交给它自己的 ASR，再走 `sendText`。`静音` 切真实 track.enabled；`输出静音` 切远端 audio.muted。失焦/隐藏/卸载/挂断释放媒体、清空字幕。
- Fisharium 自己不录音、不存字幕，字幕只在本机内存。**发送的文字交给 provider 处理**：真实 provider 可写进它自己的记录（例如本机蓝尾 provider 写进她的 AstrBot 会话）；内置 Mock 不写、不接大模型。
- `LOCAL MOCK · 非真实通话/未接大模型` 默认关闭，只用于验证 UI/链路。真实 provider 是独立的 bundle；作者本机的蓝尾参考桥放在 `optional/fisharium-call-lanwei/`，不随主插件自动启用。契约见 `CALL_CONTRACT.md`；远端视频 / 摄像头 PiP 尚未实现。

## 声音、麦克风、摄像头：可选桥（0.24–0.26）

主包 `@local/fisharium` 只做 UI、字幕、HUD、音频播放和摄像头槽位显示；下面这些都需要另行安装并配置 provider / 桥：

- **语音输出**：CallProvider 声明 `audioOut:true`，用 `session.emit("audio", {blob})` 交给 Fisharium 的 `<audio>` 播放；TTS 或原生语音由 provider 负责。主包不带 TTS、不存音频、不碰 key。蓝尾参考桥用 Breeze Blue，并把她的原生 voice-only 回复转成原声播放 + 本机 ASR 字幕。
- **麦克风输入**：`capabilities.audioIn:true`，可选 `pushToTalk:true` + `beginTalk()`/`endTalk()`。声明 pushToTalk 时，「接通」不请求麦克风；用户点「说话」才由 provider 请求，`说完` 结束后录音送自己的 ASR，再用 `sendText` 写回同一个会话。接口/清理规则见 `CALL_CONTRACT.md`。主包本身没有录音器。
- **摄像头在场感**：可选 `provider.camera` bridge（`subscribe` / `snapshot` / `start` / `stop`）。DSH 主窗口的 Electron 权限只允许麦克风，直接 `getUserMedia({video})` 会被拒 `NotAllowedError`；作者参考桥按需起本机 Python/OpenCV helper，输出本机预览与 `presence.visible/nearness/light/motion/centered`，Fisharium 据此调整 HUD 和 Director 的远近。画面默认只在本机，不发给 AstrBot，不上传。
- **作者的蓝尾参考桥**：`optional/fisharium-call-lanwei/`，依赖 AstrBot/8899、SenseVoice/8898、ffmpeg、带 OpenCV 的 Python（模型见其 `tools/models/`）、Breeze Blue 配置及本机路径；**不是通用一键包**。它跑在这里是因为本机已经有这些服务。别人要用，请先读 `optional/fisharium-call-lanwei/README.md`，自己改地址/路径/服务并把 key 留在本机凭据/环境变量里。没有装、没配或服务没开时，界面显示未接入/阻塞/失败，不会假拨号、不会伪造视频或数据。装不了桥，状态面板和「经典皮肤」仍能正常用。

## 接入你的鱼

本包**原生支持**两种东西：

1. 在 `window.Fisharium` 上注册的外部适配器（其它 DSH 插件）。
2. 经典皮肤 / 内置示例（只是看界面；内置示例是合成样例，不是真鱼）。

文件、HTTP API、SSE、MQTT 这几种，需要先让 DSH 按「接入你的鱼」里的提示词写一个只读适配器。适配器可以注册 `fisharium.state.v1`、`v1.1`、`v1.2` 或 v2；新鱼推荐 `fisharium.state.v2`（见上），旧 adapter 什么都不用改。最小形状（旧 v1/v1.2 路径）：

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: '我的鱼 · 只读',
  capability: 'fisharium.state.v1.2',
  read: async () => myState,
})
```

- 完整字段、上限和白名单：`STATE_CONTRACT.md`。
- 一份可直接通过校验的样本：`fixtures/example.state.v1.2.json`。
- 接口在浏览器端（client 插件里）；实际的读取权限、文件和网络访问由适配器自己负责，不能把凭据写进 `label` 或日志。
- 只允许 15 个规范器官 id、37 个规范小系统 id；缺失器官标 `locked`。`custom_organs`、原始文本、HTML、URL、任意颜色都进不来。
- 这个仓库**不含**真实鱼的适配器。单独分发的 `@local/fisharium-adapter-xiaocheng@0.1.0` 是合成样例（5/15 器官、source.kind=demo），只用来验证注册/显示链路。

### 界面里有哪些图

- 某个小系统自己有一条 `history.series`（`target_id` 等于该小系统的 id），卡片上才画折线。
- 有真实的 `%` 指标时画 gauge 环；其它数字只显示数值，不再套一个看起来像图表的空骨架。
- 共享器官的值会标 `共享器官值 · 器官 id`，字号比独占值小。
- 状态 `locked` 在中文界面显示「未适配」；其它没数据的地方显示 `？`。

## 安装

在 DSH 的插件页里选择本目录，或用插件管理器安装这个 bundle。装好后左侧栏出现「鱼境」，点开就是主页。

### 从 GitHub 安装

1. 在 GitHub 仓库页点 **Code → Download ZIP** 并解压（如果仓库根就是包，解压出来的目录里有 `package.json`）。
2. 在 DSH 打开「插件」页 → 添加插件 → 选择解压出来的目录；或用插件管理器 `install_bundle`，target 填该目录的完整路径。
3. 启用后左侧栏出现「鱼境」，点开主页。

- 主包安装后**不会**自动拥有语音、麦克风或摄像头：这些在 `optional/fisharium-call-lanwei/` 是可选参考桥，先按它自己的 README 配好依赖，再单独安装/启用。
- 包里的 `client.js` 已是构建好的单文件。需要重新构建时用 `node tools/build-client.mjs`。
- 本包不要求改 DSH 的 profile 文件，也不依赖其他 npm 包。
- 不要从截图或聊天里抄任何 key；本仓库的密钥检查见发布记录，密钥只能放本机凭据或环境变量。

## 隐私

- 插件本身没有 `fetch`、`XMLHttpRequest`、`WebSocket`、`EventSource`，没有 iframe，没有远程 URL。
- 没有 Host 端文件读取/网络接口；Host 的 `apply` 是空的。
- 只读 `window.Fisharium` 适配器 hub 里的状态；没有适配器就读不到任何鱼的数据。
- 设置、经典皮肤、背景图选项存在本机浏览器 `localStorage`（`fisharium.settings.v1`、`fh_default_mode`、`fisharium.bgimage.v1`）。本地背景图片只存在自己的浏览器里，不上传。
- 状态文档只接受白名单字段，拒绝原始文本、HTML、URL、CSS、任意颜色和自定义器官。
- 「支持开发者」弹层里有一张随包附带的微信收款码图，只有点了才显示，可在设置里永久隐藏。没有支付回调、没有统计。
- 你安装的第三方适配器/通话 provider/摄像头桥可能有自己的文件/网络/设备权限行为；那属于它们自己的隐私边界，不是这个面板做的。可选蓝尾参考桥只在本机调用 8899/8898/Breeze/本机摄像头 helper；不要把 API key 写进 client、状态文档、prompt、截图或日志。
- 摄像头/麦克风只在用户主动操作（`ENABLE CAMERA` / `说话`）后启用；参考桥的实现和依赖见 `optional/fisharium-call-lanwei/README.md`。

## 素材与许可

- **本仓库的原创代码、文案、图标**：采用 **MIT License**，Copyright (c) 2026 WLXB-GC7。完整条文见 `LICENSE`。第三方素材保留各自的许可（见下）。
- `dsh-pet` 的 8 段 1600×900 动作片来自 MIT 许可的 dsh-pet 项目，Copyright (c) 2026 PC2005-cloud。许可见 `assets/licenses/dsh-pet-LICENSE.txt`。
- `room.jpg`：Curtis Adams 的 Pexels 照片（Modern Living Room with Green Bookshelves，Pexels License），经过裁切和冷色调处理。来源：<https://www.pexels.com/photo/modern-living-room-with-green-bookshelves-36777967/>。详情见 `assets/licenses/room-CREDITS.md`。
- 支持二维码为作者自己提供，不属于第三方素材。

## 开发

```sh
node tools/build-client.mjs    # src/ → client.js
node --check client.js
node tools/test.mjs            # 当前 903 / 0
node tools/test-pelagic.mjs    # 当前 19 项导航 / 引导检查
node tools/validate-state.mjs fixtures/example.state.v1.json fixtures/example.state.json fixtures/example.state.v1.2.json
```

改动 `src/` 后需要重新构建 `client.js` 才会生效。本轮 1440 宽的布局用视口查询兜底：标题不再折行，顶栏间距和来源标签收紧；1920 的样式不变。

## 目录

| 路径 | 说明 |
| --- | --- |
| `client.js` | 已构建的 Client（单文件，包含样式、资产和词典） |
| `index.js`、`cordis.patch.yml`、`package.json` | bundle 清单，Host `apply` 为空 |
| `src/` | `client-template.js`、`styles.css`、`dictionary.json`、`registry.json`、`validator.js`、`pelagic.js`、`origin/` 作用域化原站 CSS |
| `locale/`、`docs/`、`icon.svg` | 插件列表文案、详情页和图标 |
| `assets/media/`、`assets/licenses/` | 8 段动作、房间图、二维码与第三方许可 |
| `fixtures/` | v1 / v1.1 / v1.2 旧样例 + v2 dynamic / legacy_15 样例 |
| `STATE_CONTRACT.md` | FishariumState 契约（含 v2）、限制、隐私边界 |
| `CALL_CONTRACT.md` | CallProvider `fisharium.call.v1` 契约（含 pushToTalk / notice）与清理规则 |
| `optional/fisharium-call-lanwei/` | 作者本机的蓝尾参考桥：真实会话/语音/麦克风/摄像头；依赖外部服务，非通用包 |
| `LICENSE` | MIT License（原创代码；第三方素材许可见上） |
| `tools/` | 构建、校验、测试脚本（含 `test-pelagic.mjs` 的 ABYSS 导航检查） |
| `CHANGELOG.md` | 版本变更记录 |

## 常见问题（先看这里）

- **页面正常，但没有声音 / 没有麦克风按钮 / 摄像头报错**：主包只有 UI。语音输出、麦克风输入、摄像头分别要 `audioOut:true` 的 CallProvider、`pushToTalk:true` 的 provider，或 `provider.camera` 桥；见上面「声音、麦克风、摄像头：可选桥」和 `optional/README.md`。没装或没配好时保持状态面板可用，不要硬装。
- **通话显示未接入 provider，或接通蓝尾失败**：`optional/fisharium-call-lanwei` 只连作者本机的 8899 聊天/AstrBot、8898 SenseVoice、Breeze 配置、ffmpeg、带 cv2 的 Python；先确认这些真的在运行且路径正确。它不会自己改服务，也不会发送「假接通」。
- **摄像头显示 CAMERA BLOCKED / CAMERA DENIED**：DSH 主窗口的权限会拒绝直接 `getUserMedia({video})`；参考 helper 使用本机 Python + OpenCV + YuNet。检查 Python/cv2、模型文件、端口 8896 是否被占、摄像头是否被别的程序占用；再点一次 `ENABLE CAMERA`。如果参考桥没装，这个按钮当然不会工作。
- **「接入你的鱼」后数字还是旧演示**：关掉顶栏「经典皮肤」，确认来源 chip 是你的 adapter；`file`/`api` 需要按页面提示词让 DSH 写只读适配器。提示词只接状态，**不会**顺带接语音/麦克风/摄像头桥。
- **只想先看界面**：打开「经典皮肤」或设置里的内置示例；数字显示 `？`，不读真实鱼，也不会请求麦克风/摄像头或接通话。

## 已知限制（预览版）

- 真实鱼还只有外部适配器这一条路；这个包里没有接任何真实鱼，也没有自动发现、自动映射或一键接入。
- 小系统的图表 v1：只有直系 history 折线和百分比 gauge。没有这两类数据的卡就只显示数字或 `？`。
- 子系统详情、器官详情仍是较早的 `fh-*` 详情样式，没有逐像素复刻原站。
- 仅在 DSH 桌面端的 1920×1032 和 1440×900 窗口实测；更窄的窗口没测，不是手机版。
- 手势交互不在 0.27 的公开界面；要恢复实验需要另行接入和验证，不在本版本的发布范围。
- 接口和视觉都可能在正式版前改。
- 主包不内置 TTS、ASR、摄像头检测或真实鱼的 adapter；`optional/fisharium-call-lanwei` 是作者本机参考桥（Windows 路径/AstrBot/8899/8898/Python OpenCV/Breeze），其他机器要改环境后再试。没配好时相关控件会明确失败/禁用。
