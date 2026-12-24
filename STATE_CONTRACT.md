# FishariumState v1 / v1.1 / v1.2 / v2 契约

> **v2 动态部件（2026-12-23）**：新鱼推荐 `fisharium.state.v2`，字段表见文件末尾 §9。独立 `validateStateV2`；旧的 `validateFishariumState` 仍只接受 v1/v1.1/v1.2，旧皮肤和旧 adapter 不变。v2 的 `anatomy.mode: "dynamic"` 不套 15 器官、不画 locked 占位；只有 v2 `legacy_15` 或旧 v1.x 才走旧 7×37 皮肤。

状态：v1.2（2026-12-22）。**接受** `fisharium.state.v1`、`fisharium.state.v1.1` 与 `fisharium.state.v1.2`；`capability` 取同样三个值之一。破坏性改动必须换新版本；新增可选字段先改本文件与 `src/validator.js`。

v1.1 完全向后兼容 v1：只增加可选字段（`lifetime`、`fish.*` 时间别名、`capabilities`、更多 `source.kind`）；旧的 v1 文档不改也能用，缺的生活时长显示「？」。

**v1.2 只增加 4 个可选块：`brand` / `overview` / `readouts` / `history`，坚持 map-only。**
不增加 `custom_organs`，不增加自定义一级系统，不放开自由文本/HTML/颜色；第三方鱼只能把已有类似功能映射到 15 个规范器官的 `status+metrics`，再用这 4 个可选块驱动原主舞台首屏与短历史线。v1/v1.1 文档完全继续有效；它们不带新块时，选择适配器后的主舞台对应槽位显示 `？` / “未上报”，**绝不回填旧 DEMO 数值**。

## 1. 两种载体

1. **本页适配器**：另一个同源客户端脚本/插件声明能力并注册：

   ```js
   const unregister = window.Fisharium.registerAdapter({
     id: 'my-fish-live',                // 1–64 字符，不重复
     label: '我的鱼 · 本地 live 适配器', // 显示在页面来源 chip / 适配器选择器里
     capability: 'fisharium.state.v1.1', // 或 'fisharium.state.v1'
     async read() { return state },      // 返回下方 FishariumState（同步或 Promise 均可）
   })
   ```

   - `window.Fisharium` 由插件在 `apply` 里挂出，卸载时恢复原值；`registerAdapter` 返回取消注册函数。（内部 hub contract 已升为 `fisharium.adapter.v4`；`registerAdapter` 形状不变。兼容 capability v1 / v1.1 / v1.2 / v2（v2 用独立 validator）。）
   - **多适配器**：可注册多个、互不合并；页面只读当前选中的那个。`>= 2` 个时顶栏出现下拉选择器；选中项被移除时回退到第一个。
   - `read()` 抛错 → 全部器官 `locked`，来源 chip 显示“适配器读取失败”；返回值不合契约 → 全部 `locked` 并显示拒绝原因。
   - 没有适配器且未显式开「默认模式」→ 中性空态，不铺 15 器官 skeleton；显式开默认模式 → 标注 DEMO 的旧回放，缺的数仍为 `?`。不显示任何编造数值或随机亮灯。
   - **示例适配器**：设置里可勾选“加载内置示例适配器（仅预览）”；它是 `window.Fisharium.registerAdapter` 的同一条路径，`source.kind: "fixture"`、label 含“非实时预览”。默认关闭；关闭后立刻注销。它不是真实鱼、不读取任何真实数据。

2. **本地 JSON**：任何适配器可以把只读本地 JSON 作为 `read()` 的返回值。`fixtures/example.state.json` 是 v1.1 样例（`fixtures/example.state.v1.json` 是旧 v1 兼容样例）；两者都只是契约样例，UI 默认不加载（除非手动开示例开关，而示例开关用的是内联的同一份 fixture）。

   ```sh
   node tools/validate-state.mjs path/to/state.json
   ```

   本轮没有实现 Host 路由/配置读取；v0.1 仍不发起任何网络请求。

