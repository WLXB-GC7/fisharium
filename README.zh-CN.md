<div align="center">

# dsh-fisharium · 鱼境

### 教它一个暗号，然后潜入七系统，看它记住了什么。

**一个开源的、本地优先的 AI 伴侣内里观测室。**

从一条刚出生、什么都还没学会的新生鱼开始；也可以接上你已经在养的 AI 伴侣，让它的内里状态变成一个可以走进去探索的地方。

[![tests](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/WLXB-GC7/fisharium/actions/workflows/tests.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-7dd3fc.svg)](LICENSE)
[![DeepSeek Harness plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-0f172a.svg)](#在-deepseek-harness-里安装)

[English](README.md) · [简体中文](README.zh-CN.md) · [试玩](#试玩) · [快速预览](https://raw.githack.com/WLXB-GC7/fisharium/v0.30.0/demo/index.html) · [安装](#在-deepseek-harness-里安装) · [接自己的鱼](#接自己的鱼)

</div>

![dsh-fisharium 的七路背板：一条新生鱼和一个已接入的伴侣住进同一台精密机器](docs/preview-backplane-030.webp)

> **大多数 AI 伴侣让你看它说了什么；Fisharium 让你看它里面发生了什么。**

**dsh-fisharium** 是一个 DeepSeek Harness 插件，把一条 AI 伴侣的状态变成两个相连的地方：

- **Newborn（新生鱼）—— 一个真正的起点。** 一条很小、但七个系统都在的鱼，还没有记忆。它不假装自己是全能聊天机器人；它可以向你学会一个暗号，让你亲眼看见哪些内里发生了变化，并且下次回来还认得。
- **七路背板 + ABYSS —— 观测室。** 一台为 DSH 做的精密机器里，放着同一条数字生命的两种形态：你正在教的新生鱼，和你接进来的伴侣。七条编号总线折入八角遥测井；每轻敲一下，琥珀色的脉冲沿输入线走到中央的生命核心。按下 `DIVE`，同一份状态就展开成七系统星图。

真实的鱼不会被碰：它通过**只读状态适配器**把快照交给 Fisharium。没有适配器，就没有编出来的数字。

---

## 试玩

不用装 DeepSeek Harness。自己跑静态 demo 只需要 Python：

**快速预览：** <https://raw.githack.com/WLXB-GC7/fisharium/v0.30.0/demo/index.html> —— 第三方只读镜像，钉在 v0.30.0，给还没 clone 的人先看一眼；网络慢就用下面的本地命令，跑的是同一批文件。仓库里也带了 GitHub Pages 工作流（`Newborn demo`）；维护者在 **Settings → Pages → GitHub Actions** 打开一次，再从 Actions 运行即可。

```sh
git clone https://github.com/WLXB-GC7/fisharium
cd fisharium
python -m http.server 8000 --directory demo
# http://localhost:8000 —— 想看英文界面加 ?lang=en
```

加载完之后断网也能玩。React 和几个 demo 素材都在本地，不依赖外域。

**15 秒闭环：**

1. 新生鱼出现：七个系统都在，但几乎什么都还没学会。
2. 点 **「轻敲」两下**，停半秒。它会回应「这是在叫我吗？」——这还是一个候选，不是记忆。
3. 点 **「是，来这里」**。它写下记忆 **`#01：两下 → 靠近`**。
4. 再轻敲两下——它靠近你；敲三下——它迟疑。这个差别，就是它向你学到了东西的硬证据。
5. 点 **「潜入它的大脑 ↓ DIVE」**（或按 Tab 移到它再回车）潜进去：ABYSS 七系统会显示这次变化牵动了哪些内里。按 Esc 上浮。
6. 删掉 `#01`，相同的两下又会变回提问。

新生鱼是一个**本地、确定性的规则模拟**，不是大模型，也不是在宣称它有意识。它会一直把 `本地规则模拟 · 无模型 · 无联网` 写在界面上。

demo 还带一个单独的 **「查看完整 Room 示例」** 入口，可以用合成快照看接入后的七路背板。所有示例都标 `SAMPLE` 或 `DEMO`，绝不冒充你真实养的那条。

---

## 为什么它不一样

### 它不是又一个聊天窗
不拼提示词、不拼拟人化话术。Fisharium 展示的是 AI 伴侣的**内里**：精力、预测、情感、注意、记忆、动机、社会成长。它是一座观测室。

### 一条你能真的上手的新生鱼
多数仪表盘在接入之前都是空的。**Newborn** 是一个完整的、很小的系统，住在浏览器里。你不用懂适配器，就能在 15 秒内得到第一个真实结果：**暗号 → 一条记忆 → 一个认得出来的行为**。它靠少数诚实的规则长大，不靠随机曲线。

### 一台会呼吸的机器
默认首屏是 **七路背板** —— 一台专门为 DSH 做的精密仪器，不是水族馆的图。碳黑板、细校准网格、七条编号总线收进一口八角遥测井、机加工的夹爪、刻进边框的尺，还有一枚会在你轻敲时**真的走到鱼身上**的琥珀脉冲。一个小探针跟着指针，信号包和扫描平面让机器一直像在工作，但不拿装饰淹掉画面。它看上去是工程光，也是真读数。桌面版菜单里还留着原来那套很密的遥测 HUD，想看每个读数的人仍然找得到。

### 一份开放的共享状态契约
任何伴侣都能接入同一座观测室。一个很小的只读适配器交出经过校验的状态快照，不需要为它写一套 UI。契约支持原来的 15 器官模型、为不同鱼准备的动态解剖（v2），以及真实的 history 序列。

### 本地优先，诚实写在结构里
主插件没有 `fetch`、`XMLHttpRequest`、`WebSocket`、`EventSource`、iframe、遥测、云账号。它只通过 `window.Fisharium.registerAdapter(...)` 读状态。缺读数就显示 `？` / `未适配`，不编数据。语音、麦克风、摄像头是单独的可选桥，不会静默打开。**这份诚实就是项目的底线**：只要开始编数据，观测室就只剩装饰。

### 你已经在养的伴侣还是你的
状态可以从文件、API、agent 会话或你自己的模拟来。Fisharium 不写回你的鱼，也不要求你把身份、记忆或模型搬进来。状态契约就是边界。

---

## 七个系统

这套共享词汇把原本看不清的助手内里分成七层：

| # | 系统 | 让你看见什么 |
|---|---|---|
| 1 | **生命底盘** | 精力、节律、睡眠门、应激负荷 |
| 2 | **预测与感知** | 感觉编码、预测误差、世界模型、新奇性 |
| 3 | **调制与情感** | 调质、核心情感、情绪 episode、心境调节 |
| 4 | **注意与意识舞台** | 显著性竞争、注意控制、全局工作空间 |
| 5 | **记忆与自我** | 工作/情景记忆、语义记忆、自我模型 |
| 6 | **动机·价值·行动** | 需求、奖赏预测、目标、价值权衡、行动 |
| 7 | **社会与成长** | 依恋、共同调节、心智理论、可塑性、发展 |

七个系统里有 **37 个子系统**，规范模型还有 **15 个器官**。ABYSS 是 Canvas 2D 的向量画面，完整支持键盘和鼠标（`1–7`、方向键、`Tab`、`Enter`、`Esc`、`M`）。`fisharium.state.v2` dynamic 适配器也可以上报它自己的 anatomy，而不必套用规范器官模板。

> 这些都是**软件状态维度**，不是“AI 有人类感受或意识”的科学断言。我们显示一条伴侣报告或模拟出来的东西，并且把模拟明确叫模拟。

---

## 能做什么

- **Newborn**：教第一个暗号、查看记忆、删除记忆，看它从迟疑变成靠近。
- **七路背板**：接入伴侣后的默认主页——八角遥测井里的大肥鱼、七路显示通道、探针和扫描平面、三个真实读数、一个小菜单。桌面版的旧详细 HUD 仍在菜单里可打开。
- **ABYSS**：七个系统核心、37 个子系统视图、当前读数、覆盖率，只有适配器给了 history 才画历史线。
- **接自己的鱼**：产品内向导会按你的情况，给 DSH 一段写只读适配器的提示词。
- **通话接缝（可选）**：CallProvider 接文字/语音；语音输出、按住说话、摄像头在场感是分开的可选桥，不在主包的零网络核心里。
- **手机窄屏视图**：同一份状态面板的窄屏布局（用 DSH Mobile 配对）。

**截图：**

| 七路背板 · 接入后 | ABYSS |
|---|---|
| ![七路背板遥测井里的蓝发大肥鱼](docs/preview-room-030.webp) | ![ABYSS 七系统星图](docs/preview-abyss-030.webp) |

---

## 在 DeepSeek Harness 里安装

要求：DeepSeek Harness `0.3.0-rc.4` 或更新。`dsh-fisharium` 是一个 DSH 插件包（bundle）。

1. 下载这个仓库的 ZIP，或者 clone。
2. 在 DSH 打开 **插件 → 添加插件 → 选择这个目录**（或在插件管理器的 `install_bundle` 里填这个目录的绝对路径）。
3. 启用 **dsh-fisharium**，左侧栏出现 **鱼境**。

`client.js` 已经是构建好的。改了源码后：

```sh
node tools/build-client.mjs
node --check client.js
node tools/test.mjs
node tools/test-pelagic.mjs
node tools/test-newborn.mjs
```

更早的详细说明在 [docs/archive/README-0.27.zh.md](docs/archive/README-0.27.zh.md) 和 [CHANGELOG.md](CHANGELOG.md)。

---

## 接自己的鱼

dsh-fisharium 认得任何能给出状态快照的伴侣。在 DSH 的 client 插件里注册一个只读适配器：

```js
const unregister = window.Fisharium.registerAdapter({
  id: 'external.my-fish',
  label: '我的鱼 · 只读',
  capability: 'fisharium.state.v1.2',
  read: async () => myState, // 一份通过校验的 FishariumState 快照
})
```

- 契约与上限：[STATE_CONTRACT.md](STATE_CONTRACT.md)（v1 / v1.1 / v1.2，以及带 dynamic anatomy 与 history 的 v2）。
- 通话接口：[CALL_CONTRACT.md](CALL_CONTRACT.md)（可选的 provider，和状态分开）。
- 已经过校验的样例：[`fixtures/`](fixtures/)。
- 设计原则：**状态只读**；任意文本、HTML、URL、颜色、白名单之外的值都进不来。

状态适配器只提供观测，不代表 Fisharium 可以写你的鱼，也不会打开麦克风、摄像头或云模型。暂时还接不上你的伴侣？新生鱼就是入口。

---

## 隐私与边界

- 主插件没有 `fetch`、`XMLHttpRequest`、`WebSocket`、`EventSource`、iframe、外域 URL。
- 状态只来自注册的适配器；没有就直说。
- 所有数字都是快照值；缺就是 `？` / `未适配`，不会拿 demo 数据补。
- 新生鱼只存在本地：唯一存储键是浏览器里的 `fisharium.newborn.v1`，存学到的暗号和规则状态，不存自由对话原文。
- 语音、麦克风、摄像头全部**需要你主动开启**并且要外部 provider/bridge；`optional/` 里的是作者本机的参考桥，不是通用一键包。
- 截图用的是作者自己的角色美术和有许可的素材，详见 `assets/licenses/`。

---

## 许可与致谢

原创代码、文案、图标：**MIT**，Copyright (c) 2026 WLXB-GC7。第三方素材保留各自的许可（见 `assets/licenses/` 与 [LICENSE](LICENSE)）。

新生鱼这一环的设计想法很简单：一只还什么都不会的小东西、两下你教的暗号、一条看得见的记忆。感谢数字宠物和人工生命社区长期证明：几条诚实的规则也能承载很多感觉。Fisharium 想贡献的是**开放、可观察的七系统内里**，以及让现有伴侣走进来的那份状态契约。

**教它一个暗号，然后潜进去。**
