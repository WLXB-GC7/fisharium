# 更新记录 / Changelog

## 0.38.3 — 2026-12-26 · 接通时大肥鱼向前走近，停在全身体态；修 0.38.2 的“往后退”

- **修“点接通她就往后退”**：0.38.2 把 `roomKeepNear` 改回仅摄像头后，桌面接通不再触发 approach；同时 0.38.0 的 `.in-call` 样式在 1440×900 实测会把 idleBreath 从 1699 像素缩到 1440，残留的近景/退场回调也可能在接通时退远。0.38.3 从本机拨号起，桌面宽景以全身为优先：用 `idleBreath` 全身素材在 1.65 秒内分三步前移放大 18%（合成 0.96→1.1328，伴随轻微移重和起伏），全程双脚可见，最后停在全身体态。收起、展开、重连和刷新都不重播；挂断后回待机。
- **状态机**：桌面 CALL 挂起的 near/approach/bust 镜头不抢占；丢弃过期过渡的 `ended` 回调；双槽预载全身首帧以供中途接通切换。摄像头单独使用时仍走 `roomSeen` 靠近；手机竖屏保留近景；`prefers-reduced-motion`/暂停时直接定位到全身前景。`sessionStorage` 只传一次站位标记，不存音频、文本或连接凭据。**这是全身呼吸素材的 CSS 位移/缩放，不是逐腿迈步视频，也不是口型。**
- **验证**：主检查 **963/0**；`npm test` 全链、CRLF 干净副本 963/0、CALL 浏览器、AudioWorklet、动作导演、手机、newborn、五主题通过。连续帧证据 `screens/call-041/`：1440 的 54 帧和 1631 的 38 帧均为 idleBreath，宽度单调 0.96→1.1328，没有胸像、退场或脚部裁切；底栏最小余量 38px / 19px。真实 DSH 真人通话与 GitHub 全新 clone 验收由 Lead 另测。

## 0.38.2 — 2026-12-26 · 仅 CI 修正：0.38.1 回归断言兼容 CRLF

- 无功能变动（外观/行为同 0.38.1）。0.38.1 新增的 `roomKeepNear = roomSeen` 断言里写了字面 `\n`；GitHub Actions Windows 干净 checkout 转 CRLF 后变异失败，本地 LF 工作区没暴露。改成 `\r?\n` 正则；Node 22 干净 CRLF checkout **962/0**，本地 Node 24 同样通过。0.38.1 的全身 CALL、24px 圆润面板和所有修复保留。

## 0.38.1 — 2026-12-26 · 回归修复：CALL 时大肥鱼保持全身；CALL 面板恢复 25 号圆润玻璃

- **修用户截图里的“下面空了”**：0.36 起 `roomKeepNear` 把 `roomConnected` 也算入，CALL 一连上就 approach→bust，只剩胸像悬空。0.38.1 桌面只有 `roomSeen`（摄像头真的看到人）才靠近/退远；CALL 接通、收起、展开都保持完整身形在 Room 里。听说反馈改用 fullbody 状态，动作导演筛全身素材；`teary` 等仅近景动作在全身模式跳过，真实音频自然播完才触发、冷却、叠化不变。手机竖屏仍是原来的近景。
- **CALL 面板恢复 25 号 v0.29 的圆润感**：保留 0.38 的右栏位置（384–440px）和全部通话功能；面板改 24px 圆角、乳白玻璃渐变+白边内高光、状态/输入/按钮胶囊（≥44px 触控），选择框 9px 圆角。不是退回 236px 的旧宽度，也不再是 16px 的方角深灰窗。
- **验证**：主检查 **962/0**；`npm test`、call-browser、call-worklet、动作导演、newborn、themes 通过。证据 `screens/call-039/`（用户原图/修后对照、1440/1631/1920/1024、听/说/挥手/idle）。真 DSH 实时通话未复测，截图使用 mock provider，未真人摄像头；手机 App 未改。

## 0.38.0 — 2026-12-26 · 减法版：提示词接入 + 竖屏微信式通话 + 中性玻璃 + 动作导演