## 2. FishariumState v1.1 示例

```json
{
  "schema": "fisharium.state.v1.1",
  "capability": "fisharium.state.v1.1",
  "fish": { "id": "fish-01", "name": "大肥鱼", "variant": "蓝尾" },
  "generated_at": "2026-12-22T00:00:00+08:00",
  "source": { "id": "my-fish-live", "label": "我的鱼 · 本地 live 适配器", "kind": "adapter" },
  "lifetime": {
    "lived_since": "2026-01-15T08:00:00Z",
    "time_source": "adapter_reported"
  },
  "capabilities": {
    "organs": ["memory_vault", "guard_budget_immune"],
    "systems": ["S1", "S5"]
  },
  "organs": [
    {
      "id": "memory_vault",
      "name": "记忆库（情景/语义）",
      "status": "partial",
      "source": "my-fish-live",
      "updated_at": "2026-12-22T00:00:00+08:00",
      "metrics": [
        { "key": "episodic_items", "label": "情景条目", "value": 79, "unit": "条", "source": "my-fish-live" }
      ]
    }
  ]
}
```

| 字段 | 必填 | 规则 |
|---|---|---|
| `schema` / `capability` | 是 | `fisharium.state.v1` 或 `fisharium.state.v1.1` |
| `fish.id` / `fish.name` | 是 | 字符串 ≤ 64 字符；`fish.variant` 可选 ≤ 32 |
| `fish.lived_since` / `fish.birth_at` | 否 | ISO 时间字符串（别名，二选一即可） |
| `fish.lived_duration_sec` | 否 | 非负有限数字，≤ 1e12 秒 |
| `fish.time_source` | 否 | `adapter_reported` / `inferred_from_first_event` / `unavailable` |
| `generated_at` | 是 | 可被 `Date.parse` 解析的时间字符串 |
| `source.id` / `source.label` | 是 | 字符串 ≤ 80；`source.kind` ∈ `adapter` / `live` / `replay` / `demo` / `fixture` |
| `lifetime` | 否 | 对象，可含 `lived_since` / `birth_at` / `lived_duration_sec` / `time_source`，规则同 `fish.*`；多一个键即报错 |
| `capabilities` | 否 | 对象，可含 `organs` / `systems`（各 ≤ 64 个短 id 字符串）；这是适配器自报范围，不强制 UI 信它 |
| `organs` | 是 | 数组 ≤ 64 项；规范 15 器官 id 重复 → 报错；**未知 id → 忽略 + warning，不报错**，对应槽位仍 `locked`；可只上报部分器官 |
| `organs[].id` | 是 | 15 规范器官 id 之一（下表） |
| `organs[].name` | 否 | ≤ 40 字符，缺省用界面内置名 |
| `organs[].status` | 是 | `live` / `partial` / `design_only` / `unavailable` / `locked` |
| `organs[].source` / `updated_at` | 否 | 字符串 ≤ 80；可解析时间 |
| `organs[].metrics` | 否 | 数组 ≤ 24（缺省 = `[]`） |
| `metrics[].key` | 是 | `^[a-z][a-z0-9_.-]{0,31}$`（忽略大小写） |
| `metrics[].label` | 是 | 字符串 1–40 字符（仅短标签） |
| `metrics[].value` | 是 | **有限数字**，`|value| ≤ 1e12`；字符串/NaN/Infinity 一律拒绝 |
| `metrics[].unit` | 否 | 字符串 ≤ 16 字符（可为空串） |
| `metrics[].source` / `updated_at` | 否 | 同器官级 |

**白名单**：顶层、fish、source、lifetime、capabilities、organ、metric 各层都只允许上表列出的键；多一个键即整份拒绝。`raw_text`、`dialogue`、`content`、`prompt`、`path` 等字段进不了 UI。

未知 schema（不是 v1 / v1.1）→ 整份拒绝 + 错误提示（不白屏）；未知 `organ.id` 是唯一的软失败：忽略 + warning，不假数。

