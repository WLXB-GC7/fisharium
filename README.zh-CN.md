<div align="center">

# dsh-fisharium · 鱼境

### 教它一个暗号，然后潜入内里——看真实的状态，不编造缺掉的部分。

**一个给 AI 伴侣做内里观测的地方。没养过鱼的人，可以领一条真·大肥鱼新生儿；已经养过鱼的人，把自己的鱼接进来，看到的就是它自己的状态。**

原版 **Room HUD** 排版保留，只换后面的数字生命背景。带上 **你已有的鱼**，选一个本地状态 JSON，Fisharium 会自己发现它的分组、字段、单位——不会把我们的七系统模板硬压上去。

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#在-deepseek-harness-里安装)

[English](README.md) · [简体中文](README.zh-CN.md) · [试玩](#试玩) · [快速预览](https://raw.githack.com/WLXB-GC7/fisharium/v0.38.3/demo/index.html) · [安装](#在-deepseek-harness-里安装) · [接自己的鱼](#接自己的鱼)

</div>

![dsh-fisharium 0.38：原版 Room HUD 上的满屏赤环莫比乌斯带，以及碎片旋转的拆解阶段](docs/preview-hud-035.webp)

> **大多数 AI 伴侣让你看它说了什么；Fisharium 让你看它真正报了什么——并且绝不编造缺掉的部分。**

## 两条路，两个真相

### 还没有鱼——领养真正的新生大肥鱼，不是玩具

**0.32 做错了。** 那一条“新生鱼”只是本地睡眠规则，没有模型。0.33 的 **领养新生大肥鱼** 启动的是真正的 大肥鱼内核：七个系统组，**34 个已注册模块 + 5 个 S1 直装模块**。它叫新生儿，是因为它没有旧聊天、旧记忆、旧关系——不是因为我们把它换成了简化版。

- 不填 key 也能创建：实时状态、时钟、喂食回路和语言输入都是真内核输出。发一句 **“你好”**，`tokens_heard` 会变化。
- 想让它说话，接 **你自己的 OpenAI 兼容模型服务**：HTTPS Base URL、模型名、你的 key。用户的话进入内核真实的 S7 语言输入；外部模型的回复单独显示并标 **外部模型表达**。模型回复不会伪装成用户语言写回去，也不冒充内核原生会说话。
- key 只留在 DeepSeek Harness 宿主进程的内存里，本次会话有效；不会进 `localStorage`、响应、日志或 Python 进程。密码框提交后清空。没有预填的中转商或内置 relay。
- **能续养了。** 0.36 起，每次发言、喂食和时钟步都会先原子保存完整内核状态、记忆、时钟和输入记录到 `~/.dsh/fisharium/newborn-v1.pkl`（本机单存档）。再次打开时选 **继续上次的大肥鱼**——不用 key；选 **重新开始一条** 并确认才会覆盖旧鱼。存档是真 full snapshot（seed、34 注册 + 5 S1 模块、事件总线、记忆、熟悉度），不是只有 summary。坏档会保留旁边并明确报错。**只能加载你自己机器的存档**：pickle 反序列化可执行代码，校验值只能查意外损坏。模型 key、provider 配置和模型回复不存档，重开要重新填 key。离线时间暂停不补算；单档；无多鱼/云同步。
- 今天的实话：这是**开发机垂直切片**。它需要本地私有的 Python 内核 + runtime（还不在这个 GitHub 仓库里）、每个宿主一个会话、固定 seed；存档里没有完整聊天记录。公开的一键安装仍待完成。

0.32 的 S1.3 规则鱼以 **旧版规则鱼** 保留，明确标注本地规则模拟、无模型、无联网。它不再被叫作白板鱼。

### 已经有一条鱼——external-first

选 **打开外部鱼 JSON · 只读**，挑一个本地 UTF-8 文件，预览发现的结构，勾掉不想露出的分支，然后进入**它自己的** Room。外部快照不会套七系统 ABYSS、不会出现脑镜，也没有领养按钮。

- 对方的来源结构优先：顶层对象变分组，部件和字段保留原名、原顺序、原单位、原值。对方多出来的字段就显示；对方没有的字段在这张图里根本不存在。扁平 JSON 变概览；嵌套对象会变成 分组 → 部件 → 字段 的翻页。
- 排版由实际结构生成。超过 12 组或 48 部件的来源会被**分页，不会静默截断**；每个叶子都能找到，或明确计数为已隐藏/已屏蔽。
- 这是本地快照，不是实时桥。没有 URL 导入、目录扫描、写回、模型调用或内核启动。任意 JSON 的业务语义无法完全推断；预览里可以手动隐藏分支和单位。
- 原有 `window.Fisharium.registerAdapter(...)` 的 v1 / v1.1 / v1.2 / v2 仍可用。v2 `dynamic` 本来就带自己的 groups/parts，不会补 locked 空槽；只有明确声明 v1 / v2 `legacy_15` 时才走七系统皮肤。

---

## 试玩

**快速预览：** <https://raw.githack.com/WLXB-GC7/fisharium/v0.38.3/demo/index.html> —— 钉在 v0.38.3。网络慢就用同一份文件本地跑：

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000 — 加 ?lang=en 是英文界面
```

静态 demo 有全身图、脑镜、五款背景、外部 JSON 自动发现和离线 S1.3 旧版鱼。**真内核白板鱼需要本地 runtime，所以不在静态 demo 里**；请用下面这段开发机启动。

---

## 白板鱼：真正的新生大肥鱼

不是把大脑拿 JS 重写一遍。`fish_runtime` 每步跑的都是原来的 `SimulationRunner`：

| 层 | 跑的是什么 |
|---|---|
| 系统组 | S1 生命底盘 + S2 预测与感知、S3 调制与情感、S4 注意与意识舞台、S5 记忆与自我、S6 动机·价值·行动、S7 社会与成长 |
| 注册插件 | **34 / 34 全部实现**，由九份内核配置装配（`default → w1-calib → w1-ledger → w1-sim → w1-nap → w2 → w3 → w4 → w5`） |
| S1 直装 | 5 个：`s1_homeostasis`、`s1_allostasis`、`s1_circadian`、`s1_stress`、`s1_body_adapter` |
| 产品用语 | 七大组、37 个展示位；运行器实际有 39 个机制入口，因为有些展示位把相关模块合在一起（如语义 + 程序记忆；遗忘 + 重放） |
| 实时步进 | 1 个内核秒一个 tick。`NewbornRuntime.step(1)` 反复步进 180 个 tick，和一次跑 180 tick 的批量状态、非审计事件一致；桥不发明指标 |
| 输入 | `say(text)` 排一条真正的 `CaregiverEvent(caregiver_speech, tokens)` 给 S7 语言输入；`feed()` 排内核自己的喂食事件。二者都不写结果数字 |
| 模型 | 另装、可选、由用户配置。内核自己的 `llm_allowed=false` 原样保留；成功的外部模型回复标成外部模型表达 |

这次重跑了原内核测试：**543 项通过**（44 个测试文件、377 秒）；新建的九补丁运行器报 34 个插件 + 5 个 S1 模块。这不代表每个机制都已校准成熟；它代表这些是真正在跑的程序，不是 37 个占位。

### 开发机启动

内核和 `fish_runtime` 没有放进这个仓库。用环境变量或当前用户的开发配置指向本机私有 checkout：

```powershell
# PowerShell
$env:FISHARIUM_ROOT = "<你的 dfy-runtime 路径>"   # 含 kernel/ 和 fish_runtime/
$env:FISHARIUM_PYTHON = "<你的 python 路径>"
node tools/live-preview.mjs                          # 打印一个 localhost 地址
```

`%USERPROFILE%\.dsh\fisharium-runtime.json` 也可以放同样的两个键（`FISHARIUM_ROOT`、`FISHARIUM_PYTHON`）给 DSH 宿主用。这里只存路径，从不存模型 key，不在仓库里。没有 runtime 时界面会写 **缺少大肥鱼运行时**，不会假装回复。真 DSH 桌面已经实测：**接入你的鱼 → 领养新生大肥鱼 → 开始养育** 后看到 `registry 34/34`、实时 ticks，并通过 host 说一句“你好”让 `tokens_heard 0 → 2`。

![真内核白板鱼在无 key 状态下的开发机预览](docs/preview-whiteboard-036.webp)

这张预览图的聊天回复来自**本地模拟模型**——不暗示发生了付费请求；无 key 的内核状态和入字是真实的。

![继续上次存档的白板鱼](docs/preview-whiteboard-resume-036.webp)

0.36 起白板鱼不是“关掉就没了”：发言/喂食/时钟步之后原子写入完整内核快照（带校验和 + pickle 的单机私有档）。再次打开可以 **继续上次的大肥鱼** 或明确确认 **重新开始一条**；状态、记忆、时钟、听过的词元都接着走。模型 provider 和 key 绝不写入存档，重开需要重新填。

---

## 外部鱼，自动发现

![按它自己的分组渲染的外部鱼快照——没有七系统排版](docs/preview-auto-036.webp)

1. 选 **打开外部鱼 JSON · 只读**，挑一个本地 UTF-8 文件（≤2 MiB、深度 16、1 万叶子）。
2. Fisharium 检查形状、**先过滤**像 Key、token、会话、消息、记忆、地址之类的键和分支；预览会显示分组、部件、可见字段、已隐藏、文本折叠计数。
3. 再勾掉你不想露的东西，进入它自己的 Room / ABYSS。文件路径不持久化；刷新要重新选。
4. 换文件或退出时旧场景立刻移除，旧的迟到结果不覆盖新来源。页面标注 **外部鱼快照 · 只读**。

数字、`0`、`false`、空串、枚举都保留原标签；`null` 是“没给值”，不会点亮任何东西。不是数字的文本可折叠查看，不画成图。这是确定性的本地代码，不是让 LLM 猜你的鱼。隐私匹配可能误拦或漏拦，以本机预览为准。

---

## 大肥鱼数字身体（28 类结构）

在 **ABYSS → 全身 / 3D**：正背、旋转、缩放，点击或从键盘列表选器官、聚焦、按系统隔离、深度剖层滑块。**它不再是写实裸体人体解剖图。** 轮廓是 **大肥鱼体型** 的数字身体——圆胖的 chibi 比例、大头、小短四肢、鲸尾——里面的**肺、心、肝、胃、肠、肾等器官是可以认出来的全息发光线框**（低饱和网格曲面 + 轮廓光，不铺肉色、不放写实医学图谱）。它是和脑镜同一套原生 WebGL 设计语言；WebGL 失败时用同一份结构画科技示意二维剪影 + 键鼠列表。默认收起引线/文字保持干净，悬停或键盘聚焦只标一个，点选用详情区说明。

- **28 类结构 / 35 个可独立选中条目**：大脑、小脑、脑干、脊髓、眼；甲状腺、松果体、肾上腺；心脏、主动脉、下腔静脉；肺、气管、膈肌；食管、肝、胃、胆囊、胰、小肠、大肠、直肠；脾；肾、输尿管、膀胱；上下肢肌群。
- 数据绑定要诚实：**1 类直接读取**（大脑读 S4 工作空间字段）、**4 类机制类比**（松果体 ↔ S1.3 睡眠状态；心脏 ↔ S3.2 arousal；胃 ↔ S1.1 进食需求；肾上腺 ↔ S1.4 应激）、**23 类只有结构示意、不显示数字**。0 保留；缺数据就是缺。
- 它是 **数字生命科技示意**（“数字生命映射 · 科技示意，非临床医学解剖”）。身体不是人体解剖的声称；28 类是科技化身的功能/结构标签，不是手术级解剖，不是医学读数。群友提的八脑区只作灵感；我们没有硬凑第八区。

![大肥鱼数字身体：圆胖鲸尾体型里可辨认的发光器官线框](docs/preview-body-037.webp)

![聚焦心脏：全息线框，不是肉色器官图片](docs/preview-body-heart-037.webp)

这张 28 类全身图目前仍用脑镜的旧状态投影（v1 系列 / legacy_15），还没有接上白板鱼的实时内核流。ABYSS 里的 **脑镜 / Brain lens** 继续保留：七区、37 个子系统节点、15 个器官，拖动/捏合/滚轮、完整键盘导航和 2D 回退。

## 中性毛玻璃的提示词优先接入

![0.38 接入页：一张中性毛玻璃卡，只有一个复制提示词的主操作](docs/preview-onboarding-038.webp)

0.38 的 `接入你的鱼` 第一屏故意做小：一个标题、一句说明、一张中性毛玻璃卡、一个主操作（**复制完整 DSH 提示词**）、折叠的提示词预览和折叠的 **其他方式**。没有星环、双卡、顶部导航、全大写装饰字或赤铜/金色。复制正文来自 `docs/FAN-GROUP-PROMPT.md` 的两条夹线，构建时嵌入，不联网。已有鱼帮助、白板鱼 create/continue、旧版规则鱼和外部 JSON 预览统一成冷灰玻璃表面；旧入口全都还在 **其他方式** 里。原桌面 Room HUD 和背景未动。

## 手机：竖屏视频通话，不再是压扁的桌面

![竖屏手机通话：上方名字/状态、中间大角色、一句字幕、底部圆形控件](docs/preview-mobile-call-038.webp)

窄屏手机点 CALL 会进入独立的全屏竖屏界面：角色大画面、顶部名字/状态和计时、最多一句字幕和底部一排圆形控件；没有 HUD、顶部导航、设置、转屏提示或页面滚动。它沿用桌面同一套 CallView provider、语音队列、字幕和打断状态机；手机和桌面共用下面的动作导演。桌面保留 0.37 的 Room + 右侧玻璃 CALL；无 CALL 时固定 Chromium 比对与上一版逐像素一致。真手机/麦克风/AEC 仍未测。

---

## 原版 Room HUD + 数字生命背景

连接后的 Room 原版排版不动：顶部身份与按钮、左侧数据面板、右侧识别面板、大肥鱼、底部时钟。**只换背景。** 五款本地主题在 **设置 → 数字生命 · 房间与新生鱼** 选，记在 `localStorage`。

| 主题 | 后面是什么 |
|---|---|
| **Crimson Möbius · 赤环莫比乌斯** | 满屏红色科技风莫比乌斯，560 块发光碎片：16 秒循环「呼吸 → 裂解 → 旋涡 → 回卷 → 锁定」，26 条流光——新安装的默认背景 |
| **Deep Orbit · 深蓝轨道** | 深蓝行星弧光、断续轨道、缓行光点 |
| **Bio-01 · 绿色 01** | 暗绿电路底板与低速二进制光雨 |
| **Soft Pulse · 可爱** | 梅粉光晕、半透明糖果泡泡、星芒与爱心 |
| **Neon Grid · 未来赛博朋克** | 青紫光柱、透视网格与下行光标 |

![同一套 Room HUD 后面的五款数字生命背景](docs/preview-themes-035.webp)

**赤环莫比乌斯现在是一条满屏、活着的东西。** 1440×900 的投影带宽约 **1586×760 px（110% 宽、90% 高）**；1920×1032 约 **2114×873 px**；390×844 手机约 **350×930 px（90% 宽、110% 高）**。Room 视觉中心 (50% W, 49% H)，新生鱼育成态 41% H。背景允许一直铺到 HUD 面板底下、铺满屏幕边缘；**HUD 优先**：左右读数区局部压暗，顶部/底部渐变压暗标题与时钟，只让中央带面亮，HUD 布局/字号/角色/时钟都不动。

带面由 **560 个独立碎片**（112 排 × 5 段不等宽分区；竖屏 400，缩略图 144）拼成，每片有厚度边、发光切缝、内部导线与金属反光。组装态仍是单侧莫比乌斯带：中心线 `(cos u, 0.38 sin 2u, sin u)` + `u/2` 截面旋转（`P(u+2π,v)=P(u,−v)`）；切口由种子 4027 固定，16 秒编排：**0–8.5 秒组装呼吸与持续流光 → 8.5–11.1 秒两道裂缝推进、碎片错峰脱离 → 11.1–12.55 秒在旋涡里悬浮翻面 → 12.55–15.05 秒沿弧线回卷吸附 → 15.05–16 秒锁定闪光与椭圆冲击波**，然后循环。组装/拆散两态都有 26 条光迹持续穿梭、逐片高光、缓慢镜头进动与呼吸；不是静止环上几个点。

![赤环莫比乌斯六阶段：组装、裂解、旋涡、回卷、锁定、流光](docs/preview-mobius-motion-035.webp)

五款全是本地 Canvas/CSS：无外部图片、无 CDN；退在可读性暗纱后，页面隐藏或在 ABYSS 时停绘，DPR≤1.5，减动时静态。旧版新生鱼也共用这套背景，八边形背板已经去掉。已保存的旧主题选择保留；`mobius` 只作为新安装或无效设置的默认。慢机器上，莫比乌斯主题在锁定前 7.5 秒内自适应降到约 52 万像素 / 360 片 / 16 条光迹（保留全部阶段），重新挂载或减动恢复高清。SwiftShader Chromium 拆解段实测 24–26fps，这不是硬件 GPU 的声称。

---

## 七个系统

| # | 系统 | 展示什么 |
|---|---|---|
| 1 | **生命底盘** | 精力、昼夜相位、睡压与睡眠门、应激负荷 |
| 2 | **预测与感知** | 感觉编码、预测误差、世界模型、新奇性 |
| 3 | **调制与情感** | 调质、核心情感、情绪片段、心境调节 |
| 4 | **注意与意识舞台** | 显著性竞争、注意控制、全局工作空间 |
| 5 | **记忆与自我** | 工作记忆、情景与语义记忆、自我模型 |
| 6 | **动机·价值·行动** | 需求、奖赏预测、目标、价值权衡、行动 |
| 7 | **社会与成长** | 依恋、共同调节、心智理论、可塑性、发展 |

它们是**软件状态维度**，不是“AI 有人类感受或意识”的科学断言。状态契约覆盖 v1、v1.1、v1.2 和 v2（动态解剖 + 历史）。

---

## 在 DeepSeek Harness 里安装

要求 DeepSeek Harness `0.3.0-rc.4` 或更新；`dsh-fisharium` 是 DSH 插件包（bundle）。

1. 下载/clone 本仓库，或用 DSH 插件管理器安装。
2. 启用 **dsh-fisharium**；侧栏会出现 **鱼境**。
3. 白板鱼额外需要 `FISHARIUM_ROOT` / `FISHARIUM_PYTHON`（或上面的用户配置文件）指向本机 runtime；普通 Room、背景、ABYSS、脑镜/全身图和外部 JSON 模式不需要它。

想让 AI 代你装？可用简版 [docs/AI-INSTALL.md](docs/AI-INSTALL.md)，或直接发粉丝群的完整版教程 [docs/FAN-GROUP-PROMPT.md](docs/FAN-GROUP-PROMPT.md)（含已有鱼/没鱼、key 与隐私、验收清单）。Breeze Blue 声音 / 语音接入见 [docs/BREEZE-BLUE.md](docs/BREEZE-BLUE.md)。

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

浏览器测试在 `tools/test-*-browser.py`（Playwright/Chromium）。`node tools/test-live.mjs` 用真 Python + 真内核 + 模拟 HTTPS provider；`test-live-browser.py` 覆盖无 key 和已配置的界面。DSH 桌面桥的同源处理已经在开发机上实测——边界见 [SECURITY.md](SECURITY.md)。

---

## 接自己的鱼

快路：通过界面选一个本地 JSON 快照（不用写代码）。需要实时来源的，在 DSH 客户端插件里注册只读 adapter：

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: '我的鱼 · 只读',
  capability: 'fisharium.state.v1.2',
  read: async () => myState, // 通过校验的 FishariumState 快照
})

// 或者你自己的 groups / parts 的 v2 dynamic 快照：
// capability: 'fisharium.state.v2'
```

- 契约：[STATE_CONTRACT.md](STATE_CONTRACT.md) — v1 / v1.1 / v1.2 / v2。任意鱼推荐 v2 `dynamic`。
- 可选通话接口：[CALL_CONTRACT.md](CALL_CONTRACT.md)。
- 经过校验的样例：[`fixtures/`](fixtures/)。
- 状态只读；任意 HTML、URL、颜色都进不来。
- 外部鱼永不启动我们的内核、领养流程或模型调用。缺字段隐藏或“未给值”，不拿七系统词汇来补。

---

## 0.38.3 的新东西

- **接通时大肥鱼向前走近，不再往后退。** 桌面 CALL 点击接通后，用全身 `idleBreath` 素材在 1.65 秒内分三步前移放大 18%（合成 0.96→1.1328，带轻微移重和起伏），全程双脚可见，最后停在全身体态。收起、展开、重连、刷新都不重播，挂断回到待机。**这是全身素材的 CSS 位移/缩放，不是逐腿步行视频，也不是口型。**
- 旧 `.in-call` 缩小、残留的近景/approach/bust 片段和过期过渡回调不再抢占接通状态。摄像头单独的 `roomSeen` 靠近、手机竖屏近景、减少动态、动作导演和圆润 CALL 面板保持不变。
- 验证：主检查 **963/0**，`npm test` 全链、CRLF 干净副本 963/0、CALL 浏览器、AudioWorklet、动作导演、手机、newborn、五主题通过。连续帧证据 `screens/call-041/`（1440：54 帧；1631：38 帧；宽度单调 0.96→1.1328，无胸像/退场/脚部裁切）。真实 DSH 真人通话与 GitHub 全新 clone 验收由 Lead 另测。

## 0.38.1 的新东西

_0.38.2 只修 CI 断言，没有外观或行为变化，功能同 0.38.1。_

- **桌面 CALL 不再把角色裁成半身。** 0.36 起把“通话已接通”也算作靠近，画面就切成胸像、下面空掉。0.38.1 只有摄像头真的看到人时才靠近；接通、收起、展开都保持全身。听/说反馈和动作导演改用全身素材（`teary` 等仅近景动作跳过），冷却、叠化和真实播完才触发的规则不变。
- **25 号的圆润 CALL 玻璃回来了。** 保留 0.38 的右栏尺寸和全部控件，换成 24px 面板圆角、乳白透明玻璃渐变、白边内高光、胶囊状态/输入/按钮（≥44px 触控）和 9px 圆角选择框。手机竖屏通话不受影响。
- 验证：主检查 **962/0**；`npm test`、CALL 浏览器、AudioWorklet、动作导演、新生鱼和主题回归通过。证据 `screens/call-039/`（前/后对照、1440/1631/1920/1024、听/说/挥手/idle）。真 DSH 实时通话未复测，截图为 mock provider。

## 0.38 更新

- **做减法，不是再换皮。** `接入你的鱼` 第一屏改成提示词优先、只有一个主操作，其他路径收进折叠。其余 onboarding / 预览 / 白板 create 页面统一为中性冷灰毛玻璃 + 少量系统蓝。0.36 的赤红/赤铜色退场，也没有回到大片浅蓝底。桌面 Room 冻结。
- **手机竖屏通话。** 窄屏点 CALL 进入独立竖屏：大角色视频、紧凑的名字/状态、最多一句字幕、底部 ≥44px 圆按钮，无 HUD/导航/设置/滚动，不再要求横屏。只有桌面/宽屏仍保留原来较密的 Room 布局。
- **连续优先的通话动作导演。** 16 段无声视频统一在 `src/call-clips.js` 清单：4 个近景通话循环 + 一组全身动作镜头。CallProvider 可发可选 `action { id }`；没有显式意图时只做高置信短句推断（8 个白名单动作：wave、happy、eat、sleep、uneasy、teary、explore、seek；否定/疑问/多动作直接跳过）。动作**只在真实语音队列自然播完后**放出，说话/聆听中不切；每轮最多一个，冷却 1.6 秒；全身动作沿用原有双缓冲 400ms 叠化，真实 `ended` 后回 `bust_idle_01`；减动不自动播。它是受控状态导演，**不是口型同步、不是情绪识别、不是服务端真流式**。
- 测试：主 **953/0**；完整 npm tests、call 浏览器 + AudioWorklet + clean-UI + 像素对比、新的 Chromium 动作采样（134 帧过渡，无双播/黑帧）、五主题、新生鱼、body、discover、live 全过。见 `CODEX_038_CLEAN_UI.md`、`CODEX_038_ACTION_DIRECTOR.md`；`screens/call-038-actions/` 有 4 张动作样本。

![语音播完后的全身动作镜头](docs/preview-action-038.webp)

## 0.37 更新

- **桌面 CALL 回右侧毛玻璃窗**：0.36 居中通话条不符合你要的右空位。现在桌面（≥1024×521）CALL 展开为一扇紧凑的**右侧毛玻璃通话窗**，字幕也在窗内，不挡大肥鱼、左 HUD 和时钟；收起不占中轴。1440 / 1920 / 1280 / 1024 四档已量边界；手机横屏仍底部居中、竖屏照旧。通话 P0 的行为、音频队列和连续语音 VAD 没动。
- **大肥鱼科技身体的器官重新看得见了**：0.36 那批过度抽象的六边形/电路块，换回**可辨认的线框器官**（肺、心、肝、胃、肠、肾……），仍在圆胖鲸尾轮廓里；保留深色全息科技调性，但没有肉色、血、写实纹理。默认隐藏引线免得乱，悬停/键盘聚焦只标一个，点选看详情。28 类 / 35 条、1 direct + 4 analogy + 23 structure-only 绑定不变；正背、缩放、系统隔离、剖层和 2D 回退都在。
- 验证：主检查 **960/0**，完整 `npm test`、call 浏览器 + AudioWorklet 合成、body 浏览器（WebGL＋2D）、newborn 回归通过；`CODEX_CALL_ORGAN_037.md` 记录了断言与 24 张截图。真机通话仍未测。

![桌面 CALL 回到右侧毛玻璃窗，人物和 HUD 留有空位](docs/preview-call-037.webp)

## 0.36 更新

- **白板鱼自动存档 / 续养**：每次动作/时钟步原子保存完整 `NewbornRuntime` 快照（seed、时钟、34 注册 + 5 S1 模块、事件总线、记忆、tokens）到 `~/.dsh/fisharium/newborn-v1.pkl`（校验和，已验证）。重开选 `继续上次的大肥鱼` 续；`重新开始一条` 需显式确认，不会误覆盖旧鱼。损坏存档被留下并明确提示。key、provider 配置、模型回复不入档；离线时间暂停；暂无多档/云同步。
- **科技风重做，去掉浅蓝丑鱼**：接入/已有鱼/新生/白板/旧版流程改成深石墨 + 赤红/铜金；`newborn.svg` 和所有 `MEDIA.newborn` 图从构建移除。`ABYSS → 全身 / 3D` 改成 **大肥鱼数字身体**：圆胖鲸尾轮廓 + 全息科技器官模块，28 类 / 35 条、1 direct + 4 analogy + 23 structure-only 数据绑定不变，不是肉色写实器官。手机横屏用电脑比例 Room，竖屏出转屏引导。
- **通话 P0：连续语音 + 原 Room 的镜头靠近**。CALL 不再另开舞台，而是在原 Room 展开：approach → `bust_idle`，正在听 → `bust_listen`，真实未静音播报 → `bust_speak`，挂断 → withdraw。配套更新的可选蓝尾桥加了主动开启的**连续语音**（AudioWorklet 能量 VAD、300ms 预卷、约 720ms 静音收尾、15s 强切、16k WAV 走原 voice-input 再进同一聊天；思考/播报时闭麦；队列真实 `ended` 后自动续听；可手动打断）。加入真实输入/输出 RMS、手动本机摄像头单帧、实时字幕、≥44px 触控。**仍是 P0 半双工**：没有自动 barge-in、流式 ASR/TTS、自动重连、远端视频或口型，真麦/扬声器/AEC/时延未测。见 `CODEX_CALL_P0_01.md`、[CALL_CONTRACT.md](CALL_CONTRACT.md)。
- 测试：主检查 **959**（旧 call 测试合并），Python IPC **13** 项（两次强杀恢复、tokens 4→6→8→12），live host 重启/续养、Chromium 继续/重开、call PCM/AudioWorklet/browser、桥 voice-input、两个外部适配器全过；client/demo 重建。

![原 Room 里的模拟通话：角色近景、真实电平细条、字幕和通话按钮](docs/preview-call-036.webp)

*该截图用内置 mock 通话提供者（画面有 MOCK 标记），不是真模型通话；真路线是可选蓝尾桥。听/说/横竖屏/无摄像头证据在 `screens/call-p0/`。*

## 0.35 更新

- **赤环莫比乌斯 V2：满屏碎片循环**：0.34 的环太静了。现在 560 块发光碎片拼成单侧莫比乌斯带，守住 26 条流光，8.5 秒开始拆开，11.1 秒旋涡，15.05 秒回卷锁定，16 秒循环；满屏（桌面宽 110% / 手机高 110%），局部暗纱保 HUD 可读。`mobius` 主题 id 与新安装默认不变，旧已保存选择不覆盖。图：`docs/preview-hud-035.webp`、`preview-mobius-035.webp`、`preview-mobius-motion-035.webp`、`preview-themes-035.webp`。
- 主检查更新为 **987**；五主题 Chromium 回归（相位时序、HUD 边界、持久化、手机、动效、睡眠）通过，discover/body/live/脑镜不回归。证据见 `CODEX_RED_MOBIUS_02.md` 和 `screens/red-mobius-v2/`。

## 0.33 更新

- **白板鱼垂直切片**：领养新生大肥鱼真的启动 34/34 + 5 模块的内核；host 管理的 Python bridge；用户自带模型 provider；真的 `say` / `feed`；旧 S1.3 鱼降为旧版。开发预览需要本地 runtime。
- **External-first 自动快照**：任意本地 JSON → 隐私预览 → 自己的 groups/parts → 自己的 Room/ABYSS；没有七系统皮肤；分页、已隐藏字段、文本/拒绝计数都做了。
- **全身图**：28 类 / 35 条目，1 直接 + 4 类比 + 23 结构示意；WebGL + 2D 回退；键盘列表。
- **隐私处理**：optional 参考桥不再带作者默认本机路径；之后提交使用 GitHub noreply 身份。详见下。
- **测试**：976 项主检查加上 `test-live`、`test-discover`、`test-body`、`test-newborn`、`test-pelagic`，以及白板鱼、自动快照、全身图、脑镜、四主题、旧版新生鱼的 Chromium 场景。完整历史：[CHANGELOG.md](CHANGELOG.md)。

---

## 隐私与边界

- 普通 Room / ABYSS / 脑镜 / 全身图 / 外部 JSON 路径不发外部网络请求。外部 JSON 只在本地页面内存里，不上传、不写回。
- **白板鱼**是例外：你配置 provider 后，它把你的一句话和一小段公开状态摘要发给你选的 HTTPS 服务商。不向模型发送 key、记忆记录或文件路径。key 只在宿主进程内存中、本次会话有效；浏览器存储、响应、日志、Python 进程都拿不到。
- 这需要可信的单用户桌面环境。它不防同源恶意代码、浏览器扩展或开发者工具；不要在共享的不信任机器上用。
- 白板鱼会把内核快照**自动保存**到 `~/.dsh/fisharium/newborn-v1.pkl`（单档、校验和、原子替换）。重开可继续；文件可能含听过的词元，请保护用户目录；**切勿导入不可信存档**（pickle 反序列化可执行代码）。模型 provider/key/回复不在存档里；离线时间暂停。旧 S1.3 规则鱼仍只在 `fisharium.newborn.v1` 里存规则状态。
- 声音、麦克风、摄像头仍是可选的外部桥，不会被偷偷打开。`optional/` 的参考桥是本地示例，不是通用包。
- 仓库没有 API key、token 或私钥。我们找到并删除了 optional 桥里的作者本机默认路径；公共历史里仍有旧提交作者邮箱。optional 里的支持二维码是**微信收款码（自愿支持）**，不是凭据。

---

## 致谢与许可

原创代码、文案与图标：**MIT**，Copyright (c) 2026 WLXB-GC7。第三方素材保留各自许可（见 `assets/licenses/` 与 [LICENSE](LICENSE)）。脑镜与全身图都是本地程序化几何，没有打包任何第三方人体模型。7×37 内核实现属于私有的大肥鱼项目，不在这个 MIT 包里。

**教它一个暗号，然后潜入内里。**