- **真正做减法**：`接入你的鱼` 第一屏改成中性冷灰背景 + 一张毛玻璃卡 + 一个主操作「复制提示词」（内容为 `docs/FAN-GROUP-PROMPT.md` 夹线正文，构建时嵌入，不联网）；星环、双卡、顶部导航、全大写眉题、赤铜/金色退场。旧路径（新生大肥鱼、本地 JSON、旧版规则鱼、手动接入）收进折叠的「其他方式」。白板鱼 create/continue、外部预览、旧版 fish 页共用一个冷灰玻璃 style + 少量 `#0A84FF`。0.36 的赤铜方向被用户否掉。
- **手机竖屏独立通话页**：窄屏点 CALL 不再把桌面 Room 压扁，也不再要求横屏。全屏竖屏：大画面大肥鱼视频、顶部名字/状态/计时、最多一句字幕、底部 ≥44px 圆形按钮（连续语音/说话/静音/文字/挂断等按能力显示）；无 HUD/导航/设置/滚动。共享桌面 CallView provider、语音队列、captions、打断与清理。桌面 Room（无 CALL 时）固定 Chromium 对比 0 像素变化；右窗改成中性玻璃。
- **动作导演（连贯优先）**：16 段无声 clip 全进 `src/call-clips.js` 清单（call 机位 4 个状态 + 全身动作/过渡）；CallProvider 可选 `session.emit('action',{id})`，没有显式意图时对极短句做保守关键词推断（8 个 white-list 动作：wave、happy、eat、sleep、uneasy、teary、explore、seek；否定/疑问/多动作跳过）。只在真实音频队列**自然播完**后释放（听/说中不切）；每轮最多一个、1.6 秒冷却、同动作再等；400ms 双缓冲叠化、真 `ended` 回 bust_idle_01；reduced-motion 不自动播。不是口型/情绪识别/服务端流式；无编号流式回复仍有局限。
- **验证**：主 **953/0**；完整 npm tests、call-browser / call-worklet、clean-UI（call-clean/call-compare，剪贴板逐字对比、手机 320/390/430 无滚动、≥44px）、新的 Chromium 动作采样（134 帧过渡，0 双播/黑帧）、五主题、新生鱼、body、discover、live 全过。证据 `CODEX_038_CLEAN_UI.md`、`CODEX_038_ACTION_DIRECTOR.md`；图 `docs/preview-onboarding-038.webp`、`preview-mobile-call-038.webp`、`preview-action-038.webp` 等，截图 `screens/clean-038/`、`screens/call-038-actions/`。未测真手机/真麦克风/摄像头/AEC。

## 0.37.0 — 2026-12-26 · 桌面 CALL 回右侧毛玻璃；大肥鱼器官轮廓可辨认

- **按用户 16:36 反馈修桌面 CALL 位置**：0.36 的居中通话条（`fh-call-dock` 690px 中轴）是设计判断错了。0.37 在桌面 ≥1024×521 恢复为**右侧毛玻璃窗**（右对齐、宽约 384–440px、blur 12px 的深赤铜玻璃）；字幕在窗内，不挡中央脸部、左 HUD、右摄像头/识别/开关和时钟。收起后只留一行，不占中央。手机横屏仍底部居中、竖屏照旧。**没有改**通话 P0 的行为/语音 VAD/音频队列/摄像头桥；仅动布局/样式与相关测试。四档视口实测窗边界：1440 左979宽432；1920 左1442宽440；1280 左870宽384；1024 左620宽384。
- **大肥鱼数字身体：器官重新可辨认**：0.36 的六边形/电路块太抽象，认不出器官。现在沿用圆胖鲸尾外壳，把肺、心、肝、胃、肠、肾等做回**可辨认的低饱和全息线框轮廓**（表面网格+轮廓光，没有肉色、血、写实纹理）。默认不显示引线，悬停/键盘聚焦只标一个，点选看详情。保留 28 类 / 35 条、1 direct + 4 analogy + 23 structure-only；正背、缩放、系统隔离、剖层、2D 回退、键盘逐项全在；几何 27,834 顶点（≤30,000）。
- 证据：`CODEX_CALL_ORGAN_037.md`；`screens/call-037/`（15张，含1440/1920/1280/1024与手机）、`screens/fix-body-v3/`（9张：正面、心脏聚焦/悬停、背面、fallback、手机等）；docs 新图 `preview-call-037.webp`、`preview-body-037.webp`、`preview-body-heart-037.webp`。
- 测试：主 **960 / 0**；完整 `npm test`，call 浏览器（位置/BBox/拖拽/队列/清理）＋AudioWorklet合成，body 浏览器（WebGL/2D/全35项键盘/隔离/上下文丢失/降级），newborn 回归通过。真麦/扬声器/AEC/真机摄像仍没测（0.36 已注明）。client/demo 已重建。