### 15 个规范器官 id（不变）

`clock_rhythm` · `homeostasis_energy` · `sleep_gate` · `perception_world` · `affect_modulators` · `attention_workspace` · `memory_vault` · `digestion_reflection` · `drives_motivation` · `language_cortex` · `action_proactive` · `social_attachment` · `guard_budget_immune` · `boundary_privacy` · `plasticity_growth`

每个器官覆盖哪些小系统（37 个 id）是静态结构数据（`src/registry.json` 的 `organs[].covers`）；未上报的器官显示 `locked`，不是 `unavailable`。

## 2.1 FishariumState v1.2 四个可选块

完整正例见 `fixtures/example.state.v1.2.json`（来自独立的 `@local/fisharium-adapter-xiaocheng` 外部样本）。`schema` 与 `capability` 同为 `fisharium.state.v1.2` 时允许以下块；v1/v1.1 文档出现这些块会因未知字段被拒（严格白名单）。

```json
{
  "schema": "fisharium.state.v1.2",
  "capability": "fisharium.state.v1.2",
  "brand": { "title": "小澄观测舱", "subtitle": "XIAOCHENG // EXTERNAL ADAPTER", "observer_label": "观测体 07" },
  "overview": {
    "strip": [{ "key": "working_set", "label": "工作记忆", "value": 63, "unit": "条", "pct": 72 }],
    "kpis": [{ "key": "valence", "label": "情绪效价", "value": 0.42, "unit": "" }]
  },
  "readouts": {
    "bars": [{ "key": "energy", "label": "精力", "pct": 82, "tone": "ok" }],
    "rows": [
      { "key": "mood_state", "label": "心情状态", "enum": "active" },
      { "key": "mean_strength", "label": "平均强度", "value": 0.57, "unit": "0–1" }
    ]
  },
  "history": {
    "window_sec": 21600,
    "series": [{ "target_id": "3.4", "metric_key": "valence", "points": [[1797894000, 0.2], [1797915600, 0.42]] }]
  }
}
```

### 2.1.1 字段与上限（validator 同款）

| 字段 | 结构 / 上限 | 说明 |
|---|---|---|
| `brand.title` / `subtitle` / `observer_label` | 可选字符串，≤24 / ≤40 / ≤24 字符 | 禁控制符（含换行）；**品牌不能覆盖来源/DEMO 徽章**，来源另由 `source.kind` + 独立 badge 表达 |
| `overview.strip` | 数组 ≤6 项 | `{key, label≤24, value(finite, abs(v)≤1e12), unit≤16, pct?(0..100)}`；对应顶部六格 |
| `overview.kpis` | 数组 ≤4 项 | 同 strip 项形状；对应左栏 4 KPI |
| `readouts.bars` | 数组 ≤6 项 | `{key, label≤24, pct(0..100), tone?("info"|"ok"|"warn"|"danger")}`；禁颜色/CSS 字符串 |
| `readouts.rows` | 数组 ≤12 项 | 二选一：`{key,label≤24,value finite,unit≤16}` 或 `{key,label≤24,enum}`；`enum` 只允许 `awake|asleep|idle|active|unknown`；两者不能同时出现 |
| `history.window_sec` | 可选正整数，≤604800 | 缺省按 86400（24h）处理 |
| `history.series` | 数组 ≤32 项 | `{target_id, metric_key, points}`：`target_id` 必须是 15 规范器官或 37 子系统 id；`metric_key` 匹配 `^[a-z][a-z0-9_.-]{0,31}$`；`points` ≤288 个 `[unix_sec, finite number]`，`|v|≤1e12`，时间戳非降序 |

`overview` 的 `strip` / `kpis`、`readouts.bars` / `rows` 都可以只上报**部分**：主舞台按提供顺序显示，剩余槽位显示 `？`；整块未上报时显示“当前适配器未上报首屏汇总 / 状态细读 / 读数”，**不回填任何旧 DEMO 数字**。`brand` 缺省时标题退回 `fish.name`；鱼名/ID 始终来自适配器自己的 `fish`，不是大肥鱼。

