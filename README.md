# 大肥鱼状态面板（预览版） / Fisharium

一个装在 DeepSeek Harness 里的数字生命观察面板。它把一条鱼的「状态」做成能看的界面：大肥鱼在主舞台动起来，7 大系统、37 个小系统、15 个数字功能器官可以一层层点进去。

**只读**：这个插件不写鱼、不发消息、不调用模型、不访问网络。数字来自你单独安装的适配器；没有适配器时，界面会明确写「默认模式 / 未接入」，数值显示 `？`，不会编一份假数据。

![Fisharium 主页：550W 环、大肥鱼和 10 个未适配的器官](docs/preview.svg)

- 当前版本：**0.12.1 预览版**
- 引擎：DeepSeek Harness `0.3.0-rc.4` 及以上（`engines.dsh: ^0.3.0-rc.4`）
- 包名：`@local/fisharium`（bundle id：`fisharium`）
- Host 端是空 `apply`；Client 端除 React 外无依赖。

## 主舞台

- 原站样式的蓝黑 HUD：550W 环、实景房间、大胶囊舱、7 系统 dock、生活时长和原站动作片段。
- 8 段 dsh-pet 1600×900 动作（idle、seek、wave、sleep、happy、eat、explore、uneasy），双视频淡入；支持 `prefers-reduced-motion`、页面隐藏时暂停、手动暂停动效。
- **默认模式**：顶栏一键切换。开着时不读任何适配器，回到大肥鱼旧回放；所有带数字的值都显示 `？`，进度条 0 宽。状态存在本机 `localStorage`。
- 顶栏的「接入你的鱼」是一页给 DSH / 其他 agent 的接入提示词：按你的养鱼方式（已有 DSH 适配器 / 本地 JSON 文件 / HTTP API 等）选一张卡，再点「复制这段话」。`file` 和 `api` 两种方式要先让 DSH 写一层只读适配器；在那之前页面不会把它们说成已支持。
- 单点流光：一次只有一个 2.5px 的边光。主页是暖红色，7 个系统页各用对应系统色；鼠标停在某个按钮或小系统卡上时它跟过去。它只描边，不填按钮，不染文字。
- 全屏：全屏时点系统页不会退出全屏，按 Esc 才退出。
- 15 器官页、接入页用黑色碳纤维底，其它页面保留原站蓝黑样式。

## 接入你的鱼

本包**原生支持**两种东西：

1. 在 `window.Fisharium` 上注册的外部适配器（其它 DSH 插件）。
2. 默认模式 / 内置示例（只是看界面；内置示例是合成样例，不是真鱼）。

文件、HTTP API、SSE、MQTT 这几种，需要先让 DSH 按「接入你的鱼」里的提示词写一个只读适配器。适配器可以注册 `fisharium.state.v1`、`v1.1` 或 `v1.2`；推荐 v1.2。最小形状：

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

- 包里的 `client.js` 已经是构建好的单文件，可直接用。
- 需要重新构建时用 `node tools/build-client.mjs`。
- 本包不要求改 DSH 的 profile 文件，也不依赖其他 npm 包。

## 隐私

- 插件本身没有 `fetch`、`XMLHttpRequest`、`WebSocket`、`EventSource`，没有 iframe，没有远程 URL。
- 没有 Host 端文件读取/网络接口；Host 的 `apply` 是空的。
- 只读 `window.Fisharium` 适配器 hub 里的状态；没有适配器就读不到任何鱼的数据。
- 设置、默认模式、背景图选项存在本机浏览器 `localStorage`（`fisharium.settings.v1`、`fh_default_mode`、`fisharium.bgimage.v1`）。本地背景图片只存在自己的浏览器里，不上传。
- 状态文档只接受白名单字段，拒绝原始文本、HTML、URL、CSS、任意颜色和自定义器官。
- 「支持开发者」弹层里有一张随包附带的微信收款码图，只有点了才显示，可在设置里永久隐藏。没有支付回调、没有统计。
- 你安装的第三方适配器可能有自己的文件/网络/权限行为；那属于适配器的隐私边界，不是这个面板做的。

## 素材与许可

- **本仓库的原创代码、文案、图标**：采用 **MIT License**，Copyright (c) 2026 WLXB-GC7。完整条文见 `LICENSE`。第三方素材保留各自的许可（见下）。
- `dsh-pet` 的 8 段 1600×900 动作片来自 MIT 许可的 dsh-pet 项目，Copyright (c) 2026 PC2005-cloud。许可见 `assets/licenses/dsh-pet-LICENSE.txt`。
- `room.jpg`：Curtis Adams 的 Pexels 照片（Modern Living Room with Green Bookshelves，Pexels License），经过裁切和冷色调处理。来源：<https://www.pexels.com/photo/modern-living-room-with-green-bookshelves-36777967/>。详情见 `assets/licenses/room-CREDITS.md`。
- 支持二维码为作者自己提供，不属于第三方素材。

## 开发

```sh
node tools/build-client.mjs    # src/ → client.js
node --check client.js
node tools/test.mjs            # 当前 669 / 0
node tools/validate-state.mjs fixtures/example.state.v1.json fixtures/example.state.json fixtures/example.state.v1.2.json
```

改动 `src/` 后需要重新构建 `client.js` 才会生效。本轮 1440 宽的布局用视口查询兜底：标题不再折行，顶栏间距和来源标签收紧；1920 的样式不变。

## 目录

| 路径 | 说明 |
| --- | --- |
| `client.js` | 已构建的 Client（单文件，包含样式、资产和词典） |
| `index.js`、`cordis.patch.yml`、`package.json` | bundle 清单，Host `apply` 为空 |
| `src/` | `client-template.js`、`styles.css`、`dictionary.json`、`registry.json`、`validator.js`、`origin/` 作用域化原站 CSS |
| `locale/`、`docs/`、`icon.svg` | 插件列表文案、详情页和图标 |
| `assets/media/`、`assets/licenses/` | 8 段动作、房间图、二维码与第三方许可 |
| `fixtures/` | v1 / v1.1 / v1.2 状态样例 |
| `STATE_CONTRACT.md` | FishariumState 契约、限制、隐私边界 |
| `LICENSE` | MIT License（原创代码；第三方素材许可见上） |
| `tools/` | 构建、校验、测试脚本 |

### 从 GitHub 安装

1. 点本页右上角绿色的 **Code → Download ZIP**，解压。
2. 在 DSH 打开「插件」页 →「添加插件」→ 选择解压出来的 `fisharium` 文件夹（或用插件管理器 `install_bundle`，target 填这个文件夹的完整路径）。
3. 启用后，左侧栏出现「鱼境」，点开就是主页。

## 已知限制（预览版）

- 真实鱼还只有外部适配器这一条路；这个包里没有接任何真实鱼，也没有自动发现、自动映射或一键接入。
- 小系统的图表 v1：只有直系 history 折线和百分比 gauge。没有这两类数据的卡就只显示数字或 `？`。
- 子系统详情、器官详情仍是较早的 `fh-*` 详情样式，没有逐像素复刻原站。
- 仅在 DSH 桌面端的 1920×1032 和 1440×900 窗口实测；更窄的窗口没测，不是手机版。
- 接口和视觉都可能在正式版前改。