## 0.36.0 — 2026-12-26 · 白板鱼续养 + 深色科技 UI + 大肥鱼数字身体 + 手机横屏 + 通话 P0

- **白板鱼自动存档 / 续养（“完整的一生”第一步）**：每次动作/时钟步后原子落盘完整 `NewbornRuntime` 快照（seed、时钟、34 注册 + 5 S1、事件总线、记忆、tokens）到 `~/.dsh/fisharium/newborn-v1.pkl`（单档、校验和、SHA-256、版本头）。再次进入选 **继续上次的大肥鱼**（无需 key）或 **重新开始一条** 并显式确认才覆盖；坏档留 `*.broken` 备份并提示。模型 provider 配置、key、模型回复不入档；离线时间暂停、无多档/云同步。允许未授权 pickle 是风险：只加载自己的本机存档。修了反序列化后事件总线重复回放的小问题。见 `CODEX_WHITEBOARD_PERSIST_01.md`，截图 `screens/whiteboard-persist/`。
- **接入 / 新生 / 白板鱼 / guide / 外部快照页面 UI 重做**：去掉大块浅蓝/青蓝玻璃打底，改深墨黑 + 赤红/铜金强调的星环轨道风；标题层级、选择卡、按钮、输入、错误/空状态、focus、窄屏一起整理。**浅蓝卡通小鱼 `newborn.svg` / `MEDIA.newborn` 全构建移除**（用户说丑）；所有相关入口用星环标记或真大肥鱼角色，不再出现该鱼形状。原 Room HUD 不受影响。截图 `screens/tech-ui-01/`。
- **全身图改科技风 + 大肥鱼体型**：从写实人体/肉色器官改成 **大肥鱼数字身体**（圆胖 chibi、大头、短四肢、鲸尾）+ 全息线框/发光科技模块（无血色恶心感）；ABYSS 的 28 类 / 35 条可点击结构、1 direct + 4 analogy + 23 structure-only 的真实数据绑定保留，标签为“数字生命映射 · 科技示意，非临床医学解剖”。截图 `screens/fix-body-v2/`。
- **手机横屏**：844×390 / 667 等横屏视口用电脑式宽屏 Room 排布；竖屏给清楚的“横过来”引导且仍可用，不强行锁方向；手机外层 App 行为未实测。截图 `screens/tech-ui-01/landscape-844.png` 等。
- **通话 P0（原 Room 镜头靠近 + 连续半双工语音）**：CALL 收进原 Room，不另起 Presence 舞台：bust_idle / bust_listen / 真实音频播放 bust_speak / withdraw；真实输入/输出 RMS 细条；手动本机摄像头单帧镜像 PiP；临时字幕原位替换；手机横屏两行字幕+≥44px 控件、竖屏头像布局+转屏。可选蓝尾桥新增 `handsFree`：手动开启并授权→AudioWorklet 20ms 能量 VAD、300ms 预卷、约720ms静音收尾、15s 强切、16k PCM WAV → 原 voice-input → 原 chat；整段思考/播报时闭麦，真实播放队列 ended 后自动续听；手动打断清队列/停声（不撤销服务端会话记录）。CallView 按 turnId/seq 排队音频、去重、兼容旧无序号音频。`CALL_CONTRACT.md` 更新。**此版为 P0 半双工，未做自动 barge-in、流式 ASR/TTS、自动重连、远端视频或口型；真麦/扬声器/AEC/端到端时延未实测。** 截图 `screens/call-p0/`；证据和限制见 `CODEX_CALL_P0_01.md`。
- **测试**：主检查 **959 / 0**（旧 call 测试合并），Python IPC **13** 项（包含两次强杀恢复、tokens 4→6→8→12）；`test-live`/`test-live-browser`、`--themes`、`--brain`、`test-discover-browser`、`test-body-browser`、桥 `test-voice-input`、两外部适配器全过；新增 `call-pcm`、`call-browser`、`call-worklet` 合成音频/真实 AudioWorklet 测试通过。0.35 的 Möbius V2 与 0.36 的持久化/视觉全保留。client/demo 重建。