`history` 只给直系小系统画折线：只有 series 的 `target_id` 等于该小系统 id 时才在该卡图上画真实折线；不再把器官级 target 的 series 复制给覆盖它的小系统，也不再按 `OV_VIZ` 的旧图型强画。真实 `%` 指标用 gauge；其它数字不配假图。无 `history` / 无匹配 series 时不画假折线（显示 `？` 或纯数值）。`window_sec` 只是窗口标注；适配器自己决定 points 的时间范围。

### 2.1.2 明确禁止 / 不做（v1.2）

- **不做 `custom_organs`**，也不新增自定义系统/槽位/任意颜色/HTML/CSS 字符串。未知顶层字段仍整份拒收。
- `raw_text`、`dialogue`、`content`、`prompt`、`message`、`path`、`url`、`avatar_url`、`html`、`color` 等一律不在白名单。
- 不自动探测/自动映射任何鱼：第三方需自己写一个同源 adapter（或独立插件）注册；未映射器官维持 `locked`。
- 只读看板：不写鱼、不发消息、不调 LLM、无网络、无 iframe、无 `document.body` / history / location 副作用。

### 2.1.3 外部非内置适配器

- 独立示例 bundle：`@local/fisharium-adapter-xiaocheng@0.1.0`（单独分发/安装）。它没有内置进 `@local/fisharium`，也没有接到设置里的示例开关；必须单独安装/启用后，由它在浏览器里 `window.Fisharium.registerAdapter({id:'external.xiaocheng', capability:'fisharium.state.v1.2', ...})` 注册。
- 它使用自己合成的“小澄”鱼状态（5/15 器官、4+3 条 overview 缺槽、3 bars、5 rows、3 条 history series、21 天 lifetime），`source.kind:"demo"` / label 写明“合成样本 · 非实时”。能走通只证明**这条映射/注册路径**；不能据此承诺“自动适配任何鱼”。
- hub contract 升为 `fisharium.adapter.v3`（只放宽 capability 到 v1/v1.1/v1.2；`registerAdapter` 形状不变）。卸载外部插件后其 `ctx.effect` cleanup 注销 adapter；所有器官恢复 `locked`，主舞台回到显式标注的 DEMO 预览（所有数字显示 `？`，不再编造示意数字）。

## 3. 生活时长（v1.1）

优先级（只看当前选中适配器的 state）：

1. `lifetime.lived_since` → `lifetime.birth_at` → `fish.lived_since` → `fish.birth_at`：ISO 时间戳 → 看板按“现在 − 起始时间”在本地每秒计算。
2. `lifetime.lived_duration_sec` → `fish.lived_duration_sec`：非负累计秒数 → 显示静态累计时长。
3. 都没有 → 左下角显示 **？**，副文“当前适配器未提供起始时间或累计时长”。

- 起始时间优先时标签是“生活时长 / LIFETIME”；只有累计秒数时标签是“累计时长 / ELAPSED”。
- 看板**不会**用浏览器安装时间、旧回放时间或第 1 天来伪造鱼龄；旧回放 DEMO 数字都用 `？` 显示，并有 DEMO 标记。
- `time_source` 是适配器自报，UI 不据此编造数据。首屏原“第1天 / 09:58:25 假时钟”已删除；左下角现在就是生活时长。

## 4. 状态语义、排序与「未适配后置」

| status | 界面文案 | 含义（由适配器申报，UI 原样显示） |
|---|---|---|
| `live` | 在线 Live | 当前可用的 live 状态/读数 |
| `partial` | 部分 Partial | 只适配了部分能力或口径 |
| `design_only` | 仅设计 Design only | 只有设计，没有运行时数据 |
| `unavailable` | 不可用 Unavailable | 已适配但当前不可用 |
| `locked` | 未适配 Locked | 没适配/没上报；默认状态，暗色、无数字 |

