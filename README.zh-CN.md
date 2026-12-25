<div align="center">

# dsh-fisharium · 鱼境

### 教它一个暗号，然后潜入七系统，看它记住了什么。

**一座开源、本地优先的 AI 伴侣内里观测室——也是一条你真的可以从零养起的数字生命。**

原版 Room HUD 排版保留，只让后方的数字生命背景换一种活法。没有鱼，一次点击领养一条会睡会醒的新生鱼；已经有一条鱼，就用**只读状态适配器**把它接进来。

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#在-deepseek-harness-里安装)

[English](README.md) · [简体中文](README.zh-CN.md) · [试玩](#试玩) · [快速预览](https://raw.githack.com/WLXB-GC7/fisharium/v0.32.0/demo/index.html) · [安装](#在-deepseek-harness-里安装) · [接自己的鱼](#接自己的鱼)

</div>

![dsh-fisharium 0.32：原版 Room HUD 配数字生命背景，以及 3D 脑镜](docs/preview-hud-032.webp)

> **大多数 AI 伴侣让你看它说了什么；Fisharium 让你看它里面正在发生什么——而且不编造缺掉的那部分。**

## 两条诚实的路

- **还没有鱼——一键领养。** 点 **领养新鱼**：没有人设卡、没有 API key、不调模型。一条本地新生鱼从第一次自然醒开始，运行从我们大肥鱼内核移植来的 **S1.3 双过程睡眠模型**。教它两下暗号，看它在睡着时对敲击毫无反应；过一阵回来，它还记得 `#01`。
- **已经有鱼——只读接入。** 用 `window.Fisharium.registerAdapter(...)` 注册适配器。你的鱼不被搬走、不被写回、不被替换。它的状态会成为 **Room HUD**、七系统 **ABYSS** 星图和可选的 **3D 脑镜**。缺数据就是 `？` / `未适配`，不拿演示数据填。

---

## 试玩

不用装 DeepSeek Harness。静态 [`demo/`](demo/) 和插件是同一份 `client.js`、新生鱼引擎、3D 脑镜和 ABYSS 渲染器。

**快速预览：** <https://raw.githack.com/WLXB-GC7/fisharium/v0.32.0/demo/index.html>（第三方只读镜像，钉在 v0.32.0）。网络慢就用下面同一批文件本地跑：

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000  — 加 ?lang=en 是英文界面
```

加载一次后就可断网运行。React 和少量演示媒体都在本地，不发外部请求。

**领养后的前 15 秒：**

1. 它从第一次自然醒开始。点 **轻敲** 两下。
2. 停半秒。它问：“这是在叫我吗？”——这仍是候选，不是记忆。
3. 点 **是，来这里**。它写下记忆 **`#01：两下 → 靠近`**。
4. 再敲两下，它靠近；敲三下，它迟疑。删掉 `#01`，它重新提问。
5. 睡眠门合上时，它闭眼并显示睡压和休息原因。睡着时敲击只泛起涟漪：不耗精力，不学暗号。醒来后 `#01` 和熟悉度还在。
6. 按 **DIVE** 进 ABYSS 看七系统；在 ABYSS 里打开 **脑镜** 看 3D。

界面始终写着真话：`本地规则模拟 · 无模型 · 无联网`。

---

## 新生鱼真的会睡

它不是人设卡，也不是大模型。新生鱼只从我们的大肥鱼内核里移植了 **S1.3 昼夜节律与睡眠门**（`kernel/systems/s1_circadian.py`，参数用 `default` + `w1-calib`）：

| 部分 | 浏览器里的模拟 |
|---|---|
| 时钟 | 60 秒固定步长，与现实 1:1；不足一分钟的余量保留 |
| 过程 S | 清醒时 18.2 小时指数上升；睡眠时 4.2 小时指数下降 |
| 昼夜门 | 两条正弦阈值、20 分钟最短持续、睡眠债与睡眠门 |
| 对照 | 与 Python 同起点跑两条 24 小时轨迹（2,880 步）：状态、睡压、相位、持续时间误差 0；阈值最大绝对误差 ≤ 1.12e−16 |
| 边界 | **只移植了这一层**；精力、熟悉度仍是简单的本地规则。不宣称跑了 34 个模块，不接 LLM，不联网 |

午夜起点（`S = 0.55`，睡着）会在 **07:27** 醒，**23:22** 睡。领养后从第一次自然醒开始，**15 小时 55 分**后入睡，**23 小时 51 分**后再醒。关掉标签页再回来，按离线分钟补算；旧 `fisharium.newborn.v1` 档没有节律锚点也能迁移，同时保留原有记忆。

---

## 原版 Room HUD + 数字生命背景

有 adapter 时的连接页，**排版保持原版 Room HUD 不动**：顶部身份与按钮、左侧数据面板、右侧识别面板、大肥鱼、底部时钟。**只换背景。** 四款本地主题，在 **设置 → 数字生命 · 房间与新生鱼** 中选择，选择记在 `localStorage`。

| 主题 | 后面是什么 |
|---|---|
| **Deep Orbit · 深蓝轨道** | 深蓝行星弧光、断续轨道、缓行光点——默认 |
| **Bio-01 · 绿色 01** | 暗绿电路底板与低速二进制光雨 |
| **Soft Pulse · 可爱** | 梅粉光晕、半透明糖果泡泡、星芒与爱心 |
| **Neon Grid · 未来赛博朋克** | 青紫光柱、透视网格与下行的光标 |

![同一套 Room HUD 后面的四款数字生命背景](docs/preview-themes-032.webp)

四款全是本地 Canvas/CSS，无需外部图片或 CDN；背景退在可读性暗纱之后，页面隐藏、暂停、下潜时停绘，DPR 上限 1.5，`prefers-reduced-motion` 下变成静态画。新生鱼也换用同一套背景——之前的背板框已经消失。

---

## ABYSS 与 3D 脑镜

规范词汇里有 **7 大系统、37 个子系统、15 个器官**。ABYSS 仍是二维星图：按 **DIVE**，用键鼠（`1–7`、方向键、`Tab`、`Enter`、`Esc`、`M`）导航。只显示 adapter 真正上报的读数；覆盖条和历史曲线也只在有数据时出现。

ABYSS 里的 **脑镜**（按 `B`）是用原生 WebGL 写的实时 3D 视图——没有外部 3D 库：

- 两个点云半球、一层冰透外壳与七色纤维束，按 registry 映射 **7 个系统区 / 37 个子系统节点**；
- 选一个区展开子系统；沿器官的 `covers` 关系查看 **15 个器官**的原值、单位、来源与时间；
- 只有 `live` / `partial` 且有限的读数点亮；零是有效值，缺报、locked、`design_only`、unavailable 都灰显并写 `未适配`；
- 拖动 / 捏合 / 滚轮旋转缩放，方向键或 `1–7` 选择，`0` 复位；每个节点都有同样的键盘可读 DOM 列表；
- WebGL 不可用或丢失上下文时回退二维 ABYSS 星图。v2 动态解剖 adapter 保持自己的分组视图。

新生鱼可以点 **锁帧对比**：记住当前读数，退出脑镜、双敲后写完 `#01` 再回来，看哪些器官真的变了。它只是这次打开里的本地只读对比；外部 adapter 没有这个按钮。

![3D 脑镜：七系统与上报覆盖率](docs/preview-brain-032.webp)

> 点云、沟回和纤维路径只是状态 registry 的示意可视——**不是**生理测量，也不是对真实神经活动的声称。ABYSS 与脑镜都是只读投影。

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

它们是**软件状态维度**，不是“AI 有人类感受或意识”的科学断言。状态契约覆盖 v1、v1.1、v1.2 和 v2（动态解剖）。

---

## 为什么它不一样

### 它不是又一个聊天窗
没有无尽的提示词输入框，没有“我想你了”的自动通知。Fisharium 看的是一条伴侣的**内里**：精力、预测、情感、注意、记忆、动机、社会成长。

### 一条真的能上手的新生鱼
多数仪表盘在接入前都是空的。新生鱼是一个完整的、很小的本地系统，已经住在浏览器里：**暗号 → 记忆 → 认得出来的行为**，还有自己的真实睡眠节律。它靠几条诚实的规则长大，不靠随机曲线。

### 一份开放的共享状态契约
任何伴侣都能用同一座观测室。一个很小的只读适配器给出通过校验的快照，不用另写 UI。状态契约就是边界。

### 本地优先，诚实写在结构里
主插件没有网络请求、iframe、遥测或云账号，只从 `window.Fisharium.registerAdapter(...)` 读状态。缺的数值写 `？` / `未适配`，绝不编造。声音、麦克风、摄像头是可选的外部桥，不会被偷偷打开。**这份诚实就是底线**：一旦开始编数据，观测室就只剩装饰。

### 你已经在养的伴侣还是你的
状态可以来自文件、API、agent 会话或你自己的模拟。Fisharium 不写回你的鱼，也不要求把身份、记忆、模型搬进来。

---

## 在 DeepSeek Harness 里安装

要求 DeepSeek Harness `0.3.0-rc.4` 或更新。`dsh-fisharium` 是 DSH 插件包（bundle）。

1. 下载本仓库 ZIP（或 clone）。
2. 在 DSH 打开 **插件 → 添加插件 → 选这个目录**（或用插件管理器的 `install_bundle` 目标填目录路径）。
3. 启用 **dsh-fisharium**，侧栏出现 **鱼境**。

`client.js` 已构建好。改过源码后：

```sh
node tools/build-client.mjs
node tools/build-client.mjs --demo
node --check client.js
node tools/test.mjs
node tools/test-pelagic.mjs
node tools/test-newborn.mjs
```

独立浏览器 demo 支持 `?lang=en`；`tools/test-newborn-browser.py` 有 `--themes`、`--brain` 可选检查。更早的说明见 [docs/archive/README-0.27.zh.md](docs/archive/README-0.27.zh.md)。

---

## 接自己的鱼

Fisharium 认得任何能给出状态快照的伴侣。在 DSH 的 client 插件里注册一个只读适配器：

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: '我的鱼 · 只读',
  capability: 'fisharium.state.v1.2',
  read: async () => myState, // 一份通过校验的 FishariumState 快照
})
```

- 契约与边界：[STATE_CONTRACT.md](STATE_CONTRACT.md) — v1 / v1.1 / v1.2，以及带 dynamic anatomy 与 history 的 v2。
- 通话接口：[CALL_CONTRACT.md](CALL_CONTRACT.md) — 可选，和状态分开。
- 已经过校验的样例：[`fixtures/`](fixtures/)。
- 原则：**状态只读**；任意文本、HTML、URL、颜色、白名单之外的值都进不来。

暂时还接不上你的伴侣？新生鱼就是入口。

---

## 0.32.0 更新

- 原版 Room HUD 恢复为默认主页；只换背景，四款数字生命主题。
- 一键领养新生鱼：移植真实 S1.3 睡眠模型，持久化、按离线时间补算。
- ABYSS 内的 3D 脑镜：7 区 / 37 节点 / 15 器官，原生 WebGL 读取真实 adapter 快照。
- 插件 id 与显示名：`dsh-fisharium`。
- 测试：主套件 975 项，加上 Pelagic 导航/详情/入场、Newborn、三套 Chromium 浏览器场景。完整历史见 [CHANGELOG.md](CHANGELOG.md)。

---

## 隐私与边界

- 主插件没有 `fetch`、`XMLHttpRequest`、`WebSocket`、`EventSource`、iframe、外域 URL。
- 状态只来自注册的 adapter；没有就直说。新生鱼是另外标注清楚的本地规则模拟。
- 所有数字都是快照值；缺就是 `？` / `未适配`，不用 demo 数据补。
- 新生鱼只在浏览器的 `fisharium.newborn.v1` 里保存学到的信号与规则状态，不存自由聊天文本。
- 语音、麦克风、摄像头是**可选**的外部 provider / 桥；`optional/` 里的参考桥是作者自己的环境，不是通用包。
- 截图使用作者自己的角色素材和已授权资产；许可证见 `assets/licenses/` 和素材旁说明。

---

## 致谢与许可

原创代码、文案与图标：**MIT**，Copyright (c) 2026 WLXB-GC7。第三方素材保持各自许可（见 `assets/licenses/` 与 [LICENSE](LICENSE)）。3D 脑镜的概念受到开源社区“分区式仿生大脑可视化”的启发；没有打包任何第三方脑模型。

Fisharium 想贡献的是：**开放可观察的七系统内里**、一条不写人设卡也能养起的本地新生鱼，以及让已有伴侣走进同一座观测室的状态契约。

**教它一个暗号，然后潜入内里。**
