![dsh-fisharium 0.35：原版 Room HUD 上的满屏赤环莫比乌斯带，以及碎片旋转的拆解阶段](preview-hud-035.webp)

**dsh-fisharium · 鱼境** 是一个给 AI 伴侣做内里观测的开源项目，以 DeepSeek Harness 插件运行。**原版 Room HUD 排版保留**；后面五款本地数字生命背景——**赤环莫比乌斯**（满屏红色科技风莫比乌斯，新安装默认）、深蓝轨道、绿色 01（Bio-01）、可爱（Soft Pulse）、未来赛博朋克（Neon Grid）——在设置里选并记在 localStorage。没有外域图片或 CDN。赤环莫比乌斯由 **560 块发光科技碎片** 拼成，16 秒循环：0–8.5 秒组装呼吸 + 26 条流光 → 8.5–11.1 秒沿两道裂缝拆解 → 11.1–12.55 秒翻面旋涡 → 12.55–15.05 秒回卷吸附 → 15.05–16 秒锁定闪光/冲击波。投影带宽约 110% 桌面宽（1440×900 时 1586×760 px；1920×1032 时 2114×873 px）、手机 390 宽时高约 110%（350×930 px）；中心 49% H（新生鱼 41%）。背景可铺到 HUD 面板底下直至屏幕边缘，局部暗纱保原 HUD 排版/字体/角色/时钟可读。慢机器会在锁定前自适应降到约 52 万像素 / 360 片 / 16 条光迹；隐藏/ABYSS/暂停/减动停绘。

**白板鱼（开发预览）。** **领养新生大肥鱼** 现在通过宿主管理的 Python bridge 启动真正的 大肥鱼内核：34 个注册模块 + 5 个 S1 直装模块，七个系统组（37 个展示位）。0.32 的 S1.3 规则鱼明确降为旧版离线模拟。无 key 也能创建，看到实时状态、时钟、喂食和语言输入；让它说话时，填你自己的 OpenAI 兼容 HTTPS provider（Base URL、模型、key）。用户消息进入真实 S7 语言输入；回复单独显示，标 **外部模型表达**，不写成用户语言。key 只在宿主进程内存里、本次会话有效，不进 localStorage、响应、日志、Python。这个垂直切片需要本机私有 `fish_runtime`/kernel（`FISHARIUM_ROOT`、`FISHARIUM_PYTHON` 或用户目录 `~/.dsh/fisharium-runtime.json`）；单用户、会话不持久化。还不是打包好的公开一键 runtime。

**已有鱼——external-first。** 选 **打开外部鱼 JSON · 只读**，选本地 UTF-8 文件：Fisharium 发现它自己的分组和字段，显示隐私预览和隐藏选项，再按对方的结构生成 Room / ABYSS。这里没有七系统 ABYSS / 脑镜入口 / 领养，不补 locked 空槽，不联网、不写回。来源超过 12 组/48 部件会分页；每个叶子要么看得到，要么明确计为隐藏/拒绝。支持扁平、嵌套、数组形状。业务语义无法完全推断；它是本地快照，不是实时桥。标准只读 `registerAdapter` v1/v1.1/v1.2/v2 继续可用，任意鱼推荐 v2 `dynamic`。

**知识/观测。** ABYSS 仍是原来的只读星图（七系统、37 个展示位、15 个器官，只亮 live/partial 的有限值）。**脑镜** 是原生 WebGL：双半球点云、冰壳、七色纤维、拖动/捏合/键盘、2D 回退。ABYSS 里的 **全身 / 3D** 是 **28 类结构 / 35 个可单独选中条目** 的全身图（脑、眼、心、肺、胃、肝、胰、肠、肾、膀胱、肾上腺、甲状腺、肌群等）。1 类 direct（S4 工作空间→脑），4 类明确类比（睡眠→松果体；arousal→心；进食需求→胃；应激→肾上腺），23 类纯结构示意。它是简化的非临床定位示意，不是完整人体解剖或医学读数。

**隐私。** 普通 Room / ABYSS / 全身图 / 外部 JSON 路径不发外网请求。可选的白板鱼模型路径只向用户配置的 provider 发送这一句用户消息和一小段公开状态摘要。声音、麦克风、摄像头是分开的可选桥。`optional/fisharium-call-lanwei/` 是本地参考桥（不是通用包），作者本机默认路径已删。仓库没有 key；公共历史仍有旧提交作者邮箱。optional 里的支持二维码是自愿打赏的微信收款码，不是凭据。

**试玩。** 静态 demo：`demo/index.html`（本地服务器）含全身图/脑镜、五款背景、外部 JSON 自动发现和旧版 S1.3 鱼，不含白板鱼（要 Python runtime）。开发启动：设好 runtime 环境变量后 `node tools/live-preview.mjs`。测试：`node tools/test.mjs`、`tools/test-live.mjs`、`tools/test-discover.mjs`、`tools/test-body.mjs`、`tools/test-newborn.mjs`、`tools/test-pelagic.mjs`；浏览器套件在 `tools/`（Playwright/Chromium）。完整边界见 README、CHANGELOG、SECURITY。