- 聚合：小系统 = 覆盖它的器官的最高可用状态（live > partial > design_only > unavailable > locked）；大系统 = 其小系统的同样聚合。
- **排序**：所有卡片列表（大系统 dock 芯片、大系统页的小系统/器官卡、小系统页器官卡、15 器官总览的每个分区）按 `STATUS_RANK` 稳定排序（同状态保持原注册顺序）：已解锁在前，`locked` 在后。适配器状态变化后自动重排。
- **未适配视觉**：整卡暗色、虚线边框（各页面透明度略不同，如器官碳纤维页为 .68）；hover / 键盘焦点提亮，仍可打开读说明。这是“变暗并后置”的原则。

## 5. 适配器读取 / 降级

- 读中：保留上一次成功的数据，来源 chip 显示 loading（`role=status`）。
- 抛错 / 不合契约：清空数据 → 全部 `locked`；顶部 `.fh-alert` 报错，可“重新读取”。
- `source.kind` 为 `fixture` / `demo` / `replay`：来源 chip 用琥珀点并加“示例/回放”前缀（`data-kind="demo"`），不会冒充 live 绿点。
- 多个适配器只切换、不合并；切换时用新来源重读。

## 6. 设置与本地存储（不是遥测）

- `localStorage['fisharium.settings.v1']`：`{ bgMode: 'space'|'theme'|'local', veil: 0–80, showSupport: bool, example: bool }`，改动即存。
- `localStorage['fisharium.bgimage.v1']`：用户从本地选择的图片 data URL（PNG/JPEG/WebP，≤ 4 MB）。只保存在这台电脑的浏览器存储；**不上传、不写日志、不进遥测**；“清除本地图片”即 `removeItem`。
- 背景三模式：`默认深空`（深空 HUD + 内置旧房间示例层；Pexels 署名在 `assets/licenses/room-CREDITS.md`）、`跟随 DSH 主题`（隐藏房间图，用 `--dsw-alias-bg-base` 作底 + 可读性遮罩；浅色主题时以深色混合保可读）、`本地图片`（本地读取 + 遮罩滑块）。
- “恢复默认设置”重置三模式/遮罩/示例开关/支持入口显示并清除本地图片。
- 适配器数据只存在于页面内存；本插件不把任何状态写入持久存储。

## 7. 隐私边界（“无文本原文”）

- 只接受**短标签、枚举、有限数字、单位、来源 id、时间**；界面只画这些。
- 校验器是字段白名单 + 长度上限 + 数字有限性检查 + 未知器官软忽略，**不是隐私审计**。适配器必须自己保证不把聊天原文、记忆正文、文件路径、密钥、账号、健康隐私等写进任何 label/name/source。
- 不要上报凭据、Cookie、token、绝对路径。
- 页面本身无网络请求、无 iframe、无 cookie；不读取主项目 `live/runs/核心`；不写鱼、不发消息、不调 LLM。

## 8. 版本

- v1（T175）：原始字段。
- v1.2：只增加可选 `brand` / `overview` / `readouts` / `history`；不加 `custom_organs`；主舞台按适配器数据驱动、缺项 `？`，无适配器才 DEMO 预览；直系 history 才画真实折线，真实 `%` 才画 gauge。
- v1.1：增加 `lifetime`、`fish.*` 时间别名、`capabilities`、扩展 `source.kind`；未知器官改为忽略 + warning；新增多适配器选择、示例 fixture 开关、背景设置、生活时长、状态排序 —— 均向后兼容。
- v2（未来，不在本单）：可能增加 Host 路由 `/api/fisharium/state`、真实二维码、云同步等。


## 9. fisharium.state.v2 · 动态部件（2026-12-23，当前推荐）

`validateStateV2(doc)` 是独立校验器；`validateFishariumState` 的旧 v1/v1.1/v1.2 分支与上限保持原样。v2 的 capability 也必须是 `fisharium.state.v2`。

