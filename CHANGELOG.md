# 更新记录 / Changelog

## 0.30.1 — 2026-12-26 · dsh-fisharium 激活修复

- **修 DSH 里鱼境入口不出现**：客户端的 `makePage()` 曾读取 `ctx.fishariumDemo`。demo 是普通对象所以能跑，但真 DSH 的 Cordis 上下文拒绝未在 `inject` 里声明的属性，抛出 `cannot get property "fishariumDemo" without inject`，模块在注册 sidebar.panellist 之前就中断，所以 0.30.0 在重启后也没有鱼境入口。
- 改成读 `window.__FISHARIUM_DEMO__` 全局标志（仅静态 demo 自己设置），不再从 DSH context 偷不属于它的属性；demo 的假 ctx 去掉 `fishariumDemo`，浏览器 harness 的 plugin 模式改成替换这个全局标志。新增静态断言 `client never reads the demo flag as an undeclared DSH service`（测试 969）。
- 验证：rebuilt client 940950 B / demo 2796069 B；969/0；pelagic 23/6/7；newborn pass；browser 四组通过。0.30.0 的 release 仍保留（含此缺陷）；以 0.30.1 为 latest。

## 0.30.0 — 2026-12-26 · 七路背板 / Seven-Bus Backplane · dsh-fisharium

- **默认主页视觉推翻重做**：没再用水底/光柱/浮尘/声呐水纹的「潮窗」。新的 **Seven-Bus Backplane** 是给 DSH 做的精密观测硬件：炭黑校准底板、左侧七条编号总线折入八角遥测井、倒角金属夹爪/螺钉/分度尺、扫描平面与探针。Newborn 与 connected Room 共用同一台机器，保留公平比较的两态。
- **交互即是机器**：轻敲或点击窗内，琥珀信号沿输入线抵达鱼身，两格输入指示照亮；停半秒后才发问，确认冲印 `MEM #01`，再靠近/迟疑/遗忘照 0.29；connected 的 7/07 表达七个通道启用，不是网络健康或外部全指标声称。指针在窗内出现瞄准探针。
- **保留下来**：Newborn 七系统本地规则（无模型、无联网）、ABYSS 星图/全指标/覆盖率、三项真读数（缺 = `未适配`，0 保留）、CALL 互斥、菜单里旧 HUD 与经典皮肤、减少动态静态态、DPR 上限 1.5、隐藏暂停、键盘。
- **插件改名**：插件/包 id 改成 **dsh-fisharium**（display title `dsh-fisharium` / `dsh-fisharium · 鱼境`，侧栏入口仍是「鱼境」）；更新了 profile linkage 与 docs。内部 `window.Fisharium` adapter API 契约保持不变，旧适配器照用。
- **文档**：`README.md`/`README.zh-CN.md`/`DETAIL*.md` 换成 Backplane 说明与 hero（`docs/preview-backplane-030.webp`、`preview-room-030.webp`、`preview-abyss-030.webp`）。旧 0.29 水景留在 git 历史与 changelog，不再做默认。
- 验证：`tools/test.mjs` 968 / 0；`test-pelagic` 23 / 6 / 7；`test-newborn`；`test-newborn-browser.py` 四组通过（23 张截图）。旧版 `TidalWindow` 的变量名/兼容 class 仍留在代码里以减少旧测试改动，但默认渲染已是 Backplane。

## 0.29.0 — 2026-12-25 · 潮窗 / Tidal Window

- **新的默认视觉**：Newborn 与已接入的 Room 共用一扇「潮窗」——深海光束、缓慢水体、浮尘、声呐刻度与轻敲水纹。旧卧室参考图 HUD 不再抢占默认主页；桌面版菜单保留「旧版观测界面」，经典皮肤与详细数据仍可从菜单/回退进入（窄屏 + dynamic v2 不显示旧界面切回）。
- **可交互的水**：点击水域或轻敲钮可输入；脉冲从落点收向鱼，询问时环变琥珀，规则允许时才回敲；指针有轻微视差；隐藏页暂停、DPR 上限 1.5、减动/暂停保留静态声呐。零新媒体、零新增依赖、零外网。
- **Connected Room**：原蓝发大肥鱼视频成为主角（桌面约屏高 58%），默认只显示来源与 3 个真实读数；`DIVE` 进入原 ABYSS，菜单保留设置/接入/手机访问/支持/经典皮肤/旧版遥测。CALL/字幕/相机仍按原有可选 provider 运行，不造假。
- **Newborn 规则不变**：两下→问→确认→记忆 #01、再两下靠近/三下迟疑、删除后重问、七系统与 DIVE 全保留；只换视觉和布局。
- 文档 hero 与截图更新（`docs/preview-tidal-029.webp`、`preview-room-029.webp`、`preview-abyss-029.webp`）；`docs/DETAIL*.md` 同步 Tidal Window 说法。