## 0.35.0 — 2026-12-26 · 赤环莫比乌斯 V2：满屏 · 560 片 · 拆解 / 旋涡 / 重组 / 流光

- **按用户反馈重做整个 `mobius` 主题**（0.34 的“几个点动、看起来静止、太小”被替换）：带面是真正可分割的 **560 块独立碎片**（112 × 5 不等宽分区；手机 400、缩略图 144），带厚度边、切缝、内部导线、金属反光。16 秒循环：**0–8.5 s 组装呼吸 → 8.5–11.1 s 两道裂缝错峰拆开 → 11.1–12.55 s 旋涡翻面 → 12.55–15.05 s 沿弧回卷吸附 → 15.05–16 s 锁定闪光/椭圆冲击波** 再循环。26 条流光双态持续，高光逐片传播，镜头缓进动，不是静止环。
- **满屏大小**：投影带宽 ≈110% 桌面宽 / 带高 90%（1440×900: 1586×760；1920×1032: 2114×873），手机约 90% 宽 × 110% 高（390×844: 350×930）；中心 50%W/49%H，新生鱼 41%H。背景可铺到 HUD 面板下面和屏边；局部暗纱（左右读数区、顶部/底部渐变）保原 HUD 可读。原 HUD 布局/字号/角色/时钟不变。
- **性能/无障碍**：保留 DPR≤1.5、~320 万像素预算，另在低性能时锁定前 7.5 秒内自适应降载到 ~52 万像素 / 360 片 / 16 光迹（保留所有阶段，重挂载/减动回高清）；无头 Chromium(SwiftShader) 拆解段 24.4–26.3 fps；真实 GPU 未测。隐藏/ABYSS/暂停/睡眠/减少动态停绘；旧主题逻辑不变（80ms 节流）。无新依赖/外网。
- **证据**：`CODEX_RED_MOBIUS_02.md`；`screens/red-mobius-v2/`（六帧 `contact-sheet.png`、`01-assembled`…`06-flow` 带面板/HUD 原帧、`room-1440/1920/390`、`cycle.mp4` 55MB 16s/24fps、`live-*.png`）。README hero 改为 `docs/preview-hud-035.webp`，新增 `preview-mobius-035.webp`、`preview-mobius-motion-035.webp`、`preview-themes-035.webp`。
- 主检查 **987 / 0**；五主题 Chromium（含 16s 相位时序）、discover/body/live/brain/旧版 newborn 回归过。

## 0.34.0 — 2026-12-26 · 赤环莫比乌斯（Crimson Möbius）

- **主页新背景：赤环莫比乌斯**。红色科技风的单侧闭合带，180° 扭转；三维中心线 `(cos u, 0.35 sin 2u, sin u)` + `u/2` 截面旋转，按深度排序 480 段、24 条纵向细丝，暗红辉光、双面法线明暗、6 条短光迹沿带面流动。不是普通椭圆/圆环。
- **尺寸设计**：Room 中心 (50% 宽, 44% 高)，桌面半径 `min(0.252W, 0.53H)`，投影带约 848×398 px @1440×900 / 1131×530 @1920×1032（约 59% 宽）；手机 390×844 约 352×170（约 90% 宽）；Newborn 育成态中心 33% 高、高度上限 0.43H。左侧面板留 25px 空隙，扭转交叉藏在角色背后；原 Room HUD/角色/时钟布局不动，沿用暗纱。
- **第五主题、新安装默认**：`mobius` 设为 DEFAULT_SETTINGS.lifeTheme 和无效值回退；`LIFE_THEMES` 增加「赤环莫比乌斯 / Crimson Möbius」；Settings 缩略图/持久化/Newborn 共用。**不覆盖用户已保存的旧主题选择**。隐藏/ABYSS/暂停/睡眠/减动停绘；80ms 节流、DPR≤1.5、单画布约 320 万像素上限；无网络/外部素材/新依赖。
- **测试**：主检查 **977 / 0**；五主题 Chromium 回归（HUD 顶/左/右/底边界相等、持久化、手机 DPR、停绘、睡眠）通过；discover/body/live/brain/旧版新生鱼回归通过。无头 Chromium 背景重绘约 1440 宽 7.2–7.4/s、1920 宽 4.5–5.5/s、390 宽 ~12/s（非硬件加速，未验实体机）。
- 图：`docs/preview-hud-034.webp`、`preview-mobius-034.webp`、`preview-themes-034.webp`；设计报告 `CODEX_RED_MOBIUS_01.md`，截图 `screens/red-mobius/`。README/DETAIL hero 换 0.34，五主题列表含 Crimson Möbius。0.33.0 的真内核白板鱼 / external-first / 全身图内容保留。