### 顶层（strict whitelist）
- 必填：`schema`, `capability`, `fish`（同 v1.1）, `generated_at`, `source`, `anatomy`。
- 可选且规则同 v1.2：`lifetime`, `brand` (title≤24/subtitle≤40/observer_label≤24), `overview` (strip≤6,kpis≤4), `readouts` (bars≤6,rows≤12), `history`。
- 不允许 `organs`, `raw_text`, `dialogue`, `prompt`, `content`, `html`, `color`, `css`, `path`, `url`, `avatar_url` 等未知键；任一处未知键整份拒收。

### anatomy
- `mode?`: `dynamic`（默认）或 `legacy_15`；其他拒收。
- `groups`: 可空数组，≤12；`{id,label,short_code?,order?}`。
  - id：`^[a-z][a-z0-9_-]{0,31}$`，唯一；label 1–24 字符禁控制符；short_code 1–6，缺省 id 大写前 3；order 有限整数（用于稳定排序；没有 order 保持声明序）。
  - groups 为空但 parts 非空：自动生成隐式 `default` 组。
- `parts`: ≤48，全局 id 唯一；`{id,group_id,label,short_code?,status?,viz_hint?,metrics?,source?,updated_at?}`。
  - id：`^[a-z][a-z0-9_.-]{0,47}$`；group_id 必填，匹配不到 groups → warning + 软忽略该部件。
  - label 1–32 禁控制符；short_code 1–8；status 只能 `live|partial|design_only|unavailable` 或省略（省略=中性 REPORTED，不假 live）；viz_hint 只能 `metric_only|gauge_pct|bars|sparkline|counter|badge`。
  - metrics ≤12，规则同 v1.1：key regex、label≤40、有限数字 |v|≤1e12、unit≤16、source≤80 / updated_at 可选。
  - 未知 group_id 的部件被过滤后，引用它的 history series 也成为未知 target（warning 后过滤）。

### history
- `window_sec?`：正整数 ≤604800；`series≤48`（v2 放宽了 v1.2 的 32）。
- 每条 `{target_id,metric_key,points}`：metric_key 匹配 `^[a-z][a-z0-9_.-]{0,31}$`；points ≤288，`[unix_sec, finite number]`，|v|≤1e12，时间戳非降序。
- target_id 必须匹配保留下来的 part id；匹配不到→warning+软忽略整条 series，不报错。
- 只有 points≥2 且 target_id===part.id 才画 sparkline；绝不把曲线借给其他部件或捏造数据。

### 渲染与降级
- dynamic：按 groups → parts 动态渲染；概览 / 分组 / 部件详情。1 组无多余切换条；2–5 组底部水平均分；6–12 组紧凑横向滚动。parts 1–2 舒展双栏；3–6 三列；7+ 紧凑网格。不补空槽、不画 locked。
- 无数据降级：sparkline 没有直系 series 或点数<2 → metric_only 并标 NO TREND；gauge_pct 需要 unit 为 `%` 且 0–100；bars 需要至少 2 个指标。概览只显示实际上报的 metrics/values。
- v2 `legacy_15`：仅把 id 匹配既有 15 器官的 parts 投影旧 7×37 / 15 皮肤（其余槽 locked 是旧皮肤语义）；旧 v1 / v1.1 / v1.2 capability 仍走 legacy validator / 皮肤。
- 没有 adapter（且未手动开默认模式）新显示中性空态。

### 举例
`fixtures/example.state.v2.json`（3 groups / 5 parts / 1 direct history，合成苍鹭）；`fixtures/example.state.v2.legacy15.json` 用于旧皮肤验证；完整字段样例见 `src/validator.js`。外部 demo adapter 通过独立 bundle `@local/fisharium-adapter-v2-demo` 走 `window.Fisharium.registerAdapter` 注册；它不是内置示例开关，不在 @local/fisharium 包里。