验证：`node tools/test.mjs` — 968 / 0；`test-pelagic` — 23 / 6 / 7；`test-newborn` 通过；`tools/test-newborn-browser.py` 四组通过（21 张验收截图）。

## 0.28.0 — 2026-12-25 · Newborn / 新生鱼

### 新增 / Added

- **Newborn（白板鱼）**：第一屏就能领养的一条完整七系统新生鱼；本地、确定性、无模型、无联网。轻敲两下 → 确认 → 写入记忆 `#01 两下 = 靠近`；再两下靠近、三下迟疑；DIVE 查看七系统读数、删除记忆会重新提问、刷新仍保留。引擎在 `src/newborn.js`，状态只投影到 v1.2 白名单的七个主器官，不改协议。
- **独立静态 demo**：`demo/` 复用同一份 `client.js` / Newborn / ABYSS，免 DSH 安装；加载后断网可玩，`?lang=en` 有英文。`.github/workflows/pages.yml` 可手动发布（需仓库启用 Pages GitHub Actions）。
- **英文门面**：`README.md` 英文重写，`README.zh-CN.md` 中文版；新 hero、Room/ABYSS 预览；旧完整说明归档在 `docs/archive/README-0.27.zh.md`。
- 上一轮已验的体验改动一并进入 0.28：接入页首次 fork（新生鱼 / 已有鱼 / 静态 SAMPLE）、Room 灰→蓝入场、ABYSS 全指标与覆盖率条。

### 验证 / Verified

- `node tools/test.mjs` — 966 / 0
- `node tools/test-pelagic.mjs` — 23 navigation / 6 detail / 7 Room entry
- `node tools/test-newborn.mjs` — timing / recognition / fatigue / storage / idempotence / 14 bilingual projections
- `python -B tools/test-newborn-browser.py <screens>` — 完整 Chromium 页面：静态中文、主端、禁读存储、英文写入失败、断网 DIVE、窄屏与 reduced-motion 通过

### 还未做 / Not yet

- 视频/绿幕素材重做、手机远程/隧道、完整聊天/语音模型集成都未在本版（可选 CallProvider 接缝保留）。
- 白板鱼不是 LLM，不辨认身份、不自由聊天；它只学一个本地暗号并把规则状态如实投影。

## 0.27.0 — 2026-12-25

### 新增 / Added

- **ABYSS / 深潜**：Room 的 `↓ 下潜 DIVE`（或 Enter）进入新的七系统星图、系统核心场与 37 个子系统页面；保留原有状态数据与缺失数据的真实展示。
- 完整键鼠导航：`1–7`、`← →`、`Tab`、`Enter` / 空格、`Esc`、`M`，并支持直接点击画面里的目标。
- Room 左上「操作指南」：列出全部键鼠操作；画面只读，不会由键鼠操作开启摄像头、麦克风或通话。
- 外壳统一：顶栏、接入页、设置 / 支持开发者弹层、通话页与详情页标题统一到深蓝、冰蓝细线和方角控件。

### 变更 / Changed

- 顶栏旧模式开关改名并明确为 **「经典皮肤」**：默认关闭（新 ABYSS 为默认）；点亮时仍进入原来的 7 系统 / 37 小系统 / 15 器官旧回放，不读取适配器、不伪造数值。旧皮肤的布局、HUD、旧数据视图与回放流程保留。
- 版本号升至 `0.27.0`；README、插件详情和预览图同步到 ABYSS。
- 接入页、通话页和设置弹层更新字体、背景与按钮外观；数据契约、按钮顺序和功能行为不变。

### 隐藏 / Removed from UI

- 0.27 不显示手势识别入口：不提供手势指南、启用 / 停用手势按钮，也不会启用摄像头手势推断。相关实验代码不构成用户入口；主界面只使用键盘和鼠标。
- 相机在场感仍作为独立可选 bridge 保留，不受手势入口撤下影响。

### 验证

- `node tools/test.mjs` — 903 / 0
- `node tools/test-pelagic.mjs` — 19 项导航与操作指南检查
- `optional/fisharium-call-lanwei/tools/test-voice-input.mjs` — 6 / 6

## 0.26.0 — 2026-12-24

- Room 摄像头在场感（可选 Lanwei 参考桥）、语音输出与麦克风输入桥接、Director 分镜、毛玻璃通话卡、右栏 HUD、旧 7 / 37 / 15 观测面板仍可切换。