## 0.33.0 — 2026-12-26 · 白板鱼真内核 · external-first · 全身器官图

- **纠正 0.32 对白板鱼的错误做法。** 领养新生大肥鱼现在经 host 管理的 Python bridge 启动真实 大肥鱼内核：**34/34 个注册模块 + 5 个 S1 直装模块**（七系统组、37 个展示位；9 份配置）；不是无模型傻鱼。旧 S1.3 规则鱼明确降级为“旧版规则鱼/旧版体验（本地规则模拟·无模型·无联网）”。内核 543 tests 重跑通过（44 files, 377s）。
- **白板鱼模型入口：** 用户自己填 OpenAI 兼容 HTTPS Base URL / 模型名 / Key；Key 只留 host 进程内存本次会话，不进 localStorage/响应/日志/Python，密码框提交后清空。用户消息经真实 `caregiver_speech` 入 S7 语言（实测 tokens_heard 0→2）；外部模型回复单独显示并标「外部模型表达」，不写回 S7。输入上限 8 个规则词元。无 key 可创建、看实时状态、喂食和入字，不伪造回复。**开发机垂直切片**：需本地私有 runtime（`FISHARIUM_ROOT`/`FISHARIUM_PYTHON` 或 `~/.dsh/fisharium-runtime.json`），单用户、单会话、固定 seed，不持久化；未打包公开一键 runtime。
- **真实 DSH Desktop 验证：** DSH `dsh-app://app` 页面发出的相对 `/api` 请求不带 Origin、Host 为 127.0.0.1:52011（loopback）——host 同源检查兼容该桌面桥（并测试拒绝跨源/转发）；在真 DSH UI 中经「接入你的鱼 → 领养新生大肥鱼 → 开始养育」得到 `registry 34/34`、实时 ticks、`tokens_heard 0→2`。之前只在 HTTP 测试页跑通，不算 DSH 验收。
- **External-first 自动适配外部鱼：** 新入口「打开外部鱼 JSON · 只读」读取单份 ≤2 MiB UTF-8 本地文件，自动发现任意 JSON 的 groups/fields → 隐私过滤/预览（可隐藏）→ 自己的 Room/ABYSS；不显示七系统、脑镜或领养。保留 0/布尔/枚举/文本，分页 12 组/48 部件/每页字段，不静默截断；不联网、不写回。当前是本地快照，不是实时 adapter bridge；外部鱼的业务语义不能完全推断。
- **全身器官 3D（不是只有大脑）：** ABYSS → 「全身 / 3D」原生 WebGL，**28 类结构 / 35 个可独立选中条目**；旋转、正背、缩放、点选、剖层、系统隔离、键盘列表、2D 降级。只有 1 类 direct（大脑↔S4 workspace）+ 4 类明确类比（松果体↔睡眠、心↔arousal、胃↔进食需求、肾上腺↔应激），其余 23 类结构示意不显示数字。非临床示意，**不宣称完整人体或医学读数**；暂仍用旧状态投影，未接白板鱼实时流。
- **隐私与可信：** 公开 optional 桥去掉作者本机默认路径（改用 PATH/env，BREEZE_PLUGIN 必须 env）；发布 clone 的未来提交身份改 GitHub noreply。全仓+历史文本扫描找到的仅为旧作者邮箱、二维码与占位路径（见报告）；`wechat-qr.png` 是公开的微信收款码（自愿支持），是否保留待用户确认。未取得 GitHub secret scanning API（401），未逐图 OCR/EXIF/音轨。保留 `YUNET_LICENSE.txt` 第三方邮箱。
- **测试：** 主检查 **976 / 0**（白板 host 保护），加上白板真 Python IPC/mock HTTPS 测试、真内核 Chromium、外部自动发现、全身图、脑镜/主题/旧新生鱼及 10 项 fish_runtime Python 回归；AGY review 的三项 must-fix 已修并回归（disconnect 中 abort、provider DNS/重定向/128 KiB 专项测试、stderr 脱敏分类诊断），并保留 Lead 的 DSH Desktop 同源 / 用户配置兼容。

## 0.32.1 — 2026-12-26

- 修正独立 demo 的 HTML 文档标题：从 0.30 遗留的 `dsh-fisharium · Seven-Bus Backplane` 改成 `dsh-fisharium · 鱼境`。0.32.0 的功能内容不变。

## 0.32.0 — 2026-12-26 · 一键新生鱼 · S1.3 睡眠 · 四款生命背景 · 3D 脑镜

- **恢复原版 Room HUD 为默认主页**：0.30 的七路背板 default 与 0.31 的 Presence 方向撤下。连接后的 Room 顶栏、左右数据面板、角色和底部时钟排版不动，只换后面的背景。旧 HUD 回退和经典皮肤仍然保留，但现在原排版就是主页。
- **数字生命背景**：四款本地主题在 **设置 → 数字生命 · 房间与新生鱼** 选择并记住——Deep Orbit 深蓝轨道（默认）、Bio-01 绿色 01、Soft Pulse 可爱、Neon Grid 未来赛博朋克。Newborn 共用同一套 `LifeBackdrop`，旧的八边形背板框已去掉。背景/暂停/减动/DPR 等与 P0 规则保持；没有外部图片、CDN 或新依赖。
- **无鱼一键闭环（0.32 P0）**：没有 adapter 时点 **领养新鱼**（无人设卡、无 API key、不调模型）。从第一次自然醒开始，真实移植大肥鱼内核 `s1_circadian.py` 的 S1.3 双过程：60 秒步长、18.2h/4.2h 指数睡压、双正弦阈值、20 分钟最短持续、睡眠债与睡眠门。与 Python 同步长 2,880 步误差 0（阈值 ≤1.12e−16）；离线按分钟补算，旧档保留记忆迁移。睡着时敲击只泛涟漪，不扣精力不学信号。只移植 S1.3，**不宣称运行完整 34 模块内核**；`本地规则模拟 · 无模型 · 无联网` 常显。
- **3D 脑镜（0.32 P1）**：ABYSS 内新入口（按 B）——原生 WebGL 双半球点云、冰透壳、七色纤维，按 registry 的 7 大系统 / 37 子系统节点映射，沿 `covers` 反查 15 器官的真实原值、单位和来源。只点亮 `live`/`partial` 的有限值（0 有效；缺/`locked`/`design_only`/`unavailable` 灰显未适配）；不虚构第八区。支持拖动、滚轮/捏合、方向键、1–7、0 复位和完整键盘可读 DOM 列表；WebGL 失败回退 2D。几何是只读示意，非生理测量。新生鱼可锁帧对比；不写回 adapter 数值。v2 dynamic 保留原分组。
- **测试**：975 项主检查；Pelagic 23 导航 / 6 详情 / 7 入场 + brain registry/geometry/coverage/diff；Newborn 时序/疲劳/存储/迁移；三套 Chromium 场景（core / `--themes` / `--brain`）均通过。修改前先读 P0/P1/P2 报告；旧版 0.30.0 的激活 bug 由 0.30.1 修（见下）。
- 文档 hero 换成 `docs/preview-hud-032.webp`（Room HUD + 脑镜）、`preview-room-032.webp`、`preview-brain-032.webp`、`preview-themes-032.webp`、`preview-newborn-032.webp`。更早的 Backplane 图留在历史。

## 0.31.0 — 2026-12-26 · 恢复原 Room HUD + 动态科技背景

- 按用户「保留这个排版，只改后面的背景」：`Page` 默认进入 reference Room HUD，去掉切回背板的按钮；只有背景节点换成动态 Canvas 舞台（深蓝轨道+透视网格+星尘，原 `OrbitField`）。
- 0.31.0 未单独发布（0.30.1 是上一个公开版本）；它的背景修正和主题选择合入 0.32.0。旧 HUD 的入場动画、数据逻辑、经典皮肤回退均未动。加入 971 项主检查与初始 HUD/bg 验证。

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
