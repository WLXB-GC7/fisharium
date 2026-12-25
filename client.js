window.__ModuleLoader__.load({
  id: 'dsh-fisharium',
  factory(require) {
    'use strict'
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React

    const REGISTRY = {"schema":"fisharium.registry.v1","systems":[{"id":"S1","code":"S1","name":"生命底盘","nameEn":"Life support","tag":"LIFE SUPPORT","color":"#E0584A","blurb":"稳态、节律、应激与只读身体接口。所有下游读到的身体，都只是这份快照。","blurbEn":"Homeostasis, rhythm, stress and a read-only body interface."},{"id":"S2","code":"S2","name":"预测与感知","nameEn":"Prediction & senses","tag":"PREDICTION & SENSES","color":"#4FC7B0","blurb":"从多模态感觉到分层预测编码：它怎样把噪声变成可用的外部。","blurbEn":"From multimodal sensing to hierarchical predictive coding."},{"id":"S3","code":"S3","name":"调制与情感","nameEn":"Affect & modulation","tag":"AFFECT & MODULATION","color":"#E56F9A","blurb":"调质总线、核心情感、情绪 episode 与慢心境。","blurbEn":"Modulator bus, core affect, emotion episodes and slow mood."},{"id":"S4","code":"S4","name":"注意与意识舞台","nameEn":"Attention & workspace","tag":"ATTENTION & WORKSPACE","color":"#79D7FF","blurb":"显著性竞争、注意控制、全局工作空间，以及离线模拟与走神。","blurbEn":"Salience competition, attention control, global workspace, mind-wandering."},{"id":"S5","code":"S5","name":"记忆与自我","nameEn":"Memory & self","tag":"MEMORY & SELF","color":"#9B8CE8","blurb":"工作记忆、情景与语义记忆、遗忘与重放，自我模型与叙事连续性。","blurbEn":"Working, episodic and semantic memory, forgetting, replay and self-model."},{"id":"S6","code":"S6","name":"动机·价值·行动","nameEn":"Drive, value & action","tag":"DRIVE · VALUE · ACTION","color":"#FF8B4D","blurb":"需求与驱力、奖赏预测、目标承诺、价值权衡与行动选择。","blurbEn":"Needs and drives, reward prediction, goals, value and action selection."},{"id":"S7","code":"S7","name":"社会与成长","nameEn":"Social & growth","tag":"SOCIAL & GROWTH","color":"#E9C46A","blurb":"依恋与共同调节、心智理论、可塑性、发展、语言与人格慢漂移。","blurbEn":"Attachment, co-regulation, theory of mind, plasticity, language and growth."}],"subsystems":[{"id":"1.1","sys":"S1","name":"需求向量与资源预算","tag":"HOMEOSTASIS · RESOURCE LEDGER","desc":"把身体仿真输出归一化成需求向量，用「报价—承诺—否决」账本决定这一步动作能不能动、能动多少。"},{"id":"1.2","sys":"S1","name":"异态预测调节","tag":"ALLOSTASIS · PREDICTIVE SETPOINT","desc":"不等到偏差出现才补救：按昼夜节律与当前状态提前抬高或压低设定点，让身体提前调节。"},{"id":"1.3","sys":"S1","name":"昼夜节律与睡眠门","tag":"CIRCADIAN · TWO-PROCESS","desc":"过程 S（睡意累积）叠在昼夜节律上，经 S 形睡眠门触发入睡；清醒时的小睡窗提供恢复与醒转后反弹。"},{"id":"1.4","sys":"S1","name":"应激与异态负荷","tag":"STRESS · ALLOSTATIC LOAD","desc":"威胁或持续需求把应激拉高，负荷随应激累积；恢复通道在安全时把负荷拉回基线。"},{"id":"1.5","sys":"S1","name":"虚拟身体只读接口","tag":"READ-ONLY BODY ADAPTER","desc":"唯一身体入口是只读 BodyObservation：仓库内仿真身体，不接真机、不写硬件。"},{"id":"2.1","sys":"S2","name":"多模态感觉编码与特征","tag":"SENSORY ENCODING","desc":"把内外刺激编码成统一的感觉特征帧，带自适应增益、习惯化与信号质量。"},{"id":"2.2","sys":"S2","name":"分层预测编码","tag":"HIERARCHICAL PREDICTIVE CODING","desc":"自上而下预测，自下而上送误差：预测误差 PE 是整套系统最重要的驱动信号之一。"},{"id":"2.3","sys":"S2","name":"身体图式与内感受推断","tag":"INTEROCEPTION · BODY SCHEMA","desc":"从内脏与身体信号推断当前身体信念（饥饿/疲劳/疼痛/温度应激/安全威胁），并给出自由能代理。"},{"id":"2.4","sys":"S2","name":"世界模型与因果","tag":"WORLD MODEL · CAUSAL","desc":"统计外部事件（照护者日程等）的转移概率，预测下一刻会发生什么以及有多不确定。"},{"id":"2.5","sys":"S2","name":"惊奇、不确定性与新颖性","tag":"NOVELTY · UNCERTAINTY","desc":"把预测误差转成新颖性与不确定性信号，为注意竞争与好奇探索提供偏置。"},{"id":"3.1","sys":"S3","name":"调质总线","tag":"MODULATOR BUS","desc":"DA / NE / OT 三种抽象标量调质经广播改变各模块增益（学习率、探索温度、注意增益、社会显著度等）。"},{"id":"3.2","sys":"S3","name":"核心情感与内感受","tag":"CORE AFFECT","desc":"把评估、内感受、应激、需求紧迫度与调质合成为效价—唤醒—强度的核心情感状态。"},{"id":"3.3","sys":"S3","name":"评估与情绪 episode","tag":"APPRAISAL · EMOTION EPISODE","desc":"对事件做相关性、合意性、可控性、紧迫性评估，聚合成有起止、会衰减关闭的情绪 episode。"},{"id":"3.4","sys":"S3","name":"心境与情绪调节","tag":"MOOD · REGULATION","desc":"心境是与核心情感不同时间尺度的慢变量：低通滤波核心情感，并反向调节负面评估增益。"},{"id":"4.1","sys":"S4","name":"显著性竞争","tag":"SALIENCE COMPETITION","desc":"每 30 sim s 一拍，多路候选（驱力、预测误差、新颖性、记忆线索等）按显著度竞争进入舞台。"},{"id":"4.2","sys":"S4","name":"注意控制","tag":"ATTENTIONAL CONTROL · INHIBIT GATE","desc":"注意门控与抑制：低警觉、睡眠或强抑制时把候选压住，不让所有信号都挤上意识舞台。"},{"id":"4.3","sys":"S4","name":"全局工作空间","tag":"GLOBAL WORKSPACE · BROADCAST","desc":"意识舞台的核心：达到阈值的赢家点燃全局广播（Broadcast），把内容送到全脑各系统。"},{"id":"4.4","sys":"S4","name":"元意识与可报告性","tag":"METACOGNITION · REPORTABILITY","desc":"对当前舞台内容做元快照，判断哪些内容可被报告/被自己「知道」，形成可报告项计数。"},{"id":"4.5","sys":"S4","name":"离线模拟与走神","tag":"OFFLINE CONSOLIDATION","desc":"慢时间尺度（睡眠/低负荷）下做离线整合：合并证据、清理开环，不抢在线意识资源。"},{"id":"5.1","sys":"S5","name":"工作记忆与情景缓冲","tag":"WORKING MEMORY","desc":"容量有限的在线缓冲（K=4 slots）：接住广播内容并交给情景记忆编码，同时为当前意识提供上下文。"},{"id":"5.2","sys":"S5","name":"情景记忆","tag":"EPISODIC MEMORY","desc":"把有意识的事件编码成带情绪权重的记忆条目；提取时重固化（有冷却），随睡眠/时间衰减并模糊归档。"},{"id":"5.3","sys":"S5","name":"语义与程序记忆","tag":"SEMANTIC · PROCEDURAL","desc":"语义节点/边从反复共现中形成；程序记忆记录动作技能的成功率、强度与习惯化程度。"},{"id":"5.4","sys":"S5","name":"遗忘、睡眠重放与梦","tag":"FORGETTING · REPLAY","desc":"遗忘曲线让情景变模糊乃至归档；睡眠门控打开时重放并巩固记忆，提升强度。"},{"id":"5.5","sys":"S5","name":"自我模型与元认知","tag":"SELF-MODEL · AGENCY","desc":"从自己的动作结果与照护者事件统计「我能做什么、边界在哪」；能力后验用 Beta 分布，能动感来自 AgencyEstimate。"},{"id":"5.6","sys":"S5","name":"自传体记忆与叙事连续性","tag":"AUTOBIOGRAPHICAL NARRATIVE","desc":"把关键事件串成「我」的经历线：维护叙事节点、检查同时间冲突，计算连贯性。"},{"id":"6.1","sys":"S6","name":"需求与驱力","tag":"DRIVES","desc":"把需求缺口翻译成八大驱力（能量/睡眠/体温/安全/负荷/好奇/掌控/依恋），按缺口排序生成行动压力。"},{"id":"6.2","sys":"S6","name":"奖赏预测与探索","tag":"RPE · EXPLORE/EXPLOIT","desc":"用奖赏预测误差 δ 更新价值，并调节探索—利用权衡；当前 RPE 直连增益默认关闭（T-24 评估）。"},{"id":"6.3","sys":"S6","name":"目标层级与承诺","tag":"GOALS · COMMITMENT","desc":"从高驱动缺口生成目标，承诺值随进展/失败调整，处理冲突与切换。"},{"id":"6.4","sys":"S6","name":"价值学习与权衡","tag":"VALUE LEARNING","desc":"用可解释的线性价值权重权衡结果、努力、风险与社会收益；权重随经验调整。"},{"id":"6.5","sys":"S6","name":"行动选择与能动感","tag":"ACTION SELECTION · AGENCY","desc":"softmax 选动作 → 资源账本报价承诺（不足则 veto）→ 发身体 → 看结果算 ok/relieved/能动感。"},{"id":"7.1","sys":"S7","name":"照护者/他人模型与依恋","tag":"ATTACHMENT","desc":"估计照护者可得性/安全性，形成依恋模式（安全探索、趋近、分离抗议、重聚安抚、陌生人警觉）与探索许可。"},{"id":"7.2","sys":"S7","name":"共同调节与社会缓冲","tag":"CO-REGULATION · SOCIAL BUFFER","desc":"照护者在场时缓冲压力：降低有效压力增益、提升安抚/同步，形成社会缓冲。"},{"id":"7.3","sys":"S7","name":"心智理论与社会学习","tag":"THEORY OF MIND","desc":"观察照护者/陌生人的偏好与行为-结果相依性，维护他人偏好与 contingency 摘要。"},{"id":"7.4","sys":"S7","name":"可塑性与敏感期","tag":"PLASTICITY · SENSITIVE WINDOWS","desc":"不同模块有不同年龄衰减敏感期与经验依赖增益：越早越可塑，经验越多越巩固。"},{"id":"7.5","sys":"S7","name":"发展阶段与里程碑","tag":"MILESTONES","desc":"13 个成长里程碑（从感觉运动、依恋、因果到双词组合），达成即写入里程碑事件。"},{"id":"7.6","sys":"S7","name":"语言习得与内部言语","tag":"LANGUAGE ACQUISITION","desc":"照护者语言输入经门控决定 L0→L3 阶段；统计理解词库、产出词与心理词库；当前不接 LLM。"},{"id":"7.7","sys":"S7","name":"气质、人格慢漂移与意义","tag":"TEMPERAMENT · IDENTITY · MEANING","desc":"气质四维（外倾/负性情感/努力控制/亲和）随长期经验慢漂移；意义生成维护连贯性/目的/显著性。"}],"regions":{"chest_core":{"zh":"胸腔核心","en":"Chest core"},"head_voice":{"zh":"头与表达","en":"Head & voice"},"brain":{"zh":"脑与工作空间","en":"Brain & workspace"},"gut_memory":{"zh":"肠与记忆","en":"Gut & memory"},"limbs_action":{"zh":"四肢与行动","en":"Limbs & action"},"shield_system":{"zh":"盾与边界","en":"Shield system"},"timeline_growth":{"zh":"时间与成长","en":"Timeline & growth"}},"organs":[{"id":"clock_rhythm","name":"昼夜钟 / 节律核","nameEn":"Clock / circadian core","region":"chest_core","covers":["1.3"],"blurb":"节律时相、睡眠门与休息窗口。","blurbEn":"Circadian phase, sleep gate and rest windows."},{"id":"homeostasis_energy","name":"内感受 / 能量稳态","nameEn":"Interoception / energy","region":"chest_core","covers":["1.1","1.2","1.5","2.3"],"blurb":"能量、睡眠压力与身体内感受的稳态约束。","blurbEn":"Energy, sleep pressure and interoceptive homeostasis."},{"id":"sleep_gate","name":"睡眠门 / 休息态","nameEn":"Sleep gate / rest","region":"chest_core","covers":["1.3","5.4"],"blurb":"睡眠与安静窗，以及休息时主动行为的门控。","blurbEn":"Sleep and quiet windows, gating proactive behaviour at rest."},{"id":"perception_world","name":"感知 / 预测与世界模型","nameEn":"Perception / world model","region":"head_voice","covers":["2.1","2.2","2.4","2.5"],"blurb":"感觉编码、预测与世界模型的输入侧。","blurbEn":"Sensory encoding, prediction and world-model input."},{"id":"affect_modulators","name":"情绪 / 调质总线","nameEn":"Affect / modulators","region":"chest_core","covers":["3.1","3.2","3.3","3.4"],"blurb":"情绪效价、唤醒与调质通道。","blurbEn":"Valence, arousal and modulator channels."},{"id":"attention_workspace","name":"注意 / 工作空间","nameEn":"Attention / workspace","region":"brain","covers":["4.1","4.2","4.3"],"blurb":"显著性竞争、注意控制与全局工作空间。","blurbEn":"Salience competition, attention control and the global workspace."},{"id":"memory_vault","name":"记忆库（情景/语义）","nameEn":"Memory vault","region":"gut_memory","covers":["5.1","5.2","5.3"],"blurb":"情景、语义与程序记忆的存取。","blurbEn":"Storage and recall of episodic, semantic and procedural memory."},{"id":"digestion_reflection","name":"消化 / 反思与日结","nameEn":"Reflection / digestion","region":"gut_memory","covers":["4.5","5.4","5.6"],"blurb":"离线反思、日结与走神。","blurbEn":"Offline reflection, daily digest and mind-wandering."},{"id":"drives_motivation","name":"驱力 / 动机核心","nameEn":"Drives / motivation","region":"chest_core","covers":["6.1","6.2","6.3","6.4"],"blurb":"好奇、无聊、伸手倾向与目标排程。","blurbEn":"Curiosity, boredom, reach-out urges and goal scheduling."},{"id":"language_cortex","name":"语言皮层 / 表达器","nameEn":"Language cortex","region":"head_voice","covers":["7.6"],"blurb":"表达、语言与可替换的生成后端。","blurbEn":"Expression, language and a replaceable generation backend."},{"id":"action_proactive","name":"行动 / 克制主动器官","nameEn":"Proactive action","region":"limbs_action","covers":["6.5"],"blurb":"主动行动的门控与克制。","blurbEn":"Gating and restraint of proactive action."},{"id":"social_attachment","name":"社会 / 关系与共同调节","nameEn":"Social attachment","region":"head_voice","covers":["7.1","7.2","7.3"],"blurb":"依恋、共同调节与社会学习。","blurbEn":"Attachment, co-regulation and social learning."},{"id":"guard_budget_immune","name":"免疫 / 守卫与预算","nameEn":"Guard / budget / immune","region":"shield_system","covers":["1.4","4.4"],"blurb":"预算、守卫、熔断与应激负荷。","blurbEn":"Budget, guards, circuit breakers and allostatic load."},{"id":"boundary_privacy","name":"边界 / 隐私与许可","nameEn":"Boundary / privacy","region":"shield_system","covers":["5.5"],"blurb":"隐私边界、许可与数据隔离。","blurbEn":"Privacy boundary, permission and data isolation."},{"id":"plasticity_growth","name":"发育 / 可塑性与人格演化","nameEn":"Plasticity / growth","region":"timeline_growth","covers":["7.4","7.5","7.7"],"blurb":"可塑性、发展与人格的慢漂移。","blurbEn":"Plasticity, development and slow personality drift."}]}
    const DICT = {"zh":{"nav.label":"鱼境","page.title":"Fisharium 鱼境","page.tagline":"数字生命观测壳 · FishariumState v1 / v1.1 / v1.2 / v2","source.none":"未接入适配器 · 全部未适配","source.loading":"正在读取适配器…","source.invalid":"适配器输出不符合 v1 · 已拒绝","source.error":"适配器读取失败 · 未适配","source.adapter":"适配器 · {label}","source.stateSource":"数据源 {label}","action.organs":"15 器官总览","action.home":"主页","action.back":"返回","action.retry":"重新读取","action.replay":"重播入场","action.motionPause":"暂停动效","action.motionPlay":"继续动效","action.motionReduced":"系统已减少动效","action.fullscreen":"全屏","action.exitFullscreen":"退出全屏","common.demo":"DEMO","common.demoLong":"DEMO · 旧回放示例","common.locked":"未适配","common.backToStage":"返回主页","status.live":"在线","status.partial":"部分","status.design_only":"仅设计","status.unavailable":"不可用","status.locked":"未适配","status.legend":"在线 live · 部分 partial · 仅设计 design_only · 不可用 unavailable · 未适配 locked","stage.banner":"入场画面是旧回放 DEMO，全部数值仅作视觉示例，不是新鱼 live。","stage.brand":"大肥鱼意识","stage.brandSub":"数字生命计划 / DIGITAL LIFE PROJECT","stage.day":"第 {n} 天","stage.observer":"观测体 01","stage.observerSub":"DA FEI YU · DIGITAL LIFE","stage.block.system":"SYSTEM / 生命底板","stage.block.state":"STATE / 内核细读","stage.kpi.valence":"情绪效价","stage.kpi.valenceNote":"平静","stage.kpi.memory":"记忆条目","stage.kpi.memoryUnit":"条","stage.kpi.actions":"今日动作","stage.kpi.actionsUnit":"次","stage.kpi.milestones":"里程碑","stage.rows.language":"LANGUAGE / 语言阶段","stage.rows.vocab":"VOCABULARY / 产出词汇","stage.rows.lexicon":"LEXICON / 心理词库","stage.rows.encoded":"ENCODED / 编码记忆","stage.rows.reconsolidated":"RECONSOLIDATED / 重固化","stage.rows.meanStrength":"MEAN STRENGTH / 平均强度","stage.rows.sleep":"SLEEP / 睡眠状态","stage.rows.lastAction":"LAST ACTION / 最近动作","stage.rows.attachment":"ATTACHMENT / 依恋","stage.rows.mode":"MODE / 运行模式","stage.val.sleepAwake":"清醒","stage.val.lastAction":"待着不动","stage.val.attachment":"安全探索","stage.val.mode":"回放","stage.strip.load":"NEURAL LOAD / 负荷","stage.strip.memory":"MEMORY ITEMS / 记忆","stage.strip.actions":"ACTIONS / 今日动作","stage.strip.milestones":"MILESTONES / 里程碑","stage.strip.attachment":"ATTACHMENT / 依恋","stage.strip.stage":"LIFE STAGE / 生命阶段","stage.recog.title":"RECOGNITION / 识别","stage.recog.object":"OBJECT","stage.recog.id":"ID","stage.recog.state":"STATE","stage.recog.attach":"ATTACH","stage.recog.stage":"STAGE","stage.recog.objectValue":"大肥鱼 · 蓝尾","stage.recog.idValue":"DFY-01 / 550W","stage.recog.stateValue":"清醒","stage.readings.title":"SYSTEM READOUT / 生命读数","stage.readings.now":"此刻","stage.reading.energy":"能量","stage.reading.safety":"安全感","stage.reading.sleep":"睡眠","stage.reading.headroom":"负荷余量","stage.caption.name":"大肥鱼 · 蓝尾","stage.caption.mood":"精力充沛，想东张西望","stage.caption.sub":"STATE OF MIND / 此刻的内在","stage.caption.metaMood":"情绪 平静","stage.caption.metaLang":"语言 L0","stage.dock.label":"7 SYSTEMS / 七层架构","stage.dock.organs":"15 器官总览 ↗","stage.footer.time":"SIMULATION TIME / 模拟时间","stage.footer.mem":"ACTIVE MEMORY / 活跃记忆","stage.footer.memValue":"79 / 80 · 99%","stage.footer.strength":"MEMORY STRENGTH / 记忆强度","stage.footer.strengthValue":"68%","stage.windowCode":"DIGITAL LIFE SIGNAL / 01","stage.demoMark":"示例","stage.clockPrefix":"00 Y 00 M 01 D","stage.stripFlag":"DEMO DATA","system.eyebrow":"大系统","system.subsystems":"小系统","system.organs":"关联器官","system.coverage":"{n} 小系统 · {m} 器官","system.pick":"点一张小系统卡片，或点器官卡片，逐级进入详情。","system.lockedNote":"未适配：没有适配器时，这里只展示结构，不显示数值。","sub.eyebrow":"小系统","sub.mappedOrgans":"覆盖它的器官","sub.noOrgans":"暂无登记关联器官。","sub.statusLine":"小系统状态由覆盖它的器官聚合而来。","sub.role":"机制定位","sub.locked":"未适配：还没有适配器为这个小系统提供状态。","organ.eyebrow":"数字功能器官","organ.region":"分区","organ.covers":"覆盖小系统","organ.role":"功能定位","organ.metrics":"安全读数","organ.noMetrics":"适配器未提供该器官的数值。","organ.lockedTitle":"未适配","organ.lockedBody":"还没有适配器为这个器官提供 FishariumState v1 状态。这里不显示任何推测数值。","organ.adapterHint":"适配器读取失败或输出不合契约时，也会回到未适配。","organ.metricSource":"来源 {source}","organ.updated":"更新 {time}","organ.source":"来源","organs.eyebrow":"15 器官总览","organs.title":"数字功能器官","organs.note":"15 个数字功能器官映射 37 个小系统。未适配的器官保持暗色、不显示数值。","error.adapterRejected":"适配器输出被拒绝：{detail}","loading.state":"正在读取 FishariumState v1…","state.readingsFrom":"来自适配器 {label}","state.generated":"生成于 {time}","state.unknownTime":"时间未知","state.noAdapterTitle":"还没有适配器","state.noAdapterBody":"接入一个声明 capability: fisharium.state.v1 的适配器后，这里会显示它的来源和器官状态。现在所有器官都是未适配。","status.aggregate":"聚合状态","stage.enter":"进入 {name}","nav.system":"系统","nav.subsystem":"小系统","nav.organ":"器官","nav.organs":"器官总览","footer.shell":"Fisharium v0 · 独立可视壳 · 不读取主项目 live","footer.readonly":"只读 · 无外链 · 无 iframe","stage.demoNoteTitle":"旧回放示例","stage.demoNoteBody":"主面板的视觉被复刻成 React 组件；数值来自旧回放截图，不是新鱼 live。","card.open":"查看详情","route.nowAt":"当前位置：{name}","life.label":"生活时长 / LIFETIME","life.accumLabel":"累计时长 / ELAPSED","life.unlocked":"未适配","life.basisSince":"依据适配器提供的起始时间本地计算","life.basisDuration":"依据适配器上报的累计秒数显示","life.basisNone":"当前适配器未提供起始时间或累计时长","life.daysUnit":"天","stage.capsuleAlt":"全息观测舱装饰动画","stage.capsuleTag":"HOLO OBSERVATION BAY / 视觉装饰","stage.capsuleScan":"SCANNING · DEMO","action.close":"关闭","action.settings":"设置","action.support":"支持开发者","action.mobile":"手机访问","action.mobileHint":"打开 DSH 的移动访问面板，直接生成配对二维码，把鱼境带到手机上。","action.mobileMissing":"没找到 DSH 的「移动访问」入口。请先在 DSH 里安装并启用 dsh-mobile，再点这里。","settings.title":"鱼境设置","settings.bgTitle":"背景","settings.bgSpace":"默认实景底","settings.bgSpaceHint":"原站旧回放同款房间实景 HUD 氛围（内置示例层；Pexels 署名见包内 licenses）。","settings.bgTheme":"跟随 DSH 主题","settings.bgThemeHint":"隐藏房间图，用 DSH 当前背景/层色作底；深色 HUD 仍保留可读性遮罩。","settings.bgLocal":"本地图片","settings.bgLocalHint":"只在本机读取与保存，不上传、不写日志、不进任何遥测。","settings.bgPick":"选择本地图片","settings.bgClear":"清除本地图片","settings.bgVeil":"背景遮罩 {v}%","settings.bgPrivacy":"图片只保存在这台电脑的浏览器存储里，不上传、不写日志（PNG / JPEG / WebP，≤ 4 MB）。","settings.bgNoImage":"还没有本地图片；点「选择本地图片」添加。","settings.bgTooBig":"图片超过 4 MB，没有保存。","settings.bgBadType":"只用 PNG、JPEG 或 WebP 图片。","settings.exampleTitle":"示例数据","settings.example":"加载内置示例适配器（仅预览）","settings.exampleHint":"这是一份明确标为示例的样例状态，只用来查看「已适配/未适配」排序和生活时长；不是真实鱼，不读取任何真实数据。","settings.supportShow":"显示「支持开发者」入口","settings.supportShowHint":"随时可以在这里关掉；不会有自动弹窗。","settings.reset":"恢复默认设置","support.title":"关于维护与自愿支持","support.body":"Fisharium 是一个由在校大学生利用课余时间开发和维护的看板工具。全部功能免费开放，也不收集你的使用数据。如果你愿意，可以自愿支持后续的版本升级与日常修复；不打赏也完全没关系，任何功能都不受影响。","support.qrTitle":"微信收款码（自愿支持）","support.qrBody":"扫码自愿支持后续版本维护；无第三方支付 SDK，不上传、不统计任何数据。","support.note":"支持完全自愿 · 不解锁任何功能 · 不接入支付","support.close":"关闭","organs.count":"{n} 已适配 · {m} 未适配","adapter.choose":"选择数据源","source.demo":"示例/回放 · {label}","settings.textShortTitle":"实例支持预览","settings.storageError":"本地浏览器存储不可用：设置只在本次页面有效。","stage.badgeAdapter":"ADAPTER · 只读适配器","stage.badgeSample":"DEMO · 示例/回放数据","stage.adapterDay":"ADAPTER · 只读","stage.noOverview":"当前适配器未上报首屏汇总","stage.noStateRows":"当前适配器未上报状态细读","stage.noBars":"未上报读数","stage.readings.fromAdapter":"适配器读数","stage.caption.adapterSub":"适配器映射 · 只读","enum.awake":"清醒","enum.asleep":"睡眠","enum.idle":"待机","enum.active":"活跃","enum.unknown":"未知","visual.demoRotation":"DEMO · 视觉轮换（非实时状态）","visual.placeholderLabel":"未提供形象素材 · 中性占位","visual.defaultLabel":"默认角色视觉（非该鱼形象）","visual.useDefault":"显示默认角色视觉（非该鱼形象）","visual.usePlaceholder":"使用中性占位","pet.idle":"待机","pet.seek":"寻向","pet.wave":"挥手","pet.sleep":"睡眠","pet.happy":"开心","pet.eat":"进食","pet.explore":"探索","pet.uneasy":"不安","stage.caption.demoBase":"示例回放","mode.default":"经典皮肤","mode.defaultHint":"当前为经典皮肤：不读取适配器，只显示原站旧回放预览。再点一次回到我的鱼。","mode.switchHint":"切换到经典皮肤（不读取适配器，只看原站旧回放预览）。","source.defaultMode":"经典皮肤 · 未接入（预览）","stage.ov.sharedValue":"共享器官值","connect.open":"接入你的鱼","connect.crumb":"接入你的鱼","connect.kicker":"CONNECT YOUR FISH / 接鱼","connect.title":"把你的鱼接到这里来","connect.subtitle":"先看看你的鱼养在哪儿，再选对下面的话，复制给 DSH。状态面板只看不改，也不会替你编数字；声音、麦克风、摄像头是另外的可选桥，见下方说明。","connect.start.title":"先选一个，不用先看懂术语","connect.start.subtitle":"你只需要回答一句：现在有没有一条能读状态的鱼？","connect.start.sampleTag":"SAMPLE · 本地静态回放","connect.start.sampleTitle":"我还没有鱼，先看看示例","connect.start.sampleDesc":"看一条预录的示例鱼。不联网、不调模型、不申请麦克风或摄像头。","connect.start.haveTag":"已有鱼 · 只读接入","connect.start.haveTitle":"我已经有鱼，去接入","connect.start.haveDesc":"按你的鱼养在哪里选一种方式，复制一段话给 DSH，让它写好适配器。","connect.start.note":"示例永远是示例，不会假装成你的真鱼；接真鱼后随时可以从数据源切回。","connect.start.back":"← 重新选","connect.start.haveNote":"照着 1 → 2 → 3 做。状态只读；通话 / 摄像头是另外的桥，不会自动启用。","connect.sample.activeTitle":"你正在看示例鱼","connect.sample.activeBody":"这是内置的本地静态回放，不是你的鱼；不会说话，也不会控制任何东西。想看完整界面可以继续，想接自己的鱼就退出示例。","connect.sample.continue":"继续看示例","connect.sample.exit":"退出示例，回到选择","connect.sample.exitShort":"退出示例","connect.status.adapters":"已装 {n} 个适配器","connect.status.none":"还没装外部适配器","connect.status.defaultOn":"经典皮肤开着（不读适配器）","connect.status.defaultOff":"经典皮肤关着","connect.status.exampleOn":"内置示例开着（只看看）","connect.status.exampleOff":"内置示例关着","connect.ways.title":"你的鱼养在哪里？","connect.ways.nativeNote":"现在能直接读状态的，是已经装好的 Fisharium 适配器；经典皮肤和内置示例只是看看界面。文件、API 这两种，要先让 DSH 写个适配器，写完才算接上。通话/语音/麦克风/摄像头不会随状态适配器自动启用，它们是独立的 provider / camera 桥。","connect.method.adapter.title":"已经装了 DSH 适配器","connect.method.adapter.desc":"小澄就是这么接进来的。还没有的话，也能让 DSH 现写一个。","connect.method.file.title":"本地 JSON / 导出文件","connect.method.file.desc":"你的鱼能导出 JSON，或者会定时写文件。让 DSH 读它，再转成鱼境能认的样子。","connect.method.api.title":"HTTP API / SSE / MQTT","connect.method.api.desc":"已经有在跑的养鱼服务或数据库？让 DSH 写个只读的桥，鱼境自己不会去连网。","connect.method.preview.title":"还没接鱼，先看看","connect.method.preview.desc":"经典皮肤和内置示例都是原站旧回放的样子。数字只显示 ？，不读真的，也不编。","connect.badge.native":"能直接用","connect.badge.bridge":"要先搭个桥","connect.steps.title":"怎么接","connect.step1":"看你的鱼养在哪里，点上面那张卡片。","connect.step2":"把下面那段话复制给 DSH，让它把适配器写好、开起来。","connect.step3":"回到鱼境，把经典皮肤关掉。顶栏来源写着你的鱼，就接上了；没数据的器官会写未适配，或者一个 ？。","connect.prompt.title":"给 DSH / 其他 agent 的话","connect.prompt.raw":"Markdown","connect.prompt.note":"下面整段复制过去就行。DSH 会看你的情况来弄。","connect.prompt.copy":"复制这段话","connect.prompt.copied":"复制好了","connect.prompt.failed":"没复制上，手动点选下面的字复制吧。","call.open":"通话","call.crumb":"视频通话","call.kicker":"FISHARIUM CALL / 视频通话","call.title":"视频通话","call.subtitle":"一个独立的通话观察窗。文字、声音、麦克风、摄像头和对话内容都由你选的 provider 负责；有的 provider 只在点「说话」时才请求麦克风。鱼境自己做字幕显示，不存录音。","call.source":"通话提供方","call.provider.choose":"切换通话提供方","call.mockEnable":"试用本机演示 Mock（非真实通话）","call.noProvider":"未接入通话提供方（只读禁用）","call.noProviderHint":"没有注册 window.Fisharium.registerCallProvider({ ... })；这里不会假拨号、不请求麦克风。","call.openConnect":"去「接入你的鱼」看接入指引","call.standby":"待接通 · STANDBY","call.connected":"已接通 · LIVE","call.peerLabel":"对方 · PEER","call.timer":"通话计时","call.captions":"字幕","call.noCaptions":"还没有字幕","call.role.user":"我","call.role.peer":"对方","call.role.system":"系统","call.start":"接通","call.hangup":"挂断","call.mute":"静音","call.unmute":"取消静音","call.outputMute":"输出静音","call.outputUnmute":"恢复输出","call.talk":"说话","call.talkStop":"说完","call.textOpen":"文字输入","call.textClose":"收起文字输入","call.textInput":"输入字幕 / 文字消息","call.textPlaceholder":"输入要说的话…（发送给通话提供方）","call.send":"发送","call.textHint":"字幕只留在本机内存；发送的文字由通话提供方处理（可能写入它的记录）。","call.privacy":"不录音；字幕仅本机内存。","call.privacyTalk":"只在点“说话”时录音；语音送本机识别，字幕不保存。","call.boundary":"独立 Call 模块 · fisharium.call.v1","call.mic.title":"麦克风未接入","call.mic.permission_denied":"麦克风权限被拒绝。请在系统/DSH 中开启麦克风权限后重试；现在可继续用文字通道。","call.mic.no_device":"没有检测到麦克风设备。","call.mic.unreadable":"麦克风正在被其他程序占用，暂时读不到。","call.mic.unsupported":"当前环境不支持麦克风采集。","call.mic.textFallback":"可继续用文字通道（仅在本机内存）。","call.error":"通话出错","call.audioError":"音频播放失败","call.mockShort":"本机 Mock（演示）","call.subtitle.waiting":"等待大肥鱼说话…","call.subtitle.peer":"大肥鱼 · 实时字幕","call.subtitle.user":"你 · 实时字幕","call.subtitle.system":"系统 · 实时字幕","dyn.kicker":"动态部件","dyn.detail":"部件详情","dyn.back":"返回分组","dyn.metrics":"全部读数","dyn.history":"历史折线","dyn.noMetrics":"未上报指标","dyn.noTrend":"NO TREND · 无直接曲线","dyn.noPct":"没有可用的 % 指标，已降级为读数列表","dyn.noBars":"至少需要 2 个指标才能画比例条","dyn.statusReported":"REPORTED","dyn.partsCount":"{n} 个部件","dyn.groupsAria":"动态部件分组","dyn.noGroup":"未分组","dyn.noParts":"这个分组还没有上报部件","dyn.noPartsHint":"没有用空槽或 locked 占位补齐。","dyn.warnings":"数据提醒","dyn.neutralTitle":"还没有接入一条鱼","dyn.neutralSub":"没有 adapter 上报状态。这里保持空态，不预填 15 器官，也不假装数据。","dyn.neutralAction":"去接入你的鱼","action.parts":"部件总览","nav.parts":"部件总览","room.aria":"数字生命房间","connect.extra.title":"声音、麦克风、摄像头是另外的桥","connect.extra.note":"上面四张卡只接「状态」。0.24–0.26 新增的声音输出、麦克风输入和摄像头在场感，不属于 dsh-fisharium 本体，也不会因为装了状态适配器就自动启用。它们是可选的 CallProvider / camera 桥；没装、没配置或服务没开时，会明确显示未接入、阻塞或失败，不假拨号，不伪造视频或数据。","connect.extra.voice":"语音输出（audioOut）：provider 可以把她的文字回复用 TTS 念出来，或直接播放她发来的原生语音；需要 provider 自己的 TTS 服务和音频权限。鱼境自己不带 TTS、不存音频，也不接触密钥。","connect.extra.mic":"麦克风输入（pushToTalk）：不点「说话」不申请麦克风。点下后由 provider 请求麦克风、录音、交给自己的 ASR，再走同一个会话；录制只在说话期间，挂断/失焦/卸载要停。需要 provider 和它的 ASR。","connect.extra.camera":"摄像头在场感（provider.camera）：需要独立 camera 桥。DSH 主窗口会拒绝直接 getUserMedia 摄像头；作者示例由本机 Python/OpenCV helper 采集并在本机判断人脸/光线。画面默认不发给 AstrBot、不上传；没有桥就只显示 CAMERA BLOCKED。","connect.extra.own":"作者的 fisharium-call-lanwei 只是一个本机参考桥：绑定作者的 AstrBot/8899、SenseVoice/8898、ffmpeg、Python+OpenCV 和 Breeze Blue 配置，不是通用的一键包。别人要自己改地址/路径/服务；密钥从本机凭据或环境变量读，别写进代码、截图、prompt、状态文档或日志。装不了就用状态面板和经典皮肤，不用勉强装桥。","nb.adopt":"领养新鱼","nb.resume":"回到我的新生鱼","nb.pressure":"睡压","nb.waking":"清醒","nb.sleeping":"熟睡","nb.sleep":"睡压触发了入睡，它正在休息。","nb.quiet":"轻敲只会泛起涟漪，不消耗精力，也不学习暗号。","nb.awake":"它醒了。试着轻敲两下。","nb.remember":"它醒了，还记得 #01。","nb.first":"从第一次醒来开始","nb.local":"本地规则模拟 · 无模型 · 无联网","nb.volatile":"仅本次有效","nb.welcome":"初次见面","nb.invite":"教它一个暗号，再潜入七系统看它记住了什么。","nb.start":"轻敲两下，看看它会不会记住。","nb.listening":"听见了 · {n} 下","nb.ask":"这是在叫我吗？","nb.tap":"轻敲","nb.confirm":"是，来这里","nb.learned":"它记住：两下 = 靠近","nb.learnedRest":"它记住了，先歇一会儿。","nb.hit":"认出暗号了！它游近了。","nb.echo":"认出来了，它也回敲了两下。","nb.miss":"敲了 {n} 下，它迟疑了。","nb.rest":"认出来了，精力不足，只轻摆了一下。","nb.forgot":"已删除 #01，它不再认识这个暗号。","nb.retry":"再敲两下或三下，然后下潜看它的反应。","nb.hint":"连敲两下，停半秒，等它问你。","nb.teach":"确认后，它会记住这个暗号。","nb.empty":"还没有记忆","nb.record":"#01  两下 → 靠近","nb.forget":"删除记忆","nb.dive":"潜入内层   DIVE","nb.exit":"退出新生鱼","nb.connect":"接入你的鱼 / AI","nb.sample":"查看完整 Room 示例","nb.back":"返回新生鱼","nb.info":"在 Fisharium 插件中选择「已有鱼」接入状态。自由对话需自备 Call Provider。","nb.energy":"精力","nb.taps":"敲击","nb.interval":"间隔","nb.calm":"安心","nb.idle":"空闲","nb.signal":"关注信号","nb.memory":"记忆","nb.memory01":"记忆 #01","nb.observe":"观望","nb.approach":"靠近","nb.hesitate":"迟疑","nb.familiar":"熟悉度","nb.resting":"休息","nb.surface":"↑ 上浮"},"en":{"nav.label":"Fisharium","page.title":"Fisharium","page.tagline":"A digital-life view shell · FishariumState v1 / v1.1 / v1.2 / v2","source.none":"No adapter · everything locked","source.loading":"Reading adapter…","source.invalid":"Adapter output is not v1 · rejected","source.error":"Adapter read failed · locked","source.adapter":"Adapter · {label}","source.stateSource":"Source {label}","action.organs":"15 organs","action.home":"Home","action.back":"Back","action.retry":"Reload","action.replay":"Replay entrance","action.motionPause":"Pause motion","action.motionPlay":"Resume motion","action.motionReduced":"Reduced motion","action.fullscreen":"Fullscreen","action.exitFullscreen":"Exit fullscreen","common.demo":"DEMO","common.demoLong":"DEMO · old replay sample","common.locked":"Locked","common.backToStage":"Back to home","status.live":"Live","status.partial":"Partial","status.design_only":"Design only","status.unavailable":"Unavailable","status.locked":"Locked","status.legend":"live · partial · design only · unavailable · locked","stage.banner":"This entrance is a DEMO of the old replay. Every number here is illustrative, not a new fish's live state.","stage.brand":"大肥鱼意识","stage.brandSub":"数字生命计划 / DIGITAL LIFE PROJECT","stage.day":"Day {n}","stage.observer":"Observer 01","stage.observerSub":"DA FEI YU · DIGITAL LIFE","stage.block.system":"SYSTEM / life board","stage.block.state":"STATE / inner readout","stage.kpi.valence":"Valence","stage.kpi.valenceNote":"calm","stage.kpi.memory":"Memory items","stage.kpi.memoryUnit":"items","stage.kpi.actions":"Actions today","stage.kpi.actionsUnit":"times","stage.kpi.milestones":"Milestones","stage.rows.language":"LANGUAGE / stage","stage.rows.vocab":"VOCABULARY / output","stage.rows.lexicon":"LEXICON / mental words","stage.rows.encoded":"ENCODED / memories","stage.rows.reconsolidated":"RECONSOLIDATED","stage.rows.meanStrength":"MEAN STRENGTH","stage.rows.sleep":"SLEEP / state","stage.rows.lastAction":"LAST ACTION","stage.rows.attachment":"ATTACHMENT","stage.rows.mode":"MODE","stage.val.sleepAwake":"Awake","stage.val.lastAction":"Staying still","stage.val.attachment":"Secure exploration","stage.val.mode":"Replay","stage.strip.load":"NEURAL LOAD","stage.strip.memory":"MEMORY ITEMS","stage.strip.actions":"ACTIONS TODAY","stage.strip.milestones":"MILESTONES","stage.strip.attachment":"ATTACHMENT","stage.strip.stage":"LIFE STAGE","stage.recog.title":"RECOGNITION","stage.recog.object":"OBJECT","stage.recog.id":"ID","stage.recog.state":"STATE","stage.recog.attach":"ATTACH","stage.recog.stage":"STAGE","stage.recog.objectValue":"大肥鱼 · 蓝尾","stage.recog.idValue":"DFY-01 / 550W","stage.recog.stateValue":"Awake","stage.readings.title":"SYSTEM READOUT","stage.readings.now":"now","stage.reading.energy":"Energy","stage.reading.safety":"Safety","stage.reading.sleep":"Sleep","stage.reading.headroom":"Headroom","stage.caption.name":"大肥鱼 · 蓝尾","stage.caption.mood":"Full of energy, looking around","stage.caption.sub":"STATE OF MIND","stage.caption.metaMood":"Mood: calm","stage.caption.metaLang":"Language L0","stage.dock.label":"7 SYSTEMS","stage.dock.organs":"15 organ index ↗","stage.footer.time":"SIMULATION TIME","stage.footer.mem":"ACTIVE MEMORY","stage.footer.memValue":"79 / 80 · 99%","stage.footer.strength":"MEMORY STRENGTH","stage.footer.strengthValue":"68%","stage.windowCode":"DIGITAL LIFE SIGNAL / 01","stage.demoMark":"sample","stage.clockPrefix":"00 Y 00 M 01 D","stage.stripFlag":"DEMO DATA","system.eyebrow":"Big system","system.subsystems":"Subsystems","system.organs":"Related organs","system.coverage":"{n} subsystems · {m} organs","system.pick":"Pick a subsystem card or an organ card to go deeper.","system.lockedNote":"Locked: without an adapter this page shows structure only — no numbers.","sub.eyebrow":"Subsystem","sub.mappedOrgans":"Organs covering this subsystem","sub.noOrgans":"No registered organ covers this subsystem.","sub.statusLine":"Subsystem status is aggregated from the organs that cover it.","sub.role":"Mechanism role","sub.locked":"Locked: no adapter provides state for this subsystem yet.","organ.eyebrow":"Digital function organ","organ.region":"Region","organ.covers":"Covers subsystems","organ.role":"Role","organ.metrics":"Safe readings","organ.noMetrics":"The adapter supplied no numbers for this organ.","organ.lockedTitle":"Locked","organ.lockedBody":"No adapter provides a FishariumState v1 status for this organ yet. No guessed numbers are shown.","organ.adapterHint":"A failed adapter read, or output outside the contract, also falls back to locked.","organ.metricSource":"Source {source}","organ.updated":"Updated {time}","organ.source":"Source","organs.eyebrow":"15-organ index","organs.title":"Digital function organs","organs.note":"15 digital-function organs cover 37 subsystems. Unadapted organs stay dim with no numbers.","error.adapterRejected":"Adapter output rejected: {detail}","loading.state":"Loading FishariumState v1…","state.readingsFrom":"From adapter {label}","state.generated":"Generated {time}","state.unknownTime":"time unknown","state.noAdapterTitle":"No adapter yet","state.noAdapterBody":"When an adapter declaring capability: fisharium.state.v1 is registered, its source and organ states appear here. For now every organ is locked.","status.aggregate":"Aggregate status","stage.enter":"Open {name}","nav.system":"System","nav.subsystem":"Subsystem","nav.organ":"Organ","nav.organs":"Organ index","footer.shell":"Fisharium v0 · standalone view shell · never reads the main project's live state","footer.readonly":"Read-only · no CDN · no iframe","stage.demoNoteTitle":"Old replay sample","stage.demoNoteBody":"The main panel's look is rebuilt as React components; its numbers come from the old replay screenshot and are not a new fish's live state.","card.open":"View details","route.nowAt":"Now at: {name}","life.label":"LIFETIME","life.accumLabel":"ELAPSED","life.unlocked":"Locked","life.basisSince":"Computed locally from the start time supplied by the adapter","life.basisDuration":"Shown from the cumulative seconds reported by the adapter","life.basisNone":"The current adapter supplies no start time or elapsed duration","life.daysUnit":"d","stage.capsuleAlt":"Decorative holographic observation capsule","stage.capsuleTag":"HOLO OBSERVATION BAY / decorative","stage.capsuleScan":"SCANNING · DEMO","action.close":"Close","action.settings":"Settings","action.support":"Support","action.mobile":"Phone access","action.mobileHint":"Open DSH Mobile access and generate a pairing QR code for Fisharium on your phone.","action.mobileMissing":"No Mobile access entry was found. Install and enable dsh-mobile in DSH first.","settings.title":"Fisharium settings","settings.bgTitle":"Background","settings.bgSpace":"Default room backdrop","settings.bgSpaceHint":"The original replay room-scene HUD mood (built-in sample layer; see Pexels credit under licenses).","settings.bgTheme":"Follow DSH theme","settings.bgThemeHint":"Hides the room photo and tints the stage from the current DSH theme tokens with a readability scrim.","settings.bgLocal":"Local image","settings.bgLocalHint":"Read and stored on this device only. No upload, log or telemetry.","settings.bgPick":"Choose local image","settings.bgClear":"Clear local image","settings.bgVeil":"Background dim {v}%","settings.bgPrivacy":"The image stays in this computer's local storage only: no upload, no log (PNG / JPEG / WebP, up to 4 MB).","settings.bgNoImage":"No local image yet. Use “Choose local image”.","settings.bgTooBig":"The image is over 4 MB and was not saved.","settings.bgBadType":"Use PNG, JPEG or WebP only.","settings.exampleTitle":"Example data","settings.example":"Load the built-in example adapter (preview only)","settings.exampleHint":"A clearly labelled fixture state for previewing availability order and lifetime only. It is not a real fish and reads no real data.","settings.supportShow":"Show the “Support” entry","settings.supportShowHint":"You can hide it here at any time. Nothing ever pops up automatically.","settings.reset":"Reset to defaults","support.title":"About maintenance and voluntary support","support.body":"Fisharium is a dashboard built by a university student in their spare time. Every feature is free and no usage data is collected. If you wish, you may voluntarily support future updates and fixes. Not supporting changes nothing at all.","support.qrTitle":"WeChat tip QR (voluntary support)","support.qrBody":"Scan to voluntarily support maintenance of future versions; no third-party payment SDK, no upload, no tracking.","support.note":"Completely voluntary · unlocks nothing · no payment integration","support.close":"Close","organs.count":"{n} available · {m} locked","adapter.choose":"Choose data source","source.demo":"Sample/replay · {label}","settings.textShortTitle":"Example preview","settings.storageError":"Local browser storage is unavailable; settings last only for this page view.","stage.badgeAdapter":"ADAPTER · READ-ONLY","stage.badgeSample":"DEMO · SAMPLE/REPLAY","stage.adapterDay":"ADAPTER · READ-ONLY","stage.noOverview":"Adapter did not report overview","stage.noStateRows":"Adapter did not report state rows","stage.noBars":"no readout bars","stage.readings.fromAdapter":"ADAPTER READOUT","stage.caption.adapterSub":"ADAPTER-MAPPED · READ-ONLY","enum.awake":"awake","enum.asleep":"asleep","enum.idle":"idle","enum.active":"active","enum.unknown":"unknown","visual.demoRotation":"DEMO · visual rotation (not live state)","visual.placeholderLabel":"No visual asset · neutral placeholder","visual.defaultLabel":"Default character visual (not this fish)","visual.useDefault":"Show default visual (not this fish)","visual.usePlaceholder":"Use neutral placeholder","pet.idle":"idle","pet.seek":"seek","pet.wave":"wave","pet.sleep":"sleep","pet.happy":"happy","pet.eat":"eat","pet.explore":"explore","pet.uneasy":"uneasy","stage.caption.demoBase":"DEMO PREVIEW","mode.default":"Classic skin","mode.defaultHint":"Currently in classic skin: no adapter is read; showing the original replay preview. Click again for My fish.","mode.switchHint":"Switch to classic skin (no adapter read; original replay preview only).","source.defaultMode":"Classic skin · not connected (preview)","stage.ov.sharedValue":"shared organ value","connect.open":"Connect your fish","connect.crumb":"Connect","connect.kicker":"CONNECT YOUR FISH","connect.title":"Bring your fish over","connect.subtitle":"First see where your fish lives, then pick the card that fits and copy the note for DSH. Fisharium only reads state — it will not change your fish or make up numbers. Voice, microphone and camera are separate optional bridges; see below.","connect.start.title":"Pick one — no jargon needed yet","connect.start.subtitle":"You only need to answer: do you already have a fish whose state can be read?","connect.start.sampleTag":"SAMPLE · local static replay","connect.start.sampleTitle":"I don't have a fish yet — show me a sample","connect.start.sampleDesc":"Look at a pre-recorded sample fish. No network, no model call, no mic or camera permission.","connect.start.haveTag":"I have a fish · read-only connect","connect.start.haveTitle":"I already have a fish — connect it","connect.start.haveDesc":"Choose where your fish lives, copy a prompt to DSH, and let it write a read-only adapter.","connect.start.note":"The sample stays a sample — it will never pretend to be your real fish. Once a real fish is connected you can switch sources anytime.","connect.start.back":"← Choose again","connect.start.haveNote":"Follow 1 → 2 → 3. State stays read-only; voice / camera are separate bridges and won't turn on by themselves.","connect.sample.activeTitle":"You are viewing a sample fish","connect.sample.activeBody":"This is a built-in local static replay, not your fish. It cannot talk or control anything. Keep exploring the UI, or leave the sample to connect your own fish.","connect.sample.continue":"Keep viewing the sample","connect.sample.exit":"Leave sample and choose again","connect.sample.exitShort":"Leave sample","connect.status.adapters":"{n} adapter(s) installed","connect.status.none":"No outside adapter installed yet","connect.status.defaultOn":"Classic skin is on (no adapter read)","connect.status.defaultOff":"Classic skin is off","connect.status.exampleOn":"Built-in sample is on (just a look)","connect.status.exampleOff":"Built-in sample is off","connect.ways.title":"Where does your fish live?","connect.ways.nativeNote":"Right now only an installed Fisharium adapter can feed state; Classic skin and the built-in sample are just for looking around. For a file or API, ask DSH to write an adapter first — until then it is not connected. Call, voice, microphone and camera are separate provider/camera bridges; a state adapter does not enable them.","connect.method.adapter.title":"A DSH adapter is already installed","connect.method.adapter.desc":"That is how Xiaocheng got here. No adapter yet? DSH can write one for you.","connect.method.file.title":"Local JSON / export file","connect.method.file.desc":"Your fish can export JSON, or writes a file now and then. Ask DSH to read it and shape it into what Fisharium understands.","connect.method.api.title":"HTTP API / SSE / MQTT","connect.method.api.desc":"Already have a fish service or database running? Ask DSH for a read-only bridge; Fisharium itself never goes online.","connect.method.preview.title":"No fish yet — just look around","connect.method.preview.desc":"Classic skin and the built-in sample show the original replay. Numbers are only ?, nothing is read or made up.","connect.badge.native":"works right away","connect.badge.bridge":"needs a small bridge from DSH","connect.steps.title":"How to connect it","connect.step1":"See where your fish lives and pick its card above.","connect.step2":"Copy the note below to DSH and let it write and turn on the adapter.","connect.step3":"Come back to Fisharium and turn Classic skin off. When the source says your fish, you are connected. Missing organs show 未适配 or ?.","connect.prompt.title":"A note for DSH / another agent","connect.prompt.raw":"Markdown","connect.prompt.note":"Copy the whole block over. DSH will adapt it to how you keep your fish.","connect.prompt.copy":"Copy this","connect.prompt.copied":"Copied","connect.prompt.failed":"Didn’t copy — select the text below yourself.","call.open":"Call","call.crumb":"Video call","call.kicker":"FISHARIUM CALL","call.title":"Video call","call.subtitle":"An independent call window. Text, voice, microphone, camera and conversation belong to the provider you choose; some providers request the microphone only when you press Speak. Fisharium renders captions and stores no recordings.","call.source":"Provider","call.provider.choose":"Choose call provider","call.mockEnable":"Try the local mock (not a real call)","call.noProvider":"No call provider connected (read-only, disabled)","call.noProviderHint":"No window.Fisharium.registerCallProvider({ ... }) is registered. Nothing dials and the microphone is not requested.","call.openConnect":"Open Connect your fish for the guide","call.standby":"STANDBY","call.connected":"LIVE","call.peerLabel":"PEER","call.timer":"Call timer","call.captions":"Captions","call.noCaptions":"No captions yet","call.role.user":"You","call.role.peer":"Peer","call.role.system":"System","call.start":"Connect","call.hangup":"Hang up","call.mute":"Mute","call.unmute":"Unmute","call.outputMute":"Mute output","call.outputUnmute":"Unmute output","call.talk":"Speak","call.talkStop":"Done","call.textOpen":"Type","call.textClose":"Hide input","call.textInput":"Message text","call.textPlaceholder":"Type a message… (sent to the call provider)","call.send":"Send","call.textHint":"Captions stay in local memory; text you send is handled by the call provider and may be stored by it.","call.privacy":"No recording; captions stay in local memory.","call.privacyTalk":"Records only after tapping Speak; audio goes to local ASR, captions are not saved.","call.boundary":"Standalone Call module · fisharium.call.v1","call.mic.title":"Microphone unavailable","call.mic.permission_denied":"Microphone permission was denied. Allow it in the system/DSH and retry; the text channel still works.","call.mic.no_device":"No microphone device was found.","call.mic.unreadable":"Another program is using the microphone.","call.mic.unsupported":"This environment does not support microphone capture.","call.mic.textFallback":"You can keep using the text channel (memory only).","call.error":"Call error","call.audioError":"Audio playback failed","call.mockShort":"Local mock (demo)","call.subtitle.waiting":"Waiting for the fish to speak…","call.subtitle.peer":"LIVE CAPTIONS · PEER","call.subtitle.user":"LIVE CAPTIONS · YOU","call.subtitle.system":"LIVE · SYSTEM","dyn.kicker":"Dynamic anatomy","dyn.detail":"Part detail","dyn.back":"Back to group","dyn.metrics":"All readings","dyn.history":"History","dyn.noMetrics":"No metrics reported","dyn.noTrend":"NO TREND · no direct series","dyn.noPct":"No usable % metric; showing readings instead","dyn.noBars":"At least 2 metrics are needed for bars","dyn.statusReported":"REPORTED","dyn.partsCount":"{n} parts","dyn.groupsAria":"Dynamic anatomy groups","dyn.noGroup":"Ungrouped","dyn.noParts":"No parts reported in this group","dyn.noPartsHint":"No empty or locked placeholders were added.","dyn.warnings":"Data warnings","dyn.neutralTitle":"No fish connected yet","dyn.neutralSub":"No adapter has reported a state. This stays empty: no 15-organ template, no invented values.","dyn.neutralAction":"Connect your fish","action.parts":"Parts overview","nav.parts":"Parts overview","room.aria":"Digital-life room","connect.extra.title":"Voice, microphone and camera are separate bridges","connect.extra.note":"The four cards above connect state only. Voice out, microphone input and camera presence (0.24–0.26) are not inside dsh-fisharium and are not enabled by a state adapter. They are optional CallProvider / camera bridges. With no bridge, missing config or a stopped service they show not connected, blocked or failed — no fake dialing, fake video or fake data.","connect.extra.voice":"Voice out (audioOut): the provider may speak her text replies through its own TTS or play her native voice messages. Fisharium ships no TTS, stores no audio and never touches keys.","connect.extra.mic":"Microphone in (pushToTalk): nothing is requested until you press Speak. Then the provider owns mic, recorder and ASR, and feeds the same conversation. Recording ends on Done, blur, hang-up or unload. It needs the provider and its ASR.","connect.extra.camera":"Camera presence (provider.camera): needs a separate camera bridge. DSH’s main window refuses direct getUserMedia camera; the reference uses a local Python/OpenCV helper to detect a face/light on this machine. Frames stay local and are not sent to AstrBot or uploaded; no bridge means CAMERA BLOCKED only.","connect.extra.own":"The author’s fisharium-call-lanwei is only a local reference bridge tied to the author’s AstrBot/8899, SenseVoice/8898, ffmpeg, Python+OpenCV and Breeze Blue setup — not a universal one-click package. Change URLs, paths and services for your machine; read secrets from local credentials or env vars, never paste them into code, screenshots, prompts, state docs or logs. If you cannot set it up, the state panel and Classic skin still work.","nb.adopt":"Adopt a newborn fish","nb.resume":"Return to my fish","nb.pressure":"Sleep pressure","nb.waking":"Awake","nb.sleeping":"Asleep","nb.sleep":"Sleep pressure sent it to sleep.","nb.quiet":"Taps only make ripples. No energy spent or signals learned.","nb.awake":"It’s awake. Try tapping twice.","nb.remember":"It woke up and still remembers #01.","nb.first":"Start at its first awakening","nb.local":"Local simulation · No model · Offline","nb.volatile":"This session only","nb.welcome":"First encounter","nb.invite":"Teach it a signal. Then dive into its seven systems to see what it learned.","nb.start":"Tap twice. Will it remember?","nb.listening":"Listening · {n}","nb.ask":"Are you calling me?","nb.tap":"Tap","nb.confirm":"Yes, come here","nb.learned":"Learned · Two taps = come closer","nb.learnedRest":"Learned. It needs a rest.","nb.hit":"It remembers! It swims closer.","nb.echo":"It taps twice in reply.","nb.miss":"{n} taps. It hesitates.","nb.rest":"It remembers, but only flicks a fin. Low energy.","nb.forgot":"Forgot #01. You can teach it again.","nb.retry":"Try two taps or three, then dive to see its response.","nb.hint":"Tap twice quickly, then wait half a second.","nb.teach":"Confirm to teach it this signal.","nb.empty":"No memories yet","nb.record":"#01  Two taps → Approach","nb.forget":"Forget","nb.dive":"Inner systems   DIVE","nb.exit":"Exit Newborn","nb.connect":"Connect your fish / AI","nb.sample":"Explore the sample Room","nb.back":"Back to Newborn","nb.info":"Use the existing fish option in the Fisharium plugin. Conversation requires your own Call Provider.","nb.energy":"Energy","nb.taps":"Taps","nb.interval":"Gap","nb.calm":"Calm","nb.idle":"Idle","nb.signal":"Listening","nb.memory":"Memory","nb.memory01":"Memory #01","nb.observe":"Observe","nb.approach":"Approach","nb.hesitate":"Hesitate","nb.familiar":"Familiarity","nb.resting":"Rest","nb.surface":"↑ Surface"}}
    const CSS = "/* Fisharium 鱼境 v0 — plugin-local styles.\n   Host chrome uses --dsw-alias-* tokens; the inner HUD viewport is artwork with\n   its own palette (the old replay's deep-space look). All animation is wrapped\n   in prefers-reduced-motion: no-preference and only enabled while motion is on. */\n\n.fh-root {\n  --fh-sans: \"Noto Sans SC\", \"Source Han Sans SC\", \"Microsoft YaHei\", \"Segoe UI\", sans-serif;\n  --fh-mono: Bahnschrift, Consolas, \"SF Mono\", ui-monospace, monospace;\n  --fh-display: \"Songti SC\", \"Noto Serif SC\", \"SimSun\", \"Segoe UI\", serif;\n  --fh-ink: #e7f3ff;\n  --fh-ink-dim: #a9c0d4;\n  --fh-ink-faint: #7f97ad;\n  --fh-line: rgba(120, 176, 224, .22);\n  --fh-line-strong: rgba(147, 214, 255, .44);\n  --fh-space: #050b15;\n  --fh-live: #7ee8ae;\n  --fh-partial: #ffd08a;\n  --fh-design: #d5bcff;\n  --fh-unavail: #a6bdd1;\n  --fh-locked: #8da3b8;\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  position: relative;\n  overflow: hidden;\n  background: var(--dsw-alias-bg-base, #0b1018);\n  color: var(--dsw-alias-label-primary, #e7f3ff);\n  font-family: var(--fh-sans);\n  container-type: inline-size;\n  container-name: fhroot;\n  font-size: 13px;\n  line-height: 1.5;\n  -webkit-font-smoothing: antialiased;\n}\n\n.fh-root *, .fh-root *::before, .fh-root *::after { box-sizing: border-box; }\n.fh-root button { font: inherit; color: inherit; }\n.fh-root :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #66cfff); outline-offset: 2px; }\n.fh-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }\n\n/* ── host-token chrome ─────────────────────────────────────────────── */\n\n.fh-top {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  padding: 10px 20px;\n  background: var(--dsw-alias-bg-base, #0b1018);\n  color: var(--dsw-alias-label-primary, #e7f3ff);\n  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .2));\n}\n.fh-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.fh-brand-mark { width: 24px; height: 24px; flex: none; color: var(--dsw-alias-brand-primary, #66cfff); }\n.fh-brand-title { display: block; font-size: 14px; font-weight: 650; letter-spacing: .02em; white-space: nowrap; }\n.fh-brand-sub { display: block; margin-top: 1px; font-size: 10px; color: var(--dsw-alias-label-secondary, #9db0c4); white-space: nowrap; }\n\n.fh-crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; min-width: 0; flex: 1; }\n.fh-crumb {\n  border: 0; background: transparent; cursor: pointer; padding: 4px 7px; border-radius: 6px;\n  font-size: 12px; color: var(--dsw-alias-label-secondary, #9db0c4); white-space: nowrap;\n}\n.fh-crumb:hover { color: var(--dsw-alias-label-primary, #e7f3ff); background: var(--dsw-alias-bg-layer-2, rgba(120, 160, 200, .12)); }\n.fh-crumb[aria-current=\"page\"] { color: var(--dsw-alias-label-primary, #e7f3ff); font-weight: 600; }\n.fh-crumb-sep { color: var(--dsw-alias-label-secondary, #73859a); font-size: 11px; opacity: .7; }\n\n.fh-top-meta { display: flex; align-items: center; gap: 8px; flex: none; }\n.fh-src {\n  display: inline-flex; align-items: center; gap: 6px; max-width: 300px;\n  padding: 4px 9px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25));\n  font-size: 11px; color: var(--dsw-alias-label-secondary, #9db0c4); white-space: nowrap;\n  overflow: hidden; text-overflow: ellipsis;\n}\n.fh-src-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-idle-primary, #7f93a8); }\n.fh-src[data-kind=\"adapter\"] .fh-src-dot { background: var(--dsw-alias-state-success-primary, #54c68a); }\n.fh-src[data-kind=\"invalid\"] .fh-src-dot, .fh-src[data-kind=\"error\"] .fh-src-dot { background: var(--dsw-alias-state-error-primary, #e36d6d); }\n.fh-src[data-kind=\"loading\"] .fh-src-dot { background: var(--dsw-alias-state-warn-primary, #dfa958); }\n\n.fh-topbtn {\n  display: inline-flex; align-items: center; gap: 5px; cursor: pointer; white-space: nowrap;\n  padding: 5px 10px; border-radius: 7px; font-size: 12px;\n  border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25));\n  background: var(--dsw-alias-bg-layer-1, rgba(120, 160, 200, .08));\n  color: var(--dsw-alias-label-primary, #e7f3ff);\n}\n.fh-topbtn:hover { border-color: var(--dsw-alias-border-l2, rgba(160, 200, 240, .4)); background: var(--dsw-alias-bg-layer-2, rgba(120, 160, 200, .16)); }\n.fh-root .fh-topbtn.fh-phone-open { border-color: rgba(121, 215, 255, .5); color: #e3f6ff; }\n.fh-root .fh-topbtn.fh-phone-open::before { content: \"↗\"; color: #8aefff; font-size: 11px; line-height: 1; }\n.fh-root .fh-phone-notice { position: fixed; z-index: 120; top: 68px; left: 50%; transform: translateX(-50%); max-width: min(92vw, 560px); display: flex; align-items: center; gap: 10px; padding: 9px 13px; border-radius: 10px; border: 1px solid rgba(140, 210, 255, .4); background: #071522; color: #dff3ff; font-size: 13px; box-shadow: 0 10px 30px rgba(0, 0, 0, .4); }\n.fh-root .fh-phone-notice button { background: none; border: 0; color: #9bd7ff; cursor: pointer; font: inherit; padding: 0 4px; }\n.fh-root.fh-mobile .fh-phone-notice { display: none; }\n\n.fh-viewport { flex: 1 1 auto; min-height: 0; overflow: auto; position: relative; background: var(--fh-space); color: var(--fh-ink); scrollbar-color: #36516c #060c17; }\n.fh-viewport::-webkit-scrollbar { width: 10px; height: 10px; }\n.fh-viewport::-webkit-scrollbar-thumb { background: #2e455c; border-radius: 8px; border: 2px solid #060c17; }\n.fh-viewport::-webkit-scrollbar-track { background: #060c17; }\n\n/* ── entry stage ───────────────────────────────────────────────────── */\n\n.fh-stage {\n  position: relative; isolation: isolate; overflow: hidden;\n  height: 100%; min-height: 0; display: flex; flex-direction: column;\n  gap: 8px; padding: 14px 22px 12px;\n  color: var(--fh-ink); background: #040911;\n  --fh-cell-gap: 14px;\n}\n.fh-room { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -3; opacity: .72; filter: saturate(.88) brightness(.68) contrast(1.02); }\n.fh-veil {\n  position: absolute; inset: 0; z-index: -2; pointer-events: none;\n  background-color: rgba(3, 7, 13, var(--fh-veil-extra, .22));\n  background:\n    radial-gradient(ellipse 34% 46% at 50% 42%, rgba(127, 190, 255, .18), rgba(49, 92, 148, .05) 48%, transparent 72%),\n    radial-gradient(ellipse 90% 92% at 50% 48%, transparent 30%, rgba(1, 4, 9, .68) 100%),\n    linear-gradient(180deg, rgba(3, 7, 13, .8) 0%, rgba(4, 10, 18, .22) 22%, rgba(3, 8, 15, .5) 72%, rgba(2, 6, 11, .92) 100%);\n}\n.fh-stage[data-bg=\"theme\"] { background: var(--dsw-alias-bg-base, #050b15); }\n.fh-stage[data-bg=\"theme\"] .fh-veil {\n  background-color: rgba(3, 7, 13, var(--fh-veil-extra, .2));\n  background:\n    radial-gradient(ellipse 34% 46% at 50% 42%, rgba(127, 190, 255, .14), transparent 72%),\n    radial-gradient(ellipse 90% 92% at 50% 48%, transparent 30%, rgba(1, 4, 9, .55) 100%),\n    linear-gradient(180deg, rgba(3, 7, 13, .45), rgba(4, 10, 18, .1) 28%, rgba(2, 6, 11, .55));\n}\n.fh-stage[data-bg=\"theme\"].fh-light-bg { background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 22%, #06101c 78%); }\n.fh-stars { position: absolute; inset: 0; z-index: -2; pointer-events: none; opacity: .55;\n  background-image:\n    radial-gradient(1px 1px at 12% 28%, rgba(188, 226, 255, .85) 50%, transparent 51%),\n    radial-gradient(1px 1px at 26% 12%, rgba(188, 226, 255, .55) 50%, transparent 51%),\n    radial-gradient(1px 1px at 71% 18%, rgba(188, 226, 255, .65) 50%, transparent 51%),\n    radial-gradient(1px 1px at 86% 38%, rgba(188, 226, 255, .5) 50%, transparent 51%),\n    radial-gradient(1px 1px at 44% 8%, rgba(188, 226, 255, .45) 50%, transparent 51%),\n    radial-gradient(1px 1px at 57% 30%, rgba(188, 226, 255, .55) 50%, transparent 51%);\n  background-size: 520px 420px, 470px 380px, 610px 450px, 550px 500px, 430px 360px, 600px 420px;\n}\n\n.fh-hudtop { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex: none; min-height: 42px; }\n.fh-lifebrand { display: flex; align-items: center; gap: 10px; min-width: 0; }\n.fh-eye { width: 26px; height: 26px; flex: none; border-radius: 50%; border: 1px solid rgba(120, 200, 255, .6); display: grid; place-items: center; box-shadow: 0 0 18px rgba(72, 157, 231, .35), inset 0 0 12px rgba(72, 157, 231, .25); }\n.fh-eye i { width: 8px; height: 8px; border-radius: 50%; background: #a9e7ff; box-shadow: 0 0 10px #7fd5ff; }\n.fh-lifebrand h1 { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: .04em; line-height: 1.2; display: flex; align-items: center; gap: 8px; }\n.fh-lifebrand h1 small { font: 600 10px/1 var(--fh-mono); letter-spacing: .08em; padding: 3px 6px; border: 1px solid rgba(140, 200, 240, .4); border-radius: 3px; color: #bfe7ff; }\n.fh-lifebrand p { margin: 3px 0 0; font-size: 9px; letter-spacing: .13em; color: rgba(176, 206, 232, .62); white-space: nowrap; }\n.fh-sysname { display: flex; align-items: baseline; gap: 10px; min-width: 0; text-align: center; font-family: var(--fh-display); }\n.fh-sysname .fh-sys-tag { font: 600 10px/1 var(--fh-mono); letter-spacing: .22em; color: rgba(180, 210, 235, .62); white-space: nowrap; }\n.fh-sysname strong { font-size: 25px; font-weight: 700; letter-spacing: .07em; color: #f2f9ff; white-space: nowrap; text-shadow: 0 0 22px rgba(100, 180, 255, .22); }\n.fh-sysname .fh-sys-day { font-size: 11px; color: rgba(180, 206, 230, .62); white-space: nowrap; }\n.fh-hudright { display: flex; align-items: center; gap: 8px; flex: none; }\n.fh-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(255, 190, 106, .42); background: rgba(55, 36, 9, .42); color: #ffd59a; font: 600 10px/1 var(--fh-mono); letter-spacing: .06em; white-space: nowrap; }\n.fh-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #ffbd6b; }\n.fh-hudbtn { border: 1px solid rgba(138, 194, 232, .26); background: rgba(9, 22, 37, .55); border-radius: 5px; padding: 5px 9px; font-size: 11px; line-height: 1; color: #cfe5f6; cursor: pointer; white-space: nowrap; }\n.fh-hudbtn:hover:not(:disabled) { border-color: rgba(166, 226, 255, .6); color: #fff; background: rgba(22, 54, 82, .7); }\n.fh-hudbtn:disabled { opacity: .5; cursor: default; }\n\n.fh-strip { position: relative; flex: none; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0; border-top: 1px solid var(--fh-line); border-bottom: 1px solid var(--fh-line); background: linear-gradient(180deg, rgba(8, 20, 35, .6), rgba(4, 12, 22, .42)); }\n.fh-cell { min-width: 0; padding: 7px 14px 7px; border-left: 1px solid rgba(118, 166, 205, .14); }\n.fh-cell:first-child { border-left: 0; }\n.fh-cell span { display: block; font: 600 9px/1.2 var(--fh-mono); letter-spacing: .08em; color: rgba(189, 216, 239, .8); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-cell b { display: inline-block; margin-top: 2px; font: 650 14px/1.25 var(--fh-mono); color: #eaf6ff; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.fh-cell b small { font-size: 10px; font-weight: 500; color: rgba(176, 206, 232, .58); margin-left: 2px; }\n.fh-cell .fh-bar { display: inline-block; vertical-align: middle; width: 54px; height: 2px; margin-left: 8px; background: rgba(127, 176, 215, .18); overflow: hidden; }\n.fh-cell .fh-bar i { display: block; height: 100%; background: linear-gradient(90deg, #3d9cdd, #a4e7ff); }\n.fh-strip-flag { position: absolute; right: 12px; top: -8px; padding: 1px 6px; border-radius: 3px; background: #2a1d08; border: 1px solid rgba(255, 191, 106, .45); color: #ffd08a; font: 600 8px/1.4 var(--fh-mono); letter-spacing: .12em; }\n\n.fh-main { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(178px, 228px) minmax(0, 1fr) minmax(200px, 250px); gap: 22px; padding-top: 2px; }\n.fh-left, .fh-right { min-height: 0; min-width: 0; display: flex; flex-direction: column; gap: 10px; padding-top: 4px; }\n.fh-left { overflow: hidden; }\n.fh-right { overflow: hidden; }\n.fh-obs { display: flex; align-items: center; gap: 8px; padding: 2px 2px 0; }\n.fh-obs-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: #8bdcff; box-shadow: 0 0 9px rgba(125, 213, 255, .7); }\n.fh-obs b { display: block; font-size: 12px; font-weight: 600; letter-spacing: .06em; color: #d9ebfa; }\n.fh-obs span { display: block; font: 500 8.5px/1.25 var(--fh-mono); letter-spacing: .09em; color: rgba(178, 206, 231, .72); }\n\n.fh-block { min-width: 0; }\n.fh-blockh { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid rgba(121, 172, 214, .18); }\n.fh-blockh span { font: 600 9.5px/1.2 var(--fh-mono); letter-spacing: .09em; color: rgba(195, 221, 242, .84); white-space: nowrap; }\n.fh-blockh i { font: normal 600 8px/1.2 var(--fh-mono); letter-spacing: .08em; color: rgba(255, 205, 138, .8); border: 1px solid rgba(255, 190, 106, .26); border-radius: 2px; padding: 1px 4px; }\n.fh-kpis { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }\n.fh-kpi { min-width: 0; padding: 7px 8px 6px; border: 1px solid rgba(117, 169, 212, .16); background: rgba(8, 21, 37, .42); border-radius: 4px; }\n.fh-kpi span { display: block; font-size: 10.5px; color: rgba(183, 211, 236, .82); white-space: nowrap; }\n.fh-kpi b { display: inline-block; margin-top: 1px; font: 650 20px/1.1 var(--fh-mono); letter-spacing: -.01em; color: #eff8ff; font-variant-numeric: tabular-nums; }\n.fh-kpi em { margin-left: 3px; font: normal 500 9px/1 var(--fh-sans); color: rgba(166, 200, 229, .62); }\n.fh-rows { display: flex; flex-direction: column; }\n.fh-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 3px 0; border-bottom: 1px solid rgba(113, 156, 191, .08); font-size: 10.5px; }\n.fh-row span { color: rgba(177, 205, 229, .78); font-family: var(--fh-mono); letter-spacing: .03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-row b { font-weight: 500; color: rgba(224, 240, 253, .9); white-space: nowrap; font-variant-numeric: tabular-nums; }\n\n.fh-center { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; }\n.fh-art { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; }\n.fh-ringwrap { position: absolute; left: 50%; top: 49%; width: min(112%, 720px); aspect-ratio: 1 / 1; transform: translate(-50%, -50%); display: grid; place-items: center; pointer-events: none; }\n.fh-ring { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 0 18px rgba(71, 156, 230, .22)); }\n.fh-ring .fh-r-base { fill: none; stroke: rgba(123, 186, 229, .2); stroke-width: 1; }\n.fh-ring .fh-r-ticks { fill: none; stroke: rgba(155, 214, 250, .42); stroke-width: 2; stroke-dasharray: 1 10; }\n.fh-ring .fh-r-arc { fill: none; stroke: rgba(167, 227, 255, .82); stroke-width: 2.2; stroke-linecap: round; }\n.fh-ring .fh-r-arc-soft { fill: none; stroke: rgba(104, 178, 229, .38); stroke-width: 1.2; stroke-linecap: round; }\n.fh-ring .fh-r-dot { fill: #c2efff; }\n.fh-ring-rot, .fh-ring-rot-rev { transform-origin: 400px 400px; }\n.fh-wm { position: absolute; top: 45%; left: 50%; transform: translate(-50%, -50%); font: 800 clamp(70px, 11.5cqw, 168px)/1 var(--fh-sans); letter-spacing: -.03em; color: rgba(188, 224, 250, .11); text-shadow: 0 0 34px rgba(126, 186, 236, .08); white-space: nowrap; pointer-events: none; }\n.fh-wincode { position: absolute; left: 8%; bottom: 15%; font: 500 8.5px/1.2 var(--fh-mono); letter-spacing: .12em; color: rgba(167, 207, 237, .68); white-space: nowrap; }\n.fh-scanline { position: absolute; left: 6%; right: 6%; top: 20%; height: 1px; background: linear-gradient(90deg, transparent, rgba(150, 224, 255, .5), transparent); box-shadow: 0 0 12px rgba(113, 199, 246, .28); opacity: .7; pointer-events: none; }\n.fh-pethalo { position: absolute; left: 50%; top: 46%; width: 42%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle, rgba(139, 203, 255, .24), rgba(66, 133, 201, .09) 42%, transparent 70%); filter: blur(10px); pointer-events: none; }\n.fh-petvid { position: absolute; left: 50%; top: 46%; height: 126%; aspect-ratio: 16 / 9; width: auto; max-width: none; transform: translate(-50%, -50%); object-fit: contain; pointer-events: none; user-select: none;\n  opacity: 0; transition: opacity .32s ease; will-change: opacity;\n  filter: brightness(1.03) contrast(1.02) drop-shadow(0 12px 18px rgba(0, 0, 0, .55)); }\n.fh-petvid.is-on { opacity: 1; }\n.fh-caption { flex: none; position: relative; z-index: 2; margin-top: -8px; text-align: center; text-shadow: 0 2px 12px rgba(0, 3, 8, .9), 0 0 3px rgba(0, 3, 8, .9); }\n.fh-capname { display: flex; align-items: baseline; justify-content: center; flex-wrap: wrap; gap: 8px; font-family: var(--fh-display); }\n.fh-capname b { font-size: 19px; font-weight: 700; letter-spacing: .06em; color: #f4fbff; }\n.fh-capname .fh-capmood { font-family: var(--fh-sans); font-size: 14px; font-weight: 600; color: #ecf7ff; }\n.fh-capsub { margin-top: 2px; font: 500 8.5px/1.4 var(--fh-mono); letter-spacing: .24em; color: rgba(190, 220, 243, .82); }\n.fh-capmeta { display: flex; justify-content: center; gap: 14px; margin-top: 2px; font-size: 10.5px; color: rgba(208, 229, 247, .84); }\n.fh-demo-tag { display: inline-block; margin-left: 4px; padding: 1px 5px; border: 1px solid rgba(255, 189, 107, .45); border-radius: 3px; font: 600 8px/1.4 var(--fh-mono); letter-spacing: .08em; color: #ffd08a; vertical-align: 2px; }\n\n.fh-rechead { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; }\n.fh-rechead span { font: 600 9.5px/1.2 var(--fh-mono); letter-spacing: .09em; color: rgba(195, 221, 242, .84); }\n.fh-rechead i { font: normal 600 8px/1.2 var(--fh-mono); letter-spacing: .08em; color: #ffd08a; border: 1px solid rgba(255, 190, 106, .26); border-radius: 2px; padding: 1px 4px; }\n.fh-recog { padding-bottom: 6px; border-bottom: 1px solid rgba(121, 172, 214, .18); }\n.fh-orbrow { display: flex; align-items: center; gap: 9px; }\n.fh-orb { width: 72px; height: 72px; flex: none; color: rgba(141, 205, 245, .72); }\n.fh-orb svg { width: 100%; height: 100%; overflow: visible; }\n.fh-orb .fh-orbline { fill: none; stroke: currentColor; stroke-width: 1; opacity: .66; }\n.fh-orb .fh-orbdot { fill: #c8efff; opacity: .9; }\n.fh-orb-rot { transform-origin: 60px 60px; }\n.fh-reclist { flex: 1; min-width: 0; }\n.fh-recrow { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 2px 0; font-size: 10px; }\n.fh-recrow span { font: 500 8.5px/1.2 var(--fh-mono); letter-spacing: .07em; color: rgba(177, 205, 229, .76); }\n.fh-recrow b { font-weight: 500; color: rgba(229, 243, 255, .9); text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-readings { padding-top: 2px; }\n.fh-reading { margin-top: 8px; }\n.fh-reading-top { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 10px; }\n.fh-reading-top span { color: rgba(187, 214, 237, .84); }\n.fh-reading-top b { font: 600 11px/1.2 var(--fh-mono); color: #e9f6ff; font-variant-numeric: tabular-nums; }\n.fh-readingtrack { margin-top: 4px; height: 3px; background: rgba(110, 157, 196, .16); }\n.fh-readingfill { display: block; height: 100%; width: var(--v); background: var(--c); box-shadow: 0 0 9px color-mix(in srgb, var(--c) 36%, transparent); }\n.fh-demonote { margin-top: auto; padding: 8px 9px; border: 1px dashed rgba(255, 190, 106, .3); border-radius: 4px; background: rgba(32, 22, 7, .28); }\n.fh-demonote b { display: block; font-size: 10px; font-weight: 600; color: #ffd08a; letter-spacing: .04em; }\n.fh-demonote p { margin: 3px 0 0; font-size: 10.5px; line-height: 1.5; color: rgba(244, 224, 196, .9); }\n\n.fh-dock { flex: none; display: flex; align-items: center; gap: 10px; padding: 5px 9px; border: 1px solid rgba(116, 170, 214, .22); border-radius: 7px; background: rgba(6, 17, 30, .76); box-shadow: 0 12px 28px rgba(0, 3, 10, .38), inset 0 1px 0 rgba(142, 216, 255, .07); backdrop-filter: blur(8px); }\n.fh-docklabel { font: 600 8px/1.2 var(--fh-mono); letter-spacing: .08em; color: rgba(160, 194, 224, .6); white-space: nowrap; }\n.fh-dockitems { flex: 1; display: flex; align-items: center; gap: 4px; min-width: 0; overflow-x: auto; scrollbar-width: none; }\n.fh-dockitems::-webkit-scrollbar { display: none; }\n.fh-dockitems { padding: 4px 4px; margin: -4px -4px; }\n.fh-dockchip { display: inline-flex; align-items: center; gap: 5px; flex: none; cursor: pointer; border: 1px solid rgba(111, 166, 210, .28); border-radius: 5px; padding: 6px 9px; background: rgba(8, 22, 38, .62); color: #e3f1fd; }\n.fh-dockchip:hover { border-color: rgba(150, 214, 252, .62); background: rgba(27, 68, 102, .7); }\n.fh-dockchev { width: 10px; height: 10px; opacity: .6; margin-left: 1px; }\n.fh-dockchip .fh-dockdot { width: 5px; height: 5px; border-radius: 50%; background: var(--c); box-shadow: 0 0 7px var(--c); flex: none; }\n.fh-dockchip b { font: 600 8px/1 var(--fh-mono); color: rgba(166, 195, 221, .58); }\n.fh-dockchip span { font-size: 12px; white-space: nowrap; }\n.fh-dockmore { display: inline-flex; gap: 6px; flex: none; }\n.fh-dockmore button { border: 1px solid rgba(134, 196, 236, .3); border-radius: 4px; background: rgba(18, 44, 69, .55); color: #d6eeff; padding: 5px 9px; font-size: 10px; cursor: pointer; white-space: nowrap; }\n.fh-dockmore button:hover { border-color: rgba(169, 228, 255, .66); background: rgba(30, 82, 119, .7); }\n\n.fh-capsule { flex: none; display: flex; flex-direction: column; align-items: center; min-height: 0; margin: 1px 0 3px; }\n.fh-capsule-tag { display: flex; align-items: center; gap: 5px; align-self: flex-start; font: 600 8px/1.2 var(--fh-mono); letter-spacing: .12em; color: rgba(180, 217, 243, .76); }\n.fh-capsule-dot { width: 5px; height: 5px; border-radius: 50%; background: #8adfff; box-shadow: 0 0 7px rgba(138, 223, 255, .7); flex: none; }\n.fh-capsule-svg { display: block; width: 100%; max-width: 220px; height: auto; margin: 0 auto; filter: drop-shadow(0 0 16px rgba(70, 150, 220, .18)); }\n.fh-capsule-foot { align-self: flex-start; font: 500 7.5px/1.3 var(--fh-mono); letter-spacing: .08em; color: rgba(170, 201, 229, .62); }\n.fh-cap-rotor { transform-origin: 120px 170px; }\n\n.fh-hudfoot { flex: none; display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr); align-items: end; gap: 22px; padding: 2px 2px 0; }\n.fh-clocklabel { font: 600 8.5px/1.2 var(--fh-mono); letter-spacing: .1em; color: rgba(181, 209, 234, .78); }\n.fh-clock { font: 600 clamp(24px, 2.4cqw, 36px)/1.15 var(--fh-mono); letter-spacing: .01em; color: #f1f8ff; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.fh-clock small { font: 500 10px/1 var(--fh-mono); letter-spacing: .2em; color: rgba(166, 196, 224, .55); margin-left: 8px; }\n.fh-clock.is-locked { font-family: var(--fh-sans); font-size: clamp(22px, 2.1cqw, 30px); letter-spacing: .04em; color: rgba(190, 212, 234, .62); }\n.fh-clockhint { margin-top: 3px; max-width: 46ch; font-size: 10px; line-height: 1.5; color: rgba(178, 206, 232, .7); }\n.fh-footdemo { font-style: normal; margin-left: 5px; padding: 1px 4px; border: 1px solid rgba(255, 189, 107, .34); border-radius: 2px; font-size: 7px; letter-spacing: .05em; color: #ffd08a; }\n.fh-footmeter { min-width: 0; padding-bottom: 6px; }\n.fh-footline { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font: 600 8.5px/1.2 var(--fh-mono); letter-spacing: .08em; color: rgba(181, 209, 234, .78); }\n.fh-footline b { font-size: 10px; color: #e7f4ff; letter-spacing: .02em; white-space: nowrap; }\n.fh-foottrack { margin-top: 5px; height: 2px; background: rgba(110, 157, 196, .18); }\n.fh-foottrack i { display: block; height: 100%; width: var(--v); background: linear-gradient(90deg, #3e9edf, #9fe6ff); }\n\n/* ── detail pages ──────────────────────────────────────────────────── */\n\n.fh-detail {\n  --fh-pad: clamp(16px, 2.6cqw, 34px); position: relative; min-height: 100%; padding: 26px var(--fh-pad) 22px;\n  color: var(--fh-ink); background:\n    radial-gradient(ellipse 50% 40% at 18% 0%, rgba(66, 135, 196, .22), transparent 70%),\n    radial-gradient(ellipse 40% 40% at 92% 20%, rgba(52, 100, 150, .16), transparent 70%),\n    linear-gradient(180deg, #07101c 0%, #050b15 52%, #040911 100%);\n}\n.fh-detail::before { content: \"\"; position: absolute; inset: 0 0 auto; height: 1px; background: linear-gradient(90deg, transparent, rgba(124, 198, 248, .45), transparent); pointer-events: none; }\n.fh-detail::after { content: \"\"; position: absolute; inset: auto 0 0; height: 160px; pointer-events: none; background: linear-gradient(180deg, transparent, rgba(3, 8, 15, .7)); z-index: 0; }\n.fh-detail > * { position: relative; z-index: 1; }\n\n.fh-dhead { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 26px; margin-bottom: 20px; }\n.fh-dhead-main { min-width: 0; max-width: 920px; }\n.fh-kicker { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; font: 600 10px/1.2 var(--fh-mono); letter-spacing: .16em; color: rgba(174, 216, 247, .82); text-transform: uppercase; }\n.fh-kicker .fh-code { padding: 2px 6px; border: 1px solid rgba(135, 198, 242, .38); border-radius: 3px; color: #c8ecff; letter-spacing: .08em; }\n.fh-dtitle { margin: 0; font-family: var(--fh-display); font-size: clamp(26px, 3.1cqw, 42px); line-height: 1.15; font-weight: 700; letter-spacing: .03em; color: #f2f9ff; text-wrap: balance; }\n.fh-dtitle small { margin-left: 10px; font: 500 11px/1.2 var(--fh-mono); letter-spacing: .12em; color: rgba(174, 206, 233, .72); }\n.fh-dsub { margin: 8px 0 0; max-width: 72ch; font-size: 13px; line-height: 1.75; color: rgba(217, 234, 249, .88); }\n.fh-dactions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n.fh-btn { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; padding: 7px 12px; border-radius: 6px; font-size: 12px; color: #d9edff; border: 1px solid rgba(132, 190, 232, .32); background: rgba(13, 34, 55, .62); }\n.fh-btn:hover { border-color: rgba(168, 226, 255, .68); background: rgba(25, 65, 98, .68); color: #fff; }\n.fh-btn[disabled] { opacity: .45; cursor: default; }\n.fh-btn-primary { background: rgba(40, 114, 164, .64); border-color: rgba(140, 216, 255, .55); color: #f0fbff; }\n\n.fh-meta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-bottom: 22px; font-size: 12px; color: rgba(200, 222, 242, .82); }\n.fh-statline { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.fh-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }\n.fh-st { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px; border-radius: 999px; border: 1px solid color-mix(in srgb, currentColor 40%, transparent); background: color-mix(in srgb, currentColor 11%, transparent); font: 600 10px/1.4 var(--fh-mono); letter-spacing: .04em; white-space: nowrap; }\n.fh-st[data-s=\"live\"] { color: var(--fh-live); }\n.fh-st[data-s=\"partial\"] { color: var(--fh-partial); }\n.fh-st[data-s=\"design_only\"] { color: var(--fh-design); }\n.fh-st[data-s=\"unavailable\"] { color: var(--fh-unavail); }\n.fh-st[data-s=\"locked\"] { color: #a8bdd2; border-color: rgba(160, 186, 210, .4); background: rgba(110, 135, 160, .15); }\n.fh-st .fh-st-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }\n\n.fh-section { margin-top: 26px; }\n.fh-section-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px 14px; margin-bottom: 12px; padding-bottom: 7px; border-bottom: 1px solid rgba(121, 172, 214, .2); }\n.fh-section-head h2 { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: .02em; color: #ecf7ff; display: flex; align-items: baseline; gap: 9px; }\n.fh-section-head h2 span { font: 600 9px/1.2 var(--fh-mono); letter-spacing: .12em; color: rgba(155, 195, 228, .55); }\n.fh-section-head p { margin: 0; font-size: 11.5px; color: rgba(190, 216, 238, .78); }\n\n.fh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(232px, 1fr)); gap: 10px; }\n.fh-grid-organs { grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); }\n\n.fh-card {\n  display: flex; flex-direction: column; align-items: stretch; gap: 5px; text-align: left; cursor: pointer;\n  min-width: 0; padding: 12px 13px 11px; border-radius: 7px; color: #e6f2fd;\n  border: 1px solid rgba(111, 165, 207, .24); background: linear-gradient(160deg, rgba(15, 37, 60, .68), rgba(7, 19, 34, .58));\n  transition: border-color .16s ease, background-color .16s ease, transform .16s ease, opacity .16s ease;\n}\n.fh-card:hover { border-color: rgba(145, 213, 255, .62); background: linear-gradient(160deg, rgba(21, 53, 84, .8), rgba(9, 26, 45, .7)); transform: translateY(-1px); }\n.fh-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n.fh-card-id { font: 600 10.5px/1.2 var(--fh-mono); letter-spacing: .07em; color: rgba(190, 221, 245, .8); }\n.fh-card-name { font-size: 14px; font-weight: 600; line-height: 1.4; letter-spacing: .015em; color: #eff8ff; overflow-wrap: anywhere; }\n.fh-card-tag { font: 500 10px/1.35 var(--fh-mono); letter-spacing: .07em; color: rgba(170, 205, 233, .76); overflow-wrap: anywhere; }\n.fh-card-desc { margin-top: 2px; font-size: 12.5px; line-height: 1.65; color: rgba(205, 225, 243, .86); overflow-wrap: anywhere; }\n.fh-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 8px; font-size: 11.5px; color: rgba(188, 214, 236, .8); }\n.fh-card-foot .fh-arrow { display: inline-flex; align-items: center; gap: 4px; font: 500 11.5px/1 var(--fh-sans); color: rgba(178, 225, 255, .88); }\n.fh-chev { flex: none; opacity: .8; }\n\n.fh-card[data-s=\"locked\"] { opacity: .55; border-style: dashed; border-color: rgba(113, 156, 192, .36); background: rgba(9, 24, 40, .42); box-shadow: none; }\n.fh-card[data-s=\"locked\"]:hover, .fh-card[data-s=\"locked\"]:focus-visible { opacity: .86; border-color: rgba(143, 192, 228, .62); background: rgba(15, 34, 54, .7); }\n.fh-card[data-s=\"unavailable\"] { opacity: .82; }\n\n.fh-plain { padding: 20px 22px; border: 1px dashed rgba(125, 160, 192, .32); border-radius: 8px; background: rgba(9, 21, 36, .45); }\n.fh-plain h3 { margin: 0 0 6px; font-size: 17px; font-weight: 600; color: rgba(218, 232, 247, .82); }\n.fh-plain p { margin: 0; max-width: 70ch; font-size: 12.5px; line-height: 1.75; color: rgba(174, 198, 220, .72); }\n.fh-lockedbox { display: grid; gap: 8px; }\n.fh-lockedbox .fh-lockmark { width: 26px; height: 26px; color: rgba(154, 183, 211, .7); }\n.fh-lockedbox h3 { display: flex; align-items: center; gap: 8px; margin: 0; }\n\n.fh-two { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, .88fr); gap: 18px; align-items: start; }\n.fh-panel { border: 1px solid rgba(113, 165, 207, .22); border-radius: 8px; background: rgba(8, 19, 33, .52); padding: 16px 18px; }\n.fh-panel h3 { margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: .03em; color: rgba(222, 240, 255, .86); }\n.fh-panel p { margin: 0 0 8px; font-size: 12.5px; line-height: 1.8; color: rgba(204, 225, 243, .86); }\n.fh-panel p:last-child { margin-bottom: 0; }\n.fh-kv { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 5px 14px; margin: 0; font-size: 12px; }\n.fh-kv dt { color: rgba(176, 204, 229, .78); font-family: var(--fh-mono); font-size: 9.5px; letter-spacing: .06em; padding-top: 2px; }\n.fh-kv dd { margin: 0; color: rgba(224, 240, 252, .88); overflow-wrap: anywhere; }\n\n.fh-metrics { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 9px; margin-top: 10px; }\n.fh-metric { padding: 10px 12px; border: 1px solid rgba(111, 165, 207, .22); border-radius: 6px; background: rgba(10, 25, 42, .52); }\n.fh-metric span { display: block; font-size: 11px; color: rgba(188, 213, 235, .82); }\n.fh-metric b { display: inline-block; margin-top: 3px; font: 650 22px/1.2 var(--fh-mono); color: #edf8ff; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }\n.fh-metric b small { margin-left: 4px; font: 500 11px/1 var(--fh-sans); color: rgba(180, 208, 232, .66); }\n.fh-metric i { display: block; margin-top: 4px; font: normal 500 10px/1.45 var(--fh-mono); letter-spacing: .03em; color: rgba(172, 202, 229, .72); overflow-wrap: anywhere; }\n\n.fh-legend { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; margin-top: 22px; padding-top: 12px; border-top: 1px solid rgba(113, 159, 196, .16); font-size: 11.5px; color: rgba(182, 208, 232, .78); }\n.fh-legend .fh-st { font-size: 9px; }\n.fh-note { margin: 14px 0 0; font-size: 11.5px; line-height: 1.7; color: rgba(174, 202, 228, .74); }\n.fh-footline-note { margin-top: 28px; padding-top: 10px; border-top: 1px solid rgba(113, 159, 196, .14); display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 6px 18px; font-size: 11px; color: rgba(165, 193, 219, .68); }\n\n.fh-transition-panel { border: 1px solid rgba(255, 190, 106, .3); border-radius: 8px; padding: 12px 14px; background: rgba(37, 25, 8, .3); color: rgba(250, 221, 178, .86); font-size: 12px; line-height: 1.7; }\n\n/* demo banner above stage (host-token, compact) */\n.fh-alert { flex: none; padding: 6px 20px; font-size: 11.5px; line-height: 1.5; border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .2)); background: var(--dsw-alias-bg-layer-1, rgba(120, 160, 200, .08)); color: var(--dsw-alias-label-secondary, #a9bacd); }\n.fh-alert b { color: var(--dsw-alias-label-primary, #e7f3ff); font-weight: 600; margin-right: 6px; }\n\n/* ── motion (opt-in: OS no-preference + user toggle + page visible) ── */\n\n@media (prefers-reduced-motion: no-preference) {\n  .fh-motion-on .fh-anim-rise { animation: fh-rise .72s cubic-bezier(.16, .72, .22, 1) both; animation-delay: calc(var(--i, 0) * 55ms); }\n  .fh-motion-on .fh-anim-drop { animation: fh-drop .72s cubic-bezier(.16, .72, .22, 1) both; animation-delay: calc(var(--i, 0) * 55ms); }\n  .fh-motion-on .fh-anim-fade { animation: fh-fade .9s ease both; animation-delay: calc(var(--i, 0) * 70ms); }\n  .fh-motion-on .fh-anim-pop { animation: fh-pop .8s cubic-bezier(.2, .8, .2, 1) both; animation-delay: calc(var(--i, 0) * 55ms); }\n  .fh-motion-on .fh-anim-ring { animation: fh-ringin 1.25s cubic-bezier(.2, .7, .2, 1) both; }\n  .fh-motion-on .fh-ring-rot { animation: fh-spin 88s linear infinite; }\n  .fh-motion-on .fh-ring-rot-rev { animation: fh-spin 46s linear infinite reverse; }\n  .fh-motion-on .fh-orb-rot { animation: fh-spin 90s linear infinite; }\n  .fh-motion-on .fh-scanline { animation: fh-scan 6.5s ease-in-out infinite; }\n  .fh-motion-on .fh-badge-dot { animation: fh-pulse 2.6s ease-in-out infinite; }\n  .fh-motion-on .fh-obs-dot { animation: fh-pulse 3.4s ease-in-out infinite; }\n  .fh-motion-on .fh-pethalo { animation: fh-breath 7.5s ease-in-out infinite; }\n  .fh-motion-on .fh-petvid.is-on { animation: fh-petin 1.1s cubic-bezier(.16, .72, .22, 1) both .15s; }\n  .fh-motion-on .fh-cap-rotor { animation: fh-spin 46s linear infinite; }\n  .fh-motion-on .fh-cap-scan { animation: fh-capsulescan 4.8s ease-in-out infinite alternate; }\n  .fh-motion-on .fh-cap-glow { animation: fh-pulse 4.4s ease-in-out infinite; }\n  .fh-motion-on .fh-capsule-dot { animation: fh-pulse 2.8s ease-in-out infinite; }\n}\n\n@keyframes fh-rise { from { opacity: 0; transform: translate3d(0, 16px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }\n@keyframes fh-drop { from { opacity: 0; transform: translate3d(0, -12px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }\n@keyframes fh-fade { from { opacity: 0; } to { opacity: 1; } }\n@keyframes fh-pop { from { opacity: 0; transform: scale(.965); } to { opacity: 1; transform: scale(1); } }\n@keyframes fh-ringin { from { opacity: 0; transform: scale(.88); } to { opacity: 1; transform: scale(1); } }\n@keyframes fh-petin { from { opacity: 0; transform: translate(-50%, -46%) scale(.95); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }\n@keyframes fh-spin { to { transform: rotate(360deg); } }\n@keyframes fh-scan { 0%, 100% { transform: translateY(0); opacity: .25; } 14% { opacity: .75; } 50% { transform: translateY(310px); opacity: .55; } 86% { opacity: .25; } }\n@keyframes fh-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }\n@keyframes fh-breath { 0%, 100% { opacity: .62; transform: translate(-50%, -50%) scale(.94); } 50% { opacity: 1; transform: translate(-50%, -50%) scale(1.05); } }\n@keyframes fh-capsulescan { from { transform: translateY(0); } to { transform: translateY(118px); } }\n\n/* ── v0.1: host-token popovers, settings, adapter picker, support card ── */\n.fh-src[data-kind=\"demo\"] .fh-src-dot { background: #ffbf6b; }\n.fh-adapter-select {\n  max-width: 190px; padding: 4px 7px; border-radius: 7px; font: 11px/1.3 var(--fh-sans);\n  color: var(--dsw-alias-label-primary, #e7f3ff); background: var(--dsw-alias-bg-layer-1, #13202e);\n  border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25));\n}\n.fh-pop-layer { position: absolute; inset: 0; z-index: 70; }\n.fh-pop-scrim { position: absolute; inset: 0; border: 0; padding: 0; margin: 0; background: transparent; cursor: default; }\n.fh-pop {\n  position: absolute; top: 58px; right: 18px; width: min(390px, calc(100% - 36px)); max-height: calc(100% - 88px);\n  overflow: auto; padding: 15px 17px 13px; border-radius: 12px; font-size: 12.5px; line-height: 1.55;\n  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #152130));\n  color: var(--dsw-alias-label-primary, #e7f3ff);\n  border: 1px solid var(--dsw-alias-border-l2, rgba(150, 185, 215, .4));\n  box-shadow: 0 18px 44px rgba(0, 0, 0, .36);\n}\n.fh-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }\n.fh-pop-head h2 { margin: 0; font-size: 15px; font-weight: 650; }\n.fh-pop-close, .fh-pop-btn {\n  cursor: pointer; padding: 4px 9px; border-radius: 6px; font-size: 11px;\n  border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25));\n  background: var(--dsw-alias-bg-layer-2, transparent); color: var(--dsw-alias-label-primary, #e7f3ff);\n}\n.fh-pop-close { color: var(--dsw-alias-label-secondary, #a9bacd); background: transparent; }\n.fh-pop-close:hover, .fh-pop-btn:hover { border-color: var(--dsw-alias-border-l2, rgba(160, 200, 240, .4)); color: var(--dsw-alias-label-primary, #e7f3ff); }\n.fh-pop-group { padding: 10px 0 11px; border-top: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .2)); }\n.fh-pop-group h3 { margin: 0 0 7px; font-size: 12px; font-weight: 650; }\n.fh-radio, .fh-check { display: flex; gap: 8px; align-items: flex-start; padding: 5px 0; cursor: pointer; }\n.fh-radio input, .fh-check input { margin-top: 2px; flex: none; accent-color: var(--dsw-alias-brand-primary, #4aa8e0); }\n.fh-radio b, .fh-check b { display: block; font-size: 12px; font-weight: 600; }\n.fh-radio em, .fh-check em { display: block; margin-top: 2px; font-style: normal; font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #a9bacd); }\n.fh-bgrow { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }\n.fh-bgthumb { width: 54px; height: 34px; object-fit: cover; border-radius: 4px; border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25)); }\n.fh-range { display: block; margin-top: 10px; font-size: 11px; color: var(--dsw-alias-label-secondary, #a9bacd); }\n.fh-range span { display: block; margin-bottom: 3px; }\n.fh-range input { width: 100%; accent-color: var(--dsw-alias-brand-primary, #4aa8e0); }\n.fh-pop-note { margin: 6px 0 0; font-size: 10.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary, #a9bacd); }\n.fh-pop-error { margin: 6px 0 0; font-size: 11px; color: var(--dsw-alias-state-error-primary, #e36d6d); }\n.fh-pop-foot { display: flex; justify-content: flex-end; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .2)); }\n.fh-support-copy { margin: 0 0 12px; font-size: 12.5px; line-height: 1.8; }\n.fh-qr { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l1, rgba(140, 170, 200, .25)); background: var(--dsw-alias-bg-layer-1, rgba(120, 160, 200, .08)); }\n.fh-qr-box { width: 88px; height: 88px; flex: none; display: grid; place-items: center; border: 1.5px dashed var(--dsw-alias-border-l2, rgba(160, 200, 240, .4)); border-radius: 6px; color: var(--dsw-alias-label-secondary, #a9bacd); font: 600 12px/1 var(--fh-mono); letter-spacing: .14em; }\n.fh-qr-text b { display: block; font-size: 12px; }\n.fh-qr-text p { margin: 4px 0 0; font-size: 10.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #a9bacd); }\n\n/* ── responsive (container queries on the plugin root) ─────────────── */\n\n@container fhroot (max-width: 1320px) {\n  .fh-main { grid-template-columns: minmax(168px, 198px) minmax(0, 1fr) minmax(185px, 216px); gap: 14px; }\n  .fh-hudtop { gap: 8px; }\n  .fh-sysname strong { font-size: 22px; }\n  .fh-sysname .fh-sys-tag { display: none; }\n  .fh-cell { padding-left: 9px; padding-right: 9px; }\n  .fh-docklabel { display: none; }\n  .fh-kpi b { font-size: 18px; }\n  .fh-wm { font-size: clamp(64px, 10.5cqw, 130px); }\n}\n@container fhroot (max-width: 1080px) {\n  .fh-stage { height: auto; min-height: 100%; }\n  .fh-top { flex-wrap: wrap; gap: 6px 12px; }\n  .fh-crumbs { order: 3; flex-basis: 100%; }\n  .fh-main { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: \"center center\" \"left right\"; }\n  .fh-center { grid-area: center; min-height: 420px; }\n  .fh-left { grid-area: left; }\n  .fh-right { grid-area: right; }\n  .fh-art { min-height: 360px; }\n  .fh-rows { display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; }\n  .fh-demonote { margin-top: 8px; }\n  .fh-hudfoot { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }\n  .fh-hudfoot .fh-clockbox { grid-column: 1 / -1; }\n  .fh-two { grid-template-columns: 1fr; }\n  .fh-stage { min-height: 0; }\n}\n@container fhroot (max-width: 760px) {\n  .fh-top { padding: 8px 12px; }\n  .fh-top-meta { flex-wrap: wrap; }\n  .fh-brand-sub { display: none; }\n  .fh-stage { padding: 10px 12px 9px; gap: 7px; }\n  .fh-hudtop { flex-wrap: wrap; }\n  .fh-sysname { order: 3; flex-basis: 100%; justify-content: flex-start; }\n  .fh-sysname strong { font-size: 20px; }\n  .fh-hudright { flex-wrap: wrap; }\n  .fh-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .fh-cell { border-left: 0; border-top: 1px solid rgba(118, 166, 205, .14); padding: 5px 8px; }\n  .fh-cell:nth-child(-n+2) { border-top: 0; }\n  .fh-main { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"center\" \"left\" \"right\"; gap: 12px; }\n  .fh-rows { grid-template-columns: 1fr 1fr; }\n  .fh-hudfoot { grid-template-columns: 1fr; gap: 12px; }\n  .fh-dock { flex-wrap: wrap; }\n  .fh-dockmore { flex-basis: 100%; }\n  .fh-wm { font-size: 84px; }\n  .fh-wincode { display: none; }\n  .fh-capname b { font-size: 17px; }\n  .fh-dtitle { font-size: 26px; }\n  .fh-grid, .fh-grid-organs { grid-template-columns: minmax(0, 1fr); }\n  .fh-hudbtn { padding: 5px 7px; }\n}\n@container fhroot (max-width: 480px) {\n  .fh-lifebrand p { display: none; }\n  .fh-rows { grid-template-columns: 1fr; }\n  .fh-kpis { grid-template-columns: 1fr 1fr; }\n  .fh-topbtn { padding: 4px 7px; }\n  .fh-meta-row { gap: 6px 10px; }\n}\n.fh-root .fh-qr-img { width: 112px; height: 112px; flex: none; object-fit: contain; background: #fff; padding: 6px; border: 1px solid rgba(236, 238, 239, 0.34); border-radius: 0; display: block; }\n\n/* ── r3: single roaming red edge-light (border only, not fill) ── */\n@property --fh-edge-angle { syntax: \"<angle>\"; inherits: false; initial-value: 0deg; }\n.fh-edge-light {\n  position: fixed; left: 0; top: 0; width: 0; height: 0; box-sizing: border-box; padding: 2.5px; --fh-edge: #ff5b46; --fh-edge-hot: #fff3ec;\n  display: block; pointer-events: none; opacity: 0; z-index: 2147483000;\n  background: conic-gradient(from var(--fh-edge-angle) at 50% 50%, rgba(255,91,70,0) 0deg 244deg, color-mix(in srgb, var(--fh-edge) 30%, transparent) 276deg, var(--fh-edge) 318deg, var(--fh-edge-hot) 338deg, var(--fh-edge) 352deg, rgba(255,91,70,0) 360deg);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  mask-composite: exclude;\n  filter: drop-shadow(0 0 8px var(--fh-edge)) drop-shadow(0 0 2px var(--fh-edge));\n  transition: opacity .20s ease, left .62s cubic-bezier(.22,.72,.22,1), top .62s cubic-bezier(.22,.72,.22,1), width .62s cubic-bezier(.22,.72,.22,1), height .62s cubic-bezier(.22,.72,.22,1), border-radius .62s ease;\n  animation: fh-edge-turn 3.2s linear infinite;\n}\n@keyframes fh-edge-turn { to { --fh-edge-angle: 360deg; } }\n.fh-topbtn.fh-mode-btn[aria-pressed=\"true\"] { border-color: rgba(121,215,255,.62) !important; color: #ecf8ff !important; background: rgba(121,215,255,.10) !important; }\n@media (prefers-reduced-motion: reduce) {\n  .fh-edge-light { animation: none !important; transition: none !important; }\n}\n\n/* ── r4: 15-organ index — black carbon weave, dark glass cards ── */\n.fh-root .fh-organs-index {\n  background-color: #040506 !important;\n  background-image:\n    repeating-linear-gradient(45deg, rgba(255,255,255,.048) 0 1px, transparent 1px 4px, rgba(0,0,0,.36) 4px 5px, transparent 5px 10px),\n    repeating-linear-gradient(-45deg, rgba(255,255,255,.032) 0 1px, transparent 1px 4px, rgba(0,0,0,.32) 4px 5px, transparent 5px 10px),\n    radial-gradient(ellipse 70% 55% at 50% 0%, rgba(64,91,118,.16), transparent 62%),\n    linear-gradient(180deg, #050607 0%, #030405 55%, #050607 100%) !important;\n  background-size: 10px 10px, 10px 10px, auto, auto !important;\n}\n.fh-root .fh-organs-index::before { background: linear-gradient(90deg, transparent, rgba(206,218,228,.28), transparent) !important; }\n.fh-root .fh-organs-index::after { display: none !important; }\n.fh-root .fh-organs-index .fh-section-head { border-bottom-color: rgba(212,222,232,.15) !important; }\n.fh-root .fh-organs-index .fh-section-head h2 { color: #eff2f4 !important; }\n.fh-root .fh-organs-index .fh-section-head h2 span { color: rgba(206,215,224,.48) !important; }\n.fh-root .fh-organs-index .fh-section-head p { color: rgba(206,215,224,.6) !important; }\n.fh-root .fh-organs-index .fh-card {\n  background: linear-gradient(160deg, rgba(18,21,24,.90), rgba(8,10,12,.94)) !important;\n  border: 1px solid rgba(198,213,226,.17) !important;\n  border-radius: 3px !important;\n  color: #e7eef4 !important;\n}\n.fh-root .fh-organs-index .fh-card:hover,\n.fh-root .fh-organs-index .fh-card:focus-visible {\n  border-color: rgba(126,208,255,.58) !important;\n  background: linear-gradient(160deg, rgba(27,36,44,.94), rgba(10,14,18,.96)) !important;\n}\n.fh-root .fh-organs-index .fh-card[data-s=\"locked\"] {\n  opacity: .68 !important;\n  border-style: dashed !important;\n  border-color: rgba(184,200,214,.28) !important;\n  background: rgba(9,11,13,.62) !important;\n}\n.fh-root .fh-organs-index .fh-card[data-s=\"locked\"]:hover,\n.fh-root .fh-organs-index .fh-card[data-s=\"locked\"]:focus-visible { opacity: .86 !important; border-color: rgba(154,192,218,.62) !important; background: rgba(16,21,26,.82) !important; }\n.fh-root .fh-organs-index .fh-card-name { color: #f0f4f7 !important; }\n.fh-root .fh-organs-index .fh-card-desc { color: rgba(214,225,234,.76) !important; }\n.fh-root .fh-organs-index .fh-card-id, .fh-root .fh-organs-index .fh-card-tag { color: rgba(182,198,212,.64) !important; }\n.fh-root .fh-organs-index .fh-card-foot { color: rgba(186,202,216,.64) !important; }\n.fh-root .fh-organs-index .fh-card-foot .fh-arrow { color: rgba(170,215,245,.86) !important; }\n.fh-root .fh-organs-index .fh-st[data-s=\"locked\"] { color: #a8b8c6 !important; border-color: rgba(170,188,204,.32) !important; background: rgba(110,130,148,.12) !important; }\n\n/* r4: give the first ov row room for its -2px hover lift inside dash-body */\n.fh-v20 .ov-grid { padding-top: 5px !important; margin-top: -5px !important; box-sizing: border-box !important; }\n\n/* r4 data-driven cards: shared organ values are demoted; status row stays at bottom */\n.fh-v20 .ov-card .ov-minors { margin-top: auto; }\n.fh-v20 .ov-card.fh-shared .ov-val { font-size: clamp(26px, 2.55vw, 38px) !important; }\n.fh-v20 .ov-card.fh-shared .ov-primary-label { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }\n\n/* r5: \"接入你的鱼\" onboarding page */\n.fh-root .fh-connect-view { max-width: 1460px; margin: 0 auto; }\n.fh-connect-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin: 0 0 14px; }\n.fh-connect-pill { display: inline-flex; align-items: center; padding: 3px 8px; border: 1px solid rgba(132,190,232,.28); background: rgba(13,34,55,.62); color: #cbe6fb; font: 500 10px/1.35 var(--fh-mono); letter-spacing: .02em; white-space: nowrap; }\n.fh-connect-pill[data-on=\"true\"] { border-color: rgba(121,215,255,.6); color: #e8f8ff; }\n.fh-connect-adapters { min-width: 0; max-width: 100%; font: 500 10px/1.4 var(--fh-mono); color: rgba(178,214,242,.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-connect-section-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px 16px; margin: 0 0 8px; }\n.fh-connect-section-head h2, .fh-connect-guide h2, .fh-connect-md-head h2 { margin: 0; font-size: 14px; font-weight: 650; letter-spacing: .04em; color: #edf7ff; }\n.fh-connect-section-head p { margin: 0; flex: 1 1 500px; font-size: 10.5px; line-height: 1.55; color: rgba(183,214,238,.68); }\n.fh-connect-methods { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; }\n.fh-connect-method { display: flex; flex-direction: column; align-items: stretch; gap: 5px; text-align: left; cursor: pointer; padding: 9px 11px 10px; border: 1px solid rgba(132,190,232,.22); border-radius: 5px; background: rgba(11,30,49,.62); color: #d9edff; transition: border-color .16s ease, background-color .16s ease; }\n.fh-connect-method:hover { border-color: rgba(168,226,255,.58); background: rgba(18,48,75,.7); }\n.fh-connect-method.on { border-color: rgba(121,215,255,.78); background: rgba(24,63,96,.75); box-shadow: inset 0 0 0 1px rgba(121,215,255,.22); }\n.fh-connect-method-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }\n.fh-connect-method-top b { font-size: 12.5px; font-weight: 600; line-height: 1.35; }\n.fh-connect-method-top em { flex: none; font: 500 8px/1.25 var(--fh-mono); font-style: normal; color: rgba(155,211,247,.75); letter-spacing: .03em; white-space: nowrap; }\n.fh-connect-method-desc { font-size: 10.5px; line-height: 1.55; color: rgba(200,225,244,.82); }\n.fh-connect-guide { margin-top: 14px; }\n.fh-connect-guide ol { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 8px; list-style: none; counter-reset: fh-step; margin: 6px 0 0; padding: 0; }\n.fh-connect-guide li { counter-increment: fh-step; position: relative; padding: 7px 10px 7px 33px; border: 1px solid rgba(132,190,232,.18); background: rgba(7,21,35,.6); font-size: 11px; line-height: 1.55; color: rgba(207,229,247,.86); }\n.fh-connect-guide li::before { content: counter(fh-step, decimal-leading-zero); position: absolute; left: 8px; top: 7px; font: 600 10px/1.5 var(--fh-mono); color: #8bc9ef; }\n.fh-connect-md { margin-top: 14px; border: 1px solid rgba(132,190,232,.26); background: rgba(5,15,28,.78); }\n.fh-connect-md-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 8px 12px; border-bottom: 1px solid rgba(132,190,232,.18); }\n.fh-connect-md-hint { font: 500 9px/1.3 var(--fh-mono); color: rgba(168,205,235,.52); letter-spacing: .03em; }\n.fh-connect-copy { margin-left: auto; padding: 4px 10px !important; font-size: 11px !important; }\n.fh-connect-copy-fail { font-size: 10px; color: #ffad9c; }\n.fh-connect-prompt-note { margin: 0; padding: 6px 12px 0; font-size: 10px; line-height: 1.5; color: rgba(180,212,237,.68); }\n.fh-connect-prompt { margin: 6px 0 0; padding: 9px 12px 13px; max-height: 218px; overflow: auto; white-space: pre-wrap; word-break: break-word; font: 500 10.5px/1.65 var(--fh-mono); color: #d7ecfd; background: transparent; user-select: text; }\n@media (max-width: 1560px) { .fh-connect-methods { grid-template-columns: repeat(2, minmax(0,1fr)); } }\n\n/* r6: connect page follows the 15-organ black carbon language */\n.fh-root .fh-connect-view {\n  max-width: none !important; margin: 0 !important;\n  padding-left: max(var(--fh-pad), calc((100% - 1460px) / 2 + var(--fh-pad))) !important;\n  padding-right: max(var(--fh-pad), calc((100% - 1460px) / 2 + var(--fh-pad))) !important;\n  background-color: #040506 !important;\n  background-image:\n    repeating-linear-gradient(45deg, rgba(255,255,255,.048) 0 1px, transparent 1px 4px, rgba(0,0,0,.36) 4px 5px, transparent 5px 10px),\n    repeating-linear-gradient(-45deg, rgba(255,255,255,.032) 0 1px, transparent 1px 4px, rgba(0,0,0,.32) 4px 5px, transparent 5px 10px),\n    radial-gradient(ellipse 70% 55% at 50% 0%, rgba(64,91,118,.16), transparent 62%),\n    linear-gradient(180deg, #050607 0%, #030405 55%, #050607 100%) !important;\n  background-size: 10px 10px, 10px 10px, auto, auto !important;\n}\n.fh-root .fh-connect-view::before { background: linear-gradient(90deg, transparent, rgba(206,218,228,.28), transparent) !important; }\n.fh-root .fh-connect-view::after { display: none !important; }\n.fh-root .fh-connect-view .fh-connect-pill { background: rgba(10,12,14,.66); border-color: rgba(198,213,226,.2); color: #cbd8e2; }\n.fh-root .fh-connect-view .fh-connect-pill[data-on=\"true\"] { border-color: rgba(126,208,255,.55); color: #e8f5ff; }\n.fh-root .fh-connect-view .fh-connect-adapters { color: rgba(190,206,220,.58); }\n.fh-root .fh-connect-view .fh-connect-section-head p { color: rgba(190,206,220,.65); }\n.fh-root .fh-connect-view .fh-connect-method {\n  background: linear-gradient(160deg, rgba(18,21,24,.90), rgba(8,10,12,.94));\n  border: 1px solid rgba(198,213,226,.17); border-radius: 3px; color: #e7eef4;\n}\n.fh-root .fh-connect-view .fh-connect-method:hover { border-color: rgba(126,208,255,.5); background: linear-gradient(160deg, rgba(25,33,40,.94), rgba(9,13,16,.96)); }\n.fh-root .fh-connect-view .fh-connect-method.on { border-color: rgba(126,208,255,.68); background: linear-gradient(160deg, rgba(27,36,44,.94), rgba(10,14,18,.96)); box-shadow: inset 0 0 0 1px rgba(126,208,255,.16); }\n.fh-root .fh-connect-view .fh-connect-method-top em { color: rgba(176,203,224,.62); }\n.fh-root .fh-connect-view .fh-connect-method-desc { color: rgba(214,225,234,.77); }\n.fh-root .fh-connect-view .fh-connect-guide li { border-color: rgba(198,213,226,.14); background: rgba(8,10,12,.62); color: rgba(214,225,234,.82); }\n.fh-root .fh-connect-view .fh-connect-guide li::before { color: #8ebfdd; }\n.fh-root .fh-connect-view .fh-connect-md { border-color: rgba(198,213,226,.2); background: rgba(6,8,10,.84); }\n.fh-root .fh-connect-view .fh-connect-md-head { border-bottom-color: rgba(198,213,226,.15); }\n.fh-root .fh-connect-view .fh-connect-md-head h2 { color: #eef3f6; }\n.fh-root .fh-connect-view .fh-connect-md-hint { color: rgba(191,207,221,.46); }\n.fh-root .fh-connect-view .fh-connect-prompt-note { color: rgba(194,210,224,.62); }\n.fh-root .fh-connect-view .fh-connect-prompt { color: #dce8f2; }\n.fh-root .fh-connect-view .fh-copy-fail { color: #ffad9c; }\n\n/* r7: 1440 / narrower viewport (fhroot ~1176): keep the stage title on one line */\n@container fhroot (max-width: 1320px) {\n  .fh-root .fh-top { gap: 10px; padding: 8px 14px; }\n  .fh-root .fh-top-meta { gap: 6px; }\n  .fh-root .fh-src { max-width: 220px; }\n  .fh-root .fh-v20 .v20-top { gap: 8px; }\n  .fh-root .fh-v20 .v20-title { flex: 0 0 auto; gap: 8px; }\n  .fh-root .fh-v20 .v20-title .st-kicker { display: none !important; }\n  .fh-root .fh-v20 .v20-title .st-name { font-size: 25px; letter-spacing: .12em; white-space: nowrap; }\n  .fh-root .fh-v20 .v20-title .v20-day { white-space: nowrap; letter-spacing: .05em; }\n}\n\n/* same guard for the host WebView at 1440-wide windows (viewport query fallback) */\n@media (max-width: 1600px) {\n  .fh-root .fh-top { gap: 10px; padding: 8px 14px; }\n  .fh-root .fh-top-meta { gap: 6px; }\n  .fh-root .fh-src { max-width: 220px; }\n  .fh-root .fh-v20 .v20-top { gap: 8px; }\n  .fh-root .fh-v20 .v20-title { flex: 0 0 auto; gap: 8px; }\n  .fh-root .fh-v20 .v20-title .st-kicker { display: none !important; }\n  .fh-root .fh-v20 .v20-title .st-name { font-size: 25px !important; letter-spacing: .12em !important; white-space: nowrap !important; }\n  .fh-root .fh-v20 .v20-title .v20-day { white-space: nowrap !important; letter-spacing: .05em !important; }\n}\n\n/* T195 · Fisharium Call MVP (fisharium.call.v1) */\n.fh-root .fh-call-view { max-width: 1460px; margin: 0 auto; }\n.fh-call-headline { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 10px 14px; border: 1px solid rgba(126,190,236,.24); background: linear-gradient(135deg, rgba(12,35,55,.84), rgba(4,13,23,.9)); }\n.fh-call-source { display: flex; flex-direction: column; gap: 2px; flex: 1 1 300px; min-width: 0; }\n.fh-call-source span { font: 600 9px/1.3 var(--fh-mono); letter-spacing: .14em; color: rgba(163,204,235,.6); text-transform: uppercase; }\n.fh-call-source b { font-size: 15px; font-weight: 600; color: #e9f6ff; line-height: 1.35; overflow-wrap: anywhere; }\n.fh-call-status { flex: none; padding: 5px 10px; border: 1px solid rgba(140,190,230,.3); background: rgba(7,18,31,.76); color: #c3d9e9; font: 600 10px/1.3 var(--fh-mono); letter-spacing: .08em; }\n.fh-call-status[data-phase=\"live\"] { color: #b6f0dd; border-color: rgba(106,220,186,.55); }\n.fh-call-status[data-phase=\"connecting\"] { color: #ffe0a3; border-color: rgba(255,196,103,.48); }\n.fh-call-status[data-phase=\"muted\"] { color: #c4d5e3; }\n.fh-call-status[data-phase=\"denied\"], .fh-call-status[data-phase=\"error\"], .fh-call-status[data-phase=\"no-mic\"], .fh-call-status[data-phase=\"mic-busy\"], .fh-call-status[data-phase=\"no-mic-api\"] { color: #ffc3b3; border-color: rgba(255,129,101,.55); }\n.fh-call-timer { flex: none; min-width: 86px; text-align: right; color: #e5f3fe; font: 600 28px/1 var(--fh-mono); letter-spacing: .08em; font-variant-numeric: tabular-nums; }\n.fh-call-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 18px; margin: 10px 0; }\n.fh-call-picker { display: inline-flex; align-items: center; gap: 8px; font-size: 11px; color: #b8d5eb; }\n.fh-call-picker select { border: 1px solid rgba(132,190,232,.32); background: #081321; color: #d9edff; padding: 4px 8px; min-width: 180px; max-width: 420px; font: inherit; }\n.fh-call-mock { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; color: #ffd8a0; }\n.fh-call-mock input { accent-color: #4aa8e0; }\n.fh-call-stage { display: flex; justify-content: center; padding: 20px 18px; border: 1px solid rgba(126,190,236,.18); background: radial-gradient(ellipse 70% 90% at 50% 42%, rgba(28,77,110,.28), transparent 70%), #02070d; overflow: hidden; }\n.fh-call-peer { position: relative; width: min(100%, 1000px); aspect-ratio: 16 / 9; overflow: hidden; border: 1px solid rgba(126,190,236,.24); background: radial-gradient(ellipse 70% 80% at 50% 34%, rgba(33,90,125,.25), transparent 70%), #02060b; }\n.fh-call-peer.is-live { border-color: rgba(137,214,255,.46); box-shadow: 0 0 0 1px rgba(100,180,230,.1) inset, 0 20px 50px rgba(0,0,0,.35); }\n.fh-call-vid { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; opacity: 0; transition: opacity .28s ease; pointer-events: none; filter: brightness(1.03) contrast(1.035) saturate(1.04) drop-shadow(0 22px 28px rgba(0,4,12,.58)); }\n.fh-call-vid.on { opacity: 1; }\n.fh-call-peer-tag { position: absolute; left: 14px; top: 12px; z-index: 2; padding: 4px 8px; border: 1px solid rgba(132,190,232,.28); background: rgba(4,13,22,.72); font: 600 10px/1.3 var(--fh-mono); color: #bfe4ff; letter-spacing: .05em; }\n.fh-call-peer-state { position: absolute; right: 14px; top: 12px; z-index: 2; padding: 4px 8px; border: 1px solid rgba(132,190,232,.28); background: rgba(4,13,22,.72); font: 500 10px/1.3 var(--fh-mono); color: #b8d2e5; letter-spacing: .05em; }\n.fh-call-peer.is-live .fh-call-peer-state { color: #c1f1e3; border-color: rgba(106,220,186,.36); }\n.fh-call-captions { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 46px 26px 16px; text-align: center; background: linear-gradient(180deg, transparent, rgba(1,6,12,.88)); pointer-events: none; }\n.fh-call-cap { margin: 0; max-width: 86%; font-size: 13px; line-height: 1.5; color: rgba(187,214,234,.78); text-shadow: 0 2px 10px #000; overflow-wrap: anywhere; }\n.fh-call-cap.is-last { font-size: 16px; color: #f0f9ff; }\n.fh-call-cap.is-system { font-family: var(--fh-mono); font-size: 10.5px; color: #ffd29b; }\n.fh-call-cap > span { margin-right: 6px; font: 500 10px/1.2 var(--fh-mono); color: rgba(142,203,241,.8); }\n.fh-call-cap.is-empty { font-size: 11px; color: rgba(159,194,219,.44); }\n.fh-call-peer.is-empty { width: min(100%, 900px); aspect-ratio: auto; min-height: 340px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 34px 24px; text-align: center; }\n.fh-call-empty-mark { font: 600 30px/1 var(--fh-mono); color: rgba(123,180,218,.28); letter-spacing: .16em; }\n.fh-call-peer.is-empty b { font-size: 19px; font-weight: 600; color: #e4f1fc; }\n.fh-call-peer.is-empty p { max-width: 620px; margin: 0 0 4px; font-size: 12px; line-height: 1.7; color: #a8c4da; }\n.fh-call-remote-audio { display: none; }\n.fh-call-detail { margin: 6px 0 0; font: 500 10px/1.5 var(--fh-mono); color: rgba(159,202,232,.7); }\n.fh-call-alert { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 10px; margin-top: 9px; padding: 8px 11px; border-left: 2px solid #ff8e78; background: rgba(90,26,22,.26); color: #ffd1c5; font-size: 11.5px; line-height: 1.55; }\n.fh-call-alert b { color: #ffb8a7; font-weight: 600; }\n.fh-call-alert em { font-style: normal; color: rgba(255,222,185,.8); }\n.fh-call-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }\n.fh-call-mainbtn { cursor: pointer; min-height: 34px; padding: 0 18px; border: 1px solid rgba(255,160,135,.58); background: linear-gradient(180deg, #b95040, #8e352a); color: #fff4ef; font-size: 13px; font-weight: 650; letter-spacing: .04em; }\n.fh-call-mainbtn:hover:not(:disabled) { filter: brightness(1.12); }\n.fh-call-mainbtn:disabled { cursor: not-allowed; opacity: .38; filter: grayscale(.35); }\n.fh-call-mainbtn.is-hangup { background: #51252a; border-color: rgba(255,150,135,.44); }\n.fh-call-btn { cursor: pointer; min-height: 32px; padding: 0 12px; border: 1px solid rgba(128,185,227,.28); border-radius: 4px; background: rgba(11,28,44,.72); color: #cce4f5; font-size: 11.5px; }\n.fh-call-btn:hover:not(:disabled) { border-color: rgba(151,217,255,.55); }\n.fh-call-btn.is-on { border-color: rgba(255,166,141,.58); background: rgba(62,28,26,.68); color: #ffe0d4; }\n.fh-call-btn:disabled { cursor: not-allowed; opacity: .38; }\n.fh-call-privacy { margin-left: auto; font-size: 10px; line-height: 1.4; color: rgba(154,191,220,.55); }\n.fh-call-textform { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 10px; padding: 10px 12px; border: 1px solid rgba(128,185,227,.18); background: rgba(4,13,23,.68); }\n.fh-call-textform input { flex: 1 1 260px; min-width: 0; height: 31px; padding: 0 10px; border: 1px solid rgba(128,185,227,.3); background: #06101c; color: #e3f1fc; font: inherit; }\n.fh-call-textform input:disabled { opacity: .5; }\n.fh-call-textform p { flex: 1 1 100%; margin: 0; font-size: 10px; line-height: 1.5; color: rgba(155,193,222,.55); }\n.fh-call-note { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 18px; margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(128,185,227,.14); font-size: 10px; line-height: 1.6; color: rgba(150,185,214,.52); }\n@media (max-width: 900px) {\n  .fh-call-stage { padding: 10px; }\n  .fh-call-timer { font-size: 22px; }\n  .fh-call-peer-tag, .fh-call-peer-state { font-size: 9px; }\n  .fh-call-captions { padding: 36px 14px 10px; }\n  .fh-call-cap.is-last { font-size: 14px; }\n  .fh-call-privacy { margin-left: 0; flex-basis: 100%; }\n}\n\n/* T195 · inline Call dock lives on the main stage (no route change needed) */\n.fh-stage-call { position: absolute; right: 24px; bottom: 112px; z-index: 70; width: min(420px, 34vw); padding: 7px 10px 8px; border: 1px solid rgba(132,190,232,.3); background: rgba(2,9,16,.93); box-shadow: 0 10px 28px rgba(0,0,0,.45); backdrop-filter: blur(8px); }\n.fh-stage-call-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-width: 0; }\n.fh-stage-call-kicker { flex: none; font: 600 8px/1.2 var(--fh-mono); letter-spacing: .14em; color: rgba(128,195,235,.7); }\n.fh-stage-call-provider { flex: 1 1 160px; min-width: 0; max-width: 330px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 600; color: #e6f4ff; }\n.fh-stage-call .fh-call-status { padding: 2px 6px; font-size: 8.5px; }\n.fh-stage-call-timer { flex: none; margin-left: auto; font: 600 13px/1 var(--fh-mono); letter-spacing: .05em; color: #e4f3ff; font-variant-numeric: tabular-nums; }\n.fh-stage-call-select { flex: none; height: 24px; max-width: 190px; border: 1px solid rgba(132,190,232,.3); background: #081321; color: #d9edff; font-size: 10px; }\n.fh-stage-call-mock { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 9.5px; line-height: 1.3; color: #ffd8a0; white-space: nowrap; }\n.fh-stage-call-mock input { accent-color: #4aa8e0; }\n.fh-stage-call-caps { display: flex; flex-direction: column; gap: 3px; margin: 5px 0 0; padding: 5px 10px 0; border-top: 1px solid rgba(128,185,227,.14); text-align: center; }\n.fh-stage-call-caps p { margin: 0; font-size: 12px; line-height: 1.45; color: rgba(194,220,239,.76); text-shadow: 0 1px 8px #000; overflow-wrap: anywhere; }\n.fh-stage-call-caps p.is-last { font-size: 13.5px; color: #f0f9ff; }\n.fh-stage-call-caps p.is-system { font: 500 10px/1.4 var(--fh-mono); color: #ffd29b; }\n.fh-stage-call-caps p > span { margin-right: 6px; font: 500 9px/1.2 var(--fh-mono); color: rgba(142,203,241,.8); }\n.fh-stage-call .fh-call-alert { margin-top: 5px; padding: 4px 8px; font-size: 10px; }\n.fh-stage-call-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 6px; }\n.fh-stage-call .fh-call-mainbtn { min-height: 28px; padding: 0 13px; font-size: 11px; }\n.fh-stage-call .fh-call-btn { min-height: 26px; padding: 0 9px; font-size: 10px; border-radius: 3px; }\n.fh-stage-call-empty { margin: 5px 0 0; font-size: 10px; line-height: 1.45; color: rgba(178,210,233,.72); }\n.fh-stage-call-link { margin-left: 8px; padding: 0; border: 0; background: transparent; color: #8ed3ff; cursor: pointer; font: inherit; text-decoration: underline; text-underline-offset: 2px; }\n.fh-stage-call-form { display: flex; flex-wrap: nowrap !important; gap: 6px; margin-top: 5px; width: 100%; }\n.fh-stage-call-form input { flex: 1 1 0% !important; width: 0 !important; min-width: 0 !important; max-width: calc(100% - 56px) !important; height: 27px; padding: 0 8px; border: 1px solid rgba(128,185,227,.3); background: #06101c; color: #e3f1fc; font: 11px/1.3 var(--fh-sans); }\n.fh-stage-call-form .fh-btn { flex: none !important; width: auto !important; min-width: 0 !important; padding: 3px 10px !important; font-size: 10px !important; }\n@media (max-width: 1000px) { .fh-stage-call { right: 14px; width: min(420px, 46vw); bottom: 92px; } }\n@media (max-width: 760px) { .fh-stage-call { width: calc(100% - 28px); right: 14px; bottom: 52px; } }\n\n/* T195 · keep the full Call view above the fold */\n.fh-root .fh-call-view { padding-top: 16px !important; }\n.fh-root .fh-call-view .fh-dhead { margin-bottom: 10px !important; }\n.fh-root .fh-call-view .fh-dtitle { font-size: clamp(30px, 3.2vw, 42px) !important; }\n.fh-root .fh-call-view .fh-dsub { margin: 3px 0 0 !important; }\n.fh-root .fh-call-view .fh-call-headline { padding: 8px 12px !important; }\n.fh-root .fh-call-view .fh-call-tools { margin: 6px 0 !important; }\n.fh-root .fh-call-view .fh-call-stage { padding: 12px 16px !important; }\n.fh-root .fh-call-view .fh-call-peer { width: min(100%, 880px) !important; }\n.fh-root .fh-call-view .fh-call-controls { margin-top: 8px !important; }\n\n/* T195 · live call captions reuse the main-stage center-bottom white caption line */\n.fh-root .fh-v20 .life-caption.is-live-sub { min-height: 70px; align-items: center; }\n.fh-root .fh-v20 .life-caption.is-live-sub .caption-id { max-width: min(88vw, 1040px); }\n.fh-root .fh-v20 .life-caption.is-live-sub .caption-id span { font-size: clamp(25px, 2.05vw, 34px); line-height: 1.36; font-weight: 600; letter-spacing: .045em; white-space: normal; overflow-wrap: anywhere; max-width: 100%; text-shadow: 0 2px 12px rgba(0,0,0,.95), 0 0 32px rgba(112,200,255,.22); }\n.fh-root .fh-v20 .life-caption.is-live-sub .caption-en { font-size: 10px; color: #9ccde9; letter-spacing: .2em; }\n@media (max-width: 1600px) { .fh-root .fh-v20 .life-caption.is-live-sub .caption-id { max-width: min(90vw, 900px); } .fh-root .fh-v20 .life-caption.is-live-sub .caption-id span { font-size: clamp(23px, 2.05vw, 30px); } }\n\n/* T196 · fisharium.state.v2 dynamic anatomy — grey-white documentary HUD, one brick red accent */\n.fh-root .dyn-root { position: relative; min-height: 100%; padding: 20px 26px 86px; color: #ECEEEF; background: linear-gradient(180deg, rgba(6,11,15,.95), rgba(8,13,17,.91) 55%, rgba(6,10,13,.95)); }\n.fh-root .dyn-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid rgba(236,238,239,.13); }\n.fh-root .dyn-kicker { margin: 0 0 7px; font: 600 10px/1.4 var(--fh-mono); letter-spacing: .16em; color: #A99087; text-transform: uppercase; }\n.fh-root .dyn-title { margin: 0; font-size: clamp(26px, 2.5vw, 38px); line-height: 1.2; font-weight: 650; letter-spacing: .035em; color: #F4F6F7; }\n.fh-root .dyn-sub { margin: 6px 0 0; font-size: 12px; line-height: 1.5; color: #AAB6BE; }\n.fh-root .dyn-head-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 7px; min-width: 0; padding-top: 4px; }\n.fh-root .dyn-source { display: inline-block; padding: 3px 8px; border: 1px solid rgba(236,238,239,.18); font: 550 10px/1.4 var(--fh-mono); color: #C7D0D6; max-width: 480px; overflow-wrap: anywhere; }\n.fh-root .dyn-source.is-sample { border-color: rgba(184,90,74,.65); color: #F0D6D0; }\n.fh-root .dyn-count { font: 500 10px/1.4 var(--fh-mono); color: #96A2AA; letter-spacing: .05em; }\n.fh-root .dyn-strip { display: flex; flex-wrap: wrap; gap: 6px 8px; margin-top: 10px; }\n.fh-root .dyn-strip > span { display: inline-flex; align-items: baseline; gap: 6px; padding: 4px 8px; border-left: 2px solid rgba(184,90,74,.7); background: rgba(236,238,239,.045); font-size: 11px; color: #AEB9C0; }\n.fh-root .dyn-strip b { color: #ECEEEF; font-weight: 600; }\n.fh-root .dyn-summary { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 10px 16px; margin: 12px 0 4px; }\n.fh-root .dyn-kpi-row { display: flex; flex-wrap: wrap; gap: 8px; flex: 1 1 260px; }\n.fh-root .dyn-kpi { min-width: 118px; padding: 8px 10px; border: 1px solid rgba(236,238,239,.12); background: rgba(236,238,239,.035); display: flex; flex-direction: column; gap: 3px; }\n.fh-root .dyn-kpi span { font-size: 10px; color: #93A0A8; }\n.fh-root .dyn-kpi b { font-size: 17px; font-weight: 600; color: #ECEEEF; font-variant-numeric: tabular-nums; }\n.fh-root .dyn-readout-bars, .fh-root .dyn-readout-rows { flex: 1 1 250px; display: flex; flex-direction: column; gap: 5px; min-width: 190px; }\n.fh-root .dyn-readout-bar { display: grid; grid-template-columns: 72px 1fr 42px; align-items: center; gap: 6px; font-size: 10px; color: #9FADB6; }\n.fh-root .dyn-readout-bar > i { display: block; height: 5px; background: rgba(236,238,239,.11); }\n.fh-root .dyn-readout-bar > i > b { display: block; height: 100%; background: #B85A4A; }\n.fh-root .dyn-readout-bar em { font-style: normal; text-align: right; color: #D7DEE2; }\n.fh-root .dyn-readout-rows > div { display: flex; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(236,238,239,.08); padding-bottom: 3px; font-size: 10.5px; color: #9FADB6; }\n.fh-root .dyn-readout-rows b { color: #DCE3E7; font-weight: 500; }\n.fh-root .dyn-groups { display: flex; align-items: stretch; gap: 4px; margin: 12px 0 0; border-bottom: 1px solid rgba(236,238,239,.16); }\n.fh-root .dyn-groups.is-few .dyn-group-tab { flex: 1 1 0; justify-content: center; }\n.fh-root .dyn-groups.is-scroll { overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; }\n.fh-root .dyn-groups.is-scroll .dyn-group-tab { flex: 0 0 auto; justify-content: flex-start; }\n.fh-root .dyn-group-tab { position: relative; display: flex; align-items: baseline; gap: 7px; padding: 8px 10px 9px; border: 0; background: transparent; color: #9FAEB8; cursor: pointer; font: inherit; font-size: 12px; white-space: nowrap; }\n.fh-root .dyn-group-tab small { font: 600 9px/1.2 var(--fh-mono); color: #8D9AA3; letter-spacing: .08em; }\n.fh-root .dyn-group-tab:hover { color: #ECEEEF; }\n.fh-root .dyn-group-tab[aria-pressed=\"true\"] { color: #F0F3F4; }\n.fh-root .dyn-group-tab[aria-pressed=\"true\"]::after { content: \"\"; position: absolute; left: 8px; right: 8px; bottom: -1px; border-bottom: 3px solid #B85A4A; }\n.fh-root .dyn-group-head { display: flex; align-items: baseline; gap: 10px; margin: 16px 0 0; }\n.fh-root .dyn-group-head h2 { margin: 0; font-size: 18px; line-height: 1.35; font-weight: 600; color: #ECEEEF; }\n.fh-root .dyn-group-head > span { font-size: 10px; color: #92A0A8; }\n.fh-root .dyn-group-head > small { margin-left: auto; font: 600 10px/1.4 var(--fh-mono); letter-spacing: .08em; color: #8D9AA3; }\n.fh-root .dyn-grid { display: grid; gap: 10px; align-items: stretch; margin: 10px 0 0; }\n.fh-root .dyn-grid.is-wide { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.fh-root .dyn-grid.is-three { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n.fh-root .dyn-grid.is-compact { grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 8px; }\n.fh-root .dyn-card { display: flex; flex-direction: column; gap: 5px; min-width: 0; padding: 12px 13px 11px; border: 1px solid rgba(236,238,239,.15); background: linear-gradient(155deg, rgba(236,238,239,.075), rgba(236,238,239,.024) 65%, rgba(184,90,74,.035)); }\n.fh-root .dyn-card:hover { border-color: rgba(236,238,239,.31); }\n.fh-root .dyn-card.is-compact { padding: 10px; }\n.fh-root .dyn-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n.fh-root .dyn-card-code { font: 600 9px/1.3 var(--fh-mono); letter-spacing: .1em; color: #96A5AF; }\n.fh-root .dyn-status { flex: none; padding: 2px 5px; border: 1px solid rgba(236,238,239,.17); font: 500 9px/1.3 var(--fh-mono); letter-spacing: .04em; color: #B8C2C8; white-space: nowrap; }\n.fh-root .dyn-status[data-status=\"live\"] { border-color: rgba(184,90,74,.75); color: #F1DCD7; }\n.fh-root .dyn-status[data-status=\"partial\"] { border-color: rgba(207,184,143,.48); color: #D5C8B0; }\n.fh-root .dyn-status[data-status=\"reported\"] { border-style: dashed; color: #AAB4BA; }\n.fh-root .dyn-card-title { margin: 1px 0 0; font-size: 17px; line-height: 1.35; font-weight: 600; color: #ECEEEF; }\n.fh-root .dyn-card-open { display: inline; padding: 0; border: 0; background: transparent; color: inherit; cursor: pointer; font: inherit; text-align: left; }\n.fh-root .dyn-card-open:hover { color: #D69A8C; text-decoration: underline; text-underline-offset: 3px; }\n.fh-root .dyn-card-id { margin: 0 0 3px; font: 500 9px/1.35 var(--fh-mono); color: #7E8D98; overflow-wrap: anywhere; }\n.fh-root .dyn-metrics { display: grid; gap: 2px; margin: 2px 0 0; }\n.fh-root .dyn-metrics > div { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; border-bottom: 1px solid rgba(236,238,239,.075); padding: 2px 0; }\n.fh-root .dyn-metrics dt { font-size: 10.5px; color: #9EACB5; }\n.fh-root .dyn-metrics dd { margin: 0; text-align: right; font-size: 12px; color: #E3E8EB; font-variant-numeric: tabular-nums; }\n.fh-root .dyn-muted { margin: 3px 0; font-size: 10.5px; color: #86959F; }\n.fh-root .dyn-spark { display: block; width: 100%; height: 42px; margin-top: 3px; }\n.fh-root .dyn-spark-axis { stroke: rgba(236,238,239,.12); stroke-width: 1; }\n.fh-root .dyn-spark-line { fill: none; stroke: #B85A4A; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }\n.fh-root .dyn-gauge { display: flex; align-items: center; gap: 10px; margin: 4px 0 1px; }\n.fh-root .dyn-gauge-cells { display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); gap: 2px; flex: 1; }\n.fh-root .dyn-gauge-cells i { display: block; height: 5px; background: rgba(236,238,239,.13); }\n.fh-root .dyn-gauge-cells i.on { background: #B85A4A; }\n.fh-root .dyn-gauge-value { flex: none; font-size: 12px; color: #E3E8EB; }\n.fh-root .dyn-bars { display: flex; flex-direction: column; gap: 4px; margin: 4px 0 2px; }\n.fh-root .dyn-bar-row { display: grid; grid-template-columns: minmax(58px, 1fr) 1.4fr minmax(42px, auto); gap: 6px; align-items: center; font-size: 10px; }\n.fh-root .dyn-bar-label { color: #9FAFB9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.fh-root .dyn-bar-track { display: block; height: 5px; background: rgba(236,238,239,.11); }\n.fh-root .dyn-bar-track b { display: block; height: 100%; background: #B85A4A; }\n.fh-root .dyn-bar-value { font-style: normal; text-align: right; color: #D8E0E5; font-size: 10.5px; white-space: nowrap; }\n.fh-root .dyn-counter { display: flex; align-items: baseline; gap: 5px; margin: 3px 0 1px; }\n.fh-root .dyn-counter b { font: 600 28px/1.1 var(--fh-mono); color: #F1F4F5; }\n.fh-root .dyn-counter span { font-size: 11px; color: #B0BCC4; }\n.fh-root .dyn-counter small { margin-left: 5px; font-size: 10px; color: #8798A2; }\n.fh-root .dyn-badge-big { padding: 5px 0 2px; font: 600 18px/1.2 var(--fh-mono); letter-spacing: .05em; color: #ECEEEF; }\n.fh-root .dyn-degrade { margin: 0; font: 500 9px/1.4 var(--fh-mono); color: #B58E82; }\n.fh-root .dyn-empty { padding: 34px 18px; border: 1px dashed rgba(236,238,239,.18); text-align: center; color: #AAB6BE; }\n.fh-root .dyn-empty b { display: block; margin-bottom: 5px; color: #DDE3E7; font-weight: 550; }\n.fh-root .dyn-empty p { margin: 0; font-size: 11px; }\n.fh-root .dyn-detail { margin-top: 10px; }\n.fh-root .dyn-detail-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\n.fh-root .dyn-back { padding: 0; border: 0; background: transparent; color: #B8C5CD; font: inherit; font-size: 12px; cursor: pointer; }\n.fh-root .dyn-back:hover { color: #ECEEEF; }\n.fh-root .dyn-detail-title { margin: 0; font-size: 30px; line-height: 1.3; font-weight: 620; color: #F2F5F6; }\n.fh-root .dyn-detail-code { margin-left: 12px; font: 500 12px/1.3 var(--fh-mono); color: #96A5AF; letter-spacing: .08em; }\n.fh-root .dyn-detail-id { margin: 3px 0 14px; font: 500 10px/1.4 var(--fh-mono); color: #7F919C; }\n.fh-root .dyn-detail-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 12px; }\n.fh-root .dyn-panel { min-width: 0; padding: 12px 14px; border: 1px solid rgba(236,238,239,.14); background: rgba(236,238,239,.035); }\n.fh-root .dyn-panel h3 { margin: 0 0 7px; font-size: 12px; font-weight: 600; color: #C8D1D6; letter-spacing: .04em; }\n.fh-root .dyn-detail-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 7px 16px; margin: 0; }\n.fh-root .dyn-detail-metrics > div { padding-bottom: 5px; border-bottom: 1px solid rgba(236,238,239,.08); }\n.fh-root .dyn-detail-metrics dt { font-size: 10.5px; color: #94A3AD; }\n.fh-root .dyn-detail-metrics dd { margin: 2px 0 0; font-size: 19px; color: #ECEEEF; }\n.fh-root .dyn-detail-metrics small { display: block; margin-top: 2px; font-size: 9px; color: #7F919C; }\n.fh-root .dyn-history-item { margin: 0 0 8px; }\n.fh-root .dyn-history-key { display: block; font: 500 10px/1.4 var(--fh-mono); color: #A8B6BE; }\n.fh-root .dyn-history-item small { display: block; font-size: 9px; color: #75858F; }\n.fh-root .dyn-detail-meta { margin: 10px 0 0; font-size: 10px; color: #8497A2; overflow-wrap: anywhere; }\n.fh-root .dyn-live-sub { margin: 14px 0 0; padding-top: 10px; border-top: 1px solid rgba(236,238,239,.1); text-align: center; font-size: 18px; line-height: 1.45; color: #F4F7F8; letter-spacing: .03em; }\n.fh-root .dyn-warn { margin: 9px 0 0; font-size: 10px; color: #B79E96; }\n.fh-root .dyn-neutral { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 62vh; padding: 40px 24px; text-align: center; color: #ECEEEF; background: linear-gradient(180deg, rgba(6,11,15,.95), rgba(8,13,17,.9)); }\n.fh-root .dyn-neutral h1 { margin: 0 0 8px; font-size: clamp(25px, 2.4vw, 36px); font-weight: 600; letter-spacing: .03em; }\n.fh-root .dyn-neutral p:not(.dyn-kicker) { max-width: 560px; margin: 0 0 16px; font-size: 12px; line-height: 1.8; color: #AAB6BE; }\n@media (max-width: 1050px) {\n  .fh-root .dyn-root { padding: 16px 16px 84px; }\n  .fh-root .dyn-grid.is-three { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .fh-root .dyn-detail-grid { grid-template-columns: 1fr; }\n  .fh-root .dyn-head-meta { align-items: flex-start; }\n}\n@media (max-width: 700px) {\n  .fh-root .dyn-grid.is-three, .fh-root .dyn-grid.is-wide { grid-template-columns: 1fr; }\n  .fh-root .dyn-detail-title { font-size: 24px; }\n}\n\n/* T196 UI polish · centered comms console (overrides earlier right-corner placement) */\n.fh-root .fh-stage-call { left: 50%; right: auto; transform: translateX(-50%); width: min(700px, calc(100% - 72px)); bottom: 110px; padding: 11px 16px 12px; border: 1px solid rgba(137,182,214,.30); border-radius: 7px; background: linear-gradient(180deg, rgba(7,19,31,.965), rgba(2,9,17,.978)); box-shadow: 0 18px 40px rgba(0,0,0,.42), inset 0 1px 0 rgba(211,237,255,.06); backdrop-filter: blur(5px); transition: width .22s ease, bottom .22s ease, padding .22s ease, border-color .22s ease, box-shadow .22s ease, opacity .18s ease; }\n.fh-root .fh-stage-call.has-provider { border-top-color: rgba(165,208,236,.42); }\n.fh-root .fh-stage-call.is-live { bottom: 12px; width: min(820px, calc(100% - 56px)); padding: 13px 19px 14px; border-color: rgba(147,195,227,.45); box-shadow: 0 24px 50px rgba(0,0,0,.48), inset 0 1px 0 rgba(213,240,255,.08); }\n.fh-root .fh-stage-call-top { gap: 8px; }\n.fh-root .fh-stage-call-kicker { flex: none; padding: 2px 6px; border: 1px solid rgba(151,195,223,.35); border-radius: 2px; font-size: 8.5px; line-height: 1.25; letter-spacing: .14em; color: #d7e8f4; }\n.fh-root .fh-stage-call-mode { flex: none; font: 600 8px/1.25 var(--fh-mono); letter-spacing: .12em; color: rgba(152,186,209,.78); }\n.fh-root .fh-stage-call-provider { flex: 1 1 240px; max-width: none; font-size: 12.5px; line-height: 1.4; color: #f0f7fc; }\n.fh-root .fh-stage-call .fh-call-status { padding: 3px 8px; border-radius: 2px; font-size: 8.5px; letter-spacing: .08em; }\n.fh-root .fh-stage-call-timer { min-width: 46px; margin-left: 0; text-align: right; font-size: 14px; line-height: 1.1; letter-spacing: .06em; color: #eaf5fc; }\n.fh-root .fh-stage-call-select { height: 25px; padding: 0 4px; border-color: rgba(131,181,216,.3); background: #06101b; font-size: 10px; }\n.fh-root .fh-stage-call-mock { font-size: 9px; color: #e5c995; opacity: .86; }\n.fh-root .fh-stage-call-controls { margin-top: 9px; gap: 7px; }\n.fh-root .fh-stage-call .fh-call-mainbtn { min-height: 30px; padding: 0 17px; border-radius: 4px; font-size: 12px; letter-spacing: .02em; }\n.fh-root .fh-stage-call .fh-call-btn { min-height: 29px; padding: 0 11px; border-radius: 4px; font-size: 10.5px; letter-spacing: .01em; }\n.fh-root .fh-stage-call-privacy { margin-left: auto; align-self: center; font-size: 9.5px; line-height: 1.4; color: rgba(147,180,204,.68); }\n.fh-root .fh-stage-call-form { margin-top: 7px; gap: 8px; }\n.fh-root .fh-stage-call-form input { height: 30px; padding: 0 10px; background: rgba(4,14,25,.9); font-size: 11.5px; }\n.fh-root .fh-stage-call-form .fh-btn { padding: 4px 13px !important; border-color: rgba(184,90,74,.6); background: rgba(78,35,29,.66); color: #ffe6db; font-size: 10.5px !important; }\n.fh-root .fh-stage-call .fh-call-alert { margin-top: 7px; padding: 5px 8px; font-size: 10px; }\n.fh-root .life-dock, .fh-root .moss-foot { transition: opacity .2s ease; }\n.fh-root .life-stage:has(.fh-stage-call.is-live) .life-dock,\n.fh-root .life-stage:has(.fh-stage-call.is-live) .moss-foot { opacity: 0; visibility: hidden; pointer-events: none; }\n.fh-root .life-stage:has(.fh-stage-call:not(.is-live)) .life-caption { opacity: 0; visibility: hidden; }\n@media (max-width: 900px) {\n  .fh-root .fh-stage-call { width: calc(100% - 42px); bottom: 100px; }\n  .fh-root .fh-stage-call.is-live { width: calc(100% - 28px); bottom: 10px; }\n  .fh-root .fh-stage-call-privacy { display: none; }\n  .fh-root .fh-stage-call-provider { font-size: 11.5px; }\n}\n\n\n/* UI polish round 2 · 1440 topbar breathing + film-scale live subtitles */\n@media (max-width: 1600px) {\n  .fh-root .fh-top .fh-brand-sub { display: none !important; }\n  .fh-root .fh-top .fh-brand-title { font-size: 13px; }\n  .fh-root .fh-top .fh-src { max-width: 190px; }\n}\n.fh-root .fh-call-cap.is-last { font-size: clamp(18px, 1.55vw, 23px); line-height: 1.4; }\n.fh-root .fh-call-cap { font-size: clamp(13px, 1.05vw, 16px); }\n.fh-root .dyn-live-sub { font-size: clamp(23px, 2.05vw, 34px); line-height: 1.36; letter-spacing: .045em; font-weight: 600; text-shadow: 0 2px 12px rgba(0,0,0,.95), 0 0 32px rgba(112,200,255,.22); }\n\n\n/* T196 · Fisharium Room 0.15.0 — the home is a digital-life room, not an organ dashboard. */\n.fh-root .fh-room-stage{position:absolute;inset:0;z-index:2;overflow:hidden;isolation:isolate;background:#0c0906;color:#fff4e3}\n.fh-root .fh-room-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 44%;z-index:-3;user-select:none;pointer-events:none;filter:saturate(.88) contrast(1.035) brightness(.85)}\n.fh-root .fh-room-shade{position:absolute;inset:0;z-index:-2;pointer-events:none;background:linear-gradient(180deg,rgba(7,7,6,.68) 0%,rgba(8,8,6,.28) 15%,rgba(8,8,6,0) 34%,rgba(9,7,5,0) 53%,rgba(9,6,4,.26) 70%,rgba(8,5,3,.66) 88%,rgba(6,4,3,.9) 100%),radial-gradient(115% 86% at 50% 44%,rgba(0,0,0,0) 46%,rgba(5,4,3,.36) 100%)}\n.fh-root .fh-room-head{position:absolute;display:block;left:clamp(24px,3.4vw,62px);right:auto;top:clamp(22px,3.5vh,48px);z-index:5;width:min(420px,42vw);max-width:100%;text-shadow:0 2px 18px rgba(18,10,4,.6);pointer-events:auto;text-align:left}\n.fh-root .fh-room-kicker{margin:0 0 7px;font:600 10px/1 var(--fh-mono);letter-spacing:.24em;color:#edc995}\n.fh-root .fh-room-name{margin:0;font:500 clamp(30px,2.8vw,46px)/1.08 var(--fh-sans);letter-spacing:.06em;color:#fffaf1;text-shadow:0 2px 20px rgba(17,9,3,.7)}\n.fh-root .fh-room-sub{margin:8px 0 0;font-size:12px;line-height:1.55;letter-spacing:.04em;color:rgba(249,235,214,.72);max-width:36ch}\n.fh-root .fh-room-life{margin-top:clamp(18px,2.8vh,30px);padding-top:10px;border-top:1px solid rgba(241,217,180,.28);max-width:310px}\n.fh-root .fh-room-life span{display:block;font:600 9.5px/1.2 var(--fh-mono);letter-spacing:.16em;color:rgba(246,222,186,.66)}\n.fh-root .fh-room-life b{display:block;margin-top:5px;font:500 clamp(16px,1.25vw,21px)/1.18 var(--fh-mono);letter-spacing:.04em;color:rgba(255,242,222,.9);font-variant-numeric:tabular-nums;white-space:nowrap}\n.fh-root .fh-room-tools{position:absolute;right:clamp(24px,3vw,52px);top:clamp(22px,3.5vh,46px);z-index:6;display:flex;align-items:center;gap:8px}\n.fh-root .fh-room-badge{display:inline-flex;align-items:center;min-height:28px;padding:0 9px;border:1px solid rgba(238,215,180,.26);border-radius:2px;background:rgba(17,13,9,.38);font:600 9px/1.2 var(--fh-mono);letter-spacing:.12em;color:rgba(249,229,199,.8);backdrop-filter:blur(10px)}\n.fh-root .fh-room-motionbtn{min-height:28px;padding:0 10px;border:1px solid rgba(238,215,180,.26);border-radius:2px;background:rgba(17,13,9,.38);cursor:pointer;font:500 10px/1.2 var(--fh-sans);letter-spacing:.04em;color:rgba(251,237,216,.84);backdrop-filter:blur(10px)}\n.fh-root .fh-room-motionbtn:hover{border-color:rgba(255,231,196,.5);background:rgba(35,26,18,.46)}\n.fh-root .fh-room-motionbtn:disabled{opacity:.56;cursor:default}\n.fh-root .fh-room-figure{position:absolute;inset:0;z-index:2;pointer-events:none}\n.fh-root .fh-room-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 45%;opacity:0;transition:opacity .55s ease;filter:drop-shadow(0 26px 28px rgba(35,19,8,.36)) drop-shadow(0 0 30px rgba(255,223,177,.10))}\n.fh-root .fh-room-vid.is-on{opacity:1}\n.fh-root .fh-room-bottom{position:absolute;left:0;right:0;bottom:clamp(18px,2.4vh,28px);z-index:60;display:flex;flex-direction:column;align-items:center;gap:clamp(10px,1.5vh,16px);padding:0 clamp(16px,3vw,44px);pointer-events:none}\n.fh-root .fh-room-caption{width:min(100%,1080px);margin:0;text-align:center;pointer-events:none}\n.fh-root .fh-room-caption-text{margin:0;font:600 clamp(28px,2.25vw,42px)/1.3 var(--fh-sans);letter-spacing:.035em;color:#fffaf2;text-wrap:balance;overflow-wrap:anywhere;text-shadow:0 2px 16px rgba(0,0,0,.95),0 0 42px rgba(255,210,159,.22)}\n.fh-root .fh-room-caption-meta{display:block;margin-top:8px;font:600 10px/1.2 var(--fh-mono);letter-spacing:.22em;color:rgba(242,204,145,.8);text-shadow:0 1px 10px rgba(0,0,0,.9)}\n.fh-root .fh-room-bottom .fh-stage-call{position:relative;left:auto;right:auto;bottom:auto;inset:auto;transform:none;flex:none;pointer-events:auto;width:min(720px,100%);max-width:100%;margin:0 auto;border:1px solid rgba(239,213,169,.30);border-radius:3px;background:linear-gradient(180deg,rgba(24,18,13,.88),rgba(11,9,7,.955));box-shadow:0 18px 44px rgba(0,0,0,.44),inset 0 1px 0 rgba(255,236,206,.07);backdrop-filter:blur(16px) saturate(1.06)}\n.fh-root .fh-room-bottom .fh-stage-call.is-live{width:min(820px,100%)}\n.fh-root .fh-room-bottom .fh-stage-call.has-provider{border-top-color:rgba(245,216,165,.48)}\n.fh-root .fh-room-bottom .fh-stage-call-kicker{border-color:rgba(237,203,153,.4);color:#ffe7c0}\n.fh-root .fh-room-bottom .fh-stage-call-mode{color:rgba(238,209,167,.68)}\n.fh-root .fh-room-bottom .fh-stage-call-provider{color:#fff4e2}\n.fh-root .fh-room-bottom .fh-stage-call-timer{color:#fff2dd}\n.fh-root .fh-room-bottom .fh-stage-call-select{background:#17110c;border-color:rgba(237,206,160,.3);color:#ffefd9}\n.fh-root .fh-room-bottom .fh-stage-call-privacy{color:rgba(242,218,184,.57)}\n.fh-root .fh-room-bottom .fh-stage-call-form input{background:rgba(14,11,8,.92);border-color:rgba(237,206,160,.32);color:#fff2dd}\n.fh-root .fh-room-bottom .fh-stage-call-form .fh-btn{border-color:rgba(210,113,91,.68);background:rgba(92,42,31,.66);color:#ffe6d4}\n.fh-root .fh-room-bottom .fh-stage-call .fh-call-btn{border-color:rgba(237,206,160,.25);background:rgba(255,238,211,.055);color:#f9ebd8}\n.fh-root .fh-room-bottom .fh-stage-call .fh-call-btn.is-on{border-color:rgba(237,201,150,.6);background:rgba(120,90,54,.3)}\n@media (max-width:1600px){\n  .fh-root .fh-room-head{width:min(350px,43vw)}\n  .fh-root .fh-room-name{font-size:34px}\n  .fh-root .fh-room-caption-text{font-size:clamp(27px,2.25vw,34px)}\n  .fh-root .fh-room-bottom .fh-stage-call{width:min(700px,100%)}\n  .fh-root .fh-room-bottom .fh-stage-call.is-live{width:min(790px,100%)}\n}\n@media (max-width:900px){\n  .fh-root .fh-room-head{left:16px;top:16px;width:52vw}\n  .fh-root .fh-room-name{font-size:27px}\n  .fh-root .fh-room-sub,.fh-root .fh-room-life{display:none}\n  .fh-root .fh-room-tools{right:16px;top:16px}\n  .fh-root .fh-room-badge{display:none}\n  .fh-root .fh-room-caption-text{font-size:24px}\n  .fh-root .fh-room-bottom .fh-stage-call-privacy{display:none}\n}\n\n\n/* T196 · Fisharium Room 0.16.0 — reference-locked dense digital-life interface. */\n.fh-root .fh-room-bg{filter:saturate(.36) contrast(.99) brightness(1.12) blur(4px);transform:scale(1.035)}\n.fh-root .fh-room-shade{background:linear-gradient(90deg,rgba(4,7,10,.60) 0%,rgba(4,7,10,.34) 17%,rgba(4,7,10,0) 30%,rgba(4,7,10,0) 70%,rgba(4,7,10,.28) 84%,rgba(4,7,10,.58) 100%),linear-gradient(180deg,rgba(4,7,10,.46) 0%,rgba(4,7,10,.16) 12%,rgba(4,7,10,0) 27%,rgba(4,7,10,0) 55%,rgba(4,6,8,.42) 76%,rgba(3,6,8,.9) 100%)}\n.fh-root .fh-room-telemetry{position:absolute;left:0;right:0;top:0;height:30px;z-index:8;display:flex;align-items:center;gap:16px;padding:0 clamp(20px,2.4vw,42px);border-bottom:1px solid rgba(235,239,236,.24);background:linear-gradient(180deg,rgba(7,10,13,.56),rgba(7,10,13,.08));color:rgba(246,247,242,.82);font:600 9.5px/1 var(--fh-mono);letter-spacing:.055em;text-shadow:0 1px 6px rgba(0,0,0,.68);white-space:nowrap;overflow:hidden;pointer-events:none}\n.fh-root .fh-room-tm-brand b{color:#fffdf6;font-weight:700}\n.fh-root .fh-room-tm-mid{display:flex;align-items:center;gap:16px;min-width:0}\n.fh-root .fh-room-tm-mid b{color:#fffdf6;font-weight:600}\n.fh-root .fh-room-tm-end{display:flex;align-items:center;gap:12px;margin-left:auto}\n.fh-root .fh-room-tm-status{color:rgba(244,216,168,.86)}\n.fh-root .fh-room-telemetry .fh-room-motionbtn{min-height:21px;padding:0 8px;border-color:rgba(240,236,224,.24);background:rgba(20,22,24,.35);font-size:8.5px;color:rgba(250,247,240,.8);backdrop-filter:blur(5px);pointer-events:auto}\n.fh-root .fh-room-hud{position:absolute;z-index:5;pointer-events:none;text-shadow:0 1px 9px rgba(0,0,0,.8)}\n.fh-root .fh-room-hud-left{left:clamp(20px,2.5vw,42px);top:clamp(43px,5.2vh,61px);width:clamp(215px,19.5vw,290px)}\n.fh-root .fh-room-hud-right{right:clamp(20px,2.4vw,40px);top:clamp(43px,5vh,58px);width:clamp(140px,12vw,182px)}\n.fh-root .fh-room-ident{margin:0 0 12px;padding:0 0 10px;border-bottom:1px solid rgba(235,236,228,.15);text-shadow:0 2px 12px rgba(0,0,0,.55)}\n.fh-root .fh-room-ident-kicker{margin:0 0 5px;font:600 9px/1 var(--fh-mono);letter-spacing:.22em;color:rgba(237,218,185,.8)}\n.fh-root .fh-room-ident-name{margin:0;font:500 clamp(25px,2vw,34px)/1.1 var(--fh-sans);letter-spacing:.055em;color:#fffbf2;text-shadow:0 2px 18px rgba(0,0,0,.7)}\n.fh-root .fh-room-ident-sub{margin:6px 0 0;font-size:10.5px;line-height:1.45;letter-spacing:.025em;color:rgba(247,241,229,.64);max-width:40ch}\n.fh-root .fh-room-panel{margin:0 0 10px}\n.fh-root .fh-room-panel-title{margin:0 0 3px;font:600 8.5px/1.25 var(--fh-mono);letter-spacing:.14em;color:rgba(255,251,243,.68)}\n.fh-root .fh-room-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:8px;padding:3px 0;min-width:0;border-bottom:1px solid rgba(233,236,228,.075)}\n.fh-root .fh-room-row > span{font:500 8.5px/1.25 var(--fh-mono);letter-spacing:.065em;color:rgba(245,245,238,.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-root .fh-room-row > b{font:500 10.5px/1.2 var(--fh-mono);color:rgba(255,252,244,.95);font-variant-numeric:tabular-nums;white-space:nowrap}\n.fh-root .fh-room-rowbar{grid-column:1/-1;display:block;height:2px;margin:1px 0 1px;background:rgba(243,244,237,.15);overflow:hidden}\n.fh-root .fh-room-rowbar u{display:block;height:100%;background:rgba(243,240,231,.78)}\n.fh-root .fh-room-map{display:block;width:100%;height:auto;margin:2px 0 0;border:1px solid rgba(235,239,236,.48);box-sizing:border-box}\n.fh-root .fh-room-recog{margin-top:10px}\n.fh-root .fh-room-recog-row{display:flex;justify-content:space-between;align-items:baseline;gap:7px;padding:3.5px 0;border-bottom:1px solid rgba(235,237,230,.08)}\n.fh-root .fh-room-recog-row span{flex:none;font:500 8px/1.2 var(--fh-mono);letter-spacing:.09em;color:rgba(248,249,243,.56)}\n.fh-root .fh-room-recog-row b{min-width:0;font:500 9px/1.25 var(--fh-mono);letter-spacing:.035em;color:rgba(255,252,243,.9);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}\n.fh-root .fh-room-figure{z-index:2}\n.fh-root .fh-room-vid{transform:scale(1.18) translateY(-2%);transform-origin:50% 48%;filter:drop-shadow(0 24px 24px rgba(0,0,0,.42)) drop-shadow(0 0 28px rgba(240,239,226,.10))}\n.fh-root .fh-room-bottom{bottom:clamp(68px,8.6vh,84px);gap:clamp(8px,1.2vh,12px)}\n.fh-root .fh-room-caption-text{font-size:clamp(29px,2.25vw,42px);line-height:1.23}\n.fh-root .fh-room-caption-en{margin:5px 0 0;font:500 clamp(15px,1.35vw,23px)/1.25 var(--fh-sans);letter-spacing:.02em;color:rgba(255,252,245,.90);text-shadow:0 2px 12px rgba(0,0,0,.9)}\n.fh-root .fh-room-caption-meta{display:block;margin-top:6px;color:rgba(243,219,186,.78)}\n.fh-root .fh-room-meter{position:absolute;left:0;right:0;bottom:0;height:clamp(54px,6.8vh,66px);z-index:61;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 clamp(20px,2.6vw,44px);border-top:1px solid rgba(238,241,236,.32);background:linear-gradient(180deg,rgba(4,7,9,.30),rgba(3,5,8,.76));box-shadow:0 -10px 30px rgba(0,0,0,.14);color:rgba(255,252,245,.9);text-shadow:0 1px 10px rgba(0,0,0,.75)}\n.fh-root .fh-room-meter-life{display:flex;align-items:baseline;gap:12px;min-width:0}\n.fh-root .fh-room-meter-life span{flex:none;font:600 8.5px/1.2 var(--fh-mono);letter-spacing:.12em;color:rgba(245,239,225,.55);white-space:nowrap}\n.fh-root .fh-room-meter-life b{font:500 clamp(25px,2.5vw,43px)/1 var(--fh-mono);letter-spacing:.035em;color:#fffdf7;font-variant-numeric:tabular-nums;white-space:nowrap}\n.fh-root .fh-room-meter-gauge{display:grid;grid-template-columns:auto auto;align-items:baseline;gap:5px 10px;min-width:170px;max-width:255px;margin-left:auto}\n.fh-root .fh-room-meter-gauge span{font:600 8px/1.2 var(--fh-mono);letter-spacing:.1em;color:rgba(247,241,228,.6);white-space:nowrap}\n.fh-root .fh-room-meter-gauge b{font:500 12px/1 var(--fh-mono);color:#fffdf5;text-align:right;white-space:nowrap}\n.fh-root .fh-room-meterbar{grid-column:1/-1;display:block;height:2px;background:rgba(240,241,232,.18)}\n.fh-root .fh-room-meterbar u{display:block;height:100%;background:rgba(247,242,229,.84)}\n.fh-root .fh-room-meter-end{display:flex;align-items:baseline;gap:8px;white-space:nowrap}\n.fh-root .fh-room-meter-end span{font:600 8px/1.2 var(--fh-mono);letter-spacing:.12em;color:rgba(244,238,224,.5)}\n.fh-root .fh-room-meter-end b{font:500 9px/1.2 var(--fh-mono);letter-spacing:.06em;color:rgba(255,250,235,.86)}\n@media (max-width:1600px){\n  .fh-root .fh-room-caption{width:min(100%,500px)}\n  .fh-root .fh-room-hud-left{width:clamp(205px,22vw,260px);top:45px}\n  .fh-root .fh-room-hud-right{width:clamp(135px,13.5vw,170px);top:45px}\n  .fh-root .fh-room-telemetry{gap:10px;font-size:8.5px}\n  .fh-root .fh-room-tm-mid{gap:10px}\n  .fh-root .fh-room-ident-name{font-size:28px}\n  .fh-root .fh-room-row > b{font-size:10px}\n  .fh-root .fh-room-row > span{font-size:8px}\n  .fh-root .fh-room-meter-life b{font-size:32px}\n  .fh-root .fh-room-meter-gauge{min-width:140px}\n}\n@media (max-width:1180px){\n  .fh-root .fh-room-tm-mid{display:none}\n  .fh-root .fh-room-hud-right{display:none}\n  .fh-root .fh-room-hud-left{width:220px}\n  .fh-root .fh-room-vid{transform:scale(1.08) translateY(-1%)}\n  .fh-root .fh-room-bottom{bottom:64px}\n  .fh-root .fh-room-meter{height:52px;gap:10px}\n  .fh-root .fh-room-meter-life span{display:none}\n  .fh-root .fh-room-meter-life b{font-size:24px}\n  .fh-root .fh-room-meter-end{display:none}\n  .fh-root .fh-room-meter-gauge{min-width:100px}\n  .fh-root .fh-room-caption-text{font-size:28px}\n}\n@media (max-width:900px){\n  .fh-root .fh-room-hud-left{width:170px}\n  .fh-root .fh-room-ident-name{font-size:22px}\n  .fh-root .fh-room-ident-sub{display:none}\n  .fh-root .fh-room-panel:nth-of-type(n+3){display:none}\n  .fh-root .fh-room-caption-text{font-size:24px}\n}\n\n\n/* T196 · Fisharium Room 0.17.0 — strict reference replica: 1080×563 canvas, white/grey HUD only. */\n.fh-root .fh-room-reference{background:#050d18;color:#fff7ea}\n.fh-root .fh-room-reference .fh-room-bg{filter:brightness(1.35) saturate(1.12);transform:scale(1.045)}\n.fh-root .fh-room-reference .fh-room-shade{background:radial-gradient(ellipse at 50% 44%,#144c7666,#062443bf 70%,#020b18ed),linear-gradient(180deg,#04132c80,transparent 45%,#030c1ac9)}\n.fh-root .fh-room-reference .fh-room-entry{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;filter:grayscale(1) brightness(1.56) contrast(.86) blur(2.6px);transform:scale(1.045)}\n.fh-root .fh-room-reference .fh-ref-calltoggle:not(.is-live){color:#b9f2ff;border-color:#82dfff99}\n.fh-root .fh-room-reference .fh-ref-pause{background:#144766}\n.fh-root .fh-ref-canvas{position:absolute;left:50%;top:50%;width:1080px;height:563px;margin-left:-540px;margin-top:-281.5px;transform:scale(var(--fh-ref-scale,1));transform-origin:50% 50%;z-index:5;pointer-events:none;color:#eff3ee;font-family:var(--fh-mono);font-weight:500;line-height:1.1;text-shadow:0 1px 5px rgba(0,0,0,.42);overflow:hidden}\n.fh-root .fh-ref-top{position:absolute;left:0;right:0;top:0;height:48px;z-index:6;border-bottom:1px solid rgba(245,247,243,.88);background:linear-gradient(180deg,rgba(16,20,20,.56),rgba(16,20,20,.11));text-shadow:0 1px 4px rgba(0,0,0,.65)}\n.fh-root .fh-ref-logo{position:absolute;left:25px;top:1px;width:22px;height:28px;border:1.5px solid rgba(244,246,242,.9);border-right-width:4px;border-bottom-color:transparent;clip-path:polygon(0 0,100% 0,100% 100%,50% 100%,0 78%)}\n.fh-root .fh-ref-code{display:inline-block;width:28px;height:8px;background:repeating-linear-gradient(90deg,rgba(237,240,234,.94) 0 2px,rgba(237,240,234,.25) 2px 4px,rgba(237,240,234,.72) 4px 6px,rgba(237,240,234,.18) 6px 8px);vertical-align:middle}\n.fh-root .fh-ref-top-a{position:absolute;left:310px;top:3px;font-size:10.5px;letter-spacing:.005em;white-space:nowrap;line-height:12px}\n.fh-root .fh-ref-top-a .fh-ref-code{display:block;margin:0 0 2px 6px}\n.fh-root .fh-ref-top-b{position:absolute;left:493px;top:1px;font-size:10.5px;letter-spacing:.005em;white-space:nowrap;line-height:12px}\n.fh-root .fh-ref-top-line1{display:block}\n.fh-root .fh-ref-top-line2{display:block;margin-top:6px}\n.fh-root .fh-ref-top-line2 .fh-ref-code{width:31px;margin-right:4px}\n.fh-root .fh-ref-alerts{position:absolute;left:726px;top:9px;font-size:10.5px;line-height:12px}\n.fh-root .fh-ref-alerts b{display:block;width:14px;height:15px;margin-top:4px;background:rgba(231,233,228,.93);color:#4e5450;font:700 11px/15px var(--fh-mono);text-align:center;text-shadow:none}\n.fh-root .fh-ref-neuron{position:absolute;right:18px;top:24px;display:flex;align-items:center;gap:7px;font-size:10.5px;line-height:12px;white-space:nowrap}\n.fh-root .fh-ref-neuron .fh-ref-code{width:47px;height:10px}\n.fh-root .fh-ref-left{position:absolute;left:30px;top:58px;width:183px;z-index:4;font-size:11.25px;line-height:1.2}\n.fh-root .fh-ref-block{margin:0 0 10px}\n.fh-root .fh-ref-block h2{display:block;height:19px;margin:0 0 6px;padding:0 4px;border:1px solid rgba(242,244,240,.43);font-size:11.2px;font-weight:600;line-height:17px;letter-spacing:.005em;color:#f2f4f1;text-transform:uppercase;white-space:nowrap;background:rgba(21,25,25,.14)}\n.fh-root .fh-ref-row{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;height:19px}\n.fh-root .fh-ref-row span{min-width:0;font-size:11.05px;font-weight:500;letter-spacing:.005em;color:rgba(241,244,240,.92);white-space:nowrap;overflow:hidden;text-overflow:clip}\n.fh-root .fh-ref-row b{flex:none;min-width:41px;max-width:88px;padding:1px 3px;background:rgba(195,200,195,.28);font-size:10.8px;font-weight:600;line-height:15px;text-align:center;white-space:nowrap;color:rgba(255,255,252,.95)}\n.fh-root .fh-ref-right{position:absolute;right:18px;top:61px;width:149px;z-index:4;text-align:right;font-size:10px;line-height:1.2}\n.fh-root .fh-ref-map{display:block;width:149px;height:130px;object-fit:cover;opacity:.94}\n.fh-root .fh-ref-recog-title{margin:10px 3px 5px 0;font-size:10.8px;font-weight:600;line-height:1.2;letter-spacing:.01em;color:#f1f4ef}\n.fh-root .fh-ref-recog{display:flex;flex-direction:column;align-items:flex-end;gap:6px;padding-right:3px}\n.fh-root .fh-ref-recogitem{display:block;min-width:46px;padding:1px 4px;text-align:right;font-size:10.3px;line-height:12px;letter-spacing:.005em;color:#eff3ee}\n.fh-root .fh-ref-recogitem.is-hi{background:rgba(196,201,197,.43);color:#f7f8f4}\n.fh-root .fh-ref-caption{position:absolute;left:50%;top:394px;width:560px;transform:translateX(-50%);z-index:7;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.85)}\n.fh-root .fh-ref-zh{margin:0;font:500 26px/1.22 var(--fh-sans);letter-spacing:.02em;color:#f7f8f5}\n.fh-root .fh-ref-en{margin:3px 0 0;font:400 15px/1.2 var(--fh-mono);letter-spacing:.01em;color:rgba(242,245,240,.94)}\n.fh-root .fh-ref-bottom{position:absolute;left:0;right:0;top:483px;height:61px;z-index:6}\n.fh-root .fh-ref-pause{position:absolute;left:33px;top:5px;width:29px;height:28px;display:grid;place-items:center;padding:0;border:0;background:#63362e;cursor:pointer;pointer-events:auto;box-shadow:0 0 0 1px rgba(242,243,238,.18);text-shadow:none}\n.fh-root .fh-ref-pause:disabled{cursor:default}\n.fh-root .fh-ref-pause-glyph{display:block}\n.fh-root .fh-ref-pause-glyph.is-pause{display:flex;gap:3px}\n.fh-root .fh-ref-pause-glyph.is-pause::before,.fh-root .fh-ref-pause-glyph.is-pause::after{content:\"\";display:block;width:3px;height:13px;background:#f1f4ef}\n.fh-root .fh-ref-pause-glyph.is-play{width:0;height:0;border-left:9px solid #f1f4ef;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:2px}\n.fh-root .fh-ref-count{position:absolute;left:67px;top:1px;display:flex;align-items:baseline;gap:8px;white-space:nowrap;color:#f5f7f2;font-family:var(--fh-mono);font-variant-numeric:tabular-nums;text-shadow:0 2px 9px rgba(0,0,0,.48)}\n.fh-root .fh-ref-count span{font-size:43px;font-weight:700;line-height:1;letter-spacing:-.015em}\n.fh-root .fh-ref-count small{align-self:flex-end;margin:0 0 3px -5px;font-size:8.5px;font-weight:600;line-height:1;color:rgba(240,244,239,.86)}\n.fh-root .fh-ref-ratio{position:absolute;left:514px;top:6px;width:170px;text-align:left}\n.fh-root .fh-ref-ratio span{display:block;font-size:10.3px;line-height:1.2;letter-spacing:.02em;color:rgba(243,246,241,.94);white-space:nowrap}\n.fh-root .fh-ref-ratio b{display:inline-block;margin-top:4px;padding:1px 4px;background:rgba(220,224,220,.35);color:#f0f3ee;font-size:10px;font-weight:500;line-height:1.2;text-shadow:none}\n.fh-root .fh-ref-capacity{position:absolute;right:16px;top:6px;text-align:right}\n.fh-root .fh-ref-capacity span{display:block;font-size:10.3px;line-height:1.2;letter-spacing:.015em;white-space:nowrap;color:rgba(244,247,242,.95)}\n.fh-root .fh-ref-capacity-code{display:block;width:39px;height:10px;margin:4px 0 0 auto;background:repeating-linear-gradient(90deg,rgba(246,248,242,.95) 0 2px,rgba(246,248,242,.22) 2px 3px,rgba(246,248,242,.82) 3px 5px,rgba(246,248,242,.15) 5px 6px)}\n.fh-root .fh-ref-tailbar{position:absolute;left:0;right:0;bottom:0;height:19px;z-index:8;background:linear-gradient(180deg,rgba(227,229,224,.98),rgba(173,178,170,.98));border-top:1px solid rgba(250,251,247,.85)}\n\n.fh-root .fh-ref-top-line1 .fh-ref-code{width:23px;height:7px;margin-left:13px;vertical-align:1px}\n\n\n/* T196 · Fisharium Room 0.18.0 — the same reference layout, now fed by the live adapter state. */\n.fh-root .fh-ref-reco{display:flex;justify-content:flex-end;align-items:baseline;gap:5px;width:100%;padding:1px 3px;font-size:10.3px;line-height:12px}\n.fh-root .fh-ref-reco span{flex:none;font-size:8.3px;letter-spacing:.02em;color:rgba(239,243,238,.74)}\n.fh-root .fh-ref-reco b{min-width:0;max-width:88px;font-size:10.1px;font-weight:500;text-align:right;color:#eff3ee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-root .fh-ref-reco.is-hi{background:rgba(196,201,197,.38)}\n.fh-root .fh-ref-reco.is-hi span{color:rgba(247,248,244,.95)}\n.fh-root .fh-ref-recog{gap:2px}\n.fh-root .fh-ref-ratio span,.fh-root .fh-ref-capacity span{max-width:100%;overflow:hidden;text-overflow:ellipsis}\n\n\n/* T196 · Fisharium Room 0.19.0 — real front-camera slot, wall clock, bottom-anchored 24h progress, no caption before speech. */\n.fh-root .fh-ref-camera{position:relative;width:149px;height:130px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid rgba(239,243,238,.5);background:rgba(18,22,23,.46);box-sizing:border-box;text-align:center}\n.fh-root .fh-ref-camera.is-live{background:#050809}\n.fh-root .fh-ref-camera-idle{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;padding:8px;box-sizing:border-box}\n.fh-root .fh-ref-camera-title{font:600 8.5px/1.2 var(--fh-mono);letter-spacing:.14em;color:rgba(244,247,242,.85);white-space:nowrap}\n.fh-root .fh-ref-camera-start{display:inline-block;padding:4px 5px;border:1px solid rgba(243,246,241,.35);background:rgba(203,208,203,.15);color:#eef2ec;cursor:pointer;pointer-events:auto;font:500 8px/1.2 var(--fh-mono);letter-spacing:.04em;white-space:nowrap}\n.fh-root .fh-ref-camera-start:hover{border-color:rgba(245,248,242,.7);background:rgba(220,224,218,.22)}\n.fh-root .fh-ref-camera-start:disabled{opacity:.55;cursor:default}\n.fh-root .fh-ref-camera-video{display:block;width:100%;height:100%;object-fit:cover;background:#050708;cursor:pointer;pointer-events:auto}\n.fh-root .fh-ref-camera-stop{position:absolute;left:4px;bottom:4px;padding:2px 4px;border:1px solid rgba(244,247,241,.4);background:rgba(5,8,10,.62);color:#eef2ec;cursor:pointer;pointer-events:auto;font:500 7.5px/1 var(--fh-mono);letter-spacing:.08em}\n.fh-root .fh-ref-reco.is-hi{background:transparent}\n.fh-root .fh-ref-reco.is-hi span{padding:1px 4px;background:rgba(196,201,197,.4);color:rgba(247,248,244,.95)}\n.fh-root .fh-room-daybar{position:absolute;left:0;right:0;bottom:0;height:16px;z-index:70;overflow:hidden;background:rgba(193,198,192,.26);pointer-events:none}\n.fh-root .fh-room-daybar i{display:block;height:100%;min-width:2px;background:linear-gradient(180deg,rgba(235,237,232,.98),rgba(180,186,179,.98));box-shadow:inset 0 1px 0 rgba(255,255,255,.55);transition:width .35s linear}\n.fh-root .fh-ref-caption{display:none}\n\n\n/* T196 · Fisharium Room 0.19.1 — bottom geometry matching the supplied crop. */\n.fh-root .fh-ref-canvas{top:auto;bottom:0;margin-top:0;transform-origin:50% 100%;transform:scale(var(--fh-ref-sx,1),var(--fh-ref-sy,1))}\n.fh-root .fh-ref-bottom{top:509px;height:54px;border-top:1px solid rgba(245,247,242,.88)}\n.fh-root .fh-ref-count{left:60px}\n.fh-root .fh-room-daybar{height:18px}\n.fh-root .fh-room-daybar i{min-width:0}\n.fh-root .fh-ref-recog{gap:2px}\n\n/* T196 · Fisharium Room 0.19.2 — red pause block sits at the reference x=16px. */\n.fh-root .fh-ref-pause{left:16px;width:34px}\n\n\n/* T196 · Fisharium Room 0.20.0 — responsive split: top canvas pinned to top, bottom HUD pinned above the screen-bottom day bar.\n   Window mode no longer depends on one scaled 16:9-ish block filling the viewport. */\n.fh-root .fh-ref-canvas{top:0;bottom:auto;margin-top:0;transform-origin:50% 0;transform:scale(var(--fh-ref-sx,1))}\n.fh-root .fh-ref-bottomcanvas{position:absolute;left:50%;margin-left:-540px;bottom:18px;width:1080px;height:563px;z-index:6;pointer-events:none;color:#eff3ee;font-family:var(--fh-mono);font-weight:500;line-height:1.1;text-shadow:0 1px 5px rgba(0,0,0,.42);transform-origin:50% 100%;transform:scale(var(--fh-ref-sx,1))}\n.fh-root .fh-ref-bottomcanvas .fh-ref-bottom{top:509px}\n\n\n/* T196 · Fisharium Room 0.21.0 — collapsible real CALL: hidden by default, live captions only, listen clip when connected. */\n.fh-root .fh-ref-calltoggle{margin-top:10px;width:100%;padding:4px 6px;border:1px solid rgba(236,240,235,.45);background:rgba(212,217,212,.12);color:rgba(248,250,246,.93);font:600 8.5px/1.2 var(--fh-mono);letter-spacing:.1em;text-align:center;cursor:pointer;pointer-events:auto}\n.fh-root .fh-ref-calltoggle:hover{border-color:rgba(244,247,242,.75);background:rgba(225,229,224,.2)}\n.fh-root .fh-ref-calltoggle.is-live{background:rgba(220,226,221,.25);border-color:rgba(244,247,243,.65)}\n.fh-root .fh-room-livecaption{position:absolute;left:50%;top:394px;width:560px;transform:translateX(-50%);z-index:8;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.85);pointer-events:none}\n.fh-root .fh-room-livezh{margin:0;font:500 26px/1.22 var(--fh-sans);letter-spacing:.02em;color:#f7f8f5}\n.fh-root .fh-room-liveen{margin:3px 0 0;font:400 15px/1.2 var(--fh-mono);letter-spacing:.01em;color:rgba(242,245,240,.94)}\n.fh-root .fh-room-calltray{position:absolute;left:0;right:0;bottom:clamp(118px,16vh,165px);z-index:90;display:flex;justify-content:center;pointer-events:none}\n.fh-root .fh-room-calltray[hidden]{display:none}\n.fh-root .fh-room-calltray .fh-stage-call{position:relative;left:auto;right:auto;bottom:auto;transform:none;width:min(700px,calc(100% - 32px));margin:0 auto;pointer-events:auto;border-color:rgba(235,239,234,.35);background:linear-gradient(180deg,rgba(22,26,28,.955),rgba(9,12,14,.97));box-shadow:0 18px 44px rgba(0,0,0,.46),inset 0 1px 0 rgba(242,246,240,.07);backdrop-filter:blur(16px)}\n.fh-root .fh-room-calltray .fh-stage-call.is-live{width:min(800px,calc(100% - 32px))}\n.fh-root .fh-room-calltray .fh-stage-call-provider{color:#f4f7f2}\n.fh-root .fh-room-calltray .fh-stage-call-timer{color:#f4f7f2}\n.fh-root .fh-room-calltray .fh-stage-call-kicker{color:#f0f3ee;border-color:rgba(236,240,235,.4)}\n.fh-root .fh-room-calltray .fh-stage-call-mode{color:rgba(236,241,235,.68)}\n.fh-root .fh-room-calltray .fh-stage-call-privacy{color:rgba(238,242,237,.55)}\n.fh-root .fh-room-calltray .fh-stage-call-select{background:#101416;border-color:rgba(236,240,235,.3);color:#f2f5f0}\n.fh-root .fh-room-calltray .fh-stage-call-form input{background:#0e1214;border-color:rgba(236,240,235,.3);color:#f2f5f0}\n.fh-root .fh-room-calltray .fh-stage-call .fh-call-btn{border-color:rgba(236,240,235,.25);background:rgba(232,238,233,.06);color:#eef2ed}\n\n/* T196 · Fisharium Room 0.21.1 — caption clears the collapsible call panel. */\n.fh-root .fh-room-stage.is-callopen .fh-room-livecaption{top:330px}\n\n\n/* T196 · Fisharium Room 0.22.0 — Director uses normalized A→B→bust→withdraw clips.\n   Fullbody remains at the proven 1.18× resting scale; approach unwinds that scale\n   to exactly 1.0 (= B geometry) as the asset itself reaches B. Withdraw reverses it.\n   The clip asset geometry does the heavy lifting; the CSS scale only bridges the\n   old fullbody resting transform to the normalized bust transform. */\n.fh-root .fh-room-reference { --fh-room-rest-scale:1.18; --fh-room-rest-shift:-2% }\n@media (max-width:1180px) {\n  .fh-root .fh-room-reference { --fh-room-rest-scale:1.08; --fh-room-rest-shift:-1% }\n}\n@keyframes fh-room-approach {\n  from { transform: scale(var(--fh-room-rest-scale,1.18)) translateY(var(--fh-room-rest-shift,-2%)); }\n  to { transform: scale(1) translateY(0); }\n}\n@keyframes fh-room-withdraw {\n  from { transform: scale(1) translateY(0); }\n  to { transform: scale(var(--fh-room-rest-scale,1.18)) translateY(var(--fh-room-rest-shift,-2%)); }\n}\n.fh-root .fh-room-vid.is-bust { transform: scale(1) translateY(0); }\n.fh-root .fh-room-vid.is-approach { animation: fh-room-approach 4.041667s linear both; }\n.fh-root .fh-room-vid.is-withdraw { animation: fh-room-withdraw 5.541667s linear both; }\n\n/* T196 · Fisharium Room 0.22.1 — alternate names let a second call restart the CSS transform bridge even when the same video slot is reused. */\n@keyframes fh-room-approach-b {\n  from { transform: scale(var(--fh-room-rest-scale,1.18)) translateY(var(--fh-room-rest-shift,-2%)); }\n  to { transform: scale(1) translateY(0); }\n}\n@keyframes fh-room-withdraw-b {\n  from { transform: scale(1) translateY(0); }\n  to { transform: scale(var(--fh-room-rest-scale,1.18)) translateY(var(--fh-room-rest-shift,-2%)); }\n}\n\n\n/* T196 · Fisharium Room 0.23.0 — compact frosted call card under CALL in the right HUD column. */\n.fh-root .fh-ref-right .fh-room-calltray{position:absolute;left:auto;right:0;top:calc(100% + 10px);bottom:auto;width:236px;display:block;z-index:20;text-align:left;pointer-events:none}\n.fh-root .fh-ref-right .fh-room-calltray[hidden]{display:none}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call{position:relative;left:auto;right:auto;bottom:auto;transform:none;width:100%;min-width:0;margin:0;padding:14px 14px 13px;border:1px solid rgba(255,255,255,.24);border-radius:22px;background:linear-gradient(145deg,rgba(255,255,255,.17),rgba(255,255,255,.075) 55%,rgba(12,16,19,.20));box-shadow:0 18px 44px rgba(0,0,0,.27),inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(0,0,0,.12);backdrop-filter:blur(18px) saturate(125%) brightness(.86);-webkit-backdrop-filter:blur(18px) saturate(125%) brightness(.86);text-align:left;pointer-events:auto;color:#f7f8f4}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call.is-live{width:100%;padding:14px 14px 13px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-top{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-kicker{padding:1px 4px;border:1px solid rgba(255,255,255,.27);border-radius:5px;font-size:7px;line-height:1.25;letter-spacing:.13em;color:rgba(255,255,255,.68)}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-provider{flex:1 1 28px;min-width:0;max-width:90px;font-size:14px;line-height:1.2;font-weight:600;letter-spacing:.02em;color:#fffdf8}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call .fh-call-status{padding:3px 7px;border:1px solid rgba(255,255,255,.20);border-radius:999px;background:rgba(255,255,255,.085);font-size:7.5px;letter-spacing:.09em;color:#ecf4ed}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call .fh-call-status[data-phase=\"live\"]{color:#e9ffef;border-color:rgba(186,255,216,.35);background:rgba(112,206,156,.12)}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-timer{flex:none;min-width:42px;font-size:13px;line-height:1.1;text-align:right;color:#fffdf8}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-controls{gap:6px;margin-top:11px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-mainbtn{min-height:31px;padding:0 15px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(255,255,255,.13);color:#f8faf6;font-size:11.5px;font-weight:600;letter-spacing:.02em;box-shadow:none}\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-mainbtn.is-hangup{border-color:rgba(255,175,160,.32);background:rgba(150,58,54,.34);color:#ffeae5}\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-btn{min-height:31px;padding:0 12px;border:1px solid rgba(255,255,255,.19);border-radius:999px;background:rgba(255,255,255,.085);color:#f3f7f2;font-size:10.5px;letter-spacing:.02em;box-shadow:none}\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-btn:hover:not(:disabled){border-color:rgba(255,255,255,.42);background:rgba(255,255,255,.15)}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-form{gap:5px;margin-top:8px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-form input{flex:1 1 auto;width:auto !important;min-width:0 !important;max-width:none !important;height:31px;padding:0 10px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:rgba(0,0,0,.18);color:#fff;font-size:11px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-form input::placeholder{color:rgba(255,255,255,.52)}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-form .fh-btn{flex:none;min-height:31px;padding:0 9px !important;border:1px solid rgba(255,255,255,.19);border-radius:999px;background:rgba(255,255,255,.12);color:#f7faf5;font-size:10.5px !important}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-select{max-width:100%;height:26px;border-color:rgba(255,255,255,.2);border-radius:9px;background:rgba(0,0,0,.22);color:#fff;font-size:10px}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-mock{font-size:8.5px;color:rgba(255,255,255,.7)}\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-alert{margin-top:7px;padding:5px 7px;border-radius:9px;background:rgba(90,15,15,.35);font-size:9.5px;line-height:1.35}\n/* subtitle: only peer captions are rendered; drop it below the old center position and out of the card's way. */\n.fh-root .fh-room-livecaption{top:450px}\n.fh-root .fh-room-stage.is-callopen .fh-room-livecaption{top:450px}\n\n\n/* T196 · Fisharium Room 0.25.0 — push-to-talk button */\n.fh-root .fh-ref-right .fh-room-calltray .fh-call-btn.is-talking{border-color:rgba(184,250,214,.55);background:rgba(76,168,125,.24);color:#f4fff8}\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-controls>.fh-call-mainbtn,\n.fh-root .fh-ref-right .fh-room-calltray .fh-stage-call-controls>.fh-call-btn{flex:1 1 0;min-width:0;padding-left:4px;padding-right:4px;white-space:nowrap}\n\n/* T196 · Fisharium Room 0.26.0 — local camera presence in the FRONT CAMERA box. */\n.fh-root .fh-ref-camera.has-you{border-color:rgba(198,244,218,.68);box-shadow:0 0 0 1px rgba(184,244,209,.14),0 0 16px rgba(102,204,158,.14)}\n.fh-root .fh-ref-camera-sense{position:absolute;right:4px;bottom:4px;max-width:calc(100% - 61px);padding:2px 4px;border:1px solid rgba(244,247,241,.28);background:rgba(5,8,10,.64);color:#edf4ee;font:500 7px/1 var(--fh-mono);letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}\n.fh-root .fh-ref-camera.has-you .fh-ref-camera-sense{border-color:rgba(180,245,210,.42);background:rgba(16,44,30,.68);color:#dcffee}\n.fh-root .fh-ref-camera[data-presence=\"near\"] .fh-ref-camera-sense{border-color:rgba(196,255,222,.58)}\n.fh-root .fh-ref-camera-wait{display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#050809;color:rgba(244,247,242,.55);font:500 12px/1 var(--fh-mono);letter-spacing:.14em}\n\n\n/* T196 · Fisharium 0.26.0 — connect page: separate voice / mic / camera bridges. */\n.fh-root .fh-connect-extra{margin-top:14px;padding:12px 13px 11px;border:1px solid rgba(198,213,226,.2);background:rgba(6,8,10,.84)}\n.fh-root .fh-connect-extra h2{margin:0 0 6px;font-size:14px;font-weight:650;letter-spacing:.04em;color:#eef3f6}\n.fh-root .fh-connect-extra p{margin:0;font-size:10.5px;line-height:1.6;color:rgba(194,210,224,.72)}\n.fh-root .fh-connect-extra ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:8px;list-style:none;margin:8px 0 7px;padding:0}\n.fh-root .fh-connect-extra li{position:relative;padding:8px 10px 8px 28px;border:1px solid rgba(198,213,226,.14);background:rgba(8,10,12,.62);font-size:11px;line-height:1.55;color:rgba(214,225,234,.82)}\n.fh-root .fh-connect-extra li::before{content:\"\";position:absolute;left:11px;top:15px;width:5px;height:5px;border:1px solid #8ebfdd;transform:rotate(45deg)}\n.fh-root .fh-connect-extra .fh-connect-extra-own{margin-top:0;color:rgba(255,194,176,.78)}\n\n/* PELAGIC • keep the right column clear even with CALL expanded */\n.fh-root .fh-room-reference::after{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:3;background:linear-gradient(90deg,#08131f55,transparent 32%,transparent 70%,#09111a52),linear-gradient(0deg,#070a1359,transparent 26%,transparent 82%,#1018294f);box-shadow:inset 0 0 90px #090e172b}\n.fh-root .fh-room-reference .fh-ref-left{border-left:1px solid #c4f0ff50;padding-left:6px;background:linear-gradient(90deg,#08142540,transparent)}\n.fh-root .fh-room-reference .fh-ref-top{border-color:#f1eee59a;background:linear-gradient(#081423b0,#0b131829)}\n.fh-root .fh-dive-tools{position:absolute;left:6.3%;top:2.1%;z-index:10;display:flex;gap:.55vw;align-items:center}\n.fh-root .fh-dive-tools button,.fh-root .fh-dive-help button{cursor:pointer;letter-spacing:.09em;color:#f1eee5;font:600 clamp(11px,.82vw,18px) Consolas,\"Microsoft YaHei\";border:1px solid #f1eee560;padding:.43em .76em;background:#0d141aae}\n.fh-root .fh-dive-tools button:first-child{border-color:#f99b6eaa;box-shadow:inset 3px 0 #ff613a;background:linear-gradient(90deg,#cb492b var(--charge,0%),#1d1917db 0)}\n.fh-root .fh-dive-tools button:hover,.fh-root .fh-dive-help button:hover{color:#ffae87;border-color:#ff693f}\n.fh-root .fh-dive-tools button:disabled,.fh-root .fh-dive-help button:disabled{opacity:.48;cursor:not-allowed}\n.fh-root .fh-pelagic{position:absolute;display:none;inset:0;width:100%;height:100%;z-index:35;outline:none}\n.fh-root .fh-dive-help{position:absolute;top:10%;left:5%;max-height:77%;overflow:auto;z-index:32;background:#0d1217f7;color:#f1eee5;border-top:3px solid #ff693f;padding:28px;width:min(380px,65%);box-shadow:0 20px 65px #0008;font:15px/1.65 \"Microsoft YaHei\"}\n.fh-root .fh-dive-help small{color:#ff9169;letter-spacing:3px}\n.fh-root .fh-dive-help button:first-child{float:right}\n.fh-root .fh-dive-help p{border-top:1px solid #ffffff21;margin:0;padding:7px 0}\n\n/* R4 shell pass: carry the ABYSS instrument-panel language into the host topbar.\n   Layout, labels, order and functionality are unchanged. */\n.fh-root .fh-top{position:relative;min-height:52px;color:#e7f7ff;background:linear-gradient(90deg,#020b13f7,#04131df2 46%,#030a11f7);border-bottom:1px solid #8aefff2e;box-shadow:inset 0 -26px 30px -30px #6bd4ff55}\n.fh-root .fh-top::after{content:\"\";position:absolute;left:18px;right:18px;bottom:-1px;height:1px;pointer-events:none;background:linear-gradient(90deg,transparent,#8aefff80 18%,#8aefff1a 80%,transparent)}\n.fh-root .fh-brand{gap:10px}\n.fh-root .fh-brand-mark{width:22px;height:22px;color:#8aefff;filter:drop-shadow(0 0 5px #63d8ff38)}\n.fh-root .fh-brand-title{font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";letter-spacing:.09em;color:#effbff}\n.fh-root .fh-brand-sub{font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";letter-spacing:.08em;color:#9cb8c8b8}\n.fh-root .fh-crumbs{gap:4px}\n.fh-root .fh-crumb{border-radius:2px;padding:4px 8px;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;letter-spacing:.055em;color:#b7d4e3a6}\n.fh-root .fh-crumb:hover{color:#ffd4ba;background:#ff8e5a14}\n.fh-root .fh-crumb[aria-current=\"page\"]{color:#f1fcff;font-weight:600}\n.fh-root .fh-crumb-sep{color:#8aefff59;font-family:var(--fh-mono,\"Consolas\"),monospace;font-size:10px}\n.fh-root .fh-top-meta{gap:6px}\n.fh-root .fh-topbtn,.fh-root .fh-adapter-select{min-height:28px;border-radius:2px;padding:5px 10px;border:1px solid #8fd2ed33;background:#04101ace;color:#cfe9f5;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;font-weight:600;letter-spacing:.065em;transition:color .16s,border-color .16s,background-color .16s}\n.fh-root .fh-topbtn:hover{border-color:#8aefff8c;background:#0a202ddb;color:#fff}\n.fh-root .fh-topbtn.fh-mode-btn[aria-pressed=\"true\"]{border-color:#ff9a648c !important;background:#2b170fcc !important;color:#ffe0ca !important}\n.fh-root .fh-src{max-width:320px;padding:5px 9px;border-radius:2px;border-color:#8fd2ed33;background:#030c138c;color:#bedee8b8;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:10px;letter-spacing:.03em}\n.fh-root .fh-src-dot{width:5px;height:5px}\n.fh-root .fh-adapter-select{max-width:210px;background-color:#05131d;color:#dff6ff}\n.fh-root .fh-adapter-select option{background:#06121b;color:#dff6ff}\n\n/* R8 connect pass: replace the old carbon-stripe surface with ABYSS glass/navy,\n   square the controls and lift the body type for legibility. Markup untouched. */\n.fh-root .fh-connect-view{background-color:#02070e !important;background-image:radial-gradient(ellipse 72% 58% at 50% -6%,#2b8fbe2e,transparent 64%),radial-gradient(ellipse 30% 46% at 99% 62%,#ff62351c,transparent 68%),linear-gradient(180deg,#02070e 0%,#030b13 56%,#02060b 100%) !important;background-size:auto !important}\n.fh-root .fh-connect-view::before{background:linear-gradient(90deg,transparent,#8aefff6b 22%,#ff8b593d 58%,transparent) !important}\n.fh-root .fh-connect-view .fh-kicker{color:#8aefff9c;letter-spacing:.15em}\n.fh-root .fh-connect-view .fh-code{border-color:#ff996480;background:#2a130e7a;color:#ffc5a6}\n.fh-root .fh-connect-view .fh-dtitle{font-family:Arial,\"Microsoft YaHei\",sans-serif;letter-spacing:.025em;line-height:1.12;color:#f1fcff;text-shadow:0 0 32px #64d7ff1f}\n.fh-root .fh-connect-view .fh-dsub{max-width:78ch;color:#bcd5e3e6}\n.fh-root .fh-connect-view .fh-dactions{gap:7px}\n.fh-root .fh-connect-view .fh-btn{border-radius:2px;padding:7px 13px;border-color:#8fd2ed3d;background:#04111bcc;color:#d3ecf5;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;font-weight:600;letter-spacing:.07em}\n.fh-root .fh-connect-view .fh-btn:hover{border-color:#8aefff9e;background:#0a2637dd;color:#fff}\n.fh-root .fh-connect-view .fh-btn-primary{border-color:#ff996480;background:linear-gradient(90deg,#9b3922c7,#2d1712c7);color:#ffe5d8}\n.fh-root .fh-connect-view .fh-btn-primary:hover{border-color:#ffb18a;background:linear-gradient(90deg,#b2482fe0,#3b1d15d9)}\n.fh-root .fh-connect-view .fh-connect-pill{border-radius:2px;border-color:#8fd2ed33;background:#04101ab8;color:#b8d5e3;font-size:10px;letter-spacing:.055em}\n.fh-root .fh-connect-view .fh-connect-pill[data-on=\"true\"]{border-color:#8aefff75;color:#ecfaff}\n.fh-root .fh-connect-view .fh-connect-adapters{color:#9cb6c499}\n.fh-root .fh-connect-view .fh-connect-section-head h2,.fh-root .fh-connect-view .fh-connect-guide h2,.fh-root .fh-connect-view .fh-connect-md-head h2,.fh-root .fh-connect-view .fh-connect-extra h2{color:#e8f8ff;font-weight:600;letter-spacing:.035em}\n.fh-root .fh-connect-view .fh-connect-section-head p{color:#9fb7c5c7;font-size:11.5px;line-height:1.6}\n.fh-root .fh-connect-view .fh-connect-method{border-radius:2px;border-color:#8fd2ed29;background:linear-gradient(145deg,#071521e6,#03090ff2);color:#d9eef8;transition:border-color .16s,background-color .16s}\n.fh-root .fh-connect-view .fh-connect-method:hover{border-color:#8aefff80;background:linear-gradient(145deg,#0a1d2be8,#040d15f5)}\n.fh-root .fh-connect-view .fh-connect-method.on{border-color:#8aefffbf;background:linear-gradient(145deg,#0a2636e8,#04121cf5);box-shadow:0 0 0 1px #8aefff1f,inset 0 0 22px #0b90bd1c}\n.fh-root .fh-connect-view .fh-connect-method-top b{font-size:13px;font-weight:600;color:#e7f7ff}\n.fh-root .fh-connect-view .fh-connect-method-top em{color:#8fb4c7a6;font-size:9px;letter-spacing:.06em}\n.fh-root .fh-connect-view .fh-connect-method-desc{color:#c3d9e6cc;font-size:11.5px;line-height:1.6}\n.fh-root .fh-connect-view .fh-connect-guide{margin-top:18px}\n.fh-root .fh-connect-view .fh-connect-guide li{border-radius:2px;border-color:#8fd2ed24;background:#030b1375;color:#bed4e1d9;font-size:12px;line-height:1.6}\n.fh-root .fh-connect-view .fh-connect-guide li::before{color:#ff9b6a;font-size:10px}\n.fh-root .fh-connect-view .fh-connect-extra{border-color:#ff9b6a38;background:#040b12d9}\n.fh-root .fh-connect-view .fh-connect-extra p{color:#b7ccd9d1;font-size:11.5px;line-height:1.65}\n.fh-root .fh-connect-view .fh-connect-extra li{border-color:#8fd2ed1f;background:#0208107d;color:#c1d5e0d9;font-size:12px;line-height:1.6}\n.fh-root .fh-connect-view .fh-connect-extra li::before{border-color:#ffab7d}\n.fh-root .fh-connect-view .fh-connect-extra .fh-connect-extra-own{color:#ffb596bd}\n.fh-root .fh-connect-view .fh-connect-md{border-radius:2px;border-color:#8fd2ed33;background:#020810d1}\n.fh-root .fh-connect-view .fh-connect-md-head{border-bottom-color:#8fd2ed24}\n.fh-root .fh-connect-view .fh-connect-md-hint{color:#8fa9b88a}\n.fh-root .fh-connect-view .fh-connect-prompt-note{color:#95adbdad;font-size:10.5px}\n.fh-root .fh-connect-view .fh-connect-prompt{color:#cce3f0;font-size:11.5px;line-height:1.7}\n.fh-root .fh-connect-view .fh-connect-copy-fail{color:#ffad9c}\n\n/* R8 popover pass: settings/support used the light host overlay and read as a\n   different product. Give the shared popover the same dark ABYSS instrument\n   surface, with clearer labels and squarer controls. Controls untouched. */\n.fh-root .fh-pop-scrim{background:#01050a66}\n.fh-root .fh-pop{top:58px;right:18px;border-radius:2px;padding:16px 17px 14px;background:linear-gradient(160deg,#06131ef7,#030a11fa);color:#dcecf5;border:1px solid #8aefff4f;box-shadow:0 24px 64px #000a,inset 0 0 28px #0b7ba80f;scrollbar-color:#2c5368 #04101a}\n.fh-root .fh-pop-head{margin-bottom:12px}\n.fh-root .fh-pop-head h2{font-family:Arial,\"Microsoft YaHei\",sans-serif;font-size:15px;font-weight:600;letter-spacing:.06em;color:#effbff}\n.fh-root .fh-pop-close,.fh-root .fh-pop-btn{min-height:27px;border-radius:2px;padding:4px 10px;border:1px solid #8fd2ed3d;background:#04111bcc;color:#cfe9f5;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;font-weight:600;letter-spacing:.055em}\n.fh-root .fh-pop-close{background:transparent;color:#a7c3d3}\n.fh-root .fh-pop-close:hover,.fh-root .fh-pop-btn:hover{border-color:#8aefff99;background:#0a2637dd;color:#fff}\n.fh-root .fh-pop-group{border-top-color:#8aefff24}\n.fh-root .fh-pop-group h3{margin-bottom:8px;color:#8aefffbb;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;font-weight:600;letter-spacing:.11em}\n.fh-root .fh-radio,.fh-root .fh-check{padding:6px 0}\n.fh-root .fh-radio input,.fh-root .fh-check input{accent-color:#ff9b6a}\n.fh-root .fh-radio b,.fh-root .fh-check b{color:#d8edf8;font-size:12px;font-weight:600}\n.fh-root .fh-radio em,.fh-root .fh-check em{color:#94afc0;font-size:11px;line-height:1.6}\n.fh-root .fh-range{color:#93afc1;font-size:11px}\n.fh-root .fh-range input{accent-color:#ff9b6a}\n.fh-root .fh-pop-note{color:#8fa9b9;font-size:10.5px}\n.fh-root .fh-pop-error{color:#ffad9c}\n.fh-root .fh-pop-foot{border-top-color:#8aefff24}\n.fh-root .fh-bgthumb{border-radius:2px;border-color:#8fd2ed33}\n.fh-root .fh-support-copy{color:#c8dcea;font-size:12px;line-height:1.8}\n.fh-root .fh-qr{border-radius:2px;border-color:#8fd2ed24;background:#020b12a6}\n.fh-root .fh-qr-box{border-radius:2px;border-color:#ff9b6a80;color:#ffb796}\n\n/* R8 detail pass: all detail pages (including Call) use the ABYSS display sans\n   and darker squared actions, so no screen falls back to the old serif/blue skin. */\n.fh-root .fh-dtitle{font-family:Arial,\"Microsoft YaHei\",sans-serif;letter-spacing:.025em;line-height:1.12;color:#f1fcff;text-shadow:0 0 32px #64d7ff1f}\n.fh-root .fh-btn{border-radius:2px;padding:7px 13px;border-color:#8fd2ed3d;background:#04111bcc;color:#d3ecf5;font-family:var(--fh-mono,\"Consolas\"),\"Microsoft YaHei\";font-size:11px;font-weight:600;letter-spacing:.07em}\n.fh-root .fh-btn:hover{border-color:#8aefff9e;background:#0a2637dd;color:#fff}\n.fh-root .fh-btn-primary{border-color:#ff996480;background:linear-gradient(90deg,#9b3922c7,#2d1712c7);color:#ffe5d8}\n.fh-root .fh-btn-primary:hover{border-color:#ffb18a;background:linear-gradient(90deg,#b2482fe0,#3b1d15d9)}\n.fh-root .fh-call-view .fh-dsub{color:#bcd5e3e6}\n.fh-root .fh-call-headline{border-radius:2px;border-color:#8fd2ed38;background:linear-gradient(135deg,#061825ed,#020911f5)}\n.fh-root .fh-call-btn{border-radius:2px;border-color:#8fd2ed3d;background:#04111bcc;color:#cfe9f5}\n.fh-root .fh-call-btn:hover:not(:disabled){border-color:#8aefff99;background:#0a2637dd}\n.fh-root .fh-call-status,.fh-root .fh-call-peer-tag,.fh-root .fh-call-peer-state{border-radius:2px}\n\n/* ── Fisharium mobile / narrow \"看鱼\" view (width ≤ 760px) ───────\n   A separate DOM tree, only rendered for narrow viewports. Desktop\n   Room / ABYSS and the classic skin don't use any of these rules. */\n.fh-root.fh-mobile { background: #040912; }\n.fh-root.fh-mobile > .fh-top { display: none !important; }\n.fh-root.fh-mobile .fh-viewport { padding: 0 !important; background: #040912; overscroll-behavior: contain; }\n.fh-root.fh-mobile .fh-viewport > .fh-v20 { display: block !important; min-height: 100%; height: auto !important; padding: 0 !important; margin: 0 !important; }\n.fh-root.fh-mobile .mob-root {\n  min-height: 100%;\n  box-sizing: border-box;\n  padding-bottom: calc(30px + env(safe-area-inset-bottom, 0px));\n  color: #e8f7ff;\n  font-family: var(--fh-sans);\n  background:\n    radial-gradient(120% 46% at 50% 0%, #0c2a3b 0%, rgba(12, 42, 59, 0) 58%),\n    linear-gradient(180deg, #040b13 0%, #050a12 62%, #03070d 100%);\n  -webkit-tap-highlight-color: transparent;\n  overflow-x: hidden;\n}\n.fh-root.fh-mobile .mob-root * { box-sizing: border-box; }\n.fh-root.fh-mobile .mob-root button,\n.fh-root.fh-mobile .mob-root summary,\n.fh-root.fh-mobile .mob-root select { touch-action: manipulation; }\n.fh-root.fh-mobile .mob-head {\n  display: block; position: sticky; top: 0; z-index: 30; pointer-events: auto;\n  padding: env(safe-area-inset-top, 0px) 14px 0;\n  background: linear-gradient(180deg, rgba(4, 12, 20, .97), rgba(4, 12, 20, .84));\n  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);\n  border-bottom: 1px solid rgba(138, 239, 255, .12);\n}\n.fh-root.fh-mobile .mob-headrow { display: flex; align-items: center; gap: 8px; min-height: 46px; }\n.fh-root.fh-mobile .mob-backbtn {\n  flex: none; width: 40px; height: 40px; padding: 0; margin-left: -4px;\n  display: inline-flex; align-items: center; justify-content: center;\n  border-radius: 50%; border: 1px solid rgba(138, 239, 255, .22);\n  background: rgba(10, 29, 43, .62); color: #dff6ff; font-size: 26px; line-height: 1;\n}\n.fh-root.fh-mobile .mob-brandline { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; white-space: nowrap; }\n.fh-root.fh-mobile .mob-brandline .mob-brandmark { color: #8aefff; flex: none; }\n.fh-root.fh-mobile .mob-brandline b { font: 800 12px/1 var(--fh-mono); letter-spacing: .15em; color: #dff6ff; }\n.fh-root.fh-mobile .mob-brandcn { margin-left: 2px; font-size: 12px; color: #8bb5cc; }\n.fh-root.fh-mobile .mob-headacts { flex: none; display: flex; align-items: center; gap: 6px; }\n.fh-root.fh-mobile .mob-adapterselect {\n  width: 138px; max-width: 38vw; height: 34px; padding: 0 6px;\n  border-radius: 9px; border: 1px solid rgba(138, 239, 255, .2);\n  background: #071724; color: #cbe9f7; font-size: 11px;\n}\n.fh-root.fh-mobile .mob-ghostbtn {\n  min-height: 40px; padding: 0 12px; border-radius: 10px;\n  border: 1px solid rgba(138, 239, 255, .22);\n  background: rgba(10, 29, 43, .58); color: #b9e8f9; font-size: 12px;\n}\n.fh-root.fh-mobile .mob-ghostbtn:disabled { opacity: .45; }\n.fh-root.fh-mobile .mob-sourcerow { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 0 0 10px; line-height: 1.4; }\n.fh-root.fh-mobile .mob-kindchip {\n  flex: none; padding: 2px 6px; border-radius: 5px;\n  border: 1px solid rgba(255, 208, 138, .34); background: rgba(255, 208, 138, .08);\n  font: 600 9px/1.3 var(--fh-mono); letter-spacing: .08em; color: #ffd08a;\n}\n.fh-root.fh-mobile .mob-kindchip[data-kind=\"live\"] { color: #7ee8ae; border-color: rgba(126, 232, 174, .34); background: rgba(126, 232, 174, .08); }\n.fh-root.fh-mobile .mob-srclabel { min-width: 0; font-size: 11px; color: #c8e6f5; }\n.fh-root.fh-mobile .mob-srcmeta { flex-basis: 100%; font-size: 10.5px; color: #7fa9be; }\n\n.fh-root.fh-mobile .mob-hero {\n  position: relative; height: clamp(228px, 42vh, 338px); overflow: hidden;\n  background: radial-gradient(60% 75% at 50% 45%, #10384c 0%, #06131e 60%, #030810 100%);\n}\n.fh-root.fh-mobile .mob-herovideo {\n  position: absolute; inset: 0; width: 100%; height: 100%;\n  object-fit: contain; object-position: center 46%;\n  filter: drop-shadow(0 16px 26px rgba(0, 0, 0, .5));\n}\n.fh-root.fh-mobile .mob-heroshade {\n  position: absolute; inset: 0; pointer-events: none;\n  background:\n    linear-gradient(180deg, rgba(3, 8, 14, .25) 0%, rgba(3, 8, 14, 0) 30%, rgba(3, 8, 14, 0) 62%, rgba(3, 7, 12, .9) 98%),\n    radial-gradient(82% 82% at 50% 44%, rgba(2, 7, 12, 0) 50%, rgba(2, 7, 12, .55) 100%);\n}\n.fh-root.fh-mobile .mob-herotext { position: absolute; left: 18px; right: 18px; bottom: 14px; pointer-events: none; }\n.fh-root.fh-mobile .mob-herotext small { font: 600 9px/1 var(--fh-mono); letter-spacing: .2em; color: #8aefffcc; }\n.fh-root.fh-mobile .mob-herotext h1 {\n  margin: 6px 0 3px; font-size: 31px; line-height: 1.1; font-weight: 650; letter-spacing: .07em;\n  color: #f4fdff; text-shadow: 0 2px 16px rgba(0, 0, 0, .7);\n}\n.fh-root.fh-mobile .mob-herotext p { margin: 0; font-size: 11px; color: #b9d2dfcc; }\n\n.fh-root.fh-mobile .mob-block { padding: 16px 14px 0; }\n.fh-root.fh-mobile .mob-blockhead { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; }\n.fh-root.fh-mobile .mob-blockhead h2 { margin: 0; font-size: 15px; line-height: 1.3; font-weight: 600; letter-spacing: .1em; color: #dff6ff; }\n.fh-root.fh-mobile .mob-blockhead span { font: 500 9px/1 var(--fh-mono); letter-spacing: .14em; color: #5f8ea6; }\n.fh-root.fh-mobile .mob-statgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }\n.fh-root.fh-mobile .mob-stat {\n  min-width: 0; padding: 10px 12px 9px; border-radius: 13px;\n  border: 1px solid rgba(134, 214, 246, .14);\n  background: linear-gradient(135deg, rgba(11, 38, 54, .72), rgba(5, 16, 26, .88));\n}\n.fh-root.fh-mobile .mob-statlbl { display: block; font-size: 10.5px; line-height: 1.35; color: #8eb6ca; letter-spacing: .02em; }\n.fh-root.fh-mobile .mob-statval {\n  display: block; margin-top: 4px; font: 550 23px/1.15 var(--fh-mono);\n  color: #f0fbff; font-variant-numeric: tabular-nums; overflow-wrap: anywhere;\n}\n.fh-root.fh-mobile .mob-kpirow {\n  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px;\n  margin-top: 10px; padding: 9px 12px;\n  border-top: 1px solid rgba(134, 214, 246, .12); border-bottom: 1px solid rgba(134, 214, 246, .12);\n}\n.fh-root.fh-mobile .mob-kpi { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; min-width: 0; }\n.fh-root.fh-mobile .mob-kpi span { min-width: 0; font-size: 11px; color: #84afc4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-root.fh-mobile .mob-kpi b { flex: none; font: 500 13px/1.5 var(--fh-mono); color: #e7f7ff; white-space: nowrap; }\n.fh-root.fh-mobile .mob-details {\n  margin-top: 10px; border: 1px solid rgba(134, 214, 246, .12);\n  border-radius: 13px; background: rgba(6, 17, 27, .55);\n}\n.fh-root.fh-mobile .mob-details summary { padding: 11px 12px; cursor: pointer; font-size: 12px; color: #a6d8ec; }\n.fh-root.fh-mobile .mob-readlist { padding: 0 12px 8px; }\n.fh-root.fh-mobile .mob-readrow { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 6px 0; border-top: 1px solid rgba(134, 214, 246, .07); font-size: 11.5px; }\n.fh-root.fh-mobile .mob-readrow span { color: #86afc3; }\n.fh-root.fh-mobile .mob-readrow b { font-family: var(--fh-mono); font-weight: 500; color: #e4f5fd; text-align: right; }\n\n.fh-root.fh-mobile .mob-actions { display: grid; grid-template-columns: 1fr; gap: 8px; padding: 16px 14px 4px; }\n.fh-root.fh-mobile .mob-bigbtn {\n  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px;\n  padding: 11px 15px; border-radius: 14px; text-align: left; cursor: pointer; color: #e9faff;\n}\n.fh-root.fh-mobile .mob-divebtn { background: linear-gradient(135deg, rgba(13, 52, 72, .92), rgba(6, 20, 32, .96)); border: 1px solid rgba(138, 239, 255, .36); }\n.fh-root.fh-mobile .mob-callbtn { background: linear-gradient(135deg, rgba(55, 32, 53, .9), rgba(15, 15, 29, .96)); border: 1px solid rgba(255, 146, 168, .34); color: #fff0f4; }\n.fh-root.fh-mobile .mob-bigicon { flex: none; width: 30px; text-align: center; font-size: 23px; line-height: 1; color: #8aefff; }\n.fh-root.fh-mobile .mob-callbtn .mob-bigicon { color: #ffb0bf; }\n.fh-root.fh-mobile .mob-bigbtn > span:last-child { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n.fh-root.fh-mobile .mob-bigbtn b { font-size: 15px; font-weight: 600; line-height: 1.3; letter-spacing: .02em; }\n.fh-root.fh-mobile .mob-bigbtn small { font-size: 10.5px; color: #8db6c9; }\n.fh-root.fh-mobile .mob-callbtn small { color: #bea5b7; }\n.fh-root.fh-mobile .mob-footnote { margin: 0; padding: 10px 16px 0; font-size: 10px; line-height: 1.55; color: #5f859a; }\n.fh-root.fh-mobile .mob-connectlink { margin: 10px 14px 0; }\n.fh-root.fh-mobile .mob-muted { margin: 6px 0 2px; font-size: 11.5px; line-height: 1.6; color: #789eb3; }\n\n.fh-root.fh-mobile .mob-page { padding: 14px 14px 24px; }\n.fh-root.fh-mobile .mob-pagehead { margin: 0 0 14px; }\n.fh-root.fh-mobile .mob-pagehead small { display: block; font: 600 9px/1.4 var(--fh-mono); letter-spacing: .1em; color: #72b2cc; text-transform: uppercase; overflow-wrap: anywhere; }\n.fh-root.fh-mobile .mob-pagehead h1 { margin: 6px 0 6px; font-size: 25px; line-height: 1.25; font-weight: 650; color: #f0fbff; letter-spacing: .02em; }\n.fh-root.fh-mobile .mob-pagehead p { margin: 0; font-size: 12px; line-height: 1.65; color: #8fb7ca; }\n.fh-root.fh-mobile .mob-syslist, .fh-root.fh-mobile .mob-sublist { display: flex; flex-direction: column; gap: 8px; }\n.fh-root.fh-mobile .mob-syscard {\n  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 66px;\n  padding: 10px 12px; text-align: left; border-radius: 14px;\n  border: 1px solid rgba(130, 205, 235, .16); border-left: 3px solid var(--mob-accent, #8aefff);\n  background: linear-gradient(100deg, rgba(11, 29, 43, .82), rgba(5, 13, 22, .85)); color: #e8f8ff;\n}\n.fh-root.fh-mobile .mob-sysnum { flex: none; min-width: 34px; font: 600 22px/1 var(--fh-mono); color: var(--mob-accent, #8aefff); }\n.fh-root.fh-mobile .mob-systitle { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }\n.fh-root.fh-mobile .mob-systitle b { font-size: 16px; font-weight: 600; line-height: 1.3; }\n.fh-root.fh-mobile .mob-systitle small { font: 500 9px/1.3 var(--fh-mono); letter-spacing: .07em; color: #76a4ba; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-root.fh-mobile .mob-sysmeta { flex: none; font-size: 10px; color: #7ca6bb; white-space: nowrap; }\n.fh-root.fh-mobile .mob-subcard {\n  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 58px;\n  padding: 10px 12px; text-align: left; border-radius: 12px;\n  border: 1px solid rgba(130, 205, 235, .14); background: rgba(8, 22, 34, .62); color: #e6f7ff;\n}\n.fh-root.fh-mobile .mob-subid { flex: none; min-width: 35px; font: 600 16px/1 var(--fh-mono); color: #8aefff; }\n.fh-root.fh-mobile .mob-submain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.fh-root.fh-mobile .mob-submain b { font-size: 13.5px; font-weight: 550; line-height: 1.35; }\n.fh-root.fh-mobile .mob-submain small { font: 500 8.5px/1.3 var(--fh-mono); letter-spacing: .04em; color: #719bb0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-root.fh-mobile .mob-statuschip {\n  flex: none; display: inline-block; padding: 3px 6px; border-radius: 6px;\n  border: 1px solid rgba(144, 190, 210, .25); font: 500 9.5px/1.3 var(--fh-sans);\n  font-style: normal; white-space: nowrap; color: #a3bfd0;\n}\n.fh-root.fh-mobile .mob-statuschip[data-s=\"live\"] { color: #7ee8ae; border-color: rgba(126, 232, 174, .34); background: rgba(126, 232, 174, .08); }\n.fh-root.fh-mobile .mob-statuschip[data-s=\"partial\"] { color: #ffd08a; border-color: rgba(255, 208, 138, .3); background: rgba(255, 208, 138, .07); }\n.fh-root.fh-mobile .mob-statuschip[data-s=\"locked\"] { color: #7f9fb3; border-color: rgba(127, 159, 179, .25); background: rgba(127, 159, 179, .06); }\n\n.fh-root.fh-mobile .mob-detailpage .mob-desc { color: #a7c5d5; }\n.fh-root.fh-mobile .mob-panel {\n  margin: 0 0 10px; padding: 12px 12px 10px; border-radius: 14px;\n  border: 1px solid rgba(130, 205, 235, .14); background: rgba(6, 18, 29, .6);\n}\n.fh-root.fh-mobile .mob-panelhead { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px; }\n.fh-root.fh-mobile .mob-panelhead h2 { margin: 0; font-size: 13px; font-weight: 600; line-height: 1.4; color: #c7e9f8; letter-spacing: .03em; }\n.fh-root.fh-mobile .mob-panelhead small { font: 500 9px/1 var(--fh-mono); color: #5f8ea6; letter-spacing: .14em; }\n.fh-root.fh-mobile .mob-metriclist { margin: 0; }\n.fh-root.fh-mobile .mob-metricrow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 7px 0; border-top: 1px solid rgba(130, 205, 235, .08); }\n.fh-root.fh-mobile .mob-metricrow dt { font-size: 12px; line-height: 1.4; color: #8eb6ca; }\n.fh-root.fh-mobile .mob-metricrow dd { flex: none; margin: 0; font: 500 16px/1.2 var(--fh-mono); color: #f0fbff; white-space: nowrap; }\n.fh-root.fh-mobile .mob-history { padding: 8px 0 4px; border-top: 1px solid rgba(130, 205, 235, .08); }\n.fh-root.fh-mobile .mob-historykey { font: 500 10px/1.4 var(--fh-mono); letter-spacing: .04em; color: #8fbdd4; }\n.fh-root.fh-mobile .mob-spark { height: 72px; margin: 6px 0 2px; }\n.fh-root.fh-mobile .mob-spark .dyn-spark { width: 100%; height: 72px; display: block; }\n.fh-root.fh-mobile .mob-history small { font-size: 9.5px; color: #6f96ab; }\n\n.fh-root.fh-mobile .mob-callpage { padding-top: 0; padding-left: 0; padding-right: 0; }\n.fh-root.fh-mobile .mob-callhero {\n  position: relative; height: min(46vh, 360px); min-height: 222px; overflow: hidden;\n  background: radial-gradient(60% 78% at 50% 44%, #10384d 0%, #06131f 60%, #03070f 100%);\n}\n.fh-root.fh-mobile .mob-callvideo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: center 46%; }\n.fh-root.fh-mobile .mob-callheroshade {\n  position: absolute; inset: 0; pointer-events: none;\n  background: linear-gradient(180deg, rgba(3, 8, 14, .45) 0%, rgba(3, 8, 14, 0) 25%, rgba(3, 8, 14, 0) 58%, rgba(3, 7, 12, .92) 100%);\n}\n.fh-root.fh-mobile .mob-callstatus { position: absolute; left: 14px; right: 14px; top: 12px; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n.fh-root.fh-mobile .mob-callkick {\n  padding: 4px 7px; border-radius: 6px; border: 1px solid rgba(130, 205, 235, .16);\n  background: rgba(3, 10, 18, .55); font: 600 9px/1.2 var(--fh-mono);\n  letter-spacing: .1em; color: #9fd3e9;\n}\n.fh-root.fh-mobile .mob-callstatus b { padding: 3px 9px; border-radius: 99px; background: rgba(3, 10, 18, .5); font-size: 11px; font-weight: 550; color: #b6e6f8; }\n.fh-root.fh-mobile .mob-captionlast {\n  position: absolute; left: 14px; right: 14px; bottom: 12px; z-index: 2;\n  text-align: center; font-size: 17px; line-height: 1.45; font-weight: 550;\n  color: #fff; text-shadow: 0 2px 12px rgba(0, 0, 0, .95);\n  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;\n}\n.fh-root.fh-mobile .mob-captions { display: flex; flex-direction: column; gap: 5px; max-height: 23vh; overflow: auto; padding: 9px 14px 0; }\n.fh-root.fh-mobile .mob-cap { margin: 0; font-size: 12px; line-height: 1.5; color: #95bccf; }\n.fh-root.fh-mobile .mob-cap.is-peer { color: #e9fbff; }\n.fh-root.fh-mobile .mob-cap.is-user { color: #a1d5ed; }\n.fh-root.fh-mobile .mob-cap.is-system { font-size: 10.5px; color: #708fa2; }\n.fh-root.fh-mobile .mob-callpanel { padding: 10px 14px 0; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call {\n  position: relative !important; top: auto !important; right: auto !important; bottom: auto !important; left: auto !important;\n  transform: none !important; width: 100% !important; max-width: none !important;\n  margin: 0 !important; z-index: auto !important; padding: 12px 12px 10px !important;\n  border-radius: 14px !important; box-shadow: none !important; transition: none !important;\n}\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-provider { flex: 1 1 100%; order: 5; font-size: 11.5px; font-weight: 500; line-height: 1.45; color: #b8d9e8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.fh-root.fh-mobile .mob-callpanel .fh-call-mainbtn { min-height: 46px !important; padding: 0 20px !important; border-radius: 11px !important; font-size: 14px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-call-btn { min-height: 44px !important; padding: 0 13px !important; border-radius: 10px !important; font-size: 12.5px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-controls { gap: 7px; margin-top: 10px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-select { height: 34px !important; max-width: 100%; font-size: 12px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-form { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-form input { flex: 1 1 180px; min-width: 0; min-height: 42px; height: 42px; font-size: 16px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-form .fh-btn { min-height: 42px; padding: 0 16px !important; font-size: 13px !important; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-form p { flex-basis: 100%; margin: 0; font-size: 9.5px; }\n.fh-root.fh-mobile .mob-callpanel .fh-stage-call-privacy { display: none; }\n.fh-root.fh-mobile .mob-callhint { margin: 0; padding: 12px 15px 0; font-size: 10.5px; line-height: 1.6; color: #789eb3; }\n\n.fh-root.fh-mobile .mob-camera { margin: 12px 14px 0; }\n.fh-root.fh-mobile .mob-camidle p { margin: 6px 0 10px; font-size: 11.5px; line-height: 1.6; color: #8db7cb; }\n.fh-root.fh-mobile .mob-primarybtn {\n  min-height: 44px; padding: 0 18px; border-radius: 12px;\n  border: 1px solid rgba(138, 239, 255, .5);\n  background: linear-gradient(135deg, #14516f, #0a2b41); color: #effcff;\n  font-size: 14px; font-weight: 600;\n}\n.fh-root.fh-mobile .mob-primarybtn:disabled { opacity: .5; }\n.fh-root.fh-mobile .mob-camstage { margin-top: 6px; }\n.fh-root.fh-mobile .mob-campreview {\n  display: block; width: 100%; max-height: 52vh; aspect-ratio: 4 / 3;\n  object-fit: cover; border-radius: 12px; border: 1px solid rgba(130, 205, 235, .18); background: #02060b;\n}\n.fh-root.fh-mobile .mob-camcontrols { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }\n.fh-root.fh-mobile .mob-camcontrols .mob-primarybtn { flex: 1; min-width: 118px; }\n.fh-root.fh-mobile .mob-camcontrols .mob-ghostbtn { min-width: 58px; }\n.fh-root.fh-mobile .mob-issue { margin: 8px 0 0; font-size: 11.5px; line-height: 1.5; color: #ffc2ad; }\n.fh-root.fh-mobile .mob-notice { margin: 8px 0 0; font-size: 11.5px; line-height: 1.5; color: #9fe7c0; }\n.fh-root.fh-mobile .mob-fineprint { margin: 8px 0 0; font-size: 10px; line-height: 1.55; color: #6f95aa; }\n\n/* While the phone-shaped Fisharium view is mounted, hide the floating cost\n   bubble that other plugins place over the lower-right corner. The DSH Mobile\n   \"返回会话\" bar and the rest of the shell stay untouched. */\nhtml.fisharium-mob-active .dshwv-root { display: none !important; }\n\n@media (max-width: 380px) {\n  .fh-root.fh-mobile .mob-herotext h1 { font-size: 27px; }\n  .fh-root.fh-mobile .mob-statval { font-size: 20px; }\n  .fh-root.fh-mobile .mob-pagehead h1 { font-size: 22px; }\n  .fh-root.fh-mobile .mob-adapterselect { width: 112px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .fh-root.fh-mobile .mob-root * { animation: none !important; transition: none !important; scroll-behavior: auto !important; }\n}\n\n/* r6 · first-run choice on 「接入你的鱼」: one honest fork, not a wall of jargon */\n.fh-root .fh-connect-start {\n  position: relative;\n  margin-top: 18px;\n  padding: 26px 28px 22px;\n  border: 1px solid rgba(149, 213, 247, .3);\n  border-radius: 4px;\n  background:\n    linear-gradient(145deg, rgba(13, 27, 38, .88), rgba(4, 8, 12, .94) 58%, rgba(12, 22, 29, .9));\n  box-shadow: 0 20px 44px rgba(0, 0, 0, .28);\n}\n.fh-root .fh-connect-start h2 {\n  margin: 0 0 7px;\n  color: #eff8ff;\n  font-size: 27px;\n  font-weight: 650;\n  letter-spacing: .01em;\n  line-height: 1.35;\n}\n.fh-connect-start-sub {\n  max-width: 68ch;\n  margin: 0;\n  color: rgba(206, 225, 238, .78);\n  font-size: 13px;\n  line-height: 1.7;\n}\n.fh-connect-start-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 14px;\n  margin-top: 20px;\n}\n.fh-root .fh-connect-start-card {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  min-height: 178px;\n  padding: 20px 22px 18px;\n  border: 1px solid rgba(159, 203, 230, .28);\n  border-radius: 3px;\n  background: rgba(5, 13, 19, .74);\n  color: #e7f2f8;\n  text-align: left;\n  cursor: pointer;\n  transition: border-color .16s ease, background-color .16s ease, transform .16s ease;\n}\n.fh-root .fh-connect-start-card:hover,\n.fh-root .fh-connect-start-card:focus-visible {\n  border-color: rgba(137, 222, 255, .78);\n  background: rgba(14, 32, 44, .92);\n  transform: translateY(-1px);\n}\n.fh-root .fh-connect-start-card[data-connect-choice=\"sample\"] {\n  background: linear-gradient(155deg, rgba(8, 22, 30, .88), rgba(4, 10, 15, .86));\n}\n.fh-root .fh-connect-start-card b {\n  color: #f2f9fd;\n  font-size: 21px;\n  font-weight: 620;\n  letter-spacing: .01em;\n  line-height: 1.4;\n}\n.fh-connect-start-tag {\n  display: inline-block;\n  align-self: flex-start;\n  color: #86c8e9;\n  font: 600 10px/1.3 var(--fh-mono);\n  letter-spacing: .1em;\n  text-transform: uppercase;\n}\n.fh-connect-start-desc {\n  max-width: 48ch;\n  color: rgba(209, 227, 238, .79);\n  font-size: 13px;\n  line-height: 1.65;\n}\n.fh-connect-start-note {\n  margin: 16px 0 0;\n  padding-top: 13px;\n  border-top: 1px solid rgba(157, 204, 233, .14);\n  color: rgba(170, 197, 214, .84);\n  font-size: 11.5px;\n  line-height: 1.6;\n}\n.fh-connect-havebar {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px 12px;\n  margin: 0 0 12px;\n}\n.fh-root .fh-connect-restart {\n  padding: 4px 10px !important;\n  font-size: 11px !important;\n}\n.fh-connect-have-note {\n  color: rgba(187, 210, 228, .68);\n  font-size: 11px;\n  line-height: 1.55;\n}\n.fh-connect-start-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 9px;\n  margin-top: 20px;\n}\n.fh-connect-sample-live {\n  margin-top: 18px;\n}\n.fh-connect-sample-live h2 {\n  font-size: 25px;\n}\n.fh-root .fh-sample-exit {\n  border-color: rgba(236, 169, 113, .38);\n  color: #ffd9b7;\n}\n@media (max-width: 760px) {\n  .fh-root .fh-connect-start {\n    margin-top: 10px;\n    padding: 18px 16px 17px;\n  }\n  .fh-root .fh-connect-start h2 {\n    font-size: 22px;\n  }\n  .fh-connect-start-grid {\n    grid-template-columns: 1fr;\n    gap: 10px;\n    margin-top: 15px;\n  }\n  .fh-root .fh-connect-start-card {\n    min-height: 0;\n    padding: 16px 16px 15px;\n  }\n  .fh-root .fh-connect-start-card b {\n    font-size: 18px;\n  }\n  .fh-connect-start-desc {\n    font-size: 12.5px;\n  }\n}\n\n/* ABYSS · Brain lens */\n.fh-root .bl-entry {\n  display:none; position:absolute; z-index:37; top:6.2%; right:25%; transform:translateY(-50%);\n  cursor:pointer; color:#b4f5ff; background:#081d2cee; border:1px solid #70cfe69c;\n  border-radius:30px; padding:9px 20px; font:600 14px var(--fh-sans); letter-spacing:.08em\n}\n.fh-pelagic[data-layer=overview] ~ .bl-entry,.fh-root .mob-page .bl-entry { display:block }\n.fh-root .mob-page .bl-entry { position:static; transform:none; margin:10px 0 }\n.fh-root .bl-entry:hover { color:white; background:#143951 }\n.fh-root .bl-entry kbd { margin-left:12px; border:1px solid #70cfe665; padding:0 4px; border-radius:4px }\n.fh-root .bl-pane .bl-keys { margin-bottom:10px; letter-spacing:0 }\n.fh-root dialog.bl-groups {\n  position:fixed; inset:0; margin:0; padding:0; border:0; width:100%; height:100%;\n  max-width:none; max-height:none; background:#060b0f; color:#eefaff; overflow:auto\n}\n.fh-root .bl-groups > button { margin:14px 26px 0; padding:8px 14px; color:inherit; background:#122739; border:1px solid #477389; cursor:pointer }\n.fh-root dialog.bl {\n  --edge:#89d9ff30; --faint:#97bace;\n  position:fixed; inset:0; margin:0; width:100%; height:100%; max-width:none; max-height:none;\n  border:0; padding:0; background:radial-gradient(ellipse at 34% 47%,#0c2c49 0%,#051528 39%,#020a16 74%);\n  color:#eefaff; font:15px/1.55 var(--fh-sans); text-align:left; overflow:hidden; color-scheme:dark\n}\n.fh-root .bl[open] { display:grid; grid-template-columns:1fr clamp(340px,29vw,490px); grid-template-rows:clamp(60px,8.6vh,96px) minmax(0,1fr) }\n.fh-root .bl::backdrop { background:#020a16 }\n.fh-root .bl button {\n  background:none; cursor:pointer; padding:8px 13px; border:1px solid var(--edge); border-radius:3px; min-height:36px;\n  font:inherit; color:inherit; line-height:1.3\n}\n.fh-root .bl button:is(:hover,:focus-visible,[aria-pressed=true]) { background:#143248; border-color:#a0ddec; color:white }\n.fh-root .bl-top { grid-column:1/-1; display:flex; align-items:center; gap:2vw; border-bottom:1px solid var(--edge); padding:0 3vw }\n.fh-root .bl-top strong { font-size:21px; letter-spacing:.14em; white-space:nowrap }\n.fh-root .bl-top span { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; color:var(--faint); font:13px var(--fh-mono),var(--fh-sans) }\n.fh-root .bl .bl-exit { border:0; padding-left:0; color:#a1d4e6; letter-spacing:.14em; font:600 14px var(--fh-mono) }\n.fh-root .bl .bl-lock { margin-left:auto; color:#b9f6ff; white-space:nowrap }\n.fh-root .bl-space { min-width:0; min-height:0; position:relative; overflow:hidden }\n.fh-root .bl-space::before,.fh-root .bl-space::after { content:\"\"; pointer-events:none; position:absolute; left:50%; top:50%; translate:-50% -50%; border-radius:50% }\n.fh-root .bl-space::before {\n  height:min(84vh,66vw); aspect-ratio:1; border:1px solid #68bee123;\n  outline:1px dashed #9bd3fb16; outline-offset:18px;\n  background:repeating-conic-gradient(from 0deg,#a8dcff70 0deg .15deg,transparent .15deg 3deg);\n  mask:radial-gradient(closest-side,transparent 98%,black 98%)\n}\n.fh-root .bl-space::after { width:100%; height:100%; z-index:-1;\n  background:linear-gradient(#75c2ff0b 1px,transparent 1px) center/46px 46px,linear-gradient(90deg,#75c2ff0b 1px,transparent 1px) center/46px 46px;\n  mask:radial-gradient(ellipse,#000 10%,transparent 70%) }\n.fh-root .bl-scope,.fh-root .bl-scope canvas { position:absolute; inset:0; width:100%; height:100%; touch-action:none; user-select:none }\n.fh-root .bl-scope canvas { mix-blend-mode:screen; cursor:grab }\n.fh-root .bl-scope { background:radial-gradient(ellipse at center,#0c2c49 0%,#051528 47%,#020a16 77%) }\n.fh-root .bl-space::before { z-index:1 }\n.fh-root .bl-space::after { z-index:1 }\n.fh-root .bl-scope canvas:active { cursor:grabbing }\n.fh-root .bl .bl-pin {\n  position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%; width:40px; height:40px;\n  padding:0; background:#041122de; font:600 14px var(--fh-mono); color:white; border:1px solid var(--tone);\n  box-shadow:0 0 0 5px #020e1f77,0 0 0 6px color-mix(in srgb,var(--tone) 45%,transparent),0 0 22px var(--tone)\n}\n.fh-root .bl .bl-pin:is(:hover,[aria-pressed=true]) { color:#021022; background:var(--tone); border-color:white }\n.fh-root .bl-caption,.fh-root .bl-controls { position:absolute; bottom:3%; left:4%; z-index:60; color:#b5d5e7; font-size:13px; letter-spacing:.08em }\n.fh-root .bl-caption { pointer-events:none; line-height:36px; text-shadow:0 1px 3px #010307 }\n.fh-root .bl-controls { left:auto; right:4%; display:flex; gap:4px }\n.fh-root .bl-controls button { background:#041021ab; min-width:38px; padding:6px 10px }\n.fh-root dialog.bl .bl-pane { min-height:0; min-width:0; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; scrollbar-color:#255473 transparent;\n  outline:none; align-self:center; max-height:100%; padding:3vh 3vw 3vh 2vw; border-left:1px solid var(--edge); overflow-wrap:anywhere }\n.fh-root .bl-pane small { display:block; color:var(--faint); font:12px/1.55 var(--fh-mono),var(--fh-sans); letter-spacing:.05em }\n.fh-root .bl-pane h2 { margin:10px 0 5px; font-size:clamp(23px,1.9vw,36px); line-height:1.3; letter-spacing:.04em; color:#f5fbff }\n.fh-root .bl-pane p { margin:6px 0 17px; font-size:14px; color:#b5d0dd }\n.fh-root .bl-pane .bl-note { color:var(--faint); font-size:13px; margin:20px 0 10px }\n.fh-root .bl-list { border-top:1px solid var(--edge) }\n.fh-root .bl-list button {\n  display:grid; width:100%; gap:12px; grid-template-columns:32px 1fr auto; align-items:center;\n  border:0; border-bottom:1px solid var(--edge); border-radius:0; text-align:left;\n  padding:clamp(10px,1.8vh,24px) 4px; font-size:clamp(14px,1.08vw,19px)\n}\n.fh-root .bl-list b { color:var(--tone); font:600 16px var(--fh-mono) }\n.fh-root .bl-list small { white-space:nowrap }\n.fh-root .bl .bl-back { border:0; padding-left:0; color:#a9e2f6 }\n.fh-root .bl-organ { padding:20px 0 14px; margin-top:16px; border-block-start:1px solid var(--edge) }\n.fh-root .bl-organ h3 { margin:6px 0 14px; font-size:18px }\n.fh-root .bl-value { display:grid; align-items:baseline; grid-template-columns:1fr auto; gap:3px 10px; padding:7px 0; color:#c3d9e5 }\n.fh-root .bl-value b { color:#bdfff9; font:500 24px var(--fh-mono),var(--fh-sans); max-width:14ch; text-align:right }\n.fh-root .bl-value em,.fh-root .bl-value small { grid-column:1/-1; font:13px var(--fh-mono),var(--fh-sans); color:#ffc48b }\n.fh-root .bl-value small { color:var(--faint) }\n.fh-root .bl-links,.fh-root .bl-changes { display:flex; gap:5px; align-items:center; flex-wrap:wrap; margin-top:16px; font-size:13px; color:#aad4e5 }\n.fh-root .bl-changes { margin-bottom:16px }\n.fh-root .bl-changes small { width:100% }\n.fh-root .bl-links button,.fh-root .bl-changes button { padding:5px 9px }\n.fh-root .bl[data-quiet=false] .bl-changes button { animation:bl-change 1.1s ease-out 1 }\n@keyframes bl-change { from { background:#ffc48b; color:#06101b } }\n@media (max-width:780px) {\n  .fh-root .bl-entry kbd,.fh-root .bl-pane .bl-keys { display:none }\n  .fh-root .bl-entry { right:4%; top:12%; font-size:12px; padding:7px 14px }\n  .fh-root .nb-room .bl-entry { left:50%; top:calc(54cqw + 42px); right:auto; transform:translate(-50%,-50%); white-space:nowrap }\n  .fh-root .bl[open] { grid-template-columns:100%; grid-template-rows:54px minmax(210px,44%) minmax(0,1fr) }\n  .fh-root .bl-top { gap:10px }\n  .fh-root .bl-top strong { font-size:16px; letter-spacing:0 }\n  .fh-root .bl-top span { font-size:10px }\n  .fh-root .bl-top button { font-size:12px; flex-shrink:0; padding:6px 8px }\n  .fh-root dialog.bl .bl-pane { align-self:stretch; padding:14px 5vw 32px; border:0; border-top:1px solid var(--edge); background:#04101e }\n  .fh-root .bl-pane h2 { font-size:20px; margin:3px 0 }\n  .fh-root .bl-pane p { margin:4px 0 10px; font-size:12px }\n  .fh-root .bl-list button { padding:11px 3px }\n  .fh-root .bl-space::before { height:min(37vh,86vw) }\n  .fh-root .bl-caption,.fh-root .bl-controls { font-size:11px; bottom:2%; letter-spacing:0 }\n  .fh-root .bl-caption { max-width:56%; line-height:1.5; bottom:4% }\n  .fh-root .bl-controls button { min-width:32px; padding:4px 7px }\n  .fh-root .bl .bl-pin { width:32px; height:32px; min-height:32px; font-size:12px }\n  .fh-root .bl-organ { padding:10px 0; margin-top:10px }\n}\n@media (max-height:490px) and (orientation:landscape) {\n  .fh-root .bl[open] { grid-template-columns:1fr 42%; grid-template-rows:46px minmax(0,1fr) }\n  .fh-root .bl-caption { display:none }\n}\n\n.fh-root .fh-connect-start-card[data-connect-choice=\"newborn\"] {\n  border-color: #79dfedaa;\n  background: radial-gradient(ellipse at top right,#28708a66,transparent 70%), #0c2b43;\n}\n.fh-root.nb-root { overflow: auto; background: #090c0f; color: #edf1f4 }\n.fh-root .backplane {\n  position: relative; isolation: isolate; flex: 1; min-height: 610px; color: #f1f4f6;\n  background:\n    linear-gradient(90deg,#93afc00b 1px,transparent 1px) center / 24px 24px,\n    linear-gradient(#93afc00b 1px,transparent 1px) center / 24px 24px,\n    linear-gradient(115deg,#191e23,#0d1014 35%,#151a20 68%,#0a0c10);\n}\n.bp-meter { position: absolute; left: 83%; top: calc(50% - 3vw); color: #c1cad1; font: bold clamp(11px,1vw,16px) var(--fh-mono); letter-spacing: .12em }\n.bp-meter span { position: absolute; bottom: calc(100% + 12px); white-space: nowrap }\n.bp-meter strong { display: block; margin: 12px 0; font: 600 clamp(42px,4.3vw,84px)/1 var(--fh-mono); letter-spacing: -.06em; color: white }\n.bp-meter small { font-size: .34em; color: #a8b5bf; letter-spacing: normal }\n.bp-meter div { display:flex; gap: 4px }\n.bp-meter i { flex: 1; height: 9px; background: #252c32; border: 1px solid #72808a }\n.bp-meter i[data-lit=true] { background: #ffb448; border-color: #ffce80 }\n.nb-room[data-still=false][data-response=listening] .bp-meter i[data-lit=true] { transition: background .06s .24s, border-color .06s .24s }\n.tw-room .bp-meter i[data-lit=true] { background: #87edee; border-color: #87edee }\n.bp-meter b { display:block; margin-top: 12px; color: #ffb448; white-space: pre }\n.tw-room .bp-meter b { color: #87edee }\n.nb-main { position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr auto auto; z-index: 4 }\n.nb-main header,.nb-main footer,.nb-sample,.tw-brand,.tw-brand strong,.nb-main header strong,.nb-actions,.nb-memory,.tw-menu summary {\n  display: flex; align-items: center; gap: 12px\n}\n.nb-main header,.nb-main footer,.nb-sample {\n  justify-content: space-between; padding: 14px 3.6%; color: #bdc7cf;\n}\n.nb-main header strong,.tw-brand strong { font-size: 20px; color: white; letter-spacing: .025em }\n.nb-main header small,.tw-brand small { font: 12px var(--fh-mono); letter-spacing: .24em; color: #bdc7cf; margin-left: 5px }\n.nb-root button,.fh-root .tw-motion,.tw-menu summary,.fh-root .tw-return {\n  background: transparent; border: 0; padding: 8px 4px; min-height: 44px; cursor: pointer; touch-action: manipulation;\n}\n.fh-root .tw-motion { display: grid; place-items: center; width: 44px; border-radius: 50%; color: #bdc7cf }\n.fh-root .tw-motion:disabled { cursor: default; opacity: .65 }\n.nb-root button:hover,.tw-menu summary:hover,.fh-root .tw-motion:hover { color: white; background: #77eeff15 }\n.fh-root .backplane :focus-visible,.tw-menu :focus-visible { outline: 2px solid #ffbf81; outline-offset: 3px }\n.nb-main footer { font-size: 13px; position: relative; color: #bdc7cf; padding-block: 14px }\n.nb-main footer b { color: #ffca93 }\n.nb-main footer p { position: absolute; right: 4%; bottom: 80%; max-width: min(340px,92%); padding: 16px; background: #151a1f; border: 1px solid #73d9ef66; border-radius: 12px; z-index: 15 }\n.nb-adoption { display: grid; place-items: center }\n.nb-adoption img { width: min(72vw, 36vh, 410px); margin-bottom: 22px }\n.nb-adoption .nb-actions { margin: 28px 0 16px }\n.nb-rhythm { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 10px; font: 14px var(--fh-mono),var(--fh-sans); color: #bed0db }\n.nb-rhythm strong { color: #8df4ec; letter-spacing: .1em }\n.nb-rhythm strong::before { content: \"\"; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin: 0 8px 2px 0 }\n.nb-room[data-response=sleep] { background: radial-gradient(ellipse at 50% 26%, #19385a, #081528 49%, #040c17) }\n.nb-room[data-response=sleep] .nb-socket img { opacity: .55; transform: scale(.8) rotate(-8deg); filter: saturate(.45) }\n.nb-room[data-response=sleep] .nb-tap { background: #183456; color: #d1eaff; border-color: #6285ac; box-shadow: none }\n.nb-water { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden }\n.nb-water i { width: min(64cqw,95cqh); aspect-ratio: 2; border-radius: 50%; border: 2px solid #abebff; box-shadow: 0 0 0 14px #87dfff22,0 0 0 36px #92dfff11; opacity: .42 }\n@media (prefers-reduced-motion: no-preference) {\n  .nb-room[data-still=false] .nb-water i { animation: nb-ripple 1.4s ease-out forwards }\n}\n@keyframes nb-ripple { from { transform: scale(.18); opacity: 1 } to { transform: scale(1.45); opacity: 0 } }\n.nb-socket { position: relative; display: grid; place-items: center; container-type: size; cursor: pointer; touch-action: manipulation }\n.nb-socket img { position: relative; width: min(36cqw,68cqh); filter: drop-shadow(0 8px 6px #0008) }\n.nb-room[data-action=\"approach\"] img { transform: scale(1.18) translateX(3%) }\n.nb-room[data-action=\"hesitate\"] img { transform: rotate(-16deg) translateX(-12%) }\n.nb-room[data-response=\"ask\"] img { transform: rotate(12deg) }\n.nb-dialog { text-align: center; padding: 12px 12px 54px }\n.nb-dialog h1 { margin: 0; font-size: clamp(18px,2.12vw,34px); font-weight: 500; letter-spacing: .075em; text-wrap: balance }\n.nb-dialog p { margin: 8px 0 20px; color: #bdc7cf; font-size: 15px; letter-spacing: .04em }\n.nb-actions,.nb-memory { justify-content: center; gap: 16px }\n.nb-root .nb-actions button {\n  font-size: 17px; font-weight: 600; letter-spacing: .12em; min-width: 162px;\n  background: #ffb448; border: 1px solid #ffe3b0; color: #161009;\n  border-radius: 3px; padding: 13px 32px; box-shadow: inset 0 -3px #bd701c;\n}\n.nb-root .nb-actions button:hover { background: #ffcf83; color: #120f0a }\n.nb-root .nb-actions button:active { background: #ec9932 }\n.nb-root [data-response=\"ask\"] .nb-tap { background: #303841; color: white; border-color: #818d96; box-shadow: none }\n.nb-memory { height: 48px; font-size: 13px; color: #bdc7cf }\n.nb-memory span { color: #99f3ff; white-space: pre }\n.nb-memory button { color: #bdc7cf; font-size: 12px; text-decoration: underline; text-underline-offset: 4px }\n.fh-root .backplane .fh-dive-tools { inset: auto 0 70px; justify-content: center; pointer-events: none }\n.fh-root .backplane .fh-dive-tools button,.nb-surface button,.fh-root .tw-surface,.tw-menu summary,.fh-root .tw-room .fh-ref-calltoggle {\n  font: 500 14px var(--fh-sans); padding: 10px 20px; border: 1px solid #69737b;\n  border-radius: 4px; color: #bdc7cf; background: #1b2127; box-shadow: none;\n  pointer-events: auto; min-height: 44px; cursor: pointer; white-space: pre;\n}\n.fh-root .backplane .fh-dive-tools button:first-child::before {\n  content: \"\"; display: inline-block; width: 8px; height: 8px; margin: 0 14px 3px 0;\n  border: solid #ffb448; border-width: 0 2px 2px 0; transform: rotate(45deg);\n}\n.fh-root .backplane .fh-dive-tools button:hover,.fh-root .tw-room .fh-ref-calltoggle:hover,.tw-menu summary:hover {\n  background: #323a40; border-color: #ffb448; color: white\n}\n.nb-surface,.tw-surface { display: none }\n.nb-root .fh-ref-calltoggle,.nb-root .fh-ref-camera { display: none }\n.nb-sample { padding: 4px 3%; background: #041225 }\n@media (prefers-reduced-motion: no-preference) {\n  .nb-room[data-still=\"false\"]:is([data-response=\"learned\"],[data-response=\"learnedRest\"]) .bp-meter b { animation: bp-stamp .28s ease-out }\n  .nb-room[data-still=\"false\"] img { transition: transform .4s ease }\n}\n\n@keyframes bp-stamp { from { opacity: 0; transform: scale(1.35) } to { opacity: 1; transform: none } }\n.fh-root .tw-room::after { content: none }\n.fh-root .tw-room { position: absolute; --fh-room-rest-scale: 1; --fh-room-rest-shift: 0% }\n.fh-root .tw-room .fh-room-figure { inset: 5% -80% auto }\n.fh-root .tw-room .fh-room-vid { transform: none; filter: brightness(1.1) }\n.fh-root .tw-room .fh-ref-canvas { inset: 0; width: 100%; height: 100%; margin: 0; transform: none; pointer-events: none; z-index: 9 }\n.fh-root .tw-room .fh-ref-right { top: auto; bottom: 4%; right: 3.6%; width: auto; pointer-events: auto }\n.fh-root .tw-room .fh-ref-camera { position: absolute; bottom: 54px; right: 0 }\n.fh-root .tw-room:not(.is-callopen) .fh-ref-camera:not(.is-live) { display: none }\n.fh-root .tw-room.is-callopen .fh-ref-camera { bottom: auto; top: 0; right: calc(100% + 12px); height: 44px; width: 154px; border-radius: 22px; z-index: 21 }\n.fh-root .tw-room.is-callopen .fh-ref-camera-title,.fh-root .tw-room.is-callopen .fh-ref-camera-video,.fh-root .tw-room.is-callopen .fh-ref-camera-sense { display: none }\n.fh-root .tw-room.is-callopen .fh-ref-camera button { position: static; font-size: 11px; width: 100%; min-height: 44px; border: none; transform: none }\n.fh-root .tw-room.is-callopen .fh-dive-tools { visibility: hidden }\n.fh-root .tw-room .fh-ref-calltoggle { margin: 0; font-family: var(--fh-mono); letter-spacing: .12em }\n.fh-root .tw-room .fh-ref-right .fh-room-calltray { top: auto; bottom: 54px; width: min(320px,92cqw); max-height: 62vh; overflow: auto; pointer-events: auto; background: #12171bf7; border-radius: 22px }\n.fh-root .tw-room .fh-room-livecaption { top: auto; bottom: 26%; width: min(540px,90%); background: #031020bb; border-radius: 16px }\n.fh-root .tw-room .tw-motion { position: absolute; z-index: 7; left: 3.6%; bottom: 4% }\n.fh-root .tw-room .fh-dive-tools { bottom: 4% }\n.fh-root .tw-room .fh-dive-tools button + button { position: absolute; left: calc(50% + 96px); background: transparent; border-color: transparent; font-size: 12px; color: #bdc7cf }\n.tw-readings { position: absolute; inset: 80% 8% auto; display: flex; align-items: center; justify-content: center; z-index: 4; color: #bdc7cf }\n.tw-readings div { text-align: center; padding: 0 2.5%; min-width: 0; max-width: 33% }\n.tw-readings div + div { border-left: 1px solid #75cde544 }\n.tw-readings span,.tw-readings strong { display: block; font: 12px var(--fh-mono),var(--fh-sans); letter-spacing: .12em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }\n.tw-readings strong { font-size: 21px; color: #edfeff; margin-top: 5px; letter-spacing: .04em }\n.tw-brand,.tw-menu { position: absolute; top: 18px; z-index: 12; color: #bdc7cf }\n.tw-brand { left: 3.6%; max-width: 62%; flex-direction: column; align-items: start; gap: 6px }\n.tw-brand span[role] { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #bdc7cf }\n.tw-menu { right: 3.6% }\n.tw-menu summary { width: fit-content; margin-left: auto; list-style: none }\n.tw-menu summary::-webkit-details-marker { display: none }\n.tw-menu .fh-brand,.tw-menu .fh-crumbs { display: none }\n.fh-root .tw-menu .fh-top-meta { margin: 8px 0 0; padding: 12px; width: min(308px,92cqw); max-height: 72vh; overflow: auto; background: #12171bfc; border: 1px solid #68cbed50; border-radius: 18px; box-shadow: 0 16px 60px #0006; display: grid; grid-template-columns: 1fr; gap: 4px }\n.fh-root .tw-menu .fh-top-meta > * { max-width: 100%; min-width: 0; min-height: 44px; text-align: left; border-radius: 9px; padding: 10px 14px; font-size: 14px }\n.fh-root .tw-menu .fh-phone-open::before { content: none }\n.fh-root .tw-menu .fh-src { white-space: normal; overflow-wrap: anywhere }\n.fh-root .tw-return { color: #adf4ff; background: #071b32 }\n.fh-root:has(.tw-room .fh-pelagic[data-layer]:not([data-layer=\"room\"])) :is(.tw-brand,.tw-menu) { display: none }\n@container fhroot (max-width: 760px) {\n  .nb-socket img { width: min(65cqw,calc(66cqh - 84px)); translate: 0 18px }\n  .bp-meter { inset: auto 0 4px; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 10px }\n  .bp-meter strong { margin: 0; font-size: 21px }\n  .bp-meter small { font-size: 12px }\n  .bp-meter span,.bp-meter b { position: static; margin: 0 }\n  .bp-meter div { width: 55px }\n  .fh-root .tw-room .fh-room-figure { inset: 13% -40% auto }\n}\n@container fhroot (max-width: 650px) {\n  .nb-main header small,.tw-brand small { display: none }\n  .nb-main header strong,.tw-brand strong { font-size: 16px; gap: 6px }\n  .nb-main footer { font-size: 11px }\n  .nb-root .nb-actions button { min-width: 0; padding: 12px 16px; font-size: 15px }\n  .nb-root .nb-tap { width: 122px }\n  .fh-root .tw-room { container-type: size }\n  .fh-root .tw-room .fh-pelagic { height: 54cqw; top: calc(50% - 27cqw); box-shadow: 0 0 0 100vh #01040b }\n  .tw-readings { inset-inline: 2% }\n  .tw-readings strong { font-size: 17px }\n  .tw-readings span { letter-spacing: .03em }\n  .fh-root .tw-room .fh-dive-tools button + button { position: absolute; left: auto; right: 3.6%; bottom: calc(96cqh - 103px); padding-inline: 8px }\n  .fh-root .tw-room .fh-dive-tools button:first-child,.fh-root .tw-room .fh-ref-calltoggle { padding-inline: 12px; font-size: 12px }\n  .fh-root .tw-room .fh-pelagic[data-layer]:not([data-layer=\"room\"]) + .tw-surface { display: block; position: absolute; bottom: 3%; right: 4%; z-index: 36 }\n  .fh-root .tw-room .fh-dive-help { width: 90%; padding: 16px }\n  .backplane:has(.fh-pelagic[data-layer]:not([data-layer=\"room\"])) > :is(.nb-main,.fh-ref-canvas,.tw-motion,.fh-dive-tools,.tw-readings,.fh-room-figure) { visibility: hidden }\n  .fh-root .backplane:has(.fh-pelagic[data-layer]:not([data-layer=\"room\"])) { background: #01040b }\n  .nb-room .fh-pelagic { height: 54cqw; top: 12px }\n  .nb-room .fh-pelagic[data-layer]:not([data-layer=\"room\"]) + .nb-surface {\n    display: flex; flex-direction: column-reverse; justify-content: center; align-items: center;\n    position: absolute; inset: calc(54cqw + 12px) 0 0; z-index: 36; background: #01040b;\n  }\n  .nb-surface ol { width: 85%; padding-left: 14px; color: #c2dfef }\n  .nb-surface li { border-bottom: 1px solid #27516a; padding: 6px 0 }\n  .nb-surface b { float: right; color: #ffe1a6 }\n}\n@container fhroot (max-width: 430px) {\n  .bp-meter { gap: 8px }\n  .nb-main footer { flex-wrap: wrap; justify-content: center; text-align: center; min-height: 82px; gap: 0 10px; padding: 4px 8px }\n  .nb-main footer span { width: 100% }\n  .nb-main footer b { white-space: nowrap }\n  .nb-main footer p { right: 4%; bottom: 68% }\n  .fh-root .nb-room .fh-dive-tools { bottom: 86px }\n  .nb-dialog h1 { font-size: 17px }\n  .nb-dialog p { margin: 6px 0 12px; font-size: 13px }\n  .nb-root .nb-actions button { padding-inline: 14px }\n}\n\n/* LifeBackdrop is decorative. Keep the existing Room HUD and input surfaces above it. */\n.fh-root .fh-room-reference .life-bg,.fh-root .nb-room .life-bg,.fh-root .mob-hero .life-bg {\n  filter: none; transform: none; object-fit: fill;\n}\n.fh-root .fh-room-reference .life-bg + .fh-room-shade {\n  background: radial-gradient(ellipse at 50% 44%,transparent 25%,#02061140 58%,#010511bf),\n    linear-gradient(90deg,#02061080,transparent 28% 72%,#02061080);\n}\n.fh-root .nb-room { background: #030a14 }\n.fh-root .nb-room .life-bg {\n  z-index: -1;\n  mask-image: linear-gradient(#0007, #000 16% 44%, #0003 60%, #0001 86%);\n}\n.fh-root .nb-adoption .life-bg { opacity: .6 }\n.fh-root .nb-room:has(.fh-pelagic[data-layer]:not([data-layer=\"room\"])) > .life-bg { visibility: hidden }\n.fh-root .nb-room[data-response=sleep] .life-bg { filter: brightness(.48) }\n.fh-root .mob-hero .life-bg { z-index: 0 }\n.nb-links { display: flex; gap: 12px }\n.fh-root .life-options { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px }\n.life-options label {\n  display: block; position: relative; overflow: hidden; cursor: pointer;\n  border: 1px solid #9ad9ff33; border-radius: 6px; background: #0a1826;\n}\n.life-options label:has(:checked) { border-color: #82ebff; background: #103144 }\n.life-options label:focus-within { outline: 2px solid white; outline-offset: 2px }\n.life-options input { position: absolute; top: 6px; right: 6px; margin: 0; accent-color: #80eaff }\n.life-options span { display: block; padding: 6px 9px; font-size: 12px; color: #edfaff }\n.life-options small { display: block; color: #a0bfce; font: 11px/1.5 var(--fh-mono) }\n.life-preview { display: block; width: 100%; height: 74px }\n"
    const MEDIA = {"newborn":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzNDAgMjIwIj4KIDxkZWZzPgogIDxyYWRpYWxHcmFkaWVudCBpZD0iYm9keSIgY3g9Ii42NiIgY3k9Ii4zMiIgcj0iLjcxIj4KICAgPHN0b3Agc3RvcC1jb2xvcj0iI2ZmZmVmMiIvPjxzdG9wIG9mZnNldD0iLjM4IiBzdG9wLWNvbG9yPSIjY2FmZmZjIi8+PHN0b3Agb2Zmc2V0PSIuNzEiIHN0b3AtY29sb3I9IiM1ZGRjZmEiLz48c3RvcCBvZmZzZXQ9Ii45MiIgc3RvcC1jb2xvcj0iIzQyNzlkOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzQxNDg5ZSIvPgogIDwvcmFkaWFsR3JhZGllbnQ+CiAgPGxpbmVhckdyYWRpZW50IGlkPSJmaW4iIHgyPSIuOCIgeTI9IjEiPgogICA8c3RvcCBzdG9wLWNvbG9yPSIjZWZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIuMjgiIHN0b3AtY29sb3I9IiM3MWY5ZmYiIHN0b3Atb3BhY2l0eT0iLjY1Ii8+PHN0b3Agb2Zmc2V0PSIuNjgiIHN0b3AtY29sb3I9IiM0MTlmZmYiIHN0b3Atb3BhY2l0eT0iLjQ4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjZTRiY2ZmIi8+CiAgPC9saW5lYXJHcmFkaWVudD4KICA8cmFkaWFsR3JhZGllbnQgaWQ9ImV5ZSIgY3g9Ii40OCIgY3k9Ii4zMiIgcj0iLjciPgogICA8c3RvcCBzdG9wLWNvbG9yPSIjMTYzYjY3Ii8+PHN0b3Agb2Zmc2V0PSIuNjkiIHN0b3AtY29sb3I9IiMwMzE1MmMiLz48c3RvcCBvZmZzZXQ9Ii45MiIgc3RvcC1jb2xvcj0iIzAwOGFjYSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzg3ZmZmOCIvPgogIDwvcmFkaWFsR3JhZGllbnQ+CiAgPHJhZGlhbEdyYWRpZW50IGlkPSJibHVzaCI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmYTg4ZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmOWNjMyIgc3RvcC1vcGFjaXR5PSIwIi8+PC9yYWRpYWxHcmFkaWVudD4KIDwvZGVmcz4KIDxnIGZpbGw9InVybCgjZmluKSIgc3Ryb2tlPSIjYWRmZWZmIiBzdHJva2Utd2lkdGg9IjEuNiI+CiAgPHBhdGggZD0iTTEzNSAxMThDODkgMTI3IDg1IDQwIDE3IDQ5UTQyIDY3IDM2IDkwUTQxIDExMyA3NiAxMThRMzQgMTM1IDMyIDE4NUM3NyAxODEgOTAgMTM0IDEzNSAxMjlaIi8+CiAgPHBhdGggZD0iTTEyNSA5M1ExNTEgNjcgMTM0IDI3UTE3MSA0IDIyMSA2M0wyMjEgOTRaIi8+CiAgPHBhdGggZD0iTTE1NiAxNTdRMTc0IDIwNyAyMjQgMTk1TDIyMCAxNTNaIi8+CiA8L2c+CiA8ZyBmaWxsPSJub25lIiBzdHJva2U9IiNkZGZmZmYiIG9wYWNpdHk9Ii41NiI+CiAgPHBhdGggZD0iTTI4IDUyUTYxIDY0IDc5IDk1VDExOSAxMTlNMzYgNjlRNTggODIgNjQgOTRUODkgMTE0TTM2IDE4MFE2MSAxNDEgMTAwIDEyOE0zOSAxNTdRNTUgMTQwIDY3IDEzN00xNDYgMjVRMTc4IDM2IDE4NSA2N00xNTQgMjdRMTgwIDM0IDE5OCA2MyIvPgogPC9nPgogPHBhdGggZD0iTTkyIDExNkMxMjYgMTAxIDE1MSA0MiAyMjMgNDdDMzA1IDUzIDM0MiAxNDYgMjYwIDE3NFExOTkgMTk0IDE0MCAxNTJRMTE0IDEzMyA5MiAxMjlaIiBmaWxsPSJ1cmwoI2JvZHkpIiBzdHJva2U9IiNiZmZmZmYiIHN0cm9rZS13aWR0aD0iMiIvPgogPHBhdGggZD0iTTEwNiAxMjZRMTU0IDE0NSAxODQgMTI1VDI2NyAxMzJRMzExIDEzMCAzMDMgMTAwQzMzNiAxOTMgMTgxIDIxMCAxMDYgMTI2IiBmaWxsPSIjZmVmNWZmIiBvcGFjaXR5PSIuMzIiLz4KIDxwYXRoIGQ9Ik0xNDcgODdRMTk5IDI5IDI3MSA3MVEyMTQgNDYgMTQ3IDg3IiBmaWxsPSJ3aGl0ZSIgb3BhY2l0eT0iLjgiLz4KIDxlbGxpcHNlIGN4PSIyNDQiIGN5PSIxNDMiIHJ4PSIyNSIgcnk9IjEyIiBmaWxsPSJ1cmwoI2JsdXNoKSIvPgogPHN0eWxlPiNzbGVlcHtkaXNwbGF5Om5vbmV9I3NsZWVwOnRhcmdldHtkaXNwbGF5OmlubGluZX0jc2xlZXA6dGFyZ2V0ICsgZ3tkaXNwbGF5Om5vbmV9PC9zdHlsZT4KIDxwYXRoIGlkPSJzbGVlcCIgZD0iTTI0NCAxMTFxMTcgMTggMzYgLTIiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzE2NTA3OSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KIDxnPgogPGVsbGlwc2UgY3g9IjI2MiIgY3k9IjExMSIgcng9IjIzIiByeT0iMjciIGZpbGw9IiNlZmZmZmYiLz4KIDxlbGxpcHNlIGN4PSIyNjQiIGN5PSIxMTIiIHJ4PSIyMCIgcnk9IjI0IiBmaWxsPSJ1cmwoI2V5ZSkiLz4KIDxjaXJjbGUgY3g9IjI1OCIgY3k9IjEwMyIgcj0iNyIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSIyNzMiIGN5PSIxMTkiIHI9IjMuNSIgZmlsbD0iI2JlZmZmZiIvPgogPC9nPgogPHBhdGggZD0iTTI4NCAxNDBxNiA2IDEyIC0xIiBmaWxsPSJub25lIiBzdHJva2U9IiMyMDU1ODAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIzIi8+CiA8cGF0aCBkPSJNMjA2IDEyNVExNzkgMTE5IDE1MiAxNjBRMTk1IDE4MiAyMTMgMTM3IiBmaWxsPSJ1cmwoI2ZpbikiIHN0cm9rZT0iI2VhZmZmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+CiA8cGF0aCBkPSJNMTYzIDE1OWwzNCAtMjNNMTczIDE2MmwyOSAtMjMiIHN0cm9rZT0iI2ZmZiIgb3BhY2l0eT0iLjU4Ii8+CiA8ZyBmaWxsPSIjZmZmIj48Y2lyY2xlIGN4PSIxNDgiIGN5PSIxMTAiIHI9IjQiLz48Y2lyY2xlIGN4PSIxNjUiIGN5PSI5OCIgcj0iMiIvPjxjaXJjbGUgY3g9IjE3MyIgY3k9IjEwOCIgcj0iMyIvPjxjaXJjbGUgY3g9IjEzMCIgY3k9IjEyMCIgcj0iMiIvPjxjaXJjbGUgY3g9IjE5NiIgY3k9IjgwIiByPSI1Ii8+PGNpcmNsZSBjeD0iMjA3IiBjeT0iNzQiIHI9IjIiLz48L2c+Cjwvc3ZnPgo=","room":"/api/fisharium/media/room.jpg","roomScene":"/api/fisharium/media/room-yaya.webp","wechatQr":"/api/fisharium/media/wechat-qr.png","pet":{"idle":"/api/fisharium/media/pet-idle.webm","seek":"/api/fisharium/media/pet-seek.webm","wave":"/api/fisharium/media/pet-wave.webm","sleep":"/api/fisharium/media/pet-sleep.webm","happy":"/api/fisharium/media/pet-happy.webm","eat":"/api/fisharium/media/pet-eat.webm","explore":"/api/fisharium/media/pet-explore.webm","uneasy":"/api/fisharium/media/pet-uneasy.webm","idleBreath":"/api/fisharium/media/pet-idleBreath.webm","listen":"/api/fisharium/media/pet-listen.webm","approach_01":"/api/fisharium/media/pet-approach_01.webm","withdraw_01":"/api/fisharium/media/pet-withdraw_01.webm","bust_idle_01":"/api/fisharium/media/pet-bust_idle_01.webm","bust_listen_01":"/api/fisharium/media/pet-bust_listen_01.webm","bust_speak_01":"/api/fisharium/media/pet-bust_speak_01.webm","bust_teary_01":"/api/fisharium/media/pet-bust_teary_01.webm"}}
    const EXAMPLE_STATE = {"schema":"fisharium.state.v1.1","capability":"fisharium.state.v1.1","fish":{"id":"fisharium-example","name":"示例鱼 · 小蓝","variant":"契约样例（非实时）"},"generated_at":"2026-12-22T10:00:00+08:00","source":{"id":"fixture.example","label":"示例适配器 · 非实时预览","kind":"fixture"},"lifetime":{"lived_since":"2026-12-08T09:30:00+08:00","time_source":"adapter_reported"},"capabilities":{"organs":["guard_budget_immune","memory_vault","affect_modulators","attention_workspace","language_cortex","boundary_privacy","perception_world","social_attachment","action_proactive","drives_motivation","plasticity_growth"],"systems":["S1","S2","S3","S4","S5","S6","S7"]},"organs":[{"id":"guard_budget_immune","name":"免疫 / 守卫与预算","status":"live","source":"fixture.example","updated_at":"2026-12-22T10:00:00+08:00","metrics":[{"key":"budget_headroom","label":"预算余量","value":99,"unit":"%","source":"fixture.example"},{"key":"guard_rules","label":"守卫规则","value":15,"unit":"条","source":"fixture.example"}]},{"id":"memory_vault","name":"记忆库（情景/语义）","status":"partial","source":"fixture.example","metrics":[{"key":"episodic_items","label":"情景条目","value":79,"unit":"条","source":"fixture.example"},{"key":"mean_strength","label":"平均强度","value":0.68,"unit":"0–1","source":"fixture.example"}]},{"id":"affect_modulators","name":"情绪 / 调质总线","status":"partial","source":"fixture.example"},{"id":"attention_workspace","name":"注意 / 工作空间","status":"design_only"},{"id":"language_cortex","name":"语言皮层 / 表达器","status":"live","source":"fixture.example","metrics":[{"key":"vocabulary","label":"产出词汇","value":0,"unit":"词","source":"fixture.example"}]},{"id":"boundary_privacy","name":"边界 / 隐私与许可","status":"unavailable","source":"fixture.example"},{"id":"perception_world","name":"感知 / 预测与世界模型","status":"partial","source":"fixture.example"},{"id":"social_attachment","name":"社会 / 关系与共同调节","status":"partial","source":"fixture.example"},{"id":"action_proactive","name":"行动 / 克制主动器官","status":"live","source":"fixture.example","metrics":[{"key":"review_threshold","label":"复核阈值","value":0.62,"unit":"0–1","source":"fixture.example"}]},{"id":"drives_motivation","name":"驱力 / 动机核心","status":"partial","source":"fixture.example"},{"id":"plasticity_growth","name":"发育 / 可塑性与人格演化","status":"design_only"},{"id":"organic_unknown_sample","status":"live"}]}
    const ORIGIN_CSS = "@property --ang{syntax:\"<angle>\";inherits:false;initial-value:0deg}\n.fh-v20{\r\n  --accent:#E0584A;\r\n  --hud:#58c9ff;\r\n  --steel:#9fb8c9;\r\n  --steel-dim:rgba(159,184,201,.42);\r\n  --ink:#dfeaf2;\r\n  --s:1;\r\n}\n.fh-v20 *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}\n.fh-v20,.fh-v20{width:100%;height:100%;overflow:hidden;background:#04080c;color:var(--ink);\r\n  font-family:\"Noto Sans SC\",\"Source Han Sans SC\",\"Microsoft YaHei\",sans-serif;\r\n  -webkit-font-smoothing:antialiased;touch-action:none;user-select:none}\n.fh-v20 button{font-family:inherit}\n.fh-v20 .mono{font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-variant-numeric:tabular-nums}\n.fh-v20 .stage{position:fixed;inset:0;overflow:hidden;\r\n  background:\r\n    radial-gradient(ellipse 44% 48% at 50% 48%, rgba(124,188,245,.15) 0%, rgba(70,130,190,.06) 40%, rgba(4,9,15,0) 72%),\r\n    radial-gradient(ellipse 82% 88% at 50% 50%, rgba(0,0,0,0) 36%, rgba(0,0,0,.74) 100%),\r\n    linear-gradient(180deg,#05090f 0%,#07101a 48%,#030609 100%);\r\n}\n.fh-v20 .fog{position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none}\n.fh-v20 .fog.a{left:9%;top:15%;width:28%;height:50%;background:rgba(175,218,255,.055)}\n.fh-v20 .fog.b{right:8%;bottom:5%;width:28%;height:36%;background:rgba(128,184,235,.05)}\n.fh-v20 canvas#cv{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;transition:opacity .48s ease}\n.fh-v20.detail-open canvas#cv{opacity:0}\n.fh-v20 .pet-wrap{position:absolute;z-index:4;left:50%;top:50%;transform:translate(-50%,-50%);will-change:transform;\r\n  display:flex;align-items:center;justify-content:center;pointer-events:none}\n.fh-v20 .pet-halo{position:absolute;inset:-18%;border-radius:50%;\r\n  background:radial-gradient(circle at 50% 50%,rgba(160,218,255,.20) 0%,rgba(90,160,215,.08) 34%,rgba(0,0,0,0) 68%);\r\n  filter:blur(12px)}\n.fh-v20 .pet-img,.fh-v20 .pet-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform-origin:50% 92%;z-index:1;\r\n  filter:brightness(1.05) contrast(1.035) saturate(1.06)\r\n         drop-shadow(0 calc(16px*var(--s)) calc(22px*var(--s)) rgba(0,0,0,.62))\r\n         drop-shadow(0 0 calc(20px*var(--s)) rgba(126,190,232,.32));\r\n  opacity:0;transition:opacity .38s ease;pointer-events:none;background:transparent}\n.fh-v20 .pet-img.on,.fh-v20 .pet-vid.on{opacity:1}\n.fh-v20.asleep .pet-img,.fh-v20.asleep .pet-vid{filter:brightness(.90) contrast(1.02) saturate(.94)\r\n         drop-shadow(0 calc(16px*var(--s)) calc(22px*var(--s)) rgba(0,0,0,.62))\r\n         drop-shadow(0 0 calc(10px*var(--s)) rgba(90,140,180,.18))}\n.fh-v20.asleep .pet-halo{opacity:.55}\n.fh-v20 .pet-wrap.uneasy .pet-vid{filter:brightness(.74) contrast(1.05) saturate(.68)\r\n         drop-shadow(0 calc(16px*var(--s)) calc(22px*var(--s)) rgba(0,0,0,.62))\r\n         drop-shadow(0 0 calc(12px*var(--s)) rgba(90,140,180,.35))}\n.fh-v20 .pet-wrap.react-care .pet-halo,.fh-v20 .pet-wrap.react-soothe_self .pet-halo{animation:haloPulse 1.6s ease-out 2}\n@keyframes haloPulse{0%{opacity:.7;transform:scale(1)}100%{opacity:.25;transform:scale(1.16)}}\n.fh-v20 .pet-bubble{position:absolute;left:74%;top:10%;z-index:8;max-width:250px;white-space:nowrap;\r\n  padding:calc(6px*var(--s)) calc(10px*var(--s));font-size:calc(10px*var(--s));letter-spacing:.04em;\r\n  color:#e9f4fb;background:rgba(8,22,36,.94);border:1px solid color-mix(in srgb,var(--accent) 55%,transparent);\r\n  box-shadow:0 0 calc(16px*var(--s)) rgba(0,0,0,.45);opacity:0;pointer-events:none;\r\n  transform:translate(-8px,6px) scale(.94);transition:opacity .22s,transform .22s}\n.fh-v20 .pet-bubble.on{opacity:1;transform:translate(0,0) scale(1)}\n.fh-v20 .pet-bubble::before{content:\"\";position:absolute;left:calc(-5px*var(--s));top:42%;width:calc(8px*var(--s));height:calc(8px*var(--s));\r\n  background:rgba(8,22,36,.94);border-left:1px solid color-mix(in srgb,var(--accent) 55%,transparent);\r\n  border-bottom:1px solid color-mix(in srgb,var(--accent) 55%,transparent);transform:rotate(45deg)}\n.fh-v20 .zzz{position:absolute;left:72%;top:3%;width:60px;height:60px;pointer-events:none;opacity:0;transition:opacity .8s}\n.fh-v20.asleep .zzz{opacity:1}\n.fh-v20 .zzz span{position:absolute;left:0;bottom:0;font-family:Bahnschrift,Consolas,monospace;color:#9fd0ef;\r\n  text-shadow:0 0 10px rgba(120,190,235,.55);animation:zzzRise 3.4s ease-out infinite}\n.fh-v20 .zzz span:nth-child(1){font-size:calc(12px*var(--s));animation-delay:0s}\n.fh-v20 .zzz span:nth-child(2){font-size:calc(15px*var(--s));animation-delay:1.1s}\n.fh-v20 .zzz span:nth-child(3){font-size:calc(19px*var(--s));animation-delay:2.2s}\n@keyframes zzzRise{0%{transform:translate(0,6px) rotate(-6deg);opacity:0}22%{opacity:.85}100%{transform:translate(26px,-42px) rotate(10deg);opacity:0}}\n.fh-v20 .pet-shadow{position:absolute;left:50%;bottom:1%;transform:translateX(-50%);\r\n  width:72%;height:7%;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.58),transparent 72%);filter:blur(7px)}\n.fh-v20.detail-open .stage,.fh-v20.dt-closing .stage{z-index:46;background:transparent !important;pointer-events:none}\n.fh-v20.detail-open .stage>*:not(.pet-wrap),.fh-v20.dt-closing .stage>*:not(.pet-wrap){opacity:0 !important;visibility:hidden !important}\n.fh-v20.detail-open #boxes,.fh-v20.dt-closing #boxes{opacity:0;transform:scale(.94);filter:blur(3px);pointer-events:none}\n.fh-v20.detail-open #petWrap,.fh-v20.dt-closing #petWrap{z-index:46}\n.fh-v20.detail-open .pet-bubble{display:none}\n.fh-v20 #boxes{position:absolute;inset:0;z-index:5;pointer-events:none;transition:opacity .42s ease,transform .64s cubic-bezier(.16,1,.3,1),filter .42s ease;transform-origin:50% 50%}\n.fh-v20 .orb{position:absolute;width:calc(56px*var(--s));height:calc(56px*var(--s));border:0;background:transparent;color:inherit;\r\n  cursor:pointer;pointer-events:auto;transform:translate(-50%,-50%);outline:none;border-radius:50%;\r\n  animation:orbIn .8s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i,0)*60ms + 120ms)}\n@keyframes orbIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.55)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}}\n.fh-v20 .orb-dial{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;\r\n  background:\r\n    radial-gradient(circle at 50% 42%,color-mix(in srgb,var(--c) 26%,#08131f 74%) 0%,rgba(5,13,22,.92) 68%,rgba(3,9,16,.96) 100%);\r\n  border:1px solid color-mix(in srgb,var(--c) 74%,#e2f4ff 26%);\r\n  box-shadow:0 0 calc(20px*var(--s)) color-mix(in srgb,var(--c) 28%,transparent),\r\n             inset 0 0 calc(14px*var(--s)) color-mix(in srgb,var(--c) 20%,transparent),\r\n             0 0 0 calc(5px*var(--s)) rgba(4,10,18,.72);\r\n  transition:transform .42s cubic-bezier(.16,1,.3,1),border-color .28s,box-shadow .3s,background .3s}\n.fh-v20 .orb-dial::before{content:\"\";position:absolute;inset:calc(6px*var(--s));border-radius:50%;pointer-events:none;\r\n  border:1px solid color-mix(in srgb,var(--c) 34%,transparent);\r\n  background:radial-gradient(circle at 50% 50%,transparent 52%,color-mix(in srgb,var(--c) 14%,transparent) 100%)}\n.fh-v20 .orb-ticks{position:absolute;inset:calc(-7px*var(--s));border-radius:50%;pointer-events:none;opacity:.62;\r\n  background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--c) 76%,#eef9ff 24%) 0deg 1.25deg,transparent 1.25deg 18deg);\r\n  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - calc(4.4px*var(--s))),#000 calc(100% - calc(4.2px*var(--s))));\r\n  mask:radial-gradient(farthest-side,transparent calc(100% - calc(4.4px*var(--s))),#000 calc(100% - calc(4.2px*var(--s))));\r\n  animation:orbSpin 72s linear infinite;transition:opacity .3s}\n.fh-v20 .orb:nth-child(even) .orb-ticks{animation-direction:reverse;animation-duration:86s}\n@keyframes orbSpin{to{transform:rotate(360deg)}}\n.fh-v20 .orb-code{position:relative;z-index:1;font-size:calc(19px*var(--s));font-weight:600;letter-spacing:.03em;line-height:1;\r\n  color:color-mix(in srgb,var(--c) 66%,#ffffff 34%);\r\n  text-shadow:0 0 calc(14px*var(--s)) color-mix(in srgb,var(--c) 48%,transparent);\r\n  transition:color .25s,text-shadow .25s}\n.fh-v20 .orb-label{position:absolute;left:50%;width:calc(176px*var(--s));transform:translateX(-50%);\r\n  display:flex;flex-direction:column;align-items:center;gap:calc(3px*var(--s));text-align:center;pointer-events:none;transition:opacity .3s}\n.fh-v20 .orb:not(.above) .orb-label{top:calc(100% + calc(10px*var(--s)))}\n.fh-v20 .orb.above .orb-label{bottom:calc(100% + calc(10px*var(--s)))}\n.fh-v20 .orb.side-r .orb-label{left:calc(100% + calc(9px*var(--s)));top:50%;width:calc(124px*var(--s));transform:translateY(-50%);align-items:flex-start;text-align:left}\n.fh-v20 .orb.side-l .orb-label{right:calc(100% + calc(9px*var(--s)));left:auto;top:50%;width:calc(124px*var(--s));transform:translateY(-50%);align-items:flex-end;text-align:right}\n.fh-v20 .orb.side-r.lab-up .orb-label{top:24%}\n.fh-v20 .orb.side-r.lab-down .orb-label{top:80%}\n.fh-v20 .orb.side-l.lab-up .orb-label{top:24%}\n.fh-v20 .orb.side-l.lab-down .orb-label{top:80%}\n.fh-v20 .orb.side-r .orb-label::before,.fh-v20 .orb.side-l .orb-label::before{content:\"\";display:block;width:calc(18px*var(--s));height:1px;margin:calc(3px*var(--s)) 0;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 80%,transparent),transparent)}\n.fh-v20 .orb.side-l .orb-label::before{margin-left:auto;background:linear-gradient(270deg,color-mix(in srgb,var(--c) 80%,transparent),transparent)}\n.fh-v20 .orb.side-r .orb-name,.fh-v20 .orb.side-l .orb-name{white-space:nowrap}\n.fh-v20 .orb-name{font-size:calc(12.4px*var(--s));font-weight:500;letter-spacing:.1em;line-height:1.15;color:#eaf5fd;\r\n  white-space:nowrap;text-shadow:0 0 calc(12px*var(--s)) rgba(150,205,245,.25);transition:color .25s,letter-spacing .3s}\n.fh-v20 .orb-meta{display:inline-flex;align-items:center;gap:calc(4px*var(--s));font-size:calc(6.4px*var(--s));line-height:1;\r\n  letter-spacing:.13em;color:rgba(145,183,212,.66);white-space:nowrap;transition:color .25s}\n.fh-v20 .orb-meta i{width:calc(3.4px*var(--s));height:calc(3.4px*var(--s));border-radius:50%;background:var(--c);\r\n  box-shadow:0 0 calc(6px*var(--s)) var(--c);animation:blink 2.5s ease-in-out infinite}\n.fh-v20 .orb-meta em{font-style:normal;opacity:.8}\n.fh-v20 .orb.stub .orb-meta i{background:#7e94a6;box-shadow:none;animation:none}\n.fh-v20 .orb:hover .orb-dial,.fh-v20 .orb:focus-visible .orb-dial{transform:scale(1.1);border-color:#ffffff;\r\n  background:radial-gradient(circle at 50% 42%,color-mix(in srgb,var(--c) 40%,#0a1a2b 60%) 0%,rgba(6,16,28,.94) 70%);\r\n  box-shadow:0 0 calc(28px*var(--s)) color-mix(in srgb,var(--c) 46%,transparent),\r\n             inset 0 0 calc(16px*var(--s)) color-mix(in srgb,var(--c) 28%,transparent),\r\n             0 0 0 calc(5px*var(--s)) rgba(4,10,18,.58)}\n.fh-v20 .orb:hover .orb-ticks,.fh-v20 .orb:focus-visible .orb-ticks{opacity:1;animation-duration:16s}\n.fh-v20 .orb:hover .orb-code,.fh-v20 .orb:focus-visible .orb-code{color:#ffffff;text-shadow:0 0 calc(18px*var(--s)) var(--c)}\n.fh-v20 .orb:hover .orb-name,.fh-v20 .orb:focus-visible .orb-name{color:#ffffff;letter-spacing:.13em}\n.fh-v20 .orb:hover .orb-meta,.fh-v20 .orb:focus-visible .orb-meta{color:color-mix(in srgb,var(--c) 55%,#ffffff 45%)}\n.fh-v20 .orb:focus-visible .orb-label{outline:1px dashed color-mix(in srgb,var(--c) 60%,transparent);outline-offset:calc(4px*var(--s));border-radius:3px}\n@keyframes blink{0%,100%{opacity:1}50%{opacity:.35}}\n.fh-v20 header{position:absolute;z-index:6;left:calc(22px*var(--s));right:calc(22px*var(--s));top:calc(16px*var(--s));\r\n  display:flex;align-items:flex-start;justify-content:space-between;pointer-events:none}\n.fh-v20 .brand{display:flex;align-items:center;gap:calc(9px*var(--s))}\n.fh-v20 .brand .mark{width:calc(22px*var(--s));height:calc(22px*var(--s));flex:none;opacity:.9}\n.fh-v20 .brand h1{font-size:calc(16px*var(--s));font-weight:600;letter-spacing:.19em;color:#eef5fa;\r\n  text-shadow:0 0 calc(18px*var(--s)) rgba(165,212,244,.22);line-height:1.1}\n.fh-v20 .brand p{margin-top:calc(4px*var(--s));font-size:calc(8px*var(--s));letter-spacing:.24em;color:#7f9bae}\n.fh-v20 .top-mid{position:absolute;left:50%;top:calc(2px*var(--s));transform:translateX(-50%);\r\n  display:flex;flex-direction:column;align-items:center;gap:calc(6px*var(--s));text-align:center}\n.fh-v20 .top-mid .row{display:flex;align-items:center;gap:calc(10px*var(--s));font-size:calc(8.5px*var(--s));\r\n  letter-spacing:.28em;color:#8ca9bd;white-space:nowrap}\n.fh-v20 .top-mid .ln{width:calc(64px*var(--s));height:1px;background:linear-gradient(90deg,transparent,rgba(155,190,216,.45))}\n.fh-v20 .top-mid .ln.r{transform:scaleX(-1)}\n.fh-v20 .top-mid .sim{font-size:calc(12px*var(--s));letter-spacing:.14em;color:#dcebf6}\n.fh-v20 .top-mid .sub{font-size:calc(8px*var(--s));letter-spacing:.2em;color:rgba(140,170,192,.62)}\n.fh-v20 .life-chips{margin-top:calc(3px*var(--s));display:flex;flex-wrap:wrap;justify-content:center;gap:calc(5px*var(--s));\r\n  max-width:min(680px,52vw);font-size:calc(8.4px*var(--s));letter-spacing:.08em;color:#9fc0d6}\n.fh-v20 .life-chips span{padding:calc(2px*var(--s)) calc(7px*var(--s));border:1px solid rgba(142,184,212,.20);\r\n  background:rgba(8,18,26,.55);white-space:nowrap}\n.fh-v20 .hud{text-align:right;pointer-events:auto}\n.fh-v20 .hud .row1{display:flex;align-items:center;justify-content:flex-end;gap:calc(8px*var(--s))}\n.fh-v20 .badge{font-size:calc(9px*var(--s));letter-spacing:.16em;padding:calc(3px*var(--s)) calc(7px*var(--s));\r\n  border:1px solid rgba(142,184,212,.32);color:var(--accent)}\n.fh-v20 .badge.stub{border-color:rgba(142,184,212,.28);color:#8fa9bb}\n.fh-v20 .dot{width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;background:var(--accent);\r\n  box-shadow:0 0 calc(9px*var(--s)) var(--accent);display:inline-block;animation:blink 2.1s ease-in-out infinite}\n.fh-v20 .hud .fps{margin-top:calc(6px*var(--s));font-size:calc(8px*var(--s));letter-spacing:.14em;color:rgba(140,170,192,.5)}\n.fh-v20 .cam-hint{margin-top:calc(5px*var(--s));font-size:calc(7px*var(--s));letter-spacing:.10em;color:rgba(140,170,192,.48);white-space:nowrap}\n.fh-v20 .hud .btns{margin-top:calc(7px*var(--s));display:flex;gap:calc(6px*var(--s));justify-content:flex-end;flex-wrap:wrap}\n.fh-v20 .fsbtn{font-size:calc(9px*var(--s));letter-spacing:.10em;\r\n  border:1px solid rgba(142,184,212,.30);color:#a7c2d5;padding:calc(3.5px*var(--s)) calc(8px*var(--s));\r\n  background:rgba(8,18,30,.45);cursor:pointer;white-space:nowrap;transition:border-color .2s,color .2s,background .2s}\n.fh-v20 .fsbtn:hover{border-color:rgba(120,205,255,.62);color:#f0f9ff;background:rgba(14,38,62,.65)}\n.fh-v20 .fsbtn.hot{border-color:color-mix(in srgb,var(--accent) 60%,transparent);color:#eef8ff}\n.fh-v20 footer{position:absolute;z-index:6;left:calc(22px*var(--s));right:calc(22px*var(--s));bottom:calc(14px*var(--s));\r\n  display:flex;align-items:flex-end;justify-content:space-between;gap:calc(14px*var(--s));pointer-events:none}\n.fh-v20 .logs{flex:1;min-width:0}\n.fh-v20 .logs .t{font-size:calc(8px*var(--s));letter-spacing:.22em;color:rgba(140,170,192,.55);margin-bottom:calc(4px*var(--s))}\n.fh-v20 .logline{font-size:calc(9px*var(--s));letter-spacing:.03em;color:#93aec1;white-space:nowrap;overflow:hidden;\r\n  text-overflow:ellipsis;line-height:1.6}\n.fh-v20 .logline b{color:var(--accent);font-weight:500;margin-right:calc(6px*var(--s))}\n.fh-v20 .ctr{display:flex;gap:calc(12px*var(--s));flex:none}\n.fh-v20 .ctr div{text-align:right}\n.fh-v20 .ctr .k{font-size:calc(7.5px*var(--s));letter-spacing:.14em;color:rgba(140,170,192,.55)}\n.fh-v20 .ctr .v{font-size:calc(11px*var(--s));color:#cfe1ee;letter-spacing:.06em;transition:color .18s,text-shadow .18s}\n.fh-v20 .ctr.hit .v{color:#f4fbff;text-shadow:0 0 10px rgba(121,215,255,.85)}\n.fh-v20 .frame{position:absolute;z-index:7;width:calc(22px*var(--s));height:calc(22px*var(--s));opacity:.5;pointer-events:none}\n.fh-v20 .frame::after{content:\"\";position:absolute;width:4px;height:4px;background:var(--accent);opacity:.75}\n.fh-v20 .frame.tl{left:calc(12px*var(--s));top:calc(12px*var(--s));border-left:1px solid rgba(165,200,224,.5);border-top:1px solid rgba(165,200,224,.5)}\n.fh-v20 .frame.tr{right:calc(12px*var(--s));top:calc(12px*var(--s));border-right:1px solid rgba(165,200,224,.5);border-top:1px solid rgba(165,200,224,.5)}\n.fh-v20 .frame.bl{left:calc(12px*var(--s));bottom:calc(12px*var(--s));border-left:1px solid rgba(165,200,224,.4);border-bottom:1px solid rgba(165,200,224,.4)}\n.fh-v20 .frame.br{right:calc(12px*var(--s));bottom:calc(12px*var(--s));border-right:1px solid rgba(165,200,224,.4);border-bottom:1px solid rgba(165,200,224,.4)}\n.fh-v20 .frame.tl::after{left:-2px;top:-2px}\n.fh-v20 .frame.tr::after{right:-2px;top:-2px}\n.fh-v20 .frame.bl::after{left:-2px;bottom:-2px}\n.fh-v20 .frame.br::after{right:-2px;bottom:-2px}\n.fh-v20 .scan{position:absolute;left:0;right:0;height:calc(90px*var(--s));z-index:5;pointer-events:none;\r\n  background:linear-gradient(180deg,transparent,rgba(170,215,250,.035),transparent);\r\n  animation:sweep 10s linear infinite}\n@keyframes sweep{0%{transform:translateY(-10%)}100%{transform:translateY(1000%)}}\n.fh-v20 #theoryLayer{position:fixed;inset:0;z-index:24;display:none;overflow:auto;padding:calc(13px*var(--s)) calc(20px*var(--s)) calc(14px*var(--s));\r\n  background:rgba(3,7,11,.96);backdrop-filter:blur(8px)}\n.fh-v20 #theoryLayer.on{display:block}\n.fh-v20 .th-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;border-bottom:1px solid rgba(142,184,212,.22);padding-bottom:6px}\n.fh-v20 .th-title{font-size:calc(15px*var(--s));letter-spacing:.18em;color:#eff7fc}\n.fh-v20 .th-sub{margin-top:3px;font-size:calc(8.8px*var(--s));letter-spacing:.06em;color:#8fa9bb;line-height:1.45}\n.fh-v20 .theory-grid{display:grid;grid-template-columns:repeat(7,minmax(145px,1fr));gap:calc(8px*var(--s));margin-top:calc(9px*var(--s))}\n@media (max-width:1120px){.fh-v20 .theory-grid{grid-template-columns:repeat(4,minmax(160px,1fr))}\n}\n@media (max-width:820px){.fh-v20 .theory-grid{grid-template-columns:repeat(2,minmax(150px,1fr))}\n}\n.fh-v20 .tcol{border-top:2px solid var(--c);padding-top:calc(5px*var(--s))}\n.fh-v20 .tcol-hd{display:flex;align-items:baseline;gap:8px;margin-bottom:calc(5px*var(--s))}\n.fh-v20 .tcol-hd b{font-size:calc(11px*var(--s));color:var(--c);letter-spacing:.08em;font-weight:600}\n.fh-v20 .tcol-hd span{font-size:calc(9.5px*var(--s));color:#c9dbe8}\n.fh-v20 .titem{border:1px solid rgba(142,184,212,.16);background:linear-gradient(180deg,rgba(15,28,39,.86),rgba(8,17,24,.72));\r\n  padding:calc(4.5px*var(--s)) calc(7px*var(--s));margin-bottom:calc(4px*var(--s));cursor:pointer;transition:border-color .2s,background .2s}\n.fh-v20 .titem:hover{border-color:color-mix(in srgb,var(--c) 55%,transparent);background:linear-gradient(180deg,rgba(18,36,50,.92),rgba(8,17,24,.8))}\n.fh-v20 .titem .sid{font-size:calc(8.2px*var(--s));color:var(--c);letter-spacing:.14em}\n.fh-v20 .titem b{display:block;font-size:calc(10.2px*var(--s));color:#e8f2f9;font-weight:500;margin:1px 0 2px;letter-spacing:.02em}\n.fh-v20 .titem p{font-size:calc(8.5px*var(--s));line-height:1.38;color:#8da8ba}\n.fh-v20 .titem .lv{margin-top:2px;font-size:calc(8.1px*var(--s));color:var(--c);letter-spacing:.01em;opacity:.92}\n.fh-v20 .titem .lv:empty{display:none}\n.fh-v20 .dt-layer{position:fixed;inset:0;z-index:28;display:flex;flex-direction:column;color:#dbeeff;\r\n  opacity:0;visibility:hidden;pointer-events:none;\r\n  transition:opacity .48s ease, visibility 0s linear .48s;\r\n  background:\r\n    radial-gradient(ellipse 72% 56% at 56% 42%, rgba(20,64,122,.25) 0%, rgba(8,24,48,.08) 58%, transparent 100%),\r\n    linear-gradient(180deg, rgba(3,9,18,.985) 0%, rgba(4,13,26,.985) 52%, rgba(2,7,14,.992) 100%);\r\n  overflow:hidden}\n.fh-v20 .dt-layer.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .5s ease, visibility 0s}\n.fh-v20 .dt-layer::before{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:.8;\r\n  background-image:linear-gradient(rgba(96,170,235,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(96,170,235,.045) 1px,transparent 1px);\r\n  background-size:calc(44px*var(--s)) calc(44px*var(--s))}\n.fh-v20 .dt-layer::after{content:\"\";position:absolute;left:0;right:0;height:calc(120px*var(--s));pointer-events:none;opacity:.5;\r\n  background:linear-gradient(180deg,transparent,rgba(72,155,235,.07),transparent);animation:dtSweep 13s linear infinite}\n@keyframes dtSweep{0%{transform:translateY(-15%)}100%{transform:translateY(900%)}}\n.fh-v20 .dt-top{position:relative;z-index:3;flex:none;display:flex;align-items:center;gap:calc(18px*var(--s));\r\n  padding:calc(9px*var(--s)) calc(22px*var(--s)) calc(9px*var(--s));\r\n  border-bottom:1px solid rgba(88,201,255,.30);\r\n  background:linear-gradient(180deg,rgba(5,21,42,.94),rgba(4,14,28,.56));\r\n  box-shadow:0 1px 0 rgba(120,210,255,.08),0 12px 28px rgba(0,0,0,.22)}\n.fh-v20 .dt-brand{display:flex;align-items:center;gap:calc(9px*var(--s));flex:none;min-width:0}\n.fh-v20 .dt-brand .mark{width:calc(24px*var(--s));height:calc(24px*var(--s));color:#7dd6ff;flex:none;filter:drop-shadow(0 0 6px rgba(88,201,255,.5))}\n.fh-v20 .dt-brand h1{font-size:calc(16px*var(--s));font-weight:600;letter-spacing:.13em;color:#f1f9ff;line-height:1.15;white-space:nowrap;\r\n  text-shadow:0 0 calc(16px*var(--s)) rgba(90,190,255,.30)}\n.fh-v20 .dt-brand h1 em{font-style:normal;font-size:calc(10px*var(--s));font-weight:500;letter-spacing:.08em;color:#ffb454;margin-left:calc(4px*var(--s))}\n.fh-v20 .dt-brand p{margin-top:calc(3px*var(--s));font-size:calc(6.4px*var(--s));letter-spacing:.16em;color:rgba(125,180,220,.62);white-space:nowrap}\n.fh-v20 .dt-subject{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:calc(10px*var(--s));flex-wrap:wrap}\n.fh-v20 .dt-subject span{font-size:calc(6.6px*var(--s));letter-spacing:.14em;color:rgba(128,185,226,.66);white-space:nowrap}\n.fh-v20 .dt-subject b{font-size:calc(12.5px*var(--s));font-weight:500;letter-spacing:.09em;color:#eaf6ff;white-space:nowrap}\n.fh-v20 .dt-actions{display:flex;align-items:center;gap:calc(6px*var(--s));flex:none}\n.fh-v20 .dt-state{display:inline-flex;align-items:center;gap:calc(5px*var(--s));font-size:calc(8px*var(--s));letter-spacing:.12em;\r\n  color:#8fe2ff;border:1px solid rgba(88,201,255,.55);background:rgba(8,40,64,.55);padding:calc(3.5px*var(--s)) calc(8px*var(--s));white-space:nowrap}\n.fh-v20 .dt-state i{width:calc(4.6px*var(--s));height:calc(4.6px*var(--s));border-radius:50%;background:currentColor;box-shadow:0 0 calc(8px*var(--s)) currentColor;animation:blink 2.2s infinite}\n.fh-v20.asleep .dt-state{color:#ffcf7a;border-color:rgba(255,190,100,.55);background:rgba(60,38,10,.5)}\n.fh-v20 .dt-wrap{position:relative;z-index:2;flex:1;min-height:0;display:grid;\r\n  grid-template-columns:minmax(340px,34vw) minmax(0,1fr);\r\n  gap:calc(13px*var(--s));padding:calc(9px*var(--s)) calc(22px*var(--s)) calc(10px*var(--s))}\n.fh-v20 .dt-holo{position:relative;min-height:0;overflow:hidden;\r\n  border:1px solid rgba(88,184,255,.36);\r\n  background:\r\n    radial-gradient(ellipse 62% 46% at 50% 47%, rgba(29,94,170,.26) 0%, rgba(8,28,54,.10) 65%, transparent 100%),\r\n    linear-gradient(180deg,rgba(7,25,54,.62) 0%,rgba(4,13,28,.42) 100%);\r\n  box-shadow:inset 0 0 calc(70px*var(--s)) rgba(40,120,220,.13),0 0 calc(24px*var(--s)) rgba(0,0,0,.25)}\n.fh-v20 .dt-holo::before,.fh-v20 .dt-holo::after{content:\"\";position:absolute;width:calc(14px*var(--s));height:calc(14px*var(--s));pointer-events:none;z-index:4}\n.fh-v20 .dt-holo::before{left:calc(-1px);top:calc(-1px);border-left:2px solid #7dd6ff;border-top:2px solid #7dd6ff}\n.fh-v20 .dt-holo::after{right:calc(-1px);bottom:calc(-1px);border-right:2px solid #7dd6ff;border-bottom:2px solid #7dd6ff}\n.fh-v20 .holo-grid{position:absolute;inset:0;pointer-events:none;opacity:.75;\r\n  background-image:linear-gradient(rgba(96,180,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(96,180,255,.05) 1px,transparent 1px);\r\n  background-size:calc(34px*var(--s)) calc(34px*var(--s))}\n.fh-v20 .holo-top{position:absolute;left:calc(16px*var(--s));right:calc(16px*var(--s));top:calc(13px*var(--s));z-index:3;\r\n  display:flex;align-items:center;justify-content:space-between;gap:10px}\n.fh-v20 .holo-title{display:flex;align-items:baseline;gap:calc(8px*var(--s));min-width:0}\n.fh-v20 .holo-title b{font-size:calc(12.5px*var(--s));font-weight:600;letter-spacing:.1em;color:#eff9ff;white-space:nowrap}\n.fh-v20 .holo-title span{font-size:calc(7px*var(--s));letter-spacing:.18em;color:rgba(125,195,245,.68);white-space:nowrap}\n.fh-v20 .holo-scan-st{display:inline-flex;align-items:center;gap:calc(5px*var(--s));font-size:calc(6.8px*var(--s));letter-spacing:.14em;\r\n  color:#8fe2ff;white-space:nowrap}\n.fh-v20 .holo-scan-st i{width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;background:#7fe0ff;box-shadow:0 0 calc(8px*var(--s)) #58c9ff;animation:blink 1.8s infinite}\n.fh-v20 .holo-ruler{position:absolute;left:calc(14px*var(--s));top:20%;bottom:22%;width:calc(44px*var(--s));z-index:2;\r\n  display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;\r\n  font-size:calc(5.8px*var(--s));letter-spacing:.1em;color:rgba(112,192,245,.55);pointer-events:none}\n.fh-v20 .holo-ruler::before{content:\"\";position:absolute;left:calc(22px*var(--s));top:calc(10px*var(--s));bottom:calc(10px*var(--s));width:1px;\r\n  background:linear-gradient(180deg,transparent,rgba(88,190,255,.55) 12%,rgba(88,190,255,.55) 88%,transparent)}\n.fh-v20 .holo-ruler i{display:block;width:calc(7px*var(--s));height:1px;background:rgba(110,195,255,.55);margin-left:calc(17px*var(--s));flex:none}\n.fh-v20 .holo-ruler::after{content:\"\";position:absolute;left:calc(18px*var(--s));top:0;bottom:0;width:calc(5px*var(--s));\r\n  background:repeating-linear-gradient(180deg,rgba(110,195,255,.45) 0 1px,transparent 1px calc(7px*var(--s)));opacity:.55}\n.fh-v20 .holo-pedestal{position:absolute;left:45.5%;top:calc(100% - 96px*var(--s));width:73%;transform:translate(-50%,-100%);z-index:1;pointer-events:none;\r\n  opacity:.95;filter:drop-shadow(0 0 calc(9px*var(--s)) rgba(80,185,255,.35))}\n.fh-v20 .holo-leaders{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:visible}\n.fh-v20 .holo-leaders .ld{fill:none;stroke:rgba(105,210,255,.65);stroke-width:1;stroke-dasharray:2.4 2.4;animation:ldFlow 9s linear infinite}\n.fh-v20 .holo-leaders .ld-dot{fill:#c9f2ff;filter:drop-shadow(0 0 3px #58c9ff)}\n@keyframes ldFlow{to{stroke-dashoffset:-48}}\n.fh-v20 .holo-calls{position:absolute;inset:0;z-index:2;pointer-events:none}\n.fh-v20 .holo-call{position:absolute;display:flex;flex-direction:column;gap:calc(1px*var(--s));min-width:0;\r\n  animation:holoIn .7s cubic-bezier(.16,1,.3,1) both;animation-delay:.28s}\n.fh-v20 .holo-call.tr{right:5%;top:20.5%;width:37%}\n.fh-v20 .holo-call.lm{left:5%;top:37.5%;width:26%}\n.fh-v20 .holo-call.rl{right:3.5%;top:56%;width:30%}\n.fh-v20 .hc-zh{font-size:calc(11px*var(--s));font-weight:600;letter-spacing:.08em;color:#e8f6ff;white-space:nowrap;line-height:1.25}\n.fh-v20 .hc-en{font-size:calc(6.2px*var(--s));letter-spacing:.11em;color:rgba(116,190,238,.68);white-space:nowrap;line-height:1.35}\n.fh-v20 .hc-val{font-family:Bahnschrift,Consolas,monospace;font-size:calc(13.5px*var(--s));font-weight:600;line-height:1.2;letter-spacing:.01em;\r\n  color:#ffb454;text-shadow:0 0 calc(12px*var(--s)) rgba(255,170,70,.28);white-space:nowrap}\n.fh-v20 .hc-note{font-size:calc(8px*var(--s));color:#8fb6d4;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .hc-val.cool{color:#68d5ff;text-shadow:0 0 calc(12px*var(--s)) rgba(80,190,255,.32)}\n.fh-v20 .hc-val.pink{color:#ff8fc2;text-shadow:0 0 calc(12px*var(--s)) rgba(255,120,180,.30)}\n.fh-v20 .hc-val.gold{color:#f2c66d;text-shadow:0 0 calc(12px*var(--s)) rgba(240,190,90,.30)}\n@keyframes holoIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.fh-v20 .holo-scan-line{position:absolute;left:0;right:0;top:0;height:17%;z-index:2;pointer-events:none;mix-blend-mode:screen;\r\n  background:linear-gradient(180deg,transparent 0%,rgba(84,186,255,.08) 44%,rgba(174,232,255,.26) 50%,rgba(84,186,255,.08) 56%,transparent 100%);\r\n  animation:holoScan 7.5s linear infinite}\n@keyframes holoScan{0%{transform:translateY(-130%)}100%{transform:translateY(720%)}}\n.fh-v20 .holo-bottom{position:absolute;left:5%;right:5%;bottom:calc(28px*var(--s));z-index:3;\r\n  display:grid;grid-template-columns:1.2fr .8fr;gap:calc(12px*var(--s));\r\n  border-top:1px solid rgba(88,190,255,.22);padding-top:calc(7px*var(--s))}\n.fh-v20 .hb-item{min-width:0}\n.fh-v20 .hb-k{font-size:calc(6.5px*var(--s));letter-spacing:.12em;color:rgba(125,185,230,.72);white-space:nowrap}\n.fh-v20 .hb-v{font-size:calc(11.5px*var(--s));font-weight:600;letter-spacing:.05em;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .hb-v.warm{color:#ffb454;text-shadow:0 0 calc(10px*var(--s)) rgba(255,170,70,.25)}\n.fh-v20 .hb-v.cool{color:#6bd5ff;text-shadow:0 0 calc(10px*var(--s)) rgba(80,190,255,.3)}\n.fh-v20 .hb-sub{font-size:calc(6.6px*var(--s));letter-spacing:.06em;color:rgba(135,185,220,.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .holo-foot{position:absolute;left:5%;right:5%;bottom:calc(8px*var(--s));z-index:3;\r\n  font-size:calc(5.9px*var(--s));letter-spacing:.07em;color:rgba(112,172,218,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .dt-main{min-width:0;min-height:0;display:flex;flex-direction:column;gap:calc(7px*var(--s));overflow:hidden}\n.fh-v20 .dash-head{flex:none;display:flex;align-items:center;gap:calc(12px*var(--s));min-width:0;min-height:calc(31px*var(--s))}\n.fh-v20 .dh-title{display:flex;align-items:baseline;gap:calc(8px*var(--s));flex:none;min-width:0}\n.fh-v20 .dh-code{font-size:calc(12px*var(--s));font-weight:600;letter-spacing:.06em;color:var(--sc);border:1px solid color-mix(in srgb,var(--sc) 60%,transparent);\r\n  padding:calc(1px*var(--s)) calc(6px*var(--s));background:color-mix(in srgb,var(--sc) 10%,rgba(4,12,22,.5));line-height:1.3}\n.fh-v20 .dh-title h2{font-size:calc(16px*var(--s));font-weight:500;letter-spacing:.1em;color:#f1f9ff;white-space:nowrap}\n.fh-v20 .dh-tag{font-size:calc(6.6px*var(--s));letter-spacing:.15em;color:rgba(130,185,225,.6);white-space:nowrap;margin-left:calc(2px*var(--s))}\n.fh-v20 .sub-nav{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:calc(4px*var(--s));row-gap:calc(3px*var(--s));padding:calc(2px*var(--s)) 0;justify-content:flex-end}\n.fh-v20 .sub-nav::-webkit-scrollbar{display:none}\n.fh-v20 .sn-chip{flex:none;display:inline-flex;align-items:center;gap:calc(4px*var(--s));padding:calc(3.5px*var(--s)) calc(7px*var(--s));\r\n  border:1px solid rgba(96,170,225,.20);background:rgba(6,18,32,.62);color:#98b7ce;font-size:calc(8px*var(--s));letter-spacing:.03em;\r\n  cursor:pointer;transition:border-color .2s,color .2s,background .2s,box-shadow .2s;white-space:nowrap}\n.fh-v20 .sn-chip b{font-family:Bahnschrift,Consolas,monospace;font-size:calc(7.6px*var(--s));color:var(--sc);letter-spacing:.04em;font-weight:500}\n.fh-v20 .sn-chip:hover{border-color:color-mix(in srgb,var(--sc) 52%,transparent);color:#eaf6ff}\n.fh-v20 .sn-chip.on{border-color:var(--sc);color:#f2fbff;background:color-mix(in srgb,var(--sc) 16%,rgba(5,16,28,.82));\r\n  box-shadow:0 0 calc(12px*var(--s)) color-mix(in srgb,var(--sc) 20%,transparent)}\n.fh-v20 .dash-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(96,170,225,.35) transparent;padding-right:calc(2px*var(--s))}\n.fh-v20 .dash-body::-webkit-scrollbar{width:4px}\n.fh-v20 .dash-body::-webkit-scrollbar-thumb{background:rgba(96,170,225,.32)}\n.fh-v20 .dash-grid{display:grid;gap:calc(8px*var(--s));height:100%;min-height:calc(560px*var(--s))}\n.fh-v20 .slot{min-width:0;min-height:0;display:flex}\n.fh-v20 .mod{position:relative;flex:1;min-width:0;min-height:0;overflow:hidden;cursor:pointer;\r\n  border:1px solid rgba(96,175,235,.22);\r\n  background:linear-gradient(180deg,rgba(9,25,46,.80) 0%,rgba(4,13,26,.66) 100%);\r\n  transition:border-color .25s,box-shadow .25s,background .25s;\r\n  animation:modIn .62s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i,0)*42ms + 90ms)}\n.fh-v20 .mod::before,.fh-v20 .mod::after{content:\"\";position:absolute;width:calc(7px*var(--s));height:calc(7px*var(--s));pointer-events:none;z-index:3;opacity:.72}\n.fh-v20 .mod::before{left:-1px;top:-1px;border-left:1px solid rgba(115,210,255,.82);border-top:1px solid rgba(115,210,255,.82)}\n.fh-v20 .mod::after{right:-1px;bottom:-1px;border-right:1px solid rgba(115,210,255,.82);border-bottom:1px solid rgba(115,210,255,.82)}\n.fh-v20 .mod:hover{border-color:color-mix(in srgb,var(--mc) 58%,rgba(96,175,235,.35));\r\n  box-shadow:0 0 calc(22px*var(--s)) color-mix(in srgb,var(--mc) 13%,transparent),inset 0 0 calc(24px*var(--s)) color-mix(in srgb,var(--mc) 6%,transparent);\r\n  background:linear-gradient(180deg,rgba(12,32,58,.88) 0%,rgba(5,16,30,.72) 100%)}\n@keyframes modIn{from{opacity:0;transform:translateY(12px) scale(.987);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}\n.fh-v20 .mod-code{position:absolute;top:calc(6px*var(--s));right:calc(8px*var(--s));z-index:4;font-size:calc(7px*var(--s));letter-spacing:.08em;\r\n  color:color-mix(in srgb,var(--mc) 78%,#ffffff 22%);border:1px solid color-mix(in srgb,var(--mc) 34%,transparent);\r\n  padding:calc(1px*var(--s)) calc(4px*var(--s));background:rgba(3,10,18,.55);pointer-events:none;line-height:1.3}\n.fh-v20 .mod-go{position:absolute;right:calc(9px*var(--s));bottom:calc(6px*var(--s));z-index:4;font-size:calc(6.4px*var(--s));letter-spacing:.12em;\r\n  color:color-mix(in srgb,var(--mc) 66%,#d9efff 34%);opacity:0;transition:opacity .25s;pointer-events:none}\n.fh-v20 .mod:hover .mod-go{opacity:.85}\n.fh-v20 .mod-b{position:relative;z-index:1;width:100%;height:100%;min-height:0;padding:calc(11px*var(--s)) calc(12px*var(--s));\r\n  display:flex;flex-direction:column}\n.fh-v20 .mh{display:flex;align-items:baseline;gap:calc(7px*var(--s));margin-bottom:calc(7px*var(--s));padding-right:calc(26px*var(--s));min-width:0}\n.fh-v20 .mh-zh{font-size:calc(11.5px*var(--s));font-weight:500;letter-spacing:.09em;color:#e9f5ff;white-space:nowrap}\n.fh-v20 .mh-en{font-size:calc(6.5px*var(--s));letter-spacing:.15em;color:rgba(130,185,225,.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .pill{margin-left:auto;flex:none;font-family:Bahnschrift,Consolas,monospace;font-size:calc(7px*var(--s));letter-spacing:.1em;\r\n  padding:calc(1.5px*var(--s)) calc(5px*var(--s));border:1px solid rgba(255,180,84,.52);color:#ffb454;background:rgba(255,180,84,.08);white-space:nowrap}\n.fh-v20 .pill.ok{border-color:rgba(88,220,180,.5);color:#75e6c2;background:rgba(88,220,180,.08)}\n.fh-v20 .pill.cool{border-color:rgba(88,201,255,.5);color:#7cd9ff;background:rgba(88,201,255,.08)}\n.fh-v20 .pill.pink{border-color:rgba(255,130,190,.5);color:#ff9bcb;background:rgba(255,130,190,.08)}\n.fh-v20 .pill.dim{border-color:rgba(130,170,205,.28);color:#8eabc2;background:rgba(100,140,180,.06)}\n.fh-v20 .pill.hot{border-color:rgba(255,120,100,.55);color:#ff8f74;background:rgba(255,120,100,.08)}\n.fh-v20 .bigv{font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-weight:600;line-height:.94;letter-spacing:-.01em;\r\n  color:var(--mc);text-shadow:0 0 calc(22px*var(--s)) color-mix(in srgb,var(--mc) 34%,transparent);white-space:nowrap}\n.fh-v20 .bigv.gold{color:#ffb454;text-shadow:0 0 calc(22px*var(--s)) rgba(255,170,70,.30)}\n.fh-v20 .bigv.cool{color:#6bd5ff;text-shadow:0 0 calc(22px*var(--s)) rgba(80,190,255,.32)}\n.fh-v20 .bigv small{font-size:.36em;font-family:Bahnschrift,Consolas,monospace;color:#9fc3dd;margin-left:.14em;font-weight:400;letter-spacing:0;text-shadow:none}\n.fh-v20 .bigv .u{font-size:.36em;color:#9fc3dd;margin-left:.14em;font-weight:400;letter-spacing:0;text-shadow:none}\n.fh-v20 .subcap{font-size:calc(8.6px*var(--s));line-height:1.5;color:#91b4cf;letter-spacing:.02em}\n.fh-v20 .cap-mono{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.6px*var(--s));letter-spacing:.1em;color:rgba(130,175,210,.64)}\n.fh-v20 .sep{height:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 38%,transparent),rgba(96,170,225,.10) 70%,transparent);margin:calc(6px*var(--s)) 0}\n.fh-v20 .segbar{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(2px*var(--s));height:calc(11px*var(--s));margin-top:calc(7px*var(--s))}\n.fh-v20 .segbar i{display:block;height:100%;background:rgba(110,165,205,.13);transition:background .35s,box-shadow .35s}\n.fh-v20 .segbar i.on{background:linear-gradient(180deg,color-mix(in srgb,var(--mc) 70%,#fff 30%),var(--mc));\r\n  box-shadow:0 0 calc(6px*var(--s)) color-mix(in srgb,var(--mc) 46%,transparent)}\n.fh-v20 .segbar.gold i.on{background:linear-gradient(180deg,#ffd36d,#ff9e3d);box-shadow:0 0 calc(7px*var(--s)) rgba(255,170,70,.45)}\n.fh-v20 .segbar.red i.on{background:linear-gradient(180deg,#ff9b72,#f25d4d);box-shadow:0 0 calc(7px*var(--s)) rgba(255,110,90,.42)}\n.fh-v20 .seg-labels{display:flex;justify-content:space-between;gap:2px;margin-top:calc(3px*var(--s));\r\n  font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.2px*var(--s));color:rgba(135,175,205,.65);letter-spacing:.02em;white-space:nowrap}\n.fh-v20 .seg-labels span{flex:1;text-align:left}\n.fh-v20 .seg-labels span:last-child{text-align:right;flex:none}\n.fh-v20 .seg-labels span:nth-child(2){text-align:center;flex:none}\n.fh-v20 .lbar{height:calc(4px*var(--s));background:rgba(110,165,205,.14);position:relative;overflow:hidden;border-radius:1px;flex:1;min-width:0}\n.fh-v20 .lbar i{position:absolute;left:0;top:0;bottom:0;background:var(--mc);box-shadow:0 0 calc(7px*var(--s)) color-mix(in srgb,var(--mc) 55%,transparent);\r\n  transition:width .45s cubic-bezier(.2,.8,.2,1);border-radius:1px}\n.fh-v20 .lbar i.warm{background:linear-gradient(90deg,#ff9e3d,#ffd36d)}\n.fh-v20 .lbar i.cool{background:linear-gradient(90deg,#3f9eff,#7fe0ff)}\n.fh-v20 .lbar i.pink{background:linear-gradient(90deg,#e56f9a,#ffb2d0)}\n.fh-v20 .lbar i.gold{background:linear-gradient(90deg,#d6a644,#ffe0a0)}\n.fh-v20 .lbar i.green{background:linear-gradient(90deg,#37b99c,#8af0d5)}\n.fh-v20 .lbar.tall{height:calc(6px*var(--s))}\n.fh-v20 .lbar .mid{position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:rgba(220,238,252,.35);z-index:2}\n.fh-v20 .trace{position:relative;flex:1;min-height:calc(42px*var(--s));width:100%}\n.fh-v20 .trace svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}\n.fh-v20 .trace .tl{fill:none;stroke:var(--mc);stroke-width:1.7px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;\r\n  filter:drop-shadow(0 0 calc(4px*var(--s)) color-mix(in srgb,var(--mc) 65%,transparent))}\n.fh-v20 .trace .tl2{fill:none;stroke:rgba(210,232,250,.62);stroke-width:1px;vector-effect:non-scaling-stroke;stroke-dasharray:3 3;stroke-linejoin:round}\n.fh-v20 .trace .ta{fill:color-mix(in srgb,var(--mc) 16%,transparent);stroke:none}\n.fh-v20 .trace .grid line{stroke:rgba(120,175,220,.11);stroke-width:1px;vector-effect:non-scaling-stroke}\n.fh-v20 .trace-dot{position:absolute;width:calc(6px*var(--s));height:calc(6px*var(--s));border-radius:50%;background:#f5fcff;\r\n  box-shadow:0 0 calc(9px*var(--s)) var(--mc);transform:translate(-50%,-50%);pointer-events:none}\n.fh-v20 .trace-now{position:absolute;top:0;bottom:0;width:1px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--mc) 80%,#fff 20%) 18%,color-mix(in srgb,var(--mc) 80%,#fff 20%) 82%,transparent);opacity:.66;pointer-events:none}\n.fh-v20 .trace-now::after{content:\"\";position:absolute;left:50%;top:22%;width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;\r\n  background:#fff;box-shadow:0 0 calc(8px*var(--s)) var(--mc);transform:translate(-50%,-50%)}\n.fh-v20 .trace-axis{display:flex;justify-content:space-between;font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.3px*var(--s));\r\n  color:rgba(135,175,205,.6);margin-top:calc(2px*var(--s));letter-spacing:.04em}\n.fh-v20 .trace-legend{display:flex;gap:calc(10px*var(--s));font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.4px*var(--s));color:rgba(150,190,220,.75);margin-bottom:calc(3px*var(--s))}\n.fh-v20 .trace-legend span{display:inline-flex;align-items:center;gap:calc(4px*var(--s))}\n.fh-v20 .trace-legend i{width:calc(10px*var(--s));height:1px;background:var(--mc);display:inline-block}\n.fh-v20 .trace-legend span:nth-child(2) i{background:rgba(210,232,250,.65)}\n.fh-v20 .trace-empty{position:absolute;inset:0;display:grid;place-items:center;font-family:Bahnschrift,Consolas,monospace;font-size:calc(7px*var(--s));\r\n  color:rgba(135,175,205,.45);letter-spacing:.08em}\n.fh-v20 .ring-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none}\n.fh-v20 .ring{width:calc(64px*var(--s));height:calc(64px*var(--s));display:block;flex:none}\n.fh-v20 .ring circle{fill:none;stroke-width:4.4;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%}\n.fh-v20 .ring .ring-bg{stroke:rgba(105,165,210,.16)}\n.fh-v20 .ring .ring-fg{stroke:var(--mc);stroke-dasharray:169.65;stroke-dashoffset:169.65;\r\n  filter:drop-shadow(0 0 calc(3px*var(--s)) var(--mc));transition:stroke-dashoffset .55s cubic-bezier(.2,.8,.2,1)}\n.fh-v20 .ring-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:none}\n.fh-v20 .ring-c b{font-family:Bahnschrift,Consolas,monospace;font-size:calc(13px*var(--s));font-weight:600;color:#f1f9ff;line-height:1}\n.fh-v20 .ring-c span{font-size:calc(6px*var(--s));letter-spacing:.08em;color:rgba(135,185,225,.72);white-space:nowrap}\n.fh-v20 .kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(5px*var(--s))}\n.fh-v20 .kv .cell{border:1px solid rgba(96,170,230,.15);background:rgba(4,12,24,.48);padding:calc(5px*var(--s)) calc(7px*var(--s));min-width:0}\n.fh-v20 .kv .k{font-size:calc(6.7px*var(--s));letter-spacing:.08em;color:#84aac8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .kv .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(14px*var(--s));color:#eaf6ff;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .kv .v small{font-size:.58em;color:#90b4d0;margin-left:2px}\n.fh-v20 .rowline{display:flex;align-items:center;gap:calc(7px*var(--s));min-width:0}\n.fh-v20 .rowline .rl-k{font-size:calc(8px*var(--s));color:#a5c1d6;letter-spacing:.04em;width:calc(54px*var(--s));flex:none;white-space:nowrap}\n.fh-v20 .rowline .rl-v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(9.4px*var(--s));color:#eaf6ff;width:calc(46px*var(--s));text-align:right;flex:none;white-space:nowrap}\n.fh-v20 .rowline .rl-v small{font-size:.7em;color:#8fb4d0;margin-left:1px}\n.fh-v20 .s1-grid{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:minmax(0,1.06fr) minmax(0,1.1fr) minmax(0,.6fr);\r\n  grid-template-areas:\"energy energy debt debt\" \"wave wave wave wave\" \"m12 m14 m15 m11\"}\n.fh-v20 .s1-grid .s-energy{grid-area:energy}\n.fh-v20 .s1-grid .s-debt{grid-area:debt}\n.fh-v20 .s1-grid .s-wave{grid-area:wave}\n.fh-v20 .s1-grid .s-m12{grid-area:m12}\n.fh-v20 .s1-grid .s-m14{grid-area:m14}\n.fh-v20 .s1-grid .s-m15{grid-area:m15}\n.fh-v20 .s1-grid .s-m11{grid-area:m11}\n.fh-v20 .s2-grid{grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);grid-template-rows:minmax(0,1.08fr) minmax(0,.98fr) minmax(0,.78fr);\r\n  grid-template-areas:\"m22 m21\" \"m22 m25\" \"m23 m24\"}\n.fh-v20 .s2-grid .s-m22{grid-area:m22}\n.fh-v20 .s2-grid .s-m21{grid-area:m21}\n.fh-v20 .s2-grid .s-m25{grid-area:m25}\n.fh-v20 .s2-grid .s-m23{grid-area:m23}\n.fh-v20 .s2-grid .s-m24{grid-area:m24}\n.fh-v20 .s3-grid{grid-template-columns:minmax(0,1.06fr) minmax(0,.94fr);grid-template-rows:minmax(0,1.02fr) minmax(0,.9fr) minmax(0,.8fr);\r\n  grid-template-areas:\"m32 m31\" \"m32 m33\" \"m34 m34\"}\n.fh-v20 .s3-grid .s-m32{grid-area:m32}\n.fh-v20 .s3-grid .s-m31{grid-area:m31}\n.fh-v20 .s3-grid .s-m33{grid-area:m33}\n.fh-v20 .s3-grid .s-m34{grid-area:m34}\n.fh-v20 .s4-grid{grid-template-columns:1.06fr 1fr .92fr .92fr;grid-template-rows:minmax(0,1.12fr) minmax(0,.88fr);\r\n  grid-template-areas:\"m43 m43 m43 m43\" \"m41 m42 m44 m45\"}\n.fh-v20 .s4-grid .s-m43{grid-area:m43}\n.fh-v20 .s4-grid .s-m41{grid-area:m41}\n.fh-v20 .s4-grid .s-m42{grid-area:m42}\n.fh-v20 .s4-grid .s-m44{grid-area:m44}\n.fh-v20 .s4-grid .s-m45{grid-area:m45}\n.fh-v20 .s5-grid{grid-template-columns:minmax(0,1.16fr) minmax(0,.82fr) minmax(0,.82fr);grid-template-rows:minmax(0,1fr) minmax(0,.86fr) minmax(0,.58fr);\r\n  grid-template-areas:\"m52 m51 m53\" \"m52 m55 m56\" \"m54 m54 m54\"}\n.fh-v20 .s5-grid .s-m52{grid-area:m52}\n.fh-v20 .s5-grid .s-m51{grid-area:m51}\n.fh-v20 .s5-grid .s-m53{grid-area:m53}\n.fh-v20 .s5-grid .s-m55{grid-area:m55}\n.fh-v20 .s5-grid .s-m56{grid-area:m56}\n.fh-v20 .s5-grid .s-m54{grid-area:m54}\n.fh-v20 .s6-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,.94fr) minmax(0,.94fr);grid-template-rows:minmax(0,1.05fr) minmax(0,.9fr);\r\n  grid-template-areas:\"m61 m62 m63\" \"m61 m64 m65\"}\n.fh-v20 .s6-grid .s-m61{grid-area:m61}\n.fh-v20 .s6-grid .s-m62{grid-area:m62}\n.fh-v20 .s6-grid .s-m63{grid-area:m63}\n.fh-v20 .s6-grid .s-m64{grid-area:m64}\n.fh-v20 .s6-grid .s-m65{grid-area:m65}\n.fh-v20 .s7-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:minmax(0,1.02fr) minmax(0,.9fr);\r\n  grid-template-areas:\"m75 m75 m75 m75 m71 m71 m71 m71 m76 m76 m76 m76\" \"m74 m74 m74 m77 m77 m77 m72 m72 m72 m73 m73 m73\"}\n.fh-v20 .s7-grid .s-m75{grid-area:m75}\n.fh-v20 .s7-grid .s-m71{grid-area:m71}\n.fh-v20 .s7-grid .s-m76{grid-area:m76}\n.fh-v20 .s7-grid .s-m74{grid-area:m74}\n.fh-v20 .s7-grid .s-m77{grid-area:m77}\n.fh-v20 .s7-grid .s-m72{grid-area:m72}\n.fh-v20 .s7-grid .s-m73{grid-area:m73}\n.fh-v20 .s1-grid .mod-b{padding:calc(12px*var(--s)) calc(14px*var(--s))}\n.fh-v20 .s1-stat .mh{margin-bottom:calc(5px*var(--s))}\n.fh-v20 .s1-stat .s1-big{font-size:calc(55px*var(--s));margin-top:calc(2px*var(--s));display:flex;align-items:baseline;gap:calc(3px*var(--s))}\n.fh-v20 .s1-stat .s1-big .unit{font-size:calc(13px*var(--s));color:#9fc3dd;font-family:Bahnschrift,Consolas,monospace;margin-left:calc(3px*var(--s));text-shadow:none;letter-spacing:.02em}\n.fh-v20 .s1-stat .s1-desc{font-size:calc(9.5px*var(--s));color:#d8ebfa;margin-top:calc(3px*var(--s));letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .s1-stat .s1-sub{font-size:calc(6.8px*var(--s));letter-spacing:.09em;color:rgba(130,180,220,.68);margin-top:calc(2px*var(--s));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .s1-stat .segbar{height:calc(13px*var(--s));margin-top:auto}\n.fh-v20 .s1-stat .seg-labels{margin-top:calc(4px*var(--s))}\n.fh-v20 .s1-wave .mod-b{flex-direction:row;align-items:stretch;gap:calc(18px*var(--s))}\n.fh-v20 .s1-wave-l{width:33%;flex:none;display:flex;flex-direction:column;justify-content:center;min-width:0}\n.fh-v20 .s1-wave-big{font-size:calc(43px*var(--s));margin:calc(4px*var(--s)) 0 calc(3px*var(--s))}\n.fh-v20 .s1-wave-r{flex:1;min-width:0;display:flex;flex-direction:column;padding-top:calc(3px*var(--s))}\n.fh-v20 .s1-wave-r .trace{min-height:calc(92px*var(--s))}\n.fh-v20 .s1-wave-meta{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:calc(4px*var(--s))}\n.fh-v20 .s1-wave-meta .cap-mono{white-space:nowrap}\n.fh-v20 .s1-mini .mod-b{padding:calc(9px*var(--s)) calc(11px*var(--s));justify-content:space-between}\n.fh-v20 .s1-mini .mh{margin-bottom:calc(3px*var(--s))}\n.fh-v20 .s1-mini .mini-val{font-family:Bahnschrift,Consolas,monospace;font-size:calc(22px*var(--s));font-weight:600;line-height:1;color:#eaf6ff;\r\n  text-shadow:0 0 calc(12px*var(--s)) color-mix(in srgb,var(--mc) 32%,transparent);white-space:nowrap}\n.fh-v20 .s1-mini .mini-val small{font-size:.52em;color:#8fb4d0;margin-left:2px;font-weight:400}\n.fh-v20 .s1-mini .mini-sub{font-size:calc(7.4px*var(--s));color:#8db0cb;margin-top:calc(3px*var(--s));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .s1-mini .mod-b>.lbar,.fh-v20 .s1-mini .mod-b>.sp-track{flex:none !important}\n.fh-v20 .s1-mini .mod-b>.sp-track{height:calc(7px*var(--s)) !important}\n.fh-v20 .sp-rows{display:flex;flex-direction:column;gap:calc(5px*var(--s));flex:1;justify-content:center}\n.fh-v20 .sp-row{display:flex;align-items:center;gap:calc(6px*var(--s))}\n.fh-v20 .sp-row .sp-k{font-size:calc(7.6px*var(--s));color:#a5c2d7;width:calc(28px*var(--s));flex:none}\n.fh-v20 .sp-track{position:relative;flex:1;height:calc(5px*var(--s));background:rgba(110,165,205,.13)}\n.fh-v20 .sp-track .band{position:absolute;left:38%;width:24%;top:0;bottom:0;background:rgba(104,213,255,.16);border-left:1px solid rgba(104,213,255,.38);border-right:1px solid rgba(104,213,255,.38)}\n.fh-v20 .sp-track .mark{position:absolute;top:50%;width:calc(7px*var(--s));height:calc(7px*var(--s));background:#fff;transform:translate(-50%,-50%) rotate(45deg);\r\n  box-shadow:0 0 calc(7px*var(--s)) var(--mc);transition:left .5s cubic-bezier(.2,.8,.2,1)}\n.fh-v20 .sp-row .sp-v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(8px*var(--s));color:#eaf6ff;width:calc(38px*var(--s));text-align:right;flex:none}\n.fh-v20 .s-m22 .mod-b{padding:calc(12px*var(--s)) calc(14px*var(--s))}\n.fh-v20 .hier-top{display:flex;align-items:flex-end;gap:calc(14px*var(--s));margin-bottom:calc(8px*var(--s))}\n.fh-v20 .hier-top .bigv{font-size:calc(40px*var(--s))}\n.fh-v20 .hier-mini{display:flex;gap:calc(12px*var(--s));margin-left:auto;padding-bottom:calc(2px*var(--s))}\n.fh-v20 .hier-mini div{text-align:right}\n.fh-v20 .hier-mini .k{font-size:calc(6.4px*var(--s));letter-spacing:.1em;color:rgba(130,180,215,.68);white-space:nowrap}\n.fh-v20 .hier-mini .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(12px*var(--s));color:#eaf6ff;white-space:nowrap}\n.fh-v20 .hier-stack{display:flex;flex-direction:column;gap:calc(6px*var(--s));flex:1;justify-content:center;min-height:0}\n.fh-v20 .hier-layer{position:relative;display:flex;align-items:center;gap:calc(9px*var(--s));border:1px solid rgba(79,199,176,.22);\r\n  background:linear-gradient(90deg,rgba(8,38,42,.72),rgba(4,17,24,.42));padding:calc(7px*var(--s)) calc(10px*var(--s)) calc(7px*var(--s)) calc(30px*var(--s));\r\n  min-height:calc(42px*var(--s));transition:border-color .3s,box-shadow .3s,background .3s}\n.fh-v20 .hier-layer .lv{position:absolute;left:calc(8px*var(--s));top:50%;transform:translateY(-50%);font-family:Bahnschrift,Consolas,monospace;\r\n  font-size:calc(8px*var(--s));color:rgba(79,199,176,.72);letter-spacing:.05em}\n.fh-v20 .hier-layer .lv::before{content:\"\";position:absolute;left:calc(-10px*var(--s));top:50%;width:calc(5px*var(--s));height:1px;background:rgba(79,199,176,.45)}\n.fh-v20 .hier-layer b{font-size:calc(9.6px*var(--s));font-weight:500;color:#d9f2f1;letter-spacing:.06em;white-space:nowrap}\n.fh-v20 .hier-layer span{font-size:calc(7.5px*var(--s));color:rgba(146,190,198,.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .hier-layer .h-pe{margin-left:auto;font-family:Bahnschrift,Consolas,monospace;font-size:calc(8px*var(--s));color:#63d6bf;white-space:nowrap}\n.fh-v20 .hier-layer.on{border-color:rgba(79,199,176,.80);background:linear-gradient(90deg,rgba(14,64,64,.85),rgba(5,25,30,.55));\r\n  box-shadow:0 0 calc(16px*var(--s)) rgba(79,199,176,.16)}\n.fh-v20 .hier-layer.on .lv{color:#9bf2e2}\n.fh-v20 .hier-wave{position:relative;height:calc(38px*var(--s));margin-top:calc(6px*var(--s));flex:none}\n.fh-v20 .hier-wave::before{content:\"\";position:absolute;inset:0;\r\n  background:repeating-linear-gradient(90deg,rgba(79,199,176,.16) 0 1px,transparent 1px calc(10px*var(--s)));opacity:.6}\n.fh-v20 .s-m21 .mod-b{padding:calc(11px*var(--s)) 12px}\n.fh-v20 .sense-duo{display:flex;gap:calc(12px*var(--s));margin-bottom:calc(4px*var(--s))}\n.fh-v20 .sense-duo > div{flex:1;min-width:0}\n.fh-v20 .sense-duo .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(24px*var(--s));font-weight:600;line-height:1;color:#eaf6ff;white-space:nowrap}\n.fh-v20 .sense-duo .v small{font-size:.5em;color:#8fb4d0;margin-left:2px}\n.fh-v20 .sense-duo .k{font-size:calc(7px*var(--s));letter-spacing:.08em;color:#88afc9;margin-top:calc(2px*var(--s));white-space:nowrap}\n.fh-v20 .s-m21 .trace{min-height:calc(38px*var(--s))}\n.fh-v20 .conc-wrap{display:flex;align-items:center;gap:calc(12px*var(--s));flex:1;min-height:0}\n.fh-v20 .conc-svg{width:calc(116px*var(--s));height:calc(116px*var(--s));flex:none;overflow:visible}\n.fh-v20 .conc-svg circle{fill:none;stroke-width:4;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%}\n.fh-v20 .conc-svg .cb{stroke:rgba(110,165,205,.14)}\n.fh-v20 .conc-svg .c1{stroke:var(--mc);filter:drop-shadow(0 0 3px var(--mc));transition:stroke-dashoffset .5s}\n.fh-v20 .conc-svg .c2{stroke:#f2c66d;filter:drop-shadow(0 0 3px rgba(242,198,109,.7));transition:stroke-dashoffset .5s}\n.fh-v20 .conc-svg .c3{stroke:#ff8fb8;filter:drop-shadow(0 0 3px rgba(255,143,184,.7));transition:stroke-dashoffset .5s}\n.fh-v20 .conc-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none}\n.fh-v20 .conc-center b{display:block;font-family:Bahnschrift,Consolas,monospace;font-size:calc(15px*var(--s));color:#f1fbff;line-height:1}\n.fh-v20 .conc-center span{font-size:calc(5.8px*var(--s));letter-spacing:.08em;color:rgba(140,190,225,.75)}\n.fh-v20 .conc-legend{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(6px*var(--s))}\n.fh-v20 .conc-legend .cl{display:flex;align-items:center;gap:calc(6px*var(--s));font-size:calc(8px*var(--s));color:#a8c6da}\n.fh-v20 .conc-legend .cl i{width:calc(7px*var(--s));height:calc(7px*var(--s));border-radius:50%;flex:none}\n.fh-v20 .conc-legend .cl b{margin-left:auto;font-family:Bahnschrift,Consolas,monospace;font-size:calc(10px*var(--s));color:#eef8ff;font-weight:500}\n.fh-v20 .s-m23 .mod-b{flex-direction:row;align-items:center;gap:calc(10px*var(--s));padding:calc(10px*var(--s)) calc(12px*var(--s))}\n.fh-v20 .body-schema-left{flex:1;min-width:0;display:flex;flex-direction:column;height:100%}\n.fh-v20 .tri-box{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative}\n.fh-v20 .tri-svg{width:100%;height:calc(112px*var(--s));max-height:100%;overflow:visible}\n.fh-v20 .tri-svg .tri-bg{fill:rgba(79,199,176,.04);stroke:rgba(79,199,176,.28);stroke-width:1}\n.fh-v20 .tri-svg .tri-grid{stroke:rgba(79,199,176,.16);stroke-width:.7}\n.fh-v20 .tri-svg .tri-fg{fill:color-mix(in srgb,var(--mc) 24%,transparent);stroke:var(--mc);stroke-width:1.5;filter:drop-shadow(0 0 4px var(--mc));transition:d .5s}\n.fh-v20 .tri-svg text{font-family:Bahnschrift,Consolas,monospace;font-size:7.5px;fill:rgba(155,205,220,.8);letter-spacing:.04em}\n.fh-v20 .free-energy{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);text-align:center;pointer-events:none}\n.fh-v20 .free-energy b{display:block;font-family:Bahnschrift,Consolas,monospace;font-size:calc(17px*var(--s));color:#f1fbff;line-height:1}\n.fh-v20 .free-energy span{font-size:calc(6px*var(--s));letter-spacing:.08em;color:rgba(140,190,225,.75)}\n.fh-v20 .s-m24 .causal{position:relative;flex:1;min-height:calc(58px*var(--s));display:flex;align-items:center;justify-content:center}\n.fh-v20 .causal svg{width:100%;height:100%;overflow:visible}\n.fh-v20 .causal .cn{fill:rgba(7,28,36,.9);stroke:rgba(79,199,176,.65);stroke-width:1.2}\n.fh-v20 .causal .cn.hot{fill:rgba(79,199,176,.20);stroke:#8af0d5;filter:drop-shadow(0 0 4px rgba(79,199,176,.6))}\n.fh-v20 .causal .ce{stroke:rgba(79,199,176,.5);stroke-width:1;stroke-dasharray:3 3;animation:ceFlow 2.6s linear infinite}\n@keyframes ceFlow{to{stroke-dashoffset:-12}}\n.fh-v20 .causal text{font-family:Bahnschrift,Consolas,monospace;font-size:7px;fill:#bfe5e2}\n.fh-v20 .s3-grid .mod[data-sub=\"3.2\"] .mod-b{padding:calc(11px*var(--s)) calc(13px*var(--s))}\n.fh-v20 .ac-plot{position:relative;flex:1;min-height:calc(150px*var(--s));border:1px solid rgba(229,111,154,.22);overflow:hidden;\r\n  background:\r\n    radial-gradient(circle at 78% 22%,rgba(255,170,110,.16),transparent 46%),\r\n    radial-gradient(circle at 22% 78%,rgba(110,150,255,.16),transparent 50%),\r\n    linear-gradient(180deg,rgba(34,18,42,.55),rgba(7,12,26,.62))}\n.fh-v20 .ac-plot::before{content:\"\";position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(235,180,215,.20)}\n.fh-v20 .ac-plot::after{content:\"\";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(235,180,215,.20)}\n.fh-v20 .ac-quad{position:absolute;font-family:Bahnschrift,Consolas,monospace;font-size:calc(6px*var(--s));letter-spacing:.08em;color:rgba(225,190,220,.42);pointer-events:none}\n.fh-v20 .ac-quad.q1{right:calc(7px*var(--s));top:calc(6px*var(--s))}\n.fh-v20 .ac-quad.q2{left:calc(7px*var(--s));top:calc(6px*var(--s))}\n.fh-v20 .ac-quad.q3{left:calc(7px*var(--s));bottom:calc(6px*var(--s))}\n.fh-v20 .ac-quad.q4{right:calc(7px*var(--s));bottom:calc(6px*var(--s))}\n.fh-v20 .ac-orb{position:absolute;width:calc(18px*var(--s));height:calc(18px*var(--s));border-radius:50%;transform:translate(-50%,-50%);\r\n  background:radial-gradient(circle,#ffffff 0%,#ffd0e4 28%,#ff8fbf 55%,rgba(229,111,154,0) 74%);\r\n  box-shadow:0 0 calc(22px*var(--s)) rgba(255,143,191,.75),0 0 calc(50px*var(--s)) rgba(229,111,154,.35);\r\n  transition:left .65s cubic-bezier(.2,.8,.2,1),top .65s cubic-bezier(.2,.8,.2,1);z-index:2}\n.fh-v20 .ac-orb::before,.fh-v20 .ac-orb::after{content:\"\";position:absolute;inset:calc(-8px*var(--s));border-radius:50%;border:1px solid rgba(255,170,210,.55);animation:acRing 2.8s ease-out infinite}\n.fh-v20 .ac-orb::after{inset:calc(-15px*var(--s));animation-delay:1.1s;border-color:rgba(255,170,210,.28)}\n@keyframes acRing{0%{transform:scale(.65);opacity:.9}100%{transform:scale(1.25);opacity:0}}\n.fh-v20 .ac-word{position:absolute;left:calc(10px*var(--s));bottom:calc(8px*var(--s));z-index:3;display:flex;flex-direction:column;gap:1px}\n.fh-v20 .ac-word b{font-size:calc(15px*var(--s));font-weight:600;letter-spacing:.08em;color:#ffe4f0;text-shadow:0 0 calc(12px*var(--s)) rgba(255,130,185,.55)}\n.fh-v20 .ac-word span{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.3px*var(--s));letter-spacing:.11em;color:rgba(235,190,220,.65)}\n.fh-v20 .ac-vals{display:grid;grid-template-columns:1fr 1fr;gap:calc(8px*var(--s));margin-top:calc(8px*var(--s))}\n.fh-v20 .ac-vals .av{display:flex;align-items:baseline;gap:calc(6px*var(--s));border-left:1px solid rgba(229,111,154,.45);padding-left:calc(8px*var(--s))}\n.fh-v20 .ac-vals .av span{font-size:calc(7px*var(--s));letter-spacing:.08em;color:#9bb9cf;white-space:nowrap}\n.fh-v20 .ac-vals .av b{font-family:Bahnschrift,Consolas,monospace;font-size:calc(17px*var(--s));color:#f4fbff;font-weight:500;margin-left:auto}\n.fh-v20 .tubes{display:flex;align-items:flex-end;justify-content:space-around;gap:calc(8px*var(--s));flex:1;min-height:calc(80px*var(--s));padding:calc(4px*var(--s)) 0}\n.fh-v20 .tube-col{display:flex;flex-direction:column;align-items:center;gap:calc(4px*var(--s));min-width:0}\n.fh-v20 .tube-col .tv{font-family:Bahnschrift,Consolas,monospace;font-size:calc(10px*var(--s));color:#f1f9ff}\n.fh-v20 .tube{position:relative;width:calc(22px*var(--s));height:calc(78px*var(--s));border:1px solid rgba(229,111,154,.34);border-radius:2px;overflow:hidden;\r\n  background:linear-gradient(180deg,rgba(229,111,154,.05),rgba(5,10,20,.58))}\n.fh-v20 .tube i{position:absolute;left:0;right:0;bottom:0;height:0;transition:height .55s cubic-bezier(.2,.8,.2,1)}\n.fh-v20 .tube i::before{content:\"\";position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.75);filter:blur(.4px)}\n.fh-v20 .tube-col:nth-child(1) .tube i{background:linear-gradient(180deg,#ffe08a,#f2a23c)}\n.fh-v20 .tube-col:nth-child(2) .tube i{background:linear-gradient(180deg,#c3e9ff,#58c9ff)}\n.fh-v20 .tube-col:nth-child(3) .tube i{background:linear-gradient(180deg,#ffd0e6,#e56f9a)}\n.fh-v20 .tube-col .tl{font-family:Bahnschrift,Consolas,monospace;font-size:calc(7px*var(--s));letter-spacing:.12em;color:#a4c0d7}\n.fh-v20 .gain-row{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(5px*var(--s));margin-top:calc(5px*var(--s))}\n.fh-v20 .gain-row .gc{border:1px solid rgba(229,111,154,.16);background:rgba(5,12,24,.45);padding:calc(4px*var(--s)) calc(5px*var(--s));min-width:0}\n.fh-v20 .gain-row .k{font-size:calc(6.2px*var(--s));letter-spacing:.04em;color:#8fb0c8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .gain-row .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(10px*var(--s));color:#eaf6ff}\n.fh-v20 .app-rows{display:flex;flex-direction:column;gap:calc(7px*var(--s));flex:1;justify-content:center}\n.fh-v20 .app-row{display:flex;align-items:center;gap:calc(7px*var(--s))}\n.fh-v20 .app-row .ak{width:calc(58px*var(--s));flex:none;font-size:calc(7.8px*var(--s));color:#a9c5d9;white-space:nowrap}\n.fh-v20 .app-row .av{width:calc(40px*var(--s));flex:none;text-align:right;font-family:Bahnschrift,Consolas,monospace;font-size:calc(9px*var(--s));color:#f1f9ff;white-space:nowrap}\n.fh-v20 .s-m34 .mod-b{flex-direction:row;align-items:stretch;gap:calc(16px*var(--s))}\n.fh-v20 .mood-left{width:30%;flex:none;display:flex;flex-direction:column;justify-content:center;min-width:0}\n.fh-v20 .mood-left .bigv{font-size:calc(36px*var(--s));margin:calc(2px*var(--s)) 0}\n.fh-v20 .mood-right{flex:1;min-width:0;display:flex;flex-direction:column}\n.fh-v20 .mood-right .trace{min-height:calc(50px*var(--s))}\n.fh-v20 .s4-grid .mod[data-sub=\"4.3\"] .mod-b{padding:calc(10px*var(--s)) calc(16px*var(--s))}\n.fh-v20 .ig-stage{display:flex;align-items:center;gap:calc(22px*var(--s));flex:1;min-height:0}\n.fh-v20 .ig-visual{position:relative;width:calc(134px*var(--s));height:calc(134px*var(--s));flex:none;display:grid;place-items:center}\n.fh-v20 .ig-ring{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(121,215,255,.24)}\n.fh-v20 .ig-ring.r2{inset:calc(13px*var(--s));border-color:rgba(121,215,255,.32)}\n.fh-v20 .ig-ring.r3{inset:calc(26px*var(--s));border-color:rgba(121,215,255,.44)}\n.fh-v20 .ig-core{position:relative;z-index:2;width:calc(54px*var(--s));height:calc(54px*var(--s));border-radius:50%;\r\n  background:radial-gradient(circle,rgba(160,225,255,.32) 0%,rgba(20,70,110,.6) 64%,rgba(4,14,26,.9) 100%);\r\n  border:1px solid rgba(121,215,255,.55);display:grid;place-items:center;transition:all .4s;\r\n  box-shadow:0 0 calc(20px*var(--s)) rgba(80,190,255,.18)}\n.fh-v20 .ig-core::after{content:\"\";width:calc(10px*var(--s));height:calc(10px*var(--s));border-radius:50%;background:#6d8fa8;transition:all .4s}\n.fh-v20 .ig-stage.ignited .ig-core{border-color:#d6f5ff;background:radial-gradient(circle,#f4fcff 0%,#7ce0ff 32%,rgba(24,108,170,.8) 68%,rgba(6,22,40,.92) 100%);\r\n  box-shadow:0 0 calc(34px*var(--s)) rgba(110,210,255,.65),0 0 calc(70px*var(--s)) rgba(80,190,255,.25)}\n.fh-v20 .ig-stage.ignited .ig-core::after{background:#ffffff;box-shadow:0 0 calc(12px*var(--s)) #fff}\n.fh-v20 .ig-stage.ignited .ig-ring{animation:igPulse 2.2s ease-out infinite;border-color:rgba(145,225,255,.66)}\n.fh-v20 .ig-stage.ignited .ig-ring.r2{animation-delay:.45s}\n.fh-v20 .ig-stage.ignited .ig-ring.r3{animation-delay:.9s}\n@keyframes igPulse{0%{transform:scale(.86);opacity:1}100%{transform:scale(1.13);opacity:0}}\n.fh-v20 .ig-info{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:calc(4px*var(--s))}\n.fh-v20 .ig-state{font-size:calc(25px*var(--s));font-weight:600;letter-spacing:.12em;line-height:1.15;color:#93b2c8;transition:color .35s;white-space:nowrap}\n.fh-v20 .ig-stage.ignited .ig-state{color:#eafaff;text-shadow:0 0 calc(20px*var(--s)) rgba(100,210,255,.55)}\n.fh-v20 .ig-state-en{font-family:Bahnschrift,Consolas,monospace;font-size:calc(7.4px*var(--s));letter-spacing:.2em;color:rgba(130,190,230,.68)}\n.fh-v20 .ig-metrics{display:flex;gap:calc(18px*var(--s));margin-top:calc(6px*var(--s));flex-wrap:wrap}\n.fh-v20 .ig-metrics div{min-width:0}\n.fh-v20 .ig-metrics .k{font-size:calc(6.6px*var(--s));letter-spacing:.08em;color:#84aac8;white-space:nowrap}\n.fh-v20 .ig-metrics .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(14px*var(--s));color:#eaf6ff;white-space:nowrap}\n.fh-v20 .ig-metrics .v small{font-size:.62em;color:#8fb4d0;margin-left:1px}\n.fh-v20 .ig-beam{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:calc(160px*var(--s));height:calc(160px*var(--s));pointer-events:none;opacity:0;transition:opacity .4s;\r\n  background:conic-gradient(from 0deg,transparent 0 70deg,rgba(121,215,255,.16) 85deg,transparent 100deg 250deg,rgba(121,215,255,.12) 265deg,transparent 280deg);\r\n  border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent 36%,#000 37%,#000 98%,transparent 100%);mask:radial-gradient(farthest-side,transparent 36%,#000 37%,#000 98%,transparent 100%);animation:orbSpin 9s linear infinite}\n.fh-v20 .ig-stage.ignited .ig-beam{opacity:1}\n.fh-v20 .race-top{display:flex;align-items:baseline;gap:calc(6px*var(--s));margin-bottom:calc(5px*var(--s))}\n.fh-v20 .race-top .bigv{font-size:calc(29px*var(--s))}\n.fh-v20 .race-top .subcap{flex:none;white-space:nowrap;font-size:calc(6.8px*var(--s));line-height:1.3}\n.fh-v20 .race-top .cap-mono{margin-left:auto;white-space:nowrap;font-size:calc(6.4px*var(--s))}\n.fh-v20 .s4-grid .s-m41 .lbar{flex:none !important}\n.fh-v20 .race-slots{display:flex;align-items:flex-end;gap:calc(5px*var(--s));margin:calc(2px*var(--s)) 0 calc(4px*var(--s));flex:1;min-height:calc(46px*var(--s));max-height:calc(96px*var(--s));padding-top:calc(8px*var(--s))}\n.fh-v20 .race-slots i{flex:1;height:42%;border:1px solid rgba(121,215,255,.20);background:rgba(8,24,42,.55);position:relative;transition:all .35s}\n.fh-v20 .race-slots i:nth-child(1){height:100%}\n.fh-v20 .race-slots i:nth-child(2){height:84%}\n.fh-v20 .race-slots i:nth-child(3){height:70%}\n.fh-v20 .race-slots i:nth-child(4){height:58%}\n.fh-v20 .race-slots i:nth-child(5){height:48%}\n.fh-v20 .race-slots i:nth-child(6){height:40%}\n.fh-v20 .race-slots i.on{border-color:rgba(121,215,255,.82);background:linear-gradient(180deg,rgba(121,215,255,.45),rgba(121,215,255,.12));box-shadow:0 0 calc(10px*var(--s)) rgba(80,190,255,.25)}\n.fh-v20 .race-slots i.win{background:linear-gradient(180deg,#d7f4ff,#62ccff);box-shadow:0 0 calc(14px*var(--s)) rgba(100,205,255,.55)}\n.fh-v20 .race-slots i span{position:absolute;bottom:calc(2px*var(--s));left:0;right:0;text-align:center;font-family:Bahnschrift,Consolas,monospace;font-size:calc(6px*var(--s));color:rgba(190,225,248,.8)}\n.fh-v20 .race-slots i:not(.on) span{color:rgba(140,170,195,.45)}\n.fh-v20 .race-note{font-size:calc(7.4px*var(--s));color:#85aac6;line-height:1.45;flex:none}\n.fh-v20 .hold-wrap{display:flex;align-items:center;gap:calc(9px*var(--s));flex:1;min-height:0}\n.fh-v20 .hold-wrap .ring{width:calc(68px*var(--s));height:calc(68px*var(--s))}\n.fh-v20 .hold-info{flex:1;min-width:0}\n.fh-v20 .hold-info .k{font-size:calc(7.4px*var(--s));color:#86acc8;letter-spacing:.06em;white-space:nowrap}\n.fh-v20 .hold-info .k small{display:block;font-family:Bahnschrift,Consolas,monospace;font-size:calc(5.5px*var(--s));letter-spacing:.1em;color:rgba(120,170,205,.62);margin-top:calc(1px*var(--s))}\n.fh-v20 .hold-info .bigv{font-size:calc(22px*var(--s));margin:calc(2px*var(--s)) 0 calc(4px*var(--s))}\n.fh-v20 .hold-info .cap-mono{white-space:normal;line-height:1.4;margin-top:calc(4px*var(--s))}\n.fh-v20 .inhibit-bar{position:relative;height:calc(9px*var(--s));background:rgba(110,165,205,.14);margin:calc(3px*var(--s)) 0}\n.fh-v20 .inhibit-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3f9eff,#8be4ff);box-shadow:0 0 calc(8px*var(--s)) rgba(88,201,255,.5);transition:width .45s}\n.fh-v20 .meta-big{display:flex;align-items:flex-end;gap:calc(10px*var(--s));margin:calc(1px*var(--s)) 0 calc(4px*var(--s))}\n.fh-v20 .meta-big .bigv{font-size:calc(38px*var(--s))}\n.fh-v20 .meta-dots{display:flex;gap:calc(5px*var(--s));margin:calc(3px*var(--s)) 0}\n.fh-v20 .meta-dots i{width:calc(14px*var(--s));height:calc(6px*var(--s));background:rgba(110,165,205,.14);border:1px solid rgba(121,215,255,.16)}\n.fh-v20 .meta-dots i.on{background:#77d8ff;box-shadow:0 0 calc(8px*var(--s)) rgba(88,201,255,.55);border-color:#a7e8ff}\n.fh-v20 .offline-wrap{display:flex;align-items:center;gap:calc(11px*var(--s));flex:1;min-height:0}\n.fh-v20 .offline-loop{width:calc(66px*var(--s));height:calc(66px*var(--s));flex:none;position:relative;display:grid;place-items:center}\n.fh-v20 .offline-loop svg{width:100%;height:100%;overflow:visible;animation:orbSpin 18s linear infinite}\n.fh-v20 .offline-loop circle{fill:none;stroke:rgba(121,215,255,.55);stroke-width:2;stroke-dasharray:9 5}\n.fh-v20 .offline-loop b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:Bahnschrift,Consolas,monospace;font-size:calc(15px*var(--s));color:#f1fbff}\n.fh-v20 .offline-kv{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(3px*var(--s))}\n.fh-v20 .offline-kv .rowline .rl-k{width:auto;flex:1}\n.fh-v20 .offline-kv .rowline .rl-v{width:auto}\n.fh-v20 .s5-grid .mod[data-sub=\"5.2\"] .mod-b{padding:calc(11px*var(--s)) calc(13px*var(--s))}\n.fh-v20 .constel-box{position:relative;flex:1;min-height:calc(140px*var(--s));overflow:hidden;border:1px solid rgba(155,140,232,.18);\r\n  background:radial-gradient(ellipse 70% 60% at 50% 44%,rgba(92,78,190,.22),rgba(7,10,26,.68) 72%)}\n.fh-v20 .constel-box svg{position:absolute;inset:0;width:100%;height:100%}\n.fh-v20 .constel-box .star-g{fill:none;stroke:rgba(165,155,240,.28);stroke-width:1;stroke-dasharray:2 3}\n.fh-v20 .constel-box .star{fill:rgba(155,140,232,.16);stroke:rgba(155,140,232,.42);stroke-width:.8;transition:all .5s}\n.fh-v20 .constel-box .star.on{fill:#d9d2ff;stroke:#ffffff;filter:drop-shadow(0 0 4px #9b8ce8)}\n.fh-v20 .constel-box .link{fill:rgba(155,140,232,.06);stroke:rgba(155,140,232,.34);stroke-width:.8;stroke-dasharray:3 3}\n.fh-v20 .constel-num{position:absolute;left:calc(10px*var(--s));top:calc(9px*var(--s));z-index:2;display:flex;align-items:baseline;gap:calc(6px*var(--s))}\n.fh-v20 .constel-num .bigv{font-size:calc(34px*var(--s))}\n.fh-v20 .constel-num span{font-size:calc(7px*var(--s));color:#9db8d0;letter-spacing:.06em;white-space:nowrap}\n.fh-v20 .constel-empty{position:absolute;left:50%;bottom:calc(9px*var(--s));transform:translateX(-50%);font-size:calc(7.6px*var(--s));color:rgba(165,185,215,.62);white-space:nowrap;letter-spacing:.04em}\n.fh-v20 .constel-foot{display:flex;gap:calc(6px*var(--s));margin-top:calc(6px*var(--s))}\n.fh-v20 .constel-foot .kv{flex:1}\n.fh-v20 .wm-slots{display:flex;gap:calc(4px*var(--s));margin:calc(5px*var(--s)) 0 calc(6px*var(--s))}\n.fh-v20 .wm-slots i{flex:1;height:calc(28px*var(--s));border:1px solid rgba(155,140,232,.24);background:rgba(6,12,26,.6);transition:all .4s;position:relative}\n.fh-v20 .wm-slots i.on{background:linear-gradient(180deg,rgba(155,140,232,.55),rgba(155,140,232,.16));border-color:rgba(190,178,255,.85);box-shadow:0 0 calc(9px*var(--s)) rgba(155,140,232,.32)}\n.fh-v20 .wm-slots i.on::after{content:\"\";position:absolute;left:50%;top:50%;width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 0 calc(6px*var(--s)) #b8aaff}\n.fh-v20 .sem-wrap{display:flex;align-items:center;gap:calc(10px*var(--s));flex:1;min-height:0}\n.fh-v20 .sem-graph{width:42%;height:calc(72px*var(--s));flex:none}\n.fh-v20 .sem-graph svg{width:100%;height:100%;overflow:visible}\n.fh-v20 .sem-graph .sl{stroke:rgba(155,140,232,.42);stroke-width:1;stroke-dasharray:3 3;animation:ceFlow 3s linear infinite}\n.fh-v20 .sem-graph .sn{fill:rgba(155,140,232,.28);stroke:#c2b6ff;stroke-width:1}\n.fh-v20 .sem-graph .sn.hot{fill:#c9bfff;filter:drop-shadow(0 0 4px #9b8ce8)}\n.fh-v20 .sem-right{flex:1;min-width:0}\n.fh-v20 .sem-right .bigv{font-size:calc(27px*var(--s))}\n.fh-v20 .sem-right .rowline{margin-top:calc(4px*var(--s))}\n.fh-v20 .sem-right .rowline .rl-k{width:calc(44px*var(--s))}\n.fh-v20 .sem-right .rowline .rl-v{width:calc(36px*var(--s))}\n.fh-v20 .s-m54 .mod-b{flex-direction:row;align-items:center;gap:calc(14px*var(--s));padding:calc(9px*var(--s)) calc(13px*var(--s))}\n.fh-v20 .m54-left{width:24%;flex:none;min-width:0}\n.fh-v20 .m54-left .bigv{font-size:calc(26px*var(--s))}\n.fh-v20 .m54-trace{flex:1;min-width:0;display:flex;flex-direction:column;height:100%}\n.fh-v20 .m54-trace .trace{min-height:calc(34px*var(--s))}\n.fh-v20 .m54-counts{display:grid;grid-template-columns:repeat(4,auto);gap:calc(11px*var(--s));flex:none}\n.fh-v20 .m54-counts div{text-align:right}\n.fh-v20 .m54-counts .k{font-size:calc(6.2px*var(--s));letter-spacing:.06em;color:#85a9c5;white-space:nowrap}\n.fh-v20 .m54-counts .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(14px*var(--s));color:#eaf6ff}\n.fh-v20 .self-wrap{display:flex;align-items:center;gap:calc(10px*var(--s));flex:1;min-height:0}\n.fh-v20 .self-right{flex:1;min-width:0;display:grid;grid-template-columns:1fr 1fr;gap:calc(4px*var(--s))}\n.fh-v20 .self-right .sc{border-left:1px solid rgba(155,140,232,.3);padding-left:calc(6px*var(--s));min-width:0}\n.fh-v20 .self-right .k{font-size:calc(6.2px*var(--s));color:#85a9c5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .self-right .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(13px*var(--s));color:#eaf6ff}\n.fh-v20 .narr-wrap{display:flex;align-items:center;gap:calc(10px*var(--s));flex:1;min-height:0}\n.fh-v20 .narr-right{flex:1;min-width:0}\n.fh-v20 .narr-line{position:relative;height:calc(18px*var(--s));margin:calc(4px*var(--s)) 0 calc(6px*var(--s))}\n.fh-v20 .narr-line::before{content:\"\";position:absolute;left:0;right:0;top:50%;height:1px;background:linear-gradient(90deg,rgba(155,140,232,.18),rgba(155,140,232,.6),rgba(155,140,232,.18))}\n.fh-v20 .narr-line i{position:absolute;top:50%;width:calc(6px*var(--s));height:calc(6px*var(--s));border-radius:50%;background:#211e42;border:1px solid rgba(180,168,250,.6);transform:translate(-50%,-50%)}\n.fh-v20 .narr-line i.on{background:#d9d2ff;box-shadow:0 0 calc(7px*var(--s)) #9b8ce8}\n.fh-v20 .narr-kv{display:flex;gap:calc(12px*var(--s))}\n.fh-v20 .narr-kv div{min-width:0}\n.fh-v20 .narr-kv .k{font-size:calc(6.4px*var(--s));color:#85a9c5;white-space:nowrap}\n.fh-v20 .narr-kv .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(12px*var(--s));color:#eaf6ff}\n.fh-v20 .s6-grid .mod[data-sub=\"6.1\"] .mod-b{padding:calc(11px*var(--s)) calc(13px*var(--s))}\n.fh-v20 .drive-head{display:flex;align-items:flex-end;gap:calc(9px*var(--s));margin-bottom:calc(7px*var(--s))}\n.fh-v20 .drive-head .bigv{font-size:calc(36px*var(--s))}\n.fh-v20 .drive-head .cap-mono{margin-left:auto;padding-bottom:calc(4px*var(--s));white-space:nowrap}\n.fh-v20 .drive-list{display:flex;flex-direction:column;justify-content:space-between;gap:calc(4px*var(--s));flex:1;min-height:0}\n.fh-v20 .drive-row{display:flex;align-items:center;gap:calc(8px*var(--s));padding:calc(2px*var(--s)) calc(4px*var(--s));border-left:2px solid transparent}\n.fh-v20 .drive-row.top{border-left-color:#ffb454;background:linear-gradient(90deg,rgba(255,160,70,.10),transparent 75%)}\n.fh-v20 .drive-row .dk{width:calc(42px*var(--s));flex:none;font-size:calc(8.2px*var(--s));color:#b7cee0;white-space:nowrap}\n.fh-v20 .drive-row.top .dk{color:#ffe1b6}\n.fh-v20 .drive-row .lbar{height:calc(7px*var(--s))}\n.fh-v20 .drive-row .dv{width:calc(38px*var(--s));flex:none;text-align:right;font-family:Bahnschrift,Consolas,monospace;font-size:calc(9.4px*var(--s));color:#eaf6ff}\n.fh-v20 .drive-row .dv small{font-size:.72em;color:#8fb4d0}\n.fh-v20 .rpe-top{display:flex;align-items:baseline;gap:calc(7px*var(--s));margin-bottom:calc(3px*var(--s))}\n.fh-v20 .rpe-top .bigv{font-size:calc(38px*var(--s))}\n.fh-v20 .rpe-top .cap-mono{margin-left:auto;white-space:nowrap}\n.fh-v20 .rpe-scale{position:relative;height:calc(13px*var(--s));margin:calc(8px*var(--s)) 0 calc(4px*var(--s));border:1px solid rgba(255,139,77,.22);\r\n  background:linear-gradient(90deg,rgba(255,90,90,.42),rgba(80,100,130,.16) 48%,rgba(255,160,70,.50));overflow:visible}\n.fh-v20 .rpe-scale .zero{position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:rgba(230,240,250,.55)}\n.fh-v20 .rpe-mark{position:absolute;top:50%;transform:translate(-50%,-50%);transition:left .5s cubic-bezier(.2,.8,.2,1)}\n.fh-v20 .rpe-mark.m-rpe{width:calc(8px*var(--s));height:calc(22px*var(--s));background:#fff;box-shadow:0 0 calc(10px*var(--s)) #ffb454;border-radius:1px;z-index:2}\n.fh-v20 .rpe-mark.m-exp{width:calc(6px*var(--s));height:calc(6px*var(--s));border-radius:50%;background:#7cd9ff;top:calc(-8px*var(--s));box-shadow:0 0 calc(6px*var(--s)) rgba(80,190,255,.6)}\n.fh-v20 .rpe-mark.m-out{width:calc(6px*var(--s));height:calc(6px*var(--s));border-radius:50%;background:#ffcf7a;bottom:calc(-8px*var(--s));top:auto;transform:translate(-50%,0);box-shadow:0 0 calc(6px*var(--s)) rgba(255,180,84,.6)}\n.fh-v20 .rpe-legend{display:flex;justify-content:space-between;font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.2px*var(--s));color:rgba(135,175,205,.65);margin-top:calc(8px*var(--s))}\n.fh-v20 .rpe-io{display:grid;grid-template-columns:1fr 1fr;gap:calc(6px*var(--s));margin-top:calc(8px*var(--s))}\n.fh-v20 .rpe-io .cell{border:1px solid rgba(255,139,77,.16);padding:calc(4px*var(--s)) calc(6px*var(--s));background:rgba(15,12,16,.4);min-width:0}\n.fh-v20 .rpe-io .k{font-size:calc(6.4px*var(--s));color:#9bb7cd;white-space:nowrap}\n.fh-v20 .rpe-io .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(11px*var(--s));color:#eaf6ff;white-space:nowrap}\n.fh-v20 .goal-top{display:flex;align-items:flex-end;gap:calc(9px*var(--s))}\n.fh-v20 .goal-top .bigv{font-size:calc(42px*var(--s))}\n.fh-v20 .goal-top .cap-mono{margin-left:auto;padding-bottom:calc(4px*var(--s));white-space:nowrap}\n.fh-v20 .goal-pips{display:flex;flex-wrap:wrap;gap:calc(4px*var(--s));margin:calc(7px*var(--s)) 0 calc(6px*var(--s))}\n.fh-v20 .goal-pips i{width:calc(14px*var(--s));height:calc(14px*var(--s));border:1px solid rgba(255,139,77,.30);background:rgba(255,139,77,.06);transform:rotate(45deg)}\n.fh-v20 .goal-pips i.on{background:#ffb454;box-shadow:0 0 calc(8px*var(--s)) rgba(255,160,70,.55);border-color:#ffe1b6}\n.fh-v20 .faders{display:flex;align-items:flex-end;justify-content:space-around;gap:calc(8px*var(--s));flex:1;min-height:0;padding-top:calc(3px*var(--s))}\n.fh-v20 .fader{display:flex;flex-direction:column;align-items:center;gap:calc(4px*var(--s));min-width:0}\n.fh-v20 .fader .fv{font-family:Bahnschrift,Consolas,monospace;font-size:calc(9px*var(--s));color:#f2fbff}\n.fh-v20 .fader-track{position:relative;width:calc(18px*var(--s));height:clamp(calc(62px*var(--s)),14vh,calc(112px*var(--s)));border:1px solid rgba(255,139,77,.26);background:rgba(8,12,22,.55);overflow:hidden}\n.fh-v20 .fader-track i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#ffd08a,#ff8b4d);box-shadow:0 0 calc(8px*var(--s)) rgba(255,139,77,.45);transition:height .5s}\n.fh-v20 .fader .fk{font-size:calc(6.6px*var(--s));color:#9cb8ce;letter-spacing:.04em;white-space:nowrap}\n.fh-v20 .funnel{display:flex;flex-direction:column;gap:calc(5px*var(--s));flex:1;justify-content:center}\n.fh-v20 .fn-row{display:flex;align-items:center;gap:calc(6px*var(--s));padding:calc(3px*var(--s)) calc(6px*var(--s));\r\n  border-left:2px solid color-mix(in srgb,var(--mc) 60%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 9%,transparent),transparent 80%)}\n.fh-v20 .fn-row .fk{width:calc(56px*var(--s));flex:none;font-size:calc(7.4px*var(--s));color:#a8c1d5;white-space:nowrap}\n.fh-v20 .fn-row .fv{width:calc(36px*var(--s));flex:none;text-align:right;font-family:Bahnschrift,Consolas,monospace;font-size:calc(13px*var(--s));color:#f2fbff;font-weight:500}\n.fh-v20 .fn-row .fn-s{font-size:calc(6.6px*var(--s));color:rgba(255,180,84,.74);white-space:nowrap}\n.fh-v20 .agency-row{display:flex;align-items:center;gap:calc(9px*var(--s));margin-top:calc(4px*var(--s))}\n.fh-v20 .agency-row .ring{width:calc(46px*var(--s));height:calc(46px*var(--s))}\n.fh-v20 .agency-row .ring-c b{font-size:calc(10px*var(--s))}\n.fh-v20 .agency-row .ar-k{flex:1;font-size:calc(7.4px*var(--s));color:#9bb7cd;line-height:1.45}\n.fh-v20 .agency-row .ar-k b{display:block;font-family:Bahnschrift,Consolas,monospace;font-size:calc(11px*var(--s));color:#fff0dd;font-weight:500}\n.fh-v20 .ms-wrap{display:flex;align-items:center;gap:calc(12px*var(--s));flex:1;min-height:0}\n.fh-v20 .ms-ring{width:calc(96px*var(--s));height:calc(96px*var(--s));flex:none}\n.fh-v20 .ms-ring .ring-c b{font-size:calc(15px*var(--s))}\n.fh-v20 .ms-cards{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(4px*var(--s))}\n.fh-v20 .ms-lab{font-size:calc(7px*var(--s));color:#b9cfe0;letter-spacing:.06em;white-space:nowrap;line-height:1.2}\n.fh-v20 .ms-lab small{display:block;font-family:Bahnschrift,Consolas,monospace;font-size:calc(5.4px*var(--s));color:rgba(150,185,210,.6);letter-spacing:.1em}\n.fh-v20 .ms-n{display:flex;align-items:baseline;gap:calc(4px*var(--s))}\n.fh-v20 .ms-n .bigv{font-size:calc(27px*var(--s));color:#ffe4a3;line-height:1}\n.fh-v20 .ms-n .ms-of{font-family:Bahnschrift,Consolas,monospace;font-size:calc(9px*var(--s));color:#93afc7}\n.fh-v20 .ms-grid{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:calc(2px*var(--s))}\n.fh-v20 .ms-grid i{height:calc(8px*var(--s));background:rgba(233,196,106,.10);border:1px solid rgba(233,196,106,.22);transition:all .4s}\n.fh-v20 .ms-grid i.on{background:linear-gradient(180deg,#ffe7a8,#e9c46a);border-color:#fff0c8;box-shadow:0 0 calc(7px*var(--s)) rgba(233,196,106,.45)}\n.fh-v20 .ms-cards .subcap{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.35;font-size:calc(7.4px*var(--s))}\n.fh-v20 .att-wrap{display:flex;align-items:center;gap:calc(13px*var(--s));flex:1;min-height:0}\n.fh-v20 .att-orbit{position:relative;width:calc(104px*var(--s));height:calc(104px*var(--s));flex:none;border-radius:50%;\r\n  background:radial-gradient(circle,rgba(233,196,106,.10),transparent 70%)}\n.fh-v20 .att-orbit .ao-ring{position:absolute;border-radius:50%;border:1px dashed rgba(233,196,106,.35)}\n.fh-v20 .att-orbit .ao-ring.r1{inset:calc(11px*var(--s))}\n.fh-v20 .att-orbit .ao-ring.r2{inset:calc(25px*var(--s));border-style:solid;border-color:rgba(233,196,106,.16)}\n.fh-v20 .att-orbit .ao-self{position:absolute;left:50%;top:50%;width:calc(18px*var(--s));height:calc(18px*var(--s));border-radius:50%;transform:translate(-50%,-50%);\r\n  background:radial-gradient(circle,#fff7df,#e9c46a);box-shadow:0 0 calc(14px*var(--s)) rgba(233,196,106,.65)}\n.fh-v20 .att-orbit .ao-orbit{position:absolute;inset:calc(11px*var(--s));animation:orbSpin 14s linear infinite}\n.fh-v20 .att-orbit .ao-care{position:absolute;left:50%;top:calc(-6px*var(--s));width:calc(12px*var(--s));height:calc(12px*var(--s));border-radius:50%;transform:translateX(-50%);\r\n  background:#7fe0ff;box-shadow:0 0 calc(10px*var(--s)) rgba(88,201,255,.65)}\n.fh-v20 .att-orbit .ao-lab{position:absolute;left:50%;bottom:calc(5px*var(--s));transform:translateX(-50%);font-family:Bahnschrift,Consolas,monospace;\r\n  font-size:calc(5.8px*var(--s));letter-spacing:.06em;color:rgba(195,215,232,.72);white-space:nowrap}\n.fh-v20 .att-right{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(4px*var(--s))}\n.fh-v20 .att-mode{font-size:calc(12px*var(--s));font-weight:500;color:#ffe7ad;letter-spacing:.06em;white-space:nowrap}\n.fh-v20 .att-right .rowline .rl-k{width:calc(48px*var(--s));font-size:calc(7.2px*var(--s))}\n.fh-v20 .att-right .rowline .rl-v{width:calc(34px*var(--s));font-size:calc(8.2px*var(--s))}\n.fh-v20 .lang-stage{display:flex;align-items:baseline;gap:calc(8px*var(--s));margin:calc(2px*var(--s)) 0 calc(5px*var(--s))}\n.fh-v20 .lang-stage .bigv{font-size:calc(36px*var(--s));color:#ffe4a3}\n.fh-v20 .lang-ladder{display:flex;gap:calc(3px*var(--s));margin-bottom:calc(6px*var(--s))}\n.fh-v20 .lang-step{flex:1;text-align:center;padding:calc(4px*var(--s)) 0;border:1px solid rgba(233,196,106,.20);background:rgba(10,14,22,.5);\r\n  font-family:Bahnschrift,Consolas,monospace;font-size:calc(7px*var(--s));color:rgba(180,195,210,.62);transition:all .4s}\n.fh-v20 .lang-step.on{border-color:#e9c46a;color:#fff5da;background:linear-gradient(180deg,rgba(233,196,106,.34),rgba(233,196,106,.08));box-shadow:0 0 calc(9px*var(--s)) rgba(233,196,106,.24)}\n.fh-v20 .lang-kv{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(4px*var(--s))}\n.fh-v20 .lang-kv div{min-width:0}\n.fh-v20 .lang-kv .k{font-size:calc(6.1px*var(--s));color:#89acc7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .lang-kv .v{font-family:Bahnschrift,Consolas,monospace;font-size:calc(13px*var(--s));color:#eaf6ff}\n.fh-v20 .plast-rows{display:flex;flex-direction:column;gap:calc(10px*var(--s));flex:1;justify-content:space-evenly;padding:calc(8px*var(--s)) 0}\n.fh-v20 .s-m72 .kv{grid-template-columns:1fr 1fr;flex:1;align-content:center}\n.fh-v20 .s-m73 .tom-wrap{display:flex;align-items:center;gap:calc(11px*var(--s));flex:1;min-height:0}\n.fh-v20 .tom-right{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(4px*var(--s))}\n.fh-v20 .tom-right .rowline .rl-k{width:auto;flex:1;font-size:calc(7px*var(--s))}\n.fh-v20 .tom-right .rowline .rl-v{width:auto;font-size:calc(8.4px*var(--s))}\n.fh-v20 .trait-wrap{display:flex;align-items:center;gap:calc(9px*var(--s));flex:1;min-height:0}\n.fh-v20 .trait-svg{width:54%;height:100%;max-height:calc(118px*var(--s));overflow:visible}\n.fh-v20 .trait-svg .trw{fill:rgba(233,196,106,.04);stroke:rgba(233,196,106,.25);stroke-width:.8}\n.fh-v20 .trait-svg .trf{fill:rgba(233,196,106,.24);stroke:#ffe7a8;stroke-width:1.4;filter:drop-shadow(0 0 3px rgba(233,196,106,.55));transition:d .5s}\n.fh-v20 .trait-svg text{font-family:Bahnschrift,Consolas,monospace;font-size:5.8px;fill:rgba(200,215,230,.72)}\n.fh-v20 .trait-kv{flex:1;min-width:0;display:flex;flex-direction:column;gap:calc(3px*var(--s))}\n.fh-v20 .trait-kv .tv{display:flex;align-items:baseline;gap:calc(5px*var(--s))}\n.fh-v20 .trait-kv .tv span{font-size:calc(6.2px*var(--s));color:#8fb0c8;white-space:nowrap;flex:1;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .trait-kv .tv b{font-family:Bahnschrift,Consolas,monospace;font-size:calc(8.2px*var(--s));color:#f2fbff;font-weight:500}\n.fh-v20 .focus-grid{display:grid;grid-template-columns:minmax(0,1.14fr) minmax(calc(260px*var(--s)),.86fr);gap:calc(9px*var(--s));height:100%;min-height:calc(520px*var(--s))}\n.fh-v20 .focus-visual{min-width:0;min-height:0;display:flex}\n.fh-v20 .focus-visual .slot{flex:1;min-width:0;min-height:0}\n.fh-v20 .focus-visual .mod{min-height:100%;cursor:default}\n.fh-v20 .focus-visual .mod-go{display:none}\n.fh-v20 .focus-visual .mod-b{padding:calc(15px*var(--s)) calc(16px*var(--s))}\n.fh-v20 .focus-visual .mh-zh{font-size:calc(12.5px*var(--s))}\n.fh-v20 .focus-visual .bigv{font-size:calc(52px*var(--s))}\n.fh-v20 .focus-visual .trace{min-height:calc(120px*var(--s))}\n.fh-v20 .focus-visual .s1-wave .mod-b,.fh-v20 .focus-visual .s-m54 .mod-b{flex-direction:column;align-items:stretch}\n.fh-v20 .focus-visual .s-m54 .m54-left{width:auto}\n.fh-v20 .focus-visual .s-m54 .m54-counts{justify-content:space-between}\n.fh-v20 .focus-visual .m54-counts div{text-align:left}\n.fh-v20 .focus-visual .hier-stack{gap:calc(9px*var(--s))}\n.fh-v20 .focus-visual .hier-layer{flex:1;min-height:calc(52px*var(--s))}\n.fh-v20 .focus-visual .hold-wrap .ring{width:calc(120px*var(--s));height:calc(120px*var(--s))}\n.fh-v20 .focus-visual .hold-info .k{font-size:calc(11px*var(--s))}\n.fh-v20 .focus-visual .hold-info .k small{font-size:calc(7.6px*var(--s))}\n.fh-v20 .focus-visual .hold-info .bigv{font-size:calc(46px*var(--s));margin:calc(5px*var(--s)) 0 calc(7px*var(--s))}\n.fh-v20 .focus-visual .hold-info .cap-mono{font-size:calc(8.6px*var(--s))}\n.fh-v20 .focus-visual .ms-ring{width:calc(184px*var(--s));height:calc(184px*var(--s))}\n.fh-v20 .focus-visual .ms-ring .ring-c b{font-size:calc(26px*var(--s))}\n.fh-v20 .focus-visual .ms-ring .ring-c span{font-size:calc(8px*var(--s))}\n.fh-v20 .focus-visual .ms-lab{font-size:calc(10px*var(--s))}\n.fh-v20 .focus-visual .ms-lab small{font-size:calc(7.4px*var(--s))}\n.fh-v20 .focus-visual .ms-n .bigv{font-size:calc(46px*var(--s))}\n.fh-v20 .focus-visual .ms-n .ms-of{font-size:calc(14px*var(--s))}\n.fh-v20 .focus-visual .ms-grid i{height:calc(14px*var(--s))}\n.fh-v20 .focus-visual .ms-cards{gap:calc(7px*var(--s))}\n.fh-v20 .focus-visual .ms-cards .subcap{font-size:calc(10px*var(--s))}\n.fh-v20 .focus-visual .drive-row .lbar{height:calc(9px*var(--s))}\n.fh-v20 .focus-visual .faders{align-items:center;padding-top:0}\n.fh-v20 .focus-visual .fader{gap:calc(8px*var(--s))}\n.fh-v20 .focus-visual .fader .fv{font-size:calc(13px*var(--s))}\n.fh-v20 .focus-visual .fader .fk{font-size:calc(9px*var(--s))}\n.fh-v20 .focus-visual .fader-track{width:calc(32px*var(--s));height:clamp(calc(150px*var(--s)),32vh,calc(310px*var(--s)))}\n.fh-v20 .focus-visual .tubes{min-height:calc(150px*var(--s))}\n.fh-v20 .focus-visual .tube{height:calc(140px*var(--s))}\n.fh-v20 .focus-visual .ac-plot{min-height:calc(230px*var(--s))}\n.fh-v20 .focus-visual .constel-box{min-height:calc(260px*var(--s))}\n.fh-v20 .focus-visual .att-orbit{width:calc(150px*var(--s));height:calc(150px*var(--s))}\n.fh-v20 .focus-visual .trait-svg{max-height:calc(190px*var(--s))}\n.fh-v20 .focus-spec{position:relative;min-width:0;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:rgba(96,170,225,.35) transparent;\r\n  border:1px solid rgba(96,175,235,.23);background:linear-gradient(180deg,rgba(8,22,40,.82),rgba(4,12,24,.66));\r\n  padding:calc(13px*var(--s)) calc(14px*var(--s));animation:modIn .55s cubic-bezier(.16,1,.3,1) both;animation-delay:.12s}\n.fh-v20 .focus-spec::before,.fh-v20 .focus-spec::after{content:\"\";position:absolute;width:calc(8px*var(--s));height:calc(8px*var(--s));pointer-events:none;border-color:color-mix(in srgb,var(--mc) 70%,#8fe0ff 30%)}\n.fh-v20 .focus-spec::before{left:-1px;top:-1px;border-left:1px solid;border-top:1px solid}\n.fh-v20 .focus-spec::after{right:-1px;bottom:-1px;border-right:1px solid;border-bottom:1px solid}\n.fh-v20 .fs-tag{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.8px*var(--s));letter-spacing:.17em;color:var(--mc);margin-bottom:calc(4px*var(--s));line-height:1.4}\n.fh-v20 .fs-title{font-size:calc(17px*var(--s));font-weight:500;letter-spacing:.07em;color:#f4fbff;line-height:1.3}\n.fh-v20 .fs-desc{font-size:calc(9px*var(--s));line-height:1.68;color:#a9c4d8;margin:calc(6px*var(--s)) 0 calc(9px*var(--s));letter-spacing:.02em}\n.fh-v20 .fs-h{display:flex;align-items:center;gap:calc(6px*var(--s));font-size:calc(8px*var(--s));font-weight:500;letter-spacing:.12em;color:#bfdaee;margin:calc(9px*var(--s)) 0 calc(5px*var(--s))}\n.fh-v20 .fs-h::before{content:\"\";width:calc(3px*var(--s));height:calc(9px*var(--s));background:var(--mc)}\n.fh-v20 .fs-h small{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.2px*var(--s));letter-spacing:.14em;color:rgba(130,180,215,.6);font-weight:400;margin-left:auto}\n.fh-v20 .fs-formula{display:flex;flex-direction:column;gap:calc(3px*var(--s))}\n.fh-v20 .fs-fx{font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-size:calc(7.7px*var(--s));line-height:1.55;color:#d4e8f7;\r\n  border-left:1px solid color-mix(in srgb,var(--mc) 46%,transparent);padding:calc(2px*var(--s)) calc(6px*var(--s));\r\n  background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 6%,transparent),transparent 85%);word-break:break-word}\n.fh-v20 .fs-fx b{color:var(--mc);font-weight:500;margin-right:calc(4px*var(--s))}\n.fh-v20 .fs-note{font-size:calc(7.8px*var(--s));line-height:1.55;color:#8da9bd;margin-top:calc(5px*var(--s))}\n.fh-v20 .fs-chips{display:flex;flex-wrap:wrap;gap:calc(4px*var(--s))}\n.fh-v20 .fs-chips span{font-size:calc(7px*var(--s));padding:calc(2px*var(--s)) calc(5px*var(--s));border:1px solid rgba(120,180,225,.18);color:#9cb8ce;background:rgba(6,14,24,.5)}\n.fh-v20 .fs-flow{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.15fr) minmax(0,.95fr);gap:calc(5px*var(--s))}\n.fh-v20 .fs-flow-col{min-width:0;display:flex;flex-direction:column;gap:calc(3px*var(--s))}\n.fh-v20 .fs-flow-h{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6px*var(--s));letter-spacing:.16em;color:rgba(130,180,215,.6);margin-bottom:calc(1px*var(--s))}\n.fh-v20 .fs-node{font-size:calc(7.4px*var(--s));line-height:1.45;color:#c0d8e9;border:1px solid rgba(100,170,225,.16);background:rgba(5,13,24,.52);padding:calc(3px*var(--s)) calc(5px*var(--s));word-break:break-word}\n.fh-v20 .fs-node.step{border-color:color-mix(in srgb,var(--mc) 34%,rgba(100,170,225,.15));background:linear-gradient(90deg,rgba(8,18,30,.8),color-mix(in srgb,var(--mc) 7%,transparent));color:#ddeef9}\n.fh-v20 .fs-node.step i{font-style:normal;font-family:Bahnschrift,Consolas,monospace;color:var(--mc);margin-right:calc(3px*var(--s));font-size:calc(6.4px*var(--s))}\n.fh-v20 .fs-node.out{border-color:color-mix(in srgb,var(--mc) 34%,transparent)}\n.fh-v20 .fs-ev{display:flex;flex-wrap:wrap;gap:calc(4px*var(--s))}\n.fh-v20 .fs-ev span{font-family:Bahnschrift,Consolas,monospace;font-size:calc(7px*var(--s));color:#91aec4;border:1px solid rgba(120,180,225,.16);padding:calc(2px*var(--s)) calc(5px*var(--s))}\n.fh-v20 .fs-ev b{color:var(--mc);font-weight:500;margin-left:calc(3px*var(--s))}\n.fh-v20 .fs-log{display:flex;flex-direction:column;gap:calc(3px*var(--s))}\n.fh-v20 .fs-log-line{display:flex;gap:calc(6px*var(--s));font-size:calc(7.4px*var(--s));line-height:1.45;color:#9fbcd2;border-left:1px solid rgba(96,170,225,.24);padding-left:calc(6px*var(--s))}\n.fh-v20 .fs-log-line b{font-family:Bahnschrift,Consolas,monospace;font-size:calc(6.6px*var(--s));color:var(--mc);font-weight:400;flex:none}\n.fh-v20 .fs-empty{font-size:calc(7.6px*var(--s));color:rgba(130,165,195,.6);line-height:1.5}\n.fh-v20 .rotate-hint{position:fixed;inset:0;z-index:60;display:none;place-items:center;background:#04080c;color:#8fa9bb;font-size:14px;letter-spacing:.2em;text-align:center;line-height:2}\n@media (orientation:portrait) and (max-width:900px){.fh-v20 .rotate-hint{display:grid}\n}\n.fh-v20 #toast{position:fixed;z-index:70;left:50%;bottom:calc(64px*var(--s));transform:translateX(-50%) translateY(10px);\r\n  background:rgba(12,22,30,.95);border:1px solid rgba(142,184,212,.34);color:#d6e6f2;\r\n  padding:calc(9px*var(--s)) calc(15px*var(--s));font-size:calc(12px*var(--s));letter-spacing:.04em;\r\n  opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:80vw;text-align:center}\n.fh-v20 #toast.on{opacity:1;transform:translateX(-50%) translateY(0)}\n@media (max-width:1280px){.fh-v20 .dt-brand p{display:none}\n.fh-v20 .dt-subject span:first-child{display:none}\n.fh-v20 .dt-top{gap:calc(10px*var(--s))}\n.fh-v20 .dh-tag{display:none}\n.fh-v20 .s1-stat .s1-big{font-size:calc(47px*var(--s))}\n.fh-v20 .s1-wave-big{font-size:calc(36px*var(--s))}\n.fh-v20 .ig-state{font-size:calc(21px*var(--s))}\n.fh-v20 .ig-visual{width:calc(110px*var(--s));height:calc(110px*var(--s))}\n.fh-v20 .ms-ring{width:calc(110px*var(--s));height:calc(110px*var(--s))}\n}\n@media (max-width:1040px){.fh-v20 .dt-wrap{grid-template-columns:minmax(290px,35vw) minmax(0,1fr);gap:calc(8px*var(--s));padding-left:calc(12px*var(--s));padding-right:calc(12px*var(--s))}\n.fh-v20 .dt-actions .fsbtn{padding-left:calc(5px*var(--s));padding-right:calc(5px*var(--s))}\n.fh-v20 .dt-state{display:none}\n.fh-v20 .focus-grid{grid-template-columns:1fr;grid-template-rows:minmax(calc(300px*var(--s)),1fr) auto}\n.fh-v20 .focus-spec{max-height:calc(280px*var(--s))}\n}\n@media (max-height:760px){.fh-v20 .holo-bottom{bottom:calc(22px*var(--s))}\n.fh-v20 .holo-foot{display:none}\n.fh-v20 .holo-pedestal{top:calc(100% - 82px*var(--s))}\n.fh-v20 .dash-grid{min-height:calc(520px*var(--s))}\n}\n.fh-v20 .scan{display:none !important}\n.fh-v20.detail-open #ringCap,.fh-v20.dt-closing #ringCap{opacity:0 !important}\n.fh-v20 .sys-card{position:absolute;z-index:5;display:block;margin:0;padding:0;border:0;outline:none;background:none;\r\n  cursor:pointer;pointer-events:auto;color:inherit;font-family:inherit;text-align:left;\r\n  transform:translate(-50%,-50%);-webkit-tap-highlight-color:transparent}\n.fh-v20 .sys-card[data-side=\"right\"]{--poly:polygon(0 50%,40px 0,100% 0,calc(100% - 14px) 100%,40px 100%)}\n.fh-v20 .sys-card[data-side=\"left\"]{--poly:polygon(100% 50%,calc(100% - 40px) 0,0 0,14px 100%,calc(100% - 40px) 100%)}\n.fh-v20 .sys-card[data-side=\"top\"]{--poly:polygon(22px 0,calc(100% - 22px) 0,100% 26%,100% 68%,50% 100%,0 68%,0 26%)}\n.fh-v20 .sc-frame{position:absolute;inset:0;z-index:0;clip-path:var(--poly);\r\n  -webkit-backdrop-filter:blur(17px) saturate(135%);backdrop-filter:blur(17px) saturate(135%);\r\n  transition:filter .32s ease}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-frame{\r\n  background:\r\n    radial-gradient(100% 165% at 100% 50%, rgba(var(--c-rgb),.27) 0%, rgba(var(--c-rgb),.065) 44%, transparent 70%),\r\n    linear-gradient(90deg, rgba(12,27,45,.05) 0%, rgba(12,27,45,.44) 24%, rgba(8,20,35,.63) 66%, rgba(5,14,26,.80) 100%)}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-frame{\r\n  background:\r\n    radial-gradient(100% 165% at 0% 50%, rgba(var(--c-rgb),.27) 0%, rgba(var(--c-rgb),.065) 44%, transparent 70%),\r\n    linear-gradient(270deg, rgba(12,27,45,.05) 0%, rgba(12,27,45,.44) 24%, rgba(8,20,35,.63) 66%, rgba(5,14,26,.80) 100%)}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-frame{\r\n  background:\r\n    radial-gradient(130% 140% at 50% 0%, rgba(var(--c-rgb),.29) 0%, rgba(var(--c-rgb),.075) 46%, transparent 72%),\r\n    linear-gradient(180deg, rgba(10,24,42,.76) 0%, rgba(8,20,35,.58) 56%, rgba(6,16,30,.32) 100%)}\n.fh-v20 .sc-frame::after{content:\"\";position:absolute;inset:0;z-index:2;padding:1.15px;pointer-events:none;clip-path:var(--poly);\r\n  background:linear-gradient(135deg,\r\n    rgba(255,255,255,.62) 0%,\r\n    color-mix(in srgb,var(--c) 72%,rgba(255,255,255,.25)) 24%,\r\n    rgba(255,255,255,.22) 48%,\r\n    color-mix(in srgb,var(--c) 78%,rgba(255,255,255,.12)) 76%,\r\n    rgba(255,255,255,.54) 100%);\r\n  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);\r\n  -webkit-mask-composite:xor;mask-composite:exclude;\r\n  transition:filter .3s ease}\n.fh-v20 .sc-flash{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;clip-path:var(--poly);mix-blend-mode:screen}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-flash{background:radial-gradient(78% 165% at 6% 50%, rgba(var(--c-rgb),.96) 0%, rgba(var(--c-rgb),.34) 38%, transparent 72%)}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-flash{background:radial-gradient(78% 165% at 94% 50%, rgba(var(--c-rgb),.96) 0%, rgba(var(--c-rgb),.34) 38%, transparent 72%)}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-flash{background:radial-gradient(125% 82% at 50% 94%, rgba(var(--c-rgb),.96) 0%, rgba(var(--c-rgb),.34) 40%, transparent 74%)}\n.fh-v20 .sc-edge{position:absolute;z-index:4;pointer-events:none;width:7px;height:7px;transform:rotate(45deg);\r\n  background:linear-gradient(135deg,#fff 0%,var(--c) 55%,color-mix(in srgb,var(--c) 50%,#000) 100%);\r\n  box-shadow:0 0 10px var(--c),0 0 22px color-mix(in srgb,var(--c) 55%,transparent);opacity:.92}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-edge{left:2px;top:50%;margin-top:-3.5px}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-edge{right:2px;top:50%;margin-top:-3.5px}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-edge{left:50%;bottom:4px;margin-left:-3.5px}\n.fh-v20 .sc-in{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:center;width:100%;height:100%;\r\n  pointer-events:none;will-change:transform}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-in{align-items:flex-start;text-align:left;padding:0 22px 0 58px}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-in{align-items:flex-end;text-align:right;padding:0 58px 0 22px}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-in{align-items:center;text-align:center;padding:7px 44px 22px 44px}\n.fh-v20 .sc-code{position:absolute;z-index:0;top:50%;transform:translateY(-50%);pointer-events:none;\r\n  font-family:Bahnschrift,\"Arial Narrow\",\"Microsoft YaHei\",sans-serif;font-weight:700;line-height:.8;letter-spacing:-.02em;\r\n  font-size:clamp(46px,4.45vw,66px);color:rgba(232,246,255,.026);\r\n  -webkit-text-stroke:1.15px color-mix(in srgb,var(--c) 50%,rgba(255,255,255,.24));\r\n  text-shadow:0 0 22px color-mix(in srgb,var(--c) 20%,transparent);\r\n  transition:-webkit-text-stroke-color .3s ease}\n.fh-v20 .sys-card[data-len=\"long\"] .sc-code{-webkit-text-stroke-color:color-mix(in srgb,var(--c) 42%,rgba(255,255,255,.18))}\n.fh-v20 .sys-card[data-side=\"right\"][data-len=\"long\"] .sc-code,.fh-v20 .sys-card[data-side=\"top\"][data-len=\"long\"] .sc-code{transform:translateY(-50%) scale(.82);transform-origin:right center}\n.fh-v20 .sys-card[data-side=\"left\"][data-len=\"long\"] .sc-code{transform:translateY(-50%) scale(.82);transform-origin:left center}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-code{right:15px}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-code{left:15px}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-code{right:24px;font-size:clamp(42px,4.0vw,58px)}\n.fh-v20 .sc-copy{position:relative;z-index:1;display:flex;flex-direction:column;min-width:0;\r\n  gap:clamp(2px,.34vh,4px)}\n.fh-v20 .sys-card[data-side=\"right\"] .sc-copy{align-items:flex-start}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-copy{align-items:flex-end}\n.fh-v20 .sys-card[data-side=\"top\"] .sc-copy{align-items:center}\n.fh-v20 .sc-kicker{display:flex;align-items:center;gap:6px;white-space:nowrap;line-height:1;\r\n  font-size:clamp(5.9px,.50vw,7.4px);letter-spacing:.22em;color:rgba(170,207,232,.66)}\n.fh-v20 .sc-kicker i{display:block;flex:none;width:13px;height:1px;background:linear-gradient(90deg,var(--c),rgba(255,255,255,.62));\r\n  box-shadow:0 0 8px var(--c);opacity:.9}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-kicker{flex-direction:row-reverse}\n.fh-v20 .sc-name{display:block;white-space:nowrap;font-weight:700;line-height:1.1;letter-spacing:.09em;\r\n  font-size:clamp(18px,1.47vw,23px);color:#f6fcff;\r\n  text-shadow:0 0 16px color-mix(in srgb,var(--c) 44%,transparent),0 1px 2px rgba(0,0,0,.86);\r\n  transition:text-shadow .3s ease}\n.fh-v20 .sys-card[data-len=\"long\"] .sc-name{font-size:clamp(16px,1.40vw,20.5px);letter-spacing:.055em}\n.fh-v20 .sc-meta{display:flex;align-items:center;gap:6px;white-space:nowrap;line-height:1;\r\n  font-size:clamp(5.9px,.49vw,7.1px);letter-spacing:.16em;color:rgba(160,198,224,.52)}\n.fh-v20 .sys-card[data-side=\"left\"] .sc-meta{flex-direction:row-reverse}\n.fh-v20 .sc-live{display:inline-flex;align-items:center;gap:4px;letter-spacing:.17em;\r\n  color:color-mix(in srgb,var(--c) 72%,#fff 28%)}\n.fh-v20 .sc-live i{width:4px;height:4px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);flex:none}\n.fh-v20 .sc-live.off{color:rgba(165,188,206,.56)}\n.fh-v20 .sc-live.off i{background:rgba(165,188,206,.56);box-shadow:none}\n.fh-v20 .sc-sep{opacity:.26}\n.fh-v20 .sc-cnt{letter-spacing:.10em}\n.fh-v20 .sys-card:hover .sc-frame,.fh-v20 .sys-card:focus-visible .sc-frame{filter:brightness(1.20) saturate(1.24)}\n.fh-v20 .sys-card:hover .sc-frame::after,.fh-v20 .sys-card:focus-visible .sc-frame::after{filter:brightness(1.45)}\n.fh-v20 .sys-card:hover .sc-name,.fh-v20 .sys-card:focus-visible .sc-name{\r\n  text-shadow:0 0 24px color-mix(in srgb,var(--c) 92%,transparent),0 1px 2px rgba(0,0,0,.86)}\n.fh-v20 .sys-card:hover .sc-code,.fh-v20 .sys-card:focus-visible .sc-code{-webkit-text-stroke-color:color-mix(in srgb,var(--c) 66%,#fff 34%)}\n.fh-v20 .sys-card:hover .sc-edge,.fh-v20 .sys-card:focus-visible .sc-edge{box-shadow:0 0 14px #fff,0 0 26px var(--c)}\n.fh-v20 .sys-card:focus-visible .sc-frame{filter:brightness(1.32) saturate(1.3)}\n.fh-v20 .ring-cap{position:absolute;left:50%;bottom:calc(15px*var(--s));z-index:6;transform:translate(-50%,6px);\r\n  display:flex;align-items:center;gap:calc(8px*var(--s));padding:calc(4px*var(--s)) calc(12px*var(--s));\r\n  border:1px solid color-mix(in srgb,var(--c,#79D7FF) 42%,transparent);\r\n  background:linear-gradient(180deg,rgba(7,19,33,.82),rgba(4,11,21,.78));\r\n  box-shadow:0 0 calc(20px*var(--s)) color-mix(in srgb,var(--c,#79D7FF) 18%,transparent),inset 0 0 0 1px rgba(255,255,255,.035);\r\n  color:#e9f5ff;font-size:calc(8.4px*var(--s));letter-spacing:.12em;white-space:nowrap;pointer-events:none;\r\n  opacity:0;transition:opacity .25s ease,transform .32s cubic-bezier(.16,1,.3,1)}\n.fh-v20 .ring-cap.on{opacity:1;transform:translate(-50%,0)}\n.fh-v20 .ring-cap i{width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;background:var(--c,#79D7FF);\r\n  box-shadow:0 0 calc(8px*var(--s)) var(--c,#79D7FF);flex:none}\n.fh-v20 .ring-cap b{font-weight:600;letter-spacing:.16em;color:#f3faff}\n.fh-v20 .ring-cap em{font-style:normal;color:var(--c,#79D7FF);letter-spacing:.14em}\n.fh-v20 .ring-cap span{opacity:.62;letter-spacing:.10em}\n.fh-v20 .dt-layer{transition:opacity .46s ease .04s,visibility 0s linear .5s}\n.fh-v20 .dt-layer.on{transition:opacity .5s ease .04s,visibility 0s}\n.fh-v20 .dt-main{animation:dtMainIn .62s cubic-bezier(.16,1,.3,1) both;animation-delay:.16s}\n@keyframes dtMainIn{from{opacity:0;transform:translateY(10px) scale(.992)}to{opacity:1;transform:none}}\n.fh-v20 .dt-holo .holo-call.tr{right:2.2%;top:17.5%;width:25%}\n.fh-v20 .dt-holo .holo-call.lm{left:2.6%;top:37.5%;width:20%}\n.fh-v20 .dt-holo .holo-call.rl{right:2.2%;top:55.5%;width:23%}\n.fh-v20 .dt-holo .holo-call.tr{text-align:left}\n.fh-v20 .dt-holo .holo-pedestal{left:45.5%}\n.fh-v20.detail-open .fog,.fh-v20.dt-closing .fog{display:none}\n.fh-v20 .pet-shadow{pointer-events:none}\n.fh-v20 .sys-node{position:absolute;width:calc(76px*var(--s));height:calc(84px*var(--s));padding:0;border:0;background:none;cursor:pointer;\r\n  color:#eaf6ff;z-index:5;overflow:visible;pointer-events:auto;\r\n  --hex:polygon(50% 0,100% 27%,100% 73%,50% 100%,0 73%,0 27%);\r\n  -webkit-tap-highlight-color:transparent;outline:none}\n.fh-v20 .sn-body{position:absolute;inset:0;display:grid;place-items:center;will-change:transform;\r\n  animation:snIn .78s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i,0)*65ms + 180ms)}\n@keyframes snIn{from{opacity:0;transform:translateY(10px) scale(.84);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}\n.fh-v20 .sn-plate{position:absolute;inset:0;clip-path:var(--hex);\r\n  background:\r\n    radial-gradient(115% 105% at 50% 0%, rgba(var(--c-rgb),.28) 0%, rgba(var(--c-rgb),.07) 42%, transparent 68%),\r\n    linear-gradient(168deg, rgba(17,38,64,.82) 0%, rgba(6,16,31,.80) 55%, rgba(4,11,23,.86) 100%);\r\n  -webkit-backdrop-filter:blur(16px) saturate(135%);backdrop-filter:blur(16px) saturate(135%);\r\n  box-shadow:inset 0 0 calc(20px*var(--s)) rgba(var(--c-rgb),.10);\r\n  transition:filter .28s ease,background .28s ease}\n.fh-v20 .sn-plate::before{content:\"\";position:absolute;inset:0;pointer-events:none;\r\n  background:linear-gradient(155deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.04) 26%,transparent 48%);opacity:.72}\n.fh-v20 .sn-plate::after{content:\"\";position:absolute;left:50%;top:50%;width:70%;height:70%;transform:translate(-50%,-50%);\r\n  background:radial-gradient(circle, rgba(var(--c-rgb),.34) 0%, transparent 70%);filter:blur(10px);opacity:.75;pointer-events:none}\n.fh-v20 .sn-guard{position:absolute;inset:0;width:100%;height:100%;z-index:3;overflow:visible;color:var(--c);\r\n  filter:drop-shadow(0 0 calc(5px*var(--s)) rgba(var(--c-rgb),.62));pointer-events:none;transition:filter .28s ease,opacity .28s}\n.fh-v20 .sn-ico{position:relative;z-index:2;width:52%;height:52%;display:grid;place-items:center;color:color-mix(in srgb,var(--c) 48%,#ffffff 52%);\r\n  filter:drop-shadow(0 0 calc(8px*var(--s)) rgba(var(--c-rgb),.68));transition:transform .34s cubic-bezier(.16,1,.3,1),filter .28s ease,color .28s ease}\n.fh-v20 .sn-svg{width:100%;height:100%;display:block;overflow:visible}\n.fh-v20 .sn-flash{position:absolute;inset:-4%;z-index:4;opacity:0;pointer-events:none;clip-path:var(--hex);\r\n  background:radial-gradient(circle at 50% 50%, #ffffff 0%, rgba(var(--c-rgb),.92) 26%, rgba(var(--c-rgb),.26) 55%, transparent 74%);\r\n  mix-blend-mode:screen}\n.fh-v20 .sn-idx{position:absolute;z-index:5;left:calc(-7px*var(--s));top:19%;display:inline-flex;align-items:center;gap:calc(3px*var(--s));\r\n  padding:calc(1.5px*var(--s)) calc(5px*var(--s));font-size:calc(6.2px*var(--s));line-height:1.25;letter-spacing:.09em;font-weight:600;\r\n  color:#f4fbff;background:rgba(3,11,21,.92);border:1px solid color-mix(in srgb,var(--c) 58%,transparent);\r\n  clip-path:polygon(0 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%);\r\n  box-shadow:0 0 calc(10px*var(--s)) rgba(var(--c-rgb),.30);pointer-events:none;text-shadow:0 0 calc(8px*var(--s)) rgba(var(--c-rgb),.75)}\n.fh-v20 .sn-idx i{width:calc(3.6px*var(--s));height:calc(3.6px*var(--s));border-radius:50%;background:var(--c);box-shadow:0 0 calc(6px*var(--s)) var(--c);flex:none}\n.fh-v20 .sn-idx i.off{background:rgba(150,173,192,.6);box-shadow:none}\n.fh-v20 .sn-label{position:absolute;left:50%;top:calc(100% + 6px*var(--s));transform:translateX(-50%);z-index:5;\r\n  display:flex;flex-direction:column;align-items:center;gap:calc(1.5px*var(--s));white-space:nowrap;pointer-events:auto;text-align:center}\n.fh-v20 .sn-name{display:inline-flex;align-items:baseline;gap:.42em;font-size:calc(12.6px*var(--s));font-weight:600;letter-spacing:.11em;line-height:1.2;\r\n  color:#eef8ff;text-shadow:0 calc(1px*var(--s)) calc(3px*var(--s)) rgba(0,0,0,.92),0 0 calc(14px*var(--s)) rgba(var(--c-rgb),.42);transition:color .25s,text-shadow .25s}\n.fh-v20 .sn-name b{font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-size:.76em;font-weight:600;letter-spacing:.08em;\r\n  color:color-mix(in srgb,var(--c) 68%,#ffffff 32%)}\n.fh-v20 .sn-en{font-size:calc(5.4px*var(--s));letter-spacing:.16em;line-height:1.2;color:rgba(150,192,224,.68);text-shadow:0 1px 2px rgba(0,0,0,.85)}\n.fh-v20 .sys-node:hover .sn-plate,.fh-v20 .sys-node:focus-visible .sn-plate{filter:brightness(1.2) saturate(1.2)}\n.fh-v20 .sys-node:hover .sn-guard,.fh-v20 .sys-node:focus-visible .sn-guard{filter:drop-shadow(0 0 calc(8px*var(--s)) rgba(var(--c-rgb),.95)) brightness(1.3)}\n.fh-v20 .sys-node:hover .sn-ico,.fh-v20 .sys-node:focus-visible .sn-ico{transform:scale(1.10);color:#fff;filter:drop-shadow(0 0 calc(11px*var(--s)) rgba(var(--c-rgb),.95))}\n.fh-v20 .sys-node:hover .sn-name,.fh-v20 .sys-node:focus-visible .sn-name{color:#fff;text-shadow:0 0 calc(18px*var(--s)) rgba(var(--c-rgb),.9),0 1px 3px rgba(0,0,0,.92)}\n.fh-v20 .dt-layer{background:\r\n  radial-gradient(ellipse 68% 58% at 24% 46%, rgba(24,82,152,.30) 0%, rgba(10,28,55,.10) 58%, transparent 100%),\r\n  radial-gradient(ellipse 58% 60% at 82% 48%, color-mix(in srgb,var(--sc,#58c9ff) 11%,transparent) 0%, transparent 72%),\r\n  linear-gradient(180deg, rgba(3,9,18,.988) 0%, rgba(4,13,26,.988) 52%, rgba(2,7,14,.994) 100%)}\n.fh-v20 .dt-layer::before{opacity:.62;\r\n  background-image:\r\n    radial-gradient(circle at 50% 50%, transparent 0 38%, rgba(2,6,12,.42) 100%),\r\n    radial-gradient(rgba(122,195,255,.16) 1px, transparent 1.4px);\r\n  background-size:100% 100%, calc(26px*var(--s)) calc(26px*var(--s));\r\n  background-position:center, calc(13px*var(--s)) calc(13px*var(--s));\r\n  -webkit-mask:radial-gradient(ellipse 74% 78% at 50% 50%, #000 0%, rgba(0,0,0,.42) 68%, transparent 100%);\r\n  mask:radial-gradient(ellipse 74% 78% at 50% 50%, #000 0%, rgba(0,0,0,.42) 68%, transparent 100%)}\n.fh-v20 .dt-top{background:linear-gradient(180deg, rgba(6,23,46,.97) 0%, rgba(4,14,29,.76) 100%);\r\n  border-bottom:1px solid color-mix(in srgb,var(--sc,#58c9ff) 38%, rgba(88,201,255,.16));\r\n  box-shadow:0 1px 0 rgba(140,220,255,.10), 0 14px 34px rgba(0,0,0,.30)}\n.fh-v20 .dt-top::after{content:\"\";position:absolute;left:0;bottom:-1px;height:1px;width:34%;pointer-events:none;\r\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--sc,#58c9ff) 82%,#fff 18%),transparent);\r\n  filter:drop-shadow(0 0 5px color-mix(in srgb,var(--sc,#58c9ff) 70%,transparent));\r\n  animation:dtTopLine 8s ease-in-out infinite}\n@keyframes dtTopLine{0%,100%{transform:translateX(-30%);opacity:.18}50%{transform:translateX(220%);opacity:.95}}\n.fh-v20 .dt-main{position:relative;isolation:isolate}\n.fh-v20 .dt-main::before{content:\"\";position:absolute;inset:calc(-10px*var(--s)) calc(-8px*var(--s));z-index:0;pointer-events:none;\r\n  background:\r\n    radial-gradient(48% 46% at 10% 8%, color-mix(in srgb,var(--sc,#58c9ff) 15%,transparent) 0%, transparent 68%),\r\n    radial-gradient(46% 52% at 94% 92%, rgba(58,136,236,.17) 0%, transparent 70%),\r\n    linear-gradient(180deg, rgba(7,21,40,.62), rgba(4,12,25,.46));\r\n  animation:dtAurora 13s ease-in-out infinite alternate}\n@keyframes dtAurora{0%{opacity:.65;transform:scale(.985) translate3d(-.4%,-.3%,0)}100%{opacity:1;transform:scale(1.015) translate3d(.4%,.4%,0)}}\n.fh-v20 .dt-main::after{content:\"\";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.9;mix-blend-mode:screen;\r\n  background:linear-gradient(112deg, transparent 40%, rgba(140,206,255,.045) 48.4%, rgba(196,236,255,.105) 50%, rgba(140,206,255,.045) 51.6%, transparent 60%);\r\n  background-size:250% 100%;animation:dtMainSheen 12s linear infinite}\n@keyframes dtMainSheen{0%{background-position:135% 0}55%,100%{background-position:-135% 0}}\n.fh-v20 .dt-main>.dash-head,.fh-v20 .dt-main>.dash-body{position:relative;z-index:1}\n.fh-v20 .dt-holo{border-color:color-mix(in srgb,var(--sc,#58c9ff) 34%, rgba(88,184,255,.20));\r\n  background:\r\n    radial-gradient(ellipse 60% 48% at 45.5% 49%, color-mix(in srgb,var(--sc,#58c9ff) 15%, rgba(29,94,170,.22)) 0%, rgba(8,28,54,.10) 66%, transparent 100%),\r\n    linear-gradient(180deg, rgba(7,25,54,.66) 0%, rgba(3,11,24,.52) 100%);\r\n  box-shadow:inset 0 0 calc(82px*var(--s)) rgba(40,120,220,.15), inset 0 1px 0 rgba(170,225,255,.10), 0 0 calc(26px*var(--s)) rgba(0,0,0,.28)}\n.fh-v20 .dt-holo::before,.fh-v20 .dt-holo::after{width:calc(20px*var(--s));height:calc(20px*var(--s));filter:drop-shadow(0 0 calc(6px*var(--s)) rgba(100,210,255,.72))}\n.fh-v20 .holo-grid{opacity:.46;background-size:calc(30px*var(--s)) calc(30px*var(--s));\r\n  -webkit-mask:radial-gradient(ellipse 86% 82% at 50% 48%, #000 0%, rgba(0,0,0,.55) 62%, transparent 100%);\r\n  mask:radial-gradient(ellipse 86% 82% at 50% 48%, #000 0%, rgba(0,0,0,.55) 62%, transparent 100%);\r\n  animation:holoGridPan 26s linear infinite}\n@keyframes holoGridPan{from{background-position:0 0}to{background-position:calc(30px*var(--s)) calc(30px*var(--s))}}\n.fh-v20 .holo-orbit{position:absolute;left:45.5%;top:47.5%;width:min(78%, calc(430px*var(--s)));aspect-ratio:1;z-index:1;pointer-events:none;border-radius:50%;\r\n  transform:translate(-50%,-50%);\r\n  background:conic-gradient(from 0deg, transparent 0 22deg, rgba(128,218,255,.52) 42deg, rgba(128,218,255,.10) 60deg, transparent 82deg 188deg, rgba(128,218,255,.34) 218deg, transparent 248deg 360deg);\r\n  -webkit-mask:radial-gradient(farthest-side,transparent 61%,#000 62%,#000 72%,transparent 73%,transparent 81%,#000 82%,#000 85%,transparent 86%);\r\n  mask:radial-gradient(farthest-side,transparent 61%,#000 62%,#000 72%,transparent 73%,transparent 81%,#000 82%,#000 85%,transparent 86%);\r\n  opacity:.72;filter:drop-shadow(0 0 calc(6px*var(--s)) rgba(80,190,255,.45));\r\n  animation:holoOrbitSpin 26s linear infinite}\n.fh-v20 .holo-orbit.o2{width:min(94%, calc(540px*var(--s)));top:49.5%;opacity:.46;\r\n  background:conic-gradient(from 90deg, transparent 0 150deg, rgba(104,205,255,.36) 174deg, transparent 198deg 300deg, rgba(104,205,255,.24) 318deg, transparent 344deg 360deg);\r\n  animation:holoOrbitSpinR 40s linear infinite}\n@keyframes holoOrbitSpin{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}\n@keyframes holoOrbitSpinR{from{transform:translate(-50%,-50%) rotate(360deg)}to{transform:translate(-50%,-50%) rotate(0deg)}}\n.fh-v20 .holo-motes{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}\n.fh-v20 .holo-motes i{position:absolute;bottom:13%;width:calc(3px*var(--s));height:calc(3px*var(--s));border-radius:50%;background:#b9ebff;\r\n  box-shadow:0 0 calc(8px*var(--s)) #58c9ff,0 0 calc(16px*var(--s)) rgba(88,201,255,.45);opacity:0;\r\n  animation:holoMote 7.5s linear infinite}\n.fh-v20 .holo-motes i:nth-child(1){left:11%;--dx:16px;animation-duration:7.8s;animation-delay:.2s}\n.fh-v20 .holo-motes i:nth-child(2){left:23%;--dx:-12px;animation-duration:8.8s;animation-delay:1.9s;width:calc(2px*var(--s));height:calc(2px*var(--s))}\n.fh-v20 .holo-motes i:nth-child(3){left:34%;--dx:10px;animation-duration:6.6s;animation-delay:3.4s}\n.fh-v20 .holo-motes i:nth-child(4){left:46%;--dx:-18px;animation-duration:9.2s;animation-delay:.8s;width:calc(2.4px*var(--s));height:calc(2.4px*var(--s))}\n.fh-v20 .holo-motes i:nth-child(5){left:58%;--dx:14px;animation-duration:7.1s;animation-delay:4.6s}\n.fh-v20 .holo-motes i:nth-child(6){left:69%;--dx:-10px;animation-duration:8.4s;animation-delay:2.6s;width:calc(2px*var(--s));height:calc(2px*var(--s))}\n.fh-v20 .holo-motes i:nth-child(7){left:79%;--dx:12px;animation-duration:6.9s;animation-delay:5.2s}\n.fh-v20 .holo-motes i:nth-child(8){left:88%;--dx:-16px;animation-duration:9.6s;animation-delay:1.2s;width:calc(2.2px*var(--s));height:calc(2.2px*var(--s))}\n.fh-v20 .holo-motes i:nth-child(9){left:52%;--dx:20px;animation-duration:10.4s;animation-delay:6.2s;width:calc(2px*var(--s));height:calc(2px*var(--s))}\n@keyframes holoMote{0%{transform:translate3d(0,0,0) scale(.6);opacity:0}16%{opacity:.72}80%{opacity:.45}100%{transform:translate3d(var(--dx,10px), calc(-330px*var(--s)),0) scale(1.15);opacity:0}}\n.fh-v20 .holo-scan-line{height:15%;\r\n  background:linear-gradient(180deg,transparent 0%,rgba(74,176,255,.06) 40%,rgba(170,230,255,.12) 48%,rgba(215,246,255,.30) 50%,rgba(170,230,255,.12) 52%,rgba(74,176,255,.06) 60%,transparent 100%);\r\n  animation:holoScan 6.4s linear infinite}\n.fh-v20 .holo-pedestal{animation:pedBreath 5.6s ease-in-out infinite}\n@keyframes pedBreath{0%,100%{filter:drop-shadow(0 0 calc(8px*var(--s)) rgba(80,185,255,.30));opacity:.88}50%{filter:drop-shadow(0 0 calc(16px*var(--s)) rgba(118,214,255,.60));opacity:1}}\n.fh-v20 .holo-title b{text-shadow:0 0 calc(12px*var(--s)) rgba(100,200,255,.45)}\n.fh-v20 .holo-call{animation:holoIn .72s cubic-bezier(.16,1,.3,1) both;animation-delay:.30s}\n.fh-v20 .hc-zh{font-size:calc(11.4px*var(--s));text-shadow:0 0 calc(12px*var(--s)) rgba(94,190,255,.45),0 1px 2px rgba(0,0,0,.8)}\n.fh-v20 .hc-val{text-shadow:0 0 calc(14px*var(--s)) currentColor}\n.fh-v20 .holo-bottom{background:linear-gradient(180deg, rgba(5,19,38,.46), rgba(4,12,25,.20));padding:calc(7px*var(--s)) calc(8px*var(--s)) calc(6px*var(--s));\r\n  border-top:1px solid color-mix(in srgb,var(--sc,#58c9ff) 38%, rgba(88,190,255,.12));\r\n  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\n.fh-v20 .dash-head{min-height:calc(35px*var(--s));padding:calc(4px*var(--s)) calc(10px*var(--s)) calc(4px*var(--s)) calc(11px*var(--s));\r\n  gap:calc(10px*var(--s));\r\n  background:linear-gradient(90deg, rgba(8,25,46,.88) 0%, rgba(6,18,34,.62) 55%, rgba(5,14,27,.40) 100%);\r\n  border:1px solid rgba(100,175,235,.17);border-left:2px solid var(--sc,#58c9ff);\r\n  clip-path:polygon(0 0,100% 0,100% calc(100% - 9px*var(--s)),calc(100% - 9px*var(--s)) 100%,0 100%);\r\n  box-shadow:inset 0 0 calc(26px*var(--s)) color-mix(in srgb,var(--sc,#58c9ff) 8%,transparent)}\n.fh-v20 .dh-code{position:relative;font-size:calc(11px*var(--s));padding:calc(2px*var(--s)) calc(8px*var(--s));line-height:1.35;\r\n  color:#f2fbff;border:1px solid color-mix(in srgb,var(--sc,#58c9ff) 66%,transparent);\r\n  background:linear-gradient(180deg, color-mix(in srgb,var(--sc,#58c9ff) 34%,rgba(4,12,22,.8)), color-mix(in srgb,var(--sc,#58c9ff) 12%,rgba(4,12,22,.8)));\r\n  clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px);\r\n  text-shadow:0 0 calc(10px*var(--s)) var(--sc,#58c9ff);\r\n  filter:drop-shadow(0 0 calc(6px*var(--s)) color-mix(in srgb,var(--sc,#58c9ff) 45%,transparent))}\n.fh-v20 .dh-title h2{font-size:calc(16.5px*var(--s));font-weight:600;letter-spacing:.13em;color:#f5fbff;\r\n  text-shadow:0 0 calc(16px*var(--s)) color-mix(in srgb,var(--sc,#58c9ff) 48%,transparent)}\n.fh-v20 .dh-tag{font-size:calc(6.1px*var(--s));letter-spacing:.18em;color:rgba(150,200,236,.72)}\n.fh-v20 .sub-nav{gap:calc(4px*var(--s));row-gap:calc(3px*var(--s))}\n.fh-v20 .sn-chip{position:relative;padding:calc(3.4px*var(--s)) calc(7px*var(--s));\r\n  border:1px solid rgba(96,170,225,.20);\r\n  background:linear-gradient(180deg, rgba(10,28,50,.72), rgba(5,15,28,.62));\r\n  clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px);\r\n  transition:border-color .2s,color .2s,background .2s,filter .2s}\n.fh-v20 .sn-chip b{color:color-mix(in srgb,var(--sc,#58c9ff) 82%,#fff 18%)}\n.fh-v20 .sn-chip:hover{background:linear-gradient(180deg, color-mix(in srgb,var(--sc,#58c9ff) 12%,rgba(10,28,50,.8)), rgba(5,15,28,.7));\r\n  filter:drop-shadow(0 0 calc(5px*var(--s)) color-mix(in srgb,var(--sc,#58c9ff) 28%,transparent))}\n.fh-v20 .sn-chip.on{border-color:color-mix(in srgb,var(--sc,#58c9ff) 82%,transparent);color:#fff;\r\n  background:linear-gradient(180deg, color-mix(in srgb,var(--sc,#58c9ff) 32%,rgba(6,18,32,.9)), color-mix(in srgb,var(--sc,#58c9ff) 12%,rgba(5,15,28,.86)));\r\n  filter:drop-shadow(0 0 calc(8px*var(--s)) color-mix(in srgb,var(--sc,#58c9ff) 42%,transparent))}\n.fh-v20 .sn-chip.on::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:1px;background:#fff;opacity:.8;\r\n  box-shadow:0 0 calc(6px*var(--s)) var(--sc,#58c9ff);animation:chipLine 2.4s ease-in-out infinite}\n@keyframes chipLine{0%,100%{opacity:.35;transform:scaleX(.55)}50%{opacity:.95;transform:scaleX(1)}}\n.fh-v20 .dash-body{scrollbar-color:color-mix(in srgb,var(--sc,#58c9ff) 46%,transparent) transparent}\n.fh-v20 .dash-grid{position:relative;animation:dashStageIn .52s cubic-bezier(.16,1,.3,1) both}\n@keyframes dashStageIn{from{opacity:0;transform:translateY(9px) scale(.992);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}\n.fh-v20 .mod{position:relative;border:0;background:none;overflow:hidden;isolation:isolate;\r\n  clip-path:polygon(0 0,calc(100% - 14px*var(--s)) 0,100% calc(14px*var(--s)),100% 100%,calc(14px*var(--s)) 100%,0 calc(100% - 14px*var(--s)));\r\n  animation:modInV15 .72s cubic-bezier(.16,1,.3,1) both;animation-delay:calc(var(--i,0)*52ms + 55ms);\r\n  transition:filter .28s ease}\n.fh-v20 .mod::before,.fh-v20 .mod::after{display:none}\n@keyframes modInV15{0%{opacity:0;transform:translateY(16px) scale(.975);filter:blur(5px)}100%{opacity:1;transform:none;filter:none}}\n.fh-v20 .mod-fx{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;\r\n  background:\r\n    radial-gradient(105% 84% at 0% 0%, color-mix(in srgb,var(--mc) 19%,transparent) 0%, transparent 55%),\r\n    radial-gradient(84% 72% at 100% 100%, color-mix(in srgb,var(--mc) 10%,transparent) 0%, transparent 60%),\r\n    linear-gradient(158deg, rgba(12,33,60,.90) 0%, rgba(6,17,33,.88) 52%, rgba(4,11,23,.92) 100%);\r\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.07);\r\n  transition:filter .28s ease}\n.fh-v20 .mod-fx::before{content:\"\";position:absolute;inset:0;padding:1px;\r\n  background:linear-gradient(132deg, color-mix(in srgb,var(--mc) 74%,#fff 10%) 0%, rgba(126,192,248,.22) 18%, rgba(100,165,225,.10) 52%, rgba(100,165,225,.08) 76%, color-mix(in srgb,var(--mc) 58%,transparent) 100%);\r\n  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;\r\n  mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;\r\n  transition:filter .28s ease}\n.fh-v20 .mf-sheen{position:absolute;top:-22%;bottom:-22%;left:0;width:24%;pointer-events:none;mix-blend-mode:screen;opacity:.72;\r\n  background:linear-gradient(90deg,transparent 0%,rgba(190,228,255,.035) 34%,rgba(222,245,255,.10) 50%,rgba(190,228,255,.035) 66%,transparent 100%);\r\n  animation:mfSheen 10.5s cubic-bezier(.35,0,.2,1) infinite;animation-delay:calc(var(--i,0)*-1.45s - .8s)}\n@keyframes mfSheen{0%,66%{transform:translateX(-190%) skewX(-18deg)}96%,100%{transform:translateX(520%) skewX(-18deg)}}\n.fh-v20 .mf-scan{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.36;\r\n  background:linear-gradient(180deg,transparent 46.4%,color-mix(in srgb,var(--mc) 52%,#c9efff 48%) 49.4%,rgba(240,252,255,.72) 50%,color-mix(in srgb,var(--mc) 52%,#c9efff 48%) 50.6%,transparent 53.6%);\r\n  animation:mfScan 10.5s linear infinite;animation-delay:calc(var(--i,0)*-2.1s - 2.6s)}\n@keyframes mfScan{0%{transform:translateY(-105%)}100%{transform:translateY(105%)}}\n.fh-v20 .mf-cut{position:absolute;height:1px;width:calc(18.6px*var(--s));pointer-events:none;\r\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--mc) 72%,#fff 28%));\r\n  transform:rotate(45deg);box-shadow:0 0 calc(5px*var(--s)) color-mix(in srgb,var(--mc) 55%,transparent);opacity:.88}\n.fh-v20 .mf-cut.c1{right:calc(-2.6px*var(--s));top:calc(6.1px*var(--s))}\n.fh-v20 .mf-cut.c2{left:calc(-2.6px*var(--s));bottom:calc(6.1px*var(--s))}\n.fh-v20 .mod-b{position:relative;z-index:1}\n.fh-v20 .mod .mod-b{padding-top:calc(22px*var(--s))}\n.fh-v20 .mod-code{top:calc(4.5px*var(--s));right:calc(20px*var(--s));font-size:calc(6px*var(--s));padding:calc(1.2px*var(--s)) calc(4.5px*var(--s));\r\n  color:#ecf8ff;border:1px solid color-mix(in srgb,var(--mc) 56%,transparent);\r\n  background:color-mix(in srgb,var(--mc) 13%,rgba(3,10,18,.84));\r\n  clip-path:polygon(0 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%);\r\n  box-shadow:0 0 calc(9px*var(--s)) color-mix(in srgb,var(--mc) 26%,transparent);line-height:1.35}\n.fh-v20 .mod-go{bottom:calc(8px*var(--s));right:calc(11px*var(--s));font-size:calc(6px*var(--s));letter-spacing:.10em;\r\n  color:color-mix(in srgb,var(--mc) 78%,#fff 22%);transform:translateX(calc(-3px*var(--s)));transition:opacity .25s,transform .25s,color .25s,letter-spacing .25s}\n.fh-v20 .mod:hover{filter:drop-shadow(0 0 calc(11px*var(--s)) color-mix(in srgb,var(--mc) 25%,transparent))}\n.fh-v20 .mod:hover .mod-fx{filter:brightness(1.14) saturate(1.12)}\n.fh-v20 .mod:hover .mod-fx::before{filter:brightness(1.42)}\n.fh-v20 .mod:hover .mf-cut{opacity:1}\n.fh-v20 .mod:hover .mod-go{opacity:1;transform:translateX(0);color:#fff;letter-spacing:.15em}\n.fh-v20 .mh{margin-bottom:calc(8px*var(--s));align-items:center;padding-right:0;line-height:1.2}\n.fh-v20 .s3-grid .mod[data-sub=\"3.2\"] .mod-b,.fh-v20 .s4-grid .mod[data-sub=\"4.3\"] .mod-b,.fh-v20 .s5-grid .mod[data-sub=\"5.2\"] .mod-b,.fh-v20 .s6-grid .mod[data-sub=\"6.1\"] .mod-b{padding-top:calc(22px*var(--s))}\n.fh-v20 .s7-grid .mod[data-sub=\"7.4\"] .mh-zh{font-size:calc(10.8px*var(--s));letter-spacing:.04em}\n.fh-v20 .s7-grid .mod[data-sub=\"7.4\"] .pill{font-size:calc(6.2px*var(--s));padding:calc(1.6px*var(--s)) calc(4.5px*var(--s))}\n.fh-v20 .mh-zh{display:inline-flex;align-items:center;gap:calc(6px*var(--s));font-size:calc(11.3px*var(--s));font-weight:600;letter-spacing:.08em;color:#f2faff;\r\n  text-shadow:0 0 calc(10px*var(--s)) color-mix(in srgb,var(--mc) 46%,transparent)}\n.fh-v20 .mh-zh::before{content:\"\";width:calc(2px*var(--s));height:calc(11px*var(--s));flex:none;transform:skewX(-12deg);\r\n  background:linear-gradient(180deg,#fff 0%,var(--mc) 100%);box-shadow:0 0 calc(7px*var(--s)) var(--mc)}\n.fh-v20 .mh-en{font-size:calc(6.1px*var(--s));letter-spacing:.17em;color:rgba(142,198,238,.72)}\n.fh-v20 .pill{clip-path:polygon(3px 0,100% 0,100% calc(100% - 3px),calc(100% - 3px) 100%,0 100%,0 3px);\r\n  padding:calc(2px*var(--s)) calc(6px*var(--s));font-size:calc(6.7px*var(--s));letter-spacing:.11em;\r\n  filter:drop-shadow(0 0 calc(4px*var(--s)) currentColor))}\n.fh-v20 .bigv{animation:bigvBreath 5.4s ease-in-out infinite;animation-delay:calc(var(--i,0)*-.75s)}\n@keyframes bigvBreath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.14)}}\n.fh-v20 .subcap{color:#9dbed7}\n.fh-v20 .sep{background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 52%,transparent),rgba(96,170,225,.12) 72%,transparent)}\n.fh-v20 .kv .cell{position:relative;overflow:hidden;padding:calc(6px*var(--s)) calc(8px*var(--s));\r\n  border:1px solid rgba(98,170,230,.15);border-left-color:color-mix(in srgb,var(--mc) 52%,rgba(100,170,230,.12));\r\n  background:linear-gradient(135deg, rgba(10,29,52,.68), rgba(4,12,24,.54));\r\n  clip-path:polygon(0 0,100% 0,100% calc(100% - 5px*var(--s)),calc(100% - 5px*var(--s)) 100%,0 100%);\r\n  transition:border-color .25s,background .25s}\n.fh-v20 .kv .cell::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:calc(2px*var(--s));pointer-events:none;\r\n  background:linear-gradient(180deg,var(--mc),transparent 92%);opacity:.9;box-shadow:0 0 calc(6px*var(--s)) var(--mc)}\n.fh-v20 .kv .cell::after{content:\"\";position:absolute;right:calc(4px*var(--s));top:calc(4px*var(--s));width:calc(4px*var(--s));height:calc(4px*var(--s));pointer-events:none;\r\n  border-top:1px solid color-mix(in srgb,var(--mc) 65%,transparent);border-right:1px solid color-mix(in srgb,var(--mc) 65%,transparent);opacity:.6}\n.fh-v20 .kv .cell:hover{border-color:color-mix(in srgb,var(--mc) 42%,rgba(98,170,230,.2));\r\n  background:linear-gradient(135deg, color-mix(in srgb,var(--mc) 12%,rgba(10,29,52,.74)), rgba(4,12,24,.58))}\n.fh-v20 .kv .v{font-size:calc(14.4px*var(--s));color:#f4fbff;text-shadow:0 0 calc(8px*var(--s)) color-mix(in srgb,var(--mc) 34%,transparent)}\n.fh-v20 .segbar{gap:calc(2.4px*var(--s));padding:calc(2px*var(--s));border:1px solid rgba(105,175,235,.15);background:rgba(4,12,24,.52);\r\n  clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)}\n.fh-v20 .s1-stat .segbar{height:calc(15px*var(--s))}\n.fh-v20 .segbar i{transform:skewX(-14deg);background:rgba(110,165,205,.10);transition:background .4s,box-shadow .4s}\n.fh-v20 .segbar i.on{animation:segPulse 3.2s ease-in-out infinite}\n@keyframes segPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.24)}}\n.fh-v20 .lbar{background:rgba(105,165,210,.12);box-shadow:inset 0 0 0 1px rgba(120,180,230,.07)}\n.fh-v20 .lbar::after{content:\"\";position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;\r\n  background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);transform:translateX(-120%) skewX(-18deg);\r\n  animation:lbarShine 4.8s ease-in-out infinite;animation-delay:calc(var(--i,0)*-.85s)}\n@keyframes lbarShine{0%,55%{transform:translateX(-120%) skewX(-18deg)}92%,100%{transform:translateX(220%) skewX(-18deg)}}\n.fh-v20 .lbar i{border-radius:1px;box-shadow:0 0 calc(9px*var(--s)) color-mix(in srgb,var(--mc) 62%,transparent)}\n.fh-v20 .trace::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:34%;pointer-events:none;mix-blend-mode:screen;\r\n  background:linear-gradient(90deg,transparent,rgba(170,225,255,.08) 44%,rgba(224,246,255,.17) 50%,rgba(170,225,255,.08) 56%,transparent);\r\n  transform:translateX(-110%);animation:traceSweep 6.4s linear infinite}\n@keyframes traceSweep{0%,16%{transform:translateX(-110%)}68%,100%{transform:translateX(310%)}}\n.fh-v20 .trace .tl{stroke-width:2px;stroke-dasharray:1;stroke-dashoffset:1;\r\n  animation:traceDraw 1.35s cubic-bezier(.2,.85,.25,1) .26s forwards,traceGlow 3.2s ease-in-out 1.6s infinite}\n@keyframes traceDraw{to{stroke-dashoffset:0}}\n@keyframes traceGlow{0%,100%{filter:drop-shadow(0 0 calc(3px*var(--s)) color-mix(in srgb,var(--mc) 55%,transparent))}50%{filter:drop-shadow(0 0 calc(7px*var(--s)) color-mix(in srgb,var(--mc) 92%,transparent))}}\n.fh-v20 .trace-now{opacity:.78;box-shadow:0 0 calc(6px*var(--s)) color-mix(in srgb,var(--mc) 45%,transparent)}\n.fh-v20 .trace-dot::after{content:\"\";position:absolute;inset:0;border-radius:50%;border:1px solid var(--mc);pointer-events:none;\r\n  animation:dotPing 1.9s ease-out infinite}\n@keyframes dotPing{0%{transform:scale(.7);opacity:.9}100%{transform:scale(3.8);opacity:0}}\n.fh-v20 .trace-legend i{box-shadow:0 0 calc(5px*var(--s)) var(--mc)}\n.fh-v20 .ring-wrap::before{content:\"\";position:absolute;inset:calc(-5px*var(--s));border-radius:50%;pointer-events:none;\r\n  border:1px dashed color-mix(in srgb,var(--mc) 44%,transparent);opacity:.72;animation:ringSpin 16s linear infinite}\n.fh-v20 .ring-wrap::after{content:\"\";position:absolute;inset:calc(-5px*var(--s));border-radius:50%;pointer-events:none;\r\n  border:1px solid transparent;border-top-color:color-mix(in srgb,var(--mc) 86%,#fff 14%);border-right-color:color-mix(in srgb,var(--mc) 32%,transparent);\r\n  filter:drop-shadow(0 0 calc(4px*var(--s)) var(--mc));animation:ringSpin 3.4s linear infinite}\n@keyframes ringSpin{to{transform:rotate(360deg)}}\n.fh-v20 .ring-c b{text-shadow:0 0 calc(10px*var(--s)) var(--mc)}\n.fh-v20 .val-pop{animation:valPop .72s cubic-bezier(.2,.8,.2,1) both}\n@keyframes valPop{0%{color:#fff;filter:brightness(1.6);text-shadow:0 0 calc(16px*var(--s)) var(--mc),0 0 calc(30px*var(--s)) var(--mc)}100%{filter:brightness(1)}}\n.fh-v20 .focus-grid{position:relative;animation:dashStageIn .5s cubic-bezier(.16,1,.3,1) both;gap:calc(11px*var(--s))}\n.fh-v20 .focus-visual{position:relative;overflow:hidden;padding:calc(8px*var(--s));\r\n  background:\r\n    radial-gradient(72% 66% at 50% 46%, color-mix(in srgb,var(--mc) 14%,transparent) 0%, transparent 72%),\r\n    linear-gradient(180deg, rgba(8,24,46,.82), rgba(4,13,26,.84));\r\n  border:1px solid color-mix(in srgb,var(--mc) 34%, rgba(96,175,235,.18));\r\n  box-shadow:inset 0 0 calc(40px*var(--s)) color-mix(in srgb,var(--mc) 10%,transparent), 0 0 calc(22px*var(--s)) rgba(0,0,0,.16);\r\n  clip-path:polygon(0 0,calc(100% - 16px*var(--s)) 0,100% calc(16px*var(--s)),100% 100%,calc(16px*var(--s)) 100%,0 calc(100% - 16px*var(--s)))}\n.fh-v20 .focus-visual::before{content:\"\";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.5;\r\n  background-image:linear-gradient(color-mix(in srgb,var(--mc) 12%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--mc) 12%,transparent) 1px,transparent 1px);\r\n  background-size:calc(28px*var(--s)) calc(28px*var(--s));animation:holoGridPan 22s linear infinite}\n.fh-v20 .focus-visual::after{content:\"\";position:absolute;left:0;right:0;top:0;height:26%;z-index:4;pointer-events:none;mix-blend-mode:screen;\r\n  background:linear-gradient(180deg,transparent 0%,rgba(110,200,255,.06) 42%,rgba(200,240,255,.15) 50%,rgba(110,200,255,.06) 58%,transparent 100%);\r\n  animation:focusScan 7.2s linear infinite}\n@keyframes focusScan{0%{transform:translateY(-130%)}100%{transform:translateY(430%)}}\n.fh-v20 .focus-visual .slot{position:relative;z-index:1;display:flex}\n.fh-v20 .focus-visual .mod{min-height:100%;cursor:default;z-index:1}\n.fh-v20 .focus-visual .mod-go{display:none}\n.fh-v20 .focus-visual .mod-b{padding:calc(15px*var(--s)) calc(16px*var(--s))}\n.fh-v20 .focus-visual .mod-fx{background:\r\n    radial-gradient(105% 84% at 0% 0%, color-mix(in srgb,var(--mc) 22%,transparent) 0%, transparent 56%),\r\n    radial-gradient(84% 72% at 100% 100%, color-mix(in srgb,var(--mc) 12%,transparent) 0%, transparent 62%),\r\n    linear-gradient(158deg, rgba(11,32,58,.80) 0%, rgba(5,16,31,.78) 52%, rgba(4,11,23,.84) 100%)}\n.fh-v20 .focus-visual .mh{padding-right:calc(28px*var(--s))}\n.fh-v20 .focus-spec{position:relative;border:1px solid color-mix(in srgb,var(--mc) 32%, rgba(96,175,235,.20));\r\n  background:linear-gradient(160deg, rgba(10,28,52,.88) 0%, rgba(5,15,30,.84) 58%, rgba(4,12,24,.86) 100%);\r\n  clip-path:polygon(0 0,calc(100% - 13px*var(--s)) 0,100% calc(13px*var(--s)),100% 100%,0 100%);\r\n  box-shadow:inset 0 0 calc(34px*var(--s)) color-mix(in srgb,var(--mc) 8%,transparent);\r\n  animation:focusSpecIn .58s cubic-bezier(.16,1,.3,1) both;animation-delay:.10s}\n.fh-v20 .focus-spec::before{content:\"\";position:absolute;left:0;right:0;top:0;height:2px;z-index:2;pointer-events:none;\r\n  background:linear-gradient(90deg,var(--mc) 0%, color-mix(in srgb,var(--mc) 30%,transparent) 48%, transparent 100%);\r\n  box-shadow:0 0 calc(10px*var(--s)) var(--mc)}\n.fh-v20 .focus-spec::after{content:\"\";position:absolute;right:calc(15px*var(--s));top:calc(9px*var(--s));width:calc(28px*var(--s));height:calc(5px*var(--s));z-index:2;pointer-events:none;\r\n  background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--mc) 78%,transparent) 0 2px,transparent 2px 4px);opacity:.6}\n@keyframes focusSpecIn{from{opacity:0;transform:translateX(14px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}\n.fh-v20 .fs-tag{color:color-mix(in srgb,var(--mc) 78%,#fff 22%);text-shadow:0 0 calc(9px*var(--s)) color-mix(in srgb,var(--mc) 45%,transparent)}\n.fh-v20 .fs-title{font-size:calc(18px*var(--s));font-weight:600;text-shadow:0 0 calc(14px*var(--s)) color-mix(in srgb,var(--mc) 50%,transparent)}\n.fh-v20 .fs-h{color:#d2e9fb}\n.fh-v20 .fs-h::before{width:calc(3px*var(--s));height:calc(10px*var(--s));transform:skewX(-10deg);box-shadow:0 0 calc(7px*var(--s)) var(--mc)}\n.fh-v20 .fs-fx{border-left:2px solid color-mix(in srgb,var(--mc) 58%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 11%,transparent),transparent 90%);\r\n  transition:background .25s,border-color .25s}\n.fh-v20 .fs-fx:hover{border-left-color:var(--mc);background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 18%,transparent),transparent 94%)}\n.fh-v20 .fs-node{clip-path:polygon(0 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%);transition:border-color .25s,background .25s}\n.fh-v20 .fs-node:hover{border-color:color-mix(in srgb,var(--mc) 42%,rgba(100,170,225,.2));background:rgba(8,22,40,.68)}\n.fh-v20 .fs-node.step{border-color:color-mix(in srgb,var(--mc) 44%,rgba(100,170,225,.15))}\n.fh-v20 .fs-log-line{border-left:2px solid color-mix(in srgb,var(--mc) 42%, rgba(96,170,225,.24));background:linear-gradient(90deg,color-mix(in srgb,var(--mc) 6%,transparent),transparent 80%);padding:calc(2px*var(--s)) calc(6px*var(--s)) calc(2px*var(--s)) calc(7px*var(--s))}\n.fh-v20,.fh-v20{background:#08090b}\n.fh-v20 .stage{\r\n  background:\r\n    radial-gradient(ellipse 54% 58% at 50% 47%, rgba(255,255,255,.040) 0%, rgba(255,255,255,.012) 42%, rgba(0,0,0,0) 72%),\r\n    radial-gradient(ellipse 84% 90% at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,.72) 100%),\r\n    linear-gradient(180deg,#090a0c 0%,#0b0c0e 50%,#070809 100%);\r\n}\n.fh-v20 .fog{display:none!important}\n.fh-v20 header{left:calc(24px*var(--s));right:calc(24px*var(--s));top:calc(18px*var(--s))}\n.fh-v20 .brand .mark{opacity:.62;color:#cfcbc3}\n.fh-v20 .brand h1{font-size:calc(15px*var(--s));font-weight:500;letter-spacing:.24em;color:#eeeae2;text-shadow:none}\n.fh-v20 .brand p{margin-top:calc(5px*var(--s));font-size:calc(7.2px*var(--s));letter-spacing:.30em;color:rgba(230,226,218,.36)}\n.fh-v20 .top-mid{gap:calc(5px*var(--s))}\n.fh-v20 .top-mid .row{font-size:calc(7.6px*var(--s));letter-spacing:.32em;color:rgba(230,226,218,.38)}\n.fh-v20 .top-mid .ln{background:linear-gradient(90deg,transparent,rgba(230,226,218,.22))}\n.fh-v20 .top-mid .sim{font-size:calc(12px*var(--s));letter-spacing:.18em;color:#e9e5dd}\n.fh-v20 .top-mid .sub{font-size:calc(7.4px*var(--s));letter-spacing:.22em;color:rgba(230,226,218,.38)}\n.fh-v20 .life-chips{margin-top:calc(5px*var(--s));gap:0;max-width:min(720px,58vw);font-size:calc(8px*var(--s));letter-spacing:.08em;color:rgba(230,226,218,.54)}\n.fh-v20 .life-chips span{border:0;background:none;padding:0 calc(9px*var(--s));position:relative}\n.fh-v20 .life-chips span::before{content:\"\";position:absolute;left:0;top:50%;width:2px;height:2px;border-radius:50%;background:rgba(230,226,218,.26);transform:translateY(-50%)}\n.fh-v20 .life-chips span:first-child::before{display:none}\n.fh-v20 .hud .row1{gap:calc(6px*var(--s))}\n.fh-v20 .badge{font-size:calc(8px*var(--s));letter-spacing:.18em;padding:0;border:0;color:rgba(230,226,218,.42)}\n.fh-v20 .badge.stub{color:rgba(230,226,218,.36)}\n.fh-v20 .dot{width:calc(4px*var(--s));height:calc(4px*var(--s));background:#d8d3c8;box-shadow:none;animation:none;opacity:.8}\n.fh-v20 .hud .fps{margin-top:calc(5px*var(--s));font-size:calc(7.4px*var(--s));color:rgba(230,226,218,.32)}\n.fh-v20 .cam-hint{margin-top:calc(4px*var(--s));font-size:calc(7px*var(--s));color:rgba(230,226,218,.34);letter-spacing:.12em}\n.fh-v20 .hud .btns{margin-top:calc(8px*var(--s));gap:calc(5px*var(--s))}\n.fh-v20 .fsbtn{font-size:calc(8.4px*var(--s));letter-spacing:.12em;border:1px solid rgba(232,228,220,.16);color:rgba(236,232,224,.68);\r\n  background:rgba(12,13,15,.42);border-radius:1px;padding:calc(4px*var(--s)) calc(9px*var(--s))}\n.fh-v20 .fsbtn:hover{border-color:rgba(232,228,220,.42);color:#f3f0e9;background:rgba(255,255,255,.045)}\n.fh-v20 .fsbtn.hot{border-color:rgba(232,228,220,.4);color:#f3f0e9}\n.fh-v20 footer{left:calc(24px*var(--s));right:calc(24px*var(--s));bottom:calc(16px*var(--s))}\n.fh-v20 .logs .t{font-size:calc(7.4px*var(--s));letter-spacing:.26em;color:rgba(230,226,218,.32);margin-bottom:calc(4px*var(--s))}\n.fh-v20 .logline{font-size:calc(8.6px*var(--s));letter-spacing:.04em;color:rgba(230,226,218,.48)}\n.fh-v20 .logline b{color:rgba(230,226,218,.72);font-weight:500;margin-right:calc(7px*var(--s))}\n.fh-v20 .ctr{gap:calc(15px*var(--s))}\n.fh-v20 .ctr .k{font-size:calc(7.2px*var(--s));letter-spacing:.16em;color:rgba(230,226,218,.30)}\n.fh-v20 .ctr .v{font-size:calc(10.6px*var(--s));color:rgba(236,232,224,.72)}\n.fh-v20 .ctr.hit .v{color:#f3f0e9;text-shadow:none}\n.fh-v20 .frame{display:none!important}\n.fh-v20 .pet-halo{background:radial-gradient(circle at 50% 52%, rgba(255,255,255,.075) 0%, rgba(235,230,220,.025) 38%, rgba(0,0,0,0) 68%);filter:blur(18px)}\n.fh-v20 .pet-img,.fh-v20 .pet-vid{filter:brightness(1.04) contrast(1.03) saturate(1.02) drop-shadow(0 calc(18px*var(--s)) calc(26px*var(--s)) rgba(0,0,0,.68))}\n.fh-v20.asleep .pet-img,.fh-v20.asleep .pet-vid{filter:brightness(.88) contrast(1.02) saturate(.9) drop-shadow(0 calc(18px*var(--s)) calc(26px*var(--s)) rgba(0,0,0,.68))}\n.fh-v20 .pet-shadow{bottom:1.5%;width:66%;height:6%;background:radial-gradient(ellipse, rgba(0,0,0,.65), transparent 72%);filter:blur(9px)}\n.fh-v20 .pet-bubble{left:76%;top:9%;max-width:320px;white-space:nowrap;padding:calc(2px*var(--s)) calc(4px*var(--s));font-size:calc(10.5px*var(--s));letter-spacing:.06em;\r\n  color:#efece4;background:transparent;border:0;box-shadow:none;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 14px rgba(0,0,0,.85);\r\n  transform:translate(-6px,4px) scale(1);transition:opacity .25s ease,transform .25s ease}\n.fh-v20 .pet-bubble.on{transform:translate(0,0) scale(1)}\n.fh-v20 .pet-bubble::before{display:none!important}\n.fh-v20 .ring-cap{background:none!important;border:0!important;box-shadow:none!important;padding:0;gap:calc(8px*var(--s));font-size:calc(8px*var(--s));letter-spacing:.12em;\r\n  color:rgba(236,232,224,.55);text-shadow:0 1px 3px rgba(0,0,0,.85)}\n.fh-v20 .ring-cap em{color:rgba(236,232,224,.45);letter-spacing:.16em}\n.fh-v20 .ring-cap b{color:#f1eee7;font-weight:500;letter-spacing:.18em;text-shadow:none}\n.fh-v20 .ring-cap i{width:calc(3px*var(--s));height:calc(3px*var(--s));background:var(--c,#d8d3c8);box-shadow:none}\n.fh-v20 .ring-cap span{opacity:.62}\n.fh-v20 .sys-node{width:calc(84px*var(--s));height:calc(84px*var(--s));color:#dedad1;overflow:visible}\n.fh-v20 .sn-body{inset:0;animation:snInV16 .7s ease both;animation-delay:calc(var(--i,0)*55ms + 140ms)}\n@keyframes snInV16{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.fh-v20 .sn-plate{inset:-6%;clip-path:none;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);box-shadow:none;\r\n  background:radial-gradient(circle at 50% 48%, rgba(8,9,11,.94) 0%, rgba(8,9,11,.72) 38%, rgba(8,9,11,.28) 62%, transparent 76%);\r\n  transition:background .28s ease,filter .28s ease}\n.fh-v20 .sn-plate::before,.fh-v20 .sn-plate::after{display:none!important}\n.fh-v20 .sn-guard,.fh-v20 .sn-idx{display:none!important}\n.fh-v20 .sn-ico{width:58%;height:58%;color:#dedad1;filter:drop-shadow(0 1px calc(5px*var(--s)) rgba(0,0,0,.75));\r\n  transition:transform .3s cubic-bezier(.2,.7,.25,1),color .25s ease,filter .25s ease}\n.fh-v20 .sn-svg{stroke-width:1.55}\n.fh-v20 .sn-flash{inset:-4%;clip-path:none;mix-blend-mode:normal;\r\n  background:radial-gradient(circle at 50% 50%, rgba(255,255,255,.34) 0%, rgba(var(--c-rgb),.16) 34%, transparent 70%)}\n.fh-v20 .sn-label{top:calc(100% + 2px*var(--s));gap:calc(3px*var(--s))}\n.fh-v20 .sn-name{align-items:center;gap:.46em;font-size:calc(12.4px*var(--s));font-weight:500;letter-spacing:.14em;color:rgba(238,234,226,.86);\r\n  text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 calc(8px*var(--s)) rgba(0,0,0,.8);transition:color .25s}\n.fh-v20 .sn-name::before{content:\"\";width:calc(3px*var(--s));height:calc(3px*var(--s));border-radius:50%;background:rgba(236,232,224,.24);flex:none;transition:background .25s,box-shadow .25s}\n.fh-v20 .sn-name b{font-size:.72em;font-weight:500;letter-spacing:.10em;color:rgba(236,232,224,.42);transition:color .25s}\n.fh-v20 .sn-en{font-size:calc(5.2px*var(--s));letter-spacing:.20em;color:rgba(236,232,224,.34);text-shadow:0 1px 2px rgba(0,0,0,.9)}\n.fh-v20 .sys-node:hover .sn-plate,.fh-v20 .sys-node:focus-visible .sn-plate,.fh-v20 .sys-node.is-active .sn-plate{\r\n  background:radial-gradient(circle at 50% 48%, rgba(8,9,11,.97) 0%, rgba(8,9,11,.80) 40%, rgba(8,9,11,.34) 64%, transparent 78%)}\n.fh-v20 .sys-node:hover .sn-ico,.fh-v20 .sys-node:focus-visible .sn-ico,.fh-v20 .sys-node.is-active .sn-ico{transform:translateY(-1px) scale(1.05);\r\n  color:color-mix(in srgb,var(--c) 42%,#f2efe8 58%);\r\n  filter:drop-shadow(0 1px 5px rgba(0,0,0,.8)) drop-shadow(0 0 calc(7px*var(--s)) rgba(var(--c-rgb),.38))}\n.fh-v20 .sys-node:hover .sn-name b,.fh-v20 .sys-node:focus-visible .sn-name b,.fh-v20 .sys-node.is-active .sn-name b{color:color-mix(in srgb,var(--c) 56%,#f2efe8 44%)}\n.fh-v20 .sys-node:hover .sn-name::before,.fh-v20 .sys-node:focus-visible .sn-name::before,.fh-v20 .sys-node.is-active .sn-name::before{background:var(--c);box-shadow:0 0 calc(4px*var(--s)) var(--c)}\n.fh-v20 .sys-node:focus-visible{outline:none}\n.fh-v20 .sys-node:focus-visible .sn-name{color:#fff}\n.fh-v20 .dt-layer{background:\r\n  radial-gradient(ellipse 66% 56% at 24% 44%, rgba(255,255,255,.032) 0%, transparent 68%),\r\n  linear-gradient(180deg,#0a0b0d 0%,#0c0d10 50%,#08090b 100%)}\n.fh-v20 .dt-layer::before{opacity:.5;background-image:\r\n  radial-gradient(circle at 50% 50%, transparent 0 38%, rgba(2,3,4,.45) 100%),\r\n  radial-gradient(rgba(232,228,220,.085) 1px, transparent 1.3px);\r\n  background-size:100% 100%, calc(28px*var(--s)) calc(28px*var(--s));\r\n  background-position:center, calc(14px*var(--s)) calc(14px*var(--s));\r\n  -webkit-mask:radial-gradient(ellipse 74% 78% at 50% 50%, #000 0%, rgba(0,0,0,.42) 68%, transparent 100%);\r\n  mask:radial-gradient(ellipse 74% 78% at 50% 50%, #000 0%, rgba(0,0,0,.42) 68%, transparent 100%)}\n.fh-v20 .dt-top{background:rgba(11,12,14,.97);border-bottom:1px solid rgba(255,255,255,.075);box-shadow:none}\n.fh-v20 .dt-top::after{display:none!important}\n.fh-v20 .dt-brand h1 em{color:rgba(236,232,224,.46);font-style:normal;font-weight:400;letter-spacing:.14em}\n.fh-v20 .dt-brand p{color:rgba(230,226,218,.34)}\n.fh-v20 .dt-subject .mono{color:rgba(230,226,218,.34)}\n.fh-v20 .dt-subject b{color:#ede9e1;font-weight:500}\n.fh-v20 .dt-state{color:rgba(236,232,224,.66);border-color:rgba(255,255,255,.10)!important;background:rgba(255,255,255,.025)!important}\n.fh-v20 .dt-state i{background:#cfcbc3!important;box-shadow:none!important;animation:none!important}\n.fh-v20 .dt-main{isolation:isolate;animation:dtMainInV16 .38s ease both;animation-delay:.06s}\n@keyframes dtMainInV16{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}\n.fh-v20 .dt-main::before{display:none!important}\n.fh-v20 .dt-main::after{display:none!important}\n.fh-v20 .dt-holo{border-color:rgba(255,255,255,.075);\r\n  background:linear-gradient(180deg, rgba(18,19,22,.80) 0%, rgba(11,12,14,.76) 100%);\r\n  box-shadow:inset 0 0 calc(60px*var(--s)) rgba(0,0,0,.32)}\n.fh-v20 .dt-holo::before,.fh-v20 .dt-holo::after{display:none!important}\n.fh-v20 .holo-grid{opacity:.32;animation:none!important;\r\n  background-image:linear-gradient(rgba(232,228,220,.065) 1px, transparent 1px),linear-gradient(90deg, rgba(232,228,220,.065) 1px, transparent 1px);\r\n  background-size:calc(44px*var(--s)) calc(44px*var(--s));\r\n  -webkit-mask:radial-gradient(ellipse 86% 82% at 50% 48%, #000 0%, rgba(0,0,0,.55) 62%, transparent 100%);\r\n  mask:radial-gradient(ellipse 86% 82% at 50% 48%, #000 0%, rgba(0,0,0,.55) 62%, transparent 100%)}\n.fh-v20 .holo-orbit{animation:none!important;left:45.5%;top:47.5%;opacity:.42;filter:none;\r\n  background:conic-gradient(from 0deg, transparent 0 24deg, rgba(232,228,220,.22) 44deg, rgba(232,228,220,.04) 62deg, transparent 86deg 360deg);\r\n  transform:translate(-50%,-50%) rotate(-24deg)}\n.fh-v20 .holo-orbit.o2{display:none!important}\n.fh-v20 .holo-motes,.fh-v20 .holo-scan-line{display:none!important}\n.fh-v20 .holo-pedestal{animation:none!important;opacity:.42;filter:grayscale(1) brightness(1.3)}\n.fh-v20 .holo-scan-st{color:rgba(236,232,224,.48)!important}\n.fh-v20 .holo-scan-st i{background:#cfcbc3!important;box-shadow:none!important;animation:none!important}\n.fh-v20 .holo-title b{text-shadow:none;color:#ece9e1}\n.fh-v20 .holo-title span{color:rgba(236,232,224,.38)}\n.fh-v20 .holo-call{animation:holoInV16 .45s ease both;animation-delay:.16s}\n@keyframes holoInV16{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}\n.fh-v20 .hc-zh{text-shadow:0 1px 2px rgba(0,0,0,.85);color:#ece9e1}\n.fh-v20 .hc-val{text-shadow:none}\n.fh-v20 .holo-bottom{background:rgba(14,15,17,.62);border-top:1px solid rgba(255,255,255,.075);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\n.fh-v20 .holo-foot{color:rgba(236,232,224,.34)}\n.fh-v20 .dash-head{min-height:calc(36px*var(--s));background:rgba(20,21,24,.90);border:1px solid rgba(255,255,255,.075);\r\n  border-left:2px solid color-mix(in srgb,var(--sc,#d8d3c8) 62%, rgba(255,255,255,.22));\r\n  clip-path:none;box-shadow:none;border-radius:1px}\n.fh-v20 .dh-code{background:rgba(255,255,255,.035);border:1px solid color-mix(in srgb,var(--sc,#d8d3c8) 34%, rgba(255,255,255,.12));\r\n  color:#f0ede6;clip-path:none;border-radius:2px;text-shadow:none;filter:none;font-weight:500}\n.fh-v20 .dh-title h2{font-size:calc(15.5px*var(--s));font-weight:500;letter-spacing:.16em;color:#f0ede6;text-shadow:none}\n.fh-v20 .dh-tag{font-size:calc(6.1px*var(--s));letter-spacing:.20em;color:rgba(236,232,224,.40)}\n.fh-v20 .sub-nav{gap:calc(4px*var(--s));row-gap:calc(3px*var(--s))}\n.fh-v20 .sn-chip{padding:calc(3.6px*var(--s)) calc(8px*var(--s));border:1px solid rgba(255,255,255,.09);border-radius:2px;\r\n  background:rgba(255,255,255,.022);clip-path:none;color:rgba(236,232,224,.62);\r\n  transition:border-color .2s,color .2s,background .2s}\n.fh-v20 .sn-chip b{color:rgba(236,232,224,.46);font-weight:500}\n.fh-v20 .sn-chip:hover{border-color:rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#f0ede6;filter:none}\n.fh-v20 .sn-chip.on{border-color:color-mix(in srgb,var(--sc,#d8d3c8) 48%, rgba(255,255,255,.22));color:#f7f4ed;\r\n  background:color-mix(in srgb,var(--sc,#d8d3c8) 9%, rgba(255,255,255,.04));filter:none}\n.fh-v20 .sn-chip.on b{color:color-mix(in srgb,var(--sc,#d8d3c8) 50%,#f2efe8 50%)}\n.fh-v20 .sn-chip.on::after{display:none!important}\n.fh-v20 .dash-body{scrollbar-color:rgba(255,255,255,.18) transparent}\n.fh-v20 .dash-grid{animation:dashStageInV16 .36s ease both}\n@keyframes dashStageInV16{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}\n.fh-v20 .mod{clip-path:none!important;border-radius:2px;overflow:hidden;animation:modInV16 .42s ease both;animation-delay:calc(var(--i,0)*32ms + 30ms);transition:none}\n@keyframes modInV16{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.fh-v20 .mod:hover{filter:none!important}\n.fh-v20 .mod-fx{border-radius:2px;box-shadow:inset 0 1px 0 rgba(255,255,255,.045);\r\n  background:linear-gradient(180deg, rgba(23,24,27,.96) 0%, rgba(15,16,19,.97) 100%);transition:background .25s ease}\n.fh-v20 .mod-fx::before{background:rgba(255,255,255,.075)!important;transition:background .25s ease}\n.fh-v20 .mod:hover .mod-fx{filter:none!important;background:linear-gradient(180deg, rgba(27,28,31,.97) 0%, rgba(18,19,22,.98) 100%)}\n.fh-v20 .mod:hover .mod-fx::before{filter:none!important;background:rgba(255,255,255,.16)!important}\n.fh-v20 .mf-sheen,.fh-v20 .mf-scan,.fh-v20 .mf-cut{display:none!important}\n.fh-v20 .mod-code{top:calc(7px*var(--s));right:calc(10px*var(--s));font-size:calc(6px*var(--s));padding:calc(1.2px*var(--s)) calc(4.5px*var(--s));\r\n  color:color-mix(in srgb,var(--mc) 42%,#e6e2da 58%);border:1px solid color-mix(in srgb,var(--mc) 24%,rgba(255,255,255,.11));\r\n  background:rgba(255,255,255,.032);clip-path:none;border-radius:2px;box-shadow:none;line-height:1.35}\n.fh-v20 .mod-go{color:rgba(236,232,224,.42);letter-spacing:.10em}\n.fh-v20 .mod:hover .mod-go{color:#f0ede6;letter-spacing:.13em}\n.fh-v20 .mh-zh{color:#f0ede6;text-shadow:none;font-weight:600;letter-spacing:.10em}\n.fh-v20 .mh-zh::before{width:calc(2px*var(--s));height:calc(10px*var(--s));transform:none;background:var(--mc);opacity:.72;box-shadow:none}\n.fh-v20 .mh-en{color:rgba(236,232,224,.36)}\n.fh-v20 .pill{clip-path:none;border-radius:2px;padding:calc(1.5px*var(--s)) calc(5px*var(--s));font-size:calc(6.4px*var(--s));letter-spacing:.10em;filter:none!important}\n.fh-v20 .bigv{animation:none!important;filter:none!important}\n.fh-v20 .subcap{color:rgba(230,226,218,.55)}\n.fh-v20 .sep{background:rgba(255,255,255,.08)}\n.fh-v20 .kv .cell{border:1px solid rgba(255,255,255,.075);border-left-color:color-mix(in srgb,var(--mc) 40%,rgba(255,255,255,.09));border-radius:2px;\r\n  background:rgba(255,255,255,.022);clip-path:none;transition:border-color .25s,background .25s}\n.fh-v20 .kv .cell::before{width:1px;background:color-mix(in srgb,var(--mc) 55%,transparent);box-shadow:none;opacity:.7}\n.fh-v20 .kv .cell::after{display:none!important}\n.fh-v20 .kv .cell:hover{border-color:rgba(255,255,255,.15);border-left-color:color-mix(in srgb,var(--mc) 55%,rgba(255,255,255,.14));background:rgba(255,255,255,.042)}\n.fh-v20 .kv .v{text-shadow:none;color:#f0ede6}\n.fh-v20 .segbar{clip-path:none;border-radius:1px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.025);gap:calc(2px*var(--s))}\n.fh-v20 .segbar i{transform:none;background:rgba(232,228,220,.09)}\n.fh-v20 .segbar i.on{animation:none!important;filter:none!important}\n.fh-v20 .lbar{background:rgba(232,228,220,.075);box-shadow:none;border-radius:1px}\n.fh-v20 .lbar::after{display:none!important}\n.fh-v20 .lbar i{border-radius:0;box-shadow:none!important}\n.fh-v20 .trace::after{display:none!important}\n.fh-v20 .trace .tl{stroke-width:1.8px;animation:traceDraw 1.1s ease .18s forwards!important;filter:none!important}\n.fh-v20 .trace-now{opacity:.82;box-shadow:none!important}\n.fh-v20 .trace-dot::after{display:none!important}\n.fh-v20 .trace-legend i{box-shadow:none!important}\n.fh-v20 .ring-wrap::before,.fh-v20 .ring-wrap::after{display:none!important}\n.fh-v20 .ring-c b{text-shadow:none!important}\n.fh-v20 .val-pop{animation:valPopV16 .55s ease both!important}\n@keyframes valPopV16{0%{color:#fff;filter:brightness(1.3)}100%{filter:brightness(1)}}\n.fh-v20 .focus-grid{animation:dashStageInV16 .36s ease both;gap:calc(11px*var(--s))}\n.fh-v20 .focus-visual{padding:calc(8px*var(--s));border:1px solid rgba(255,255,255,.075);border-radius:2px;clip-path:none;box-shadow:none;\r\n  background:linear-gradient(180deg, rgba(22,23,26,.94) 0%, rgba(14,15,18,.96) 100%)}\n.fh-v20 .focus-visual::before{opacity:.34;animation:none!important;\r\n  background-image:linear-gradient(rgba(232,228,220,.07) 1px, transparent 1px),linear-gradient(90deg, rgba(232,228,220,.07) 1px, transparent 1px);\r\n  background-size:calc(44px*var(--s)) calc(44px*var(--s))}\n.fh-v20 .focus-visual::after{display:none!important}\n.fh-v20 .focus-visual .mod-fx{background:linear-gradient(180deg, rgba(23,24,27,.96) 0%, rgba(15,16,19,.97) 100%)}\n.fh-v20 .focus-visual .mod-code{top:calc(6px*var(--s));right:calc(10px*var(--s))}\n.fh-v20 .focus-spec{border:1px solid rgba(255,255,255,.075);border-radius:2px;clip-path:none;box-shadow:none;\r\n  background:linear-gradient(180deg, rgba(22,23,26,.95) 0%, rgba(14,15,18,.97) 100%);\r\n  animation:focusSpecInV16 .38s ease both;animation-delay:.06s}\n@keyframes focusSpecInV16{from{opacity:0;transform:translateX(5px)}to{opacity:1;transform:none}}\n.fh-v20 .focus-spec::before{height:1px;background:linear-gradient(90deg, color-mix(in srgb,var(--mc) 58%,transparent) 0%, rgba(255,255,255,.08) 46%, transparent 100%);box-shadow:none}\n.fh-v20 .focus-spec::after{display:none!important}\n.fh-v20 .fs-tag{color:color-mix(in srgb,var(--mc) 50%,#efece4 50%);text-shadow:none}\n.fh-v20 .fs-title{font-size:calc(17.5px*var(--s));font-weight:500;letter-spacing:.08em;color:#f2efe8;text-shadow:none}\n.fh-v20 .fs-h{color:#c9c5bc}\n.fh-v20 .fs-h::before{width:calc(2px*var(--s));height:calc(10px*var(--s));transform:none;background:var(--mc);opacity:.72;box-shadow:none}\n.fh-v20 .fs-fx{border-left:1px solid color-mix(in srgb,var(--mc) 45%,rgba(255,255,255,.12));background:rgba(255,255,255,.022);\r\n  transition:background .25s,border-color .25s}\n.fh-v20 .fs-fx:hover{border-left-color:color-mix(in srgb,var(--mc) 65%,rgba(255,255,255,.2));background:rgba(255,255,255,.042)}\n.fh-v20 .fs-node{clip-path:none;border-radius:2px;border-color:rgba(255,255,255,.08);background:rgba(255,255,255,.022);transition:border-color .25s,background .25s}\n.fh-v20 .fs-node:hover{border-color:rgba(255,255,255,.17);background:rgba(255,255,255,.042)}\n.fh-v20 .fs-node.step{border-color:color-mix(in srgb,var(--mc) 32%,rgba(255,255,255,.10))}\n.fh-v20 .fs-log-line{border-left:1px solid color-mix(in srgb,var(--mc) 45%,rgba(255,255,255,.12));background:transparent;padding:calc(2px*var(--s)) calc(6px*var(--s)) calc(2px*var(--s)) calc(7px*var(--s))}\n.fh-v20{--hud:#79d7ff;--ink:#e3f1fb}\n.fh-v20,.fh-v20{background:#040a13}\n.fh-v20 .stage{\r\n  background:\r\n    radial-gradient(ellipse 58% 62% at 50% 47%, rgba(34,96,170,.20) 0%, rgba(13,44,86,.09) 45%, rgba(0,0,0,0) 74%),\r\n    radial-gradient(ellipse 88% 92% at 50% 47%, rgba(0,0,0,0) 28%, rgba(0,0,0,.70) 100%),\r\n    linear-gradient(180deg,#030810 0%,#061323 48%,#02060c 100%);\r\n}\n.fh-v20 .fog{display:block!important;opacity:.9;filter:blur(96px)}\n.fh-v20 .fog.a{background:rgba(64,146,235,.085)}\n.fh-v20 .fog.b{background:rgba(42,104,190,.075)}\n.fh-v20 .stage::after{\r\n  content:\"\";position:absolute;inset:0;z-index:5;pointer-events:none;\r\n  background:\r\n    linear-gradient(180deg, rgba(2,8,18,.86) 0%, rgba(2,8,18,.52) 10%, rgba(2,8,18,0) 24%),\r\n    linear-gradient(0deg, rgba(2,8,18,.93) 0%, rgba(2,8,18,.78) 8%, rgba(2,8,18,.44) 15%, rgba(2,8,18,0) 24%);\r\n}\n.fh-v20.detail-open .stage::after,.fh-v20.dt-closing .stage::after{display:none!important}\n.fh-v20 .ring-cap,.fh-v20 .pet-bubble,.fh-v20 .zzz{display:none!important}\n.fh-v20 .pet-wrap .pet-img,.fh-v20 .pet-wrap .pet-vid{\r\n  transform-origin:50% 50%!important;\r\n  transform:translateY(calc(var(--pm-ty,0) * 1vh)) scale(var(--pm-sc,1));\r\n  clip-path:inset(0 0 calc(var(--pm-clip,0) * 1%) 0);\r\n  filter:brightness(1.045) contrast(1.035) saturate(1.04)\r\n         drop-shadow(0 10px 30px rgba(0,0,0,.52))\r\n         drop-shadow(0 0 34px rgba(60,140,255,.24));\r\n  transition:opacity .38s ease;\r\n  will-change:transform,clip-path;\r\n}\n.fh-v20.asleep .pet-img,.fh-v20.asleep .pet-vid{filter:brightness(.9) contrast(1.02) saturate(.94) drop-shadow(0 10px 30px rgba(0,0,0,.52)) drop-shadow(0 0 22px rgba(60,130,220,.2))}\n.fh-v20 .pet-halo{\r\n  transform-origin:50% 50%;\r\n  transform:translateY(calc(var(--pm-ty,0) * 1vh)) scale(calc(var(--pm-sc,1) * 1.02));\r\n  background:radial-gradient(circle at 50% 50%, rgba(92,172,255,.20) 0%, rgba(48,112,210,.075) 38%, rgba(0,0,0,0) 68%);\r\n  filter:blur(24px);opacity:.9;pointer-events:none;\r\n}\n.fh-v20 .pet-shadow{display:none!important}\n.fh-v20 .stage.ui-in > *:not(.pet-wrap){animation:stageUiIn .55s ease both}\n@keyframes stageUiIn{from{opacity:0}to{opacity:1}}\n.fh-v20 header,.fh-v20 footer{z-index:6}\n.fh-v20 .top-mid{z-index:6}\n.fh-v20 .brand .mark{opacity:.82;color:#8fcfff}\n.fh-v20 .brand h1{color:#e9f5ff;font-weight:600;letter-spacing:.22em;text-shadow:0 1px 8px rgba(0,10,24,.9),0 0 18px rgba(100,185,255,.22)}\n.fh-v20 .brand p{color:rgba(132,184,224,.72)}\n.fh-v20 .top-mid .row{color:rgba(126,178,220,.72)}\n.fh-v20 .top-mid .ln{background:linear-gradient(90deg,transparent,rgba(126,190,235,.42))}\n.fh-v20 .top-mid .sim{color:#e3f3ff;text-shadow:0 1px 8px rgba(0,10,24,.9)}\n.fh-v20 .top-mid .sub{color:rgba(134,182,220,.68)}\n.fh-v20 .life-chips{color:rgba(172,210,238,.82)}\n.fh-v20 .life-chips span::before{background:rgba(126,188,235,.42)}\n.fh-v20 .badge{color:#8fd4ff}\n.fh-v20 .badge.stub{color:rgba(142,188,224,.62)}\n.fh-v20 .dot{background:#79d7ff;box-shadow:0 0 calc(9px*var(--s)) rgba(121,215,255,.8)}\n.fh-v20 .hud .fps{color:rgba(132,178,214,.55)}\n.fh-v20 .cam-hint{margin-top:calc(4px*var(--s));font-size:calc(7px*var(--s));color:rgba(144,190,224,.62);letter-spacing:.06em}\n.fh-v20 .fsbtn{border:1px solid rgba(116,178,228,.28);color:#a9d3f2;background:rgba(5,22,42,.55);border-radius:1px}\n.fh-v20 .fsbtn:hover{border-color:rgba(130,208,255,.65);color:#f2fbff;background:rgba(12,42,74,.72)}\n.fh-v20 .fsbtn.hot{border-color:rgba(126,206,255,.62);color:#eff9ff}\n.fh-v20 footer .logs .t{color:rgba(124,176,214,.58)}\n.fh-v20 .logline{color:rgba(158,200,230,.72);text-shadow:0 1px 4px rgba(0,6,14,.92)}\n.fh-v20 .logline b{color:#8ed7ff}\n.fh-v20 .ctr .k{color:rgba(126,174,212,.55)}\n.fh-v20 .ctr .v{color:rgba(206,234,252,.88);text-shadow:0 1px 5px rgba(0,6,14,.92)}\n.fh-v20 .ctr.hit .v{color:#fff;text-shadow:0 0 10px rgba(121,215,255,.85)}\n.fh-v20 #boxes{z-index:3;pointer-events:none}\n.fh-v20 #boxes .sys-node{\r\n  position:absolute;width:var(--wbase,140px);height:var(--wbase,140px);z-index:10;\r\n  padding:0;border:0;background:none;overflow:visible;\r\n  transform-origin:50% 50%;will-change:transform,opacity;transition:none;cursor:pointer;\r\n}\n.fh-v20 #boxes .sys-node .sn-body{\r\n  position:absolute;inset:0;display:grid;place-items:center;animation:none!important;\r\n  transform-origin:50% 50%;pointer-events:none;\r\n}\n.fh-v20 #boxes .sys-node .sn-ico{\r\n  width:76%;height:76%;display:grid;place-items:center;border-radius:50%;\r\n  color:color-mix(in srgb,var(--c) 32%,#dcefff 68%);\r\n  background:radial-gradient(circle at 50% 48%, rgba(4,16,32,.78) 0%, rgba(4,16,32,.44) 52%, rgba(4,16,32,0) 72%);\r\n  filter:drop-shadow(0 1px 6px rgba(0,8,20,.85)) drop-shadow(0 0 calc(10px*var(--s)) rgba(64,148,255,.20));\r\n  opacity:.94;\r\n  transition:color .28s ease,filter .28s ease,transform .28s cubic-bezier(.2,.7,.25,1);\r\n  will-change:transform,filter;\r\n}\n.fh-v20 #boxes .sys-node .sn-svg{width:100%;height:100%;display:block;overflow:visible;stroke-width:1.30}\n.fh-v20 #boxes .sys-node .sn-flash{display:none!important}\n.fh-v20 #boxes .sys-node .sn-meta{\r\n  position:absolute;left:50%;top:calc(100% - 6%);transform:translateX(-50%);\r\n  display:flex;align-items:center;gap:calc(5px*var(--s));white-space:nowrap;\r\n  font-size:calc(10.8px*var(--s));letter-spacing:.12em;line-height:1.2;\r\n  color:rgba(206,230,250,.86);\r\n  text-shadow:0 1px 3px rgba(0,6,14,.98),0 0 10px rgba(0,6,14,.88);\r\n  transition:color .25s ease;\r\n}\n.fh-v20 #boxes .sys-node .sn-meta b{\r\n  font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-size:.74em;letter-spacing:.10em;\r\n  font-weight:500;color:rgba(140,190,230,.62);transition:color .25s ease;\r\n}\n.fh-v20 #boxes .sys-node:hover .sn-ico,.fh-v20 #boxes .sys-node.is-hot .sn-ico{\r\n  color:color-mix(in srgb,var(--c) 62%,#f4fbff 38%);\r\n  filter:drop-shadow(0 1px 6px rgba(0,8,20,.9)) drop-shadow(0 0 calc(13px*var(--s)) rgba(var(--c-rgb),.56));\r\n  transform:scale(1.035);\r\n}\n.fh-v20 #boxes .sys-node:hover .sn-meta,.fh-v20 #boxes .sys-node.is-hot .sn-meta{color:#fff}\n.fh-v20 #boxes .sys-node:hover .sn-meta b,.fh-v20 #boxes .sys-node.is-hot .sn-meta b{color:color-mix(in srgb,var(--c) 58%,#eaf6ff 42%)}\n.fh-v20 #boxes .sys-node.is-active .sn-ico{animation:none!important}\n.fh-v20 #boxes .sys-node:focus-visible{outline:none}\n.fh-v20 #boxes .sys-node:focus-visible .sn-ico{color:#fff;filter:drop-shadow(0 0 calc(12px*var(--s)) rgba(var(--c-rgb),.55))}\n.fh-v20 .sys-title-wrap{\r\n  position:absolute;z-index:8;left:50%;top:calc(118px*var(--s));transform:translateX(-50%);\r\n  width:min(88vw,1000px);text-align:center;pointer-events:none;\r\n  opacity:1;visibility:visible;--tc:#dff3ff;--tc-rgb:210,235,255;\r\n}\n.fh-v20 .sys-title-wrap::before{\r\n  content:\"\";position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);z-index:-1;\r\n  width:min(70vw,840px);height:170%;pointer-events:none;filter:blur(12px);\r\n  background:radial-gradient(ellipse at 50% 48%, rgba(2,9,20,.82) 0%, rgba(2,9,20,.54) 42%, rgba(2,9,20,0) 72%);\r\n}\n.fh-v20 .sys-title-wrap.on{animation:titleWrapIn .5s cubic-bezier(.16,1,.3,1) both}\n@keyframes titleWrapIn{0%{opacity:0;filter:blur(8px)}100%{opacity:1;filter:blur(0)}}\n.fh-v20 .st-kicker{\r\n  display:inline-flex;align-items:center;justify-content:center;gap:calc(10px*var(--s));\r\n  font-size:calc(9.2px*var(--s));font-weight:600;letter-spacing:.30em;\r\n  color:color-mix(in srgb,var(--tc) 48%,#eef9ff 52%);\r\n  text-shadow:0 1px 4px rgba(0,4,12,.98),0 2px 12px rgba(0,4,12,.88);\r\n}\n.fh-v20 .st-kicker i{display:inline-block;width:calc(46px*var(--s));height:1px;\r\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--tc) 62%,#eef9ff 38%))}\n.fh-v20 .st-kicker i:last-child{transform:scaleX(-1)}\n.fh-v20 .sys-title-wrap.on .st-kicker{animation:titleKickIn .52s cubic-bezier(.16,1,.3,1) both}\n@keyframes titleKickIn{0%{opacity:0;transform:translateY(8px);letter-spacing:.55em}100%{opacity:1;transform:none;letter-spacing:.30em}}\n.fh-v20 .st-name{\r\n  margin-top:calc(4px*var(--s));font-size:calc(40px*var(--s));font-weight:600;line-height:1.12;letter-spacing:.16em;\r\n  color:#f4fbff;text-shadow:0 2px 14px rgba(0,6,14,.96),0 0 30px rgba(0,6,14,.78),0 0 46px rgba(var(--tc-rgb),.20);\r\n  transform-origin:50% 60%;\r\n}\n.fh-v20 .sys-title-wrap.on .st-name{animation:titleSlam .62s cubic-bezier(.16,1,.3,1) both}\n@keyframes titleSlam{\r\n  0%{opacity:0;transform:translateY(14px) scale(1.18);filter:blur(10px);letter-spacing:.38em}\r\n  58%{opacity:1;filter:blur(0);letter-spacing:.155em}\r\n  100%{opacity:1;transform:none;filter:none;letter-spacing:.16em}\r\n}\n.fh-v20 .st-line{\r\n  width:min(52vw,calc(360px*var(--s)));height:1px;margin:calc(6px*var(--s)) auto calc(5px*var(--s));\r\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--tc) 62%,#eef9ff 38%),transparent);\r\n  transform-origin:50% 50%;\r\n}\n.fh-v20 .sys-title-wrap.on .st-line{animation:titleLineIn .7s cubic-bezier(.16,1,.3,1) both}\n@keyframes titleLineIn{0%{transform:scaleX(.15);opacity:0}55%{opacity:1}100%{transform:scaleX(1);opacity:.85}}\n.fh-v20 .st-sub{font-size:calc(8.2px*var(--s));letter-spacing:.22em;color:rgba(196,226,248,.86);\r\n  text-shadow:0 1px 3px rgba(0,4,12,.98),0 1px 9px rgba(0,4,12,.92)}\n.fh-v20 .wheel-dock{\r\n  position:absolute;z-index:7;left:calc(22px*var(--s));right:calc(22px*var(--s));bottom:calc(72px*var(--s));\r\n  transform:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:end;\r\n  width:auto;padding:calc(11px*var(--s)) 0 calc(4px*var(--s));\r\n  pointer-events:auto;opacity:0;animation:dockIn .8s ease .55s forwards;\r\n}\n.fh-v20 .wheel-dock::before{\r\n  content:\"\";position:absolute;left:0;right:0;top:calc(13px*var(--s));height:2px;pointer-events:none;\r\n  background:linear-gradient(90deg,\r\n    rgba(140,194,238,.16) 0%,\r\n    rgba(140,194,238,.48) 4%,\r\n    rgba(140,194,238,.48) 96%,\r\n    rgba(140,194,238,.16) 100%);\r\n  box-shadow:0 0 calc(10px*var(--s)) rgba(100,180,255,.14);\r\n}\n@keyframes dockIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}\n.fh-v20 .dock-item{\r\n  position:relative;z-index:1;background:none;border:0;padding:0 calc(2px*var(--s));cursor:pointer;\r\n  display:flex;flex-direction:column;align-items:center;gap:calc(1.5px*var(--s));\r\n  color:rgba(164,204,234,.68);transition:color .25s ease;\r\n}\n.fh-v20 .dock-item i{\r\n  width:calc(5px*var(--s));height:calc(5px*var(--s));border-radius:50%;margin-bottom:calc(3px*var(--s));\r\n  background:rgba(140,190,230,.56);transition:background .25s,box-shadow .25s,transform .25s;\r\n}\n.fh-v20 .dock-item b{\r\n  font-family:Bahnschrift,Consolas,\"SF Mono\",monospace;font-size:calc(8.4px*var(--s));letter-spacing:.12em;\r\n  color:rgba(140,188,226,.64);transition:color .25s;\r\n}\n.fh-v20 .dock-item span{\r\n  font-size:calc(8.8px*var(--s));letter-spacing:.08em;white-space:nowrap;\r\n  text-shadow:0 1px 4px rgba(0,6,14,.96);\r\n}\n.fh-v20 .dock-item:hover{color:#eef9ff}\n.fh-v20 .dock-item:hover i{background:#bfe4ff}\n.fh-v20 .dock-item.on{color:#f6fbff}\n.fh-v20 .dock-item.on i{background:color-mix(in srgb,var(--c) 55%,#f4fbff 45%);box-shadow:0 0 calc(8px*var(--s)) rgba(var(--c-rgb),.65);transform:scale(1.35)}\n.fh-v20 .dock-item.on b{color:color-mix(in srgb,var(--c) 56%,#eaf6ff 44%)}\n.fh-v20 .dock-item.on span{text-shadow:0 0 calc(9px*var(--s)) rgba(var(--c-rgb),.40),0 1px 4px rgba(0,6,14,.98)}\n.fh-v20 .dt-layer{\r\n  background:\r\n    radial-gradient(ellipse 66% 58% at 24% 44%, rgba(32,104,186,.26) 0%, rgba(10,36,72,.08) 58%, transparent 100%),\r\n    radial-gradient(ellipse 58% 60% at 82% 48%, color-mix(in srgb,var(--sc,#58c9ff) 10%,transparent) 0%, transparent 72%),\r\n    linear-gradient(180deg,#040b15 0%,#061426 52%,#030810 100%)}\n.fh-v20 .dt-layer::before{opacity:.62;background-image:\r\n  radial-gradient(circle at 50% 50%, transparent 0 38%, rgba(1,5,11,.46) 100%),\r\n  radial-gradient(rgba(116,188,240,.14) 1px, transparent 1.35px);\r\n  background-size:100% 100%, calc(28px*var(--s)) calc(28px*var(--s));\r\n  background-position:center, calc(14px*var(--s)) calc(14px*var(--s))}\n.fh-v20 .dt-top{background:rgba(6,20,38,.97);border-bottom:1px solid rgba(104,172,230,.22);box-shadow:0 10px 30px rgba(0,0,0,.25)}\n.fh-v20 .dt-brand h1{color:#e9f5ff}\n.fh-v20 .dt-brand h1 em{color:rgba(152,204,244,.65)}\n.fh-v20 .dt-brand p{color:rgba(126,176,216,.56)}\n.fh-v20 .dt-subject .mono{color:rgba(124,176,216,.55)}\n.fh-v20 .dt-subject b{color:#e5f3ff;font-weight:500}\n.fh-v20 .dt-state{color:rgba(192,228,252,.78);border-color:rgba(116,184,236,.24)!important;background:rgba(10,38,68,.48)!important}\n.fh-v20 .dt-state i{background:#79d7ff!important;box-shadow:0 0 8px rgba(121,215,255,.7)!important;animation:none!important}\n.fh-v20 .dt-holo{border-color:rgba(108,178,236,.24);\r\n  background:linear-gradient(180deg, rgba(9,25,48,.86) 0%, rgba(4,13,28,.84) 100%);\r\n  box-shadow:inset 0 0 calc(60px*var(--s)) rgba(20,70,140,.18)}\n.fh-v20 .holo-grid{opacity:.42;\r\n  background-image:linear-gradient(rgba(112,184,242,.08) 1px, transparent 1px),linear-gradient(90deg, rgba(112,184,242,.08) 1px, transparent 1px);\r\n  background-size:calc(44px*var(--s)) calc(44px*var(--s))}\n.fh-v20 .holo-orbit{opacity:.48;\r\n  background:conic-gradient(from 0deg, transparent 0 24deg, rgba(112,194,255,.34) 44deg, rgba(112,194,255,.06) 62deg, transparent 86deg 360deg)}\n.fh-v20 .holo-pedestal{opacity:.5;filter:none}\n.fh-v20 .holo-title b{text-shadow:none;color:#ebf7ff}\n.fh-v20 .holo-title span{color:rgba(126,184,230,.58)}\n.fh-v20 .holo-scan-st{color:rgba(164,212,244,.72)!important}\n.fh-v20 .holo-scan-st i{background:#79d7ff!important;box-shadow:0 0 7px rgba(121,215,255,.75)!important;animation:none!important}\n.fh-v20 .hc-zh{text-shadow:0 1px 2px rgba(0,0,0,.85);color:#eaf6ff}\n.fh-v20 .holo-bottom{background:rgba(6,19,36,.74);border-top:1px solid rgba(108,178,236,.18)}\n.fh-v20 .holo-foot{color:rgba(132,182,222,.58)}\n.fh-v20 .dash-head{background:rgba(9,24,45,.90);border:1px solid rgba(108,178,236,.18);\r\n  border-left:2px solid color-mix(in srgb,var(--sc,#79D7FF) 68%, rgba(255,255,255,.18));box-shadow:none}\n.fh-v20 .dh-code{background:rgba(11,36,66,.72);border:1px solid color-mix(in srgb,var(--sc,#79D7FF) 40%, rgba(107,182,240,.22));\r\n  color:#eaf7ff;text-shadow:none}\n.fh-v20 .dh-title h2{color:#ebf7ff}\n.fh-v20 .dh-tag{color:rgba(126,178,220,.58)}\n.fh-v20 .sn-chip{border:1px solid rgba(106,172,228,.18);background:rgba(8,26,48,.52);color:rgba(184,220,246,.78)}\n.fh-v20 .sn-chip b{color:rgba(134,184,224,.72)}\n.fh-v20 .sn-chip:hover{border-color:rgba(124,198,250,.42);background:rgba(14,42,76,.62);color:#eff9ff}\n.fh-v20 .sn-chip.on{border-color:color-mix(in srgb,var(--sc,#79D7FF) 50%, rgba(120,190,245,.30));color:#f4fbff;\r\n  background:color-mix(in srgb,var(--sc,#79D7FF) 12%, rgba(10,36,68,.62))}\n.fh-v20 .sn-chip.on b{color:color-mix(in srgb,var(--sc,#79D7FF) 58%,#eaf7ff 42%)}\n.fh-v20 .mod-fx{border-radius:2px;box-shadow:inset 0 1px 0 rgba(142,205,255,.07);\r\n  background:linear-gradient(180deg, rgba(10,27,52,.96) 0%, rgba(6,17,36,.97) 100%)}\n.fh-v20 .mod-fx::before{background:rgba(112,182,240,.15)!important}\n.fh-v20 .mod:hover .mod-fx{background:linear-gradient(180deg, rgba(13,34,64,.97) 0%, rgba(8,22,44,.98) 100%)}\n.fh-v20 .mod-code{color:color-mix(in srgb,var(--mc) 50%,#d9edfb 50%);border:1px solid color-mix(in srgb,var(--mc) 28%,rgba(112,182,240,.16));\r\n  background:rgba(8,26,50,.5)}\n.fh-v20 .mod-go{color:rgba(152,200,236,.55)}\n.fh-v20 .mod:hover .mod-go{color:#edf8ff}\n.fh-v20 .mh-zh{color:#eaf6ff}\n.fh-v20 .mh-en{color:rgba(132,184,224,.58)}\n.fh-v20 .subcap{color:rgba(158,200,232,.65)}\n.fh-v20 .sep{background:rgba(112,182,240,.16)}\n.fh-v20 .kv .cell{border:1px solid rgba(106,172,228,.16);border-left-color:color-mix(in srgb,var(--mc) 48%,rgba(112,182,240,.22));background:rgba(8,26,48,.45)}\n.fh-v20 .kv .cell::before{background:color-mix(in srgb,var(--mc) 60%,transparent)}\n.fh-v20 .kv .cell:hover{border-color:rgba(126,196,252,.30);background:rgba(16,46,84,.52)}\n.fh-v20 .kv .v{text-shadow:none;color:#eaf6ff}\n.fh-v20 .segbar{border:1px solid rgba(106,172,228,.18);background:rgba(8,25,48,.5)}\n.fh-v20 .lbar{background:rgba(108,176,230,.14)}\n.fh-v20 .focus-visual{border:1px solid rgba(108,178,236,.18);background:linear-gradient(180deg, rgba(10,27,52,.94) 0%, rgba(5,14,30,.96) 100%)}\n.fh-v20 .focus-visual::before{opacity:.36;background-image:linear-gradient(rgba(112,182,240,.08) 1px, transparent 1px),linear-gradient(90deg, rgba(112,182,240,.08) 1px, transparent 1px);background-size:calc(44px*var(--s)) calc(44px*var(--s))}\n.fh-v20 .focus-visual .mod-fx{background:linear-gradient(180deg, rgba(10,27,52,.96) 0%, rgba(6,17,36,.97) 100%)}\n.fh-v20 .focus-spec{border:1px solid rgba(108,178,236,.18);background:linear-gradient(180deg, rgba(10,27,52,.95) 0%, rgba(5,14,30,.97) 100%)}\n.fh-v20 .fs-tag{color:color-mix(in srgb,var(--mc) 58%,#e4f4ff 42%)}\n.fh-v20 .fs-title{color:#eef8ff}\n.fh-v20 .fs-h{color:#b9d7ee}\n.fh-v20 .fs-fx{border-left:1px solid color-mix(in srgb,var(--mc) 48%,rgba(112,182,240,.18));background:rgba(8,26,48,.42)}\n.fh-v20 .fs-fx:hover{background:rgba(15,44,80,.5)}\n.fh-v20 .fs-node{border-color:rgba(106,172,228,.16);background:rgba(8,26,48,.42);border-radius:2px}\n.fh-v20 .fs-node:hover{border-color:rgba(126,196,252,.30);background:rgba(15,44,80,.5)}\n.fh-v20 .fs-log-line{border-left:1px solid color-mix(in srgb,var(--mc) 48%,rgba(112,182,240,.18));background:transparent}\n.fh-v20 #theoryLayer{background:rgba(3,10,20,.97)}\n.fh-v20 .th-head{border-bottom:1px solid rgba(108,178,236,.20)}\n.fh-v20 .th-title{color:#eaf6ff}\n.fh-v20 .th-sub{color:rgba(138,190,230,.72)}\n.fh-v20 .titem{border-color:rgba(106,172,228,.14);background:rgba(7,23,44,.55)}\n.fh-v20 .titem:hover{border-color:rgba(126,196,252,.38);background:rgba(14,42,78,.62)}\n.fh-v20{\r\n  --v20-bg:#f4f6f9; --v20-card:#ffffff; --v20-line:#e3e8ef; --v20-line-2:#eef2f7;\r\n  --v20-ink:#0f172a; --v20-sub:#64748b; --v20-mute:#94a3b8;\r\n  --v20-blue:#2563eb; --v20-blue-2:#dbeafe; --v20-green:#10b981; --v20-amber:#f59e0b; --v20-red:#ef4444;\r\n  --v20-side:#0f172a;\r\n}\n.fh-v20{\r\n  width:100%;height:100%;overflow:hidden;background:var(--v20-bg);color:var(--v20-ink);\r\n  font-family:\"Segoe UI\",\"Microsoft YaHei\",\"PingFang SC\",sans-serif;\r\n  -webkit-font-smoothing:antialiased;touch-action:manipulation;user-select:none;\r\n}\n.fh-v20 .stage{\r\n  position:fixed;inset:0;width:100%;height:100%;overflow:hidden;background:var(--v20-bg);color:var(--v20-ink);\r\n}\n.fh-v20 .stage::after,.fh-v20 .stage .fog,.fh-v20 .stage .frame,.fh-v20 .stage .scan{display:none!important}\n.fh-v20 #cv,.fh-v20 #boxes,.fh-v20 #fps,.fh-v20 #camHint,.fh-v20 #ringCap,.fh-v20 #counters,.fh-v20 #lifeChips,.fh-v20 .pet-bubble,.fh-v20 .zzz{display:none!important}\n.fh-v20 #toast{\r\n  z-index:90;bottom:28px;left:50%;transform:translateX(-50%) translateY(10px);\r\n  background:#0f172a;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-size:13px;\r\n  letter-spacing:0;max-width:80vw;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,.25);\r\n}\n.fh-v20 #toast.on{transform:translateX(-50%) translateY(0)}\n.fh-v20 .v20-shell{position:absolute;inset:0;z-index:1;display:flex;background:var(--v20-bg)}\n.fh-v20 .v20-side{\r\n  width:222px;flex:none;height:100%;background:var(--v20-side);color:#cbd5e1;\r\n  display:flex;flex-direction:column;padding:22px 14px 14px;overflow:hidden;\r\n}\n.fh-v20 .v20-logo{display:flex;align-items:center;gap:11px;padding:0 8px 22px}\n.fh-v20 .v20-logo .mark{width:34px;height:34px;flex:none;padding:7px;border-radius:10px;background:var(--v20-blue);color:#fff}\n.fh-v20 .v20-logo h1{font:700 18px/1.15 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:#fff}\n.fh-v20 .v20-logo p{margin-top:3px;font:10px/1.2 Bahnschrift,Consolas,monospace;letter-spacing:.05em;color:#64748b;white-space:nowrap}\n.fh-v20 .v20-side .side-label{font-size:11px;letter-spacing:.12em;color:#64748b;padding:0 11px 8px;font-weight:600}\n.fh-v20 .v20-side .side-label-2{margin-top:22px}\n.fh-v20 .v20-side .wheel-dock{\r\n  position:static;inset:auto;transform:none;width:auto;display:flex;flex-direction:column;gap:3px;\r\n  padding:0;margin:0;opacity:1;animation:none;pointer-events:auto;\r\n}\n.fh-v20 .v20-side .wheel-dock::before{display:none}\n.fh-v20 .v20-side .dock-item{\r\n  display:flex;flex-direction:row;align-items:center;gap:11px;padding:10px 12px;\r\n  border:0;border-radius:9px;background:transparent;color:#cbd5e1;cursor:pointer;text-align:left;\r\n  font:500 14px/1.25 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;transition:background .15s,color .15s;\r\n}\n.fh-v20 .v20-side .dock-item i{width:7px;height:7px;margin:0;flex:none;border-radius:50%;background:var(--c,#60a5fa);opacity:.9;box-shadow:none;transform:none;animation:none}\n.fh-v20 .v20-side .dock-item b{width:22px;flex:none;font:600 11px/1 \"Segoe UI\",sans-serif;letter-spacing:0;color:#64748b}\n.fh-v20 .v20-side .dock-item span{font:500 14px/1.25 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:inherit;text-shadow:none;white-space:nowrap}\n.fh-v20 .v20-side .dock-item:hover{background:#1e293b;color:#f8fafc}\n.fh-v20 .v20-side .dock-item.on{background:var(--v20-blue);color:#fff}\n.fh-v20 .v20-side .dock-item.on b{color:#bfdbfe}\n.fh-v20 .v20-side .dock-item.on i{background:#fff;opacity:1;transform:none;box-shadow:none}\n.fh-v20 .v20-side .side-link{\r\n  display:flex;align-items:center;gap:11px;width:100%;padding:10px 12px;border:0;border-radius:9px;\r\n  background:transparent;color:#cbd5e1;font:500 14px/1.25 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;text-align:left;cursor:pointer;\r\n}\n.fh-v20 .v20-side .side-link span{width:22px;text-align:center;font-size:14px;color:#94a3b8}\n.fh-v20 .v20-side .side-link b{font-weight:500}\n.fh-v20 .v20-side .side-link:hover{background:#1e293b;color:#fff}\n.fh-v20 .v20-side .side-link.hot{background:#1d4ed8;color:#fff}\n.fh-v20 .v20-side .side-link.hot span{color:#bfdbfe}\n.fh-v20 .v20-side .side-spacer{flex:1}\n.fh-v20 .v20-side .side-foot{padding:12px 11px 0;border-top:1px solid #1e293b;font-size:11px;line-height:1.75;color:#64748b}\n.fh-v20 .v20-area{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;gap:12px;padding:20px 28px 12px;overflow:hidden}\n.fh-v20 .v20-top{position:relative;left:auto;right:auto;top:auto;z-index:auto;pointer-events:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;flex:none;min-height:46px}\n.fh-v20 .v20-title{display:flex;align-items:baseline;gap:10px;min-width:0}\n.fh-v20 .v20-title .sys-title-wrap{position:static;inset:auto;transform:none;width:auto;opacity:1!important;visibility:visible!important;pointer-events:none;text-align:left;display:block}\n.fh-v20 .v20-title .sys-title-wrap::before{display:none}\n.fh-v20 .v20-title .sys-title-wrap.on{animation:none!important}\n.fh-v20 .v20-title .st-kicker,.fh-v20 .v20-title .st-line,.fh-v20 .v20-title .st-sub{display:none!important}\n.fh-v20 .v20-title .st-name{margin:0;font:700 25px/1.15 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:var(--v20-ink);text-shadow:none;display:inline-block;animation:none!important}\n.fh-v20 .v20-day{font-size:14px;color:var(--v20-sub);white-space:nowrap;padding-left:4px}\n.fh-v20 .v20-status{display:flex;align-items:center;gap:10px;flex:none}\n.fh-v20 .v20-badge{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 12px;border:1px solid var(--v20-line);border-radius:999px;background:#fff;color:#334155;font-size:12px;font-weight:600;white-space:nowrap}\n.fh-v20 .v20-badge .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--v20-green);box-shadow:none;animation:none}\n.fh-v20 .v20-badge #modeBadge{font:600 12px/1 \"Segoe UI\",sans-serif;letter-spacing:.03em;color:#334155;padding:0;border:0;background:none}\n.fh-v20 .v20-clock{display:flex;flex-direction:column;align-items:flex-end;line-height:1.25;padding:0 4px}\n.fh-v20 .v20-clock #simClock{font:600 15px/1.25 \"Segoe UI\",sans-serif;color:var(--v20-ink);letter-spacing:.01em}\n.fh-v20 .v20-clock #simSub{font-size:11px;line-height:1.3;color:var(--v20-sub);letter-spacing:0;white-space:nowrap}\n.fh-v20 .fsbtn.v20-btn{\r\n  display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 12px;border:1px solid var(--v20-line);\r\n  border-radius:8px;background:#fff;color:#334155;font:500 13px/1 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;\r\n  letter-spacing:0;white-space:nowrap;cursor:pointer;transition:background .15s,border-color .15s,color .15s;\r\n}\n.fh-v20 .fsbtn.v20-btn:hover{background:#f8fafc;border-color:#cbd5e1;color:var(--v20-ink)}\n.fh-v20 .fsbtn.v20-btn.strong{background:var(--v20-blue);border-color:var(--v20-blue);color:#fff}\n.fh-v20 .fsbtn.v20-btn.strong:hover{background:#1d4ed8;border-color:#1d4ed8;color:#fff}\n.fh-v20 .fsbtn.v20-btn.hot{background:var(--v20-blue);border-color:var(--v20-blue);color:#fff}\n.fh-v20 .v20-main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.36fr) minmax(310px,.78fr);gap:16px}\n.fh-v20 .hero-card{\r\n  position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;background:var(--v20-card);\r\n  border:1px solid var(--v20-line);border-radius:18px;box-shadow:0 1px 2px rgba(15,23,42,.04);\r\n  padding:14px 16px 12px;overflow:hidden;\r\n}\n.fh-v20 .hero-head{flex:none;display:flex;justify-content:space-between;align-items:center;height:28px;margin-bottom:8px}\n.fh-v20 .hero-pill{display:inline-flex;align-items:center;gap:7px;padding:5px 10px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:12px;font-weight:600;letter-spacing:.01em}\n.fh-v20 .hero-pill i{width:6px;height:6px;border-radius:50%;background:var(--v20-green)}\n.fh-v20 .hero-mood{font-size:13px;color:var(--v20-sub);white-space:nowrap}\n.fh-v20 .hero-stage{position:relative;flex:1;min-height:0;border-radius:14px;overflow:hidden;\r\n  background:linear-gradient(150deg,#dbeafe 0%,#ede9fe 54%,#fce7f3 100%)}\n.fh-v20 .hero-stage::before{content:\"\";position:absolute;left:50%;top:56%;width:78%;height:78%;transform:translate(-50%,-50%);border-radius:50%;\r\n  background:radial-gradient(ellipse,rgba(255,255,255,.64) 0%,rgba(255,255,255,.16) 48%,rgba(255,255,255,0) 72%)}\n.fh-v20 .hero-foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:11px;min-width:0}\n.fh-v20 .hero-id{display:flex;flex-direction:column;gap:2px;min-width:0}\n.fh-v20 .hero-id b{font-size:16px;font-weight:650;color:var(--v20-ink);line-height:1.25}\n.fh-v20 .hero-id span{font-size:13px;color:var(--v20-sub);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .hero-life{font-size:12px;color:var(--v20-sub);white-space:nowrap;flex:none}\n.fh-v20 .pet-wrap{position:absolute;z-index:2;left:50%;top:50%}\n.fh-v20 .pet-wrap .pet-halo{display:none}\n.fh-v20 .pet-wrap .pet-img,.fh-v20 .pet-wrap .pet-vid{\r\n  filter:brightness(1.03) contrast(1.02) saturate(1.03) drop-shadow(0 18px 24px rgba(15,23,42,.16));\r\n}\n.fh-v20 .pet-wrap.uneasy .pet-vid{filter:brightness(.92) saturate(.9) drop-shadow(0 18px 24px rgba(15,23,42,.16))}\n.fh-v20 .pet-wrap.uneasy .pet-img{filter:brightness(.92) saturate(.9) drop-shadow(0 18px 24px rgba(15,23,42,.16))}\n.fh-v20 .v20-sidecol{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0}\n.fh-v20 .v20-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none}\n.fh-v20 .v20-kpi{display:flex;flex-direction:column;gap:4px;background:var(--v20-card);border:1px solid var(--v20-line);border-radius:14px;padding:12px 15px 11px;box-shadow:0 1px 2px rgba(15,23,42,.03)}\n.fh-v20 .v20-kpi span{font-size:12px;color:var(--v20-sub);line-height:1.25}\n.fh-v20 .v20-kpi b{font:650 24px/1.15 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:-.02em;color:var(--v20-ink);font-variant-numeric:tabular-nums}\n.fh-v20 .v20-kpi b small{font-size:13px;font-weight:400;color:var(--v20-sub);letter-spacing:0;margin-left:2px}\n.fh-v20 .v20-kpi em{font-style:normal;font-size:12px;color:#059669;line-height:1.2}\n.fh-v20 .v20-card{background:var(--v20-card);border:1px solid var(--v20-line);border-radius:14px;padding:13px 16px 12px;box-shadow:0 1px 2px rgba(15,23,42,.03);min-height:0}\n.fh-v20 .v20-card .card-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px}\n.fh-v20 .v20-card .card-head h3{font-size:15px;font-weight:650;letter-spacing:0;color:var(--v20-ink)}\n.fh-v20 .v20-card .card-head span{font-size:12px;color:var(--v20-sub)}\n.fh-v20 .v20-card.readings{flex:none}\n.fh-v20 .reading-list{display:flex;flex-direction:column;gap:9px}\n.fh-v20 .reading-row{display:grid;grid-template-columns:66px 1fr 42px;align-items:center;gap:10px}\n.fh-v20 .reading-row .rk{font-size:13px;color:#475569}\n.fh-v20 .reading-row .bar{height:7px;border-radius:99px;background:#e8edf4;overflow:hidden}\n.fh-v20 .reading-row .bar i{display:block;height:100%;border-radius:99px;transition:width .32s ease}\n.fh-v20 .reading-row .rv{font:600 12px/1 \"Segoe UI\",sans-serif;color:#334155;text-align:right;font-variant-numeric:tabular-nums}\n.fh-v20 .v20-card.events{flex:1;display:flex;flex-direction:column;overflow:hidden}\n.fh-v20 .v20-logs{display:flex;flex-direction:column;min-height:0;overflow:hidden}\n.fh-v20 .v20-logs .logline{\r\n  display:flex;align-items:baseline;gap:8px;padding:7px 0;border-bottom:1px solid var(--v20-line-2);\r\n  font:400 13px/1.5 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:#475569;\r\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:none;\r\n}\n.fh-v20 .v20-logs .logline:last-child{border-bottom:0}\n.fh-v20 .v20-logs .logline b{\r\n  flex:none;margin:0;padding:1px 6px;border-radius:4px;background:#eff6ff;color:var(--v20-blue);\r\n  font:600 11px/1.4 \"Segoe UI\",sans-serif;letter-spacing:.01em;\r\n}\n.fh-v20 .v20-foot{position:relative;left:auto;right:auto;bottom:auto;z-index:auto;pointer-events:auto;flex:none;display:flex;justify-content:space-between;align-items:center;font-size:12px;line-height:18px;color:#94a3b8;white-space:nowrap}\n.fh-v20 .v20-foot span:last-child{color:#94a3b8}\n.fh-v20 #theoryLayer{\r\n  z-index:35;background:var(--v20-bg);color:var(--v20-ink);padding:24px 30px 30px;overflow:auto;\r\n  backdrop-filter:none;\r\n}\n.fh-v20 #theoryLayer .th-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;border-bottom:1px solid var(--v20-line);padding-bottom:14px}\n.fh-v20 #theoryLayer .th-title{font:700 24px/1.2 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:-.01em;color:var(--v20-ink)}\n.fh-v20 #theoryLayer .th-sub{margin-top:7px;font-size:14px;line-height:1.55;color:var(--v20-sub);letter-spacing:0;max-width:920px}\n.fh-v20 #theoryLayer .theory-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:14px;margin-top:18px}\n.fh-v20 #theoryLayer .tcol{border-top:3px solid var(--c);padding-top:10px;min-width:0}\n.fh-v20 #theoryLayer .tcol-hd{display:flex;align-items:baseline;gap:7px;margin-bottom:9px}\n.fh-v20 #theoryLayer .tcol-hd b{font:700 13px/1.2 \"Segoe UI\",sans-serif;color:var(--c);letter-spacing:.02em}\n.fh-v20 #theoryLayer .tcol-hd span{font-size:15px;font-weight:650;color:var(--v20-ink)}\n.fh-v20 #theoryLayer .titem{display:block;background:#fff;border:1px solid var(--v20-line);border-radius:10px;padding:9px 11px 10px;margin-bottom:7px;cursor:pointer;transition:border-color .15s,background .15s;box-shadow:0 1px 1px rgba(15,23,42,.025)}\n.fh-v20 #theoryLayer .titem:hover{border-color:#cbd5e1;background:#f8fafc}\n.fh-v20 #theoryLayer .titem .sid{font:600 11px/1.2 \"Segoe UI\",sans-serif;color:var(--c);letter-spacing:.02em}\n.fh-v20 #theoryLayer .titem b{display:block;font-size:14px;font-weight:650;color:var(--v20-ink);margin:2px 0 4px;letter-spacing:0;line-height:1.3}\n.fh-v20 #theoryLayer .titem p{font-size:12px;line-height:1.5;color:var(--v20-sub);letter-spacing:0}\n.fh-v20 #theoryLayer .titem .lv{margin-top:5px;font:400 11px/1.4 \"Segoe UI\",sans-serif;color:#64748b;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 #layerClose{flex:none;margin-top:2px}\n.fh-v20 .dt-layer{\r\n  background:var(--v20-bg)!important;color:var(--v20-ink);overflow:hidden;\r\n}\n.fh-v20 .dt-layer::before,.fh-v20 .dt-layer::after{display:none!important}\n.fh-v20 .dt-layer.on{background:var(--v20-bg)!important}\n.fh-v20 .dt-top{\r\n  position:relative;z-index:3;flex:none;display:flex;align-items:center;gap:16px;height:62px;\r\n  padding:0 24px;background:#fff;border-bottom:1px solid var(--v20-line);box-shadow:none;\r\n}\n.fh-v20 .dt-brand{display:flex;align-items:center;gap:10px;flex:none;min-width:0}\n.fh-v20 .dt-brand .mark{width:30px;height:30px;flex:none;padding:5px;border-radius:9px;background:var(--v20-blue);color:#fff;filter:none}\n.fh-v20 .dt-brand h1{font:700 18px/1.15 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:var(--v20-ink);white-space:nowrap;text-shadow:none}\n.fh-v20 .dt-brand h1 em{display:none}\n.fh-v20 .dt-brand p{margin-top:2px;font:10px/1.2 Bahnschrift,Consolas,monospace;letter-spacing:.05em;color:var(--v20-sub);white-space:nowrap}\n.fh-v20 .dt-subject{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:nowrap;white-space:nowrap}\n.fh-v20 .dt-subject span{font-size:12px;letter-spacing:0;color:var(--v20-sub);white-space:nowrap}\n.fh-v20 .dt-subject b{font-size:15px;font-weight:650;letter-spacing:0;color:var(--v20-ink);white-space:nowrap}\n.fh-v20 .dt-subject .mono{font:500 12px/1.2 \"Segoe UI\",sans-serif;color:var(--v20-sub);padding:4px 8px;background:#f1f5f9;border-radius:6px}\n.fh-v20 .dt-actions{display:flex;align-items:center;gap:8px;flex:none}\n.fh-v20 .dt-state{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:999px;border:1px solid var(--v20-line)!important;background:#fff!important;color:#334155!important;font:500 12px/1 \"Segoe UI\",sans-serif;letter-spacing:0;white-space:nowrap}\n.fh-v20 .dt-state i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--v20-green)!important;box-shadow:none!important;animation:none!important}\n.fh-v20 .dt-wrap{\r\n  position:relative;z-index:2;flex:1;min-height:0;display:grid;grid-template-columns:minmax(300px,31vw) minmax(0,1fr);\r\n  gap:14px;padding:14px 24px 18px;\r\n}\n.fh-v20 .dt-holo{\r\n  position:relative;min-height:0;overflow:hidden;border:1px solid var(--v20-line)!important;border-radius:18px;\r\n  background:linear-gradient(155deg,#dbeafe 0%,#ede9fe 55%,#fce7f3 100%)!important;box-shadow:0 1px 2px rgba(15,23,42,.04)!important;\r\n}\n.fh-v20 .dt-holo::before,.fh-v20 .dt-holo::after{display:none!important}\n.fh-v20 .dt-holo .holo-title{position:absolute;left:18px;top:16px;z-index:3;display:flex;align-items:baseline;gap:8px}\n.fh-v20 .dt-holo .holo-title b{font-size:16px;font-weight:650;letter-spacing:0;color:var(--v20-ink);white-space:nowrap}\n.fh-v20 .dt-holo .holo-title span{font-size:12px;letter-spacing:0;color:var(--v20-sub);white-space:nowrap}\n.fh-v20 .dt-holo .holo-calls,.fh-v20 .dt-holo .holo-foot,.fh-v20 .dt-holo .holo-grid,.fh-v20 .dt-holo .holo-ruler,.fh-v20 .dt-holo .holo-leaders,.fh-v20 .dt-holo .holo-pedestal,.fh-v20 .dt-holo .holo-motes,.fh-v20 .dt-holo .holo-scan-line{display:none!important}\n.fh-v20 .dt-holo .holo-bottom{\r\n  position:absolute;left:14px;right:14px;bottom:14px;z-index:3;display:grid;grid-template-columns:1.05fr .95fr;gap:10px;\r\n  padding:10px 13px 11px;border:1px solid rgba(255,255,255,.72);border-radius:12px;background:rgba(255,255,255,.78);\r\n  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 4px 16px rgba(15,23,42,.06);\r\n}\n.fh-v20 .dt-holo .hb-item{min-width:0}\n.fh-v20 .dt-holo .hb-k{font-size:11px;letter-spacing:0;color:var(--v20-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .dt-holo .hb-v{font-size:16px;font-weight:650;letter-spacing:0;line-height:1.35;color:var(--v20-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:none}\n.fh-v20 .dt-holo .hb-v.warm,.fh-v20 .dt-holo .hb-v.cool{color:var(--v20-ink);text-shadow:none}\n.fh-v20 .dt-holo .hb-sub{margin-top:2px;font-size:11px;line-height:1.4;letter-spacing:0;color:var(--v20-sub);white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.fh-v20 .dt-main{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;gap:12px;overflow:hidden;animation:none!important}\n.fh-v20 .dash-head{\r\n  flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;min-width:0;min-height:0;\r\n  padding:12px 14px;background:#fff;border:1px solid var(--v20-line);border-radius:14px;box-shadow:0 1px 2px rgba(15,23,42,.03);\r\n}\n.fh-v20 .dh-title{display:flex;align-items:baseline;gap:9px;flex:none;min-width:0}\n.fh-v20 .dh-code{font:600 12px/1.3 \"Segoe UI\",sans-serif;color:var(--v20-blue);background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:2px 8px;letter-spacing:.02em;text-shadow:none}\n.fh-v20 .dh-title h2{font:650 19px/1.25 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;color:var(--v20-ink);letter-spacing:0;white-space:nowrap;text-shadow:none}\n.fh-v20 .dh-tag{font:400 11px/1.3 \"Segoe UI\",sans-serif;letter-spacing:.02em;color:var(--v20-sub);white-space:nowrap;margin-left:2px}\n.fh-v20 .sub-nav{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px;padding:0;justify-content:flex-start;min-width:0}\n.fh-v20 .sub-nav .sn-chip{\r\n  flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border:1px solid var(--v20-line);\r\n  border-radius:8px;background:#f8fafc;color:#475569;font-size:13px;line-height:1.35;letter-spacing:0;cursor:pointer;\r\n  transition:border-color .15s,background .15s,color .15s;white-space:nowrap;text-shadow:none;\r\n}\n.fh-v20 .sub-nav .sn-chip b{font:600 11px/1.2 \"Segoe UI\",sans-serif;color:var(--v20-blue);letter-spacing:.02em}\n.fh-v20 .sub-nav .sn-chip:hover{border-color:#cbd5e1;background:#f1f5f9;color:var(--v20-ink)}\n.fh-v20 .sub-nav .sn-chip.on{border-color:#93c5fd;background:#eff6ff;color:#1d4ed8;box-shadow:none}\n.fh-v20 .dash-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#cbd5e1 transparent;padding-right:4px}\n.fh-v20 .dash-body::-webkit-scrollbar{width:6px}\n.fh-v20 .dash-body::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:99px}\n.fh-v20 #dtDash{\r\n  \r\n  filter:invert(1) hue-rotate(180deg);min-height:100%;--s:1.45;\r\n}\n.fh-v20 .dt-layer.on #dtDash{min-height:0!important;flex:1 1 0!important}\n.fh-v20 #dtDash *{text-shadow:none!important}\n.fh-v20 #dtDash .dash-grid{min-height:calc(560px*var(--s))}\n.fh-v20 #dtDash .mod{border-radius:12px}\n.fh-v20 #dtDash .mh-en,.fh-v20 #dtDash .mh small,.fh-v20 #dtDash .dh-tag{display:none!important}\n.fh-v20 .dh-tag{display:none!important}\n.fh-v20 #dtDash .mh{padding-right:0}\n.fh-v20 #dtDash .offline-kv .rowline .rl-k{white-space:normal;line-height:1.2}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-loop{width:54px!important;height:54px!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-loop b{font-size:16px!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-wrap{gap:8px!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-kv .rowline{gap:4px!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-kv .rl-k{font-size:11.5px!important;letter-spacing:0!important;white-space:nowrap!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .offline-kv .rl-v{font-size:12px!important;width:22px!important;text-align:right!important}\n.fh-v20 #dtDash .slot[data-area=\"s-m45\"] .subcap{display:none!important}\n@media (max-width:1240px){.fh-v20 .v20-side{width:196px;padding:18px 12px 12px}\n.fh-v20 .v20-side .dock-item,.fh-v20 .v20-side .side-link{padding:9px 10px;font-size:13.5px}\n.fh-v20 .v20-side .dock-item span{font-size:13.5px}\n.fh-v20 .v20-logo h1{font-size:17px}\n.fh-v20 .v20-logo p{font-size:9px}\n.fh-v20 .v20-area{padding:15px 20px 10px;gap:10px}\n.fh-v20 .v20-top{min-height:42px;gap:10px}\n.fh-v20 .v20-title .st-name{font-size:22px}\n.fh-v20 .v20-day{font-size:13px}\n.fh-v20 .v20-clock #simClock{font-size:14px}\n.fh-v20 .v20-clock #simSub{font-size:10.5px}\n.fh-v20 .fsbtn.v20-btn{height:30px;padding:0 10px;font-size:12.5px}\n.fh-v20 .v20-main{gap:12px;grid-template-columns:minmax(0,1.28fr) minmax(288px,.8fr)}\n.fh-v20 .hero-card{padding:11px 13px 10px;border-radius:16px}\n.fh-v20 .hero-head{height:25px;margin-bottom:6px}\n.fh-v20 .hero-pill{font-size:11.5px;padding:4px 9px}\n.fh-v20 .hero-mood{font-size:12px}\n.fh-v20 .hero-foot{padding-top:8px}\n.fh-v20 .hero-id b{font-size:15px}\n.fh-v20 .hero-id span{font-size:12px}\n.fh-v20 .hero-life{font-size:11px}\n.fh-v20 .v20-sidecol{gap:10px}\n.fh-v20 .v20-kpis{gap:9px}\n.fh-v20 .v20-kpi{padding:9px 12px 9px;border-radius:12px}\n.fh-v20 .v20-kpi span{font-size:11.5px}\n.fh-v20 .v20-kpi b{font-size:21px}\n.fh-v20 .v20-kpi em{font-size:11px}\n.fh-v20 .v20-card{padding:11px 13px 10px;border-radius:12px}\n.fh-v20 .v20-card .card-head{margin-bottom:8px}\n.fh-v20 .v20-card .card-head h3{font-size:14px}\n.fh-v20 .v20-card .card-head span{font-size:11px}\n.fh-v20 .reading-list{gap:7px}\n.fh-v20 .reading-row{grid-template-columns:58px 1fr 38px;gap:8px}\n.fh-v20 .reading-row .rk{font-size:12px}\n.fh-v20 .v20-logs .logline{font-size:12px;padding:6px 0}\n.fh-v20 .v20-foot{font-size:11px}\n.fh-v20 .dt-top{height:54px;padding:0 18px;gap:12px}\n.fh-v20 .dt-brand p{display:none}\n.fh-v20 .dt-subject b{font-size:14px}\n.fh-v20 .dt-wrap{padding:12px 18px 14px;gap:12px;grid-template-columns:minmax(280px,31vw) minmax(0,1fr)}\n.fh-v20 .dt-holo .holo-title{left:14px;top:13px}\n.fh-v20 .dt-holo .holo-bottom{left:10px;right:10px;bottom:10px;padding:8px 10px 9px}\n.fh-v20 .dt-holo .hb-v{font-size:14px}\n.fh-v20 .dt-holo .hb-sub{font-size:10px}\n.fh-v20 .dash-head{padding:10px 12px;gap:8px 10px}\n.fh-v20 .dh-title h2{font-size:17px}\n.fh-v20 .sub-nav .sn-chip{font-size:12px;padding:4px 8px}\n.fh-v20 #dtDash{--s:1.24}\n.fh-v20 #theoryLayer{padding:20px 22px 24px}\n.fh-v20 #theoryLayer .theory-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n}\n@media (max-width:980px){.fh-v20 .v20-side{width:70px;padding:14px 8px}\n.fh-v20 .v20-logo{margin-bottom:10px;padding:0 6px 12px;justify-content:center}\n.fh-v20 .v20-logo>div,.fh-v20 .v20-side .side-label,.fh-v20 .v20-side .dock-item b,.fh-v20 .v20-side .dock-item span,.fh-v20 .v20-side .side-link b,.fh-v20 .v20-side .side-foot{display:none}\n.fh-v20 .v20-side .dock-item,.fh-v20 .v20-side .side-link{justify-content:center;padding:10px}\n.fh-v20 .v20-side .dock-item i{width:11px;height:11px}\n}\n@media (max-height:790px){.fh-v20 .v20-area{padding-top:13px}\n.fh-v20 .v20-foot{line-height:16px}\n}\n@media (orientation:portrait) and (max-width:900px){.fh-v20 .rotate-hint{display:none}\n}\n@media (prefers-reduced-motion: reduce){.fh-v20 *,.fh-v20 *::before,.fh-v20 *::after{\r\n    animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important;\r\n  }\n}\n.fh-v20{\r\n  --v20-bg:#f2e4cf; --v20-card:rgba(255,250,241,.86); --v20-line:rgba(118,84,52,.16); --v20-line-2:rgba(118,84,52,.10);\r\n  --v20-ink:#3c2a1c; --v20-sub:#88694f; --v20-mute:#a78b70;\r\n  --v20-blue:#4d7894; --v20-green:#6fa88e; --v20-amber:#e2a552; --v20-red:#d66f5a;\r\n  --life-cream:#fff7e9; --life-ink:#3b2717;\r\n}\n.fh-v20{background:var(--v20-bg);color:var(--v20-ink)}\n.fh-v20 .life-stage{\r\n  background:\r\n    radial-gradient(ellipse 58% 64% at 58% 22%, rgba(255,240,197,.96) 0%, rgba(255,240,197,0) 62%),\r\n    radial-gradient(ellipse 85% 80% at 50% 72%, rgba(255,249,235,.62) 0%, rgba(255,249,235,0) 66%),\r\n    linear-gradient(180deg,#f8efdd 0%,#f1e0c4 48%,#e3c59d 100%);\r\n}\n.fh-v20 .life-stage::before{\r\n  content:\"\";position:absolute;inset:0;pointer-events:none;z-index:0;\r\n  background:\r\n    linear-gradient(117deg,rgba(255,247,221,.44) 0%,rgba(255,247,221,.16) 22%,rgba(255,247,221,0) 44%),\r\n    repeating-linear-gradient(94deg,rgba(255,250,233,.08) 0 2px,rgba(255,250,233,0) 2px 96px);\r\n  mix-blend-mode:screen;\r\n}\n.fh-v20 .life-shell{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;gap:10px;padding:18px 28px 11px}\n.fh-v20 .life-brand{display:flex;align-items:center;gap:11px;flex:none;min-width:0}\n.fh-v20 .life-mark{width:36px;height:36px;padding:7px;border-radius:11px;display:grid;place-items:center;background:#3b2a1c;color:#ffedcf;box-shadow:0 8px 18px rgba(82,54,29,.18)}\n.fh-v20 .life-mark svg{width:100%;height:100%}\n.fh-v20 .life-brand h1{font:700 18px/1.15 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.03em;color:#3a2618}\n.fh-v20 .life-brand p{margin-top:3px;font:10px/1.2 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.07em;color:#9b7c60;white-space:nowrap}\n.fh-v20 .v20-title{display:flex;align-items:baseline;gap:8px;min-width:0}\n.fh-v20 .v20-title .st-name{font-family:\"Songti SC\",\"Noto Serif SC\",\"SimSun\",serif;font-weight:700;letter-spacing:.08em;color:#3b2717;font-size:25px}\n.fh-v20 .v20-title .v20-day{color:#a17f5e;font-size:13px;letter-spacing:.03em}\n.fh-v20 .v20-title .v20-day::before{content:\"·\";color:#bf9d7c;margin-right:8px}\n.fh-v20 .v20-badge{background:rgba(255,249,237,.74);border-color:rgba(118,84,52,.16);color:#5d4531;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}\n.fh-v20 .v20-badge #modeBadge{color:#5d4531}\n.fh-v20 .v20-badge .dot{background:#dc9a57}\n.fh-v20 .v20-clock #simClock{color:#3b2717}\n.fh-v20 .v20-clock #simSub{color:#96775b}\n.fh-v20 .fsbtn.v20-btn{background:rgba(255,249,237,.72);border-color:rgba(118,84,52,.16);color:#5d4531;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}\n.fh-v20 .fsbtn.v20-btn:hover{background:#fff6e4;border-color:rgba(118,84,52,.30);color:#2e1d11}\n.fh-v20 .fsbtn.v20-btn.strong{background:#3b2a1c;border-color:#3b2a1c;color:#fff4e2}\n.fh-v20 .fsbtn.v20-btn.strong:hover{background:#523a27;border-color:#523a27;color:#fff8ec}\n.fh-v20 .fsbtn.v20-btn.hot{background:#8a5c3a;border-color:#8a5c3a;color:#fff7e9}\n.fh-v20 .life-main{flex:1;min-height:0;display:grid;grid-template-columns:276px minmax(0,1fr) 342px;gap:16px}\n.fh-v20 .life-left{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0;padding-top:4px}\n.fh-v20 .life-tag{display:flex;align-items:center;gap:10px;padding:1px 4px 2px}\n.fh-v20 .life-pulse{width:9px;height:9px;border-radius:50%;flex:none;background:#db775b;box-shadow:0 0 0 5px rgba(219,119,91,.15);animation:lifePulse 2.8s ease-in-out infinite}\n@keyframes lifePulse{0%,100%{box-shadow:0 0 0 4px rgba(219,119,91,.12)}50%{box-shadow:0 0 0 8px rgba(219,119,91,.04)}}\n.fh-v20 .life-tag b{display:block;font:650 15px/1.25 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;color:#4b3220;letter-spacing:.03em}\n.fh-v20 .life-tag span{display:block;margin-top:2px;font:9.5px/1.2 \"Segoe UI\",sans-serif;letter-spacing:.11em;color:#9c7e61}\n.fh-v20 .life-left .v20-kpis{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none}\n.fh-v20 .life-left .v20-kpi{background:rgba(255,250,241,.78);border:1px solid rgba(255,255,255,.68);border-radius:15px;padding:12px 13px 11px;box-shadow:0 9px 24px rgba(111,76,42,.08);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}\n.fh-v20 .life-left .v20-kpi span{color:#977a5f;font-size:12px}\n.fh-v20 .life-left .v20-kpi b{color:#3b2717}\n.fh-v20 .life-left .v20-kpi b small{color:#977a5f}\n.fh-v20 .life-left .v20-kpi em{color:#578b77}\n.fh-v20 .life-left-note{margin-top:auto;padding:8px 4px 3px;font-size:12.5px;line-height:1.9;color:#95765a;letter-spacing:.02em}\n.fh-v20 .life-center{min-width:0;min-height:0;display:flex;flex-direction:column;gap:9px}\n.fh-v20 .life-window{\r\n  position:relative;flex:1;min-height:0;overflow:hidden;border-radius:170px 170px 24px 24px;\r\n  border:8px solid #fff8ec;\r\n  background:\r\n    radial-gradient(circle at 75% 21%, #fff9db 0%, rgba(255,238,179,.95) 4%, rgba(255,229,169,.55) 9%, rgba(255,236,194,0) 22%),\r\n    radial-gradient(ellipse 24% 7% at 25% 29%, rgba(255,255,255,.85) 0%, rgba(255,255,255,0) 72%),\r\n    radial-gradient(ellipse 20% 6% at 73% 41%, rgba(255,255,255,.6) 0%, rgba(255,255,255,0) 72%),\r\n    radial-gradient(ellipse 26% 7% at 42% 21%, rgba(255,255,255,.36) 0%, rgba(255,255,255,0) 72%),\r\n    linear-gradient(180deg,#9dc8e5 0%,#c6deea 38%,#f7e1be 76%,#f3d2a4 100%);\r\n  box-shadow:inset 0 0 58px rgba(62,104,132,.25), 0 24px 46px rgba(98,64,33,.18), 0 2px 0 rgba(255,255,255,.66);\r\n}\n.fh-v20 .life-window::after{\r\n  content:\"\";position:absolute;inset:0;pointer-events:none;z-index:1;opacity:.7;\r\n  background:\r\n    linear-gradient(90deg,transparent 49.35%,rgba(255,249,238,.44) 49.65%,rgba(255,249,238,.44) 50.35%,transparent 50.65%),\r\n    linear-gradient(0deg,transparent 45.8%,rgba(255,249,238,.36) 46%,rgba(255,249,238,.36) 46.5%,transparent 46.7%);\r\n}\n.fh-v20 .life-window::before{\r\n  content:\"\";position:absolute;inset:0;pointer-events:none;z-index:1;\r\n  background:linear-gradient(122deg,rgba(255,250,225,.34) 0%,rgba(255,250,225,.08) 18%,rgba(255,250,225,0) 34%);\r\n}\n.fh-v20 .life-caption{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 4px;min-width:0}\n.fh-v20 .caption-id{display:flex;flex-direction:column;gap:2px;min-width:0}\n.fh-v20 .caption-id b{font:650 15px/1.3 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;color:#3a2718}\n.fh-v20 .caption-id span{font-size:12.5px;line-height:1.35;color:#8a6a4f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .caption-meta{display:flex;flex-direction:column;align-items:flex-end;gap:2px;font-size:11.5px;line-height:1.3;color:#907154;white-space:nowrap;flex:none}\n.fh-v20 .life-right{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0}\n.fh-v20 .life-right .v20-card{background:rgba(255,250,241,.80);border:1px solid rgba(255,255,255,.68);box-shadow:0 10px 26px rgba(111,76,42,.08);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}\n.fh-v20 .life-right .v20-card .card-head h3{color:#4b3220}\n.fh-v20 .life-right .v20-card .card-head span{color:#987b60}\n.fh-v20 .life-right .reading-row .rk{color:#6c513a}\n.fh-v20 .life-right .reading-row .bar{background:rgba(112,78,44,.11)}\n.fh-v20 .life-right .reading-row .rv{color:#5b4230}\n.fh-v20 .life-right .v20-logs .logline{color:#6a4f3a;border-bottom-color:rgba(118,84,52,.10)}\n.fh-v20 .life-right .v20-logs .logline b{background:rgba(223,169,95,.20);color:#8a5a31}\n.fh-v20 .life-dock{\r\n  flex:none;display:flex;align-items:center;gap:10px;height:62px;padding:7px 10px 7px 14px;border-radius:17px;\r\n  background:rgba(255,248,234,.74);border:1px solid rgba(255,255,255,.74);box-shadow:0 12px 28px rgba(96,63,31,.10);\r\n  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);\r\n}\n.fh-v20 .dock-label{flex:none;font-size:12px;color:#9c7d61;letter-spacing:.04em;white-space:nowrap}\n.fh-v20 .life-dock .wheel-dock{\r\n  position:static;inset:auto;transform:none;flex:1;min-width:0;width:auto;height:auto;padding:0;margin:0;\r\n  display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;opacity:1!important;animation:none!important;pointer-events:auto;background:none;\r\n}\n.fh-v20 .life-dock .wheel-dock::before{display:none}\n.fh-v20 .life-dock .dock-item{\r\n  display:flex;flex-direction:row;align-items:center;justify-content:center;gap:6px;padding:8px 5px;border:1px solid transparent;\r\n  border-radius:10px;background:transparent;color:#654c39;letter-spacing:0;cursor:pointer;text-align:center;white-space:nowrap;\r\n  font:500 13px/1.2 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;transition:background .15s,border-color .15s,color .15s;\r\n}\n.fh-v20 .life-dock .dock-item i{width:6px;height:6px;flex:none;margin:0;border-radius:50%;background:var(--c,#c58c55);opacity:.9;box-shadow:none;transform:none;animation:none}\n.fh-v20 .life-dock .dock-item b{flex:none;font:600 10.5px/1 \"Segoe UI\",sans-serif;letter-spacing:.02em;color:#ad8e71}\n.fh-v20 .life-dock .dock-item span{font:500 13px/1.2 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;color:inherit;text-shadow:none;white-space:nowrap}\n.fh-v20 .life-dock .dock-item:hover{background:rgba(255,255,255,.55);color:#3b2717}\n.fh-v20 .life-dock .dock-item.on{background:#3b2a1c;color:#fff4e2;border-color:#3b2a1c;box-shadow:0 8px 18px rgba(63,42,24,.20)}\n.fh-v20 .life-dock .dock-item.on b{color:#d6bc9d}\n.fh-v20 .life-dock .dock-item.on i{background:#f4c26f;opacity:1}\n.fh-v20 .life-all{flex:none;padding:9px 12px;border:1px solid rgba(118,84,52,.20);border-radius:10px;background:rgba(255,251,243,.50);color:#6b4f38;font:500 12.5px/1.2 \"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:0;cursor:pointer;white-space:nowrap}\n.fh-v20 .life-all:hover{background:#fff7e7;color:#3b2717}\n.fh-v20 .life-all.hot{background:#8a5c3a;border-color:#8a5c3a;color:#fff7e9}\n.fh-v20 .life-foot{position:relative;left:auto;right:auto;bottom:auto;z-index:auto;pointer-events:auto;flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#a3886b;font-size:11.5px;line-height:16px;white-space:nowrap}\n.fh-v20 .dt-layer{background:#f3e7d5!important}\n.fh-v20 .dt-top{background:rgba(255,248,236,.92)!important;border-bottom-color:var(--v20-line)!important}\n.fh-v20 .dt-brand .mark{background:#3b2a1c;color:#ffedcf}\n.fh-v20 .dt-brand h1{color:#3b2717}\n.fh-v20 .dt-brand p{color:#9a7c60}\n.fh-v20 .dt-state{background:rgba(255,249,237,.80)!important;border-color:var(--v20-line)!important;color:#5d4531!important}\n.fh-v20 .dt-holo{background:linear-gradient(160deg,#b5d4e7 0%,#ecdcc5 55%,#f2d3ad 100%)!important;border-color:rgba(255,255,255,.7)!important;box-shadow:0 20px 36px rgba(97,66,36,.14)!important}\n.fh-v20 .dt-holo .holo-bottom{background:rgba(255,249,238,.86);border-color:rgba(255,255,255,.78)}\n.fh-v20 .dash-head{background:rgba(255,250,241,.88)!important;border-color:var(--v20-line)!important}\n.fh-v20 .dh-title h2{color:#3b2717}\n.fh-v20 .dh-code{background:rgba(255,255,255,.55);border-color:rgba(118,84,52,.25);color:#8a5c3a}\n.fh-v20 .sub-nav .sn-chip{background:rgba(255,250,241,.66);border-color:rgba(118,84,52,.16);color:#6b4f38}\n.fh-v20 .sub-nav .sn-chip b{color:#9c6d47}\n.fh-v20 .sub-nav .sn-chip:hover{background:#fff7e9;border-color:rgba(118,84,52,.30);color:#3b2717}\n.fh-v20 .sub-nav .sn-chip.on{background:#3b2a1c;border-color:#3b2a1c;color:#fff4e2}\n.fh-v20 .sub-nav .sn-chip.on b{color:#d9b98d}\n.fh-v20 #dtDash{filter:invert(1) hue-rotate(180deg) sepia(.16) saturate(.92)}\n.fh-v20 #theoryLayer{background:#f3e7d5!important}\n.fh-v20 #theoryLayer .titem{background:rgba(255,250,241,.82);border-color:rgba(118,84,52,.16);box-shadow:0 1px 2px rgba(71,45,24,.04)}\n.fh-v20 #theoryLayer .titem:hover{background:#fff7e9;border-color:rgba(118,84,52,.30)}\n.fh-v20 #theoryLayer .th-head{border-bottom-color:var(--v20-line)}\n.fh-v20 #theoryLayer .titem p{color:#8a6b51}\n.fh-v20 #theoryLayer .titem b{color:#3b2717}\n@media (max-width:1240px){.fh-v20 .life-shell{padding:14px 20px 9px;gap:8px}\n.fh-v20 .life-main{grid-template-columns:232px minmax(0,1fr) 294px;gap:12px}\n.fh-v20 .life-left{gap:9px}\n.fh-v20 .life-tag{padding:0 2px 1px}\n.fh-v20 .life-tag b{font-size:14px}\n.fh-v20 .life-left .v20-kpis{gap:8px}\n.fh-v20 .life-left .v20-kpi{padding:9px 10px 8px;border-radius:12px}\n.fh-v20 .life-left .v20-kpi span{font-size:11.5px}\n.fh-v20 .life-left .v20-kpi b{font-size:21px}\n.fh-v20 .life-left-note{font-size:11.5px;line-height:1.75;padding:4px 2px 0}\n.fh-v20 .life-center{gap:7px}\n.fh-v20 .life-window{border-width:6px;border-radius:140px 140px 20px 20px}\n.fh-v20 .life-caption{gap:8px;padding:0 2px}\n.fh-v20 .caption-id b{font-size:14px}\n.fh-v20 .caption-id span{font-size:11.5px}\n.fh-v20 .caption-meta{font-size:10.5px}\n.fh-v20 .life-right{gap:10px}\n.fh-v20 .life-right .v20-card{padding:11px 12px 10px}\n.fh-v20 .life-dock{height:55px;padding:6px 8px;border-radius:15px;gap:8px}\n.fh-v20 .life-dock .dock-item{padding:7px 3px;gap:4px;font-size:12px}\n.fh-v20 .life-dock .dock-item span{font-size:12px}\n.fh-v20 .life-dock .dock-item b{font-size:9.5px}\n.fh-v20 .life-all{font-size:11.5px;padding:8px 9px}\n.fh-v20 .dock-label{font-size:11px}\n.fh-v20 .life-foot{font-size:10.5px;line-height:15px}\n.fh-v20 .dt-holo{border-radius:16px!important}\n.fh-v20 .life-brand h1{font-size:17px}\n.fh-v20 .life-brand p{font-size:9px}\n.fh-v20 .life-mark{width:32px;height:32px;padding:6px;border-radius:9px}\n}\n@media (max-width:1020px){.fh-v20 .life-main{grid-template-columns:minmax(0,1fr) 280px}\n.fh-v20 .life-left{display:none}\n.fh-v20 .life-dock .dock-item b{display:none}\n.fh-v20 .dock-label{display:none}\n}\n@media (max-width:760px){.fh-v20 .life-main{grid-template-columns:minmax(0,1fr)}\n.fh-v20 .life-right{display:none}\n}\n@media (max-height:790px){.fh-v20 .life-shell{padding-top:12px;padding-bottom:8px;gap:7px}\n.fh-v20 .life-foot{line-height:14px}\n}\n.fh-v20{\r\n  --v20-bg:#040a14; --v20-card:rgba(8,22,40,.76); --v20-line:rgba(106,184,238,.20); --v20-line-2:rgba(106,184,238,.11);\r\n  --v20-ink:#e7f3ff; --v20-sub:#8eaec9; --v20-mute:#5d7f9b;\r\n  --v20-blue:#59c3ff; --v20-blue-2:#0b3a5d; --v20-green:#54d3bc; --v20-amber:#ffb454; --v20-red:#ff5d4e;\r\n  --life-ink:#e7f3ff;\r\n}\n.fh-v20{background:#040a14;color:#e7f3ff}\n.fh-v20 .life-stage{\r\n  background:\r\n    radial-gradient(ellipse 58% 62% at 50% 46%, rgba(31,107,172,.30) 0%, rgba(5,20,38,0) 66%),\r\n    radial-gradient(ellipse 56% 50% at 86% 100%, rgba(24,75,120,.28) 0%, rgba(4,10,20,0) 72%),\r\n    linear-gradient(180deg,#03070f 0%,#071321 45%,#040b15 100%);\r\n}\n.fh-v20 .life-stage::before{\r\n  content:\"\";position:absolute;inset:0;z-index:0;pointer-events:none;mix-blend-mode:normal;opacity:.8;\r\n  background-image:\r\n    radial-gradient(circle at 8% 19%, rgba(186,229,255,.72) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 17% 68%, rgba(161,215,255,.46) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 25% 31%, rgba(190,234,255,.38) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 37% 11%, rgba(178,224,255,.50) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 62% 8%, rgba(190,232,255,.45) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 83% 24%, rgba(191,234,255,.62) 0 1.2px, transparent 1.8px),\r\n    radial-gradient(circle at 92% 60%, rgba(159,216,255,.44) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 74% 82%, rgba(151,211,255,.36) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 11% 89%, rgba(170,222,255,.33) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 52% 94%, rgba(164,219,255,.32) 0 1px, transparent 1.6px),\r\n    linear-gradient(116deg,rgba(58,142,212,.10) 0%,rgba(58,142,212,0) 34%);\r\n  background-repeat:no-repeat;\r\n}\n.fh-v20 .life-brand h1{color:#edf7ff;font-weight:650;letter-spacing:.10em;text-shadow:0 0 20px rgba(90,190,255,.20)}\n.fh-v20 .life-brand p{color:#7097b7;letter-spacing:.12em}\n.fh-v20 .life-brand p::after{content:\" · 550W\";color:#4d7594}\n.fh-v20 .life-mark{background:linear-gradient(150deg,#123958,#081c30);color:#8edcff;border:1px solid rgba(122,206,255,.42);box-shadow:0 0 22px rgba(55,153,231,.25),inset 0 0 12px rgba(90,190,255,.12)}\n.fh-v20 .v20-title{display:flex;align-items:baseline;gap:9px}\n.fh-v20 .v20-title .st-name{font-family:\"Microsoft YaHei UI\",\"Bahnschrift\",\"Microsoft YaHei\",sans-serif;font-weight:700;font-size:26px;letter-spacing:.16em;color:#eef9ff;text-shadow:0 0 26px rgba(80,180,255,.30)}\n.fh-v20 .v20-title .v20-day{color:#7d9fbd;font-size:13px;letter-spacing:.08em}\n.fh-v20 .v20-title .v20-day::before{content:\"/\";color:#4f7695;margin-right:10px}\n.fh-v20 .v20-badge{background:rgba(8,24,44,.72);border-color:rgba(112,193,248,.25);color:#a9d4f3;box-shadow:inset 0 0 0 1px rgba(120,205,255,.04)}\n.fh-v20 .v20-badge #modeBadge{color:#a9d4f3;letter-spacing:.08em}\n.fh-v20 .v20-badge .dot{background:#63d4ff;box-shadow:0 0 10px rgba(99,212,255,.7)}\n.fh-v20 .v20-clock #simClock{color:#dff2ff;text-shadow:0 0 16px rgba(84,181,255,.24)}\n.fh-v20 .v20-clock #simSub{color:#7697b3}\n.fh-v20 .fsbtn.v20-btn{background:rgba(8,24,44,.68);border-color:rgba(110,190,245,.24);color:#b8dbf5;box-shadow:inset 0 1px 0 rgba(152,222,255,.06)}\n.fh-v20 .fsbtn.v20-btn:hover{background:rgba(14,42,72,.88);border-color:rgba(122,210,255,.55);color:#f2fbff}\n.fh-v20 .fsbtn.v20-btn.strong{background:linear-gradient(180deg,#1d75b5,#124a77);border-color:rgba(125,214,255,.62);color:#f1fbff;box-shadow:0 0 22px rgba(45,145,230,.22)}\n.fh-v20 .fsbtn.v20-btn.strong:hover{background:linear-gradient(180deg,#288ed6,#165b90);border-color:rgba(160,231,255,.8);color:#fff}\n.fh-v20 .fsbtn.v20-btn.hot{background:rgba(22,84,132,.86);border-color:rgba(128,217,255,.6);color:#f1fbff}\n.fh-v20 .life-pulse{background:#66d6ff;box-shadow:0 0 0 4px rgba(99,211,255,.12),0 0 14px rgba(99,211,255,.7)}\n@keyframes lifePulse{0%,100%{box-shadow:0 0 0 4px rgba(99,211,255,.12),0 0 12px rgba(99,211,255,.55)}50%{box-shadow:0 0 0 8px rgba(99,211,255,.04),0 0 20px rgba(99,211,255,.8)}}\n.fh-v20 .life-tag b{color:#d9efff;letter-spacing:.10em}\n.fh-v20 .life-tag span{color:#6990ae;letter-spacing:.13em}\n.fh-v20 .life-left .v20-kpi{background:rgba(8,22,40,.74);border:1px solid rgba(104,185,240,.19);border-radius:12px;box-shadow:0 10px 24px rgba(0,4,12,.32),inset 0 1px 0 rgba(145,218,255,.06);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);position:relative;overflow:hidden}\n.fh-v20 .life-left .v20-kpi::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,rgba(112,211,255,.7),rgba(112,211,255,.05))}\n.fh-v20 .life-left .v20-kpi span{color:#7fa3c0}\n.fh-v20 .life-left .v20-kpi b{color:#eaf7ff;font-family:Bahnschrift,\"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.01em;text-shadow:0 0 18px rgba(70,170,255,.24)}\n.fh-v20 .life-left .v20-kpi b small{color:#7f9fbc}\n.fh-v20 .life-left .v20-kpi em{color:#6fd9c0}\n.fh-v20 .life-left-note{color:#6d90ae;letter-spacing:.03em;border-left:2px solid rgba(95,187,255,.26);padding-left:10px}\n.fh-v20 .life-center{gap:8px}\n.fh-v20 .life-window{\r\n  border:1px solid rgba(109,198,255,.42);border-radius:22px;\r\n  background:\r\n    radial-gradient(ellipse 48% 60% at 50% 55%, rgba(123,212,255,.34) 0%, rgba(45,132,205,.18) 42%, rgba(4,19,36,0) 72%),\r\n    radial-gradient(ellipse 25% 30% at 76% 21%, rgba(156,226,255,.30) 0%, rgba(56,149,222,.16) 42%, rgba(3,14,28,0) 76%),\r\n    linear-gradient(180deg,#071729 0%,#0a2b4c 44%,#061525 100%);\r\n  box-shadow:\r\n    0 0 0 1px rgba(120,208,255,.14),\r\n    0 0 0 7px rgba(3,10,19,.58),\r\n    0 0 0 8px rgba(104,181,235,.20),\r\n    0 0 72px rgba(35,132,224,.25),\r\n    inset 0 0 70px rgba(0,7,16,.66);\r\n}\n.fh-v20 .life-window::before{\r\n  content:\"\";position:absolute;inset:0;z-index:1;pointer-events:none;opacity:1;\r\n  background:\r\n    radial-gradient(ellipse 36% 44% at 76% 22%, rgba(184,233,255,.24) 0%, rgba(87,172,236,.10) 46%, rgba(0,0,0,0) 72%),\r\n    linear-gradient(120deg,rgba(118,209,255,.12) 0%,rgba(118,209,255,0) 34%);\r\n}\n.fh-v20 .life-window::after{\r\n  content:\"\";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.62;\r\n  background-image:linear-gradient(rgba(116,201,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(116,201,255,.06) 1px,transparent 1px);\r\n  background-size:44px 44px;\r\n  -webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 18%,#000 82%,transparent 100%);\r\n  mask-image:linear-gradient(180deg,transparent 0%,#000 18%,#000 82%,transparent 100%);\r\n}\n.fh-v20 .pet-wrap .pet-img,.fh-v20 .pet-wrap .pet-vid{\r\n  filter:brightness(1.04) contrast(1.03) saturate(1.04) drop-shadow(0 0 30px rgba(72,163,255,.34)) drop-shadow(0 18px 22px rgba(0,5,14,.55));\r\n}\n.fh-v20 .pet-wrap.uneasy .pet-vid,.fh-v20 .pet-wrap.uneasy .pet-img{filter:brightness(.94) saturate(.92) drop-shadow(0 0 22px rgba(72,163,255,.24)) drop-shadow(0 18px 22px rgba(0,5,14,.55))}\n.fh-v20 .caption-id b{color:#e9f6ff;letter-spacing:.06em}\n.fh-v20 .caption-id span{color:#88aac6}\n.fh-v20 .caption-meta{color:#789bb8}\n.fh-v20 .life-right .v20-card{background:rgba(8,22,40,.72);border:1px solid rgba(104,185,240,.19);box-shadow:0 12px 26px rgba(0,4,12,.31),inset 0 1px 0 rgba(145,218,255,.05)}\n.fh-v20 .life-right .v20-card .card-head h3{color:#d7ecfc;letter-spacing:.08em;font-weight:600}\n.fh-v20 .life-right .v20-card .card-head span{color:#6f93b0}\n.fh-v20 .life-right .reading-row .rk{color:#8eafc9}\n.fh-v20 .life-right .reading-row .bar{background:rgba(104,163,209,.16)}\n.fh-v20 .life-right .reading-row .rv{color:#d4ebfb}\n.fh-v20 .life-right .v20-logs .logline{color:#9db9d1;border-bottom-color:rgba(103,168,218,.13)}\n.fh-v20 .life-right .v20-logs .logline b{background:rgba(46,137,203,.25);color:#9bdcff}\n.fh-v20 .life-dock{background:rgba(6,18,33,.78);border:1px solid rgba(102,184,238,.22);box-shadow:0 12px 28px rgba(0,3,10,.42),inset 0 1px 0 rgba(142,216,255,.08);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}\n.fh-v20 .dock-label{color:#6d94b3;letter-spacing:.12em}\n.fh-v20 .life-dock .dock-item{color:#9fbdd6;font-weight:500;letter-spacing:.02em}\n.fh-v20 .life-dock .dock-item i{background:var(--c,#5ec4f5);opacity:.8;box-shadow:0 0 7px color-mix(in srgb,var(--c,#5ec4f5) 55%,transparent)}\n.fh-v20 .life-dock .dock-item b{color:#5d82a0}\n.fh-v20 .life-dock .dock-item:hover{background:rgba(28,78,124,.38);color:#e8f6ff}\n.fh-v20 .life-dock .dock-item.on{background:linear-gradient(180deg,rgba(27,105,159,.82),rgba(12,56,94,.86));color:#f1fbff;border-color:rgba(120,211,255,.56);box-shadow:0 0 24px rgba(39,141,223,.30),inset 0 0 18px rgba(102,204,255,.12)}\n.fh-v20 .life-dock .dock-item.on b{color:#a9dcf8}\n.fh-v20 .life-dock .dock-item.on i{background:#a4e5ff;box-shadow:0 0 10px rgba(153,227,255,.85);opacity:1}\n.fh-v20 .life-all{background:rgba(9,30,52,.78);border-color:rgba(108,190,245,.28);color:#a9d2ef}\n.fh-v20 .life-all:hover{background:rgba(18,54,88,.92);border-color:rgba(125,218,255,.56);color:#f1fbff}\n.fh-v20 .life-all.hot{background:rgba(25,91,140,.90);border-color:rgba(125,218,255,.62);color:#f1fbff}\n.fh-v20 .life-foot{color:#547893}\n.fh-v20 .dt-layer{background:#040b16!important;color:#e7f3ff}\n.fh-v20 .dt-top{background:rgba(5,16,30,.94)!important;border-bottom-color:rgba(105,185,238,.20)!important;box-shadow:0 10px 28px rgba(0,3,10,.32)!important}\n.fh-v20 .dt-brand .mark{background:linear-gradient(150deg,#123958,#081c30);color:#8edcff;border:1px solid rgba(122,206,255,.42)}\n.fh-v20 .dt-brand h1{color:#edf7ff;letter-spacing:.10em}\n.fh-v20 .dt-brand p{color:#6e94b3;letter-spacing:.12em}\n.fh-v20 .dt-subject span{color:#6f92b0}\n.fh-v20 .dt-subject b{color:#def0ff;letter-spacing:.06em}\n.fh-v20 .dt-subject .mono{background:rgba(20,54,86,.72);color:#9bc7e8}\n.fh-v20 .dt-state{background:rgba(8,28,48,.78)!important;border-color:rgba(104,186,240,.28)!important;color:#9bd8ff!important}\n.fh-v20 .dt-holo{background:\r\n    radial-gradient(ellipse 48% 58% at 50% 56%, rgba(123,212,255,.28) 0%, rgba(45,132,205,.14) 44%, rgba(4,19,36,0) 74%),\r\n    linear-gradient(165deg,#071a2e 0%,#0b2d4c 48%,#051321 100%)!important;\r\n  border:1px solid rgba(103,188,245,.32)!important;box-shadow:0 0 44px rgba(30,117,204,.18),inset 0 0 60px rgba(0,7,16,.55)!important}\n.fh-v20 .dt-holo .holo-title b{color:#e6f4ff;letter-spacing:.10em}\n.fh-v20 .dt-holo .holo-title span{color:#799cb9}\n.fh-v20 .dt-holo .holo-bottom{background:rgba(5,20,36,.80);border-color:rgba(109,190,245,.24);box-shadow:0 8px 20px rgba(0,3,10,.3);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}\n.fh-v20 .dt-holo .hb-k{color:#7d9fbd}\n.fh-v20 .dt-holo .hb-v,.fh-v20 .dt-holo .hb-v.warm,.fh-v20 .dt-holo .hb-v.cool{color:#e5f4ff}\n.fh-v20 .dt-holo .hb-sub{color:#7c9eb9}\n.fh-v20 .dash-head{background:rgba(8,22,40,.72)!important;border-color:rgba(104,185,240,.19)!important;box-shadow:0 6px 16px rgba(0,3,10,.25)}\n.fh-v20 .dh-title h2{color:#e9f6ff;letter-spacing:.08em;font-weight:600}\n.fh-v20 .dh-code{background:rgba(22,68,104,.65);border-color:rgba(115,204,255,.40);color:#9fdbff}\n.fh-v20 .sub-nav .sn-chip{background:rgba(8,28,48,.55);border-color:rgba(104,184,238,.20);color:#a0bed7}\n.fh-v20 .sub-nav .sn-chip b{color:#72b9e2}\n.fh-v20 .sub-nav .sn-chip:hover{background:rgba(21,61,99,.80);border-color:rgba(112,203,255,.45);color:#edf9ff}\n.fh-v20 .sub-nav .sn-chip.on{background:linear-gradient(180deg,rgba(27,105,159,.82),rgba(12,56,94,.86));border-color:rgba(120,211,255,.56);color:#f1fbff}\n.fh-v20 .sub-nav .sn-chip.on b{color:#a9dcf8}\n.fh-v20 #dtDash{filter:none!important;--s:1.35;color:#dcefff}\n.fh-v20 #dtDash .mh-en,.fh-v20 #dtDash .dh-tag{display:none!important}\n.fh-v20 #dtDash .mod{border-radius:8px}\n.fh-v20 #dtDash .subcap{color:#91b1cc}\n.fh-v20 #theoryLayer{background:#040b16!important;color:#e7f3ff}\n.fh-v20 #theoryLayer .th-head{border-bottom-color:rgba(105,185,238,.20)}\n.fh-v20 #theoryLayer .th-title{color:#edf7ff;letter-spacing:.08em}\n.fh-v20 #theoryLayer .th-sub{color:#83a5c1}\n.fh-v20 #theoryLayer .tcol-hd span{color:#dcefff}\n.fh-v20 #theoryLayer .titem{background:rgba(8,22,40,.74);border-color:rgba(104,185,240,.19);box-shadow:0 4px 12px rgba(0,3,10,.22)}\n.fh-v20 #theoryLayer .titem:hover{background:rgba(16,44,74,.86);border-color:rgba(105,195,250,.42)}\n.fh-v20 #theoryLayer .titem b{color:#e7f4ff}\n.fh-v20 #theoryLayer .titem p{color:#88a8c2}\n.fh-v20 #theoryLayer .titem .lv{color:#6f92ae}\n.fh-v20 #theoryLayer .titem:hover b{color:#fff}\n.fh-v20 #theoryLayer .fsbtn.v20-btn{color:#bfe0f7}\n@media (max-width:1240px){.fh-v20 #dtDash{--s:1.20}\n.fh-v20 .life-left .v20-kpi{padding:8px 9px 7px}\n.fh-v20 .life-left-note{font-size:11px;line-height:1.7;border-left-width:1px;padding-left:8px}\n.fh-v20 .life-tag b{font-size:13.5px;letter-spacing:.08em}\n.fh-v20 .life-tag span{font-size:9px}\n.fh-v20 .v20-title .st-name{font-size:22px;letter-spacing:.12em}\n.fh-v20 .life-brand p::after{display:none}\n}\n@media (max-height:790px){.fh-v20 .life-window{box-shadow:0 0 0 1px rgba(120,208,255,.14),0 0 0 5px rgba(3,10,19,.56),0 0 0 6px rgba(104,181,235,.18),0 0 48px rgba(35,132,224,.22),inset 0 0 55px rgba(0,7,16,.62)}\n}\n.fh-v20{background:#020509;color:#dfeeff}\n.fh-v20 .life-stage{\r\n  background:\r\n    radial-gradient(ellipse 60% 62% at 50% 50%, rgba(22,66,108,.42) 0%, rgba(4,12,22,0) 65%),\r\n    radial-gradient(ellipse 55% 55% at 50% 100%, rgba(18,56,92,.20) 0%, rgba(0,0,0,0) 70%),\r\n    linear-gradient(180deg,#010305 0%,#040c15 42%,#020509 100%);\r\n}\n.fh-v20 .life-stage::before{\r\n  opacity:.6;\r\n  background-image:\r\n    radial-gradient(circle at 8% 19%, rgba(186,229,255,.58) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 17% 68%, rgba(161,215,255,.36) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 25% 31%, rgba(190,234,255,.27) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 37% 11%, rgba(178,224,255,.36) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 62% 8%, rgba(190,232,255,.33) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 83% 24%, rgba(191,234,255,.40) 0 1.2px, transparent 1.8px),\r\n    radial-gradient(circle at 92% 60%, rgba(159,216,255,.31) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 74% 82%, rgba(151,211,255,.25) 0 1px, transparent 1.6px),\r\n    radial-gradient(circle at 11% 89%, rgba(170,222,255,.23) 0 1px, transparent 1.6px),\r\n    linear-gradient(180deg,rgba(2,7,13,.55),rgba(2,7,13,0) 16%,rgba(2,7,13,0) 86%,rgba(2,7,13,.55));\r\n  background-repeat:no-repeat;\r\n}\n.fh-v20 .life-shell{padding:16px 30px 12px;gap:8px}\n.fh-v20 .v20-top{min-height:42px;border-bottom:1px solid rgba(92,151,201,.18);padding-bottom:10px}\n.fh-v20 .v20-top::after{content:\"\";position:absolute;left:0;bottom:-1px;width:250px;height:1px;background:linear-gradient(90deg,#ff4d3b,rgba(255,77,59,0));opacity:.8}\n.fh-v20 .life-brand{gap:12px}\n.fh-v20 .life-brand h1{font-family:\"Microsoft YaHei UI\",\"Bahnschrift\",\"Microsoft YaHei\",sans-serif;font-size:19px;font-weight:600;letter-spacing:.13em;color:#eaf5ff;text-shadow:none}\n.fh-v20 .brand-model{display:inline-block;margin-left:6px;padding:1px 7px;border:1px solid rgba(255,88,69,.48);border-radius:2px;color:#ff6b58;font:600 12px/1.35 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.10em;vertical-align:1px;text-shadow:0 0 12px rgba(255,70,50,.45)}\n.fh-v20 .life-brand p{font:9.5px/1.2 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.19em;color:#6d94b3;white-space:nowrap}\n.fh-v20 .life-brand p::after{display:none}\n.fh-v20 .life-eye{\r\n  position:relative;width:38px;height:38px;padding:0;border-radius:50%;flex:none;overflow:hidden;\r\n  background:\r\n    radial-gradient(circle at 50% 50%, #ffd9c9 0 5%, #ff5a41 7% 15%, #6d120c 17% 23%, #0a0606 25% 45%, #111b24 47% 62%, #020407 64% 100%);\r\n  border:1px solid #273a4c;box-shadow:0 0 0 1px rgba(255,88,69,.32),0 0 22px rgba(255,56,38,.42),inset 0 0 7px rgba(0,0,0,.9);\r\n}\n.fh-v20 .life-eye i{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#ffd8cb;box-shadow:0 0 8px 2px #ff5b43;animation:mossPulse 3.6s ease-in-out infinite}\n.fh-v20 .life-eye::before{content:\"\";position:absolute;inset:5px;border-radius:50%;border:1px dashed rgba(145,190,220,.34);animation:mossRing 14s linear infinite}\n@keyframes mossPulse{0%,100%{opacity:.72;transform:scale(.88)}50%{opacity:1;transform:scale(1.25)}}\n@keyframes mossRing{to{transform:rotate(360deg)}}\n.fh-v20 .v20-title{gap:14px}\n.fh-v20 .v20-title .sys-title-wrap{display:flex;align-items:baseline;gap:14px}\n.fh-v20 .v20-title .st-kicker{display:inline-flex!important;align-items:center;gap:8px;font:600 11px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.22em;color:#ff6551;white-space:nowrap}\n.fh-v20 .v20-title .st-kicker i{width:18px;height:1px;background:rgba(255,101,81,.55)}\n.fh-v20 .v20-title .st-name{font-family:\"Microsoft YaHei UI\",\"Bahnschrift\",\"Microsoft YaHei\",sans-serif;font-weight:700;font-size:30px;letter-spacing:.22em;color:#eff8ff;text-shadow:0 0 32px rgba(85,183,255,.34)}\n.fh-v20 .v20-title .v20-day{color:#6e92af;font-size:12px;letter-spacing:.12em;font-family:Bahnschrift,\"Segoe UI\",\"Microsoft YaHei\",sans-serif}\n.fh-v20 .v20-title .v20-day::before{content:\"//\";color:#ff5f4a;opacity:.65;margin-right:9px}\n.fh-v20 .v20-status{gap:14px}\n.fh-v20 .v20-badge{background:transparent;border:0;height:auto;padding:0;box-shadow:none;color:#91b7d4;font-size:12px;gap:8px}\n.fh-v20 .v20-badge #modeBadge{color:#93b7d3;font:500 11px/1 Bahnschrift,\"Segoe UI\",sans-serif;letter-spacing:.18em}\n.fh-v20 .v20-badge .dot{background:#ff4f3d;width:6px;height:6px;box-shadow:0 0 10px rgba(255,79,61,.85)}\n.fh-v20 .v20-clock{padding:0 6px 0 2px}\n.fh-v20 .v20-clock #simClock{font:500 19px/1.15 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.05em;color:#e6f3ff;text-shadow:0 0 18px rgba(80,172,255,.25)}\n.fh-v20 .v20-clock #simSub{display:none}\n.fh-v20 .fsbtn.v20-btn{height:28px;padding:0 10px;border-color:rgba(109,170,212,.22);background:transparent;color:#8fb2cd;border-radius:2px;font:500 11.5px/1 Bahnschrift,\"Segoe UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.06em;box-shadow:none}\n.fh-v20 .fsbtn.v20-btn:hover{background:rgba(21,57,88,.6);border-color:rgba(115,201,250,.5);color:#eef9ff}\n.fh-v20 .fsbtn.v20-btn.strong{background:rgba(150,35,25,.72)!important;border-color:rgba(255,92,74,.6)!important;color:#ffe9e3!important;box-shadow:0 0 22px rgba(255,64,42,.18)}\n.fh-v20 .fsbtn.v20-btn.strong:hover{background:rgba(197,46,32,.85)!important}\n.fh-v20 .life-main{grid-template-columns:250px minmax(0,1fr) 322px;gap:22px}\n.fh-v20 .life-left{gap:16px;padding-top:2px}\n.fh-v20 .life-tag{gap:9px;padding:0 2px}\n.fh-v20 .life-pulse{width:7px;height:7px;background:#64d4ff;box-shadow:0 0 0 3px rgba(100,212,255,.10),0 0 12px rgba(100,212,255,.72)}\n.fh-v20 .life-tag b{font-family:\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;font-size:13px;font-weight:500;letter-spacing:.16em;color:#cfE7fb;color:#cfe7fb}\n.fh-v20 .life-tag span{font:8.5px/1.2 Bahnschrift,\"Segoe UI\",monospace;color:#6387a4;letter-spacing:.16em}\n.fh-v20 .life-left .v20-kpis{gap:17px 14px}\n.fh-v20 .life-left .v20-kpi{background:transparent!important;border:0!important;border-left:1px solid rgba(95,168,220,.30)!important;border-radius:0!important;box-shadow:none!important;padding:1px 0 1px 11px!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;overflow:visible}\n.fh-v20 .life-left .v20-kpi::before{display:none}\n.fh-v20 .life-left .v20-kpi span{font:500 10.5px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.14em;color:#6d92af}\n.fh-v20 .life-left .v20-kpi b{font:400 33px/1.05 Bahnschrift,\"Bahnschrift SemiCondensed\",\"Segoe UI\",sans-serif;letter-spacing:.01em;color:#e8f6ff;text-shadow:0 0 20px rgba(72,172,255,.20)}\n.fh-v20 .life-left .v20-kpi b small{font-size:13px;color:#7396b4}\n.fh-v20 .life-left .v20-kpi em{font:11.5px/1.2 \"Microsoft YaHei\",sans-serif;letter-spacing:.10em;color:#ffb454}\n.fh-v20 .life-left-note{display:none}\n.fh-v20 .life-center{gap:8px}\n.fh-v20 .life-window{\r\n  border-radius:6px;border:1px solid rgba(105,184,236,.26);\r\n  background:\r\n    radial-gradient(ellipse 46% 56% at 50% 55%, rgba(86,181,255,.30) 0%, rgba(31,111,176,.15) 42%, rgba(2,9,18,0) 72%),\r\n    radial-gradient(ellipse 30% 34% at 80% 17%, rgba(84,165,225,.18) 0%, rgba(3,12,24,0) 72%),\r\n    linear-gradient(180deg,#030812 0%,#07192b 45%,#02060c 100%);\r\n  box-shadow:\r\n    0 0 0 1px rgba(140,213,255,.10),\r\n    0 0 0 7px rgba(1,5,10,.86),\r\n    0 0 0 8px rgba(91,158,210,.18),\r\n    0 0 110px rgba(21,103,188,.22),\r\n    inset 0 0 90px rgba(0,4,11,.78);\r\n  animation:chamberBreath 7s ease-in-out infinite;\r\n}\n@keyframes chamberBreath{0%,100%{box-shadow:0 0 0 1px rgba(140,213,255,.10),0 0 0 7px rgba(1,5,10,.86),0 0 0 8px rgba(91,158,210,.18),0 0 92px rgba(21,103,188,.18),inset 0 0 90px rgba(0,4,11,.78)}50%{box-shadow:0 0 0 1px rgba(150,221,255,.22),0 0 0 7px rgba(1,5,10,.86),0 0 0 8px rgba(102,172,225,.28),0 0 130px rgba(25,121,217,.30),inset 0 0 90px rgba(0,4,11,.78)}}\n.fh-v20 .life-window::before{opacity:1;background:\r\n  radial-gradient(ellipse 40% 52% at 50% 56%, rgba(154,223,255,.22) 0%, rgba(68,160,229,.08) 48%, rgba(0,0,0,0) 74%),\r\n  linear-gradient(125deg,rgba(138,213,255,.08) 0%,rgba(138,213,255,0) 30%)}\n.fh-v20 .life-window::after{opacity:.42;background-image:\r\n  linear-gradient(rgba(118,192,244,.055) 1px,transparent 1px),\r\n  linear-gradient(90deg,rgba(118,192,244,.055) 1px,transparent 1px),\r\n  radial-gradient(ellipse at 50% 55%, transparent 0 44%, rgba(80,151,207,.085) 44.2% 44.5%, transparent 44.7% 62%, rgba(80,151,207,.06) 62.2% 62.4%, transparent 62.6%);\r\n  background-size:52px 52px,52px 52px,100% 100%}\n.fh-v20 .life-window .wm-550{\r\n  position:absolute;right:18px;top:18px;z-index:0;pointer-events:none;\r\n  font:700 78px/1 \"Bahnschrift SemiCondensed\",\"Bahnschrift\",\"Segoe UI\",sans-serif;letter-spacing:-.015em;\r\n  color:rgba(136,200,244,.075);text-shadow:0 0 26px rgba(92,186,255,.12);\r\n}\n.fh-v20 .life-window .win-code{\r\n  position:absolute;left:18px;top:16px;z-index:3;pointer-events:none;\r\n  font:500 10px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.24em;color:rgba(132,198,240,.48);\r\n}\n.fh-v20 .life-window .win-code::before{content:\"◉ \";color:#ff5b46;letter-spacing:0}\n.fh-v20 .life-window .win-scan{\r\n  position:absolute;left:0;right:0;top:0;height:26%;z-index:3;pointer-events:none;\r\n  background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(95,190,255,.075) 68%,rgba(156,228,255,.13) 98%,rgba(156,228,255,0) 100%);\r\n  animation:winScan 8s linear infinite;\r\n}\n@keyframes winScan{0%{transform:translateY(-38%)}100%{transform:translateY(420%)}}\n.fh-v20 .pet-wrap .pet-img,.fh-v20 .pet-wrap .pet-vid{filter:brightness(1.03) contrast(1.04) saturate(1.05) drop-shadow(0 0 33px rgba(66,168,255,.42)) drop-shadow(0 20px 26px rgba(0,3,10,.65))}\n.fh-v20 .caption-id b{font-family:\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;font-size:15px;font-weight:600;letter-spacing:.15em;color:#e8f5ff}\n.fh-v20 .caption-id span{font-size:12px;color:#83a6c1;letter-spacing:.02em}\n.fh-v20 .caption-meta{color:#708fa9;font-size:11px;letter-spacing:.03em}\n.fh-v20 .caption-id{flex-direction:row;align-items:baseline;gap:14px}\n.fh-v20 .caption-id span{white-space:nowrap}\n.fh-v20 .life-right{gap:16px}\n.fh-v20 .life-right .v20-card{background:transparent!important;border:0!important;border-top:1px solid rgba(94,154,203,.22)!important;border-radius:0!important;box-shadow:none!important;padding:12px 0 0!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}\n.fh-v20 .life-right .v20-card .card-head{margin-bottom:10px}\n.fh-v20 .life-right .v20-card .card-head h3{font:500 12px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.18em;color:#bfe0f8}\n.fh-v20 .life-right .v20-card .card-head h3::before{content:\"// \";color:#ff5c47;opacity:.7}\n.fh-v20 .life-right .v20-card .card-head span{font:10px/1.2 Bahnschrift,\"Segoe UI\",monospace;color:#5f83a0;letter-spacing:.14em}\n.fh-v20 .life-right .v20-card.readings{flex:none}\n.fh-v20 .life-right .reading-list{gap:10px}\n.fh-v20 .life-right .reading-row{grid-template-columns:62px 1fr 40px;gap:10px}\n.fh-v20 .life-right .reading-row .rk{font-size:12px;color:#86a8c2;letter-spacing:.02em}\n.fh-v20 .life-right .reading-row .bar{height:5px;border-radius:1px;background:rgba(99,151,192,.14)}\n.fh-v20 .life-right .reading-row .bar i{border-radius:1px}\n.fh-v20 .life-right .reading-row .rv{font:500 12px/1 Bahnschrift,\"Segoe UI\",monospace;color:#c7e4f9}\n.fh-v20 .life-right .v20-card.events{flex:1;overflow:hidden}\n.fh-v20 .life-right .v20-logs .logline{font-size:12px;padding:7px 0;border-bottom-color:rgba(92,151,197,.10);color:#8eafc9}\n.fh-v20 .life-right .v20-logs .logline b{background:transparent;color:#67c8ff;padding:0;min-width:20px;font:500 10.5px/1.4 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.06em;border-right:1px solid rgba(102,164,207,.30);padding-right:7px}\n.fh-v20 .life-dock{\r\n  height:58px;padding:0 4px;margin-top:2px;border-radius:0;border:0;border-top:1px solid rgba(96,158,207,.23);\r\n  background:linear-gradient(180deg,rgba(3,10,18,.72),rgba(1,5,10,.92));box-shadow:none;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);gap:14px;\r\n}\n.fh-v20 .dock-label{font:500 9.5px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.20em;color:#5d7e99;padding-left:4px}\n.fh-v20 .life-dock .wheel-dock{gap:0}\n.fh-v20 .life-dock .dock-item{position:relative;border:0;border-radius:0;padding:9px 4px;gap:6px;color:#8eafc7;font-weight:400;background:transparent;box-shadow:none}\n.fh-v20 .life-dock .dock-item b{font:500 10px/1 Bahnschrift,\"Segoe UI\",monospace;color:#567894;letter-spacing:.06em}\n.fh-v20 .life-dock .dock-item span{font:500 12.5px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.04em}\n.fh-v20 .life-dock .dock-item i{width:4px;height:4px;box-shadow:none;opacity:.75}\n.fh-v20 .life-dock .dock-item:hover{background:linear-gradient(180deg,transparent,rgba(29,90,136,.24));color:#d8edff}\n.fh-v20 .life-dock .dock-item.on{background:transparent!important;border:0!important;box-shadow:none!important;color:#f0f9ff!important}\n.fh-v20 .life-dock .dock-item.on::after{content:\"\";position:absolute;left:7px;right:7px;bottom:-1px;height:2px;background:linear-gradient(90deg,#58c9ff,#d7f2ff);box-shadow:0 0 12px rgba(89,200,255,.65)}\n.fh-v20 .life-dock .dock-item.on b{color:#ff6d59}\n.fh-v20 .life-dock .dock-item.on i{background:#a8e5ff;box-shadow:0 0 9px rgba(135,221,255,.8);opacity:1}\n.fh-v20 .life-all{background:transparent;border:1px solid rgba(109,176,224,.28);border-radius:2px;color:#a8cde6;font:500 11px/1 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.05em;padding:9px 11px}\n.fh-v20 .life-all:hover{background:rgba(25,75,112,.55);border-color:rgba(117,206,255,.52);color:#effaff}\n.fh-v20 .life-all.hot{background:rgba(150,35,25,.72);border-color:rgba(255,97,78,.55);color:#ffdfd8}\n.fh-v20 .life-foot{display:none!important}\n.fh-v20 .dt-layer{background:#020509!important}\n.fh-v20 .dt-top{background:rgba(2,8,14,.95)!important;border-bottom-color:rgba(91,153,200,.22)!important;box-shadow:0 8px 24px rgba(0,2,6,.3)!important}\n.fh-v20 .dt-brand .mark{background:#060e17!important;color:#ff5a43!important;border:1px solid rgba(255,83,63,.45);box-shadow:0 0 18px rgba(255,62,42,.22)}\n.fh-v20 .dt-brand h1{letter-spacing:.14em;font-weight:600;color:#eef8ff}\n.fh-v20 .dt-brand p{color:#6186a3;letter-spacing:.17em}\n.fh-v20 .dt-subject span{color:#6b8eaa}\n.fh-v20 .dt-subject b{color:#dff1ff}\n.fh-v20 .dt-subject .mono{background:rgba(14,40,63,.66);color:#8bc8f0;border-radius:2px}\n.fh-v20 .dt-state{background:transparent!important;border:1px solid rgba(255,88,69,.30)!important;color:#ff8d78!important;border-radius:2px;letter-spacing:.10em}\n.fh-v20 .dt-state i{background:#ff5a43!important}\n.fh-v20 .dt-holo{background:\r\n    radial-gradient(ellipse 46% 56% at 50% 56%, rgba(81,178,250,.22) 0%, rgba(25,97,157,.12) 42%, rgba(2,9,18,0) 72%),\r\n    linear-gradient(165deg,#04101c 0%,#071b2e 48%,#02070e 100%)!important;\r\n  border:1px solid rgba(105,180,230,.26)!important;border-radius:4px!important;box-shadow:0 0 70px rgba(19,89,155,.18),inset 0 0 70px rgba(0,3,8,.72)!important}\n.fh-v20 .dt-holo .holo-title b{font-family:\"Microsoft YaHei UI\",sans-serif;letter-spacing:.18em;color:#d9efff;font-size:14px}\n.fh-v20 .dt-holo .holo-title span{font:10px/1 Bahnschrift,monospace;letter-spacing:.16em;color:#6087a4}\n.fh-v20 .dt-holo .holo-bottom{background:rgba(3,12,22,.84);border:0;border-top:1px solid rgba(101,170,219,.25);border-radius:0;box-shadow:none;padding:10px 2px 0;left:0;right:0;bottom:0}\n.fh-v20 .dt-holo .hb-k{font:9px/1.3 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.14em;color:#658aa6}\n.fh-v20 .dt-holo .hb-v,.fh-v20 .dt-holo .hb-v.warm,.fh-v20 .dt-holo .hb-v.cool{font-family:\"Microsoft YaHei UI\",sans-serif;font-size:14px;color:#e2f3ff;font-weight:500;letter-spacing:.06em}\n.fh-v20 .dt-holo .hb-sub{color:#6d92ae}\n.fh-v20 .dash-head{background:transparent!important;border:0!important;border-bottom:1px solid rgba(91,151,200,.22)!important;border-radius:0!important;box-shadow:none!important;padding:8px 0 11px!important}\n.fh-v20 .dh-code{background:transparent;border:1px solid rgba(255,91,71,.42);border-radius:2px;color:#ff8874;font-family:Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.12em}\n.fh-v20 .dh-title h2{font-family:\"Microsoft YaHei UI\",sans-serif;font-size:20px;font-weight:600;letter-spacing:.16em;color:#e7f5ff}\n.fh-v20 .sub-nav .sn-chip{background:transparent;border:0;border-bottom:1px solid transparent;border-radius:0;padding:5px 9px;color:#7fa3bf;font-size:12px;letter-spacing:.04em}\n.fh-v20 .sub-nav .sn-chip b{color:#5588ae;font-family:Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.07em}\n.fh-v20 .sub-nav .sn-chip:hover{background:rgba(18,51,80,.45);border-color:rgba(99,171,222,.40);color:#dff3ff}\n.fh-v20 .sub-nav .sn-chip.on{background:transparent;border-color:#ff5e49;color:#f1faff}\n.fh-v20 .sub-nav .sn-chip.on b{color:#ff8a75}\n.fh-v20 #dtDash{filter:none!important;--s:1.35;color:#dcefff}\n.fh-v20 #dtDash .mh-en,.fh-v20 #dtDash .dh-tag{display:none!important}\n.fh-v20 #theoryLayer{background:#020509!important}\n.fh-v20 #theoryLayer .th-head{border-bottom-color:rgba(91,151,198,.22)}\n.fh-v20 #theoryLayer .th-title{font:600 20px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.18em;color:#eaf6ff}\n.fh-v20 #theoryLayer .th-title::before{content:\"// \";color:#ff5a45;opacity:.72}\n.fh-v20 #theoryLayer .th-sub{color:#7c9fbb;font-size:13px}\n.fh-v20 #theoryLayer .titem{background:rgba(4,14,25,.58);border-color:rgba(97,166,218,.15);border-radius:2px;box-shadow:none}\n.fh-v20 #theoryLayer .titem:hover{background:rgba(11,35,58,.8);border-color:rgba(103,191,246,.38)}\n.fh-v20 #theoryLayer .titem b{color:#deefff;font-weight:500}\n.fh-v20 #theoryLayer .titem p{color:#7e9fb9}\n.fh-v20 #theoryLayer .titem .lv{color:#5f839e}\n.fh-v20 #theoryLayer .tcol-hd span{color:#dceeff}\n.fh-v20 #theoryLayer .tcol{border-top-width:2px}\n.fh-v20 #layerClose{border-radius:2px}\n@media (max-width:1240px){.fh-v20 .life-main{grid-template-columns:228px minmax(0,1fr) 292px;gap:16px}\n.fh-v20 .life-left .v20-kpi b{font-size:29px}\n.fh-v20 .life-left .v20-kpi{padding-left:9px!important}\n.fh-v20 .v20-title .st-name{font-size:25px;letter-spacing:.16em}\n.fh-v20 .v20-title .st-kicker{font-size:9.5px;letter-spacing:.15em}\n.fh-v20 .life-window .wm-550{font-size:62px;right:14px;top:14px}\n.fh-v20 .life-dock{height:52px}\n.fh-v20 .life-dock .dock-item span{font-size:11.5px}\n.fh-v20 .life-dock .dock-item b{font-size:9px}\n.fh-v20 #dtDash{--s:1.20}\n.fh-v20 .dt-brand h1{font-size:17px}\n}\n@media (max-height:790px){.fh-v20 .life-shell{padding-top:12px;padding-bottom:8px;gap:7px}\n.fh-v20 .life-main{gap:16px}\n}\n.fh-v20 .life-shell{padding:14px 30px 10px;gap:6px}\n.fh-v20 .v20-top{padding-bottom:8px;min-height:38px}\n.fh-v20 .v20-clock{display:none}\n.fh-v20 .moss-strip{\r\n  flex:none;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));height:32px;margin-top:1px;\r\n  border-top:1px solid rgba(84,143,190,.21);border-bottom:1px solid rgba(84,143,190,.21);\r\n  background:linear-gradient(90deg,rgba(1,6,12,.70),rgba(5,17,29,.50) 52%,rgba(1,6,12,.70));\r\n}\n.fh-v20 .ms-cell{display:flex;align-items:center;gap:7px;min-width:0;padding:0 12px;border-left:1px solid rgba(88,147,193,.16);white-space:nowrap}\n.fh-v20 .ms-cell:first-child{border-left:0}\n.fh-v20 .ms-cell span{font:500 8.5px/1.1 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.14em;color:#6489a6;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ms-cell b{font:500 13.5px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.02em;color:#d1eaff;margin-left:auto}\n.fh-v20 .ms-bar{flex:none;width:38px;height:3px;background:rgba(103,158,201,.16);margin-left:2px}\n.fh-v20 .ms-bar i{display:block;height:100%;width:0;background:#6dcfff;box-shadow:0 0 8px rgba(88,188,255,.45);transition:width .4s ease}\n.fh-v20 .life-main{gap:22px}\n.fh-v20 .life-left{gap:12px;padding-top:0;overflow:hidden}\n.fh-v20 .life-tag{padding:0 1px 2px}\n.fh-v20 .life-tag b{font-size:12px;letter-spacing:.14em;color:#a9c9df}\n.fh-v20 .life-tag span{font-size:8px;color:#587c98}\n.fh-v20 .hud-block{display:flex;flex-direction:column;min-height:0}\n.fh-v20 .hud-h{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 0 6px;margin-bottom:9px;border-bottom:1px solid rgba(92,154,201,.20);font:500 9.5px/1.2 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.16em;color:#79a0bd}\n.fh-v20 .hud-h i{font-style:normal;color:#ff6a56;font:500 8.5px/1 Bahnschrift,monospace;letter-spacing:.10em}\n.fh-v20 .life-left .v20-kpis{padding:0;gap:0;display:flex;flex-direction:column}\n.fh-v20 .life-left .v20-kpi{\r\n  display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:baseline;gap:10px;min-height:36px;padding:7px 0!important;margin:0;border:0!important;border-bottom:1px dashed rgba(91,152,200,.14)!important;border-left:0!important;border-radius:0;background:transparent!important;box-shadow:none!important;overflow:visible;\r\n}\n.fh-v20 .life-left .v20-kpi:last-child{border-bottom:0!important}\n.fh-v20 .life-left .v20-kpi span{flex:none;min-width:82px;font:500 10px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.10em;color:#7598b4}\n.fh-v20 .life-left .v20-kpi b{order:0;margin-left:auto;font:400 22px/1 Bahnschrift,\"Bahnschrift SemiCondensed\",\"Segoe UI\",sans-serif;letter-spacing:.01em;color:#e7f5ff;text-shadow:0 0 18px rgba(81,179,255,.22)}\n.fh-v20 .life-left .v20-kpi b small{font-size:10px;color:#7498b5}\n.fh-v20 .life-left .v20-kpi em{order:1;font:10px/1 \"Microsoft YaHei\",sans-serif;letter-spacing:.08em;color:#ffb454;min-width:20px}\n.fh-v20 .life-left .v20-kpi em:empty{display:none}\n.fh-v20 .moss-rows{display:flex;flex-direction:column;min-height:0;overflow:hidden}\n.fh-v20 .mrow{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0;border-bottom:1px dashed rgba(91,152,200,.13);white-space:nowrap}\n.fh-v20 .mrow span{font:500 9.5px/1.2 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.09em;color:#688ca9;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .mrow b{font:400 11.5px/1.2 \"Microsoft YaHei UI\",sans-serif;color:#c5e1f6;text-align:right;letter-spacing:.03em}\n.fh-v20 .life-right{gap:13px;overflow:hidden}\n.fh-v20 .moss-orb{flex:none;padding:0 0 12px;border-bottom:1px solid rgba(92,152,199,.22)}\n.fh-v20 .orb-head{display:flex;justify-content:space-between;align-items:center;padding:0 0 7px;font:500 9.5px/1.2 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.16em;color:#b1d7f3}\n.fh-v20 .orb-head i{font-style:normal;color:#ff6a56;font:500 8px/1 Bahnschrift,monospace;letter-spacing:.12em}\n.fh-v20 .orb-wrap{display:grid;grid-template-columns:124px minmax(0,1fr);gap:13px;align-items:center}\n.fh-v20 .orb{width:124px;height:124px;border-radius:50%;position:relative;background:radial-gradient(circle at 50% 45%,rgba(85,163,223,.16),rgba(2,8,16,.45) 62%,rgba(0,0,0,0) 72%)}\n.fh-v20 .orb svg{width:100%;height:100%;overflow:visible;animation:orbSpin 36s linear infinite}\n.fh-v20 .orb circle,.fh-v20 .orb ellipse,.fh-v20 .orb path{fill:none;stroke:rgba(142,208,250,.33);stroke-width:.55}\n.fh-v20 .orb .orb-dots circle{fill:#b9e5ff;stroke:none}\n.fh-v20 .orb::after{content:\"\";position:absolute;inset:6%;border-radius:50%;border:1px dotted rgba(140,200,240,.20);pointer-events:none}\n@keyframes orbSpin{to{transform:rotate(360deg)}}\n.fh-v20 .rec-list{display:flex;flex-direction:column;min-width:0}\n.fh-v20 .rec-list>div{display:flex;justify-content:space-between;align-items:baseline;gap:7px;padding:4.5px 0;border-bottom:1px dashed rgba(91,152,200,.13)}\n.fh-v20 .rec-list span{flex:none;font:500 8px/1 Bahnschrift,monospace;letter-spacing:.13em;color:#567c99}\n.fh-v20 .rec-list b{font:400 10.5px/1.2 \"Microsoft YaHei UI\",sans-serif;color:#beddf4;text-align:right;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .life-right .v20-card.readings{border-top:0!important;padding-top:0!important}\n.fh-v20 .life-right .v20-card.events{display:none!important}\n.fh-v20 .life-right .v20-card .card-head h3{font-size:10px;letter-spacing:.13em;color:#a8cbe5}\n.fh-v20 .life-right .v20-card .card-head h3::before{content:\"// \"}\n.fh-v20 .life-right .reading-list{gap:9px}\n.fh-v20 .life-right .reading-row{grid-template-columns:57px 1fr 38px;gap:8px}\n.fh-v20 .life-right .reading-row .rk{font-size:11px}\n.fh-v20 .life-right .reading-row .rv{font-size:11px}\n.fh-v20 .life-caption{flex:none;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 8px;min-height:41px;text-align:center}\n.fh-v20 .caption-id{display:block;text-align:center}\n.fh-v20 .caption-id b{display:none}\n.fh-v20 .caption-id span{font:600 19px/1.25 \"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.16em;color:#eff9ff;text-shadow:0 1px 12px rgba(0,3,8,.95),0 0 26px rgba(65,177,255,.26);white-space:normal}\n.fh-v20 .caption-en{display:block;font:500 8px/1.2 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.30em;color:#638aaa}\n.fh-v20 .caption-meta{display:none}\n.fh-v20 .life-dock{height:43px;margin-top:0}\n.fh-v20 .life-dock .dock-item{padding:7px 4px}\n.fh-v20 .life-dock .dock-item span{font-size:11.5px}\n.fh-v20 .life-dock .dock-item b{font-size:9px}\n.fh-v20 .life-all{padding:6px 10px;font-size:10px}\n.fh-v20 .moss-foot{\r\n  position:relative;left:auto;right:auto;bottom:auto;z-index:auto;pointer-events:auto;\r\n  flex:none;display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:end;\r\n  height:60px;padding:4px 2px 0;border-top:1px solid rgba(97,158,206,.24);min-width:0;\r\n}\n.fh-v20 .mf-clock{min-width:0;overflow:hidden}\n.fh-v20 .mf-label{display:block;margin-bottom:6px;font:500 8.5px/1 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.19em;color:#5b84a2;white-space:nowrap}\n.fh-v20 .mf-time{font:500 31px/1 \"Bahnschrift SemiCondensed\",\"Bahnschrift\",\"Segoe UI\",monospace;letter-spacing:.015em;color:#eaf7ff;white-space:nowrap;text-shadow:0 0 24px rgba(77,176,255,.28)}\n.fh-v20 .mf-meter{min-width:0;padding-bottom:4px}\n.fh-v20 .mf-line{display:flex;align-items:baseline;justify-content:space-between;gap:8px;white-space:nowrap}\n.fh-v20 .mf-line span{font:500 8.5px/1.2 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.11em;color:#638ba9;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .mf-line b{font:500 11px/1 Bahnschrift,\"Segoe UI\",monospace;color:#cfe9fd;letter-spacing:.01em}\n.fh-v20 .mf-bar{height:3px;margin-top:7px;background:rgba(101,154,196,.17);overflow:hidden}\n.fh-v20 .mf-bar i{display:block;width:0;height:100%;background:linear-gradient(90deg,#3b95cf,#b7eaff);box-shadow:0 0 12px rgba(84,184,255,.65);transition:width .4s ease}\n@media (max-width:1240px){.fh-v20 .life-shell{padding:11px 20px 8px;gap:5px}\n.fh-v20 .moss-strip{height:27px}\n.fh-v20 .ms-cell{padding:0 8px;gap:5px}\n.fh-v20 .ms-cell span{font-size:7.5px;letter-spacing:.08em}\n.fh-v20 .ms-cell b{font-size:11.5px}\n.fh-v20 .ms-bar{width:28px}\n.fh-v20 .life-main{grid-template-columns:220px minmax(0,1fr) 286px;gap:14px}\n.fh-v20 .life-left{gap:9px}\n.fh-v20 .life-tag b{font-size:11px}\n.fh-v20 .life-tag span{font-size:7px}\n.fh-v20 .hud-h{font-size:8.5px;margin-bottom:5px;padding-bottom:4px}\n.fh-v20 .life-left .v20-kpi{min-height:30px;padding:5px 0!important}\n.fh-v20 .life-left .v20-kpi span{min-width:70px;font-size:9px}\n.fh-v20 .life-left .v20-kpi b{font-size:19px}\n.fh-v20 .mrow{padding:4px 0}\n.fh-v20 .mrow span{font-size:8.5px;letter-spacing:.05em}\n.fh-v20 .mrow b{font-size:10.5px}\n.fh-v20 .orb-wrap{grid-template-columns:100px minmax(0,1fr);gap:10px}\n.fh-v20 .orb{width:100px;height:100px}\n.fh-v20 .rec-list>div{padding:3px 0}\n.fh-v20 .rec-list b{font-size:9.5px}\n.fh-v20 .life-right{gap:9px}\n.fh-v20 .life-right .v20-card.readings{padding-top:0!important}\n.fh-v20 .life-right .reading-row{grid-template-columns:52px 1fr 34px;gap:7px}\n.fh-v20 .life-right .reading-row .rk,.fh-v20 .life-right .reading-row .rv{font-size:10px}\n.fh-v20 .caption-id span{font-size:16px;letter-spacing:.12em}\n.fh-v20 .life-caption{min-height:35px}\n.fh-v20 .life-dock{height:39px}\n.fh-v20 .life-dock .dock-item{padding:5px 3px}\n.fh-v20 .life-dock .dock-item span{font-size:10.5px}\n.fh-v20 .life-all{padding:5px 8px;font-size:9.5px}\n.fh-v20 .moss-foot{height:52px;gap:16px;padding-top:3px}\n.fh-v20 .mf-label{font-size:7.5px;margin-bottom:4px}\n.fh-v20 .mf-time{font-size:26px}\n.fh-v20 .mf-line span{font-size:7.5px}\n.fh-v20 .mf-line b{font-size:10px}\n.fh-v20 .mf-bar{margin-top:5px}\n}\n@media (max-height:790px){.fh-v20 .life-caption{min-height:32px}\n.fh-v20 .caption-en{display:none}\n.fh-v20 .moss-foot{height:48px}\n.fh-v20 .mf-label{display:none}\n.fh-v20 .mf-time{font-size:26px}\n}\n.fh-v20 .life-window{background:\r\n  radial-gradient(ellipse 20% 58% at 16% 39%, rgba(195,232,255,.22) 0%, rgba(105,170,214,.09) 42%, rgba(0,0,0,0) 72%),\r\n  radial-gradient(ellipse 15% 35% at 88% 24%, rgba(170,220,255,.15) 0%, rgba(0,0,0,0) 74%),\r\n  radial-gradient(ellipse 48% 56% at 50% 55%, rgba(86,181,255,.32) 0%, rgba(31,111,176,.16) 42%, rgba(2,9,18,0) 72%),\r\n  linear-gradient(180deg,#030812 0%,#07192b 45%,#02060c 100%)}\n.fh-v20 .hud-ring{position:absolute;left:50%;top:50%;width:min(96%,790px);aspect-ratio:1/1;transform:translate(-50%,-50%);z-index:1;overflow:visible;pointer-events:none;opacity:.62}\n.fh-v20 .hud-ring circle,.fh-v20 .hud-ring path{fill:none;stroke:rgba(130,206,250,.22);stroke-width:.9}\n.fh-v20 .hud-ring .ring-ticks{stroke:rgba(137,212,255,.30);stroke-width:9;stroke-dasharray:1.1 12.2}\n.fh-v20 .hud-ring .ring-arc{stroke:rgba(151,230,255,.70);stroke-width:2.2;stroke-linecap:round}\n.fh-v20 .hud-ring .ring-arc2{stroke:rgba(255,93,72,.60);stroke-width:2.2;stroke-linecap:round}\n.fh-v20 .life-stage::after{\r\n  display:block!important;content:\"\";position:absolute;inset:0;z-index:6;pointer-events:none;opacity:.055;mix-blend-mode:screen;\r\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\");\r\n  background-size:160px 160px;\r\n}\n@media (max-width:1240px){.fh-v20 .hud-ring{width:104%;opacity:.48}\n.fh-v20 .moss-foot{height:48px}\n.fh-v20 .mf-label{display:none}\n.fh-v20 .mf-time{font-size:24px}\n}\n@media (max-height:790px){.fh-v20 .hud-ring{width:100%;opacity:.45}\n.fh-v20 .life-stage::after{opacity:.045}\n}\n.fh-v20 .life-eye{\r\n  width:34px;height:34px;border-radius:50%;flex:none;position:relative;overflow:hidden;padding:0;\r\n  background:radial-gradient(circle at 50% 50%,#eefaff 0 6%,#82ceff 8% 17%,#1c4e73 19% 27%,#071320 30% 56%,#0f2538 59% 74%,#02060b 78% 100%);\r\n  border:1px solid rgba(126,197,243,.48);box-shadow:0 0 0 1px rgba(74,160,224,.15),0 0 20px rgba(68,168,246,.25),inset 0 0 8px rgba(0,0,0,.85);\r\n}\n.fh-v20 .life-eye i{width:4px;height:4px;margin:-2px 0 0 -2px;background:#ddf6ff;box-shadow:0 0 8px 2px #57c6ff;animation:mossPulse 4.4s ease-in-out infinite}\n.fh-v20 .life-eye::before{border-color:rgba(144,207,247,.30)}\n.fh-v20 .v20-top::after{background:linear-gradient(90deg,rgba(127,208,255,.7),rgba(127,208,255,0))}\n.fh-v20 .life-brand h1{letter-spacing:.14em}\n.fh-v20 .brand-model{border-color:rgba(124,196,240,.36);color:#a9d8f7;text-shadow:0 0 12px rgba(65,168,246,.25)}\n.fh-v20 .v20-title .st-kicker{color:#98c5e5}\n.fh-v20 .v20-title .st-kicker i{background:rgba(130,199,240,.48)}\n.fh-v20 .v20-title .st-name{font-size:27px;letter-spacing:.22em;text-shadow:0 0 26px rgba(85,177,244,.22)}\n.fh-v20 .v20-title .v20-day{color:#789bb8}\n.fh-v20 .v20-title .v20-day::before{color:#6a9abb;opacity:1}\n.fh-v20 .life-tag b{color:#b3d4eb}\n.fh-v20 .life-tag span{color:#5c829f}\n.fh-v20 .hud-h{align-self:flex-start;display:inline-flex!important;align-items:center;gap:14px;padding:4px 8px;margin-bottom:10px;border:1px solid rgba(117,177,219,.22);background:rgba(127,165,197,.055);color:#b3d0e7;letter-spacing:.13em}\n.fh-v20 .hud-h i{color:#80c8f1}\n.fh-v20 .life-left .v20-kpi em{color:#8dbedd}\n.fh-v20 .life-left .v20-kpi span{color:#80a2bd}\n.fh-v20 .orb-head i{color:#80c8f1}\n.fh-v20 .orb-head{align-self:flex-start;display:inline-flex;gap:12px;padding:4px 8px;margin-bottom:7px;border:1px solid rgba(117,177,219,.22);background:rgba(127,165,197,.055);letter-spacing:.13em;color:#b2d1e8}\n.fh-v20 .life-dock .dock-item.on b{color:#8fd3ff}\n.fh-v20 .life-dock .dock-item.on::after{background:linear-gradient(90deg,#4fbef6,#c9eeff);box-shadow:0 0 12px rgba(80,184,255,.55)}\n.fh-v20 .sub-nav .sn-chip.on{border-color:#80d2ff;color:#f1faff}\n.fh-v20 .sub-nav .sn-chip.on b{color:#8ed5ff}\n.fh-v20 .dt-state{border-color:rgba(122,196,240,.36)!important;color:#9bd8ff!important}\n.fh-v20 .dt-state i{background:#70cfff!important}\n.fh-v20 .dt-brand .mark{color:#86d3ff!important;border-color:rgba(122,196,240,.42);box-shadow:0 0 18px rgba(68,168,246,.18)}\n.fh-v20 .dh-code{border-color:rgba(122,196,240,.40)!important;color:#91d4ff!important}\n.fh-v20 .fsbtn.v20-btn.strong{background:linear-gradient(180deg,rgba(25,92,139,.82),rgba(13,53,86,.9))!important;border-color:rgba(126,207,252,.5)!important;color:#e8f7ff!important;box-shadow:0 0 22px rgba(43,141,223,.16)}\n.fh-v20 .fsbtn.v20-btn.strong:hover{background:linear-gradient(180deg,rgba(35,120,176,.9),rgba(16,68,108,.95))!important}\n.fh-v20 .life-all.hot{background:rgba(18,70,106,.80)!important;border-color:rgba(117,202,249,.5)!important;color:#e8f7ff!important}\n.fh-v20 #theoryLayer .th-title::before{color:#8bcdf3;opacity:.7}\n.fh-v20 .life-shell{z-index:5!important}\n.fh-v20 .pet-wrap{z-index:2!important}\n.fh-v20 .life-window{\r\n  background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;\r\n  animation:none!important;overflow:visible!important;pointer-events:none!important;\r\n}\n.fh-v20 .life-window::before,.fh-v20 .life-window::after{display:none!important}\n.fh-v20 .life-window>*{display:none!important}\n.fh-v20 .life-center{position:relative;min-height:0}\n.fh-v20 .life-caption{position:relative;z-index:2}\n.fh-v20 .pet-wrap .pet-vid,.fh-v20 .pet-wrap .pet-img{\r\n  object-fit:contain;background:transparent;\r\n  filter:brightness(1.03) contrast(1.035) saturate(1.04) drop-shadow(0 0 34px rgba(75,171,255,.26)) drop-shadow(0 22px 28px rgba(0,4,12,.58));\r\n}\n.fh-v20 .life-main{padding-bottom:1px}\n.fh-v20 .life-left{padding-top:0}\n.fh-v20.detail-open .dt-layer,.fh-v20 .dt-layer.on{\r\n  background:\r\n    radial-gradient(ellipse 54% 80% at 24% 60%, rgba(20,79,128,.25) 0%, rgba(2,9,18,0) 65%),\r\n    radial-gradient(ellipse 60% 70% at 74% 26%, rgba(13,52,88,.22) 0%, rgba(2,8,16,0) 70%),\r\n    linear-gradient(180deg,#02060d 0%,#04101b 54%,#02070f 100%)!important;\r\n}\n.fh-v20 .dt-wrap{grid-template-columns:minmax(290px,31vw) minmax(0,1fr)!important;gap:18px!important;padding:16px 24px 12px!important}\n.fh-v20 .dt-holo{\r\n  background:radial-gradient(ellipse 62% 56% at 50% 56%, rgba(40,130,201,.23) 0%, rgba(3,12,23,0) 72%)!important;\r\n  border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;\r\n}\n.fh-v20 .dt-holo::before{\r\n  display:block!important;content:\"0\" attr(data-num);position:absolute;left:50%;bottom:17%;transform:translateX(-50%);\r\n  font:700 clamp(150px,19vw,270px)/0.8 \"Bahnschrift SemiCondensed\",\"Bahnschrift\",\"Segoe UI\",sans-serif;letter-spacing:-.03em;\r\n  color:rgba(102,183,239,.075);-webkit-text-stroke:1px rgba(128,208,255,.12);white-space:nowrap;pointer-events:none;z-index:0;\r\n}\n.fh-v20 .dt-holo::after{\r\n  display:block!important;content:\"\";position:absolute;left:9%;right:9%;top:14%;bottom:19%;border-radius:50%;z-index:0;pointer-events:none;\r\n  background:radial-gradient(ellipse at center, transparent 0 52%, rgba(110,190,245,.10) 52.3% 52.6%, transparent 53% 66%, rgba(110,190,245,.08) 66.2% 66.5%, transparent 67%);\r\n  border:1px solid rgba(112,192,245,.10);\r\n}\n.fh-v20 .dt-holo .holo-title{left:4px;top:0}\n.fh-v20 .dt-holo .holo-title b{font-family:\"Microsoft YaHei UI\",sans-serif;letter-spacing:.18em;color:#e1f2ff;font-size:15px}\n.fh-v20 .dt-holo .holo-title span{font:9px/1.2 Bahnschrift,monospace;letter-spacing:.18em;color:#6a91ac}\n.fh-v20 .dt-holo .holo-bottom{left:0;right:0;bottom:0;border:0;border-top:1px solid rgba(102,176,230,.22);border-radius:0;background:rgba(2,10,19,.62);box-shadow:none;padding:10px 2px 0!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}\n.fh-v20 .dt-holo .hb-k{font:9px/1.3 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.15em;color:#668aa7}\n.fh-v20 .dt-holo .hb-v,.fh-v20 .dt-holo .hb-v.warm,.fh-v20 .dt-holo .hb-v.cool{font:500 15px/1.35 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.07em;color:#e2f3ff}\n.fh-v20 .dt-holo .hb-sub{font-size:10.5px;color:#7096b3;letter-spacing:.02em}\n.fh-v20 .dt-main{gap:10px!important}\n.fh-v20 .dash-head{\r\n  background:transparent!important;border:0!important;border-bottom:1px solid rgba(97,169,222,.22)!important;border-radius:0!important;box-shadow:none!important;\r\n  padding:0 0 11px!important;display:flex!important;flex-direction:column;align-items:flex-start;gap:10px!important;\r\n}\n.fh-v20 .dh-title{gap:14px!important;align-items:baseline;width:100%}\n.fh-v20 .dh-code{font:600 13px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.12em;padding:6px 8px;border:1px solid rgba(124,196,240,.42)!important;border-radius:1px;background:rgba(20,61,94,.45)!important;color:#98d8ff!important}\n.fh-v20 .dh-title h2{font:700 clamp(28px,2.25vw,38px)/1.12 \"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif!important;letter-spacing:.15em!important;color:#eff9ff!important;text-shadow:0 0 32px rgba(64,164,255,.26)!important}\n.fh-v20 .sub-nav{gap:6px!important}\n.fh-v20 .sub-nav .sn-chip{\r\n  padding:8px 12px!important;border:1px solid rgba(111,179,226,.22)!important;border-radius:1px!important;background:rgba(4,15,27,.55)!important;\r\n  color:#94b6ce!important;font-size:12.5px!important;letter-spacing:.04em!important;transition:background .18s,border-color .18s,color .18s,box-shadow .18s;\r\n}\n.fh-v20 .sub-nav .sn-chip b{font:500 10.5px/1 Bahnschrift,monospace!important;letter-spacing:.08em!important;color:#75b2d8!important;margin-right:3px}\n.fh-v20 .sub-nav .sn-chip:hover{background:rgba(19,56,89,.62)!important;border-color:rgba(111,196,250,.48)!important;color:#e6f5ff!important}\n.fh-v20 .sub-nav .sn-chip.on{background:linear-gradient(180deg,rgba(22,85,131,.85),rgba(9,43,71,.88))!important;border-color:rgba(126,214,255,.68)!important;color:#f1fbff!important;box-shadow:0 0 22px rgba(36,137,219,.22)!important}\n.fh-v20 .sub-nav .sn-chip.on b{color:#b6e7ff!important}\n.fh-v20 #dtDash{--s:1.36;padding-right:2px}\n.fh-v20 #dtDash .focus-grid{\r\n  display:grid!important;grid-template-columns:minmax(0,1.10fr) minmax(300px,.90fr)!important;gap:14px!important;align-items:stretch;min-height:0;\r\n}\n.fh-v20 .focus-visual{\r\n  position:relative;min-width:0;overflow:hidden;padding:14px 16px!important;border:1px solid rgba(104,186,241,.28)!important;\r\n  background:linear-gradient(158deg,rgba(9,29,51,.78) 0%,rgba(3,12,23,.76) 100%)!important;\r\n  box-shadow:0 0 38px rgba(27,121,208,.11),inset 0 0 45px rgba(0,4,10,.55)!important;\r\n}\n.fh-v20 .focus-visual::before{\r\n  content:\"\";position:absolute;left:0;right:0;top:-15%;height:34%;z-index:3;pointer-events:none;\r\n  background:linear-gradient(180deg,rgba(80,180,255,0) 0%,rgba(95,190,255,.055) 72%,rgba(160,230,255,.10) 98%,rgba(160,230,255,0) 100%);\r\n  animation:winScan 9s linear infinite;\r\n}\n.fh-v20 .focus-visual::after{\r\n  content:\"DIAGNOSTIC / LIVE FEED\";position:absolute;right:12px;top:10px;z-index:4;pointer-events:none;\r\n  font:500 8px/1 Bahnschrift,monospace;letter-spacing:.22em;color:rgba(126,194,235,.42);\r\n}\n.fh-v20 .focus-visual .slot,.fh-v20 .focus-visual .mod{height:100%;min-height:0}\n.fh-v20 .focus-visual .mod{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important}\n.fh-v20 .focus-spec{\r\n  position:relative;min-width:0;overflow:auto;padding:14px 16px!important;border:1px solid rgba(100,171,221,.20)!important;\r\n  background:linear-gradient(160deg,rgba(6,22,38,.62) 0%,rgba(2,10,19,.70) 100%)!important;border-radius:0!important;\r\n  scrollbar-width:thin;scrollbar-color:rgba(89,152,198,.4) transparent;\r\n}\n.fh-v20 .focus-spec::-webkit-scrollbar{width:5px}\n.fh-v20 .focus-spec::-webkit-scrollbar-thumb{background:rgba(89,152,198,.4)}\n.fh-v20 .dash-body:not(:has(.focus-grid)) .dash-grid{gap:12px!important}\n.fh-v20 .dash-body:not(:has(.focus-grid)) .mod{border-radius:2px!important}\n.fh-v20 #theoryLayer{padding:20px 30px 24px!important;overflow-y:auto!important}\n.fh-v20 #theoryLayer.on{display:block}\n.fh-v20 #theoryLayer .th-head{align-items:flex-end;padding-bottom:14px!important;border-bottom-color:rgba(95,160,209,.25)!important;gap:20px}\n.fh-v20 #theoryLayer .th-title{display:flex!important;align-items:flex-end;gap:16px;line-height:1}\n.fh-v20 #theoryLayer .th-num{font:700 clamp(58px,5.8vw,92px)/0.78 \"Bahnschrift SemiCondensed\",\"Bahnschrift\",sans-serif;letter-spacing:-.03em;color:#e8f7ff;text-shadow:0 0 36px rgba(62,161,255,.30)}\n.fh-v20 #theoryLayer .th-word{font:600 23px/1.1 \"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif;letter-spacing:.24em;color:#cfe9fc;padding-bottom:6px}\n.fh-v20 #theoryLayer .th-sub{margin-top:11px!important;font:500 11.5px/1.6 Bahnschrift,\"Microsoft YaHei\",sans-serif!important;letter-spacing:.10em;color:#739aba!important;max-width:1020px}\n.fh-v20 #theoryLayer .theory-grid{display:block!important;column-count:4;column-gap:16px;margin-top:20px!important}\n.fh-v20 #theoryLayer .tcol{display:inline-block;width:100%;break-inside:avoid;border-top:2px solid var(--c);padding-top:10px;margin:0 0 20px}\n.fh-v20 #theoryLayer .tcol-hd{display:flex;align-items:baseline;gap:10px;margin-bottom:10px}\n.fh-v20 #theoryLayer .tcol-hd b{font:700 25px/1 Bahnschrift,\"Segoe UI\",sans-serif;letter-spacing:.02em;color:var(--c)}\n.fh-v20 #theoryLayer .tcol-hd span{font:600 15px/1.2 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.10em;color:#cde4f7}\n.fh-v20 #theoryLayer .titem{\r\n  position:relative;display:block;margin:0 0 8px;padding:10px 12px 9px!important;border:1px solid rgba(94,162,212,.16)!important;border-left:1px solid rgba(113,193,246,.36)!important;\r\n  border-radius:1px!important;background:linear-gradient(135deg,rgba(7,24,43,.74),rgba(3,11,22,.66))!important;box-shadow:none!important;cursor:pointer;overflow:hidden;\r\n  transition:transform .18s ease,background .18s ease,border-color .18s ease,box-shadow .18s ease;\r\n}\n.fh-v20 #theoryLayer .titem:hover{background:linear-gradient(135deg,rgba(15,44,75,.88),rgba(5,19,35,.86))!important;border-color:rgba(112,201,255,.46)!important;box-shadow:0 0 26px rgba(37,137,220,.17)!important;transform:translateX(3px)}\n.fh-v20 #theoryLayer .titem .sid{font:500 10px/1 Bahnschrift,monospace;letter-spacing:.14em;color:#72b9e3}\n.fh-v20 #theoryLayer .titem b{display:block;font:600 14px/1.3 \"Microsoft YaHei UI\",sans-serif;letter-spacing:.05em;color:#dcefff;margin:4px 0 4px}\n.fh-v20 #theoryLayer .titem p{font:400 11.5px/1.55 \"Microsoft YaHei\",sans-serif;color:#7e9fba}\n.fh-v20 #theoryLayer .titem .lv{margin-top:5px;font:400 9.5px/1.4 Bahnschrift,\"Microsoft YaHei\",sans-serif;letter-spacing:.02em;color:#5d839e}\n.fh-v20 #theoryLayer .th-head .fsbtn.v20-btn{align-self:flex-start;border-radius:1px;border-color:rgba(120,198,247,.32);color:#c2e4fb;background:rgba(7,22,38,.5)}\n@media (max-width:1240px){.fh-v20 .dt-wrap{grid-template-columns:minmax(255px,30vw) minmax(0,1fr)!important;gap:12px!important;padding:12px 20px 10px!important}\n.fh-v20 #theoryLayer{padding:16px 20px 18px!important}\n.fh-v20 #theoryLayer .theory-grid{column-count:3;column-gap:12px}\n.fh-v20 #theoryLayer .th-word{font-size:19px;letter-spacing:.18em}\n.fh-v20 .dh-title h2{font-size:25px!important;letter-spacing:.12em!important}\n.fh-v20 #dtDash .focus-grid{grid-template-columns:minmax(0,1.02fr) minmax(280px,.98fr)!important;gap:10px!important}\n.fh-v20 .focus-visual{padding:11px 12px!important}\n.fh-v20 .focus-spec{padding:11px 12px!important}\n}\n.fh-v20 .focus-visual .lbar{flex:none!important}\n.fh-v20 .focus-visual .race-slots{flex:none!important}\n.fh-v20 .life-stage{\r\n  background:\r\n    linear-gradient(180deg,rgba(1,6,12,.22) 0%,rgba(1,6,12,0) 20%,rgba(1,6,12,0) 63%,rgba(1,6,12,.34) 100%),\r\n    url(\"/api/fisharium/media/room.jpg\") center center / cover no-repeat,\r\n    #02060d!important;\r\n}\n.fh-v20 .life-stage::before{\r\n  content:\"\";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:1;mix-blend-mode:normal;\r\n  background:\r\n    linear-gradient(90deg,rgba(1,6,12,.84) 0%,rgba(1,6,12,.66) 16%,rgba(1,6,12,.20) 30%,rgba(1,6,12,0) 43%,rgba(1,6,12,0) 57%,rgba(1,6,12,.20) 70%,rgba(1,6,12,.66) 84%,rgba(1,6,12,.84) 100%),\r\n    linear-gradient(180deg,rgba(1,6,12,.78) 0%,rgba(1,6,12,.28) 10%,rgba(1,6,12,0) 23%,rgba(1,6,12,0) 67%,rgba(1,6,12,.44) 86%,rgba(1,6,12,.82) 100%)!important;\r\n}\n.fh-v20 .life-stage::after{opacity:.065!important}\n.fh-v20 .life-left,.fh-v20 .life-right{text-shadow:0 1px 5px rgba(0,3,8,.55)}\n.fh-v20 .life-left .v20-kpi span,.fh-v20 .life-left .v20-kpi em,.fh-v20 .mrow span,.fh-v20 .life-right .reading-row .rk,.fh-v20 .life-right .reading-row .rv{text-shadow:0 1px 5px rgba(0,3,8,.65)}\n.fh-v20 .dt-layer.on,.fh-v20.detail-open .dt-layer{\r\n  background:\r\n    linear-gradient(180deg,rgba(1,6,12,.70) 0%,rgba(1,8,15,.82) 100%),\r\n    radial-gradient(ellipse 42% 72% at 20% 56%, rgba(7,42,74,.35) 0%, rgba(1,7,14,0) 70%),\r\n    url(\"/api/fisharium/media/room.jpg\") center center / cover no-repeat!important;\r\n}\n.fh-v20 .dt-top{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}\n.fh-v20 .dt-wrap{gap:20px!important}\n.fh-v20 .dt-holo{isolation:isolate}\n.fh-v20 .dt-holo .holo-title b{font-size:15px;font-weight:600;letter-spacing:.18em;color:#e8f5ff}\n.fh-v20 .dt-holo .holo-title span{color:#7e9fba}\n.fh-v20 .dt-holo .holo-bottom{background:linear-gradient(180deg,rgba(2,11,21,.40),rgba(2,9,17,.86));border-top-color:rgba(125,199,246,.30)}\n.fh-v20 .dt-holo .hb-k{font-size:8.5px;letter-spacing:.16em;color:#77a1c0}\n.fh-v20 .dt-holo .hb-v,.fh-v20 .dt-holo .hb-v.warm,.fh-v20 .dt-holo .hb-v.cool{font-size:16px;letter-spacing:.06em;color:#ebf8ff}\n.fh-v20 .dash-head{position:relative;gap:9px!important;padding:0 0 10px!important;border-bottom-color:rgba(114,184,234,.30)!important}\n.fh-v20 .dh-title{align-items:baseline;gap:12px!important;width:100%;white-space:nowrap;overflow:hidden}\n.fh-v20 .dh-code{font-size:18px!important;line-height:1!important;padding:7px 10px!important;background:rgba(11,51,82,.58)!important;border:1px solid rgba(138,218,255,.55)!important;border-radius:0!important;box-shadow:0 0 24px rgba(38,137,218,.22);letter-spacing:.08em!important}\n.fh-v20 .dh-title h2{font-family:\"Microsoft YaHei UI\",\"Microsoft YaHei\",sans-serif!important;font-size:clamp(32px,2.7vw,46px)!important;line-height:1.03!important;letter-spacing:.18em!important;color:#f2fbff!important;font-weight:700!important;text-shadow:0 0 34px rgba(70,170,255,.30),0 2px 0 rgba(0,0,0,.35)!important;white-space:nowrap}\n.fh-v20 .dh-tag{display:inline!important;font:500 10px/1.2 Bahnschrift,monospace!important;letter-spacing:.28em!important;color:#7fabcb!important;margin-left:8px!important;align-self:center!important}\n.fh-v20 .sub-nav{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:7px!important;width:100%}\n.fh-v20 .sub-nav .sn-chip{\r\n  display:flex!important;align-items:center;justify-content:center;gap:6px;min-height:35px;padding:6px 8px!important;\r\n  border:1px solid rgba(111,181,228,.24)!important;border-radius:0!important;background:linear-gradient(180deg,rgba(8,27,46,.72),rgba(3,14,25,.62))!important;\r\n  color:#a9c9de!important;font-size:12.5px!important;letter-spacing:.06em!important;white-space:nowrap;\r\n  clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);\r\n}\n.fh-v20 .sub-nav .sn-chip b{font:500 15px/1 Bahnschrift,monospace!important;color:#8fcdf4!important;letter-spacing:.02em!important}\n.fh-v20 .sub-nav .sn-chip:hover{background:linear-gradient(180deg,rgba(20,62,96,.85),rgba(8,30,50,.82))!important;border-color:rgba(127,209,255,.55)!important;color:#f1fbff!important}\n.fh-v20 .sub-nav .sn-chip.on{background:linear-gradient(180deg,rgba(21,106,157,.95),rgba(7,47,79,.96))!important;border-color:rgba(155,230,255,.76)!important;color:#fff!important;box-shadow:inset 0 0 22px rgba(103,211,255,.18)!important}\n.fh-v20 .sub-nav .sn-chip.on b{color:#d8f4ff!important}\n.fh-v20 #dtDash .focus-grid{grid-template-columns:minmax(0,1.14fr) minmax(310px,.86fr)!important;gap:16px!important;min-height:0;align-items:stretch}\n.fh-v20 .focus-visual{\r\n  padding:16px 18px!important;border:1px solid rgba(111,194,247,.32)!important;border-radius:0!important;isolation:isolate;\r\n  background:\r\n    linear-gradient(125deg,rgba(119,206,255,.055) 0%,rgba(119,206,255,0) 27%),\r\n    linear-gradient(158deg,rgba(8,29,51,.88) 0%,rgba(2,11,22,.90) 100%)!important;\r\n  box-shadow:0 0 42px rgba(24,117,203,.16),inset 0 0 55px rgba(0,4,10,.68)!important;\r\n}\n.fh-v20 .focus-visual::before{\r\n  content:\"\";position:absolute;left:0;right:0;top:-18%;height:38%;z-index:3;pointer-events:none;\r\n  background:linear-gradient(180deg,rgba(80,180,255,0) 0%,rgba(95,190,255,.065) 72%,rgba(171,233,255,.13) 98%,rgba(171,233,255,0) 100%);\r\n  animation:winScan 8s linear infinite;\r\n}\n.fh-v20 .focus-visual::after{\r\n  content:attr(data-code);position:absolute;right:13px;bottom:4px;z-index:0;pointer-events:none;\r\n  font:700 clamp(130px,15vw,235px)/0.75 \"Bahnschrift SemiCondensed\",\"Bahnschrift\",\"Segoe UI\",sans-serif;letter-spacing:-.035em;\r\n  color:rgba(134,204,248,.11);-webkit-text-stroke:1px rgba(142,212,255,.10);\r\n}\n.fh-v20 .focus-visual>*{position:relative;z-index:1}\n.fh-v20 .focus-visual .mod{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}\n.fh-v20 .focus-visual .race-top .bigv{font-size:calc(45px*var(--s))!important;line-height:1;letter-spacing:.01em;text-shadow:0 0 24px rgba(84,189,255,.32)}\n.fh-v20 .focus-visual .race-top .subcap,.fh-v20 .focus-visual .race-top .cap-mono{color:#9bc3de!important}\n.fh-v20 .focus-spec{\r\n  padding:15px 18px!important;border:1px solid rgba(104,180,232,.24)!important;border-radius:0!important;\r\n  background:linear-gradient(160deg,rgba(4,19,34,.77),rgba(2,10,19,.84))!important;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);\r\n}\n.fh-v20 .focus-spec::before{content:\"DIAGNOSTIC // LIVE FEED\";display:block;margin:0 0 11px;font:500 8px/1 Bahnschrift,monospace;letter-spacing:.25em;color:#6ea7cd}\n.fh-v20 .focus-spec h1,.fh-v20 .focus-spec h2,.fh-v20 .focus-spec .spec-title{letter-spacing:.08em}\n.fh-v20 #theoryLayer{\r\n  background:\r\n    linear-gradient(180deg,rgba(1,7,13,.80) 0%,rgba(1,8,15,.90) 100%),\r\n    radial-gradient(ellipse 45% 55% at 50% 0%,rgba(23,83,130,.30) 0%,rgba(0,0,0,0) 70%),\r\n    url(\"/api/fisharium/media/room.jpg\") center center / cover no-repeat!important;\r\n  -webkit-background-size:cover!important;background-size:cover!important;\r\n}\n.fh-v20 #theoryLayer .th-head{padding-bottom:12px!important}\n.fh-v20 #theoryLayer .th-num{color:#e9f7ff;text-shadow:0 0 42px rgba(75,178,255,.40),0 3px 0 rgba(0,0,0,.28)}\n.fh-v20 #theoryLayer .th-word{text-shadow:0 0 24px rgba(60,160,255,.25)}\n.fh-v20 #theoryLayer .th-sub{color:#9abdd8!important;text-shadow:0 1px 4px rgba(0,3,8,.8)}\n.fh-v20 #theoryLayer .tcol{filter:drop-shadow(0 10px 22px rgba(0,3,8,.26))}\n.fh-v20 #theoryLayer .titem{\r\n  background:linear-gradient(135deg,rgba(7,24,43,.78),rgba(2,11,22,.76))!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);\r\n  padding:11px 12px 10px!important;border-left:2px solid rgba(118,201,251,.52)!important;\r\n}\n.fh-v20 #theoryLayer .titem::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--c);opacity:.60;box-shadow:0 0 13px var(--c);pointer-events:none}\n.fh-v20 #theoryLayer .titem:hover{transform:translateX(4px);background:linear-gradient(135deg,rgba(17,48,80,.92),rgba(5,20,36,.92))!important}\n.fh-v20 #theoryLayer .titem:hover::after{opacity:1}\n.fh-v20 #theoryLayer .titem b{font-size:14.5px!important}\n.fh-v20 #theoryLayer .titem .sid{letter-spacing:.17em!important;color:var(--c)!important}\n@media (max-width:1240px){.fh-v20 .dh-title h2{font-size:28px!important;letter-spacing:.12em!important}\n.fh-v20 .dh-code{font-size:15px!important;padding:5px 8px!important}\n.fh-v20 .sub-nav .sn-chip{min-height:31px;font-size:11.5px!important;padding:5px 6px!important}\n.fh-v20 .sub-nav .sn-chip b{font-size:13px!important}\n.fh-v20 .focus-visual{padding:12px 13px!important}\n.fh-v20 .focus-visual::after{font-size:120px}\n.fh-v20 .focus-spec{padding:12px 13px!important}\n.fh-v20 #theoryLayer .titem b{font-size:13px!important}\n}\n.fh-v20.detail-open .stage,.fh-v20.dt-closing .stage{background:transparent!important}\n.fh-v20.detail-open .life-stage::before,.fh-v20.detail-open .life-stage::after,.fh-v20.dt-closing .life-stage::before,.fh-v20.dt-closing .life-stage::after{display:none!important;opacity:0!important}\n.fh-v20 .focus-spec::before{display:none!important}\n.fh-v20 .focus-visual .ig-visual{width:calc(116px*var(--s))!important;height:calc(116px*var(--s))!important}\n.fh-v20 .focus-visual .ig-state{font-size:calc(22px*var(--s))!important;letter-spacing:.08em!important;white-space:normal!important}\n.fh-v20 .dt-layer.on{\r\n  background:\r\n    linear-gradient(180deg,rgba(1,8,17,.78) 0%,rgba(2,11,22,.86) 100%),\r\n    radial-gradient(ellipse 48% 78% at 22% 52%,rgba(12,61,103,.34) 0%,rgba(1,7,14,0) 70%),\r\n    url(\"/api/fisharium/media/room.jpg\") center center/cover no-repeat!important;\r\n}\n.fh-v20 .dt-layer.on .dt-wrap{\r\n  grid-template-columns:minmax(300px,34vw) minmax(0,1fr)!important;\r\n  gap:15px!important;padding:13px 22px 14px!important;\r\n}\n.fh-v20 .dt-layer.on .dt-holo{\r\n  position:relative;overflow:hidden!important;border:1px solid rgba(92,174,231,.36)!important;border-radius:0!important;\r\n  background:\r\n    linear-gradient(180deg,rgba(3,14,28,.74),rgba(1,9,19,.86)),\r\n    radial-gradient(ellipse 58% 58% at 50% 55%,rgba(34,122,192,.22),rgba(2,10,20,0) 72%)!important;\r\n  box-shadow:inset 0 0 75px rgba(17,83,139,.26),0 0 34px rgba(0,0,0,.28)!important;\r\n}\n.fh-v20 .dt-layer.on .dt-holo::before{color:rgba(106,190,246,.085)!important;bottom:19%!important}\n.fh-v20 .dt-layer.on .dt-holo::after{\r\n  top:16%!important;bottom:21%!important;left:8%!important;right:8%!important;\r\n  background:radial-gradient(ellipse at center,transparent 0 52%,rgba(112,196,251,.14) 52.3% 52.6%,transparent 53% 66%,rgba(112,196,251,.10) 66.2% 66.5%,transparent 67%)!important;\r\n  border-color:rgba(112,192,245,.15)!important;\r\n}\n.fh-v20 .dt-layer.on .holo-grid{\r\n  display:block!important;position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.34;\r\n  background-image:linear-gradient(rgba(95,182,246,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(95,182,246,.08) 1px,transparent 1px);\r\n  background-size:32px 32px;\r\n  -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 19%,#000 78%,transparent 100%);\r\n  mask-image:linear-gradient(180deg,transparent 0,#000 19%,#000 78%,transparent 100%);\r\n}\n.fh-v20 .dt-layer.on .holo-scan-line{display:block!important;opacity:.48!important;z-index:1!important}\n.fh-v20 .dt-layer.on .bio-scan-status{\r\n  display:inline-flex!important;align-items:center;gap:7px;position:absolute;right:15px;top:15px;z-index:4;\r\n  font:500 9px/1 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.17em;color:#8bdcff;white-space:nowrap;\r\n}\n.fh-v20 .dt-layer.on .bio-scan-status i{\r\n  width:5px;height:5px;border-radius:50%;background:#ffb65f;box-shadow:0 0 10px rgba(255,176,85,.7);animation:bioPulse 2.2s ease-in-out infinite;\r\n}\n@keyframes bioPulse{0%,100%{opacity:.5;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}\n.fh-v20 .dt-layer.on .dt-holo .holo-title{left:17px!important;top:14px!important;gap:9px!important;align-items:baseline!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-title b{font-size:16px!important;font-weight:650!important;letter-spacing:.16em!important;color:#eef9ff!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-title span{font:500 8px/1 Bahnschrift,monospace!important;letter-spacing:.22em!important;color:#6f9fc1!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-calls{display:block!important;position:absolute;inset:0;z-index:3;pointer-events:none}\n.fh-v20 .dt-layer.on .dt-holo .holo-call{position:absolute;display:flex;flex-direction:column;gap:1px;min-width:0;align-items:flex-start}\n.fh-v20 .dt-layer.on .dt-holo .holo-call::before{\r\n  content:\"\";position:absolute;top:20px;width:30px;height:1px;pointer-events:none;\r\n  background:linear-gradient(90deg,rgba(128,208,255,.62),rgba(128,208,255,.08));\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-call::after{\r\n  content:\"\";position:absolute;top:18px;width:5px;height:5px;border-radius:50%;background:#b5ebff;box-shadow:0 0 8px rgba(100,209,255,.8);\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.tr{right:2%;top:15%;width:44%}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.tr::before{left:-36px}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.tr::after{left:-40px}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.lm{left:2.5%;top:35%;width:29%}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.lm::before{right:-36px;background:linear-gradient(90deg,rgba(128,208,255,.08),rgba(128,208,255,.62))}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.lm::after{right:-40px}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.rl{right:2%;top:31%;width:40%}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.rl::before{left:-36px}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.rl::after{left:-40px}\n.fh-v20 .dt-layer.on .dt-holo .hc-zh{font-size:12.5px!important;font-weight:600!important;letter-spacing:.06em!important;line-height:1.35!important;color:#e9f7ff!important;white-space:nowrap!important}\n.fh-v20 .dt-layer.on .dt-holo .hc-en{font-size:7.5px!important;letter-spacing:.15em!important;line-height:1.55!important;color:#6f9dc0!important;white-space:nowrap!important}\n.fh-v20 .dt-layer.on .dt-holo .hc-val{font-family:Bahnschrift,\"Segoe UI\",sans-serif!important;font-size:19px!important;font-weight:600!important;line-height:1.22!important;letter-spacing:.01em!important;white-space:normal!important}\n.fh-v20 .dt-layer.on .dt-holo .hc-note{\r\n  display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;\r\n  font-size:9.5px!important;line-height:1.4!important;color:#7fa7c5!important;white-space:normal!important;text-overflow:clip!important;\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-bottom{\r\n  left:15px!important;right:15px!important;bottom:20px!important;padding:11px 0 0!important;z-index:4;\r\n  border-top:1px solid rgba(108,179,228,.25)!important;background:transparent!important;backdrop-filter:none!important;\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-foot{\r\n  display:block!important;left:15px!important;right:15px!important;bottom:4px!important;z-index:4;\r\n  font-size:8px!important;letter-spacing:.06em!important;color:rgba(110,157,191,.64)!important;\r\n  white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;\r\n}\n.fh-v20 .dt-layer.on .dt-main{gap:8px!important}\n.fh-v20 .dt-layer.on .dash-head{gap:8px!important;padding-bottom:8px!important;border-bottom-color:rgba(113,186,234,.24)!important}\n.fh-v20 .dt-layer.on .dh-title{gap:12px!important;align-items:baseline!important}\n.fh-v20 .dt-layer.on .dh-code{font-size:15px!important;padding:5px 8px!important;background:rgba(8,37,62,.55)!important;border-color:rgba(137,214,255,.48)!important}\n.fh-v20 .dt-layer.on .dh-title h2{font-size:clamp(25px,2.25vw,37px)!important;line-height:1!important;letter-spacing:.16em!important;text-shadow:0 0 30px rgba(70,169,255,.25)!important}\n.fh-v20 .dt-layer.on .dh-tag{font-size:9px!important;letter-spacing:.22em!important}\n.fh-v20 .dt-layer.on .sub-nav{gap:6px!important}\n.fh-v20 .dt-layer.on .sub-nav .sn-chip{min-height:31px!important;padding:5px 9px!important;font-size:12px!important}\n.fh-v20 .dt-layer.on .sub-nav .sn-chip b{font-size:13px!important}\n.fh-v20 .bio-shell{display:flex;flex-direction:column;gap:11px;min-width:0;--mc:#6ad7ff;padding-bottom:8px}\n.fh-v20 .bio-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:11px;min-width:0}\n.fh-v20 .bio-tile{\r\n  position:relative;min-width:0;overflow:hidden;border:1px solid rgba(93,171,226,.34);border-radius:1px;\r\n  background:\r\n    linear-gradient(132deg,rgba(114,196,247,.055) 0,rgba(114,196,247,0) 28%),\r\n    linear-gradient(157deg,rgba(8,29,49,.92),rgba(2,12,23,.93));\r\n  box-shadow:inset 0 0 48px rgba(0,3,9,.42),0 0 30px rgba(24,112,194,.09);\r\n}\n.fh-v20 .bio-tile::before{\r\n  content:\"\";position:absolute;left:0;top:0;width:24px;height:24px;pointer-events:none;z-index:2;\r\n  border-left:1px solid rgba(137,218,255,.74);border-top:1px solid rgba(137,218,255,.74);\r\n}\n.fh-v20 .bio-tile::after{\r\n  content:\"\";position:absolute;right:0;bottom:0;width:18px;height:18px;pointer-events:none;z-index:2;\r\n  border-right:1px solid rgba(137,218,255,.32);border-bottom:1px solid rgba(137,218,255,.32);\r\n}\n.fh-v20 .bio-hero{display:flex;flex-direction:column;padding:15px 17px 12px;min-height:188px}\n.fh-v20 .bio-hero-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}\n.fh-v20 .bio-label{font-size:15px;font-weight:600;letter-spacing:.05em;color:#f2fbff;line-height:1.25}\n.fh-v20 .bio-kicker{display:block;margin-top:4px;font-size:8px;line-height:1.25;letter-spacing:.17em;color:#6e9ebf;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio-badge{\r\n  flex:none;display:inline-flex;align-items:center;min-height:22px;padding:2px 6px;border:1px solid rgba(126,209,250,.35);\r\n  background:rgba(61,155,211,.08);font-size:8.5px;line-height:1;letter-spacing:.10em;color:#93dcff;white-space:nowrap;\r\n}\n.fh-v20 .bio-badge[data-tone=\"low\"],.fh-v20 .bio-badge[data-tone=\"high\"]{border-color:rgba(255,179,95,.62);background:rgba(255,158,83,.08);color:#ffbd78}\n.fh-v20 .bio-badge[data-tone=\"mid\"]{border-color:rgba(126,209,250,.45);color:#9de2ff}\n.fh-v20 .bio-value-row{display:flex;align-items:baseline;gap:7px;min-width:0;margin-top:10px;height:70px}\n.fh-v20 .bio-value{\r\n  font-family:Bahnschrift,\"Segoe UI\",sans-serif;font-size:clamp(48px,5vw,74px);font-weight:600;line-height:.98;letter-spacing:.005em;\r\n  color:#ffb45e;text-shadow:0 0 28px rgba(255,164,79,.24);white-space:nowrap;\r\n}\n.fh-v20 .bio-unit{font:500 20px/1 Bahnschrift,\"Segoe UI\",sans-serif;color:#e0f4ff;letter-spacing:.02em}\n.fh-v20 .bio-hero-sub{margin-top:2px;font-size:10px;letter-spacing:.06em;color:#7798b5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio-meter{position:relative;height:12px;margin-top:11px;border:1px solid rgba(118,187,231,.24);background:rgba(2,13,25,.8);overflow:hidden}\n.fh-v20 .bio-meter::after{\r\n  content:\"\";position:absolute;inset:0;pointer-events:none;\r\n  background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),rgba(127,195,236,.20) calc(10% - 1px) 10%);\r\n}\n.fh-v20 .bio-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#cc7a33,#ffb45e);box-shadow:0 0 14px rgba(255,166,81,.32);transition:width .45s cubic-bezier(.2,.7,.2,1)}\n.fh-v20 .bio-scale{display:flex;justify-content:space-between;margin-top:4px;font:500 8px/1.1 Bahnschrift,\"Segoe UI\",monospace;color:#6387a5;letter-spacing:.04em;white-space:nowrap}\n.fh-v20 .bio-hero.no-range .bio-meter,.fh-v20 .bio-hero.no-range .bio-scale{display:none}\n.fh-v20 .bio-hero.no-range .bio-hero-sub{margin-top:auto}\n.fh-v20 .bio-trend{padding:15px 17px 12px;min-height:0}\n.fh-v20 .bio-trend-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}\n.fh-v20 .bio-trend-body{display:grid;grid-template-columns:minmax(118px,.28fr) minmax(0,1fr);gap:18px;align-items:stretch;margin-top:5px;min-width:0}\n.fh-v20 .bio-trend-read{display:flex;flex-direction:column;justify-content:center;min-width:0}\n.fh-v20 .bio-trend-numline{display:flex;align-items:baseline;gap:5px;min-width:0}\n.fh-v20 .bio-trend-value{font-family:Bahnschrift,\"Segoe UI\",sans-serif;font-size:clamp(42px,4.2vw,64px);font-weight:600;line-height:.95;color:#6ddcff;text-shadow:0 0 26px rgba(77,194,255,.30);white-space:nowrap}\n.fh-v20 .bio-trend-unit{font:500 18px/1 Bahnschrift,sans-serif;color:#b6eaff}\n.fh-v20 .bio-trend-sub{margin-top:5px;font-size:10px;line-height:1.5;color:#759bb9;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio-chart{min-width:0;min-height:150px;display:flex;flex-direction:column}\n.fh-v20 .bio-chart .trace{position:relative;flex:1;min-height:122px;height:auto;margin-top:2px;width:100%}\n.fh-v20 .bio-chart .trace .tl{stroke:#6ad7ff;stroke-width:2px;filter:drop-shadow(0 0 5px rgba(77,190,255,.45))}\n.fh-v20 .bio-chart .trace .ta{fill:rgba(65,171,235,.12)}\n.fh-v20 .bio-chart .trace .grid line{stroke:rgba(117,181,225,.16)}\n.fh-v20 .bio-chart-axis{display:flex;justify-content:space-between;margin-top:3px;font:500 8px/1 Bahnschrift,monospace;color:#5f829f;letter-spacing:.04em}\n.fh-v20 .bio-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;padding:4px 0 0;border-top:1px solid rgba(102,177,227,.24)}\n.fh-v20 .bio-stat{min-width:0;padding:8px 13px 2px;border-left:1px solid rgba(105,174,222,.18)}\n.fh-v20 .bio-stat:first-child{padding-left:0;border-left:0}\n.fh-v20 .bio-stat .bio-kicker{margin-top:0;font-size:7.5px;letter-spacing:.12em}\n.fh-v20 .bs-val{display:block;margin-top:5px;font-size:17px;line-height:1.2;font-weight:600;color:#cfefff;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bs-sub{display:block;margin-top:3px;font-size:9px;line-height:1.3;color:#6f92af;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio-source{font-size:8px;line-height:1.3;letter-spacing:.12em;color:#557790;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio-mech{margin-top:1px;border-top:1px solid rgba(96,162,211,.20);padding-top:5px}\n.fh-v20 .bio-mech summary{display:flex;align-items:baseline;gap:12px;padding:5px 2px;list-style:none;cursor:pointer;color:#80a9c6;font-size:10px;letter-spacing:.04em}\n.fh-v20 .bio-mech summary::-webkit-details-marker{display:none}\n.fh-v20 .bio-mech summary::before{content:\"+\";font:500 15px/1 Consolas,monospace;color:#6ad7ff;flex:none}\n.fh-v20 .bio-mech[open] summary::before{content:\"−\"}\n.fh-v20 .bio-mech summary .mono{font-size:8px;letter-spacing:.18em;color:#6b9dbd}\n.fh-v20 .bio-mech[open] summary{margin-bottom:10px}\n.fh-v20 .bio-mech .focus-grid{margin-top:4px}\n.fh-v20 .life-dock .life-all.quota-entry{border-color:rgba(255,175,93,.42);color:#ffd09b;background:rgba(42,24,16,.36)}\n.fh-v20 .life-dock .life-all.quota-entry:hover{background:rgba(94,49,21,.63);border-color:rgba(255,192,117,.72);color:#fff3df}\n@media (max-width:1280px){.fh-v20 .life-dock .dock-label{display:none!important}\n.fh-v20 .life-dock{gap:6px!important;padding:6px 7px!important}\n}\n.fh-v20 .dt-layer .dash-head{\r\n  flex-direction:column!important;flex-wrap:nowrap!important;align-items:flex-start!important;\r\n}\n.fh-v20 .dt-layer .dash-head .sub-nav{flex:none!important;width:100%!important}\n.fh-v20 .dt-layer.on .sub-nav{display:flex!important;flex-wrap:wrap!important;grid-template-columns:none!important;gap:4px 6px!important;justify-content:flex-start!important}\n.fh-v20 .dt-layer.on .sub-nav .sn-chip{flex:0 0 auto!important;width:auto!important;max-width:none!important;min-width:0!important;overflow:visible!important;white-space:nowrap!important}\n.fh-v20 .bio-scan-status{display:none!important}\n.fh-v20 .dt-layer:not(.bio) #dtDash{--s:1.18}\n.fh-v20 .dt-layer:not(.bio) #dtDash .dash-grid{min-height:0!important}\n@media (max-width:1240px){.fh-v20 .dt-layer:not(.bio) #dtDash{--s:1.03}\n}\n@media (max-width:1240px){.fh-v20 .dt-layer.on .dt-wrap{grid-template-columns:minmax(280px,33vw) minmax(0,1fr)!important;padding:11px 16px 12px!important;gap:12px!important}\n.fh-v20 .bio-hero{min-height:158px;padding:12px 13px 10px}\n.fh-v20 .bio-label{font-size:13px}\n.fh-v20 .bio-value-row{height:58px;margin-top:7px}\n.fh-v20 .bio-value{font-size:clamp(40px,4.7vw,57px)}\n.fh-v20 .bio-unit{font-size:17px}\n.fh-v20 .bio-trend{padding:12px 13px 10px}\n.fh-v20 .bio-trend-body{gap:12px;grid-template-columns:minmax(100px,.26fr) minmax(0,1fr)}\n.fh-v20 .bio-trend-value{font-size:clamp(36px,4vw,48px)}\n.fh-v20 .bio-chart{min-height:115px}\n.fh-v20 .bio-stat{padding:7px 8px 1px}\n.fh-v20 .bs-val{font-size:14px}\n.fh-v20 .bs-sub{font-size:8px}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.tr{top:14%;width:43%}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.lm{top:34%;width:31%}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.rl{top:31%;width:43%}\n.fh-v20 .dt-layer.on .dt-holo .hc-val{font-size:16px!important}\n.fh-v20 .dt-layer.on .dt-holo .hc-zh{font-size:11px!important}\n.fh-v20 .dt-layer.on .dt-holo .hc-note{font-size:8.5px!important}\n.fh-v20 .dt-layer.on .bio-scan-status{font-size:8px;letter-spacing:.12em;right:10px;top:13px}\n}\n.fh-v20 .bio2{display:flex;flex-direction:column;gap:9px;min-width:0;padding-bottom:8px;--mc:var(--sys)}\n.fh-v20 .bio2-ribbon{\r\n  position:relative;display:grid;grid-template-columns:1.45fr 1fr 1fr;min-height:68px;min-width:0;overflow:hidden;\r\n  border-top:1px solid color-mix(in srgb,var(--sys) 35%,transparent);\r\n  border-bottom:1px solid color-mix(in srgb,var(--sys) 23%,transparent);\r\n  background:linear-gradient(90deg,color-mix(in srgb,var(--sys) 10%,transparent) 0,rgba(3,14,26,.25) 42%,rgba(2,9,18,.1) 100%);\r\n}\n.fh-v20 .bio2-ribbon.n2{grid-template-columns:1.45fr 1fr}\n.fh-v20 .bio2-ribbon.n1{grid-template-columns:1fr}\n.fh-v20 .bio2-rib{min-width:0;padding:9px 15px 7px;border-left:1px solid color-mix(in srgb,var(--sys) 20%,transparent);display:flex;flex-direction:column;justify-content:center}\n.fh-v20 .bio2-rib:first-child{border-left:0;padding-left:2px}\n.fh-v20 .bio2-rlabel{font-size:11px;line-height:1.2;letter-spacing:.08em;color:#9ebfd8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}\n.fh-v20 .bio2-rval{display:flex;align-items:baseline;gap:5px;min-width:0;margin-top:2px;white-space:nowrap}\n.fh-v20 .bio2-rval b{font:500 27px/1 Bahnschrift,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums;color:#dff4ff;letter-spacing:.01em}\n.fh-v20 .bio2-rval i{font-style:normal;font:400 12px/1 Bahnschrift,\"Segoe UI\",sans-serif;color:#a8cbe1}\n.fh-v20 .bio2-rib.lead .bio2-rval b{\r\n  font-size:42px;font-weight:600;color:color-mix(in srgb,var(--sys) 80%,#ffffff 20%);\r\n  text-shadow:0 0 26px color-mix(in srgb,var(--sys) 45%,transparent);\r\n}\n.fh-v20 .bio2-rsub{display:block;margin-top:3px;font:500 8px/1.2 Bahnschrift,\"Segoe UI\",monospace;letter-spacing:.12em;color:#7094b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio2-flowline{\r\n  position:absolute;left:-22%;bottom:0;width:22%;height:1px;pointer-events:none;\r\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--sys) 78%,#ffffff 22%),transparent);\r\n  animation:bio2flow 5.6s linear infinite;\r\n}\n@keyframes bio2flow{0%{transform:translateX(-40%)}100%{transform:translateX(520%)}}\n.fh-v20 .bio2-model{\r\n  position:relative;display:flex;flex-direction:column;min-width:0;height:clamp(305px,44vh,410px);overflow:hidden;\r\n  border:1px solid color-mix(in srgb,var(--sys) 33%,rgba(76,126,171,.18));\r\n  background:\r\n    radial-gradient(ellipse 56% 60% at 70% 18%,color-mix(in srgb,var(--sys) 11%,transparent) 0,rgba(2,8,16,0) 72%),\r\n    linear-gradient(154deg,rgba(8,26,46,.83),rgba(2,10,19,.91));\r\n  box-shadow:inset 0 0 58px rgba(0,2,8,.5),0 0 34px color-mix(in srgb,var(--sys) 9%,transparent);\r\n}\n.fh-v20 .bio2-model::before{\r\n  content:\"\";position:absolute;left:0;right:0;top:-15%;height:30%;z-index:0;pointer-events:none;\r\n  background:linear-gradient(180deg,rgba(110,199,255,0) 0,rgba(110,199,255,.035) 70%,color-mix(in srgb,var(--sys) 18%,transparent) 98%,transparent 100%);\r\n  animation:winScan 10s linear infinite;\r\n}\n.fh-v20 .bio2-model::after{\r\n  content:\"\";position:absolute;right:0;bottom:0;width:24px;height:24px;pointer-events:none;z-index:3;\r\n  border-right:1px solid color-mix(in srgb,var(--sys) 60%,transparent);border-bottom:1px solid color-mix(in srgb,var(--sys) 45%,transparent);\r\n}\n.fh-v20 .bio2-model-top{position:relative;z-index:2;display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:13px 16px 9px;border-bottom:1px solid color-mix(in srgb,var(--sys) 19%,transparent)}\n.fh-v20 .bio2-model-top h3{margin:3px 0 0;font-size:18px;line-height:1.2;letter-spacing:.10em;font-weight:600;color:#f0f9ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bio2-kicker{display:block;font-size:8px;line-height:1.2;letter-spacing:.17em;color:#6d9bbd;white-space:nowrap}\n.fh-v20 .bio2-tag{flex:none;max-width:52%;padding-top:3px;font-size:8px;line-height:1.4;letter-spacing:.12em;color:color-mix(in srgb,var(--sys) 58%,#7fa8c4 42%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}\n.fh-v20 .bio2-stage{position:relative;z-index:2;flex:1;min-height:0;padding:9px 14px 8px;--s:1.20}\n.fh-v20 .bio2-stage .slot{display:flex;height:100%;min-height:0}\n.fh-v20 .bio2-stage .mod{\r\n  flex:1;min-width:0;min-height:0;height:100%;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;overflow:hidden;\r\n}\n.fh-v20 .bio2-stage .mod-b{height:100%;padding:0!important}\n.fh-v20 .bio2-stage .mod-code{display:none!important}\n.fh-v20 .bio2-stage .mod .mh{margin-bottom:0}\n.fh-v20 .bio2-stage .mod .mh .mh-zh{display:none}\n.fh-v20 .bio2-stage .mod[data-sub=\"2.4\"] .causal{height:calc(132px*var(--s));min-height:0;flex:none;display:flex;align-items:center;justify-content:center}\n.fh-v20 .bio2 .bio-stats{padding-top:2px}\n.fh-v20 .bio2 .bio-mech{margin-top:0}\n.fh-v20 .bio2-spec{padding-top:4px}\n.fh-v20 .bio2-spec .focus-spec{width:100%;box-sizing:border-box}\n@media (max-width:1240px){.fh-v20 .bio2{gap:7px}\n.fh-v20 .bio2-ribbon{min-height:58px}\n.fh-v20 .bio2-rib{padding:7px 10px 6px}\n.fh-v20 .bio2-rlabel{font-size:10px}\n.fh-v20 .bio2-rval b{font-size:22px}\n.fh-v20 .bio2-rib.lead .bio2-rval b{font-size:34px}\n.fh-v20 .bio2-model{height:clamp(278px,44vh,326px)}\n.fh-v20 .bio2-model-top{padding:10px 12px 7px}\n.fh-v20 .bio2-model-top h3{font-size:16px}\n.fh-v20 .bio2-stage{padding:7px 10px 6px;--s:1.10}\n}\n.fh-v20 .dt-layer.on .dt-holo .cap-svg{\r\n  position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;overflow:visible;\r\n  filter:drop-shadow(0 0 22px rgba(68,168,235,.14));\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-leaders{\r\n  display:block!important;position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;overflow:visible;\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-leaders .ll{\r\n  fill:none;stroke:rgba(141,222,255,.72);stroke-width:1.15;stroke-dasharray:2.5 5;vector-effect:non-scaling-stroke;\r\n  animation:holoLeadFlow 3.6s linear infinite;filter:drop-shadow(0 0 3px rgba(89,195,255,.32));\r\n}\n.fh-v20 .dt-layer.on .dt-holo .holo-leaders .ll-dot{fill:#e9f9ff;filter:drop-shadow(0 0 5px rgba(91,205,255,.9))}\n.fh-v20 .dt-layer.on .dt-holo .holo-leaders .ll-origin{fill:rgba(135,220,255,.9)}\n@keyframes holoLeadFlow{to{stroke-dashoffset:-30}}\n.fh-v20 .dt-layer.on .dt-holo .holo-call::before,.fh-v20 .dt-layer.on .dt-holo .holo-call::after{display:none!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.rl{top:30%!important;right:2%!important;width:40%!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.lm{top:35%!important;left:2.5%!important;width:29%!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-call.tr{top:14.5%!important;right:2%!important;width:44%!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-title{left:18px!important;top:14px!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-title b{font-size:16px!important;letter-spacing:.18em!important;text-shadow:0 0 22px rgba(83,187,255,.26)}\n.fh-v20 .dt-layer.on .dt-holo .holo-title span{font-size:8px!important;letter-spacing:.22em!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-bottom{bottom:19px!important}\n.fh-v20 .dt-layer.on .dt-holo .holo-foot{bottom:4px!important}\n.fh-v20 .dt-layer.on .dt-holo .bio-scan-status{right:16px!important;top:15px!important}\n.fh-v20 .ov-grid{\r\n  display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);\r\n  gap:11px;min-height:0;height:100%;min-width:0;\r\n}\n.fh-v20 .ov-card{\r\n  position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;padding:12px 14px 9px;\r\n  border:1px solid rgba(93,164,211,.28);\r\n  background:linear-gradient(153deg,rgba(7,25,43,.88),rgba(2,10,20,.92));\r\n  cursor:pointer;outline:none;transition:border-color .22s ease,box-shadow .22s ease,transform .22s ease;\r\n}\n.fh-v20 .ov-card::before{\r\n  content:\"\";position:absolute;left:0;top:0;width:24px;height:24px;pointer-events:none;\r\n  border-left:1px solid color-mix(in srgb,var(--mc) 64%,#ffffff 18%);border-top:1px solid color-mix(in srgb,var(--mc) 56%,#ffffff 14%);\r\n}\n.fh-v20 .ov-card::after{\r\n  content:\"\";position:absolute;right:0;bottom:0;width:16px;height:16px;pointer-events:none;opacity:.48;\r\n  border-right:1px solid color-mix(in srgb,var(--mc) 55%,transparent);border-bottom:1px solid color-mix(in srgb,var(--mc) 42%,transparent);\r\n}\n.fh-v20 .ov-card:hover{border-color:color-mix(in srgb,var(--mc) 65%,#ffffff 10%);transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.3),inset 0 0 34px color-mix(in srgb,var(--mc) 10%,transparent)}\n.fh-v20 .ov-card:focus-visible{outline:1px solid var(--mc);outline-offset:2px}\n.fh-v20 .ov-card-head{display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}\n.fh-v20 .ov-id{font-size:9.5px;line-height:1;letter-spacing:.12em;color:color-mix(in srgb,var(--mc) 68%,#ffffff 32%);white-space:nowrap}\n.fh-v20 .ov-open{font-size:7px;line-height:1;letter-spacing:.12em;color:#52758f;white-space:nowrap}\n.fh-v20 .ov-name{\r\n  margin:5px 0 0;font-size:15px;line-height:1.24;font-weight:600;letter-spacing:.045em;color:#ecf8ff;min-height:2.48em;\r\n  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;\r\n}\n.fh-v20 .ov-main{display:flex;align-items:baseline;gap:5px;min-width:0;margin-top:2px;white-space:nowrap}\n.fh-v20 .ov-val{\r\n  font:500 clamp(34px,3.55vw,52px)/1 Bahnschrift,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.01em;\r\n  color:color-mix(in srgb,var(--mc) 78%,#ffffff 22%);text-shadow:0 0 24px color-mix(in srgb,var(--mc) 36%,transparent);\r\n}\n.fh-v20 .ov-unit{font:500 13px/1 Bahnschrift,sans-serif;color:#d4e9f7}\n.fh-v20 .ov-primary-label{margin-left:4px;font-size:7.5px;letter-spacing:.10em;color:#789ab5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ov-spark{position:relative;flex:1;min-height:20px;margin:3px 0 1px;pointer-events:none}\n.fh-v20 .ov-spark .trace{height:100%;min-height:0;width:100%}\n.fh-v20 .ov-spark .trace .grid{display:none}\n.fh-v20 .ov-spark .trace .tl{stroke-width:1.3px;stroke:var(--mc);animation:none!important;stroke-dasharray:none!important;stroke-dashoffset:0!important;filter:none!important}\n.fh-v20 .ov-spark .trace .ta{fill:color-mix(in srgb,var(--mc) 11%,transparent)}\n.fh-v20 .ov-spark .trace .trace-dot,.fh-v20 .ov-spark .trace .trace-now{display:none!important}\n.fh-v20 .ov-spark .trace-empty{font-size:8px;color:#5c7d96}\n.fh-v20 .ov-minors{display:flex;flex-wrap:wrap;gap:4px 11px;min-height:18px;padding-top:5px;border-top:1px solid rgba(105,164,207,.15);min-width:0}\n.fh-v20 .ov-minor{display:flex;align-items:baseline;gap:4px;min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ov-minor span{font-size:8px;color:#7599b6;letter-spacing:.03em}\n.fh-v20 .ov-minor b{font:500 10.5px/1.2 Bahnschrift,sans-serif;color:#d7efff}\n.fh-v20 .ov-summary{cursor:default;background:\r\n  linear-gradient(135deg,color-mix(in srgb,var(--mc) 10%,rgba(7,23,40,.92)),rgba(2,9,18,.94));\r\n  border-color:color-mix(in srgb,var(--mc) 35%,rgba(90,153,198,.22));}\n.fh-v20 .ov-summary:hover{transform:none;box-shadow:none;border-color:color-mix(in srgb,var(--mc) 38%,rgba(90,153,198,.22))}\n.fh-v20 .ov-summary .ov-name{min-height:0;font-size:16px}\n.fh-v20 .ov-sum-list{display:flex;flex-direction:column;gap:4px;margin-top:9px}\n.fh-v20 .ov-sum-list div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;min-width:0;padding-bottom:3px;border-bottom:1px solid rgba(104,165,208,.13)}\n.fh-v20 .ov-sum-list span{font-size:9px;color:#84a5bf;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ov-sum-list b{font:500 13px/1.2 Bahnschrift,sans-serif;color:color-mix(in srgb,var(--mc) 64%,#ffffff 36%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ov-sum-note{margin:8px 0 0;font-size:9px;line-height:1.55;color:#7191aa;letter-spacing:.02em}\n.fh-v20 .ov-sum-hint{margin-top:auto;padding-top:6px;font-size:7px;line-height:1.3;letter-spacing:.11em;color:#50738e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0;height:100%;padding-bottom:7px;--mc:var(--sys)}\n.fh-v20 .bf-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex:none;padding-bottom:6px;border-bottom:1px solid color-mix(in srgb,var(--sys) 22%,rgba(89,148,191,.12))}\n.fh-v20 .bf-head h3{margin:3px 0 0;font-size:17px;line-height:1.18;font-weight:600;letter-spacing:.09em;color:#eef9ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf-kicker{display:block;font-size:8px;line-height:1.25;letter-spacing:.17em;color:#6b98b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf-tag{flex:none;max-width:48%;padding-top:2px;font-size:8px;line-height:1.4;letter-spacing:.12em;color:color-mix(in srgb,var(--sys) 56%,#7b9db8 44%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}\n.fh-v20 .bf-body{position:relative;flex:1 1 0!important;height:auto!important;min-width:0;min-height:0}\n.fh-v20 .bf-s1>*,.fh-v20 .bf-s2>*,.fh-v20 .bf-s3>*,.fh-v20 .bf-s4>*,.fh-v20 .bf-s5>*{\r\n  justify-self:stretch!important;align-self:stretch!important;width:100%!important;max-width:100%!important;\r\n}\n.fh-v20 .bf label,.fh-v20 .bf .bf-label{letter-spacing:.06em}\n.fh-v20 .bf-badge{flex:none;display:inline-flex;align-items:center;padding:2px 5px;border:1px solid rgba(116,193,237,.34);font-size:8px;line-height:1;letter-spacing:.08em;color:#92dcff;white-space:nowrap}\n.fh-v20 .bf-badge[data-tone=\"high\"],.fh-v20 .bf-badge[data-tone=\"low\"]{border-color:rgba(255,177,96,.56);color:#ffbd7c;background:rgba(255,157,78,.06)}\n.fh-v20 .bf-badge[data-tone=\"mid\"]{color:#a3e4ff}\n.fh-v20 .bf .bio-stats{padding-top:2px}\n.fh-v20 .bf .bio-mech{margin-top:0}\n.fh-v20 .bf-specwrap{padding-top:4px}\n.fh-v20 .bf-specwrap .focus-spec{width:100%;box-sizing:border-box}\n.fh-v20 .bf .bf-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:\"label val\" \"bar bar\";gap:2px 8px;align-items:baseline;min-width:0}\n.fh-v20 .bf-rows{display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:0;min-height:0;padding:9px 11px;border:1px solid rgba(91,154,198,.22);background:linear-gradient(150deg,rgba(6,22,38,.76),rgba(2,9,18,.86))}\n.fh-v20 .bf-row-label{grid-area:label;min-width:0;font-size:9.5px;line-height:1.35;letter-spacing:.04em;color:#93b5d0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf-row-val{grid-area:val;display:flex;align-items:baseline;justify-content:flex-end;gap:3px;min-width:0;white-space:nowrap}\n.fh-v20 .bf-row-val b{font:500 14px/1.2 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#dcf4ff}\n.fh-v20 .bf-row-val i{font-style:normal;font-size:9px;color:#8ab0cb}\n.fh-v20 .bf-row-bar{grid-area:bar;display:block;height:3px;background:rgba(98,157,197,.15);overflow:hidden}\n.fh-v20 .bf-row-bar i{display:block;height:100%;width:0;background:var(--sys);box-shadow:0 0 7px color-mix(in srgb,var(--sys) 45%,transparent);transition:width .5s cubic-bezier(.2,.7,.2,1)}\n.fh-v20 .bf-row.no-range .bf-row-bar{opacity:.22}\n.fh-v20 .bf .trace .tl{stroke:var(--sys);stroke-width:1.8px;filter:drop-shadow(0 0 5px color-mix(in srgb,var(--sys) 46%,transparent))}\n.fh-v20 .bf .trace .tl2{stroke:#b9e7ff;stroke-opacity:.56}\n.fh-v20 .bf .trace .ta{fill:color-mix(in srgb,var(--sys) 12%,transparent)}\n.fh-v20 .bf .trace .grid line{stroke:rgba(114,180,224,.14)}\n.fh-v20 .bf .trace-now{opacity:.62}\n.fh-v20 .bf .trace-empty{font-size:9px;color:#6e93ad}\n.fh-v20 .bf-axis{font-size:8px;color:#5d809c;letter-spacing:.07em}\n.fh-v20 .bf .trace .tl{animation:none!important;stroke-dasharray:none!important;stroke-dashoffset:0!important}\n.fh-v20 .bf-s1{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;gap:10px;height:100%;min-height:0}\n.fh-v20 .bf-s1 .bf-vital:nth-child(1){grid-area:1/1}\n.fh-v20 .bf-s1 .bf-vital:nth-child(2){grid-area:1/2}\n.fh-v20 .bf-s1 .bf-wave{grid-column:1/3;min-height:0}\n.fh-v20 .bf-vital{position:relative;min-width:0;padding:12px 14px 10px;border:1px solid rgba(93,160,204,.26);background:linear-gradient(150deg,rgba(7,23,39,.86),rgba(2,10,19,.9));overflow:hidden}\n.fh-v20 .bf-vital::before{content:\"\";position:absolute;left:0;top:0;width:22px;height:22px;border-left:1px solid color-mix(in srgb,var(--sys) 66%,#fff 16%);border-top:1px solid color-mix(in srgb,var(--sys) 56%,#fff 12%);pointer-events:none}\n.fh-v20 .bf-vital-head{display:flex;justify-content:space-between;align-items:center;gap:8px}\n.fh-v20 .bf-label{font-size:13px;line-height:1.2;font-weight:600;color:#eff9ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf-vital-num{display:flex;align-items:baseline;gap:5px;margin-top:8px;white-space:nowrap}\n.fh-v20 .bf-vital-num b{font:500 clamp(41px,4.5vw,66px)/.95 Bahnschrift,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--sys) 78%,#ffffff 22%);text-shadow:0 0 28px color-mix(in srgb,var(--sys) 36%,transparent)}\n.fh-v20 .bf-vital-num i{font:500 18px/1 Bahnschrift,sans-serif;font-style:normal;color:#d5ecfa}\n.fh-v20 .bf-vital-bar{height:10px;margin-top:7px;border:1px solid rgba(118,184,224,.24);background:rgba(2,11,22,.82);overflow:hidden}\n.fh-v20 .bf-vital-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,color-mix(in srgb,var(--sys) 52%,#0d3148),var(--sys));box-shadow:0 0 14px color-mix(in srgb,var(--sys) 36%,transparent);transition:width .55s cubic-bezier(.2,.7,.2,1)}\n.fh-v20 .bf-vital.no-range .bf-vital-bar{opacity:.22}\n.fh-v20 .bf-vital-sub{margin-top:4px;font-size:7.5px;letter-spacing:.1em;color:#6688a4}\n.fh-v20 .bf-wave{display:flex;flex-direction:column;min-width:0;min-height:0;padding:9px 12px 6px;border:1px solid rgba(91,155,200,.22);background:linear-gradient(150deg,rgba(6,22,38,.76),rgba(2,9,18,.86))}\n.fh-v20 .bf-wave-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;min-width:0}\n.fh-v20 .bf-wave-val{display:flex;align-items:baseline;gap:4px;white-space:nowrap}\n.fh-v20 .bf-wave-val b{font:500 23px/1 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#d9f3ff}\n.fh-v20 .bf-wave-val i{font-style:normal;font-size:11px;color:#91b6d0}\n.fh-v20 .bf-wave-chart{position:relative;flex:1;min-height:82px;margin-top:2px}\n.fh-v20 .bf-wave-chart .trace{height:100%;min-height:0}\n.fh-v20 .bf-wave-axis{display:flex;justify-content:space-between;padding-top:2px;font-size:7.5px;color:#5c7d98}\n.fh-v20 .bf-s2{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(190px,.7fr);gap:10px;height:100%;min-height:0}\n.fh-v20 .bf-scope{display:flex;flex-direction:column;min-width:0;min-height:0;padding:11px 13px 7px;border:1px solid rgba(91,155,200,.25);background:linear-gradient(150deg,rgba(6,22,38,.80),rgba(2,9,18,.88))}\n.fh-v20 .bf-scope-head{display:flex;gap:26px;min-width:0}\n.fh-v20 .bf-scope-head>div{min-width:0}\n.fh-v20 .bf-scope-head b{display:block;margin-top:3px;font:500 25px/1 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#cbeeff;white-space:nowrap}\n.fh-v20 .bf-scope-chart{position:relative;flex:1;min-height:95px;margin-top:4px}\n.fh-v20 .bf-scope-chart .trace{height:100%;min-height:0}\n.fh-v20 .bf-scope-axis{display:flex;justify-content:space-between;padding-top:2px;font-size:7.5px;color:#5c7d98}\n.fh-v20 .bf-s3{display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,.9fr);gap:10px;height:100%;min-height:0}\n.fh-v20 .bf-field{display:flex;flex-direction:column;min-width:0;min-height:0;padding:11px 13px 8px;border:1px solid rgba(91,155,200,.25);background:linear-gradient(150deg,rgba(6,22,38,.80),rgba(2,9,18,.88))}\n.fh-v20 .bf-field-top{display:flex;justify-content:space-between}\n.fh-v20 .bf-field-plot{position:relative;flex:1;min-height:130px;margin:6px 0 4px;border:1px solid rgba(85,153,201,.17);background:\r\n  radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--sys) 12%,transparent),transparent 58%),\r\n  linear-gradient(90deg,transparent 49.8%,rgba(115,190,235,.16) 50%,transparent 50.2%),\r\n  linear-gradient(0deg,transparent 49.8%,rgba(115,190,235,.16) 50%,transparent 50.2%);overflow:hidden}\n.fh-v20 .bf-field-plot::before,.fh-v20 .bf-field-plot::after{content:\"\";position:absolute;pointer-events:none;border:1px solid rgba(122,194,238,.15);border-radius:50%}\n.fh-v20 .bf-field-plot::before{inset:16% 22%}\n.fh-v20 .bf-field-plot::after{inset:32% 38%}\n.fh-v20 .bf-field-h,.fh-v20 .bf-field-v{position:absolute;background:rgba(126,193,234,.16);pointer-events:none}\n.fh-v20 .bf-field-h{left:0;right:0;top:50%;height:1px}\n..fh-v20 .bf-field-v{top:0;bottom:0;left:50%;width:1px}\n.fh-v20 .bf-field-glow{position:absolute;left:50%;top:50%;width:36%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle,color-mix(in srgb,var(--sys) 18%,transparent),transparent 68%);pointer-events:none}\n.fh-v20 .bf-field-dot{position:absolute;left:var(--x,50%);top:calc(100% - var(--y,50%));width:12px;height:12px;border-radius:50%;transform:translate(-50%,-50%);background:#f4fcff;border:2px solid var(--sys);box-shadow:0 0 20px color-mix(in srgb,var(--sys) 70%,transparent),0 0 42px color-mix(in srgb,var(--sys) 40%,transparent);transition:left .45s ease-out,top .45s ease-out}\n.fh-v20 .bf-field-axis{display:flex;justify-content:space-between;gap:8px;font-size:8px;color:#6487a4}\n.fh-v20 .bf-s4{display:grid;grid-template-columns:minmax(0,.95fr) minmax(220px,1.05fr);gap:10px;height:100%;min-height:0}\n.fh-v20 .bf-spot{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-width:0;min-height:0;padding:10px;border:1px solid rgba(91,155,200,.25);background:radial-gradient(ellipse at 50% 45%,color-mix(in srgb,var(--sys) 11%,transparent),rgba(2,9,18,.86) 68%)}\n.fh-v20 .bf-spot-ring{--p:0;position:relative;display:grid;place-items:center;width:clamp(160px,20vw,270px);aspect-ratio:1;border-radius:50%;background:conic-gradient(from -90deg,var(--sys) calc(var(--p)*1turn),rgba(97,166,210,.16) 0);box-shadow:0 0 30px color-mix(in srgb,var(--sys) 18%,transparent);transition:background .4s linear}\n.fh-v20 .bf-spot-ring::before{content:\"\";position:absolute;inset:10%;border-radius:50%;background:radial-gradient(circle at 50% 42%,rgba(20,56,82,.88),rgba(2,9,17,.98) 70%);box-shadow:inset 0 0 34px rgba(0,2,8,.85);border:1px solid rgba(124,198,240,.14)}\n.fh-v20 .bf-spot-ring::after{content:\"\";position:absolute;inset:4.5%;border-radius:50%;border:1px solid color-mix(in srgb,var(--sys) 28%,transparent);pointer-events:none}\n.fh-v20 .bf-spot-ring b{position:relative;z-index:1;font:500 clamp(37px,4vw,59px)/.95 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#f0fbff;text-shadow:0 0 22px color-mix(in srgb,var(--sys) 50%,transparent);white-space:nowrap}\n.fh-v20 .bf-spot-ring i{position:absolute;z-index:1;bottom:23%;font-style:normal;font-size:11px;color:#b5dff7}\n.fh-v20 .bf-spot-glow{position:absolute;inset:20%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--sys) 22%,transparent),transparent 70%);pointer-events:none}\n.fh-v20 .bf-spot-label{display:flex;align-items:center;gap:9px;justify-content:center;max-width:100%}\n.fh-v20 .bf-s4 .bf-rows{gap:16px;padding:18px 20px}\n.fh-v20 .bf-s4 .bf-row-val b{font-size:17px}\n.fh-v20 .bf-s4 .bf-row-bar{height:5px}\n.fh-v20 .bf-s5{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(210px,.96fr);gap:10px;height:100%;min-height:0}\n.fh-v20 .bf-lattice{display:flex;flex-direction:column;min-width:0;min-height:0;padding:11px 13px 10px;border:1px solid rgba(91,155,200,.25);background:linear-gradient(150deg,rgba(6,22,38,.80),rgba(2,9,18,.88))}\n.fh-v20 .bf-lattice-head{display:flex;justify-content:space-between;gap:10px;align-items:baseline}\n.fh-v20 .bf-lattice-pct{font-size:12px;font-variant-numeric:tabular-nums;color:var(--sys)}\n.fh-v20 .bf-cells{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:12px 0 8px;flex:1;min-height:0;max-height:220px}\n.fh-v20 .bf-cells i{display:block;min-height:14px;border:1px solid rgba(111,177,220,.17);background:rgba(3,14,26,.72);box-shadow:inset 0 0 8px rgba(0,2,8,.4)}\n.fh-v20 .bf-cells i.on{border-color:color-mix(in srgb,var(--sys) 60%,#ffffff 10%);background:\r\n  linear-gradient(135deg,color-mix(in srgb,var(--sys) 42%,transparent),color-mix(in srgb,var(--sys) 14%,transparent));box-shadow:0 0 10px color-mix(in srgb,var(--sys) 20%,transparent),inset 0 0 10px color-mix(in srgb,var(--sys) 22%,transparent)}\n.fh-v20 .bf-lattice-bottom{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 7px;padding-top:7px;border-top:1px solid rgba(105,165,208,.15)}\n.fh-v20 .bf-lattice-bottom b{font:500 18px/1.1 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#dff5ff}\n.fh-v20 .bf-lattice-bottom span{font-size:8px;color:#7c9ab4;letter-spacing:.04em}\n.fh-v20 .bf-s6{height:100%;min-height:0;display:flex;flex-direction:column;padding:10px 12px;border:1px solid rgba(91,155,200,.25);background:linear-gradient(150deg,rgba(6,22,38,.80),rgba(2,9,18,.88))}\n.fh-v20 .bf-s6-head{flex:none;margin-bottom:7px}\n.fh-v20 .bf-s6 .bf-rows{border:0;padding:0;background:transparent;flex:1;justify-content:space-around;gap:4px}\n.fh-v20 .bf-s6 .bf-row-label{font-size:10.5px;color:#a9c6da}\n.fh-v20 .bf-s6 .bf-row-val b{font-size:17px}\n.fh-v20 .bf-s6 .bf-row-bar{height:6px}\n.fh-v20 .bf-s7{height:100%;min-height:0;display:flex;flex-direction:column;gap:8px}\n.fh-v20 .bf-stage{flex:none;display:flex;align-items:baseline;gap:10px;padding:10px 13px;border:1px solid color-mix(in srgb,var(--sys) 30%,rgba(90,146,190,.18));background:linear-gradient(90deg,color-mix(in srgb,var(--sys) 10%,transparent),rgba(2,9,18,.84) 58%)}\n.fh-v20 .bf-stage b{font-size:18px;line-height:1.2;letter-spacing:.07em;color:#eff9ff}\n.fh-v20 .bf-stage i{font-style:normal;font-size:9px;color:#6f8fa9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .bf-stage .bf-kicker{flex:none;align-self:center}\n.fh-v20 .bf-s7 .bf-rows{flex:1;min-height:0}\n.fh-v20 .bf-s7 .bf-row-bar{height:5px}\n@media (max-width:1240px){.fh-v20 .ov-grid{gap:8px}\n.fh-v20 .ov-card{padding:9px 10px 7px}\n.fh-v20 .ov-name{font-size:13px;min-height:2.3em}\n.fh-v20 .ov-val{font-size:clamp(28px,4.1vw,40px)}\n.fh-v20 .ov-unit{font-size:11px}\n.fh-v20 .ov-primary-label{font-size:6.5px}\n.fh-v20 .ov-minor span{font-size:7px}\n.fh-v20 .ov-minor b{font-size:9px}\n.fh-v20 .ov-sum-note{font-size:8px}\n.fh-v20 .bf-head h3{font-size:15px}\n.fh-v20 .bf-body{height:clamp(255px,41vh,310px)}\n.fh-v20 .bf-vital{padding:9px 10px 8px}\n.fh-v20 .bf-vital-num b{font-size:clamp(33px,4.9vw,47px)}\n.fh-v20 .bf-label{font-size:12px}\n.fh-v20 .bf-wave{padding:7px 9px 5px}\n.fh-v20 .bf-rows{padding:7px 9px;gap:4px}\n.fh-v20 .bf-row-label{font-size:8.5px}\n.fh-v20 .bf-row-val b{font-size:12px}\n.fh-v20 .bf-scope{padding:9px 10px 6px}\n.fh-v20 .bf-scope-head{gap:16px}\n.fh-v20 .bf-scope-head b{font-size:21px}\n.fh-v20 .bf-field{padding:9px 10px 6px}\n.fh-v20 .bf-spot-ring{width:clamp(125px,18vw,175px)}\n.fh-v20 .bf-lattice{padding:9px 10px 8px}\n.fh-v20 .bf-cells{gap:4px;margin:8px 0 5px}\n.fh-v20 .bf-s6{padding:8px 10px}\n.fh-v20 .bf-stage{padding:8px 10px}\n.fh-v20 .bf-stage b{font-size:15px}\n}\n.fh-v20 .ov-viz{position:relative;flex:1;min-height:22px;min-width:0;margin:3px 0 1px;overflow:hidden}\n.fh-v20 .ov-viz-wave{display:flex}\n.fh-v20 .ov-viz-wave .ov-spark{flex:1;height:100%;min-height:0;margin:0}\n.fh-v20 .ov-viz-gauge{display:flex;align-items:center;justify-content:center;gap:12px}\n.fh-v20 .ov-vg-ring{--p:0;position:relative;flex:none;width:clamp(48px,5vw,76px);aspect-ratio:1;border-radius:50%;background:conic-gradient(from -90deg,var(--mc) calc(var(--p)*1turn),rgba(97,166,210,.16) 0);box-shadow:0 0 18px color-mix(in srgb,var(--mc) 18%,transparent)}\n.fh-v20 .ov-vg-ring::before{content:\"\";position:absolute;inset:16%;border-radius:50%;background:radial-gradient(circle at 50% 42%,rgba(18,50,75,.92),rgba(2,9,17,.98) 72%)}\n.fh-v20 .ov-vg-ring i{position:absolute;inset:-4px;border:1px dashed rgba(125,197,237,.20);border-radius:50%;pointer-events:none}\n.fh-v20 .ov-vg-val{font:500 clamp(15px,1.5vw,23px)/1 Bahnschrift,sans-serif;font-variant-numeric:tabular-nums;color:#dff5ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.fh-v20 .ov-viz-bars{display:flex;align-items:stretch;gap:5px;height:100%;padding:4px 2px 0;border-bottom:1px solid rgba(105,166,208,.17)}\n.fh-v20 .ov-viz-bars>span{position:relative;flex:1;display:flex;align-items:flex-end;min-width:0;border-left:1px solid rgba(105,166,208,.08);background:linear-gradient(180deg,transparent 73%,rgba(105,166,208,.08) 73%,rgba(105,166,208,.08) 76%,transparent 76%,transparent 98%,rgba(105,166,208,.08) 98%)}\n.fh-v20 .ov-viz-bars>span i{display:block;width:100%;height:2%;min-height:2px;background:linear-gradient(180deg,color-mix(in srgb,var(--mc) 58%,#ffffff 14%),color-mix(in srgb,var(--mc) 58%,#05111f));box-shadow:0 0 10px color-mix(in srgb,var(--mc) 26%,transparent);transition:height .55s cubic-bezier(.2,.7,.2,1)}\n.fh-v20 .ov-viz-field{\r\n  border:1px solid rgba(91,155,200,.22);\r\n  background:\r\n    linear-gradient(90deg,transparent 49.4%,rgba(121,192,236,.18) 49.4%,rgba(121,192,236,.18) 50.4%,transparent 50.4%),\r\n    linear-gradient(0deg,transparent 49.4%,rgba(121,192,236,.18) 49.4%,rgba(121,192,236,.18) 50.4%,transparent 50.4%),\r\n    radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--mc) 11%,transparent),transparent 64%);\r\n}\n.fh-v20 .ov-viz-field .h,.fh-v20 .ov-viz-field .v{display:none}\n.fh-v20 .ov-viz-field .dot{position:absolute;left:var(--x,50%);bottom:var(--y,50%);width:11px;height:11px;border-radius:50%;transform:translate(-50%,50%);background:#effbff;border:1.5px solid var(--mc);box-shadow:0 0 16px color-mix(in srgb,var(--mc) 65%,transparent);transition:left .45s ease-out,bottom .45s ease-out}\n.fh-v20 .ov-viz-lattice{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;height:100%;padding:3px 0}\n.fh-v20 .ov-viz-lattice i{display:block;border:1px solid rgba(108,174,218,.17);background:rgba(3,14,26,.72);box-shadow:inset 0 0 8px rgba(0,2,8,.4)}\n.fh-v20 .ov-viz-lattice i.on{border-color:color-mix(in srgb,var(--mc) 58%,#fff 10%);background:linear-gradient(135deg,color-mix(in srgb,var(--mc) 44%,transparent),color-mix(in srgb,var(--mc) 16%,transparent));box-shadow:0 0 9px color-mix(in srgb,var(--mc) 20%,transparent),inset 0 0 8px color-mix(in srgb,var(--mc) 18%,transparent)}\n.fh-v20 .ov-viz-steps{display:flex;align-items:flex-end;gap:3px;height:100%;padding:3px 0 1px}\n.fh-v20 .ov-viz-steps i{flex:1;display:block;height:calc(18% + var(--i) * 7%);background:rgba(108,174,218,.14);border-top:1px solid rgba(116,186,228,.12);transition:background .3s}\n.fh-v20 .ov-viz-steps i.on{background:linear-gradient(180deg,var(--mc),color-mix(in srgb,var(--mc) 24%,#06111f));box-shadow:0 0 10px color-mix(in srgb,var(--mc) 18%,transparent)}\n.fh-v20 .ov-viz-radar{display:grid;place-items:center}\n.fh-v20 .ov-viz-radar svg{display:block;height:100%;width:auto;max-width:100%;max-height:170px;aspect-ratio:1;overflow:visible}\n.fh-v20 .ov-viz-radar .rings circle{fill:none;stroke:rgba(107,175,220,.17);stroke-width:.6}\n.fh-v20 .ov-viz-radar .axes line{stroke:rgba(114,183,225,.14);stroke-width:.6}\n.fh-v20 .ov-viz-radar .shape{fill:color-mix(in srgb,var(--mc) 22%,transparent);stroke:var(--mc);stroke-width:1.4;stroke-linejoin:round;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--mc) 40%,transparent));transition:points .45s}\n@media (max-width:1240px){.fh-v20 .ov-vg-ring{width:clamp(40px,5.4vw,55px)}\n.fh-v20 .ov-vg-val{font-size:14px}\n.fh-v20 .ov-viz-gauge{gap:8px}\n.fh-v20 .ov-viz-bars{gap:3px}\n.fh-v20 .ov-viz-lattice{gap:3px}\n.fh-v20 .ov-viz-radar svg{max-height:105px}\n.fh-v20 .ov-viz-steps{gap:2px}\n}\n.fh-v20 .quota-layer{position:fixed;inset:0;z-index:140;display:none;background:#02060e}\n.fh-v20 .quota-layer.on{display:block}\n.fh-v20 .quota-layer iframe{display:block;width:100%;height:100%;border:0;background:#02060e}\n.fh-v20.quota-open{overflow:hidden}\n.fh-v20 .life-dock .life-all.chat-entry{display:inline-flex;align-items:center;text-decoration:none;border-color:rgba(135,213,255,.52);color:#d5f3ff;background:rgba(20,65,98,.72)}\n.fh-v20 .life-dock .life-all.chat-entry:hover{background:rgba(33,105,148,.88);border-color:rgba(169,232,255,.82);color:#fff}\n\n\n/* ── Fisharium v0.2 wrapper overrides (inside .fh-v20 only) ───────────── */\n.fh-v20 { position: relative; width: 100%; height: 100%; min-height: 0; overflow: hidden; --s: 1; }\n.fh-v20 .stage { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }\n.fh-v20 .dt-layer { position: absolute !important; inset: 0 !important; }\n.fh-v20 .pet-wrap { height: 100%; width: auto; aspect-ratio: 16 / 9; transform: translate(-50%, -50%); }\n.fh-v20 .pet-wrap .pet-vid, .fh-v20 .pet-wrap .pet-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }\n.fh-v20 .pet-wrap .pet-vid { opacity: 0; transition: opacity .32s ease; }\n.fh-v20 .pet-wrap .pet-vid.is-on { opacity: 1; }\n.fh-v20 .dt-layer .dt-holo .fh-dt-pet { position: absolute; left: 50%; top: 56%; height: 55%; aspect-ratio: 16 / 9; transform: translate(-50%, -50%); z-index: 1; pointer-events: none; }\n.fh-v20 .dt-layer .dt-holo .fh-dt-pet .pet-vid { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; opacity: 0; transition: opacity .32s ease; }\n.fh-v20 .dt-layer .dt-holo .fh-dt-pet .pet-vid.is-on { opacity: 1; }\n.fh-v20 .fh-no-pointer { pointer-events: none; }\n.fh-v20 .fh-ov-empty { display: block; padding-top: 12px; font-size: 9px; letter-spacing: .04em; color: #5c7d96; }\n.fh-v20 .fh-demo-flag { display: inline-block; margin-left: 5px; padding: 1px 4px; border: 1px solid rgba(255, 189, 107, .4); border-radius: 2px; font: 600 7px/1.4 Bahnschrift, Consolas, monospace; letter-spacing: .06em; color: #ffd08a; vertical-align: 1px; }\n.fh-v20 .fh-call-note-empty { color: #6d8ca4 !important; }\n.fh-v20 .fh-ov-sum-empty { color: #6d8ca4 !important; }\n.fh-v20 .wheel-dock .dock-item.fh-dock-btn { cursor: pointer; }\n.fh-v20[data-bg=\"theme\"] .stage.life-stage { background: var(--dsw-alias-bg-base, #050b15) !important; }\n.fh-v20.fh-light-bg[data-bg=\"theme\"] .stage.life-stage { background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 22%, #06101c 78%) !important; }\n.fh-v20[data-bg=\"theme\"] .stage.life-stage::before { opacity: .22 !important; }\n.fh-v20[data-bg=\"local\"] .stage.life-stage { background: linear-gradient(180deg, rgba(2,7,14,var(--fh-veil-alpha,.3)), rgba(2,7,14,calc(var(--fh-veil-alpha,.3) + .35))), var(--fh-bg-image) center/cover no-repeat !important; }\n.fh-v20::after { content: \"\"; position: absolute; inset: 0; z-index: 4; pointer-events: none; background: rgba(0, 0, 0, var(--fh-veil-alpha, .2)); }\n.fh-v20 .fh-pet-badge { display: none; }\n.fh-v20 .ov-card .fh-hidden { display: none; }\n.fh-v20:not(.fh-motion-on) *, .fh-v20:not(.fh-motion-on) *::before, .fh-v20:not(.fh-motion-on) *::after {\n  animation-play-state: paused !important;\n}\n@media (prefers-reduced-motion: reduce) {\n  .fh-v20 *, .fh-v20 *::before, .fh-v20 *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }\n}\n"

    const FISHARIUM_SCHEMA = 'fisharium.state.v1'
const FISHARIUM_SCHEMA_V11 = 'fisharium.state.v1.1'
const FISHARIUM_SCHEMA_V12 = 'fisharium.state.v1.2'
const FISHARIUM_SCHEMAS = [FISHARIUM_SCHEMA, FISHARIUM_SCHEMA_V11, FISHARIUM_SCHEMA_V12]
const FISHARIUM_SCHEMA_V2 = 'fisharium.state.v2'
const FISHARIUM_ADAPTER_CAPABILITIES = FISHARIUM_SCHEMAS.concat([FISHARIUM_SCHEMA_V2])
const FISHARIUM_STATUSES = ['live', 'partial', 'design_only', 'unavailable', 'locked']
const FISHARIUM_SOURCE_KINDS = ['adapter', 'live', 'replay', 'demo', 'fixture']
const FISHARIUM_TIME_SOURCES = ['adapter_reported', 'inferred_from_first_event', 'unavailable']
const FISHARIUM_TONES = ['info', 'ok', 'warn', 'danger']
const FISHARIUM_ENUMS = ['awake', 'asleep', 'idle', 'active', 'unknown']
const SIMPLE_KEY = /^[a-z][a-z0-9_.-]{0,31}$/i
const NO_CONTROLS = /[\u0000-\u001f\u007f]/

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

/**
 * Validate one FishariumState v1 / v1.1 / v1.2 document.
 *
 * Strict whitelist: extra fields are errors, so raw dialogue, memory text,
 * paths or credentials cannot ride along unnoticed. Unknown organ ids are the
 * one soft failure: they are ignored with a warning and the matching slot
 * stays locked. This is a shape/safety screen, not a privacy proof; adapters
 * are still responsible for never putting private text in the document.
 *
 * v1.2 adds four OPTIONAL, map-only presentation blocks: brand, overview,
 * readouts, history. Nothing here adds custom organs or free-form text.
 *
 * @param {unknown} raw parsed JSON value
 * @param {string[]} knownOrganIds the 15 canonical organ ids
 * @param {string[]} [knownSubsystemIds] the 37 subsystem ids (for history target_id)
 * @returns {{ ok: boolean, errors: string[], warnings: string[], state: object | null }}
 */
function validateFishariumState(raw, knownOrganIds, knownSubsystemIds) {
  const errors = []
  const warnings = []
  const push = (message) => { if (errors.length < 60) errors.push(message) }
  const warn = (message) => { if (warnings.length < 20) warnings.push(message) }
  const known = new Set(Array.isArray(knownOrganIds) ? knownOrganIds : [])
  const knownSubs = new Set(Array.isArray(knownSubsystemIds) ? knownSubsystemIds : [])

  const text = (value, max, path, optional = false) => {
    if (value === undefined && optional) return true
    if (typeof value !== 'string') { push(`${path} must be a string`); return false }
    if (value.length === 0) { push(`${path} must not be empty`); return false }
    if (value.length > max) { push(`${path} is longer than ${max} characters`); return false }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) { push(`${path} contains control characters`); return false }
    return true
  }
  // new v1.2 text slots do not even allow newlines/tabs
  const shortText = (value, max, path, optional = false) => {
    const ok = text(value, max, path, optional)
    if (ok && typeof value === 'string' && NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const knownKeys = (obj, allowed, path) => {
    for (const key of Object.keys(obj)) {
      if (!allowed.includes(key)) push(`${path}.${key} is not part of FishariumState v1.2`)
    }
  }
  const timestamp = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) push(`${path} must be an ISO-like timestamp`)
  }
  const duration = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e12) push(`${path} must be a non-negative finite number of seconds (<= 1e12)`)
  }
  const timeFields = (obj, path) => {
    timestamp(obj.lived_since, `${path}.lived_since`, true)
    timestamp(obj.birth_at, `${path}.birth_at`, true)
    duration(obj.lived_duration_sec, `${path}.lived_duration_sec`, true)
    if (obj.time_source !== undefined && !FISHARIUM_TIME_SOURCES.includes(obj.time_source)) {
      push(`${path}.time_source must be one of ${FISHARIUM_TIME_SOURCES.join(', ')}`)
    }
  }
  const finiteNum = (value, path, min, max) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) { push(`${path} must be a finite number`); return false }
    if (value < min || value > max) { push(`${path} must be within ${min}..${max}`); return false }
    return true
  }
  const simpleKey = (value, path) => {
    if (typeof value !== 'string' || !SIMPLE_KEY.test(value)) push(`${path} must be a simple identifier (a-z, 0-9, _ . -, max 32 chars)`)
  }
  const unitText = (value, path, optional = true) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || value.length > 16) push(`${path} must be a string of at most 16 characters`)
    else if (NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const listLimit = (value, name, path, max) => {
    if (!Array.isArray(value)) { push(`${path}.${name} must be an array`); return false }
    if (value.length > max) push(`${path}.${name} has more than ${max} entries`)
    return true
  }
  const overviewItem = (item, path) => {
    if (!isPlainObject(item)) { push(`${path} must be an object`); return }
    knownKeys(item, ['key', 'label', 'value', 'unit', 'pct'], path)
    simpleKey(item.key, `${path}.key`)
    shortText(item.label, 24, `${path}.label`)
    finiteNum(item.value, `${path}.value`, -1e12, 1e12)
    unitText(item.unit, `${path}.unit`)
    if (item.pct !== undefined) finiteNum(item.pct, `${path}.pct`, 0, 100)
  }

  if (!isPlainObject(raw)) return { ok: false, errors: ['state must be an object'], warnings, state: null }
  const isV12 = raw.schema === FISHARIUM_SCHEMA_V12 || raw.capability === FISHARIUM_SCHEMA_V12
  knownKeys(raw, isV12
    ? ['schema', 'capability', 'fish', 'generated_at', 'source', 'organs', 'capabilities', 'lifetime', 'brand', 'overview', 'readouts', 'history']
    : ['schema', 'capability', 'fish', 'generated_at', 'source', 'organs', 'capabilities', 'lifetime'], 'state')
  if (!FISHARIUM_SCHEMAS.includes(raw.schema)) push(`state.schema must be one of ${FISHARIUM_SCHEMAS.join(', ')}`)
  if (!FISHARIUM_SCHEMAS.includes(raw.capability)) push(`state.capability must be one of ${FISHARIUM_SCHEMAS.join(', ')}`)
  timestamp(raw.generated_at, 'state.generated_at')

  if (!isPlainObject(raw.fish)) push('state.fish must be an object')
  else {
    knownKeys(raw.fish, ['id', 'name', 'variant', 'lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.fish')
    text(raw.fish.id, 64, 'state.fish.id')
    text(raw.fish.name, 64, 'state.fish.name')
    text(raw.fish.variant, 32, 'state.fish.variant', true)
    timeFields(raw.fish, 'state.fish')
  }

  if (!isPlainObject(raw.source)) push('state.source must be an object')
  else {
    knownKeys(raw.source, ['id', 'label', 'kind'], 'state.source')
    text(raw.source.id, 80, 'state.source.id')
    text(raw.source.label, 80, 'state.source.label')
    if (!FISHARIUM_SOURCE_KINDS.includes(raw.source.kind)) push(`state.source.kind must be one of ${FISHARIUM_SOURCE_KINDS.join(', ')}`)
  }

  if (raw.lifetime !== undefined) {
    if (!isPlainObject(raw.lifetime)) push('state.lifetime must be an object')
    else {
      knownKeys(raw.lifetime, ['lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.lifetime')
      timeFields(raw.lifetime, 'state.lifetime')
    }
  }

  if (raw.capabilities !== undefined) {
    if (!isPlainObject(raw.capabilities)) push('state.capabilities must be an object')
    else {
      knownKeys(raw.capabilities, ['organs', 'systems'], 'state.capabilities')
      for (const key of ['organs', 'systems']) {
        const value = raw.capabilities[key]
        if (value === undefined) continue
        if (!Array.isArray(value) || value.length > 64) { push(`state.capabilities.${key} must be an array of at most 64 ids`); continue }
        value.forEach((entry, i) => text(entry, 64, `state.capabilities.${key}[${i}]`))
      }
    }
  }

  if (!Array.isArray(raw.organs)) push('state.organs must be an array')
  else {
    if (raw.organs.length > 64) push('state.organs must hold at most 64 entries')
    const seen = new Set()
    raw.organs.forEach((organ, index) => {
      const path = `state.organs[${index}]`
      if (!isPlainObject(organ)) { push(`${path} must be an object`); return }
      knownKeys(organ, ['id', 'name', 'status', 'source', 'updated_at', 'metrics'], path)
      if (typeof organ.id !== 'string' || organ.id.length === 0 || organ.id.length > 64) { push(`${path}.id must be a short string`); return }
      if (!known.has(organ.id)) { warn(`${organ.id} is not one of the 15 canonical organs and was ignored`); return }
      if (seen.has(organ.id)) push(`${path}.id duplicates ${organ.id}`)
      seen.add(organ.id)
      text(organ.name, 40, `${path}.name`, true)
      if (!FISHARIUM_STATUSES.includes(organ.status)) push(`${path}.status must be one of ${FISHARIUM_STATUSES.join(', ')}`)
      text(organ.source, 80, `${path}.source`, true)
      timestamp(organ.updated_at, `${path}.updated_at`, true)
      if (organ.metrics === undefined) return
      if (!Array.isArray(organ.metrics)) { push(`${path}.metrics must be an array`); return }
      if (organ.metrics.length > 24) push(`${path}.metrics has more than 24 readings`)
      organ.metrics.forEach((metric, mi) => {
        const mp = `${path}.metrics[${mi}]`
        if (!isPlainObject(metric)) { push(`${mp} must be an object`); return }
        knownKeys(metric, ['key', 'label', 'value', 'unit', 'source', 'updated_at'], mp)
        if (typeof metric.key !== 'string' || !SIMPLE_KEY.test(metric.key)) push(`${mp}.key must be a simple identifier`)
        text(metric.label, 40, `${mp}.label`)
        if (typeof metric.value !== 'number' || !Number.isFinite(metric.value) || Math.abs(metric.value) > 1e12) push(`${mp}.value must be a finite number within ±1e12`)
        if (metric.unit !== undefined) {
          if (typeof metric.unit !== 'string' || metric.unit.length > 16) push(`${mp}.unit must be a string of at most 16 characters`)
          else if (NO_CONTROLS.test(metric.unit)) push(`${mp}.unit contains control characters`)
        }
        text(metric.source, 80, `${mp}.source`, true)
        timestamp(metric.updated_at, `${mp}.updated_at`, true)
      })
    })
  }

  /* ── v1.2 optional presentation blocks ──────────────────────────── */
  if (isV12 && raw.brand !== undefined) {
    if (!isPlainObject(raw.brand)) push('state.brand must be an object')
    else {
      knownKeys(raw.brand, ['title', 'subtitle', 'observer_label'], 'state.brand')
      shortText(raw.brand.title, 24, 'state.brand.title', true)
      shortText(raw.brand.subtitle, 40, 'state.brand.subtitle', true)
      shortText(raw.brand.observer_label, 24, 'state.brand.observer_label', true)
    }
  }

  if (isV12 && raw.overview !== undefined) {
    if (!isPlainObject(raw.overview)) push('state.overview must be an object')
    else {
      knownKeys(raw.overview, ['strip', 'kpis'], 'state.overview')
      if (raw.overview.strip !== undefined && listLimit(raw.overview.strip, 'strip', 'state.overview', 6)) {
        raw.overview.strip.forEach((item, i) => overviewItem(item, `state.overview.strip[${i}]`))
      }
      if (raw.overview.kpis !== undefined && listLimit(raw.overview.kpis, 'kpis', 'state.overview', 4)) {
        raw.overview.kpis.forEach((item, i) => overviewItem(item, `state.overview.kpis[${i}]`))
      }
    }
  }

  if (isV12 && raw.readouts !== undefined) {
    if (!isPlainObject(raw.readouts)) push('state.readouts must be an object')
    else {
      knownKeys(raw.readouts, ['bars', 'rows'], 'state.readouts')
      if (raw.readouts.bars !== undefined && listLimit(raw.readouts.bars, 'bars', 'state.readouts', 6)) {
        raw.readouts.bars.forEach((bar, i) => {
          const bp = `state.readouts.bars[${i}]`
          if (!isPlainObject(bar)) { push(`${bp} must be an object`); return }
          knownKeys(bar, ['key', 'label', 'pct', 'tone'], bp)
          simpleKey(bar.key, `${bp}.key`)
          shortText(bar.label, 24, `${bp}.label`)
          finiteNum(bar.pct, `${bp}.pct`, 0, 100)
          if (bar.tone !== undefined && !FISHARIUM_TONES.includes(bar.tone)) push(`${bp}.tone must be one of ${FISHARIUM_TONES.join(', ')}`)
        })
      }
      if (raw.readouts.rows !== undefined && listLimit(raw.readouts.rows, 'rows', 'state.readouts', 12)) {
        raw.readouts.rows.forEach((row, i) => {
          const rp = `state.readouts.rows[${i}]`
          if (!isPlainObject(row)) { push(`${rp} must be an object`); return }
          knownKeys(row, ['key', 'label', 'value', 'unit', 'enum'], rp)
          simpleKey(row.key, `${rp}.key`)
          shortText(row.label, 24, `${rp}.label`)
          const hasEnum = row.enum !== undefined
          const hasValue = row.value !== undefined
          if (hasEnum && hasValue) push(`${rp} must use either value+unit or enum, not both`)
          if (hasEnum) {
            if (!FISHARIUM_ENUMS.includes(row.enum)) push(`${rp}.enum must be one of ${FISHARIUM_ENUMS.join(', ')}`)
            if (row.unit !== undefined) push(`${rp}.unit is only allowed with value`)
          } else if (hasValue) {
            finiteNum(row.value, `${rp}.value`, -1e12, 1e12)
            unitText(row.unit, `${rp}.unit`)
          } else {
            push(`${rp} must have either a finite value or a preset enum`)
          }
        })
      }
    }
  }

  if (isV12 && raw.history !== undefined) {
    if (!isPlainObject(raw.history)) push('state.history must be an object')
    else {
      knownKeys(raw.history, ['window_sec', 'series'], 'state.history')
      if (raw.history.window_sec !== undefined) {
        if (typeof raw.history.window_sec !== 'number' || !Number.isFinite(raw.history.window_sec) || !Number.isInteger(raw.history.window_sec) || raw.history.window_sec <= 0 || raw.history.window_sec > 604800) {
          push('state.history.window_sec must be a positive integer <= 604800')
        }
      }
      if (raw.history.series !== undefined && listLimit(raw.history.series, 'series', 'state.history', 32)) {
        raw.history.series.forEach((series, i) => {
          const sp = `state.history.series[${i}]`
          if (!isPlainObject(series)) { push(`${sp} must be an object`); return }
          knownKeys(series, ['target_id', 'metric_key', 'points'], sp)
          if (typeof series.target_id !== 'string' || !(known.has(series.target_id) || knownSubs.has(series.target_id))) {
            push(`${sp}.target_id must be one of the 15 canonical organ ids or 37 subsystem ids`)
          }
          if (typeof series.metric_key !== 'string' || !/^[a-z][a-z0-9_.-]{0,31}$/.test(series.metric_key)) {
            push(`${sp}.metric_key must match ^[a-z][a-z0-9_.-]{0,31}$`)
          }
          if (!Array.isArray(series.points)) { push(`${sp}.points must be an array`); return }
          if (series.points.length > 288) push(`${sp}.points has more than 288 points`)
          let lastT = -Infinity
          series.points.forEach((point, pi) => {
            const pp = `${sp}.points[${pi}]`
            if (!Array.isArray(point) || point.length !== 2) { push(`${pp} must be [unix_sec, finite number]`); return }
            const t = point[0]
            const v = point[1]
            if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > 1e12) push(`${pp}[0] must be a finite unix timestamp in seconds`)
            else {
              if (t < lastT) push(`${pp}[0] goes backwards (timestamps must be non-decreasing)`)
              lastT = t
            }
            if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e12) push(`${pp}[1] must be a finite number within ±1e12`)
          })
        })
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings, state: errors.length === 0 ? raw : null }
}

/**
 * Independent validator for fisharium.state.v2 (dynamic anatomy).
 * Legacy validateFishariumState above is intentionally untouched.
 *
 * Two references are intentionally soft: parts whose group_id does not exist
 * are dropped with a warning, and history series whose target_id is not a kept
 * part are dropped with a warning. All shape, whitelist, limit and numeric
 * failures reject the whole snapshot.
 */
function validateStateV2(raw) {
  const errors = []
  const warnings = []
  const push = (message) => { if (errors.length < 60) errors.push(message) }
  const warn = (message) => { if (warnings.length < 30) warnings.push(message) }
  if (!isPlainObject(raw)) return { ok: false, errors: ['state must be an object'], warnings, state: null }

  const text = (value, max, path, optional = false) => {
    if (value === undefined && optional) return true
    if (typeof value !== 'string') { push(`${path} must be a string`); return false }
    if (value.length === 0) { push(`${path} must not be empty`); return false }
    if (value.length > max) { push(`${path} is longer than ${max} characters`); return false }
    if (NO_CONTROLS.test(value)) { push(`${path} contains control characters`); return false }
    return true
  }
  const knownKeys = (obj, allowed, path) => {
    for (const key of Object.keys(obj)) {
      if (!allowed.includes(key)) push(`${path}.${key} is not part of FishariumState v2`)
    }
  }
  const timestamp = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) push(`${path} must be an ISO-like timestamp`)
  }
  const duration = (value, path, optional = false) => {
    if (value === undefined && optional) return
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e12) push(`${path} must be a non-negative finite number of seconds (<= 1e12)`)
  }
  const timeFields = (obj, path) => {
    timestamp(obj.lived_since, `${path}.lived_since`, true)
    timestamp(obj.birth_at, `${path}.birth_at`, true)
    duration(obj.lived_duration_sec, `${path}.lived_duration_sec`, true)
    if (obj.time_source !== undefined && !FISHARIUM_TIME_SOURCES.includes(obj.time_source)) {
      push(`${path}.time_source must be one of ${FISHARIUM_TIME_SOURCES.join(', ')}`)
    }
  }
  const finiteNum = (value, path, min, max) => {
    if (typeof value !== 'number' || !Number.isFinite(value)) { push(`${path} must be a finite number`); return false }
    if (value < min || value > max) { push(`${path} must be within ${min}..${max}`); return false }
    return true
  }
  const simpleKey = (value, path) => {
    if (typeof value !== 'string' || !SIMPLE_KEY.test(value)) push(`${path} must be a simple identifier (a-z, 0-9, _ . -, max 32 chars)`)
  }
  const unitText = (value, path) => {
    if (value === undefined) return
    if (typeof value !== 'string' || value.length > 16) push(`${path} must be a string of at most 16 characters`)
    else if (NO_CONTROLS.test(value)) push(`${path} contains control characters`)
  }
  const listLimit = (value, name, path, max) => {
    if (!Array.isArray(value)) { push(`${path}.${name} must be an array`); return false }
    if (value.length > max) push(`${path}.${name} has more than ${max} entries`)
    return true
  }
  const overviewItem = (item, path) => {
    if (!isPlainObject(item)) { push(`${path} must be an object`); return }
    knownKeys(item, ['key', 'label', 'value', 'unit', 'pct'], path)
    simpleKey(item.key, `${path}.key`)
    text(item.label, 24, `${path}.label`)
    finiteNum(item.value, `${path}.value`, -1e12, 1e12)
    unitText(item.unit, `${path}.unit`)
    if (item.pct !== undefined) finiteNum(item.pct, `${path}.pct`, 0, 100)
  }

  knownKeys(raw, ['schema', 'capability', 'fish', 'generated_at', 'source', 'lifetime', 'brand', 'overview', 'readouts', 'anatomy', 'history'], 'state')
  if (raw.schema !== FISHARIUM_SCHEMA_V2) push(`state.schema must be ${FISHARIUM_SCHEMA_V2}`)
  if (raw.capability !== FISHARIUM_SCHEMA_V2) push(`state.capability must be ${FISHARIUM_SCHEMA_V2}`)
  timestamp(raw.generated_at, 'state.generated_at')

  if (!isPlainObject(raw.fish)) push('state.fish must be an object')
  else {
    knownKeys(raw.fish, ['id', 'name', 'variant', 'lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.fish')
    text(raw.fish.id, 64, 'state.fish.id')
    text(raw.fish.name, 64, 'state.fish.name')
    text(raw.fish.variant, 32, 'state.fish.variant', true)
    timeFields(raw.fish, 'state.fish')
  }

  if (!isPlainObject(raw.source)) push('state.source must be an object')
  else {
    knownKeys(raw.source, ['id', 'label', 'kind'], 'state.source')
    text(raw.source.id, 80, 'state.source.id')
    text(raw.source.label, 80, 'state.source.label')
    if (!FISHARIUM_SOURCE_KINDS.includes(raw.source.kind)) push(`state.source.kind must be one of ${FISHARIUM_SOURCE_KINDS.join(', ')}`)
  }

  if (raw.lifetime !== undefined) {
    if (!isPlainObject(raw.lifetime)) push('state.lifetime must be an object')
    else {
      knownKeys(raw.lifetime, ['lived_since', 'birth_at', 'lived_duration_sec', 'time_source'], 'state.lifetime')
      timeFields(raw.lifetime, 'state.lifetime')
    }
  }

  if (raw.brand !== undefined) {
    if (!isPlainObject(raw.brand)) push('state.brand must be an object')
    else {
      knownKeys(raw.brand, ['title', 'subtitle', 'observer_label'], 'state.brand')
      text(raw.brand.title, 24, 'state.brand.title', true)
      text(raw.brand.subtitle, 40, 'state.brand.subtitle', true)
      text(raw.brand.observer_label, 24, 'state.brand.observer_label', true)
    }
  }

  if (raw.overview !== undefined) {
    if (!isPlainObject(raw.overview)) push('state.overview must be an object')
    else {
      knownKeys(raw.overview, ['strip', 'kpis'], 'state.overview')
      if (raw.overview.strip !== undefined && listLimit(raw.overview.strip, 'strip', 'state.overview', 6)) {
        raw.overview.strip.forEach((item, i) => overviewItem(item, `state.overview.strip[${i}]`))
      }
      if (raw.overview.kpis !== undefined && listLimit(raw.overview.kpis, 'kpis', 'state.overview', 4)) {
        raw.overview.kpis.forEach((item, i) => overviewItem(item, `state.overview.kpis[${i}]`))
      }
    }
  }

  if (raw.readouts !== undefined) {
    if (!isPlainObject(raw.readouts)) push('state.readouts must be an object')
    else {
      knownKeys(raw.readouts, ['bars', 'rows'], 'state.readouts')
      if (raw.readouts.bars !== undefined && listLimit(raw.readouts.bars, 'bars', 'state.readouts', 6)) {
        raw.readouts.bars.forEach((bar, i) => {
          const bp = `state.readouts.bars[${i}]`
          if (!isPlainObject(bar)) { push(`${bp} must be an object`); return }
          knownKeys(bar, ['key', 'label', 'pct', 'tone'], bp)
          simpleKey(bar.key, `${bp}.key`)
          text(bar.label, 24, `${bp}.label`)
          finiteNum(bar.pct, `${bp}.pct`, 0, 100)
          if (bar.tone !== undefined && !FISHARIUM_TONES.includes(bar.tone)) push(`${bp}.tone must be one of ${FISHARIUM_TONES.join(', ')}`)
        })
      }
      if (raw.readouts.rows !== undefined && listLimit(raw.readouts.rows, 'rows', 'state.readouts', 12)) {
        raw.readouts.rows.forEach((row, i) => {
          const rp = `state.readouts.rows[${i}]`
          if (!isPlainObject(row)) { push(`${rp} must be an object`); return }
          knownKeys(row, ['key', 'label', 'value', 'unit', 'enum'], rp)
          simpleKey(row.key, `${rp}.key`)
          text(row.label, 24, `${rp}.label`)
          const hasEnum = row.enum !== undefined
          const hasValue = row.value !== undefined
          if (hasEnum && hasValue) push(`${rp} must use either value+unit or enum, not both`)
          if (hasEnum) {
            if (!FISHARIUM_ENUMS.includes(row.enum)) push(`${rp}.enum must be one of ${FISHARIUM_ENUMS.join(', ')}`)
            if (row.unit !== undefined) push(`${rp}.unit is only allowed with value`)
          } else if (hasValue) {
            finiteNum(row.value, `${rp}.value`, -1e12, 1e12)
            unitText(row.unit, `${rp}.unit`)
          } else push(`${rp} must have either a finite value or a preset enum`)
        })
      }
    }
  }

  const v2statuses = ['live', 'partial', 'design_only', 'unavailable']
  const v2hints = ['metric_only', 'gauge_pct', 'bars', 'sparkline', 'counter', 'badge']
  let groups = []
  let parts = []
  if (!isPlainObject(raw.anatomy)) push('state.anatomy must be an object')
  else {
    knownKeys(raw.anatomy, ['mode', 'groups', 'parts'], 'state.anatomy')
    const mode = raw.anatomy.mode === undefined ? 'dynamic' : raw.anatomy.mode
    if (mode !== 'dynamic' && mode !== 'legacy_15') push('state.anatomy.mode must be dynamic or legacy_15')
    const groupList = raw.anatomy.groups === undefined ? [] : raw.anatomy.groups
    const partList = raw.anatomy.parts === undefined ? [] : raw.anatomy.parts
    const groupsOk = listLimit(groupList, 'groups', 'state.anatomy', 12)
    const partsOk = listLimit(partList, 'parts', 'state.anatomy', 48)
    if (groupsOk) {
      const seen = new Set()
      groupList.forEach((g, i) => {
        const gp = `state.anatomy.groups[${i}]`
        if (!isPlainObject(g)) { push(`${gp} must be an object`); return }
        knownKeys(g, ['id', 'label', 'short_code', 'order'], gp)
        if (typeof g.id !== 'string' || !/^[a-z][a-z0-9_-]{0,31}$/.test(g.id)) { push(`${gp}.id must match ^[a-z][a-z0-9_-]{0,31}$`); return }
        if (seen.has(g.id)) push(`${gp}.id duplicates ${g.id}`)
        seen.add(g.id)
        text(g.label, 24, `${gp}.label`)
        if (g.short_code !== undefined) text(g.short_code, 6, `${gp}.short_code`)
        if (g.order !== undefined && (typeof g.order !== 'number' || !Number.isFinite(g.order) || !Number.isInteger(g.order))) push(`${gp}.order must be a finite integer`)
        groups.push(Object.assign({}, g, { short_code: g.short_code === undefined ? g.id.slice(0, 3).toUpperCase() : g.short_code }))
      })
    }
    if (partsOk) {
      const seen = new Set()
      const kept = []
      partList.forEach((p, i) => {
        const pp = `state.anatomy.parts[${i}]`
        if (!isPlainObject(p)) { push(`${pp} must be an object`); return }
        knownKeys(p, ['id', 'group_id', 'label', 'short_code', 'status', 'viz_hint', 'metrics', 'source', 'updated_at'], pp)
        if (typeof p.id !== 'string' || !/^[a-z][a-z0-9_.-]{0,47}$/.test(p.id)) { push(`${pp}.id must match ^[a-z][a-z0-9_.-]{0,47}$`); return }
        if (seen.has(p.id)) push(`${pp}.id duplicates ${p.id}`)
        seen.add(p.id)
        if (typeof p.group_id !== 'string' || p.group_id.length === 0) push(`${pp}.group_id must be a non-empty string`)
        text(p.label, 32, `${pp}.label`)
        if (p.short_code !== undefined) text(p.short_code, 8, `${pp}.short_code`)
        if (p.status !== undefined && !v2statuses.includes(p.status)) push(`${pp}.status must be one of ${v2statuses.join(', ')}`)
        if (p.viz_hint !== undefined && !v2hints.includes(p.viz_hint)) push(`${pp}.viz_hint must be one of ${v2hints.join(', ')}`)
        text(p.source, 80, `${pp}.source`, true)
        timestamp(p.updated_at, `${pp}.updated_at`, true)
        if (p.metrics !== undefined) {
          if (!listLimit(p.metrics, 'metrics', pp, 12)) return
          p.metrics.forEach((m, mi) => {
            const mp = `${pp}.metrics[${mi}]`
            if (!isPlainObject(m)) { push(`${mp} must be an object`); return }
            knownKeys(m, ['key', 'label', 'value', 'unit', 'source', 'updated_at'], mp)
            simpleKey(m.key, `${mp}.key`)
            text(m.label, 40, `${mp}.label`)
            finiteNum(m.value, `${mp}.value`, -1e12, 1e12)
            unitText(m.unit, `${mp}.unit`)
            text(m.source, 80, `${mp}.source`, true)
            timestamp(m.updated_at, `${mp}.updated_at`, true)
          })
        }
        kept.push(p)
      })
      if (groups.length === 0 && kept.length > 0) {
        groups = [{ id: 'default', label: 'Default', short_code: 'DEF' }]
        parts = kept.map(p => Object.assign({}, p, { group_id: 'default' }))
      } else {
        const validGroups = new Set(groups.map(g => g.id))
        parts = kept.filter(p => {
          if (validGroups.has(p.group_id)) return true
          warn(`anatomy part ${p.id} has unknown group_id ${String(p.group_id)} and was ignored`)
          return false
        })
      }
    }
  }

  // Stable group order: explicit finite integer order wins; otherwise declaration order.
  if (groups.length) {
    groups = groups.map((g, i) => ({ g, i })).sort((a, b) => {
      const ao = typeof a.g.order === 'number' ? a.g.order : null
      const bo = typeof b.g.order === 'number' ? b.g.order : null
      if (ao !== null && bo !== null && ao !== bo) return ao - bo
      if (ao !== null && bo === null) return -1
      if (ao === null && bo !== null) return 1
      return a.i - b.i
    }).map(x => x.g)
  }

  let historyOut
  if (raw.history !== undefined) {
    if (!isPlainObject(raw.history)) push('state.history must be an object')
    else {
      knownKeys(raw.history, ['window_sec', 'series'], 'state.history')
      if (raw.history.window_sec !== undefined) {
        if (typeof raw.history.window_sec !== 'number' || !Number.isFinite(raw.history.window_sec) || !Number.isInteger(raw.history.window_sec) || raw.history.window_sec <= 0 || raw.history.window_sec > 604800) push('state.history.window_sec must be a positive integer <= 604800')
      }
      const partIds = new Set(parts.map(p => p.id))
      let keptSeries = []
      if (raw.history.series !== undefined && listLimit(raw.history.series, 'series', 'state.history', 48)) {
        raw.history.series.forEach((series, i) => {
          const sp = `state.history.series[${i}]`
          if (!isPlainObject(series)) { push(`${sp} must be an object`); return }
          knownKeys(series, ['target_id', 'metric_key', 'points'], sp)
          if (typeof series.metric_key !== 'string' || !/^[a-z][a-z0-9_.-]{0,31}$/.test(series.metric_key)) push(`${sp}.metric_key must match ^[a-z][a-z0-9_.-]{0,31}$`)
          if (!Array.isArray(series.points)) { push(`${sp}.points must be an array`); return }
          if (series.points.length > 288) push(`${sp}.points has more than 288 points`)
          let lastT = -Infinity
          series.points.forEach((point, pi) => {
            const pp = `${sp}.points[${pi}]`
            if (!Array.isArray(point) || point.length !== 2) { push(`${pp} must be [unix_sec, finite number]`); return }
            const t = point[0]
            const v = point[1]
            if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > 1e12) push(`${pp}[0] must be a finite unix timestamp in seconds`)
            else { if (t < lastT) push(`${pp}[0] goes backwards (timestamps must be non-decreasing)`); lastT = t }
            if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e12) push(`${pp}[1] must be a finite number within ±1e12`)
          })
          const targetOk = typeof series.target_id === 'string' && partIds.has(series.target_id)
          if (!targetOk) warn(`history series ${i} targets unknown part ${String(series.target_id)} and was ignored`)
          if (targetOk) keptSeries.push({ target_id: series.target_id, metric_key: series.metric_key, points: series.points })
        })
      }
      historyOut = Object.assign({}, raw.history, { series: keptSeries })
    }
  }

  if (errors.length) return { ok: false, errors, warnings, state: null }
  const state = Object.assign({}, raw, {
    anatomy: Object.assign({}, raw.anatomy, { mode: raw.anatomy.mode === undefined ? 'dynamic' : raw.anatomy.mode, groups, parts }),
  })
  if (historyOut !== undefined) state.history = historyOut
  return { ok: true, errors, warnings, state }
}
    // All times are injected epoch milliseconds. A burst belongs to its last tap.
const NEWBORN_KEY = 'fisharium.newborn.v1'
const NEWBORN_GAP = 500

// kernel/systems/s1_circadian.py, default + w1-calib. Keep the calibration
// test's minute grid across taps, timer jitter, reloads and offline intervals.
const NB_MINUTE = 60000
const NB_TAU = 2 * Math.PI
const nbRise = Math.exp(-1 / 60 / 18.2)
const nbDecay = Math.exp(-1 / 60 / 4.2)

function newbornThresholds(c) {
  // Both sine ranges are strictly inside the kernel's clamp bounds.
  const upper = 0.512 + 0.12 * Math.sin(c.theta - 3.926990817)
  const lower = 0.12 + 0.015 * Math.sin(c.theta - 0.261799388)
  return { upper, lower, gate: c.asleep ? 1 : 1 / (1 + Math.exp((upper - c.pressure) / 0.01)) }
}

function newbornMidnight(at) {
  return { at, theta: 0, pressure: 0.55, debt: 0, asleep: true, minutes: 0 }
}

function advanceMinute(c) {
  c.at += NB_MINUTE
  c.theta = (c.theta + NB_TAU / 24 * (1 / 60)) % NB_TAU
  if (c.asleep) {
    c.pressure = 0.05 + (c.pressure - 0.05) * nbDecay
    c.debt = Math.max(0, c.debt - 0.10 / 60)
  } else {
    c.pressure = 0.95 - (0.95 - c.pressure) * nbRise
    c.debt = Math.min(1, c.debt + 0.04 / 60)
  }
  const { upper, lower } = newbornThresholds(c)
  if (++c.minutes >= 20 && (c.asleep ? c.pressure <= lower : c.pressure >= upper)) {
    c.asleep = !c.asleep
    c.minutes = 0
  }
}

const firstWake = newbornMidnight(0)
while (firstWake.asleep) advanceMinute(firstWake)

function advanceRhythm(s, now) {
  const c = s.rhythm
  while (now - c.at >= NB_MINUTE) {
    advanceMinute(c)
    if (c.minutes === 0) {
      // A half-heard burst or an unanswered question cannot cross sleep.
      s.pending = s.count = s.interval = 0
      s.lastTap = null
      s.attention = 'idle'
      s.action = c.asleep ? 'rest' : 'observe'
      s.response = c.asleep ? 'sleep' : s.learned ? 'remember' : 'awake'
    }
  }
}

function createNewborn(now) {
  return {
    rhythm: { ...firstWake, at: now },
    energy: 80, energyAt: now, calm: 50, calmAt: now,
    pending: 0, count: 0, lastTap: null, interval: 0,
    attention: 'idle', action: 'observe', response: 'start',
    learned: false, familiar: 0,
  }
}

function recover(s, now) {
  const gain = Math.max(0, Math.floor((now - s.energyAt) / 10000))
  const fade = Math.max(0, Math.floor((now - s.calmAt) / 30000))
  s.energy = Math.min(80, s.energy + gain)
  s.energyAt += gain * 10000
  s.calm = Math.max(50, s.calm - fade)
  s.calmAt += fade * 30000
  if (s.lastTap !== null && now >= s.lastTap + 3000) s.attention = 'idle'
}

function approach(s, now, response) {
  if (s.energy < 5) {
    s.action = 'rest'
    s.response = response === 'learned' ? 'learnedRest' : 'rest'
    return
  }
  s.energy -= 5
  s.energyAt = now
  s.action = 'approach'
  s.response = response
}

function tickNewborn(state, now) {
  const s = { ...state, rhythm: { ...state.rhythm } }
  const due = s.lastTap + NEWBORN_GAP
  // Resolve at the deadline even when the tab was asleep for hours.
  if (s.pending && now >= due) advanceRhythm(s, due)
  if (s.pending && now >= due) {
    recover(s, due)
    s.count = s.pending
    s.pending = 0
    if (s.count !== 2) {
      s.action = 'hesitate'
      s.response = 'miss'
    } else if (!s.learned) {
      s.action = 'observe'
      s.response = 'ask'
    } else {
      s.familiar++
      approach(s, due, s.familiar >= 3 ? 'echo' : 'hit')
    }
  }
  advanceRhythm(s, now)
  recover(s, now)
  return s
}

function stepNewborn(state, event, now) {
  const s = tickNewborn(state, now)
  if (s.rhythm.asleep && ['tap', 'confirm'].includes(event.type)) return s
  switch (event.type) {
    case 'reset': return createNewborn(now)
    case 'tap':
      s.interval = s.pending ? Math.max(0, now - s.lastTap) : 0
      s.lastTap = now
      s.pending++
      s.attention = 'signal'
      s.action = 'observe'
      s.response = 'listening'
      break
    case 'confirm':
      if (s.response !== 'ask' || s.learned || s.pending) break
      s.learned = true
      s.calm += 5
      s.calmAt = now
      approach(s, now, 'learned')
      break
    case 'forget':
      return { ...createNewborn(now), energy: s.energy, energyAt: s.energyAt, rhythm: s.rhythm,
        action: s.rhythm.asleep ? 'rest' : 'observe', response: s.rhythm.asleep ? 'sleep' : 'forgot' }
  }
  return s
}

// The energy organ also covers 2.3. Keep one explicit primary reading per system.
const NEWBORN_ORGANS = ['homeostasis_energy', 'perception_world', 'affect_modulators',
  'attention_workspace', 'memory_vault', 'drives_motivation', 'social_attachment']

function projectNewborn(state, now, t = key => key.split('.').pop()) {
  const s = tickNewborn(state, now)
  const metric = (key, value, unit = '') => ({ key, label: t('nb.' + key), value, unit })
  const rows = [
    [metric('energy', s.energy), metric('pressure', Math.round(s.rhythm.pressure * 100), '%'),
      metric(s.rhythm.asleep ? 'sleeping' : 'waking', 1)],
    [metric('taps', s.pending || s.count), metric('interval', s.interval, 'ms')],
    [metric('calm', s.calm)],
    [metric(s.attention, 1)],
    [metric(s.learned ? 'memory01' : 'memory', Number(s.learned))],
    [metric(s.action === 'rest' ? 'resting' : s.action, 1)],
    [metric('familiar', s.familiar)],
  ]
  return {
    schema: 'fisharium.state.v1.2', capability: 'fisharium.state.v1.2',
    fish: { id: 'newborn', name: 'Newborn' },
    generated_at: new Date(now).toISOString(),
    source: { id: 'fisharium.newborn', kind: 'demo', label: t('nb.local') },
    capabilities: { organs: [...NEWBORN_ORGANS], systems: rows.map((_, i) => 'S' + (i + 1)) },
    organs: rows.map((metrics, i) => ({ id: NEWBORN_ORGANS[i], status: 'live', metrics })),
  }
}

// Storage is injected so denied access (including a throwing getter) is recoverable.
function loadNewborn(storage, now) {
  const fresh = { fresh: true, active: false, state: createNewborn(now), volatile: false }
  try {
    const raw = storage().getItem(NEWBORN_KEY)
    if (!raw) return fresh
    const { active, state: s } = JSON.parse(raw)
    // v1 had no rhythm epoch. Start its clock on migration, keeping the old signal.
    const legacy = !Object.hasOwn(s, 'rhythm')
    if (legacy) s.rhythm = fresh.state.rhythm
    const c = s.rhythm
    if (!c || !Number.isSafeInteger(c.at) || c.at < 0 || c.at > now + 86400000 ||
        !Number.isSafeInteger(c.minutes) || c.minutes < 0 || typeof c.asleep !== 'boolean' ||
        !Number.isFinite(c.theta) || c.theta < 0 || c.theta >= NB_TAU ||
        ![c.pressure, c.debt].every(n => Number.isFinite(n) && n >= 0 && n <= 1) ||
        (c.asleep !== (s.response === 'sleep')) || (c.asleep && (s.pending || s.action !== 'rest'))) return fresh
    if (typeof active !== 'boolean' || typeof s.learned !== 'boolean' ||
        !['idle','signal'].includes(s.attention) ||
        !['observe','approach','hesitate','rest'].includes(s.action) ||
        !['start','ask','listening','miss','learned','learnedRest','hit','echo','rest','forgot','sleep','remember','awake'].includes(s.response) ||
        ![s.energy, s.energyAt, s.calm, s.calmAt, s.pending, s.count, s.interval, s.familiar, s.lastTap ?? 0]
          .every(n => Number.isSafeInteger(n) && n >= 0) ||
        s.energy > 80 || s.calm < 50 || s.calm > 55 ||
        s.energyAt > now + 86400000 || s.calmAt > now + 86400000 || s.lastTap > now + 86400000 ||
        (s.pending && s.lastTap === null) || (!s.learned && s.familiar) ||
        Object.keys(s).length !== Object.keys(fresh.state).length ||
        Object.keys(fresh.state).some(key => !Object.hasOwn(s, key))) return fresh
    return { active, state: tickNewborn(s, now), volatile: false }
  } catch {
    return { ...fresh, volatile: true }
  }
}

function saveNewborn(storage, active, state) {
  try {
    storage().setItem(NEWBORN_KEY, JSON.stringify({ active, state }))
    return true
  } catch { return false }
}


    const SYSTEMS = REGISTRY.systems
    const SUBSYSTEMS = REGISTRY.subsystems
    const ORGANS = REGISTRY.organs
    const REGIONS = REGISTRY.regions
    const SYS_BY_ID = {}
    const SUB_BY_ID = {}
    const ORGAN_BY_ID = {}
    const SUBS_BY_SYS = {}
    const ORGANS_BY_SUB = {}
    const ORGANS_BY_SYS = {}
    for (const s of SYSTEMS) { SYS_BY_ID[s.id] = s; SUBS_BY_SYS[s.id] = [] }
    for (const s of SUBSYSTEMS) { SUB_BY_ID[s.id] = s; SUBS_BY_SYS[s.sys].push(s); ORGANS_BY_SUB[s.id] = [] }
    for (const o of ORGANS) {
      ORGAN_BY_ID[o.id] = o
      ORGANS_BY_SYS[o.id] = undefined
      for (const sid of o.covers) { if (ORGANS_BY_SUB[sid]) ORGANS_BY_SUB[sid].push(o) }
    }
    for (const s of SYSTEMS) {
      ORGANS_BY_SYS[s.id] = ORGANS.filter(o => o.covers.some(id => SUB_BY_ID[id] && SUB_BY_ID[id].sys === s.id))
    }

    const STATUS_RANK = { live: 0, partial: 1, design_only: 2, unavailable: 3, locked: 4 }
    function aggregateStatus(list) {
      let best = 'locked'
      for (const s of list) {
        if (Object.prototype.hasOwnProperty.call(STATUS_RANK, s) && STATUS_RANK[s] < STATUS_RANK[best]) best = s
      }
      return best
    }
    function lockedOrganState() { return { status: 'locked', metrics: [], source: '', updated_at: null, name: '' } }
    function organStateOf(organStates, organId) { return organStates[organId] || lockedOrganState() }
    function subsystemStatus(subsystem, organStates) {
      return aggregateStatus((ORGANS_BY_SUB[subsystem.id] || []).map(o => organStateOf(organStates, o.id).status))
    }
    function systemStatus(sysId, organStates) {
      return aggregateStatus((SUBS_BY_SYS[sysId] || []).map(sub => subsystemStatus(sub, organStates)))
    }

    function fmtNumber(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '？'
      if (Number.isInteger(value)) return String(value)
      return String(Math.round(value * 1000) / 1000)
    }
    function fmtTime(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return String(iso)
      const p = n => String(n).padStart(2, '0')
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
    }
    function clipText(value, max) {
      const s = String(value == null ? '' : value)
      return s.length > max ? s.slice(0, max - 1) + '…' : s
    }
    function dataName(entity, isZh) { return isZh ? entity.name : (entity.nameEn || entity.name) }
    function regionName(regionId, isZh) {
      const r = REGIONS[regionId]
      return r ? (isZh ? r.zh : r.en) : regionId
    }

    function sortByStatus(items, statusFn) {
      return items.map((item, index) => ({ item, index, rank: STATUS_RANK[statusFn(item)] == null ? 4 : STATUS_RANK[statusFn(item)] }))
        .sort((a, b) => (a.rank - b.rank) || (a.index - b.index))
        .map(entry => entry.item)
    }

    function resolveLifetime(state) {
      if (!state || typeof state !== 'object') return null
      const life = state.lifetime && typeof state.lifetime === 'object' ? state.lifetime : {}
      const fish = state.fish && typeof state.fish === 'object' ? state.fish : {}
      const since = life.lived_since || life.birth_at || fish.lived_since || fish.birth_at
      if (typeof since === 'string') {
        const ms = Date.parse(since)
        if (Number.isFinite(ms)) return { kind: 'since', ms, timeSource: life.time_source || fish.time_source || 'adapter_reported' }
      }
      const candidates = [life.lived_duration_sec, fish.lived_duration_sec]
      for (const value of candidates) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1e12) return { kind: 'duration', secs: Math.floor(value), timeSource: life.time_source || fish.time_source || 'adapter_reported' }
      }
      return null
    }

    function formatLife(totalSeconds, isZh) {
      const sec = Math.max(0, Math.floor(totalSeconds || 0))
      const days = Math.floor(sec / 86400)
      const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0')
      const mm = String(Math.floor(sec / 60) % 60).padStart(2, '0')
      const ss = String(sec % 60).padStart(2, '0')
      // original-site timecode rhythm: 00 Y 00 M 01 D HH:MM:SS
      return '00 Y 00 M ' + String(days).padStart(2, '0') + ' D ' + hh + ':' + mm + ':' + ss
    }

    function colorLuminance(value) {
      if (typeof value !== 'string') return null
      const s = value.trim()
      let r, g, b
      let m = s.match(/^#([0-9a-f]{3,8})$/i)
      if (m) {
        let hex = m[1]
        if (hex.length === 3 || hex.length === 4) hex = hex.slice(0, 3).split('').map(c => c + c).join('')
        if (hex.length < 6) return null
        r = parseInt(hex.slice(0, 2), 16); g = parseInt(hex.slice(2, 4), 16); b = parseInt(hex.slice(4, 6), 16)
      } else {
        m = s.match(/^rgba?\(([^)]+)\)$/i)
        if (!m) return null
        const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number)
        if (parts.length < 3 || parts.slice(0, 3).some(n => !Number.isFinite(n))) return null
        r = parts[0]; g = parts[1]; b = parts[2]
      }
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    }

    const SETTINGS_KEY = 'fisharium.settings.v1'
    const BG_KEY = 'fisharium.bgimage.v1'
    const LIFE_THEMES = [
      ['orbit', '深蓝轨道', 'Deep Orbit'],
      ['bio', '绿色 01', 'Bio-01'],
      ['soft', '可爱', 'Soft Pulse'],
      ['neon', '未来赛博朋克', 'Neon Grid'],
    ]
    const DEFAULT_SETTINGS = { lifeTheme: 'orbit', bgMode: 'space', veil: 20, showSupport: true, example: false }
    function loadStoredSettings() {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY)
        if (!raw) return Object.assign({}, DEFAULT_SETTINGS)
        const parsed = JSON.parse(raw)
        const settings = Object.assign({}, DEFAULT_SETTINGS, parsed && typeof parsed === 'object' ? parsed : {})
        if (!LIFE_THEMES.some(([id]) => id === settings.lifeTheme)) settings.lifeTheme = DEFAULT_SETTINGS.lifeTheme
        if (!['space', 'theme', 'local'].includes(settings.bgMode)) settings.bgMode = 'space'
        if (!(typeof settings.veil === 'number' && settings.veil >= 0 && settings.veil <= 80)) settings.veil = 20
        settings.showSupport = settings.showSupport !== false
        settings.example = settings.example === true
        return settings
      } catch (e) { return Object.assign({}, DEFAULT_SETTINGS) }
    }
    function saveStoredSettings(settings) {
      try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true } catch (e) { return false }
    }
    function loadStoredBg() {
      try { const v = window.localStorage.getItem(BG_KEY); return (typeof v === 'string' && v.indexOf('data:image/') === 0) ? v : null } catch (e) { return null }
    }
    function saveStoredBg(dataUrl) {
      try {
        if (dataUrl) window.localStorage.setItem(BG_KEY, dataUrl)
        else window.localStorage.removeItem(BG_KEY)
        return true
      } catch (e) { return false }
    }
    function createExampleAdapter() {
      return { id: 'fisharium.example.preview', label: '示例适配器 · 非实时预览', capability: 'fisharium.state.v1.1', read: () => EXAMPLE_STATE }
    }

    /* ── adapter hub: a tiny, explicit seam for other fish ─────────── */
    const HUB_KEY = '__FISHARIUM_HUB__'
    function createHub() {
      const adapters = []
      const callProviders = []
      const listeners = new Set()
      const hub = {
        contract: 'fisharium.adapter.v4',
        revision: 0,
        registerAdapter(adapter) {
          if (!adapter || typeof adapter !== 'object') throw new TypeError('adapter must be an object')
          if (typeof adapter.id !== 'string' || adapter.id.length === 0 || adapter.id.length > 64) throw new TypeError('adapter.id must be a non-empty string (max 64)')
          if (!FISHARIUM_ADAPTER_CAPABILITIES.includes(adapter.capability)) throw new TypeError('adapter.capability must be one of ' + FISHARIUM_ADAPTER_CAPABILITIES.join(', '))
          if (typeof adapter.read !== 'function') throw new TypeError('adapter.read must be a function returning FishariumState')
          if (adapters.some(a => a.id === adapter.id)) throw new Error('adapter id already registered: ' + adapter.id)
          adapters.push(adapter)
          hub.revision += 1
          for (const fn of Array.from(listeners)) try { fn() } catch (e) { /* one listener must not break others */ }
          return function unregister() {
            const i = adapters.indexOf(adapter)
            if (i >= 0) { adapters.splice(i, 1); hub.revision += 1; for (const fn of Array.from(listeners)) try { fn() } catch (e) {} }
          }
        },
        listAdapters() { return adapters.map(a => ({ id: a.id, label: typeof a.label === 'string' ? a.label : a.id, capability: a.capability })) },
        primary() { return adapters.length ? adapters[0] : null },
        get(id) { return adapters.find(a => a.id === id) || null },
        registerCallProvider(provider) {
          if (!provider || typeof provider !== 'object') throw new TypeError('call provider must be an object')
          if (typeof provider.id !== 'string' || provider.id.length === 0 || provider.id.length > 64) throw new TypeError('call provider.id must be 1-64 chars')
          if (typeof provider.label !== 'string' || provider.label.length === 0 || provider.label.length > 80) throw new TypeError('call provider.label must be 1-80 chars')
          if (provider.contract !== 'fisharium.call.v1') throw new TypeError('call provider.contract must be fisharium.call.v1')
          if (typeof provider.start !== 'function' || typeof provider.stop !== 'function') throw new TypeError('call provider must implement start(session) and stop(reason)')
          if (callProviders.some(p => p.id === provider.id)) throw new Error('call provider id already registered: ' + provider.id)
          callProviders.push(provider)
          hub.revision += 1
          for (const fn of Array.from(listeners)) try { fn() } catch (e) { /* one listener must not break others */ }
          return function unregisterCallProvider() {
            const i = callProviders.indexOf(provider)
            if (i >= 0) { callProviders.splice(i, 1); hub.revision += 1; for (const fn of Array.from(listeners)) try { fn() } catch (e) {} }
          }
        },
        listCallProviders() { return callProviders.slice() },
        getCallProvider(id) { return callProviders.find(p => p.id === id) || null },
        subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn) } },
      }
      return hub
    }
    function getHub() {
      const existing = window[HUB_KEY]
      if (existing && existing.contract === 'fisharium.adapter.v4' && typeof existing.registerAdapter === 'function' && typeof existing.get === 'function' && typeof existing.listCallProviders === 'function') return existing
      const hub = createHub()
      window[HUB_KEY] = hub
      return hub
    }

    /* ── small presentational atoms ────────────────────────────────── */
    function BrandMark(props) {
      const size = typeof props.size === 'number' ? props.size : undefined
      return h('svg', {
        className: props.className, viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false',
        width: size, height: size,
        style: size ? { display: 'block', width: size, height: size } : { display: 'block' },
      },
        h('circle', { cx: 18, cy: 18, r: 15.2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, opacity: 0.52 }),
        h('circle', { cx: 18, cy: 18, r: 12.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1, strokeDasharray: '1 3.6', opacity: 0.45 }),
        h('path', { d: 'M18 2.8a15.2 15.2 0 0 1 12.9 7', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('path', { d: 'M8.6 19.1c2.3-3.9 6.2-5.6 10.1-5.6 3.2 0 5.8 1.4 7.4 3.9-1.6 3.7-4.4 6-7.9 6.7-3.5.7-6.6-.7-9.6-5Z', fill: 'currentColor' }),
        h('path', { d: 'M25.2 17.3l4.6-3.4v8.9l-4.6-3.2Z', fill: 'currentColor' }),
        h('circle', { cx: 12.4, cy: 17.6, r: 1.05, fill: 'var(--dsw-alias-bg-base, #0b1220)' }),
        h('path', { d: 'M5.7 26.2c5.7 2.8 13 3 21.7.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round', opacity: 0.5 })
      )
    }

    function StatusPill(props) {
      const status = Object.prototype.hasOwnProperty.call(STATUS_RANK, props.status) ? props.status : 'locked'
      return h('span', { className: 'fh-st', 'data-s': status },
        h('span', { className: 'fh-st-dot', 'aria-hidden': 'true' }),
        props.t('status.' + status)
      )
    }

    function LockIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 26
      return h('svg', { className: props.className, viewBox: '0 0 24 24', width: size, height: size, style: { flex: 'none', width: size, height: size }, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('rect', { x: 5.5, y: 10.5, width: 13, height: 9.5, rx: 2 }),
        h('path', { d: 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5' }),
        h('path', { d: 'M12 14.5v2' })
      )
    }

    function Chevron(props) {
      return h('svg', { className: 'fh-chev' + (props.className ? ' ' + props.className : ''), viewBox: '0 0 16 16', width: 12, height: 12, 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M6 3.5 10.5 8 6 12.5' })
      )
    }

    function Legend(props) {
      const { t } = props
      return h('div', { className: 'fh-legend', 'aria-label': t('status.legend') },
        ['live', 'partial', 'design_only', 'unavailable', 'locked'].map(s => h(StatusPill, { key: s, status: s, t }))
      )
    }

    function FootNote(props) {
      const { t } = props
      return h('div', { className: 'fh-footline-note' },
        h('span', null, t('footer.shell')),
        h('span', null, t('footer.readonly'))
      )
    }

    function MetricGrid(props) {
      const { metrics, t } = props
      return h('div', { className: 'fh-metrics' },
        metrics.map((m, i) => h('div', { className: 'fh-metric', key: (m.key || 'm') + ':' + i },
          h('span', null, m.label),
          h('b', null, fmtNumber(m.value), m.unit ? h('small', null, m.unit) : null),
          h('i', null,
            t('organ.metricSource', { source: m.source || props.fallbackSource || '？' }) +
            (m.updated_at ? ' · ' + t('organ.updated', { time: fmtTime(m.updated_at) }) : '')
          )
        ))
      )
    }

    function SubCard(props) {
      const { sub, status, t, onOpen } = props
      return h('button', { type: 'button', className: 'fh-card', 'data-s': status, onClick: onOpen },
        h('span', { className: 'fh-card-top' },
          h('span', { className: 'fh-card-id' }, sub.id),
          h(StatusPill, { status, t })
        ),
        h('span', { className: 'fh-card-name' }, sub.name),
        h('span', { className: 'fh-card-tag' }, sub.tag),
        h('span', { className: 'fh-card-desc' }, clipText(sub.desc, 78)),
        h('span', { className: 'fh-card-foot' },
          h('span', null, t('sub.eyebrow')),
          h('span', { className: 'fh-arrow' }, t('card.open'), h(Chevron))
        )
      )
    }

    function OrganCard(props) {
      const { organ, status, t, isZh, onOpen } = props
      return h('button', { type: 'button', className: 'fh-card', 'data-s': status, onClick: onOpen },
        h('span', { className: 'fh-card-top' },
          h('span', { className: 'fh-card-id' }, regionName(organ.region, isZh)),
          h(StatusPill, { status, t })
        ),
        h('span', { className: 'fh-card-name' }, dataName(organ, isZh)),
        h('span', { className: 'fh-card-tag' }, organ.id),
        h('span', { className: 'fh-card-desc' }, isZh ? organ.blurb : (organ.blurbEn || organ.blurb)),
        h('span', { className: 'fh-card-foot' },
          h('span', null, t('organ.eyebrow')),
          h('span', { className: 'fh-arrow' }, t('card.open'), h(Chevron))
        )
      )
    }

    function TransitionNotice(props) {
      const { result, t } = props
      if (!result || (result.phase !== 'invalid' && result.phase !== 'error')) return null
      const text = result.phase === 'invalid'
        ? t('error.adapterRejected', { detail: clipText(result.error || 'invalid', 120) })
        : t('source.error') + (result.error ? ' · ' + clipText(result.error, 120) : '')
      return h('div', { className: 'fh-transition-panel', role: 'status' }, text)
    }

    /* ── the entry stage (demo old-replay look) ────────────────────── */
    const CLIPS = ['idle', 'seek', 'wave', 'sleep', 'happy', 'eat', 'explore', 'uneasy']
    const CLIP_ORDER = ['idle', 'wave', 'seek', 'happy', 'eat', 'explore', 'sleep', 'uneasy'] // DEMO 视觉轮换（明确非 live）
    const READINGS = [
      { key: 'stage.reading.energy', v: 97, c: '#4ec8f2' },
      { key: 'stage.reading.safety', v: 92, c: '#56d8c2' },
      { key: 'stage.reading.sleep', v: 24, c: '#9aa7ff' },
      { key: 'stage.reading.headroom', v: 99, c: '#ffb463' },
    ]

    function HoloCapsule(props) {
      const { t } = props
      return h('div', { className: 'fh-capsule' },
        h('div', { className: 'fh-capsule-tag' }, h('i', { className: 'fh-capsule-dot', 'aria-hidden': 'true' }), t('stage.capsuleScan')),
        h('svg', { className: 'fh-capsule-svg', viewBox: '0 0 240 310', role: 'img', 'aria-label': t('stage.capsuleAlt'), focusable: 'false' },
          h('defs', null,
            h('linearGradient', { id: 'fhCapWall', x1: 0, y1: 0, x2: 1, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#2a8fc5', stopOpacity: 0.18 }),
              h('stop', { offset: '34%', stopColor: '#0a2a43', stopOpacity: 0.05 }),
              h('stop', { offset: '68%', stopColor: '#1a658f', stopOpacity: 0.13 }),
              h('stop', { offset: '100%', stopColor: '#041321', stopOpacity: 0.4 })
            ),
            h('linearGradient', { id: 'fhCapEdge', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#a8e4ff', stopOpacity: 0.66 }),
              h('stop', { offset: '42%', stopColor: '#418abc', stopOpacity: 0.22 }),
              h('stop', { offset: '100%', stopColor: '#8bdcff', stopOpacity: 0.56 })
            ),
            h('radialGradient', { id: 'fhCapFloor', cx: '50%', cy: '50%', r: '50%' },
              h('stop', { offset: '0%', stopColor: '#7fd4ff', stopOpacity: 0.32 }),
              h('stop', { offset: '52%', stopColor: '#2873a1', stopOpacity: 0.16 }),
              h('stop', { offset: '100%', stopColor: '#04101d', stopOpacity: 0 })
            ),
            h('radialGradient', { id: 'fhCapLid', cx: '50%', cy: '50%', r: '50%' },
              h('stop', { offset: '0%', stopColor: '#06111e', stopOpacity: 0.1 }),
              h('stop', { offset: '72%', stopColor: '#194a6c', stopOpacity: 0.22 }),
              h('stop', { offset: '100%', stopColor: '#71c8f3', stopOpacity: 0.18 })
            ),
            h('linearGradient', { id: 'fhCapGloss', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: '0%', stopColor: '#c7f0ff', stopOpacity: 0.3 }),
              h('stop', { offset: '22%', stopColor: '#6ac9ff', stopOpacity: 0.02 }),
              h('stop', { offset: '100%', stopColor: '#8cdcff', stopOpacity: 0 })
            )
          ),
          h('ellipse', { cx: 120, cy: 286, rx: 96, ry: 20, fill: 'url(#fhCapFloor)', className: 'fh-cap-glow' }),
          h('path', { d: 'M48 70 C48 24 192 24 192 70 L192 240 C192 292 48 292 48 240 Z', fill: 'url(#fhCapWall)', stroke: 'url(#fhCapEdge)', strokeWidth: 1.2 }),
          h('path', { d: 'M60 84 C60 48 180 48 180 84 L180 232 C180 270 60 270 60 232 Z', fill: 'none', stroke: 'rgba(125,206,249,.2)', strokeWidth: 1 }),
          h('path', { d: 'M72 100 C72 76 168 76 168 100 L168 226 C168 256 72 256 72 226 Z', fill: 'none', stroke: 'rgba(129,209,250,.14)', strokeWidth: 1, strokeDasharray: '2 7' }),
          h('ellipse', { cx: 120, cy: 58, rx: 70, ry: 13, fill: 'url(#fhCapLid)', stroke: 'rgba(132,212,252,.55)', strokeWidth: 1.2 }),
          h('ellipse', { cx: 120, cy: 58, rx: 56, ry: 9.5, fill: 'none', stroke: 'rgba(130,211,250,.28)', strokeWidth: 1 }),
          h('ellipse', { cx: 120, cy: 58, rx: 36, ry: 6, fill: '#061322', fillOpacity: 0.72, stroke: 'rgba(140,217,251,.3)', strokeWidth: 1 }),
          h('ellipse', { cx: 120, cy: 282, rx: 78, ry: 16, fill: 'none', stroke: 'rgba(128,209,250,.48)', strokeWidth: 1.2 }),
          h('ellipse', { cx: 120, cy: 282, rx: 58, ry: 11, fill: 'none', stroke: 'rgba(137,218,252,.26)', strokeWidth: 1 }),
          h('path', { d: 'M62 98 C56 152 56 214 64 252', fill: 'none', stroke: 'url(#fhCapGloss)', strokeWidth: 4, strokeLinecap: 'round', opacity: 0.7 }),
          h('g', { className: 'fh-cap-brackets', fill: 'none', stroke: 'rgba(141,220,255,.7)', strokeWidth: 1.2 },
            h('path', { d: 'M28 72v-26h24' }),
            h('path', { d: 'M212 72v-26h-24' }),
            h('path', { d: 'M28 254v26h24' }),
            h('path', { d: 'M212 254v26h-24' })
          ),
          h('g', { className: 'fh-cap-ticks', fill: 'none', stroke: 'rgba(127,208,250,.42)', strokeWidth: 1 },
            h('path', { d: 'M34 104h8M34 128h5M34 152h8M34 176h5M34 200h8M34 224h5M34 248h8' }),
            h('path', { d: 'M206 104h-8M206 128h-5M206 152h-8M206 176h-5M206 200h-8M206 224h-5M206 248h-8' })
          ),
          h('g', { className: 'fh-cap-rotor' },
            h('circle', { cx: 120, cy: 170, r: 50, fill: 'none', stroke: 'rgba(130,210,251,.34)', strokeWidth: 1, strokeDasharray: '3 9' }),
            h('path', { d: 'M120 120 A50 50 0 0 1 170 170', fill: 'none', stroke: 'rgba(178,232,255,.82)', strokeWidth: 1.8, strokeLinecap: 'round' }),
            h('circle', { cx: 170, cy: 170, r: 3, fill: '#c6f0ff' })
          ),
          h('circle', { cx: 120, cy: 170, r: 26, fill: 'none', stroke: 'rgba(124,198,239,.45)', strokeWidth: 1 }),
          h('circle', { cx: 120, cy: 170, r: 16, fill: 'rgba(64,140,196,.16)', stroke: 'rgba(170,230,255,.7)', strokeWidth: 1.2 }),
          h('path', { d: 'M108 170c4-7 11-10 18-8 5 1 8 4 10 8-3 6-8 9-14 10-6 1-11-2-14-10Z', fill: 'rgba(175,232,255,.78)' }),
          h('circle', { cx: 114, cy: 169, r: 1.4, fill: '#06111e' }),
          h('rect', { x: 66, y: 100, width: 108, height: 2, rx: 1, fill: '#9be3ff', opacity: 0.6, className: 'fh-cap-scan' })
        ),
        h('div', { className: 'fh-capsule-foot' }, t('stage.capsuleTag'))
      )
    }

    function Stage(props) {
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, onReplay, onOpenSystem, onOpenOrgans, hidden,
        bgMode, veil, bgImage, lifetime, themeLight, organStates } = props
      const stageRef = useRef(null)
      const videoARef = useRef(null)
      const videoBRef = useRef(null)
      const [fullscreen, setFullscreen] = useState(false)
      const [step, setStep] = useState(0)
      const appliedStep = useRef(0)
      const [activeSlot, setActiveSlot] = useState('a')
      const [pendingSlot, setPendingSlot] = useState(null)
      const [slotClips, setSlotClips] = useState({ a: 0, b: 1 })
      const [now, setNow] = useState(() => Date.now())

      useEffect(() => {
        const onFs = () => setFullscreen(document.fullscreenElement === stageRef.current)
        document.addEventListener('fullscreenchange', onFs)
        return () => document.removeEventListener('fullscreenchange', onFs)
      }, [])

      useEffect(() => {
        if (!motionActive) return undefined
        const id = window.setTimeout(() => setStep(s => s + 1), 10000)
        return () => window.clearTimeout(id)
      }, [motionActive, step])

      useEffect(() => {
        if (step === 0 || appliedStep.current === step) return
        appliedStep.current = step
        const target = activeSlot === 'a' ? 'b' : 'a'
        setPendingSlot(target)
        setSlotClips(prev => Object.assign({}, prev, { [target]: CLIP_ORDER[step % CLIP_ORDER.length] }))
      }, [step])

      // Play the active clip while motion is allowed; pause in place (do not reseek) otherwise.
      useEffect(() => {
        const va = videoARef.current
        const vb = videoBRef.current
        const activeEl = activeSlot === 'a' ? va : vb
        if (!motionActive) {
          if (va) va.pause()
          if (vb) vb.pause()
          return
        }
        if (activeEl) {
          const p = activeEl.play()
          if (p && typeof p.catch === 'function') p.catch(() => {})
        }
        if (pendingSlot) {
          const pendEl = pendingSlot === 'a' ? va : vb
          if (pendEl && pendEl.readyState >= 2) {
            const p2 = pendEl.play()
            if (p2 && typeof p2.catch === 'function') p2.catch(() => {})
            setActiveSlot(pendingSlot)
            setPendingSlot(null)
          }
        }
      }, [motionActive, activeSlot, pendingSlot])

      const onSlotCanPlay = (slot) => {
        if (!motionActive || pendingSlot !== slot) return
        const el = slot === 'a' ? videoARef.current : videoBRef.current
        if (!el) return
        const p = el.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
        setActiveSlot(slot)
        setPendingSlot(null)
      }

      useEffect(() => {
        if (hidden === 'hidden') return undefined
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [hidden])

      const toggleFullscreen = useCallback(() => {
        const el = stageRef.current
        if (!el) return
        if (document.fullscreenElement) {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {})
        } else if (typeof el.requestFullscreen === 'function') {
          el.requestFullscreen().catch(() => {})
        }
      }, [])

      const lifeSeconds = lifetime
        ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs)
        : null
      const lifeText = lifetime ? formatLife(lifeSeconds, isZh) : '？'
      const lifeHint = lifetime
        ? (lifetime.kind === 'since' ? t('life.basisSince') : t('life.basisDuration'))
        : t('life.basisNone')
      const lifeLabel = lifetime && lifetime.kind === 'duration' ? t('life.accumLabel') : t('life.label')

      const bg = bgMode || 'space'
      const roomSrc = bg === 'local' ? (bgImage || null) : (bg === 'space' ? MEDIA.room : null)
      const sortedSystems = sortByStatus(SYSTEMS, s => systemStatus(s.id, organStates || {}))
      const stageClass = 'fh-stage fh-anim-fade' + (motionActive ? ' fh-motion-on' : '') + (themeLight ? ' fh-light-bg' : '')

      return h('section', {
        className: stageClass,
        ref: stageRef,
        'data-bg': bg,
        'aria-label': t('common.demoLong'),
      },
        roomSrc ? h('img', { className: 'fh-room', src: roomSrc, alt: '', 'aria-hidden': 'true' }) : null,
        h('div', { className: 'fh-veil', 'aria-hidden': 'true', style: { '--fh-veil-extra': String(Math.max(0, Math.min(80, veil == null ? 30 : veil)) / 100) } }),
        h('div', { className: 'fh-stars', 'aria-hidden': 'true' }),

        h('header', { className: 'fh-hudtop fh-anim-drop' },
          h('div', { className: 'fh-lifebrand' },
            h('div', { className: 'fh-eye', 'aria-hidden': 'true' }, h('i')),
            h('div', null,
              h('h1', null, t('stage.brand'), h('small', null, '550W')),
              h('p', null, t('stage.brandSub'))
            )
          ),
          h('div', { className: 'fh-sysname' },
            h('span', { className: 'fh-sys-tag' }, 'S1 — LIFE SUPPORT'),
            h('strong', null, isZh ? SYSTEMS[0].name : SYSTEMS[0].nameEn),
            h('span', { className: 'fh-sys-day' }, '// ' + t('common.demoLong'))
          ),
          h('div', { className: 'fh-hudright' },
            h('span', { className: 'fh-badge' }, h('i', { className: 'fh-badge-dot' }), t('common.demoLong')),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: onReplay, title: t('action.replay') }, t('action.replay')),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: onToggleMotion, disabled: prefersReduced, title: prefersReduced ? t('action.motionReduced') : '' }, prefersReduced ? t('action.motionReduced') : (motionOn ? t('action.motionPause') : t('action.motionPlay'))),
            h('button', { type: 'button', className: 'fh-hudbtn', onClick: toggleFullscreen }, fullscreen ? t('action.exitFullscreen') : t('action.fullscreen'))
          )
        ),

        h('div', { className: 'fh-strip fh-anim-drop', style: { '--i': 1 } },
          h('span', { className: 'fh-strip-flag', 'aria-hidden': 'true' }, t('stage.stripFlag')),
          h('div', { className: 'fh-cell' },
            h('span', null, t('stage.strip.load')),
            h('b', null, '1%', h('i', { className: 'fh-bar', 'aria-hidden': 'true' }, h('i', { style: { width: '3%' } })))
          ),
          h('div', { className: 'fh-cell' },
            h('span', null, t('stage.strip.memory')),
            h('b', null, '79', h('i', { className: 'fh-bar', 'aria-hidden': 'true' }, h('i', { style: { width: '96%' } })))
          ),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.actions')), h('b', null, '8')),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.milestones')), h('b', null, '？')),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.attachment')), h('b', { style: { fontSize: '12px', fontFamily: 'var(--fh-sans)', fontWeight: 600 } }, t('stage.val.attachment'))),
          h('div', { className: 'fh-cell' }, h('span', null, t('stage.strip.stage')), h('b', null, 'L0'))
        ),

        h('div', { className: 'fh-main' },
          h('aside', { className: 'fh-left fh-anim-rise', style: { '--i': 1 }, 'aria-label': t('stage.block.system') },
            h('div', { className: 'fh-obs' },
              h('i', { className: 'fh-obs-dot', 'aria-hidden': 'true' }),
              h('div', null, h('b', null, t('stage.observer')), h('span', null, t('stage.observerSub')))
            ),
            h(HoloCapsule, { t }),
            h('div', { className: 'fh-block' },
              h('div', { className: 'fh-blockh' }, h('span', null, t('stage.block.system')), h('i', null, 'DEMO')),
              h('div', { className: 'fh-kpis' },
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.valence')), h('b', null, '？'), h('em', null, t('stage.kpi.valenceNote'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.memory')), h('b', null, '？'), h('em', null, t('stage.kpi.memoryUnit'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.actions')), h('b', null, '？'), h('em', null, t('stage.kpi.actionsUnit'))),
                h('div', { className: 'fh-kpi' }, h('span', null, t('stage.kpi.milestones')), h('b', null, '7', h('em', null, '/ 13')))
              )
            )
          ),

          h('div', { className: 'fh-center' },
            h('div', { className: 'fh-art' },
              h('div', { className: 'fh-wm', 'aria-hidden': 'true' }, '550W'),
              h('div', { className: 'fh-ringwrap fh-anim-ring', 'aria-hidden': 'true' },
                h('svg', { className: 'fh-ring', viewBox: '0 0 800 800', focusable: 'false' },
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 292 }),
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 324 }),
                  h('circle', { className: 'fh-r-ticks', cx: 400, cy: 400, r: 340 }),
                  h('g', { className: 'fh-ring-rot' },
                    h('path', { className: 'fh-r-arc', d: 'M400 60 A340 340 0 0 1 695 218' }),
                    h('circle', { className: 'fh-r-dot', cx: 695, cy: 218, r: 3 }),
                    h('path', { className: 'fh-r-arc-soft', d: 'M700 420 A300 300 0 0 1 640 560' })
                  ),
                  h('g', { className: 'fh-ring-rot-rev' },
                    h('path', { className: 'fh-r-arc-soft', d: 'M400 740 A340 340 0 0 1 105 582' }),
                    h('path', { className: 'fh-r-arc', d: 'M170 150 A330 330 0 0 1 300 95' })
                  ),
                  h('circle', { className: 'fh-r-base', cx: 400, cy: 400, r: 228 })
                )
              ),
              h('span', { className: 'fh-wincode', 'aria-hidden': 'true' }, t('stage.windowCode')),
              h('i', { className: 'fh-scanline', 'aria-hidden': 'true' }),
              h('div', { className: 'fh-pethalo', 'aria-hidden': 'true' }),
              h('video', {
                ref: videoARef, className: 'fh-petvid' + (activeSlot === 'a' ? ' is-on' : ''), src: MEDIA.pet[CLIPS[slotClips.a]],
                muted: true, loop: true, playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1,
                onCanPlay: () => onSlotCanPlay('a'),
              }),
              h('video', {
                ref: videoBRef, className: 'fh-petvid' + (activeSlot === 'b' ? ' is-on' : ''), src: MEDIA.pet[CLIPS[slotClips.b]],
                muted: true, loop: true, playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1,
                onCanPlay: () => onSlotCanPlay('b'),
              })
            ),
            h('div', { className: 'fh-caption' },
              h('div', { className: 'fh-capname' },
                h('b', null, t('stage.caption.name')),
                h('span', { className: 'fh-demo-tag' }, t('common.demo')),
                h('span', { className: 'fh-capmood' }, t('stage.caption.mood'))
              ),
              h('div', { className: 'fh-capsub' }, t('stage.caption.sub')),
              h('div', { className: 'fh-capmeta' },
                h('span', null, t('stage.caption.metaMood')),
                h('span', null, t('stage.caption.metaLang'))
              )
            )
          ),

          h('aside', { className: 'fh-right fh-anim-rise', style: { '--i': 2 }, 'aria-label': t('stage.readings.title') },
            h('div', { className: 'fh-recog' },
              h('div', { className: 'fh-rechead' }, h('span', null, t('stage.recog.title')), h('i', null, 'DEMO')),
              h('div', { className: 'fh-orbrow' },
                h('div', { className: 'fh-orb', 'aria-hidden': 'true' },
                  h('svg', { viewBox: '0 0 120 120', focusable: 'false' },
                    h('g', { className: 'fh-orb-rot' },
                      h('circle', { className: 'fh-orbline', cx: 60, cy: 60, r: 51 }),
                      h('ellipse', { className: 'fh-orbline', cx: 60, cy: 60, rx: 52, ry: 20 }),
                      h('ellipse', { className: 'fh-orbline', cx: 60, cy: 60, rx: 22, ry: 52 }),
                      h('path', { className: 'fh-orbline', d: 'M15 47C34 58 86 74 106 63' }),
                      h('circle', { className: 'fh-orbdot', cx: 34, cy: 30, r: 1.4 }),
                      h('circle', { className: 'fh-orbdot', cx: 72, cy: 19, r: 1.1 }),
                      h('circle', { className: 'fh-orbdot', cx: 93, cy: 41, r: 1.5 }),
                      h('circle', { className: 'fh-orbdot', cx: 79, cy: 72, r: 1.2 }),
                      h('circle', { className: 'fh-orbdot', cx: 46, cy: 84, r: 1.4 }),
                      h('circle', { className: 'fh-orbdot', cx: 21, cy: 64, r: 1.1 })
                    )
                  )
                ),
                h('div', { className: 'fh-reclist' },
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.object')), h('b', null, t('stage.recog.objectValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.id')), h('b', null, t('stage.recog.idValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.state')), h('b', null, t('stage.recog.stateValue'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.attach')), h('b', null, t('stage.val.attachment'))),
                  h('div', { className: 'fh-recrow' }, h('span', null, t('stage.recog.stage')), h('b', null, 'L0'))
                )
              )
            ),
            h('div', { className: 'fh-readings' },
              h('div', { className: 'fh-rechead' }, h('span', null, t('stage.readings.title')), h('i', null, t('stage.readings.now'))),
              READINGS.map(r => h('div', { className: 'fh-reading', key: r.key },
                h('div', { className: 'fh-reading-top' }, h('span', null, t(r.key)), h('b', null, r.v + '%')),
                h('div', { className: 'fh-readingtrack' }, h('i', { className: 'fh-readingfill', style: { '--v': r.v + '%', '--c': r.c } }))
              ))
            )
          )
        ),

        h('nav', { className: 'fh-dock fh-anim-rise', style: { '--i': 2 }, 'aria-label': t('stage.dock.label') },
          h('span', { className: 'fh-docklabel' }, t('stage.dock.label')),
          h('div', { className: 'fh-dockitems' },
            sortedSystems.map(s => h('button', {
              key: s.id, type: 'button', className: 'fh-dockchip',
              style: { '--c': s.color }, onClick: () => onOpenSystem(s.id),
              title: t('stage.enter', { name: dataName(s, isZh) }),
            },
              h('span', { className: 'fh-dockdot', 'aria-hidden': 'true' }),
              h('b', null, s.code),
              h('span', null, dataName(s, isZh)),
              h(Chevron, { className: 'fh-dockchev' })
            ))
          ),
          h('div', { className: 'fh-dockmore' },
            h('button', { type: 'button', onClick: onOpenOrgans }, t('stage.dock.organs'))
          )
        ),

        h('footer', { className: 'fh-hudfoot fh-anim-rise', style: { '--i': 3 } },
          h('div', { className: 'fh-clockbox' },
            h('div', { className: 'fh-clocklabel' }, lifeLabel),
            h('div', { className: 'fh-clock' + (lifetime ? '' : ' is-locked') }, lifeText),
            h('div', { className: 'fh-clockhint' }, lifeHint)
          ),
          h('div', { className: 'fh-footmeter' },
            h('div', { className: 'fh-footline' }, h('span', null, t('stage.footer.mem'), h('em', { className: 'fh-footdemo' }, 'DEMO')), h('b', null, t('stage.footer.memValue'))),
            h('div', { className: 'fh-foottrack' }, h('i', { style: { '--v': '99%' } }))
          ),
          h('div', { className: 'fh-footmeter' },
            h('div', { className: 'fh-footline' }, h('span', null, t('stage.footer.strength'), h('em', { className: 'fh-footdemo' }, 'DEMO')), h('b', null, t('stage.footer.strengthValue'))),
            h('div', { className: 'fh-foottrack' }, h('i', { style: { '--v': '68%' } }))
          )
        )
      )
    }

    /* ── level 1: one big system ───────────────────────────────────── */
    function SystemView(props) {
      const { sys, t, isZh, organStates, result, onBack, onHome, onOpenSubsystem, onOpenOrgan, headingRef } = props
      const subs = sortByStatus(SUBS_BY_SYS[sys.id] || [], sub => subsystemStatus(sub, organStates))
      const organs = sortByStatus(ORGANS_BY_SYS[sys.id] || [], organ => organStateOf(organStates, organ.id).status)
      const st = systemStatus(sys.id, organStates)
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, sys.code), t('system.eyebrow') + ' · ' + sys.tag),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, dataName(sys, isZh), h('small', null, sys.tag)),
            h('p', { className: 'fh-dsub' }, isZh ? sys.blurb : sys.blurbEn)
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: st, t }),
          h('span', null, t('system.coverage', { n: subs.length, m: organs.length })),
          result.phase === 'ready' && result.state && result.state.source
            ? h('span', { className: 'fh-statline' }, h('span', { className: 'fh-dot', style: { color: '#7ee8ae' } }), t('state.readingsFrom', { label: result.state.source.label }))
            : null,
          h('span', null, t('system.pick'))
        ),
        h(TransitionNotice, { result, t }),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('system.subsystems'), h('span', null, 'SUBSYSTEMS · ' + String(subs.length).padStart(2, '0'))),
            h('p', null, t('sub.statusLine'))
          ),
          h('div', { className: 'fh-grid' },
            subs.map(sub => h(SubCard, {
              key: sub.id, sub, t, status: subsystemStatus(sub, organStates),
              onOpen: () => onOpenSubsystem(sys.id, sub.id),
            }))
          )
        ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('system.organs'), h('span', null, 'ORGANS · ' + String(organs.length).padStart(2, '0')))
          ),
          h('div', { className: 'fh-grid fh-grid-organs' },
            organs.map(organ => h(OrganCard, {
              key: organ.id, organ, t, isZh, status: organStateOf(organStates, organ.id).status,
              onOpen: () => onOpenOrgan(organ.id),
            }))
          )
        ),
        st === 'locked' ? h('p', { className: 'fh-note' }, t('system.lockedNote')) : null,
        result.phase === 'none' ? h('div', { className: 'fh-transition-panel', role: 'status' },
          h('b', null, t('state.noAdapterTitle') + ' · '), t('state.noAdapterBody')) : null,
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ── level 2: one subsystem ────────────────────────────────────── */
    function SubsystemView(props) {
      const { sub, sys, t, isZh, organStates, result, onBack, onHome, onOpenOrgan, onOpenSubsystem, headingRef } = props
      const organs = sortByStatus(ORGANS_BY_SUB[sub.id] || [], organ => organStateOf(organStates, organ.id).status)
      const st = subsystemStatus(sub, organStates)
      const withMetrics = organs.map(o => ({ organ: o, state: organStateOf(organStates, o.id) })).filter(x => x.state.metrics.length > 0)
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, sub.id), t('sub.eyebrow') + ' · ' + sys.code + ' ' + dataName(sys, isZh)),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, sub.name),
            h('p', { className: 'fh-dsub' }, sub.desc)
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: st, t }),
          h('span', null, sub.tag),
          h('span', null, t('sub.statusLine'))
        ),
        h(TransitionNotice, { result, t }),
        h('div', { className: 'fh-two' },
          h('div', { className: 'fh-panel' },
            h('h3', null, t('sub.role')),
            h('p', null, sub.desc),
            h('dl', { className: 'fh-kv' },
              h('dt', null, 'SYSTEM'), h('dd', null, sys.code + ' · ' + dataName(sys, isZh)),
              h('dt', null, 'TAG'), h('dd', null, sub.tag),
              h('dt', null, 'ORGANS'), h('dd', null, organs.length ? organs.map(o => dataName(o, isZh)).join('、') : t('sub.noOrgans'))
            )
          ),
          h('div', { className: 'fh-panel' },
            h('h3', null, t('status.aggregate')),
            st === 'locked'
              ? h(LockIcon, { className: 'fh-lockmark' })
              : null,
            h('p', null, st === 'locked' ? t('sub.locked') : t('sub.mappedOrgans')),
            st !== 'locked' && withMetrics.length
              ? withMetrics.map(x => h('div', { key: x.organ.id },
                  h('p', { style: { marginTop: '8px', fontWeight: 600 } }, dataName(x.organ, isZh)),
                  h(MetricGrid, { metrics: x.state.metrics, t, fallbackSource: x.state.source })
                ))
              : null
          )
        ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' }, h('h2', null, t('sub.mappedOrgans'), h('span', null, 'ORGANS · ' + String(organs.length).padStart(2, '0')))),
          h('div', { className: 'fh-grid fh-grid-organs' },
            organs.length
              ? organs.map(o => h(OrganCard, { key: o.id, organ: o, t, isZh, status: organStateOf(organStates, o.id).status, onOpen: () => onOpenOrgan(o.id) }))
              : h('p', { className: 'fh-note' }, t('sub.noOrgans'))
          )
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ── level 3: one organ ────────────────────────────────────────── */
    function OrganView(props) {
      const { organ, t, isZh, organStates, result, onBack, onHome, onOpenSubsystem, headingRef } = props
      const state = organStateOf(organStates, organ.id)
      const mappedSubs = organ.covers.map(id => SUB_BY_ID[id]).filter(Boolean)
      const adapted = state.status !== 'locked'
      return h('section', { className: 'fh-detail' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, organ.id), t('organ.eyebrow') + ' · ' + regionName(organ.region, isZh)),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, dataName(organ, isZh), h('small', null, isZh ? organ.nameEn : organ.name)),
            h('p', { className: 'fh-dsub' }, isZh ? organ.blurb : (organ.blurbEn || organ.blurb))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-meta-row' },
          h(StatusPill, { status: state.status, t }),
          h('span', null, t('organ.region') + ' · ' + regionName(organ.region, isZh)),
          h('span', null, t('organ.covers') + ' · ' + organ.covers.join(' / ')),
          result.phase === 'ready' && result.state && result.state.generated_at
            ? h('span', null, t('state.generated', { time: fmtTime(result.state.generated_at) }))
            : null
        ),
        h(TransitionNotice, { result, t }),
        !adapted
          ? h('div', { className: 'fh-plain fh-lockedbox', role: 'status' },
              h(LockIcon, { className: 'fh-lockmark' }),
              h('h3', null, t('organ.lockedTitle')),
              h('p', null, t('organ.lockedBody')),
              h('p', { className: 'fh-note' }, t('organ.adapterHint'))
            )
          : h('div', { className: 'fh-panel' },
              h('h3', null, t('organ.metrics')),
              state.name ? h('p', null, state.name) : null,
              state.source ? h('p', { className: 'fh-note' }, t('organ.source') + ' · ' + state.source + (state.updated_at ? ' · ' + t('organ.updated', { time: fmtTime(state.updated_at) }) : '')) : null,
              state.metrics.length
                ? h(MetricGrid, { metrics: state.metrics, t, fallbackSource: state.source })
                : h('p', null, t('organ.noMetrics'))
            ),
        h('section', { className: 'fh-section' },
          h('div', { className: 'fh-section-head' },
            h('h2', null, t('organ.covers'), h('span', null, 'SUBSYSTEMS · ' + String(mappedSubs.length).padStart(2, '0'))),
            h('p', null, t('system.pick'))
          ),
          h('div', { className: 'fh-grid' },
            mappedSubs.map(sub => h(SubCard, {
              key: sub.id, sub, t, status: subsystemStatus(sub, organStates),
              onOpen: () => onOpenSubsystem(sub.sys, sub.id),
            }))
          )
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    const CONNECT_PROMPTS = {
      adapter: `# 任务：把我的鱼接入 Fisharium 大肥鱼状态面板

请只读接入，不修改 Fisharium 本体，不编造任何遥测或数字。

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。

1. 在当前 DSH 已安装插件里找 dsh-fisharium 与任何 fisharium-adapter 插件。列出 adapter 的 id、label、capability；如果已有能用的适配器，安装/启用它，打开「鱼境」，关掉顶栏「经典皮肤」，确认来源 chip 不是“经典皮肤 / 示例”，并告诉我它读的是什么来源。
2. 如果没有可用适配器：参考已安装的外部适配器插件（例如 fisharium-adapter-xiaocheng）的最小 bundle 形状，新建一个独立的 DSH client 插件；不要改 dsh-fisharium 源码。在 apply(ctx) 里等 window.Fisharium 出现后调用：
   window.Fisharium.registerAdapter({ id: 'external.<唯一名>', label: '<来源> · 只读', capability: 'fisharium.state.v1.2', read: async () => state })
   并用 ctx.effect cleanup 调返回值里的 unregister；不要留 interval。
3. 契约以本机 dsh-fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为准：只用 15 个规范器官 id、37 个规范小系统 id；缺失器官标 locked；不写 custom_organs、原始文本、HTML、URL 或 color。source.kind 按真实来源填（live/fixture/demo/replay）；没有数据就留空或 locked，不要编。
4. 完成后 node --check 并启用插件；回到鱼境（经典皮肤关）验收：来源 chip 是你的 label；缺失器官显示「未适配」或「？」。最后告诉我 adapter id、插件路径、启用/停用方式，以及哪些器官没有数据。

若我暂时没有自己的鱼，先不要做假 adapter；改成告诉我怎么先用「经典皮肤」看界面。`,
      file: `# 任务：用本地文件给 Fisharium 接一条只读的鱼

我的鱼状态文件（把下一行换成真实绝对路径；不知道就先问我，不要扫描硬盘）：
D:\\path\\to\\fish-state.json

请新建一个独立 DSH adapter 插件，不要改 dsh-fisharium 本体。

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。
- 以本机已安装 dsh-fisharium 的 STATE_CONTRACT.md 和 fixtures/example.state.v1.2.json 为契约，capability 用 fisharium.state.v1.2。
- 通过 window.Fisharium.registerAdapter({ id, label, capability, read }) 注册；用 ctx.effect 清理 unregister 和定时器。读文件若要用 Host 侧能力，请用只读方式，并把结果交给 client adapter，不要上传外网。
- 只读取这个文件，不修改它；source.kind 用 fixture / replay（除非它确实是实时源）；label 里不要放路径、token 或原文。若 JSON 不是 v1.2 形状，先列出字段映射给我确认，再做转换；缺失的器官写 locked，绝不编数据。
- 启用后回到「鱼境」关掉「经典皮肤」，确认来源 chip、有数据的器官、未适配和「？」空槽；文件更新后重新打开能读新快照。完成后报告 adapter id、文件路径、启停方法和没提供的器官。`,
      api: `# 任务：把已有养鱼服务接进 Fisharium（只读 API 桥接）

我的服务信息（先问我/我给出真实值后再写）：
- 接口基址：<我的服务主机名或本机端口（请补全；不要用示例地址发请求）>
- 读取方式：<GET / SSE / MQTT / 其它>
- 鉴权：<从环境变量或凭据库读取；不要写进源码，不要在对话或日志里显示 token>

请新建一个独立 DSH adapter 插件，不要改 dsh-fisharium 本体：

这一轮只接状态：不要顺带安装、启用或调用麦克风、语音、摄像头或外置桥；那些要走另外的 provider，由我明确要求后再做。

- 先用只读请求探测；不要发送写操作、控制指令或删除请求。先跟我确认字段映射，再映射成 FishariumState v1.2（以本机 dsh-fisharium 的 STATE_CONTRACT.md 为准）。
- 通过 window.Fisharium.registerAdapter({ id:'external.<唯一名>', label:'<服务名> · 只读', capability:'fisharium.state.v1.2', read: async () => state }) 注册；用 ctx.effect 清理 unregister、abort 和定时器。
- 缺失的器官写 locked；缺字段不要编。source.kind 必须是真实来源（实时才写 live，否则 fixture/replay/demo）；label 和错误信息不含密钥、完整 URL 或原始响应。失败时让 Fisharium 显示读取失败，不要回退成旧 DEMO 数字。
- 完成后 node --check 并启用；回到鱼境关掉「经典皮肤」，确认来源 chip、读到的真值和未适配槽位。报告 adapter id、调用地址（脱敏）、启停和轮询方式。`,
      preview: `# 任务：先在 Fisharium 看预览，不接真实数据

1. 打开「鱼境」，点顶栏「经典皮肤」，确认来源 chip 是「经典皮肤 · 未接入（预览）」。这是原站旧回放外观，所有数字只显示「？」，不读 adapter，也不会卸载我已装的其他适配器。
2. 如果只是想看内置样例：设置里「加载内置示例数据（仅预览）」可以打开；它是合成样例，不是我的鱼；看完记得关闭。
3. 以后我的鱼接入后：关闭「经典皮肤」，再回到「接入你的鱼」复制对应养鱼方式的提示词。现在不要为我的鱼编造任何数据，也不要让预览数值看起来像实时遥测。预览模式本身不请求麦克风、摄像头，也不接通话或外置桥；要这些功能得另装 provider 并在界面里明确开启。`,
    }
    const CONNECT_METHODS = [
      { key: 'adapter', titleKey: 'connect.method.adapter.title', descKey: 'connect.method.adapter.desc', badgeKey: 'connect.badge.native' },
      { key: 'file', titleKey: 'connect.method.file.title', descKey: 'connect.method.file.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'api', titleKey: 'connect.method.api.title', descKey: 'connect.method.api.desc', badgeKey: 'connect.badge.bridge' },
      { key: 'preview', titleKey: 'connect.method.preview.title', descKey: 'connect.method.preview.desc', badgeKey: 'connect.badge.native' },
    ]

    function ConnectView(props) {
      const { t, isZh, adapters, defaultMode, exampleOn, onBack, onHome, headingRef, sampleActive, onTrySample, onExitSample } = props
      const [method, setMethod] = useState('adapter')
      const [copyState, setCopyState] = useState('')
      const [guide, setGuide] = useState(props.have ? 'have' : 'choose')
      const active = CONNECT_METHODS.find(m => m.key === method) || CONNECT_METHODS[0]
      const prompt = CONNECT_PROMPTS[active.key] || ''
      const adapterNames = Array.isArray(adapters) ? adapters.map(a => a.label || a.id).slice(0, 4) : []
      const copyPrompt = () => {
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(prompt).then(() => setCopyState('copied')).catch(() => setCopyState('failed'))
          } else setCopyState('failed')
        } catch (e) { setCopyState('failed') }
      }
      const header = h('header', { className: 'fh-dhead' },
        h('div', { className: 'fh-dhead-main' },
          h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, '01'), t('connect.kicker')),
          h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, t('connect.title')),
          h('p', { className: 'fh-dsub' }, t('connect.subtitle'))
        ),
        h('div', { className: 'fh-dactions' },
          h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: props.firstRun ? () => setGuide('choose') : onBack }, t('action.back')),
          h('button', { type: 'button', className: 'fh-btn', onClick: props.firstRun ? () => setGuide('choose') : onHome }, t('action.home'))
        )
      )
      if (sampleActive) {
        return h('section', { className: 'fh-detail fh-connect-view' },
          header,
          h('div', { className: 'fh-connect-start fh-connect-sample-live' },
            h('span', { className: 'fh-connect-start-tag' }, t('connect.start.sampleTag')),
            h('h2', null, t('connect.sample.activeTitle')),
            h('p', { className: 'fh-connect-start-sub' }, t('connect.sample.activeBody')),
            h('div', { className: 'fh-connect-start-actions' },
              h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onHome }, t('connect.sample.continue')),
              h('button', { type: 'button', className: 'fh-btn', onClick: () => { if (onExitSample) onExitSample(); setGuide('choose') } }, t('connect.sample.exit'))
            )
          ),
          h(FootNote, { t })
        )
      }
      if (guide === 'choose') {
        return h('section', { className: 'fh-detail fh-connect-view' },
          !props.firstRun ? h('button', { className: 'fh-btn', onClick: onBack }, t('action.back')) : null,
          h('div', { className: 'fh-connect-start' },
            h('h2', { tabIndex: -1, ref: headingRef }, t('nb.welcome')),
            h('p', { className: 'fh-connect-start-sub' }, t('nb.invite')),
            h('div', { className: 'fh-connect-start-grid' },
              h('button', { type: 'button', className: 'fh-connect-start-card', 'data-connect-choice': 'newborn', onClick: props.onNewborn },
                h('span', { className: 'fh-connect-start-tag' }, 'NEWBORN'),
                h('b', null, t(props.resume ? 'nb.resume' : 'nb.adopt')),
                h('span', { className: 'fh-connect-start-desc' }, t('nb.local'))
              ),
              h('button', { type: 'button', className: 'fh-connect-start-card', 'data-connect-choice': 'have', onClick: () => setGuide('have') },
                h('span', { className: 'fh-connect-start-tag' }, t('connect.start.haveTag')),
                h('b', null, t('connect.start.haveTitle')),
                h('span', { className: 'fh-connect-start-desc' }, t('connect.start.haveDesc'))
              )
            ),
            h('button', { type: 'button', className: 'fh-btn fh-connect-start-note', 'data-connect-choice': 'sample',
              onClick: onTrySample, title: t('connect.start.sampleDesc') }, t('connect.start.sampleTag'))
          ),
          h(FootNote, { t })
        )
      }
      return h('section', { className: 'fh-detail fh-connect-view' },
        header,
        h('div', { className: 'fh-connect-havebar' },
          h('button', { type: 'button', className: 'fh-btn fh-connect-restart', onClick: () => setGuide('choose') }, t('connect.start.back')),
          h('span', { className: 'fh-connect-have-note' }, t('connect.start.haveNote'))
        ),
        h('div', { className: 'fh-connect-status', role: 'status' },
          h('span', { className: 'fh-connect-pill', 'data-on': defaultMode ? 'true' : 'false' }, defaultMode ? t('connect.status.defaultOn') : (adapterNames.length ? t('connect.status.adapters', { n: adapterNames.length }) : t('connect.status.none'))),
          h('span', { className: 'fh-connect-pill' }, exampleOn ? t('connect.status.exampleOn') : t('connect.status.exampleOff')),
          adapterNames.length ? h('span', { className: 'fh-connect-adapters', title: adapterNames.join(' / ') }, adapterNames.join(' / ')) : null
        ),
        h('div', { className: 'fh-connect-section-head' }, h('h2', null, t('connect.ways.title')), h('p', null, t('connect.ways.nativeNote'))),
        h('div', { className: 'fh-connect-methods', role: 'tablist' },
          CONNECT_METHODS.map(m => h('button', {
            key: m.key, type: 'button', role: 'tab', 'aria-selected': m.key === method,
            className: 'fh-connect-method' + (m.key === method ? ' on' : ''), onClick: () => { setMethod(m.key); setCopyState('') },
          },
            h('span', { className: 'fh-connect-method-top' }, h('b', null, t(m.titleKey)), h('em', null, t(m.badgeKey))),
            h('span', { className: 'fh-connect-method-desc' }, t(m.descKey))
          ))
        ),
        h('div', { className: 'fh-connect-guide' },
          h('h2', null, t('connect.steps.title')),
          h('ol', null,
            h('li', null, t('connect.step1')),
            h('li', null, t('connect.step2')),
            h('li', null, t('connect.step3'))
          )
        ),
        h('div', { className: 'fh-connect-extra' },
          h('h2', null, t('connect.extra.title')),
          h('p', { className: 'fh-connect-extra-note' }, t('connect.extra.note')),
          h('ul', null,
            h('li', null, t('connect.extra.voice')),
            h('li', null, t('connect.extra.mic')),
            h('li', null, t('connect.extra.camera'))
          ),
          h('p', { className: 'fh-connect-extra-own' }, t('connect.extra.own'))
        ),
        h('div', { className: 'fh-connect-md' },
          h('div', { className: 'fh-connect-md-head' },
            h('h2', null, t('connect.prompt.title')),
            h('span', { className: 'fh-connect-md-hint' }, t('connect.prompt.raw')),
            h('button', { type: 'button', className: 'fh-btn fh-connect-copy', onClick: copyPrompt }, copyState === 'copied' ? t('connect.prompt.copied') : t('connect.prompt.copy')),
            copyState === 'failed' ? h('span', { className: 'fh-connect-copy-fail', role: 'alert' }, t('connect.prompt.failed')) : null
          ),
          h('p', { className: 'fh-connect-prompt-note' }, t('connect.prompt.note')),
          h('pre', { className: 'fh-connect-prompt', tabIndex: 0, 'aria-label': t('connect.prompt.title') }, prompt)
        ),
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ── 15-organ index ────────────────────────────────────────────── */
    function OrgansView(props) {
      const { t, isZh, organStates, result, onBack, onHome, onOpenOrgan, headingRef } = props
      const regionIds = Object.keys(REGIONS)
      const unlockedCount = ORGANS.filter(o => organStateOf(organStates, o.id).status !== 'locked').length
      return h('section', { className: 'fh-detail fh-organs-index' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, '15'), t('organs.eyebrow')),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, t('organs.title')),
            h('p', { className: 'fh-dsub' }, t('organs.note'))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h(TransitionNotice, { result, t }),
        h('div', { className: 'fh-meta-row' }, h('span', null, t('organs.count', { n: unlockedCount, m: 15 - unlockedCount }))),
        regionIds.map(rid => {
          const organs = sortByStatus(ORGANS.filter(o => o.region === rid), organ => organStateOf(organStates, organ.id).status)
          if (!organs.length) return null
          return h('section', { className: 'fh-section', key: rid },
            h('div', { className: 'fh-section-head' },
              h('h2', null, isZh ? REGIONS[rid].zh : REGIONS[rid].en, h('span', null, rid)),
              h('p', null, String(organs.length).padStart(2, '0'))
            ),
            h('div', { className: 'fh-grid fh-grid-organs' },
              organs.map(organ => h(OrganCard, {
                key: organ.id, organ, t, isZh, status: organStateOf(organStates, organ.id).status,
                onOpen: () => onOpenOrgan(organ.id),
              }))
            )
          )
        }),
        result.phase === 'none' ? h('div', { className: 'fh-transition-panel', role: 'status' },
          h('b', null, t('state.noAdapterTitle') + ' · '), t('state.noAdapterBody')) : null,
        h(Legend, { t }),
        h(FootNote, { t })
      )
    }

    /* ══════════════════════════════════════════════════════════════════
       v0.2 — direct port of the original site's visual layer.
       Markup / class names / SVG / charts follow view/index.html,
       view/panel.css and view/panel-life.css (project-owned MIT visual code).
       The React wrapper only binds Fisharium state; no global DOM side effects.
       ══════════════════════════════════════════════════════════════════ */
    const SYS_META2 = {
      S1: { name: '生命底盘', en: 'LIFE SUPPORT' },
      S2: { name: '预测与感知', en: 'PREDICT & SENSE' },
      S3: { name: '调制与情感', en: 'MODULATE & AFFECT' },
      S4: { name: '注意与意识舞台', en: 'ATTENTION & STAGE' },
      S5: { name: '记忆与自我', en: 'MEMORY & SELF' },
      S6: { name: '动机·价值·行动', en: 'MOTIVE · VALUE · ACT' },
      S7: { name: '社会与成长', en: 'SOCIAL & GROWTH' },
    }
    const SYS_COLORS2 = { S1: '#E0584A', S2: '#4FC7B0', S3: '#E56F9A', S4: '#79D7FF', S5: '#9B8CE8', S6: '#FF8B4D', S7: '#E9C46A' }
    const OV_VIZ = {
      '1.1': 'radar', '1.2': 'wave', '1.3': 'wave', '1.4': 'gauge', '1.5': 'bars',
      '2.1': 'bars', '2.2': 'wave', '2.3': 'field', '2.4': 'field', '2.5': 'wave',
      '3.1': 'radar', '3.2': 'field', '3.3': 'bars', '3.4': 'wave',
      '4.1': 'gauge', '4.2': 'field', '4.3': 'bars', '4.4': 'gauge', '4.5': 'wave',
      '5.1': 'lattice', '5.2': 'bars', '5.3': 'radar', '5.4': 'wave', '5.5': 'gauge', '5.6': 'steps',
      '6.1': 'bars', '6.2': 'wave', '6.3': 'steps', '6.4': 'radar', '6.5': 'gauge',
      '7.1': 'gauge', '7.2': 'bars', '7.3': 'field', '7.4': 'wave', '7.5': 'steps', '7.6': 'bars', '7.7': 'wave',
    }
    const DEMO_STATE_ROWS = [
      ['stage.rows.language', 'L0'],
      ['stage.rows.vocab', '0'],
      ['stage.rows.lexicon', '0'],
      ['stage.rows.encoded', '80'],
      ['stage.rows.reconsolidated', '6'],
      ['stage.rows.meanStrength', '68%'],
      ['stage.rows.sleep', 'sleep'],
      ['stage.rows.lastAction', 'lastAction'],
      ['stage.rows.attachment', 'attachment'],
      ['stage.rows.mode', 'mode'],
    ]
    const DEMO_READINGS2 = [
      ['stage.reading.energy', 97, '#59c3ff'],
      ['stage.reading.safety', 92, '#54d3bc'],
      ['stage.reading.sleep', 24, '#8fa8ff'],
      ['stage.reading.headroom', 99, '#ffb454'],
    ]

    function escHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    }
    function hexToRgbStr(hex) {
      const m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
      if (!m) return '121, 215, 255'
      return parseInt(m[1], 16) + ', ' + parseInt(m[2], 16) + ', ' + parseInt(m[3], 16)
    }
    function demoRowValue(v, t) {
      if (v === 'sleep') return t('stage.val.sleepAwake')
      if (v === 'lastAction') return t('stage.val.lastAction')
      if (v === 'attachment') return t('stage.val.attachment')
      if (v === 'mode') return t('stage.val.mode')
      return v
    }
    // default / DEMO preview must not invent numbers: any numeric value
    // becomes a full-width question mark (mystery, not fake telemetry).
    function demoMaskValue(v) { return /[0-9]/.test(String(v == null ? '' : v)) ? '？' : v }

    const CAPSULE_SVG = `<svg class="cap-svg" viewBox="0 0 460 800" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="fh-capWall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a8fc5" stop-opacity=".16"/><stop offset="34%" stop-color="#0a2a43" stop-opacity=".04"/>
          <stop offset="68%" stop-color="#1a658f" stop-opacity=".12"/><stop offset="100%" stop-color="#041321" stop-opacity=".34"/>
        </linearGradient>
        <linearGradient id="fh-capEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a8e4ff" stop-opacity=".62"/><stop offset="42%" stop-color="#418abc" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#8bdcff" stop-opacity=".52"/>
        </linearGradient>
        <radialGradient id="fh-capFloor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#7fd4ff" stop-opacity=".30"/><stop offset="52%" stop-color="#2873a1" stop-opacity=".16"/>
          <stop offset="100%" stop-color="#04101d" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fh-capLid" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#06111e" stop-opacity=".1"/><stop offset="72%" stop-color="#194a6c" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#71c8f3" stop-opacity=".18"/>
        </radialGradient>
        <linearGradient id="fh-capGloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c7f0ff" stop-opacity=".28"/><stop offset="22%" stop-color="#6ac9ff" stop-opacity=".02"/>
          <stop offset="100%" stop-color="#8cdcff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <ellipse cx="230" cy="716" rx="172" ry="48" fill="url(#fh-capFloor)"/>
      <path d="M66 112 C66 54 394 54 394 112 L394 580 C394 708 66 708 66 580 Z" fill="url(#fh-capWall)" stroke="url(#fh-capEdge)" stroke-width="1.3"/>
      <path d="M88 128 C88 82 372 82 372 128 L372 570 C372 682 88 682 88 570 Z" fill="none" stroke="rgba(125,206,249,.17)" stroke-width="1"/>
      <path d="M110 152 C110 126 350 126 350 152 L350 562 C350 648 110 648 110 562 Z" fill="none" stroke="rgba(129,209,250,.09)" stroke-width="1" stroke-dasharray="2 7"/>
      <ellipse cx="230" cy="93" rx="148" ry="30" fill="url(#fh-capLid)" stroke="rgba(132,212,252,.50)" stroke-width="1.4"/>
      <ellipse cx="230" cy="93" rx="118" ry="22" fill="none" stroke="rgba(130,211,250,.26)" stroke-width="1"/>
      <ellipse cx="230" cy="93" rx="78" ry="14" fill="#061322" fill-opacity=".72" stroke="rgba(140,217,251,.28)" stroke-width="1"/>
      <ellipse cx="230" cy="714" rx="156" ry="39" fill="none" stroke="rgba(128,209,250,.46)" stroke-width="1.5"/>
      <ellipse cx="230" cy="714" rx="119" ry="28" fill="none" stroke="rgba(137,218,252,.28)" stroke-width="1"/>
      <ellipse cx="230" cy="714" rx="78" ry="18" fill="url(#fh-capLid)" stroke="rgba(158,226,255,.33)" stroke-width="1"/>
      <path d="M90 152 C78 280 78 480 92 618" fill="none" stroke="url(#fh-capGloss)" stroke-width="5" stroke-linecap="round" opacity=".72"/>
      <path d="M124 119 C153 107 306 107 336 119" fill="none" stroke="rgba(195,238,255,.48)" stroke-width="1.5" stroke-linecap="round"/>
      <g class="cap-measure" fill="none" stroke="rgba(127,208,250,.34)" stroke-width="1">
        <path d="M37 168h12M37 198h8M37 228h12M37 258h8M37 288h12M37 318h8M37 348h12M37 378h8M37 408h12M37 438h8M37 468h12M37 498h8M37 528h12M37 558h8M37 588h12M37 618h8"/>
        <path d="M423 168h-12M423 198h-8M423 228h-12M423 258h-8M423 288h-12M423 318h-8M423 348h-12M423 378h-8M423 408h-12M423 438h-8M423 468h-12M423 498h-8M423 528h-12M423 558h-8M423 588h-12M423 618h-8"/>
        <path d="M54 132v498M406 132v498" opacity=".40"/>
      </g>
      <g class="cap-corner" fill="none" stroke="rgba(141,220,255,.74)" stroke-width="1.4">
        <path d="M28 158v-32h32M432 158v-32h-32M28 650v32h32M432 650v32h-32"/>
      </g>
      <path d="M133 714h194" stroke="rgba(137,221,255,.22)" stroke-width="1" stroke-dasharray="3 8"/>
      <g class="cap-bars" fill="rgba(130,220,255,.22)">
        <rect x="173" y="748" width="22" height="4"/><rect x="201" y="748" width="34" height="4"/><rect x="241" y="748" width="14" height="4"/><rect x="261" y="748" width="26" height="4"/>
      </g>
    </svg>`

    // Shared dual-video crossfade hook (8 HD dsh-pet clips). Pausing freezes the current frame.
    const PET_ONESHOT = new Set(['wave', 'happy', 'eat'])
    const ROOM_ONESHOT = new Set(['approach_01', 'withdraw_01'])
    const CAMERA_PRESENCE_EMPTY = { visible: false, nearness: '', light: '', motion: false, centered: false, mode: 'none' }
    function petBaseClip(result) {
      const state = result && result.state ? result.state : null
      if (!state) return 'idle'
      const readouts = state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const rows = Array.isArray(readouts.rows) ? readouts.rows : []
      if (rows.some(r => r && r.enum === 'asleep')) return 'sleep'
      const bars = Array.isArray(readouts.bars) ? readouts.bars : []
      const low = bars.find(b => b && typeof b.key === 'string' && /^(energy|stamina|health)$/i.test(b.key) && typeof b.pct === 'number' && b.pct <= 20)
      if (low) return 'uneasy'
      return 'idle'
    }
    function petMemoryMark(state) {
      if (!state || !Array.isArray(state.organs)) return null
      let total = 0
      let seen = false
      for (const organ of state.organs) {
        if (!organ || organ.id !== 'memory_vault' || !Array.isArray(organ.metrics)) continue
        for (const metric of organ.metrics) {
          if (metric && typeof metric.key === 'string' && /(episodic_items|memory_items|episodic_count)$/i.test(metric.key) && typeof metric.value === 'number') { total += metric.value; seen = true }
        }
      }
      return seen ? total : null
    }

    function usePetClips(motionActive, desiredClip, onEnded) {
      const videoARef = useRef(null)
      const videoBRef = useRef(null)
      const [slotClips, setSlotClips] = useState(() => ({ a: desiredClip || 'idle', b: desiredClip || 'idle' }))
      const [activeSlot, setActiveSlot] = useState('a')
      const [pendingSlot, setPendingSlot] = useState(null)
      const loadedClipsRef = useRef({ a: null, b: null })
      const onEndedRef = useRef(onEnded)
      onEndedRef.current = onEnded

      useEffect(() => {
        if (!desiredClip) return
        const current = activeSlot === 'a' ? slotClips.a : slotClips.b
        if (desiredClip === current) return
        const target = activeSlot === 'a' ? 'b' : 'a'
        if (slotClips[target] !== desiredClip) {
          setSlotClips(prev => prev[target] === desiredClip ? prev : Object.assign({}, prev, { [target]: desiredClip }))
          setPendingSlot(target)
          return
        }
        const targetEl = target === 'a' ? videoARef.current : videoBRef.current
        if (targetEl && targetEl.readyState >= 2 && loadedClipsRef.current[target] === desiredClip) {
          const previous = activeSlot === 'a' ? videoARef.current : videoBRef.current
          if (previous) previous.pause()
          try { targetEl.currentTime = 0 } catch (e) {}
          setActiveSlot(target)
          setPendingSlot(null)
          if (motionActive) { const play = targetEl.play(); if (play && typeof play.catch === 'function') play.catch(() => {}) }
        } else if (pendingSlot !== target) {
          setPendingSlot(target)
        }
      }, [desiredClip, activeSlot, slotClips.a, slotClips.b, pendingSlot, motionActive])

      useEffect(() => {
        const va = videoARef.current
        const vb = videoBRef.current
        if (!va || !vb) return
        if (!motionActive) { va.pause(); vb.pause(); return }
        const activeEl = activeSlot === 'a' ? va : vb
        if (activeEl && activeEl.readyState >= 2) { const play = activeEl.play(); if (play && typeof play.catch === 'function') play.catch(() => {}) }
      }, [motionActive, activeSlot, slotClips.a, slotClips.b])

      const onSlotCanPlay = (slot) => {
        const el = slot === 'a' ? videoARef.current : videoBRef.current
        if (!el) return
        // canplay is the only proof this slot has decoded the clip that is in
        // slotClips now. Never trust the old clip's readyState after a src swap:
        // otherwise the first frame of the new shot can be the previous shot's
        // far/near image (a one-frame flash at approach/withdraw handoff).
        loadedClipsRef.current[slot] = slot === 'a' ? slotClips.a : slotClips.b
        if (!motionActive) return
        if (pendingSlot === slot) {
          const previous = activeSlot === 'a' ? videoARef.current : videoBRef.current
          if (previous && previous !== el) previous.pause()
          try { el.currentTime = 0 } catch (e) {}
          const play = el.play(); if (play && typeof play.catch === 'function') play.catch(() => {})
          setActiveSlot(slot)
          setPendingSlot(null)
        } else if (slot === activeSlot && el.readyState >= 2) {
          const play = el.play(); if (play && typeof play.catch === 'function') play.catch(() => {})
        }
      }
      const onSlotEnded = (slot) => {
        if (slot !== activeSlot) return
        const ended = activeSlot === 'a' ? slotClips.a : slotClips.b
        if ((PET_ONESHOT.has(ended) || ROOM_ONESHOT.has(ended)) && typeof onEndedRef.current === 'function') onEndedRef.current(ended)
      }
      return { videoARef, videoBRef, activeSlot, slotClips, onSlotCanPlay, onSlotEnded }
    }

    function NeutralAvatar(props) {
      const label = props.label || '未提供形象素材'
      const nameText = props.name || '？'
      const initial = Array.from(String(nameText).trim())[0] || '？'
      return h('div', { className: 'fh-avatar-void', role: 'img', 'aria-label': label },
        h('div', { className: 'fh-avatar-core', 'aria-hidden': 'true' },
          h('span', { className: 'fh-avatar-initial' }, initial),
          h('small', null, 'NO-SRC')
        ),
        h('div', { className: 'fh-avatar-caption' }, label, h('small', null, nameText))
      )
    }

    function fmtCallClock(seconds) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0))
      const m = Math.floor(total / 60)
      const s = total % 60
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
    }

    // Built-in LOCAL MOCK: off by default. It exercises the UI/state path only;
    // it never claims to be a real provider, an LLM or a voice channel.
    function createCallMockProvider() {
      let active = false
      let session = null
      const timers = new Set()
      const later = (ms, fn) => {
        const id = window.setTimeout(() => { timers.delete(id); if (active) fn() }, ms)
        timers.add(id)
      }
      const emit = (kind, payload) => { if (active && session && typeof session.emit === 'function') session.emit(kind, payload) }
      return {
        id: 'fisharium.call.mock',
        label: 'LOCAL MOCK · 非真实通话/未接大模型',
        contract: 'fisharium.call.v1',
        capabilities: { audioIn: true, audioOut: false, videoIn: false, videoOut: false, text: true, captions: true },
        start(nextSession) {
          if (active) return
          active = true
          session = nextSession
          emit('state', { state: 'connecting' })
          later(260, () => emit('state', { state: 'connected' }))
          later(520, () => emit('caption', { role: 'system', text: 'LOCAL MOCK · 只验证接通/字幕/挂断；不接大模型，也不发送语音。', final: true, ts: Date.now() }))
        },
        stop() {
          active = false
          for (const id of timers) window.clearTimeout(id)
          timers.clear()
          session = null
        },
        sendText(text) {
          if (!active) throw new Error('LOCAL MOCK is not active')
          emit('caption', { role: 'user', text: String(text), final: true, ts: Date.now() })
          later(180, () => emit('caption', { role: 'peer', text: 'LOCAL MOCK · 收到：' + String(text), final: true, ts: Date.now() }))
        },
        setMuted() {},
      }
    }

    function CallView(props) {
      const { t, isZh, callProviders, motionActive, headingRef, onOpenConnect, onBack, onHome, embedded, onLiveSubtitle, compact } = props
      const [selectedId, setSelectedId] = useState(null)
      const [mockOn, setMockOn] = useState(false)
      const mock = useMemo(() => createCallMockProvider(), [])
      const providers = Array.isArray(callProviders) ? callProviders.slice() : []
      const allProviders = mockOn ? providers.concat([mock]) : providers
      const activeProvider = allProviders.find(p => p.id === selectedId) || allProviders[0] || null
      const providerIds = allProviders.map(p => p.id).join('|')
      const caps = activeProvider && activeProvider.capabilities && typeof activeProvider.capabilities === 'object' ? activeProvider.capabilities : {}

      const [phase, setPhase] = useState('idle')
      const [captions, setCaptions] = useState([])
      const [muted, setMuted] = useState(false)
      const [outputMuted, setOutputMuted] = useState(false)
      const [textOpen, setTextOpen] = useState(false)
      const [talking, setTalking] = useState(false)
      const [draft, setDraft] = useState('')
      const [micIssue, setMicIssue] = useState(null)
      const [callError, setCallError] = useState(null)
      const [audioError, setAudioError] = useState(null)
      const [stateDetail, setStateDetail] = useState('')
      const [now, setNow] = useState(0)

      const localStreamRef = useRef(null)
      const sessionRef = useRef(null)
      const generationRef = useRef(0)
      const connectedAtRef = useRef(null)
      const audioCtxRef = useRef(null)
      const remoteAudioRef = useRef(null)
      const remoteUrlRef = useRef(null)
      const outputMutedRef = useRef(false)
      const startingRef = useRef(false)

      const inCall = phase === 'requesting' || phase === 'connecting' || phase === 'connected' || phase === 'speaking' || phase === 'listening'
      const callConnected = phase === 'connected' || phase === 'speaking' || phase === 'listening'
      const canUseText = !!(activeProvider && caps.text === true)
      const canUseAudioIn = !!(activeProvider && caps.audioIn === true)
      const canPushToTalk = !!(activeProvider && caps.audioIn === true && activeProvider.pushToTalk === true && typeof activeProvider.beginTalk === 'function' && typeof activeProvider.endTalk === 'function')
      const isMock = !!(activeProvider && activeProvider.id === 'fisharium.call.mock')

      const cleanupMedia = useCallback(() => {
        const ls = localStreamRef.current
        localStreamRef.current = null
        if (ls && typeof ls.getTracks === 'function') {
          for (const track of ls.getTracks()) { try { track.stop() } catch (e) {} }
        }
        const ac = audioCtxRef.current
        audioCtxRef.current = null
        if (ac && typeof ac.close === 'function' && ac.state !== 'closed') {
          try { const closing = ac.close(); if (closing && typeof closing.catch === 'function') closing.catch(() => {}) } catch (e) {}
        }
        const el = remoteAudioRef.current
        if (el) {
          const remote = el.srcObject
          try { el.pause() } catch (e) {}
          el.srcObject = null
          if (remote && typeof remote.getTracks === 'function') for (const track of remote.getTracks()) { try { track.stop() } catch (e) {} }
          try { if (el.hasAttribute('src')) el.removeAttribute('src'); el.load() } catch (e) {}
        }
        if (remoteUrlRef.current) { try { URL.revokeObjectURL(remoteUrlRef.current) } catch (e) {}; remoteUrlRef.current = null }
      }, [])

      const endCall = useCallback(async (reason, nextPhase, opts) => {
        const options = opts || {}
        const active = sessionRef.current
        sessionRef.current = null
        generationRef.current += 1
        cleanupMedia()
        connectedAtRef.current = null
        outputMutedRef.current = false
        setNow(Date.now())
        setMuted(false)
        setOutputMuted(false)
        setCaptions([])
        setTextOpen(false)
        setTalking(false)
        setDraft('')
        setMicIssue(null)
        if (!options.keepError) setCallError(null)
        setPhase(nextPhase || 'idle')
        if (active && typeof active.provider.stop === 'function' && !options.skipStop) {
          try { const r = active.provider.stop(reason); if (r && typeof r.then === 'function') await r } catch (e) {}
        }
      }, [cleanupMedia])

      const addCaption = useCallback((payload) => {
        if (!payload || typeof payload !== 'object') return
        const role = payload.role === 'user' || payload.role === 'peer' || payload.role === 'system' ? payload.role : null
        if (!role) return
        const raw = typeof payload.text === 'string' ? payload.text.trim().slice(0, 1200) : ''
        const rawEn = typeof payload.textEn === 'string' ? payload.textEn.trim().slice(0, 1200) : ''
        if (!raw) return
        const ts = typeof payload.ts === 'number' && Number.isFinite(payload.ts) ? payload.ts : Date.now()
        setCaptions(prev => {
          const last = prev[prev.length - 1]
          if (last && last.role === role && last.text === raw) return prev
          return prev.concat([{ id: 'cap-' + ts + '-' + prev.length, role, text: raw, textEn: rawEn, final: !!payload.final, ts }]).slice(-24)
        })
      }, [])

      const handleProviderEvent = useCallback((gen, kind, payload) => {
        const current = sessionRef.current
        if (!current || current.gen !== gen) return
        const data = payload && typeof payload === 'object' ? payload : {}
        if (kind === 'state') {
          const next = data.state
          if (next === 'ended') { void endCall('hangup', 'ended', { skipStop: true }); return }
          if (next === 'error') { setCallError(String(data.detail || '通话提供方报告错误')); void endCall('error', 'error', { skipStop: true, keepError: true }); return }
          if (next === 'connecting' || next === 'connected' || next === 'speaking' || next === 'listening') {
            if (next !== 'connecting' && connectedAtRef.current == null) connectedAtRef.current = Date.now()
            setPhase(next)
            if (next === 'connected' || next === 'speaking') setTalking(false)
          }
          if (data.detail) setStateDetail(String(data.detail).slice(0, 180))
        } else if (kind === 'caption') {
          addCaption(data)
        } else if (kind === 'audio') {
          const el = remoteAudioRef.current
          if (!el) return
          try {
            if (data.stream && typeof data.stream === 'object') {
              if (remoteUrlRef.current) { try { URL.revokeObjectURL(remoteUrlRef.current) } catch (e) {}; remoteUrlRef.current = null }
              el.srcObject = data.stream
            } else if (data.blob && typeof data.blob === 'object') {
              if (remoteUrlRef.current) { try { URL.revokeObjectURL(remoteUrlRef.current) } catch (e) {} }
              remoteUrlRef.current = URL.createObjectURL(data.blob)
              el.srcObject = null
              el.src = remoteUrlRef.current
            }
            el.muted = outputMutedRef.current
            const p = el.play && el.play(); if (p && typeof p.catch === 'function') p.catch(err => setAudioError(String(err && err.message || err)))
          } catch (err) { setAudioError(String(err && err.message || err)) }
        } else if (kind === 'error') {
          setCallError(String(data.message || data.code || '通话提供方错误'))
          void endCall('error', 'error', { skipStop: true, keepError: true })
        } else if (kind === 'notice') {
          setCallError(String(data.message || data.text || '通话提示').slice(0, 240))
        }
        // video events are intentionally not rendered in P0 (P1 interface only)
      }, [addCaption, endCall])

      useEffect(() => {
        const s = sessionRef.current
        if (s && !allProviders.some(p => p.id === s.provider.id)) void endCall('switch', 'idle')
      }, [providerIds, endCall])

      useEffect(() => {
        if (!callConnected) return undefined
        if (connectedAtRef.current == null) connectedAtRef.current = Date.now()
        setNow(Date.now())
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [callConnected, phase])

      useEffect(() => {
        const onVisibility = () => { if (document.visibilityState === 'hidden' && sessionRef.current) void endCall('blur', 'idle') }
        const onWindowBlur = () => { if (sessionRef.current) void endCall('blur', 'idle') }
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('blur', onWindowBlur)
        return () => {
          document.removeEventListener('visibilitychange', onVisibility)
          window.removeEventListener('blur', onWindowBlur)
          if (sessionRef.current) void endCall('unmount', 'idle')
        }
      }, [endCall])

      useEffect(() => {
        outputMutedRef.current = outputMuted
        if (remoteAudioRef.current) remoteAudioRef.current.muted = outputMuted
      }, [outputMuted])

      useEffect(() => {
        if (!embedded || typeof onLiveSubtitle !== 'function') return
        if (!inCall) { onLiveSubtitle(null); return }
        const last = captions.length ? captions[captions.length - 1] : null
        onLiveSubtitle({ active: true, connected: callConnected, phase, text: last ? last.text : '', textEn: last ? (last.textEn || '') : '', role: last ? last.role : '', ts: last ? last.ts : 0 })
      }, [embedded, inCall, captions, onLiveSubtitle, phase])

      const startCall = useCallback(async () => {
        const provider = activeProvider
        if (!provider || startingRef.current || sessionRef.current) return
        startingRef.current = true
        const gen = ++generationRef.current
        setCaptions([])
        setCallError(null)
        setAudioError(null)
        setStateDetail('')
        setMicIssue(null)
        setMuted(false)
        setTalking(false)
        setOutputMuted(false)
        outputMutedRef.current = false
        connectedAtRef.current = null
        setNow(Date.now())
        setPhase('requesting')
        let stream = null
        let issue = null
        const provCaps = provider.capabilities && typeof provider.capabilities === 'object' ? provider.capabilities : {}
        const manualMic = provider.pushToTalk === true && typeof provider.beginTalk === 'function' && typeof provider.endTalk === 'function'
        if (provCaps.audioIn === true && !manualMic) {
          try {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
              const err = new Error('getUserMedia unavailable'); err.name = 'NotSupportedError'; throw err
            }
            stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          } catch (err) {
            const name = err && err.name ? String(err.name) : ''
            issue = (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') ? 'permission_denied'
              : (name === 'NotFoundError' || name === 'DevicesNotFoundError') ? 'no_device'
                : (name === 'NotReadableError' || name === 'TrackStartError') ? 'unreadable' : 'unsupported'
            setMicIssue(issue)
          }
        }
        if (gen !== generationRef.current) { if (stream) for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }; startingRef.current = false; return }
        if (issue && provCaps.text !== true) {
          setCallError(t('call.mic.' + issue))
          setPhase('error')
          startingRef.current = false
          return
        }
        if (stream) {
          localStreamRef.current = stream
          for (const track of stream.getAudioTracks()) track.enabled = true
        }
        try {
          const AC = window.AudioContext || window.webkitAudioContext
          if (AC) { audioCtxRef.current = new AC(); if (audioCtxRef.current.state === 'suspended' && audioCtxRef.current.resume) audioCtxRef.current.resume().catch(() => {}) }
        } catch (e) { audioCtxRef.current = null }
        const abort = typeof AbortController === 'function' ? new AbortController() : null
        const session = {
          callId: 'fhc-' + Date.now(),
          signal: abort ? abort.signal : undefined,
          localAudioStream: stream || undefined,
          emit: (kind, payload) => handleProviderEvent(gen, kind, payload),
        }
        sessionRef.current = { gen, provider, session, abort }
        setPhase('connecting')
        try {
          const ret = provider.start(session)
          if (ret && typeof ret.then === 'function') await ret
        } catch (err) {
          if (gen === generationRef.current) {
            setCallError(String(err && err.message || err))
            await endCall('error', 'error', { skipStop: true, keepError: true })
          }
        }
        startingRef.current = false
      }, [activeProvider, endCall, handleProviderEvent, t])

      const chooseProvider = (id) => {
        if (!id) return
        if (activeProvider && id === activeProvider.id) return
        if (sessionRef.current) void endCall('switch', 'idle')
        setSelectedId(id)
      }

      const toggleMute = () => {
        const next = !muted
        setMuted(next)
        const stream = localStreamRef.current
        if (stream) for (const track of stream.getAudioTracks()) track.enabled = !next
        const active = sessionRef.current
        if (active && typeof active.provider.setMuted === 'function') {
          try { const r = active.provider.setMuted(next); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {}
        }
      }

      const toggleOutputMute = () => {
        const next = !outputMuted
        outputMutedRef.current = next
        setOutputMuted(next)
        if (remoteAudioRef.current) remoteAudioRef.current.muted = next
      }

      const sendText = async () => {
        const text = draft.trim()
        const active = sessionRef.current
        if (!text || !active || !canUseText || !callConnected) return
        if (typeof active.provider.sendText !== 'function') { setCallError('CallProvider 未实现 sendText'); return }
        addCaption({ role: 'user', text, final: true, ts: Date.now() })
        setDraft('')
        try { const r = active.provider.sendText(text); if (r && typeof r.catch === 'function') r.catch(err => setCallError(String(err && err.message || err))) } catch (err) { setCallError(String(err && err.message || err)) }
      }

      const beginTalk = () => {
        const active = sessionRef.current
        if (!active || !canPushToTalk || talking || !callConnected || phase !== 'connected') return
        setCallError(null)
        setTalking(true)
        try {
          const r = active.provider.beginTalk()
          if (r && typeof r.catch === 'function') r.catch(err => {
            if (sessionRef.current === active) {
              setTalking(false)
              setCallError(String(err && err.message || err))
            }
          })
        } catch (err) {
          setTalking(false)
          setCallError(String(err && err.message || err))
        }
      }
      const finishTalk = () => {
        const active = sessionRef.current
        if (!talking) return
        setTalking(false)
        if (!active) return
        try {
          const r = active.provider.endTalk()
          if (r && typeof r.catch === 'function') r.catch(err => setCallError(String(err && err.message || err)))
        } catch (err) { setCallError(String(err && err.message || err)) }
      }
      const toggleTalk = () => { if (talking) finishTalk(); else beginTalk() }

      const petDesired = phase === 'speaking' ? 'wave' : phase === 'listening' ? 'seek' : 'idle'
      const pet = usePetClips(!embedded && motionActive && !!activeProvider && inCall, petDesired)

      let statusLabel = 'IDLE'
      if (!activeProvider) statusLabel = 'DISABLED'
      else if (micIssue) statusLabel = micIssue === 'permission_denied' ? 'DENIED' : micIssue === 'no_device' ? 'NO MIC' : micIssue === 'unreadable' ? 'MIC BUSY' : 'NO MIC API'
      else if (phase === 'requesting' || phase === 'connecting') statusLabel = 'CONNECTING'
      else if (phase === 'connected' || phase === 'speaking' || phase === 'listening') statusLabel = muted ? 'MUTED' : 'LIVE'
      else if (phase === 'error') statusLabel = 'ERROR'
      else if (phase === 'ended') statusLabel = 'ENDED'
      const seconds = connectedAtRef.current != null ? Math.max(0, Math.floor((now - connectedAtRef.current) / 1000)) : 0
      const shownCaptions = captions.slice(-3)
      const micMessage = micIssue ? t('call.mic.' + micIssue) : ''
      const providerLabel = activeProvider ? (activeProvider.label || activeProvider.id) : t('call.noProvider')
      const detailText = stateDetail ? String(stateDetail) : ''
      const timerLabel = callConnected ? fmtCallClock(seconds) : '00:00'
      const primaryLabel = inCall ? t('call.hangup') : t('call.start')
      const canPrimary = !!activeProvider && !(phase === 'requesting') && !(phase === 'connecting')
      const compactCall = !!compact
      const compactProvider = compactCall ? String(providerLabel).split(/[·（(]/)[0].trim() : providerLabel
      const textToggleLabel = compactCall ? (textOpen ? (isZh ? '收起' : 'Hide') : (isZh ? '文字' : 'Text')) : (textOpen ? t('call.textClose') : t('call.textOpen'))
      const textPlaceholder = compactCall ? (isZh ? '说点什么…' : 'Say something…') : t('call.textPlaceholder')
      const outputToggleLabel = compactCall ? (isZh ? (outputMuted ? '开声' : '静音') : (outputMuted ? 'Sound' : 'Mute')) : (outputMuted ? t('call.outputUnmute') : t('call.outputMute'))
      const talkLabel = talking ? t('call.talkStop') : t('call.talk')
      const talkAria = talking ? (isZh ? '说完并发送' : 'Done speaking, send') : (isZh ? '点击说话' : 'Speak now')
      const talkDisabled = !canPushToTalk || !callConnected || (!talking && phase !== 'connected')

      if (embedded) {
        return h('div', { className: 'fh-stage-call' + (inCall ? ' is-live' : '') + (activeProvider ? ' has-provider' : ' no-provider'), 'data-phase': statusLabel.toLowerCase().replace(/\s+/g, '-'), role: 'region', 'aria-label': t('call.title') },
          h('div', { className: 'fh-stage-call-top' },
            h('span', { className: 'fh-stage-call-kicker' }, 'CALL'),
            activeProvider && !compactCall ? h('span', { className: 'fh-stage-call-mode' }, canUseAudioIn ? 'VOICE' : 'TEXT') : null,
            h('b', { className: 'fh-stage-call-provider' }, compactProvider),
            h('span', { className: 'fh-call-status', 'data-phase': statusLabel.toLowerCase().replace(/\s+/g, '-') }, statusLabel),
            h('span', { className: 'fh-stage-call-timer', 'aria-label': t('call.timer') }, timerLabel),
            allProviders.length > 1 ? h('select', { className: 'fh-stage-call-select', 'aria-label': t('call.provider.choose'), value: activeProvider ? activeProvider.id : '', onChange: e => chooseProvider(e.target.value) }, allProviders.map(p => h('option', { key: p.id, value: p.id }, p.label || p.id))) : null,
            (providers.length === 0 || mockOn) ? h('label', { className: 'fh-stage-call-mock' }, h('input', { type: 'checkbox', checked: mockOn, onChange: e => setMockOn(e.target.checked) }), h('span', null, t('call.mockShort'))) : null
          ),
          micMessage ? h('div', { className: 'fh-call-alert is-mic', role: 'alert' }, h('span', null, micMessage), canUseText ? h('em', null, t('call.mic.textFallback')) : null) : null,
          callError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('span', null, callError)) : null,
          audioError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('span', null, audioError)) : null,
          !activeProvider ? h('p', { className: 'fh-stage-call-empty' }, t('call.noProviderHint'), h('button', { type: 'button', className: 'fh-stage-call-link', onClick: onOpenConnect }, t('call.openConnect'))) : null,
          h('div', { className: 'fh-stage-call-controls' },
            h('button', { type: 'button', className: 'fh-call-mainbtn' + (inCall ? ' is-hangup' : ''), disabled: !activeProvider || phase === 'requesting' || phase === 'connecting', onClick: () => { if (inCall) void endCall('hangup', 'idle'); else void startCall() } }, primaryLabel),
            canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (talking ? ' is-on is-talking' : ''), disabled: talkDisabled, 'aria-pressed': talking, 'aria-label': talkAria, title: talkAria, onClick: toggleTalk }, talkLabel) : null,
            canUseAudioIn && !canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (muted ? ' is-on' : ''), disabled: !localStreamRef.current || !inCall, 'aria-pressed': muted, onClick: toggleMute }, muted ? t('call.unmute') : t('call.mute')) : null,
            caps.audioOut === true ? h('button', { type: 'button', className: 'fh-call-btn' + (outputMuted ? ' is-on' : ''), disabled: !inCall, 'aria-pressed': outputMuted, 'aria-label': outputMuted ? t('call.outputUnmute') : t('call.outputMute'), title: outputMuted ? t('call.outputUnmute') : t('call.outputMute'), onClick: toggleOutputMute }, outputToggleLabel) : null,
            canUseText ? h('button', { type: 'button', className: 'fh-call-btn' + (textOpen ? ' is-on' : ''), disabled: !inCall, 'aria-expanded': textOpen, 'aria-label': textOpen ? t('call.textClose') : t('call.textOpen'), title: textOpen ? t('call.textClose') : t('call.textOpen'), onClick: () => setTextOpen(v => !v) }, textToggleLabel) : null,
            compactCall ? null : h('span', { className: 'fh-stage-call-privacy' }, t('call.privacy'))
          ),
          canUseText && textOpen ? h('form', { className: 'fh-stage-call-form', onSubmit: e => { e.preventDefault(); void sendText() } },
            h('label', { htmlFor: 'fhStageCallTextInput', className: 'fh-sr' }, t('call.textInput')),
            h('input', { id: 'fhStageCallTextInput', type: 'text', value: draft, onChange: e => setDraft(e.target.value), placeholder: textPlaceholder, disabled: !callConnected, maxLength: 500, autoComplete: 'off' }),
            h('button', { type: 'submit', className: 'fh-btn', disabled: !callConnected || !draft.trim() }, t('call.send'))
          ) : null,
          h('audio', { ref: remoteAudioRef, className: 'fh-call-remote-audio', muted: outputMuted, playsInline: true })
        )
      }

      const peerNode = activeProvider
        ? h('div', { className: 'fh-call-peer' + (callConnected ? ' is-live' : ''), 'data-state': phase },
            h('video', { ref: pet.videoARef, className: 'fh-call-vid' + (pet.activeSlot === 'a' ? ' on' : ''), src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', tabIndex: -1, 'aria-hidden': 'true', onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
            h('video', { ref: pet.videoBRef, className: 'fh-call-vid' + (pet.activeSlot === 'b' ? ' on' : ''), src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', tabIndex: -1, 'aria-hidden': 'true', onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') }),
            h('div', { className: 'fh-call-peer-tag' }, isMock ? 'LOCAL MOCK · 非真实通话' : t('call.peerLabel')),
            h('div', { className: 'fh-call-peer-state' }, callConnected ? t('call.connected') : t('call.standby')),
            h('div', { className: 'fh-call-captions', role: 'log', 'aria-live': 'polite', 'aria-label': t('call.captions') },
              shownCaptions.length ? shownCaptions.map((c, i) => h('p', { key: c.id, className: 'fh-call-cap is-' + c.role + (i === shownCaptions.length - 1 ? ' is-last' : '') }, h('span', null, t('call.role.' + c.role) + '  '), c.text)) : h('p', { className: 'fh-call-cap is-empty' }, t('call.noCaptions'))
            )
          )
        : h('div', { className: 'fh-call-peer is-empty', role: 'status' },
            h('div', { className: 'fh-call-empty-mark', 'aria-hidden': 'true' }, 'NO PROVIDER'),
            h('b', null, t('call.noProvider')),
            h('p', null, t('call.noProviderHint')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onOpenConnect }, t('call.openConnect'))
          )

      return h('section', { className: 'fh-detail fh-call-view' },
        h('header', { className: 'fh-dhead' },
          h('div', { className: 'fh-dhead-main' },
            h('p', { className: 'fh-kicker' }, h('span', { className: 'fh-code' }, 'CALL'), t('call.kicker')),
            h('h1', { className: 'fh-dtitle', tabIndex: -1, ref: headingRef }, t('call.title')),
            h('p', { className: 'fh-dsub' }, t('call.subtitle'))
          ),
          h('div', { className: 'fh-dactions' },
            h('button', { type: 'button', className: 'fh-btn fh-btn-primary', onClick: onBack }, t('action.back')),
            h('button', { type: 'button', className: 'fh-btn', onClick: onHome }, t('action.home'))
          )
        ),
        h('div', { className: 'fh-call-headline' },
          h('div', { className: 'fh-call-source' }, h('span', null, t('call.source')), h('b', null, providerLabel)),
          h('span', { className: 'fh-call-status', 'data-phase': statusLabel.toLowerCase().replace(/\s+/g, '-') }, statusLabel),
          h('span', { className: 'fh-call-timer', 'aria-label': t('call.timer') }, timerLabel)
        ),
        h('div', { className: 'fh-call-tools' },
          allProviders.length > 1 ? h('label', { className: 'fh-call-picker' }, h('span', null, t('call.provider.choose')),
            h('select', { value: activeProvider ? activeProvider.id : '', onChange: e => chooseProvider(e.target.value), 'aria-label': t('call.provider.choose') },
              allProviders.map(p => h('option', { key: p.id, value: p.id }, p.label || p.id))
            )
          ) : null,
          h('label', { className: 'fh-call-mock' },
            h('input', { type: 'checkbox', checked: mockOn, onChange: e => setMockOn(e.target.checked) }),
            h('span', null, t('call.mockEnable'))
          )
        ),
        h('div', { className: 'fh-call-stage' },
          peerNode,
          h('audio', { ref: remoteAudioRef, className: 'fh-call-remote-audio', muted: outputMuted, playsInline: true })
        ),
        detailText ? h('p', { className: 'fh-call-detail' }, detailText) : null,
        micMessage ? h('div', { className: 'fh-call-alert is-mic', role: 'alert' }, h('b', null, t('call.mic.title')), h('span', null, micMessage), canUseText ? h('em', null, t('call.mic.textFallback')) : null) : null,
        callError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('b', null, t('call.error')), h('span', null, callError)) : null,
        audioError ? h('div', { className: 'fh-call-alert', role: 'alert' }, h('b', null, t('call.audioError')), h('span', null, audioError)) : null,
        h('div', { className: 'fh-call-controls' },
          h('button', { type: 'button', className: 'fh-call-mainbtn' + (inCall ? ' is-hangup' : ''), disabled: !activeProvider || (phase === 'requesting') || (phase === 'connecting'), onClick: () => { if (inCall) void endCall('hangup', 'idle'); else void startCall() } }, primaryLabel),
          canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (talking ? ' is-on is-talking' : ''), disabled: talkDisabled, 'aria-pressed': talking, 'aria-label': talkAria, title: talkAria, onClick: toggleTalk }, talkLabel) : null,
          canUseAudioIn && !canPushToTalk ? h('button', { type: 'button', className: 'fh-call-btn' + (muted ? ' is-on' : ''), disabled: !localStreamRef.current || !inCall, 'aria-pressed': muted, onClick: toggleMute }, muted ? t('call.unmute') : t('call.mute')) : null,
          h('button', { type: 'button', className: 'fh-call-btn' + (outputMuted ? ' is-on' : ''), disabled: !inCall, 'aria-pressed': outputMuted, onClick: toggleOutputMute }, outputMuted ? t('call.outputUnmute') : t('call.outputMute')),
          canUseText ? h('button', { type: 'button', className: 'fh-call-btn' + (textOpen ? ' is-on' : ''), disabled: !inCall, 'aria-expanded': textOpen, onClick: () => setTextOpen(v => !v) }, textOpen ? t('call.textClose') : t('call.textOpen')) : null,
          h('span', { className: 'fh-call-privacy' }, canPushToTalk ? t('call.privacyTalk') : t('call.privacy'))
        ),
        canUseText && textOpen ? h('form', { className: 'fh-call-textform', onSubmit: e => { e.preventDefault(); void sendText() } },
          h('label', { htmlFor: 'fhCallTextInput', className: 'fh-sr' }, t('call.textInput')),
          h('input', { id: 'fhCallTextInput', type: 'text', value: draft, onChange: e => setDraft(e.target.value), placeholder: t('call.textPlaceholder'), disabled: !callConnected, maxLength: 500, autoComplete: 'off' }),
          h('button', { type: 'submit', className: 'fh-btn', disabled: !callConnected || !draft.trim() }, t('call.send')),
          h('p', null, t('call.textHint'))
        ) : null,
        h('div', { className: 'fh-call-note' },
          h('span', null, t('call.boundary')),
          h('span', null, t('call.noProvider') + ' ⇢ ' + t('call.noProviderHint'))
        )
      )
    }
    function dynVal(metric) {
      return fmtNumber(metric.value) + (metric.unit ? metric.unit : '')
    }
    function dynStatusName(part, t) {
      if (!part.status) return t('dyn.statusReported')
      const key = 'status.' + part.status
      const value = t(key)
      return value === key ? part.status : value
    }
    function dynRange(status) { return status || 'reported' }
    function dynSeriesFor(state, partId) {
      const series = state && state.history && Array.isArray(state.history.series) ? state.history.series : []
      return series.filter(s => s && s.target_id === partId && Array.isArray(s.points) && s.points.length >= 2)
    }
    function dynStatusBadge(props) {
      const { part, t } = props
      return h('span', { className: 'dyn-status', 'data-status': dynRange(part.status) }, dynStatusName(part, t))
    }
    function DynSparkline(props) {
      const points = props.points
      if (!Array.isArray(points) || points.length < 2) return null
      let min = Infinity
      let max = -Infinity
      for (const p of points) { if (p[1] < min) min = p[1]; if (p[1] > max) max = p[1] }
      const span = max - min || 1
      const coords = points.map((p, i) => (i / (points.length - 1) * 100).toFixed(2) + ',' + (37 - ((p[1] - min) / span) * 31).toFixed(2)).join(' ')
      return h('svg', { className: 'dyn-spark', viewBox: '0 0 100 40', preserveAspectRatio: 'none', role: 'img', 'aria-label': props.label || 'trend' },
        h('line', { x1: 0, y1: 37, x2: 100, y2: 37, className: 'dyn-spark-axis' }),
        h('polyline', { points: coords, className: 'dyn-spark-line', vectorEffect: 'non-scaling-stroke' })
      )
    }
    function DynGauge(props) {
      const metric = props.metric
      const pct = Math.max(0, Math.min(100, metric.value))
      return h('div', { className: 'dyn-gauge', role: 'img', 'aria-label': metric.label + ' ' + dynVal(metric) },
        h('div', { className: 'dyn-gauge-cells', 'aria-hidden': 'true' }, Array.from({ length: 24 }, (_, i) => h('i', { key: i, className: i < Math.round(pct / 100 * 24) ? 'on' : '' }))),
        h('b', { className: 'dyn-gauge-value' }, dynVal(metric))
      )
    }
    function DynBars(props) {
      const list = Array.isArray(props.metrics) ? props.metrics.slice(0, 4) : []
      if (list.length < 2) return null
      let max = 1
      for (const m of list) max = Math.max(max, Math.abs(m.value))
      return h('div', { className: 'dyn-bars' }, list.map(m => h('div', { key: m.key, className: 'dyn-bar-row' },
        h('span', { className: 'dyn-bar-label' }, m.label),
        h('i', { className: 'dyn-bar-track' }, h('b', { style: { width: (Math.abs(m.value) / max * 100).toFixed(1) + '%' } })),
        h('em', { className: 'dyn-bar-value' }, dynVal(m))
      )))
    }
    function DynMetricList(props) {
      const list = Array.isArray(props.metrics) ? props.metrics.slice(0, props.limit || 3) : []
      if (!list.length) return h('p', { className: 'dyn-muted' }, props.t('dyn.noMetrics'))
      return h('dl', { className: 'dyn-metrics' }, list.map(m => h('div', { key: m.key },
        h('dt', null, m.label),
        h('dd', null, dynVal(m))
      )))
    }
    function DynamicPartCard(props) {
      const { part, state, t, onOpen } = props
      const hint = part.viz_hint || 'metric_only'
      const metrics = Array.isArray(part.metrics) ? part.metrics : []
      const series = dynSeriesFor(state, part.id)
      let viz = null
      let degrade = ''
      if (hint === 'sparkline' && series.length) viz = h(DynSparkline, { points: series[0].points, label: part.label + ' · ' + series[0].metric_key })
      else if (hint === 'gauge_pct' && metrics.some(m => m.unit === '%' && m.value >= 0 && m.value <= 100)) viz = h(DynGauge, { metric: metrics.find(m => m.unit === '%' && m.value >= 0 && m.value <= 100) })
      else if (hint === 'bars' && metrics.length >= 2) viz = h(DynBars, { metrics })
      else if (hint === 'counter' && metrics.length) viz = h('div', { className: 'dyn-counter' }, h('b', null, fmtNumber(metrics[0].value)), h('span', null, metrics[0].unit || ''), h('small', null, metrics[0].label))
      else if (hint === 'badge') viz = h('div', { className: 'dyn-badge-big' }, dynStatusName(part, t))
      else viz = h(DynMetricList, { metrics, t, limit: 3 })
      if (hint === 'sparkline' && !series.length) degrade = t('dyn.noTrend')
      else if (hint === 'gauge_pct' && !metrics.some(m => m.unit === '%' && m.value >= 0 && m.value <= 100)) degrade = t('dyn.noPct')
      else if (hint === 'bars' && metrics.length < 2) degrade = t('dyn.noBars')
      if (hint !== 'metric_only' && hint !== 'badge' && degrade) viz = h(DynMetricList, { metrics, t, limit: 2 })
      return h('article', { className: 'dyn-card', 'data-viz': hint },
        h('div', { className: 'dyn-card-head' }, h('span', { className: 'dyn-card-code' }, part.short_code || part.id.slice(0, 4).toUpperCase()), dynStatusBadge({ part, t })),
        h('h3', { className: 'dyn-card-title' }, h('button', { type: 'button', className: 'dyn-card-open', onClick: () => onOpen(part.id) }, part.label)),
        h('p', { className: 'dyn-card-id' }, part.id),
        viz,
        degrade ? h('p', { className: 'dyn-degrade' }, degrade) : null,
        hint !== 'metric_only' && hint !== 'badge' && !degrade ? h(DynMetricList, { metrics, t, limit: 2 }) : null
      )
    }
    function DynamicPartDetail(props) {
      const { part, state, t, onBack } = props
      const metrics = Array.isArray(part.metrics) ? part.metrics : []
      const series = dynSeriesFor(state, part.id)
      const group = state.anatomy.groups.find(g => g.id === part.group_id)
      return h('section', { className: 'dyn-detail', 'aria-label': t('dyn.detail') },
        h('div', { className: 'dyn-detail-top' },
          h('button', { type: 'button', className: 'dyn-back', onClick: onBack }, '← ' + t('dyn.back')),
          dynStatusBadge({ part, t })
        ),
        h('p', { className: 'dyn-kicker' }, t('dyn.detail') + ' / ' + (group ? group.label : part.group_id)),
        h('h2', { className: 'dyn-detail-title' }, part.label, h('span', { className: 'dyn-detail-code' }, part.short_code || '')),
        h('p', { className: 'dyn-detail-id' }, part.id + ' · ' + part.group_id),
        h('div', { className: 'dyn-detail-grid' },
          h('section', { className: 'dyn-panel' },
            h('h3', null, t('dyn.metrics')),
            metrics.length ? h('dl', { className: 'dyn-detail-metrics' }, metrics.map(m => h('div', { key: m.key },
              h('dt', null, m.label),
              h('dd', null, dynVal(m)),
              m.source || m.updated_at ? h('small', null, [m.source, m.updated_at].filter(Boolean).join(' · ')) : null
            ))) : h('p', { className: 'dyn-muted' }, t('dyn.noMetrics'))
          ),
          h('section', { className: 'dyn-panel' },
            h('h3', null, t('dyn.history')),
            series.length ? series.slice(0, 6).map(s => h('div', { key: s.metric_key + '-' + s.points.length, className: 'dyn-history-item' },
              h('span', { className: 'dyn-history-key' }, s.metric_key),
              h(DynSparkline, { points: s.points, label: s.metric_key + ' history' }),
              h('small', null, s.points.length + ' points')
            )) : h('p', { className: 'dyn-muted' }, t('dyn.noTrend'))
          )
        ),
        h('p', { className: 'dyn-detail-meta' }, [part.source || state.source.label, part.updated_at].filter(Boolean).join(' · '))
      )
    }
    function DynamicAnatomyView(props) {
      const { t, isZh, state, headingRef, onOpenConnect, result, callProviders } = props
      const groups = state.anatomy.groups || []
      const parts = state.anatomy.parts || []
      const [groupId, setGroupId] = useState(groups[0] ? groups[0].id : null)
      const [partId, setPartId] = useState(null)
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      useEffect(() => {
        setGroupId(groups[0] ? groups[0].id : null)
        setPartId(null)
        setLiveSubtitle(null)
      }, [state])
      const activeGroup = groups.find(g => g.id === groupId) || groups[0] || null
      const groupParts = activeGroup ? parts.filter(p => p.group_id === activeGroup.id) : parts
      const activePart = partId ? parts.find(p => p.id === partId) || null : null
      const summary = state.overview || {}
      const readouts = state.readouts || {}
      const strip = Array.isArray(summary.strip) ? summary.strip : []
      const kpis = Array.isArray(summary.kpis) ? summary.kpis : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows : []
      const isSample = state.source && (state.source.kind === 'demo' || state.source.kind === 'fixture' || state.source.kind === 'replay')
      const sourceLine = isSample ? t('source.demo', { label: state.source.label }) : t('source.adapter', { label: state.source.label })
      const title = state.brand && state.brand.title ? state.brand.title : state.fish.name
      const sub = state.brand && state.brand.subtitle ? state.brand.subtitle : state.fish.name
      const groupsClass = groups.length >= 6 ? 'dyn-groups is-scroll' : 'dyn-groups is-few'
      const gridClass = groupParts.length <= 2 ? 'is-wide' : groupParts.length <= 6 ? 'is-three' : 'is-compact'
      const liveCaption = liveSubtitle && liveSubtitle.active ? liveSubtitle.text : ''
      return h('section', { className: 'dyn-root', 'aria-label': t('dyn.kicker') },
        h('div', { className: 'dyn-head' },
          h('div', { className: 'dyn-head-main' },
            h('p', { className: 'dyn-kicker' }, 'FISHARIUM / ' + t('dyn.kicker')),
            h('h1', { className: 'dyn-title', tabIndex: -1, ref: headingRef }, title),
            h('p', { className: 'dyn-sub' }, (state.brand && state.brand.observer_label ? state.brand.observer_label + ' · ' : '') + sub + ' · ' + state.fish.name)
          ),
          h('div', { className: 'dyn-head-meta' },
            h('span', { className: 'dyn-source' + (isSample ? ' is-sample' : '') }, sourceLine),
            h('span', { className: 'dyn-count' }, groups.length + ' groups / ' + parts.length + ' parts')
          )
        ),
        strip.length ? h('div', { className: 'dyn-strip' }, strip.map(s => h('span', { key: s.key }, s.label, h('b', null, fmtNumber(s.value) + (s.unit || ''))))) : null,
        (kpis.length || bars.length || rows.length) ? h('div', { className: 'dyn-summary' },
          kpis.length ? h('section', { className: 'dyn-kpi-row' }, kpis.map(k => h('div', { key: k.key, className: 'dyn-kpi' }, h('span', null, k.label), h('b', null, fmtNumber(k.value) + (k.unit || ''))))) : null,
          bars.length ? h('section', { className: 'dyn-readout-bars' }, bars.map(b => h('div', { key: b.key, className: 'dyn-readout-bar' }, h('span', null, b.label), h('i', null, h('b', { style: { width: Math.max(0, Math.min(100, b.pct)) + '%' } })), h('em', null, fmtNumber(b.pct) + '%')))) : null,
          rows.length ? h('section', { className: 'dyn-readout-rows' }, rows.map(r => h('div', { key: r.key }, h('span', null, r.label), h('b', null, r.enum !== undefined ? (t('status.' + r.enum) === 'status.' + r.enum ? r.enum : t('status.' + r.enum)) : fmtNumber(r.value) + (r.unit || ''))))) : null
        ) : null,
        activePart ? h(DynamicPartDetail, { part: activePart, state, t, onBack: () => setPartId(null) }) : h('section', { className: 'dyn-group' },
          groups.length > 1 ? h('nav', { className: groupsClass, 'aria-label': t('dyn.groupsAria') }, groups.map(g => h('button', { key: g.id, type: 'button', className: 'dyn-group-tab', 'aria-pressed': activeGroup && g.id === activeGroup.id, onClick: () => { setGroupId(g.id); setPartId(null) } }, h('small', null, g.short_code), h('span', null, g.label)))) : null,
          h('div', { className: 'dyn-group-head' },
            h('h2', null, activeGroup ? activeGroup.label : t('dyn.noGroup')),
            h('span', null, t('dyn.partsCount', { n: groupParts.length })),
            activeGroup ? h('small', null, activeGroup.short_code) : null
          ),
          groupParts.length ? h('div', { className: 'dyn-grid ' + gridClass + (groupParts.length <= 2 ? ' two' : '') }, groupParts.map(p => h(DynamicPartCard, { key: p.id, part: p, state, t, onOpen: setPartId }))) : h('div', { className: 'dyn-empty' }, h('b', null, t('dyn.noParts')), h('p', null, t('dyn.noPartsHint'))),
          liveCaption ? h('p', { className: 'dyn-live-sub', 'aria-live': 'polite' }, liveCaption) : null,
          result && Array.isArray(result.warnings) && result.warnings.length ? h('p', { className: 'dyn-warn' }, t('dyn.warnings') + ' · ' + result.warnings.slice(0, 2).join(' · ')) : null
        ),
        !props.readOnly && h(CallView, { embedded: true, t, isZh, callProviders: callProviders || [], motionActive: false, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
      )
    }

    // 0.17 · reference-replica Room HUD. The background and the big fish are the
    // two free elements; the overlay is a 1080×563-equivalent scene.
    // Optional, local-only navigation. No device controls are exposed to this reducer.
function makeNavigator(send) {
  let pose = '',
    since = 0,
    last = -Infinity,
    cool = 0,
    x = 0,
    y = 0,
    sx = 0,
    sy = 0,
    hx = 0,
    hy = 0,
    still = 0,
    done = false
  return (hand, time) => {
    if (!hand || !Number.isFinite(hand.x) || !Number.isFinite(hand.y) || time - last > 235) {
      pose = ''
      done = false
      send('lost')
    }
    if (!hand || !Number.isFinite(hand.x) || !Number.isFinite(hand.y)) return
    last = time
    const p = hand.pose
    if (p !== pose) {
      pose = p
      since = time
      sx = hand.x
      sy = hand.y
      hx = hand.x
      hy = hand.y
      still = time
      done = false
    }
    if (time < cool || done) return
    const age = time - since
    function fire(action) {
      send(action)
      cool = time + 590
      done = true
    }
    if (p === 'point') {
      if (age === 0) {
        x = sx
        y = sy
      }
      x += (hand.x - x) * 0.42
      y += (hand.y - y) * 0.42
      send('aim', x, y)
      return
    }
    if (p === 'fist' && age >= 360) fire('back')
    if (p === 'palm') {
      // A swipe is a displacement from where this palm pose began. It stays
      // available even after a pause; holding a still palm charges DIVE, but
      // any real hand movement restarts that stillness timer so a slow start
      // never steals the swipe window.
      if (Math.hypot(hand.x - hx, hand.y - hy) > 0.045) {
        hx = hand.x
        hy = hand.y
        still = time
      }
      const dx = hand.x - sx,
        dy = hand.y - sy
      if (Math.abs(dx) > 0.15 && Math.abs(dy) < 0.19) fire(dx > 0 ? 'next' : 'prev')
      else if (time - still >= 900) fire('dive')
      else send('charge', (time - still) / 900)
    }
  }
}

function hasReadings(linked, organs) {
  return linked.some((link) => organs.some((o) => o.id === link.id && o.status !== 'locked'))
}

function navigationTag(tag, connected) {
  return connected ? tag : '未接入 · ' + tag.slice(0, 22)
}

function Pelagic({ result, blocked, reduced, newbornT, tidal, isZh, t }) {
  const ref = useRef(null),
    engine = useRef(null),
    state = useRef(result),
    btn = useRef(null)
  state.current = result
  const [guide, show] = useState(false)
  const groups = useRef(null)
  const dynamic = result.state?.anatomy?.mode === 'dynamic'
  useEffect(() => {
    const ctl = mountPelagic(ref.current, state, btn, reduced, groups)
    engine.current = ctl
    return () => ctl.dispose()
  }, [])
  useEffect(() => engine.current.setReduced(reduced), [reduced])
  useEffect(() => {
    if (blocked) {
      show(false)
      engine.current.close()
    }
  }, [blocked])
  useEffect(() => {
    function key(e) {
      if (
        blocked || engine.current?.inLens() || groups.current?.open ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest?.('input,textarea,select,[contenteditable=true]')
      )
        return
      if (guide) {
        if (e.key === 'Escape') {
          e.preventDefault()
          show(false)
        }
        return
      }
      if (ref.current.closest('.fh-root').querySelector('[aria-modal=true]')) return
      if (!ref.current.getClientRects().length && !ref.current.parentElement.getClientRects().length) return
      const entry = ref.current.parentElement.querySelector('.bl-entry')
      if (entry && ref.current.dataset.layer === 'overview') {
        if (e.key.toLowerCase() === 'b') {
          e.preventDefault()
          entry.click()
          return
        }
        if (e.target === entry) {
          if (['Enter', ' '].includes(e.key)) return
          ref.current.focus()
        }
        else if (e.key === 'Tab' && e.shiftKey) {
          e.preventDefault()
          entry.focus()
          return
        }
      }
      if (e.target !== entry && e.target.closest?.('button,summary') && e.key !== 'Escape') return
      engine.current.key(e)
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [blocked, guide])
  return h(
    React.Fragment,
    null,
    h(
      'div',
      { className: 'fh-dive-tools' },
      h(
        'button',
        {
          ref: btn,
          disabled: blocked,
          title: blocked ? '请先收起通话并结束活动通话' : 'Enter',
          onClick: () => {
            show(false)
            engine.current.open()
          },
        },
        newbornT ? newbornT('nb.dive') : tidal ? '潜入内层   DIVE' : '↓ 下潜  DIVE',
      ),
      newbornT ? null : h('button', { disabled: blocked, onClick: () => show(!guide), 'aria-expanded': guide }, '操作指南'),
    ),
    guide
      ? h(
          'div',
          { className: 'fh-dive-help', role: 'dialog', 'aria-label': '操作指南' },
          h('button', { onClick: () => show(false) }, '关闭 ×'),
          h('small', null, 'PELAGIC     /     KEYBOARD & MOUSE'),
          h('h2', null, '操作指南'),
          ...[
            '1—7｜选择对应系统 / 子系统',
            '← →｜切换系统 / 子系统',
            'Tab｜在画面中移动焦点',
            'Enter / 空格｜确认',
            'Esc｜返回上一层',
            'M｜减弱动态',
          ].map((s) => h('p', { key: s }, s)),
          h('p', null, '鼠标也可以直接点击画面中的目标。'),
          h('p', null, '画面是只读展示；键鼠操作不会开摄像头、麦克风或通话。通话打开时，下潜与导航会自动收起。'),
          h('p', null, '本版不启用手势识别，全部操作都由键盘和鼠标完成。'),
        )
      : null,
    h('canvas', {
      ref,
      tabIndex: -1,
      className: 'fh-pelagic',
      'aria-label': '浮沉：数字选择，左右切换，Tab 移动焦点，Enter 确认，Esc 返回，M 减弱动态',
    }),
    tidal ? h('button', { className: 'tw-surface', onClick: () => engine.current.close() }, '返回背板') : null,
    newbornT ? h('div', { className: 'nb-surface' },
      h('button', { onClick: () => engine.current.close() }, newbornT('nb.surface')),
      h('ol', null, result.state.organs.map((o, i) => h('li', { key: o.id },
        SYSTEMS[i].name, h('b', null, newbornReading(o)))))) : null,
    dynamic && h('dialog', { ref: groups, className: 'bl-groups', 'aria-label': t('dyn.kicker'),
      onCancel: e => { e.preventDefault(); engine.current.close() } },
      h('button', { type: 'button', onClick: () => engine.current.close() }, isZh ? '← 返回 Room' : '← Room'),
      h(DynamicAnatomyView, { t, isZh, state: result.state, result, readOnly: true })),
    !blocked && h(BrainGate, { result, isZh, engine, reduced }),
  )
}

function newbornReading(organ) {
  const m = organ.metrics[0]
  return ['attention_workspace', 'drives_motivation'].includes(organ.id)
    ? m.label : m.label + '  ' + readingText(m)
}

function linkedMetrics(links, organs) {
  return links.flatMap(link => organs.find(o => o.id === link.id)?.metrics || [])
}
function readingText(v) {
  if (!Number.isFinite(v.value)) return '—'
  return String(v.value) + (v.unit ? (/^\d/.test(v.unit) ? ' ' : '') + v.unit : '')
}

function mountPelagic(canvas, state, btn, reduced, groups) {
  let readingPage = 0
  let data = SYSTEMS.map((s) => ({
    ...s,
    en: s.tag,
    items: SUBS_BY_SYS[s.id].map((z) => ({ ...z, en: z.tag })),
  }))
  let raf,
    src = '',
    stamp = '',
    organs = [],
    health = '',
    target = -1,
    hand = false,
    selected = -1,
    dwell = -1,
    dwellAt = 0
  function sync() {
    const st = projectV2LegacySkin(state.current).state || {}
    organs = (st.organs || []).filter(o => reportedMetrics(o).length)
    src = ['demo', 'fixture', 'replay'].includes(st.source?.kind)
      ? st.source.kind.toUpperCase()
      : st.source?.label || '未接入'
    stamp = st.generated_at?.slice?.(11, 19) || '—'
    for (const [index, d] of data.entries()) {
      d.connected = hasReadings(ORGANS_BY_SYS[d.id], organs)
      d.reading = state.current.newborn ? newbornReading(organs[index]) : ''
    }
    health =
      page === 3
        ? data[sys].connected
          ? '有读数'
          : '未映射'
        : organs.length
          ? '已映射'
          : st.anatomy?.mode === 'dynamic'
            ? '动态源'
            : '未接入'
  }
  const c = canvas.getContext('2d'),
    { sin, cos, PI, abs, pow } = Math,
    T = PI * 2,
    W = 1920,
    H = 1032,
    O = '#ff5a36',
    B = '#f1eee5',
    G = '#a8b0b4',
    K = '#131517',
    mono = 'Consolas,monospace',
    sans = 'Arial,Microsoft YaHei,sans-serif'
  let page = 0,
    sys = 4,
    sub = 1,
    start = 0,
    hold = null,
    reduce = reduced, manualReduce = false,
    areas = [],
    px = -1,
    py = -1,
    last = -1e4,
    focus = -1,
    manual = false,
    dirty = true,
    now = () => performance.now()
  function resize() {
    let innerWidth = canvas.clientWidth,
      innerHeight = canvas.clientHeight
    if (!innerWidth) return
    canvas.width = innerWidth
    canvas.height = innerHeight
    c.setTransform(innerWidth / W, 0, 0, innerHeight / H, 0, 0)
    dirty = true
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const lim = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => ((x = lim(x)), x * x * (3 - 2 * x)),
    mix = (a, b, t) => a + (b - a) * t
  function txt(s, x, y, n = 15, col = B, align = 'left', weight = 400, font = mono, sp = 0) {
    c.fillStyle = col
    c.textAlign = align
    c.textBaseline = 'middle'
    c.font = weight + ' ' + n + 'px ' + font
    c.letterSpacing = sp + 'px'
    c.fillText(s, x, y)
  }
  function box(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function path(fn, N, col, l = 1) {
    c.beginPath()
    for (let i = 0; i <= N; i++) {
      let p = fn(i / N)
      c.lineTo(p[0], p[1])
    }
    c.strokeStyle = col
    c.lineWidth = l
    c.stroke()
  }
  function line(x, y, X, Y, col = '#ffffff44', l = 1) {
    c.strokeStyle = col
    c.lineWidth = l
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.stroke()
  }
  function arc(x, y, r, col, l = 1, a = 0, b = T) {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.lineWidth = l
    c.strokeStyle = col
    c.stroke()
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    box(x - r, y - r, r * 2, r * 2, g)
  }
  function spot(x, y, w, h, f) {
    areas.push({ x, y, w, h, f })
    return focus === areas.length - 1 || (abs(px - x) < w / 2 && abs(py - y) < h / 2)
  }
  function go(p, i) {
    readingPage = 0
    if (p === 3) sys = i
    if (p === 4) sub = i
    if (!page) epoch = now()
    page = p
    target = -1
    dwell = -1
    dwellAt = 0
    selected = -1
    px = py = -1
    start = now()
    canvas.dataset.layer = ['room', 'entry', 'overview', data[sys].id, data[sys].items[sub]?.id][p]
    canvas.style.display = p ? 'block' : 'none'
    if (groups.current && p) {
      canvas.dataset.layer = 'overview'
      groups.current.showModal()
      return
    }
    groups.current?.close()
    if (p) {
      if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) resize()
      canvas.focus()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(raf)
      btn.current?.focus()
    }
    focus = -1
    hold = null
    dirty = true
  }
  function back() {
    go([1, 2, 0, 2, 3][page], sys)
  }
  function stage(t) {
    return reduce ? (t >= 0.25 ? 3.4 : 3.39) : t
  }

  // ABYSS — spectral sky, photon shell and the two images of a lensed dust disk.
  const ice = '#8aefff',
    gold = '#ff9151',
    ink = '#01040b',
    white = '#effbff'
  const colors = ['#ff6235', '#4ddfff', '#ff4576', '#73e4ff', '#ff944a', '#ff7348', '#53ffda']
  let sky = null,
    lens = null,
    mx = 0,
    my = 0,
    epoch = 0,
    focusId = -1
  function random(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  function layer(w, h) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el
  }
  function buildSky() {
    const bg = layer(2048, 1152),
      b = bg.getContext('2d'),
      rand = random(682)
    const fog = layer(768, 432),
      f = fog.getContext('2d'),
      im = f.createImageData(768, 432)
    let field = Float32Array.from({ length: 65536 }, rand)
    function noise(x, y) {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = ease(x - i),
        v = ease(y - j),
        p = (i + j * 256) & 65535
      return mix(
        mix(field[p], field[(p + 1) & 65535], u),
        mix(field[(p + 256) & 65535], field[(p + 257) & 65535], u),
        v,
      )
    }
    for (let y = 0, i = 0; y < 432; y++)
      for (let x = 0; x < 768; x++, i += 4) {
        let X = x / 768 - 0.5,
          Y = y / 432 - 0.5,
          F = 0
        for (let k = 1; k <= 64; k *= 2) F += noise(31 + X * 6 * k, 43 + Y * 5 * k + X * k * 2) / Math.sqrt(k)
        let q = Math.exp(-Math.abs(Y + X * 0.6 + 0.18 * sin(6 * X) + 0.13 * (F - 1.5)) * 5) * F * F
        im.data[i] = 2 + q * 2
        im.data[i + 1] = 5 + q * 7
        im.data[i + 2] = 13 + q * 13
        im.data[i + 3] = 255
      }
    f.putImageData(im, 0, 0)
    b.drawImage(fog, 0, 0, 2048, 1152)
    for (let i = 0; i < 8700; i++) {
      let x = rand() * 2048,
        y = rand() * 1152,
        r = 0.38 + rand() ** 9 * 1.5
      b.fillStyle = 'rgba(185,224,255,' + rand() ** 2 * 0.77 + ')'
      b.fillRect(x, y, r, r)
      if (i % 183 === 0) {
        b.fillStyle = '#a8deff88'
        b.fillRect(x - 4, y, 9, 0.7)
        b.fillRect(x, y - 4, 0.7, 9)
      }
    }
    return bg
  }
  function buildLens() {
    const el = layer(2200, 1250),
      b = el.getContext('2d'),
      rand = random(61)
    b.translate(1100, 625)
    function halo(x, y, r, col) {
      let g = b.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      b.fillStyle = g
      b.fillRect(x - r, y - r, r * 2, r * 2)
    }
    halo(0, 0, 550, '#035faba3')
    b.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 3500; i++) {
      let a = rand() * T,
        r = 261 + rand() ** 2 * 290,
        tail = rand() ** 5 * 145
      b.beginPath()
      b.moveTo(r * cos(a), r * sin(a))
      b.lineTo((r + tail) * cos(a + 0.06), (r + tail) * sin(a + 0.06))
      b.strokeStyle = i % 4 ? '#349dff11' : '#ccefff15'
      b.lineWidth = rand() * 1.2
      b.stroke()
    }
    // Back image bends into a crown. The foreground disk cuts across the umbra.
    function disk(front) {
      for (let i = 0; i < 1750; i++) {
        let f = rand(),
          r = 285 + f * f * 870,
          offset = (rand() - 0.5) * (12 + f * 80),
          h = (front ? 0.215 : 0.25) * r,
          phase = rand() * 6
        let a0 = rand() * PI,
          a1 = Math.min(PI, a0 + 0.035 + rand() ** 4 * 2.5)
        b.beginPath()
        for (let j = 0; j <= 40; j++) {
          let a = a0 + ((a1 - a0) * j) / 40,
            x = r * cos(a)
          let y = h * sin(a) + offset + sin(12 * a + phase) * (1 + f * 3)
          if (!front) y = -Math.sqrt(y * y + Math.max(0, 1 - (x * x) / (r * r)) * (64000 + f * 25000))
          b.lineTo(x, y)
        }
        b.globalAlpha = (0.055 + 0.35 * rand() ** 4) * (1 - f * 0.8)
        b.lineWidth = rand() ** 4 * 4 + 0.4
        b.strokeStyle = f < 0.23 ? '#d2f8ff' : f < 0.48 ? '#209cff' : f < 0.68 ? '#3055cd' : '#ff7039'
        b.stroke()
      }
    }
    disk(false)
    b.globalAlpha = 1
    b.globalCompositeOperation = 'source-over'
    b.fillStyle = '#000107'
    b.beginPath()
    b.arc(0, 0, 256, 0, T)
    b.fill()
    b.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 750; i++) {
      let r = 257 + rand() ** 3 * 145,
        a = rand() * T
      b.strokeStyle = i % 5 ? '#43baff19' : '#d3fbff27'
      b.lineWidth = rand() * 1.6 + 0.15
      b.beginPath()
      b.arc(0, 0, r, a, a + rand() * 0.7)
      b.stroke()
    }
    for (let j = 0; j < 3; j++) {
      b.shadowBlur = 32
      b.shadowColor = '#03bfff'
      b.strokeStyle = '#b5f6ff'
      b.lineWidth = 2
      b.beginPath()
      b.arc(0, 0, 256 + j, 0, T)
      b.stroke()
    }
    b.shadowBlur = 0
    disk(true)
    b.globalAlpha = 1
    for (let i = 0; i < 460; i++) {
      let r = 288 + rand() ** 2 * 128
      b.beginPath()
      b.ellipse(0, 0, r, 66 + (r - 288) * 0.18 + rand() * 10, 0, 0, PI)
      b.strokeStyle = i % 3 ? '#118aff09' : '#ff783609'
      b.stroke()
    }
    b.globalAlpha = 1
    for (let j = 0; j < 34000; j++) {
      let a = rand() * PI,
        r = 282 + rand() ** 1.6 * 830,
        x = r * cos(a),
        y = 0.22 * r * sin(a) + (rand() - 0.5) * rand() * (50 + r * 0.23)
      if (j % 3 === 0) y = -Math.sqrt(y * y + Math.max(0, 1 - (x * x) / (r * r)) * 72000)
      let size = rand() ** 6 * 2.2 + 0.35
      b.fillStyle = j % 6 ? '#7fcfff71' : '#ff994dc0'
      b.fillRect(x, y, size, size)
    }
    halo(-316, 10, 211, '#ff400096')
    halo(291, 18, 160, '#25a8ff99')
    return el
  }
  function flare(x, y, r, col) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    glow(x, y, r, col + '50')
    glow(x, y, r * 0.38, col + 'ac')
    glow(x, y, r * 0.11, '#fffffffb')
    c.translate(x, y)
    c.scale(1, 0.016)
    glow(0, 0, r * 2.6, col + 'ca')
    c.restore()
  }
  function horizon(t, z) {
    c.save()
    c.translate(960 + mx * 22, 471 + my * 16)
    c.rotate(-0.177 + 0.025 * sin(t * 0.36))
    c.scale(z, z)
    c.drawImage(lens, -1100, -625)
    c.globalCompositeOperation = 'lighter'
    for (let j = 0; j < 870; j++) {
      let r = 295 + ((j * 71.41) % 730),
        a = (j * 11.097 + (t * 106) / r) % T
      let f = Math.sin(a),
        s = f < 0 ? Math.sqrt((r * 0.23) ** 2 + 72000) : r * 0.216
      let x = r * cos(a),
        y = s * f + sin(j * 83) * 32
      line(x, y, x - 9 * f, y + ((9 * s) / r) * cos(a), j % 4 ? '#b8edff80' : '#ff9b4daa', j % 8 ? 1 : 2)
    }
    flare(-292, 12 * sin(t), 190, gold)
    flare(286, -15, 174, ice)
    for (let k = 0; k < 3; k++) {
      let a = t * 0.21 + k * 2.094
      flare(258 * cos(a), 258 * sin(a), 44, ice)
    }
    c.restore()
  }
  function tunnel(t, d) {
    c.save()
    c.translate(960, 490)
    c.rotate(-0.35 + t * 0.22)
    c.globalCompositeOperation = 'lighter'
    const rand = random(7103)
    for (let i = 0; i < 1650; i++) {
      let a = i * 2.39996,
        z = (rand() + t * (0.59 + (i % 4) * 0.061)) % 1
      let r = (20 + 52 * d) / (1.01 - z),
        l = r * (0.03 + d * (0.18 + z * 0.8))
      let x = cos(a),
        y = sin(a)
      line(r * x, r * y, (r + l) * x, (r + l) * y, i % 9 ? '#5cbdff88' : '#ff974cce', 0.28 + z ** 6 * 3.5)
    }
    for (let i = 0; i < 13; i++) {
      let r = 29 / (1.02 - ((t * 0.72 + i / 13) % 1))
      arc(0, 0, r, '#75d4ff55', 2, i, i + 4.6)
      if (r > 80)
        for (let j = 0; j < 9; j++) {
          const a = i * 0.91 + (j * T) / 9
          arc(0, 0, r + 7, j % 4 === 0 ? '#ff7838ce' : '#83e5ffb8', 2 + r * 0.009, a, a + 0.31)
        }
    }
    flare(0, 0, 60 + 280 * d, ice)
    c.restore()
  }

  function fieldCore(id, t, cx, cy, zoom) {
    const col = colors[id],
      rand = random(372)
    c.save()
    c.translate(cx, cy)
    c.scale(zoom, zoom)
    c.globalCompositeOperation = 'lighter'
    glow(0, 0, 366, col + '36')
    if (id === 3) {
      c.rotate(-0.21 + 0.06 * sin(t * 0.6))
      c.scale(1, 0.88)
      let pupil = 76 + 16 * Math.sin(t * 1.65)
      for (let i = 0; i < 780; i++) {
        let a = (i * T) / 780 + 0.08 * t,
          s = cos(a),
          h = sin(a),
          r = pupil + rand() * 58,
          R = 199 + rand() * 62,
          d = 0.21 + rand() * 0.14
        line(s * r, h * r, cos(a + d) * R, sin(a + d) * R, i % 9 ? '#2abaff67' : '#e4fbffdf', rand() * 1.5)
        if (i % 5 === 0) line(s * 272, h * 272, s * (i % 15 ? 281 : 298), h * (i % 15 ? 281 : 298), ice, 2)
      }
      for (let i = 0; i < 12; i++) {
        let a = (i * T) / 12 + t * 0.22
        arc(0, 0, 247, col, 4, a, a + 0.42)
        arc(0, 0, 254, '#ffffff66', 1, a, a + 0.42)
        arc(0, 0, 221, '#298cff99', 13, -a, -a + 0.25)
      }
      arc(0, 0, pupil, white, 2)
      arc(0, 0, pupil + 5, ice, 4)
      for (let j of [-1, 1]) {
        path((u) => [674 * u - 337, j * 163 * sin(PI * u)], 130, '#b9f8ff66', 1)
        flare(252 * j, 0, 75, ice)
      }
      c.rotate(0.21)
      flare(0, 0, 150, ice)
      arc(0, 0, 16, white, 5)
    } else if (id === 5) {
      c.rotate(-0.36)
      const tip = [0, -282],
        base = [0, 282],
        rim = []
      for (let i = 0; i < 9; i++) {
        let a = (i * T) / 9 + t * 0.58
        rim.push([192 * cos(a), -15 + 75 * sin(a)])
      }
      for (let j of [tip, base]) {
        for (let i = 0; i < 9; i++) {
          let a = rim[i],
            b = rim[(i + 1) % 9],
            gap = 11 + sin(t * 1.7 + i * 0.87) * 10
          c.save()
          c.translate(a[0] * gap * 0.013, gap * Math.sign(j[1]))
          let grad = c.createLinearGradient(0, j[1], a[0], a[1])
          grad.addColorStop(0, '#ff440006')
          grad.addColorStop(1, i % 2 ? '#fc421a63' : '#ff670d23')
          c.fillStyle = grad
          c.beginPath()
          c.moveTo(...j)
          c.lineTo(...a)
          c.lineTo(...b)
          c.closePath()
          c.fill()
          line(...a, ...b, '#fff7be', 2)
          line(...a, ...j, col, 1.5)
          for (let l = 0; l < 48; l++) {
            let v = rand()
            line(...j, mix(a[0], b[0], v), mix(a[1], b[1], v), '#ff703912')
          }
          c.restore()
        }
      }
      for (let j = 0; j < 670; j++) {
        let a = rand() * T + t * 0.37,
          r = 217 + rand() * 63,
          y = (((rand() + t * 0.1) % 1) - 0.5) * 440
        line(cos(a) * r, y, cos(a) * r, y - rand() * 20, '#ff7d4166')
      }
      flare(0, 0, 241, col)
      flare(...tip, 76, white)
      flare(...base, 76, col)
    } else {
      const pts = Array.from({ length: 103 }, (_, i) => {
        let a = i * 2.39996 + t * 0.21,
          b = Math.acos(1 - (2 * (i + 0.5)) / 103),
          r = 225 + 32 * sin(i * 8 + t)
        return [r * cos(a) * sin(b), r * cos(b), r * sin(a) * sin(b)]
      })
      for (let i = 0; i < pts.length; i++) {
        let [x, y, z] = pts[i]
        for (let j = 0; j < i; j++) {
          let [X, Y, Z] = pts[j],
            d = Math.hypot(x - X, y - Y, z - Z)
          if (d > 130) continue
          let f = (t * 0.64 + rand() * 7) % 1
          line(x, y, X, Y, z > 0 ? '#69ffdda1' : '#49a4af55', 1)
          if (z > 0 && d < 100) {
            let a = mix(x, X, f),
              b = mix(y, Y, f)
            glow(a, b, 15, '#78fffead')
            box(a - 2, b - 2, 4, 4, white)
          }
        }
        let k = 0.5 + 0.5 * sin(t * 2 + i)
        glow(x, y, 15 + 29 * k, col + '71')
        arc(x, y, 1 + k * 4, white, 2)
        if (i % 16 === 0) flare(x, y, 79 * k + 5, col)
      }
    }
    c.restore()
  }

  // Seven rotating fields, projected from object space, with a quarter-size bloom pass.
  let mesh, bloom
  function sculpture(id, t, cx, cy, zoom) {
    if ([3, 5, 6].includes(id)) return fieldCore(id, t, cx, cy, zoom)
    mesh ||= layer(980, 920)
    bloom ||= layer(245, 230)
    const b = mesh.getContext('2d'),
      g = bloom.getContext('2d')
    b.setTransform(1, 0, 0, 1, 490, 460)
    b.clearRect(-490, -460, 980, 920)
    b.globalCompositeOperation = 'lighter'
    let col = colors[id],
      turn = t * 0.18,
      ct = cos(turn),
      st = sin(turn),
      ca = cos(0.37 + 0.21 * sin(t * 0.47)),
      sa = sin(0.37 + 0.21 * sin(t * 0.47))
    const count = 112,
      N = 174
    for (let i = 0; i < count; i++) {
      let v = (T * i) / count,
        h = sin(v),
        k = cos(v)
      b.beginPath()
      for (let j = 0; j <= N; j++) {
        let u = (T * j) / N,
          x,
          y,
          z,
          r,
          a,
          w
        if (id === 0) {
          r = 218 + 32 * cos(8 * u + 2 * v + t) + 15 * sin(t * 2) + 30 * sin(3 * v)
          a = u + turn
          x = r * cos(a) * k
          y = r * sin(a) * k
          z = r * h
        } else if (id === 1) {
          a = u + v * 0.32 + turn
          r = 178 + 90 * sin(v + 3 * u) + 32 * sin(t + 9 * u)
          x = r * cos(a)
          y = r * sin(a)
          z = 125 * cos(v + 3 * u) + 55 * sin(u * 5 + t)
        } else if (id === 2) {
          a = u + turn
          r = 166 + 104 * sin(5 * a + t) * cos(2 * v)
          x = r * cos(a)
          y = r * sin(a)
          z = 156 * h + 47 * cos(5 * a + t)
        } else if (id === 4) {
          a = 2 * u + 0.23 * sin(v + 5 * u)
          r = 177 + 84 * cos(3 * u + t * 0.3) + 39 * cos(v + 4 * u)
          x = r * cos(a)
          y = r * sin(a)
          z = 113 * sin(3 * u + t * 0.3) + 48 * sin(v + 4 * u)
        }
        let X = x * ct + z * st,
          Y = y * ca - (z * ct - x * st) * sa,
          Z = y * sa + (z * ct - x * st) * ca,
          P = 960 / (1020 - Z)
        let sx = X * P,
          sy = Y * P
        b.lineTo(sx, sy)
        if (j % 3 === 0) {
          b.fillStyle = (j + i) % 11 ? col : '#e7fbff'
          b.globalAlpha = lim((Z + 290) / 460)
          let size = (j + i) % 15 ? 1.25 : 3
          b.fillRect(sx, sy, size, size)
        }
        if (j === (i * 11 + Math.floor(t * 24)) % N) {
          b.globalAlpha = 1
          b.fillStyle = '#fff4da'
          b.fillRect(sx, sy, 3, 3)
        }
      }
      b.globalAlpha = i % 13 ? 0.23 + 0.11 * sin(v * 4 + t) : 0.83
      b.strokeStyle = i % 13 ? col : '#eafcff'
      b.lineWidth = i % 13 ? 0.87 : 1.6
      b.stroke()
    }
    b.globalAlpha = 1
    g.clearRect(0, 0, 245, 230)
    g.drawImage(mesh, 0, 0, 245, 230)
    c.save()
    c.translate(cx, cy)
    c.scale(zoom, zoom)
    c.rotate(-0.21 + 0.09 * sin(t * 0.4))
    c.globalCompositeOperation = 'lighter'
    glow(0, 0, 475, col + '32')
    c.globalAlpha = 0.48
    c.drawImage(bloom, -490, -460, 980, 920)
    c.globalAlpha = 1
    c.drawImage(mesh, -490, -460)
    for (let i = 0; i < 3; i++) {
      let a = t * 0.18 + i * 2.094
      flare(221 * cos(a), 160 * sin(a), 66, col)
    }
    c.restore()
  }
  function badge(str, x, y, col) {
    let w = 25 + str.length * 10
    box(x, y - 15, w, 30, col + '19')
    box(x, y - 15, 3, 30, col)
    txt(str, x + 12, y, 14, col, 'left', 600, mono, 1.35)
  }
  function loc(i, n) {
    let l = Math.ceil(n / 2),
      left = i < l,
      j = left ? i : i - l,
      m = left ? l : n - l
    let v = m === 1 ? 0.5 : j / (m - 1)
    return [left ? 303 + 44 * cos(v * PI) : 1617 + 44 * cos(v * PI), 249 + v * 490]
  }
  function action(s, x, y, fn, w = 175) {
    let hot = spot(x, y, w, 56, fn)
    if (hot) {
      box(x - w / 2, y - 23, w, 46, '#76d9ff22')
      line(x - w / 2, y + 24, x + w / 2, y + 24, ice)
    }
    txt(s, x, y, 18, hot ? white : ice, 'center', 600, sans, 1)
  }
  function nav(t, z) {
    const over = page < 3,
      items = over ? data : data[sys].items,
      n = items.length
    focusId = -1
    for (let i = 0; i < n; i++) {
      let left = i < Math.ceil(n / 2),
        dir = left ? 1 : -1,
        [x, y] = loc(i, n)
      let hot = spot(x, y, 363, 106, () => go(over ? 3 : 4, i))
      if (hot) focusId = i
      let u = ease((z - i * 0.067) * 3.5)
      if (!u) continue
      c.save()
      c.globalAlpha = u
      x -= dir * (1 - u) * 80
      let col = hot ? gold : ice,
        tx = x - 154,
        anchor = x + dir * 169,
        dx = 960 - dir * (over ? 322 : 305),
        dy = 490 + (y - 490) * 0.81
      line(anchor, y, dx - dir * 64, y, hot ? gold : '#95dfff75')
      line(dx - dir * 64, y, dx, dy, hot ? gold : '#95dfff75')
      arc(dx, dy, hot ? 12 : 6, col, 1.5)
      box(dx - 2, dy - 2, 4, 4, white)
      if (hot) {
        flare(dx, dy, 92, gold)
        line(anchor, y, dx - dir * 64, y, gold, 2)
        let prog = (t * 1.3) % 1
        flare(mix(anchor, dx - dir * 64, prog), y, 43, gold)
        line(tx - 15, y + 43, tx + 300, y + 43, gold, 2)
      }
      let bg = c.createLinearGradient(tx - 16, y, tx + 321, y)
      bg.addColorStop(0, hot ? '#67270ecd' : '#030c19e8')
      bg.addColorStop(1, '#04091511')
      box(tx - 16, y - 41, 340, 84, bg)
      box(tx - 16, y - 29, 3, 58, col)
      txt(over ? '0' + (i + 1) : items[i].id, tx, y - 7, over ? 32 : 23, col, 'left', 600, mono)
      txt(
        items[i].name,
        tx + 62,
        y - 9,
        over ? 25 : items[i].name.length > 10 ? 18 : 21,
        white,
        'left',
        600,
        sans,
      )
      txt(
        over
          ? items[i].reading || navigationTag(items[i].tag, items[i].connected)
          : navigationTag(items[i].tag.slice(0, 30), hasReadings(ORGANS_BY_SUB[items[i].id], organs)),
        tx + 2,
        y + 22,
        items[i].reading ? 22 : 14,
        hot ? '#ffe6bb' : '#adc9de',
        'left',
        500,
        mono,
        1.35,
      )
      c.restore()
    }
  }
  function header(t) {
    txt('F I S H A R I U M', 72, 64, 21, white, 'left', 800, sans, 2)
    line(344, 46, 344, 80, '#7dccee80')
    txt('深 潜   /   ABYSS', 376, 64, 17, ice, 'left', 500, sans, 2)
    badge(src.slice(0, 17), 864, 64, ice)
    if (page >= 3) action(page === 4 ? '←  系统核心' : '←  系统总览', 1510, 64, back)
    if (page > 1) action(state.current.surface || '↑   上浮回灰室', 1750, 64, () => go(0))
    else txt('ESC    跳过入场', 1845, 64, 17, ice, 'right')
    for (let i = 0; i < 2; i++) {
      let x = i ? 1881 : 39
      for (let j = 0; j <= 46; j++)
        box(x, 178 + j * 14, (i ? -1 : 1) * (j % 5 ? 3 : 10), 1, j % 5 ? '#83cffa4d' : ice)
    }
    line(70, 931, 1850, 931, '#95dfff44')
    txt(
      page === 1
        ? 'ESC   /   跳过'
        : page === 4
          ? '←  →    切换子系统'
          : '数字键    /    ' + (page === 2 ? '选择系统' : '选择子系统'),
      74,
      978,
      18,
      white,
    )
    txt(
      'ESC    返回      M    减弱动态 ' + (reduce ? '开' : '关'),
      1846,
      978,
      17,
      '#bad5e7',
      'right',
    )
    txt(
      page === 4
        ? 'SUBSYSTEM    •    ' + data[sys].items[sub].id
        : (page === 2 && state.current.trail) || '07    SYSTEMS      /      37    SUBSYSTEMS',
      960,
      978,
      page === 2 && state.current.trail ? 21 : 15,
      ice,
      'center',
      500,
      mono,
      2,
    )
  }
  function detail(u) {
    const d = data[sys],
      v = d.items[sub],
      linked = ORGANS_BY_SUB[v.id] || [],
      values = linkedMetrics(linked, organs),
      system = linkedMetrics(ORGANS_BY_SYS[d.id], organs),
      present = system.filter(m => Number.isFinite(m.value)).length,
      series = (state.current.state?.history?.series || []).find(
        (s) => s.target_id === v.id && s.points?.length >= 2,
      )
    c.save()
    c.globalAlpha = u
    c.translate(120 * (1 - u), 0)
    let X = 1010
    const g = c.createLinearGradient(833, 0, 1920, 0)
    g.addColorStop(0, '#02071400')
    g.addColorStop(0.16, '#030b17e8')
    g.addColorStop(1, '#050d18f5')
    box(833, 115, 1087, 783, g)
    txt(v.id, X, 230, 136, colors[sys], 'left', 800, sans, -4)
    txt(v.name, X, 343, v.name.length > 11 ? 46 : 56, white, 'left', 700, sans, 2)
    txt(v.tag, X, 402, 20, ice, 'left', 500, mono, 3)
    let lineText = '',
      y = 471
    c.font = '22px ' + sans
    c.letterSpacing = '0px'
    for (let ch of v.desc) {
      if (c.measureText(lineText + ch).width > 765) {
        txt(lineText, X, y, 22, '#d2e5ef', 'left', 400, sans)
        lineText = ''
        y += 33
      }
      lineText += ch
    }
    txt(lineText, X, y, 22, '#d2e5ef', 'left', 400, sans)
    function fit(text, x, y, width, size, color, align = 'left', weight = 400) {
      c.font = weight + ' ' + size + 'px ' + sans
      c.letterSpacing = '0px'
      if (c.measureText(text).width > width) {
        const chars = Array.from(text)
        while (chars.length && c.measureText(chars.join('') + '…').width > width) chars.pop()
        text = chars.join('') + '…'
      }
      txt(text, x, y, size, color, align, weight, sans)
    }
    txt('本系统读数覆盖率    ' + present + ' / ' + system.length, X, 551, 18, ice)
    box(X + 310, 548, 458, 6, '#74c2e033')
    if (present) box(X + 310, 548, 458 * present / system.length, 6, ice)
    const pages = Math.ceil(values.length / 9)
    readingPage = Math.min(readingPage, Math.max(0, pages - 1))
    fit('关联器官   /   ' + (linked.map(o => o.name).join(' · ') || '未映射'),
      X, 599, pages > 1 ? 510 : 768, 17, ice)
    if (pages > 1) {
      action('‹', 1568, 599, () => { readingPage = (readingPage + pages - 1) % pages; dirty = true }, 56)
      txt('读数 ' + (readingPage + 1) + '/' + pages, 1668, 599, 17, white, 'center')
      action('›', 1768, 599, () => { readingPage = (readingPage + 1) % pages; dirty = true }, 56)
    }
    const rows = values.slice(readingPage * 9, readingPage * 9 + 9)
    const cols = Math.max(1, Math.ceil(rows.length / 3)), stride = 792 / cols
    if (!rows.length) txt('—    未接入', X, 650, 20, white)
    rows.forEach((metric, i) => {
      const x = X + i % cols * stride, y = 644 + Math.floor(i / cols) * 42
      const value = readingText(metric)
      c.font = '600 19px ' + sans
      c.letterSpacing = '0px'
      const space = Math.min(stride * .52, Math.ceil(c.measureText(value).width))
      fit(String(metric.label || metric.key), x, y, stride - 36 - space, 18, '#c3dbe9')
      fit(value, x + stride - 24, y, space, 19, white, 'right', 600)
      line(x, y + 19, x + stride - 24, y + 19, '#74c2e033')
    })
    fit('HISTORY   /   ' + (series?.metric_key || '历史'), X, 774, 520, 16, ice)
    if (series) {
      for (let i = 0; i < 25; i++) line(X + i * 32, 798, X + i * 32, 865, '#8fcfff26')
      line(X, 865, 1778, 865, '#85dcff80')
      let pts = series.points,
        vs = pts.map((v) => v[1]),
        lo = Math.min(...vs),
        hi = Math.max(...vs)
      path(
        (a) => {
          let p = pts[Math.round(a * (pts.length - 1))]
          return [
            X + (768 * (p[0] - pts[0][0])) / (pts.at(-1)[0] - pts[0][0] || 1),
            860 - (60 * (p[1] - lo)) / (hi - lo || 1),
          ]
        },
        pts.length - 1,
        ice,
        3,
      )
      fit(String(hi), 1778, 774, 230, 16, white, 'right')
    } else txt('暂无可绘制的历史记录', X, 823, 18, '#c3dbe9', 'left', 400, sans)
    c.restore()
  }

  function paint(ms) {
    areas = []
    sync()
    let dt = Math.max(0, (ms - start) / 1000),
      t = reduce ? 0 : (ms - epoch) / 1000
    let m = page === 1 ? stage(dt) : 4
    const q = reduce ? 1 : ease(dt / 0.76)
    mx += ((px < 0 || reduce ? 0 : px / W - 0.5) - mx) * 0.12
    my += ((py < 0 || reduce ? 0 : py / H - 0.5) - my) * 0.12
    box(0, 0, W, H, ink)
    if (!sky) sky = buildSky()
    c.drawImage(sky, -64 - mx * 45, -60 - my * 45)
    if (!lens && m >= 0.9) lens = buildLens()
    if (page <= 2) {
      if (m < 1.37) tunnel(t, ease(m / 1.2))
      if (m >= 1.1) {
        let k = ease((m - 1.1) / 1.23)
        c.save()
        c.globalAlpha = ease((m - 1.1) / 0.42)
        horizon(t, 1 + 3.2 * (1 - k) ** 3 + 0.013 * sin(t * 0.78))
        c.restore()
      }
      if (m < 1.6) {
        box(0, 0, W, H, 'rgba(185,241,255,' + Math.max(0, 1 - abs(1.22 - m) * 5) * 0.85 + ')')
        if (m < 1.1) {
          txt('D I V E', 960, 740, 35, white, 'center', 800, sans, 14)
          txt('穿 越 视 界', 960, 800, 17, ice, 'center', 500, sans, 8)
        }
      }
      if (m > 1.25 && m < 2.5) {
        let front = ease((m - 1.25) / 1.25)
        c.save()
        c.translate(960, 471)
        c.globalAlpha = 1 - front
        for (let i = 0; i < 9; i++) arc(0, 0, 100 + 1100 * front + i * 4, ice, 1, i * 0.86, i * 0.86 + 0.65)
        c.restore()
      }
      if (m > 1.58) {
        let k = ease((m - 1.58) / 0.62),
          fall = ease((m - 2.24) / 0.86)
        c.save()
        c.globalAlpha = k
        c.translate(960, mix(436, 831, fall))
        c.scale(1.2 - 0.75 * fall, 1.2 - 0.75 * fall)
        c.shadowColor = '#000'
        c.shadowBlur = 19
        txt('ABYSS', 0, 0, 138, white, 'center', 900, sans, 19 + (1 - k) * 52)
        c.restore()
        if (fall > 0.75) txt('深  潜     /     系 统 星 图', 960, 891, 16, ice, 'center', 600, sans, 3)
      }
      if (m > 2.47) nav(t, m - 2.47)
    } else {
      let info = page === 4,
        shift = info ? q : 0,
        cx = 960 - 465 * shift,
        cy = 435 + 55 * shift
      c.save()
      c.globalAlpha = 0.25
      c.translate(cx, cy)
      c.rotate(0.11)
      c.drawImage(lens, -1320, -750, 2640, 1500)
      c.restore()
      if (!info && q < 1) {
        c.save()
        c.globalAlpha = 1 - q
        horizon(t, 1 + 4 * q)
        c.restore()
        if (q > 0.06) {
          c.save()
          c.globalAlpha = sin(q * PI) * 0.9
          tunnel(t + q * 0.7, 0.7)
          c.restore()
        }
      }
      c.save()
      c.globalAlpha = info ? 1 : q
      sculpture(
        sys,
        t,
        cx + mx * 28,
        cy + my * 24,
        (sys === 5 ? 0.9 : 1) * (info ? 1.055 : 0.954 + 0.96 * (1 - q)),
      )
      c.restore()
      if (!info) {
        if (q < 1) {
          c.save()
          c.globalAlpha = sin(q * PI)
          txt('0' + (sys + 1), 960, 446, 240 - 130 * q, white, 'center', 900, sans, 24)
          c.restore()
        }
        nav(t, reduce ? 1 : dt * 1.32)
        txt('0' + (sys + 1) + '   /   ' + data[sys].tag, 960, 795, 19, colors[sys], 'center', 600, mono, 3)
        txt(data[sys].name, 960, 861, 55, white, 'center', 700, sans, 5)
      } else {
        txt(data[sys].tag, 480, 826, 21, white, 'center', 600, mono, 4)
        txt(data[sys].name, 480, 873, 21, ice, 'center', 500, sans, 3)
        detail(q)
      }
    }
    header(t)
    if (hand && px > 0) {
      arc(px, py, 22, gold, 2)
      arc(px, py, 6, white, 2)
      if (dwell >= 0 && target === dwell) {
        const k = lim((now() - dwellAt) / 1000)
        if (k > 0) arc(px, py, 31, gold, 4, -PI / 2, -PI / 2 + T * k)
      }
    }
    if (reduce && page === 1) box(0, 0, W, H, 'rgba(1,4,11,' + lim(1 - dt / 0.25) + ')')
    canvas.style.cursor = areas.some((a) => abs(a.x - px) < a.w / 2 && abs(a.y - py) < a.h / 2)
      ? 'pointer'
      : 'default'
  }
  let lensOpen = false
  function tick(ms) {
    if (!page || lensOpen) return
    if (page === 1 && stage((ms - start) / 1000) >= 3.4) {
      go(2)
      return
    }
    if (dirty || page === 1 || ms - start < 750 || ms - last > (reduce ? 1000 : 29)) {
      paint(ms)
      last = ms
      dirty = false
    }
    raf = requestAnimationFrame(tick)
  }
  function point(e) {
    px = (e.offsetX * W) / canvas.clientWidth
    py = (e.offsetY * H) / canvas.clientHeight
    hand = false
    focus = -1
    target = -1
    dwell = -1
    dwellAt = 0
    dirty = true
  }
  canvas.onpointermove = point
  canvas.onclick = (e) => {
    point(e)
    if (page === 1) return go(2)
    paint(now())
    areas.find((a) => abs(a.x - px) < a.w / 2 && abs(a.y - py) < a.h / 2)?.f()
  }
  function step(d) {
    dwell = -1
    dwellAt = 0
    if (page === 4) {
      let n = data[sys].items.length
      go(4, (sub + d + n) % n)
    } else if (page === 3) go(3, (sys + d + 7) % 7)
    else if (page === 2) {
      target = (target + d + 7) % 7
      mark(target)
    }
  }
  function mark(i) {
    ;[px, py] = loc(i, page === 2 ? 7 : data[sys].items.length)
    dirty = true
  }
  function gesture(action, x, y) {
    dirty = true
    btn.current?.style.setProperty('--charge', action === 'charge' ? x * 100 + '%' : '0%')
    if (action === 'lost') {
      if (hand) {
        px = py = -1
        target = -1
      }
      hand = false
      dwell = -1
      dwellAt = 0
      return
    }
    if (!page) {
      if (action === 'dive') go(1)
      return
    }
    if (page === 1) return
    if (action === 'back') return back()
    if (action === 'prev' || action === 'next') return step(action === 'next' ? 1 : -1)
    if (page !== 2 && page !== 3) return
    if (action === 'aim') {
      hand = true
      let X = lim((x - 0.15) / 0.7) * W,
        Y = lim((y - 0.12) / 0.76) * H
      let nearest = -1,
        best = 225
      for (let i = 0; i < (page === 2 ? 7 : data[sys].items.length); i++) {
        mark(i)
        let d = Math.hypot(X - px, Y - py) - (i === target ? 55 : 0)
        if (d < best) {
          nearest = i
          best = d
        }
      }
      target = nearest
      if (target >= 0) mark(target)
      else {
        px = X
        py = Y
      }
      if (target < 0) {
        dwell = -1
        dwellAt = 0
      } else if (target !== dwell) {
        dwell = target
        dwellAt = performance.now()
      } else if (performance.now() - dwellAt >= 1000) {
        const chosen = target
        dwell = -1
        dwellAt = 0
        go(page + 1, chosen)
      }
    }
    if (action === 'confirm' && target >= 0) go(page + 1, target)
  }
  function key(e) {
    const k = e.key
    if (e.repeat) return
    if (!page) {
      if (k === 'Enter') {
        e.preventDefault()
        go(1)
      }
      return
    }
    if (!['Escape', 'Enter', ' ', 'ArrowRight', 'ArrowLeft', 'm', 'M', 'Tab'].includes(k) && !/^[1-7]$/.test(k))
      return
    e.preventDefault()
    if (k === 'Escape') return back()
    if (k.toLowerCase() === 'm') {
      manualReduce = !reduce
      reduce = reduced || manualReduce
      dirty = true
      return
    }
    if (page === 1) return go(2)
    if (k === 'ArrowRight' || k === 'ArrowLeft') return step(k === 'ArrowRight' ? 1 : -1)
    if (k === 'Tab') {
      px = py = -1
      focus = (focus + 1) % areas.length
      dirty = true
      return
    }
    if (k === 'Enter' || k === ' ') {
      if (areas[focus]) areas[focus].f()
      else if (page === 4) back()
      else go(page + 1, Math.max(0, target))
      return
    }
    if (page === 2 || (page === 3 && +k <= data[sys].items.length)) go(page + 1, +k - 1)
  }
  return {
    key,
    gesture,
    inLens: () => lensOpen,
    reduced: () => manualReduce,
    setReduced(value) { reduced = value; reduce = reduced || manualReduce; dirty = true },
    pauseLens(open) {
      lensOpen = open
      cancelAnimationFrame(raf)
      if (!open && page) {
        dirty = true
        raf = requestAnimationFrame(tick)
      }
    },
    open: () => go(1),
    close: () => {
      if (page) go(0)
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.style.display = 'none'
      canvas.onclick = canvas.onpointermove = null
    },
  }
}

// ABYSS / Brain lens. A cover is a route to an organ, never a second sensor.
function brainSource(result) {
  if (result?.phase !== 'ready') return null
  const st = result.state
  if (FISHARIUM_SCHEMAS.includes(st?.schema)) return st
  if (st?.schema === FISHARIUM_SCHEMA_V2 && st.anatomy?.mode === 'legacy_15')
    return projectV2LegacySkin(result).state
  return null
}

function reportedMetrics(o) {
  if (o?.status !== 'live' && o?.status !== 'partial') return []
  return o.metrics?.filter(m => Number.isFinite(m.value)) || []
}

function brainMap(state) {
  const states = Object.fromEntries(state.organs.map(o => [o.id, o]))
  const readings = new Map()
  for (const { id } of ORGANS) {
    const metrics = reportedMetrics(states[id])
    if (metrics.length) readings.set(id, metrics)
  }
  const zones = SYSTEMS.map(sys => ({
    sys, status: systemStatus(sys.id, states),
    nodes: SUBS_BY_SYS[sys.id].map(sub => ({
      sub, status: subsystemStatus(sub, states),
      links: ORGANS_BY_SUB[sub.id],
      lit: ORGANS_BY_SUB[sub.id].some(o => readings.has(o.id)),
    })),
  }))
  return { states, zones, readings }
}

// Newborn has fixed metric slots. The categorical slots change keys (idle → signal, etc.).
function brainDiff(readings, baseline) {
  const changes = new Map()
  if (baseline) for (const [id, metrics] of readings) {
    const before = baseline.readings.get(id)
    if (!before) continue
    const previous = metrics.map((m, i) => {
      const b = before[i]
      return b && (b.key !== m.key || b.value !== m.value) ? b : null
    })
    if (previous.some(Boolean)) changes.set(id, previous)
  }
  return changes
}

function BrainGate({ result, isZh, engine, reduced }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const [baseline, lock] = useState(null)
  const state = brainSource(result)
  React.useLayoutEffect(() => {
    if (!open || !engine) return
    const ctl = engine.current
    ctl.pauseLens(true)
    return () => ctl.pauseLens(false)
  }, [open, engine])
  if (!state) return null
  return h(React.Fragment, null,
    h('button', { type: 'button', className: 'bl-entry', 'aria-haspopup': 'dialog',
      'aria-keyshortcuts': engine ? 'B' : undefined,
      onClick: () => { setFailed(false); setOpen(true) } },
      failed ? (isZh ? 'WebGL 不可用 · 已回到二维星图' : 'WebGL unavailable · 2D map') :
        isZh ? '◎  脑镜   /   3D' : '◎  Brain lens   /   3D', engine && !failed && h('kbd', null, 'B')),
    open && h(BrainLens, { state, isZh, newborn: result.newborn, baseline, lock,
      reduced: reduced || engine?.current?.reduced(),
      close: () => setOpen(false), fallback: () => { setFailed(true); setOpen(false) } }))
}

function BrainLens({ state, isZh, newborn, baseline, lock, reduced, close, fallback }) {
  const dialog = useRef(null), surface = useRef(null), scene = useRef(null), pane = useRef(null)
  const [zone, select] = useState(-1), [node, inspect] = useState(-1)
  const [hover, highlight] = useState(-1)
  const model = useMemo(() => brainMap(state), [state])
  const { zones, readings, states } = model
  const changes = brainDiff(readings, baseline)
  const current = zones[zone], detail = current?.nodes[node]
  const tr = (zh, en) => isZh ? zh : en
  const missing = tr('未适配', 'Unmapped')
  const name = o => isZh ? o.name : o.nameEn || o.tag || o.id
  const statusName = status => ({
    live: tr('有读数', 'Reported'), partial: tr('部分', 'Partial'),
    design_only: tr('仅设计', 'Design only'), unavailable: tr('不可用', 'Unavailable'),
  })[status] || missing
  const tone = (sys, lit) => ({ '--tone': lit ? sys.color : '#84919e' })
  const button = (props, ...children) => h('button', { type: 'button', ...props }, ...children)
  const navigate = (i, j = -1) => {
    highlight(-1)
    select(i)
    inspect(j)
    pane.current.scrollTop = 0
    pane.current.focus({ preventScroll: true })
  }
  const pick = i => current ? navigate(zone, i) : navigate(i)
  const back = () => detail ? navigate(zone) : current ? navigate(-1) : close()
  const items = current ? current.nodes : zones
  const routes = items.map(item => ({
    entity: item.sub || item.sys, status: item.status,
    sys: item.sys || current.sys, lit: item.lit ?? item.nodes.some(n => n.lit),
    count: item.nodes?.filter(n => n.lit).length,
  }))
  const keys = e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') back()
    else if (/^[1-7]$/.test(e.key) && routes[e.key - 1]) pick(e.key - 1)
    else if (!scene.current?.key(e.key)) return
    e.preventDefault()
    e.stopPropagation()
  }
  React.useLayoutEffect(() => {
    const el = dialog.current
    if (!el.showModal) { fallback(); return }
    el.showModal()
    const view = mountBrain(surface.current, fallback)
    scene.current = view
    return () => {
      view?.dispose()
      el.close()
    }
  }, [])
  React.useLayoutEffect(() => {
    scene.current?.update(zones, zone, node, hover, reduced)
  }, [model, zone, node, hover, reduced])
  function organView(o) {
    const raw = states[o.id], metrics = readings.get(o.id)
    const before = changes.get(o.id)
    return h('section', { key: o.id, className: 'bl-organ', 'data-organ': o.id },
      h('small', null, o.id, '   /   ', !metrics && (raw?.status === 'live' || raw?.status === 'partial') ? missing : statusName(raw?.status)),
      h('h3', null, name(o)),
      metrics ? metrics.map((m, i) => {
        const old = before?.[i]
        return h('div', { className: 'bl-value', key: i, 'data-metric': m.key },
          h('span', null, m.label), h('b', null, readingText(m)),
          old && h('em', null, tr('锁帧时  ', 'Before  '), old.label, '  ', readingText(old)),
          (m.source || m.updated_at) && h('small', null, [m.source, m.updated_at].filter(Boolean).join(' · ')))
      }) : h('p', null, missing),
      h('small', null, [raw?.source || state.source.label, raw?.updated_at || state.generated_at].filter(Boolean).join(' · ')),
      h('div', { className: 'bl-links' }, tr('覆盖', 'Covers'), o.covers.map(id => {
        const i = zones.findIndex(z => z.sys.id === SUB_BY_ID[id].sys)
        const j = zones[i].nodes.findIndex(n => n.sub.id === id)
        return button({ key: id, 'aria-pressed': id === detail.sub.id, onClick: () => navigate(i, j) }, id)
      })))
  }
  const focus = routes[hover] || routes[node]
  return h('dialog', { ref: dialog, className: 'bl', 'aria-label': tr('脑镜', 'Brain lens'),
    onKeyDown: keys, onCancel: e => { e.preventDefault(); back() },
    'data-quiet': !!reduced },
    h('div', { className: 'bl-top' },
      button({ onClick: close, className: 'bl-exit' }, '←  ABYSS'),
      h('strong', null, tr('脑镜', 'Brain lens')),
      h('span', null, state.source.kind.toUpperCase(), '  /  ', state.source.label),
      newborn && button({ className: 'bl-lock', 'aria-pressed': !!baseline,
        onClick: () => lock(baseline ? null : { readings, time: state.generated_at }) },
        baseline ? tr('解除锁帧', 'Unlock') : tr('锁帧对比', 'Freeze'))),
    h('div', { className: 'bl-space' },
      h('div', { className: 'bl-scope', ref: surface },
        h('canvas', { 'aria-hidden': true }),
        routes.map(({ entity, sys, lit }, i) => button({
          key: entity.id, className: 'bl-pin', 'data-pin': entity.id, style: tone(sys, lit),
          'aria-label': name(entity), 'aria-pressed': i === node || i === hover,
          onMouseEnter: () => highlight(i), onMouseLeave: () => highlight(-1),
          onClick: () => pick(i),
        }, entity.id))),
      h('div', { className: 'bl-caption' }, focus ? name(focus.entity) : tr('拖动旋转   /   滚轮或捏合缩放', 'Drag to orbit   /   Scroll or pinch to zoom')),
      h('div', { className: 'bl-controls' },
        ...[['-', '−'], ['0', tr('复位', 'Reset')], ['+', '+']].map(([key, label]) =>
          button({ key, onClick: () => scene.current?.key(key),
            'aria-label': key === '-' ? tr('缩小', 'Zoom out') : key === '+' ? tr('放大', 'Zoom in') : label }, label)))),
    h('div', { className: 'bl-pane', ref: pane, tabIndex: -1 },
      current ? button({ className: 'bl-back', onClick: back },
        '←  ', detail ? name(current.sys) : tr('全部系统', 'All systems')) :
        h('small', null, 'NEURAL ATLAS   /   ', tr('只读', 'READ ONLY')),
      h('h2', null, detail ? detail.sub.id + '  ' + name(detail.sub) : current ? name(current.sys) : tr('七大系统', 'Seven systems')),
      !current && h('p', null, SUBSYSTEMS.length, tr(' 个子系统   ·   ', ' subsystems   ·   '),
        readings.size, ' / ', ORGANS.length, tr(' 个器官有读数', ' organs reporting')),
      current && !detail && h('p', null, tr(current.sys.blurb, current.sys.blurbEn)),
      baseline && !current && h('div', { className: 'bl-changes' },
        h('small', null, tr('锁帧  ', 'Frozen  '), new Date(baseline.time).toLocaleTimeString(), '  /  ',
          changes.size, tr(' 个器官变化', ' changed')),
        [...changes.keys()].map(id => {
          const o = ORGAN_BY_ID[id], sub = SUB_BY_ID[o.covers[0]]
          const i = zones.findIndex(z => z.sys.id === sub.sys)
          return button({ key: id, 'data-change': id, onClick: () =>
            navigate(i, zones[i].nodes.findIndex(n => n.sub === sub)) }, name(o), ' ↗')
        })),
      detail ? detail.links.map(organView) :
        h('div', { className: 'bl-list' }, routes.map(({ entity, sys, lit, status, count }, i) =>
          button({ key: entity.id, 'data-route': entity.id, style: tone(sys, lit),
            onMouseEnter: () => highlight(i), onMouseLeave: () => highlight(-1),
            'aria-pressed': hover === i, onClick: () => pick(i) },
            h('b', null, entity.id), h('span', null, name(entity)),
            h('small', null, !lit ? missing : current ? statusName(status) : count + ' / ' + zones[i].nodes.length)))),
      h('p', { className: 'bl-note' }, tr('亮点表示有器官读数覆盖。多个节点可共用同一读数。', 'Lit nodes share organ readings across their covers.')),
      !current && h('small', { className: 'bl-keys' }, tr('1–7 选择 · 方向键旋转 · ± 缩放 · 0 复位 · Esc 返回', '1–7 select · Arrows rotate · ± zoom · 0 reset · Esc back')),
      !current && h('small', null, state.source.label, ' · ', state.generated_at)))
}

// Deterministic display geometry only. The seven locations are diagrammatic;
// no position, strand count, or motion is a physiological measurement.
function brainGeometry() {
  const { sin, cos, PI, pow, abs } = Math, tau = 2 * PI
  let seed = 7321
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
  const noise = () => random() - .5
  const positions = [
    [0, -.49, .34], [-.61, -.22, .56], [.61, -.22, .56],
    [-.32, .56, -.39], [.77, .29, .17], [-.77, .29, .17], [.32, .56, -.39],
  ]
  const vertices = [], indices = [], bundles = []
  const count = () => vertices.length / 8
  // The medial wall flattens into the central fissure. Two warped
  // crossing waves trace sulci continuously across the parameter seam.
  function surface(side, u, v, ice) {
    const x = cos(u) * cos(v), y = sin(v), z = sin(u) * cos(v)
    const a = z + .12 * sin(5*y + 3*x) + .055 * cos(10*x + 3*z)
    const b = y + .10 * cos(5*z - 2*x) + .052 * sin(12*z + 7*y)
    const ridge = sin(12*a + 5*x + 1.2*sin(8*b + side)) + .85*cos(13*b - 4*x + 2*a)
    const fold = 1 - Math.exp(-2.3 * ridge * ridge)
    const r = ice ? .978 + .064*fold : .889 + .137*fold
    const medial = 1 - .38*x
    return [side * (.024 + .98 * pow(.5+.5*x,1.34) * r * (1+.14*y-.08*z*z)),
      .135 + .665*y*medial*r + .025*z - .04*z*z,
      .93*z*r*medial*(1 - .04*y), fold]
  }
  function cortex(side, u, v, ice) {
    const [x,y,z,fold] = surface(side,u,v,ice)
    const [a,b,c] = surface(side,u+.004,v,ice)
    const [d,e,f] = surface(side,u,v+.004,ice)
    const nx = (c-z)*(e-y)-(b-y)*(f-z)
    const ny = (a-x)*(f-z)-(c-z)*(d-x)
    const nz = (b-y)*(d-x)-(a-x)*(e-y)
    const norm = side / (Math.hypot(nx,ny,nz) || 1)
    const sparkle = pow(random(), 8)
    vertices.push(x,y,z,nx*norm,ny*norm,nz*norm,ice ? 0 : 1.27 + sparkle * 1.8,
      ice ? .22+.78*fold : (.03+.97*fold) * (.22 + .36*random() + sparkle*.53))
  }
  for (const side of [-1, 1]) {
    const base = count(), cols = 184, rows = 108
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const k = count(), l = k - cols - 1
      cortex(side, tau*i/cols, PI*(j/rows - .5), true)
      if (i && j && l > base) indices.push(l-1, l, k, k, k-1, l-1)
    }
  }
  const cloud = count()
  for (const side of [-1, 1]) for (let i = 0; i < 72000; i++)
    cortex(side, tau*random(), Math.asin(2*random()-1), false)
  for (let i = 0; i < 4300; i++) {
    vertices.push(noise()*4,noise()*3,noise()*3,0,0,1,1+random()**6*2,random()**4*.64)
  }
  const endCloud = count()

  // Sweep curved axons from the stem into the two lobes. The final
  // interpolation weight lets one bundle unfold without moving the stem.
  SYSTEMS.forEach((sys, i) => {
    const origin = positions[i], subs = SUBS_BY_SYS[sys.id]
    const color = sys.color.match(/[a-f0-9]{2}/gi).map(s => parseInt(s, 16) / 255)
    subs.forEach((sub, j) => {
      const angle = tau*j/subs.length
      const tip = [origin[0]+.18*sin(angle), origin[1]+.15*cos(angle), origin[2]+.29*sin(angle+.8)]
      const fan = [.72*sin(angle), .64*cos(angle), .22*sin(2*angle)]
      const start = count()
      for (let s = 0; s < 19; s++) {
        const a = tau * (s + random()) / 19, radius = .016 + random()**2*.13
        const twist = 1 + random() * 2
        const left = (Math.sign(tip[0]) || 1) * (j%2 ? 1 : -1)
        let last
        for (let k = 0; k <= 48; k++) {
          const t = k / 48, q = 1-t, e = t*t*(3-2*t)
          const envelope = sin(PI*t), w = radius * (q*.56 + envelope), phase = a + t*twist
          const x = tip[0]*e + left*envelope*(.09-.23*cos(PI*t)) + w*sin(phase) + q*.039*sin(10*t+i)
          const y = -1.13*q*q*q + tip[1]*e + envelope*(.07+.18*cos(angle)) + w*.69*cos(phase)
          const z = .12*q + tip[2]*e + envelope*(.42*sin(angle)-.08) + w*cos(phase)
          const point = [x,y,z, e,0,0, 0, (.067 + .49*t)*(s%4 ? .48 : 1.7)]
          if (last) vertices.push(...last, ...point)
          last = point
        }
      }
      const lights = count()
      for (let k = 0; k < 80; k++) {
        const r = .16 * random()**2
        vertices.push(...tip.map(x => x + r*noise()), 1,0,0, 1+random()*2, .65)
      }
      vertices.push(...tip, 1,0,0, 50, .27, ...tip, 1,0,0, 13, .86, ...tip, 1,0,0, 6, 1)
      bundles.push({ i, j, tip, fan, color, start, lights, end: count() })
    })
  })
  return { points: new Float32Array(vertices), mesh: new Uint16Array(indices), cloud, endCloud, bundles, positions }
}

function brainRenderer(gl) {
  const program = gl.createProgram()
  function shader(type, source) {
    const part = gl.createShader(type)
    gl.shaderSource(part, source)
    gl.compileShader(part)
    gl.attachShader(program, part)
    gl.deleteShader(part)
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 pos, normal;
    attribute vec2 ink;
    uniform mat3 turn;
    uniform vec3 scale, offset, tint;
    uniform float alpha;
    uniform mediump float pass;
    varying vec4 color;
    void main(){
      vec3 p = turn * (pos + offset * normal.x);
      float w = 1.0 - p.z * .19;
      gl_Position = vec4(p.xy * scale.xy, -p.z*.33, w);
      gl_PointSize = max(1., scale.z * ink.x / w);
      float depth = clamp(.78 + p.z*.37,.26,1.22);
      if(pass < 1.5){
        vec3 n = normalize(turn * normal);
        float rim = pow(1.-min(abs(n.z),1.), 3.);
        float top = max(0., dot(n, vec3(-.32,.8,.5)));
        vec3 ice = mix(vec3(.03,.28,.66), vec3(.56,.9,1.), min(1., rim + top*.77));
        float light = pass < .5 ? ink.y*(.017 + .22*rim + .24*pow(top,5.)) :
          ink.y*(.23 + .62*rim + .82*top);
        color = vec4(ice, light * depth * alpha);
      } else {
        color = vec4(tint, ink.y * depth * alpha);
      }
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform float pass;
    varying vec4 color;
    void main(){
      float a = color.a;
      if(pass == 1. || pass == 3.){
        vec2 xy = gl_PointCoord*2.-1.;
        float d = max(0.,1.-dot(xy,xy));
        a *= pass == 3. ? d*d*d : d;
      }
      gl_FragColor = vec4(color.rgb,a);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const geo = brainGeometry()
  const vbo = gl.createBuffer(), ibo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, geo.points, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.mesh, gl.STATIC_DRAW)
  for (const [name, n, offset] of [['pos',3,0],['normal',3,12],['ink',2,24]]) {
    const loc = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, offset)
  }
  const u = {}
  for (const key of ['turn','scale','pass','alpha','tint','offset']) u[key] = gl.getUniformLocation(program, key)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE)
  // Transparent additive layers are order independent. Keep the CSS deep-water backdrop.
  gl.colorMask(true, true, true, false)
  const { bundles, positions, cloud, endCloud } = geo, indexCount = geo.mesh.length
  function render(turn, scale, zones, zone, node, hover, spread) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniformMatrix3fv(u.turn, false, turn)
    gl.uniform3fv(u.scale, scale)
    gl.uniform3f(u.offset, 0, 0, 0)
    gl.uniform1f(u.alpha, 1 - spread*.68)
    gl.uniform1f(u.pass, 0)
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0)
    gl.uniform1f(u.pass, 1)
    gl.drawArrays(gl.POINTS, cloud, endCloud-cloud)
    const pins = zone < 0 ? positions : []
    for (const b of bundles) {
      const { i, j, tip, fan, color, start, lights, end } = b
      const active = zone === i
      const lit = zones[i].nodes[j].lit
      const emphasized = zone < 0 ? hover === i : active && (hover === j || node === j)
      const dim = zone >= 0 && !active || (hover >= 0 || node >= 0) && !emphasized
      const delta = fan.map((v, k) => active ? (v-tip[k])*spread : 0)
      if (active) pins[j] = tip.map((v, k) => v + delta[k])
      gl.uniform3fv(u.offset, delta)
      gl.uniform3fv(u.tint, lit ? color : [.32,.38,.44])
      gl.uniform1f(u.pass, 2)
      gl.uniform1f(u.alpha, !lit ? .018 : dim ? .16 : emphasized ? 1.8 : 1)
      gl.drawArrays(gl.LINES, start, lights-start)
      gl.uniform1f(u.pass, 3)
      gl.uniform1f(u.alpha, !lit ? .1 : dim ? .17 : emphasized ? 1.5 : 1)
      gl.drawArrays(gl.POINTS, lights, lit ? end-lights : 5)
    }
    return pins
  }
  return { render, dispose() {
    gl.deleteBuffer(vbo)
    gl.deleteBuffer(ibo)
    gl.deleteProgram(program)
  } }
}

function mountBrain(root, fallback) {
  const canvas = root.querySelector('canvas')
  let gl, renderer
  try {
    gl = canvas.getContext('webgl', { alpha: false, depth: false, antialias: true, preserveDrawingBuffer: false })
    if (!gl) throw Error('WebGL unavailable')
    renderer = brainRenderer(gl)
  } catch {
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    fallback()
    return
  }
  let yaw, pitch, zoom, frame, started, spread = 0
  let zones, zone = -1, node = -1, hover = -1, quiet, signature
  const points = new Map()
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  function reset() {
    yaw = zone < 0 ? -.13 : 0
    pitch = zone < 0 ? .5 : .08
    zoom = 1
  }
  reset()
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(ms) {
    frame = null
    const w = root.clientWidth, h = root.clientHeight
    if (!w || !h || !zones || document.hidden) return
    const ratio = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3400000/(w*h)))
    const width = Math.round(w*ratio), height = Math.round(h*ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (zone >= 0 && spread < 1) {
      started ??= ms
      spread = quiet ? 1 : 1 - (1 - Math.min(1,(ms-started)/460))**3
      if (spread < 1) schedule()
    }
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch)
    // Column-major yaw then pitch. DOM targets use the same perspective divide as WebGL.
    const turn = [a,b*d,-b*c, 0,c,d, b,-a*d,a*c]
    const size = Math.min(w*.41,h*.395)*zoom
    const pins = renderer.render(turn, [2*size/w,2*size/h,ratio*clamp(size/300,.76,1.8)],
      zones, zone, node, hover, spread)
    root.querySelectorAll('.bl-pin').forEach((el, i) => {
      const [x,y,z] = pins[i]
      const depth = x*turn[2] + y*turn[5] + z*turn[8]
      const k = size/(1-depth*.19)
      el.style.left = w/2 + k*(x*a+z*b) + 'px'
      el.style.top = h/2 - k*(x*turn[1]+y*c+z*turn[7]) + 'px'
      el.style.zIndex = String(30 + Math.round(depth*10))
    })
    root.dataset.view = [yaw,pitch,zoom].map(n => n.toFixed(3)).join(',')
  }
  function key(k) {
    if (k === '0') reset()
    else if (k === '+' || k === '=') zoom *= 1.2
    else if (k === '-') zoom /= 1.2
    else if (k === 'ArrowLeft') yaw -= .18
    else if (k === 'ArrowRight') yaw += .18
    else if (k === 'ArrowUp') pitch -= .16
    else if (k === 'ArrowDown') pitch += .16
    else return false
    zoom = clamp(zoom, .55, 2.6)
    pitch = clamp(pitch,-1.55,1.55)
    schedule()
    return true
  }
  function distance() {
    const [a,b] = points.values()
    return Math.max(1, Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  function down(e) {
    if (e.button !== 0 || points.size >= 2) return
    points.set(e.pointerId, e)
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e) {
    const last = points.get(e.pointerId)
    if (!last) return
    const pinch = points.size === 2 && distance()
    points.set(e.pointerId, e)
    if (pinch) zoom = clamp(zoom*distance()/pinch,.55,2.6)
    else {
      yaw += (e.clientX-last.clientX)*.009
      pitch = clamp(pitch+(e.clientY-last.clientY)*.009,-1.55,1.55)
    }
    schedule()
  }
  function wheel(e) {
    e.preventDefault()
    zoom = clamp(zoom*Math.exp(-e.deltaY*(e.deltaMode ? .04 : .0015)),.55,2.6)
    schedule()
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(root)
  const events = { pointerdown: down, pointermove: move, lostpointercapture: e => points.delete(e.pointerId),
    wheel, webglcontextlost: fallback }
  for (const [k, fn] of Object.entries(events)) canvas.addEventListener(k, fn, { passive: false })
  document.addEventListener('visibilitychange', schedule)
  return { key,
    update(next, i, j, over, reduced) {
      const mask = next.map(z => z.nodes.map(n => +n.lit).join('')).join('')
      if (i === zone && j === node && over === hover && reduced === quiet && signature === mask) return
      zones = next
      signature = mask
      quiet = reduced
      hover = over
      node = j
      if (i !== zone) {
        zone = i
        started = null
        spread = 0
        reset()
      }
      schedule()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      for (const [k, fn] of Object.entries(events)) canvas.removeEventListener(k, fn)
      renderer.dispose()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

    function MotionSwitch({ t, reduced, motionOn, toggle }) {
  const label = t(reduced ? 'action.motionReduced' : motionOn ? 'action.motionPause' : 'action.motionPlay')
  return h('button', { className: 'tw-motion', type: 'button', disabled: reduced, onClick: toggle,
    title: label, 'aria-label': label }, h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
    h('path', { fill: 'currentColor', d: motionOn && !reduced ? 'M4 2h3v12H4zM9 2h3v12H9z' : 'M4 2l10 6-10 6z' })))
}

function InputMeter({ signal, learned }) {
  return h('div', { className: 'bp-meter' },
    h('span', null, 'INPUT SIGNAL'),
    h('strong', null, String(signal).padStart(2, '0'), h('small', null, ' / 02')),
    h('div', null, [0,1].map(i => h('i', { key: i, 'data-lit': signal > i }))),
    h('b', { key: learned ? 'stamp' : 'mode' }, learned ? 'MEM   #01' : 'CALIBRATION'))
}

function NewbornRoom({ lifeTheme, openSettings, settingsOpen, t, isZh, session, update, adopt, onExit, demo, reduced, hidden }) {
  const s = session.state
  const asleep = s.rhythm.asleep
  const [ripple, setRipple] = useState(0)
  const [sample, setSample] = useState(false)
  const [motionOn, setMotion] = useState(true)
  const [info, setInfo] = useState(false)
  const tap = useRef(null)
  const send = useCallback(type => {
    const now = Date.now()
    update(prev => ({ ...prev, state: stepNewborn(prev.state, { type }, now), now }))
  }, [update])
  // Wake only at the next boundary. All elapsed time is settled by the engine.
  useEffect(() => {
    if (session.fresh || hidden === 'hidden') return
    const due = Math.min(
      s.rhythm.at + NB_MINUTE,
      s.pending ? s.lastTap + NEWBORN_GAP : Infinity,
      s.attention === 'signal' ? s.lastTap + 3000 : Infinity,
      s.energy < 80 ? s.energyAt + 10000 : Infinity,
      s.calm > 50 ? s.calmAt + 30000 : Infinity)
    if (!Number.isFinite(due)) return
    const id = window.setTimeout(() => send('tick'), Math.max(0, due - Date.now()))
    return () => window.clearTimeout(id)
  }, [s, send, hidden, session.fresh])
  useEffect(() => { if (!sample) tap.current?.focus({ preventScroll: true }) }, [sample, session.fresh])
  const button = (key, onClick, attrs) => h('button', { type: 'button', onClick, ...attrs }, t('nb.' + key))
  if (sample) return h(React.Fragment, null,
    h('div', { className: 'nb-sample' }, t('connect.start.sampleTag'), button('back', () => setSample(false))),
    h('div', { className: 'fh-viewport' }, h('div', { className: 'fh-v20 v20 life' },
      h(RoomStage, { lifeTheme, reference: true, t, isZh, result: { phase: 'ready', state: EXAMPLE_STATE }, lifetime: resolveLifetime(EXAMPLE_STATE), callProviders: [],
        prefersReduced: reduced, motionOn, motionActive: !reduced && motionOn && hidden !== 'hidden',
        onToggleMotion: () => setMotion(v => !v), onOpenConnect: () => setSample(false) }))))
  const backdrop = h(LifeBackdrop, { theme: lifeTheme, nursery: !session.fresh,
    active: !reduced && motionOn && hidden !== 'hidden' && !settingsOpen && !asleep })
  if (session.fresh) return h('section', { className: 'nb-room backplane nb-adoption' }, backdrop,
    h('div', { className: 'nb-dialog' },
      h('img', { src: MEDIA.newborn, alt: '' }),
      h('h1', null, t('nb.first')),
      h('p', null, t('nb.invite')),
      h('div', { className: 'nb-actions' }, button('adopt', adopt, { className: 'nb-adopt' })),
      h('p', null, t('nb.local')),
      button('sample', () => setSample(true))))
  const state = projectNewborn(s, session.now, t)
  const trail = s.learned && s.count && !s.pending
    ? t('nb.taps') + ' ' + s.count + '  →  ' + (s.count === 2 ? '#01' : '×') + '  →  ' + state.organs[5].metrics[0].label
    : ''
  const asking = s.response === 'ask'
  const respond = type => {
    if (type === 'tap' && asleep) setRipple(v => v + 1)
    send(type)
    tap.current?.focus({ preventScroll: true })
  }
  return h('section', { className: 'nb-room backplane', 'data-still': reduced || !motionOn || hidden === 'hidden', 'data-response': s.response, 'data-action': s.action },
    backdrop,
    h('div', { className: 'nb-main' },
      h('header', null,
        h('strong', null, h(BrandMark, { size: 26 }), 'dsh-fisharium', h('small', null, 'NEWBORN / 新生鱼')),
        h('div', { className: 'nb-links' },
          h('button', { type: 'button', className: 'nb-settings', 'aria-haspopup': 'dialog', onClick: openSettings }, t('action.settings')),
          demo ? button('sample', () => setSample(true)) : button('exit', () => onExit(false)))),
      h('div', { className: 'nb-socket', 'aria-hidden': true, onClick: () => respond('tap') },
        asleep ? h('div', { className: 'nb-water' }, ripple ? h('i', { key: ripple }) : null)
          : h(InputMeter, { signal: s.pending || s.count, learned: s.learned }),
        h('img', { alt: '', src: MEDIA.newborn + (asleep ? '#sleep' : ''), draggable: false })),
      h('div', { className: 'nb-dialog' },
        h('div', { className: 'nb-rhythm' },
          h('strong', null, t(asleep ? 'nb.sleeping' : 'nb.waking')),
          h('span', null, t('nb.pressure') + ' ' + Math.round(s.rhythm.pressure * 100) + '%'),
          !asleep && h('span', null, t('nb.energy') + ' ' + s.energy)),
        h('h1', { 'aria-live': 'polite' }, t('nb.' + s.response, { n: s.pending || s.count })),
        h('p', null, t(asleep ? 'nb.quiet' : asking ? 'nb.teach' : s.learned ? 'nb.retry' : 'nb.hint')),
        h('div', { className: 'nb-actions' },
          button('tap', () => respond('tap'), { className: 'nb-tap', ref: tap,
            onKeyDown: e => { if (e.repeat) e.preventDefault() } }),
          asking ? button('confirm', () => respond('confirm'), { className: 'nb-confirm' }) : null),
        h('div', { className: 'nb-memory' }, asleep ? null : s.learned ? h(React.Fragment, null,
          h('span', null, t('nb.record')), button('forget', () => respond('forget'))) : t('nb.empty'))),
      h('footer', null,
        h('span', null, t('nb.local'), session.volatile ? h('b', { role: 'alert' }, ' · ' + t('nb.volatile')) : null),
        h(MotionSwitch, { t, reduced, motionOn, toggle: () => setMotion(v => !v) }),
        button('connect', () => demo ? setInfo(v => !v) : onExit(true), demo ? { 'aria-expanded': info } : {}),
        info ? h('p', { role: 'status' }, t('nb.info')) : null)),
    h(Pelagic, { isZh, result: { phase: 'ready', state, newborn: true, trail, surface: t('nb.surface') }, reduced: reduced || !motionOn, blocked: false, newbornT: t }))
}

    /* Fisharium mobile / narrow "看鱼" view.
   DOM-only alternative to the 1080×563 Room and 1920×1032 ABYSS canvas.
   It reads the same adapter state; desktop paths stay untouched. */

function useMobileWidth() {
  const query = '(max-width: 760px)'
  const read = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
    ? window.matchMedia(query).matches : false
  const [narrow, setNarrow] = useState(read)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mq = window.matchMedia(query)
    const onChange = () => setNarrow(mq.matches)
    onChange()
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange)
    else if (typeof mq.addListener === 'function') mq.addListener(onChange)
    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange)
      else if (typeof mq.removeListener === 'function') mq.removeListener(onChange)
    }
  }, [])
  return narrow
}

function mobClock(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const p = (n) => String(n).padStart(2, '0')
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
}

function mobVideoSrc(name) {
  // Same-origin URL: DSH Mobile's CSP allows media from 'self' only, so the
  // desktop data: video blobs would be blocked on a phone. The Fisharium host
  // half serves these package media files read-only.
  return '/api/fisharium/media/pet-' + encodeURIComponent(name) + '.webm'
}

function mobNum(value, unit) {
  const s = (typeof value === 'number' && Number.isFinite(value)) ? fmtNumber(value) : '？'
  const u = typeof unit === 'string' ? unit : ''
  return s + (u ? (/^\d/.test(u) ? ' ' : '') + u : '')
}

function mobItemValue(item) {
  if (!item) return '？'
  if (item.enum !== undefined) return String(item.enum)
  if (typeof item.value === 'number' && Number.isFinite(item.value)) return mobNum(item.value, item.unit)
  if (typeof item.pct === 'number' && Number.isFinite(item.pct)) return fmtNumber(item.pct) + '%'
  return '？'
}

function mobOrganStateMap(state) {
  const out = {}
  const list = state && Array.isArray(state.organs) ? state.organs : []
  for (const o of list) if (o && o.id) out[o.id] = o
  return out
}

function mobSubStatus(organStates, subId) {
  const linked = ORGANS_BY_SUB[subId] || []
  return aggregateStatus(linked.map((o) => (organStates[o.id] && organStates[o.id].status) || 'locked'))
}

function mobStatusText(status) {
  if (status === 'locked' || !status) return '未接入'
  if (status === 'live') return '在线'
  if (status === 'partial') return '部分'
  if (status === 'design_only') return '仅设计'
  if (status === 'unavailable') return '不可用'
  return String(status)
}

function MobileTop(props) {
  const { t, state, onBack, showSource, adapterList, effectiveAdapterId, onChooseAdapter, onOpenSettings } = props
  const src = state && state.source ? state.source : null
  const kind = src && src.kind ? String(src.kind).toUpperCase() : ''
  const sample = !!(src && (src.kind === 'demo' || src.kind === 'fixture' || src.kind === 'replay'))
  return h('header', { className: 'mob-head' },
    h('div', { className: 'mob-headrow' },
      onBack ? h('button', { type: 'button', className: 'mob-backbtn', onClick: onBack, 'aria-label': '返回' }, '‹') : null,
      h('div', { className: 'mob-brandline' },
        h(BrandMark, { className: 'mob-brandmark', size: 20 }),
        h('b', null, 'FISHARIUM'),
        h('span', { className: 'mob-brandcn' }, '鱼境')
      ),
      h('div', { className: 'mob-headacts' },
        adapterList && adapterList.length > 1 && onChooseAdapter
          ? h('select', {
              className: 'mob-adapterselect', 'aria-label': t('adapter.choose'), value: effectiveAdapterId || '',
              onChange: (e) => onChooseAdapter(e.target.value),
            }, adapterList.map((a) => h('option', { key: a.id, value: a.id }, a.label || a.id)))
          : null,
        onOpenSettings ? h('button', { type: 'button', className: 'mob-ghostbtn', onClick: onOpenSettings }, '设置') : null
      )
    ),
    showSource && src ? h('div', { className: 'mob-sourcerow' },
      h('span', { className: 'mob-kindchip', 'data-kind': src.kind || '' }, kind || '—'),
      h('span', { className: 'mob-srclabel' }, src.label || '未接入'),
      h('span', { className: 'mob-srcmeta' },
        (sample ? (src.kind === 'replay' ? '一次性回放 · 不是实时' : '示例 · 非实时') : '当前适配器')
        + ' · ' + mobClock(state.generated_at))
    ) : null
  )
}

function MobileHome(props) {
  const { state, t, isZh, onDive, onCall, onOpenConnect } = props
  const fish = state.fish || {}
  const brand = state.brand || {}
  const overview = state.overview && typeof state.overview === 'object' ? state.overview : {}
  const readouts = state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
  const strip = Array.isArray(overview.strip) ? overview.strip : []
  const kpis = Array.isArray(overview.kpis) ? overview.kpis : []
  const bars = Array.isArray(readouts.bars) ? readouts.bars : []
  const rows = Array.isArray(readouts.rows) ? readouts.rows : []
  const top = strip.slice(0, 4)
  const moreStrip = strip.slice(4)
  const name = fish.name || brand.title || 'Fisharium'
  const extraCount = moreStrip.length + kpis.length + bars.length + rows.length
  return h(React.Fragment, null,
    h('div', { className: 'mob-hero' },
      h(LifeBackdrop, { theme: props.lifeTheme, active: props.backdropActive }),
      h('video', {
        className: 'mob-herovideo', src: mobVideoSrc('idleBreath'), autoPlay: true, loop: true, muted: true,
        playsInline: true, preload: 'auto', 'aria-hidden': 'true',
      }),
      h('div', { className: 'mob-heroshade', 'aria-hidden': 'true' }),
      h('div', { className: 'mob-herotext' },
        h('small', null, 'FISHARIUM / ROOM'),
        h('h1', null, name),
        h('p', null, [fish.variant, brand.observer_label].filter(Boolean).join(' · '))
      )
    ),
    h('section', { className: 'mob-block' },
      h('div', { className: 'mob-blockhead' }, h('h2', null, '此刻'), h('span', null, 'NOW')),
      top.length
        ? h('div', { className: 'mob-statgrid' }, top.map((it, i) => h('div', { key: (it.key || 's') + ':' + i, className: 'mob-stat' },
            h('span', { className: 'mob-statlbl' }, it.label || it.key || '—'),
            h('b', { className: 'mob-statval' }, mobItemValue(it))
          )))
        : h('p', { className: 'mob-muted' }, '这个数据源没有提供 overview.strip。'),
      kpis.length ? h('div', { className: 'mob-kpirow' }, kpis.map((it, i) => h('div', { key: (it.key || 'k') + ':' + i, className: 'mob-kpi' },
        h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
      ))) : null,
      extraCount ? h('details', { className: 'mob-details' },
        h('summary', null, '更多读数 · ' + extraCount + ' 项'),
        moreStrip.length ? h('div', { className: 'mob-readlist' }, moreStrip.map((it, i) => h('div', { key: (it.key || 'm') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
        ))) : null,
        bars.length ? h('div', { className: 'mob-readlist' }, bars.map((it, i) => h('div', { key: (it.key || 'b') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, typeof it.pct === 'number' ? fmtNumber(it.pct) + '%' : mobItemValue(it))
        ))) : null,
        rows.length ? h('div', { className: 'mob-readlist' }, rows.map((it, i) => h('div', { key: (it.key || 'r') + ':' + i, className: 'mob-readrow' },
          h('span', null, it.label || it.key || '—'), h('b', null, mobItemValue(it))
        ))) : null
      ) : null
    ),
    h('div', { className: 'mob-actions' },
      h('button', { type: 'button', className: 'mob-bigbtn mob-divebtn', onClick: onDive },
        h('span', { className: 'mob-bigicon', 'aria-hidden': 'true' }, '↓'),
        h('span', null, h('b', null, '下潜 · 系统星图'), h('small', null, '7 个系统 · 37 个子系统'))
      ),
      h('button', { type: 'button', className: 'mob-bigbtn mob-callbtn', onClick: onCall },
        h('span', { className: 'mob-bigicon', 'aria-hidden': 'true' }, '☎'),
        h('span', null, h('b', null, '和她视频通话'), h('small', null, '手机麦克风 · 带她看外面'))
      )
    ),
    !state.source ? h('button', { type: 'button', className: 'mob-ghostbtn mob-connectlink', onClick: onOpenConnect }, '接入你的鱼') : null,
    h('p', { className: 'mob-footnote' }, isZh ? '只读观测：这里不会改写你的鱼屋状态。' : 'Read-only: this view never writes back.')
  )
}

function MobileSystems(props) {
  const { state, onOpen } = props
  const organStates = mobOrganStateMap(state)
  return h('div', { className: 'mob-page' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, 'ABYSS / SYSTEMS'),
      h('h1', null, '系统星图'),
      h(BrainGate, { result: props.result, isZh: props.isZh, reduced: props.reduced }),
      h('p', null, '7 个系统 · 点开看子系统，没数据的会写明未接入。')
    ),
    h('div', { className: 'mob-syslist' }, SYSTEMS.map((sys, i) => {
      const subs = SUBSYSTEMS.filter((x) => x.sys === sys.id)
      const mapped = subs.filter((x) => mobSubStatus(organStates, x.id) !== 'locked').length
      return h('button', {
        key: sys.id, type: 'button', className: 'mob-syscard', style: { '--mob-accent': sys.color || '#8aefff' },
        onClick: () => onOpen(sys.id),
      },
        h('span', { className: 'mob-sysnum' }, String(i + 1).padStart(2, '0')),
        h('span', { className: 'mob-systitle' }, h('b', null, sys.name), h('small', null, sys.tag)),
        h('span', { className: 'mob-sysmeta' }, mapped + '/' + subs.length + ' 有读数')
      )
    }))
  )
}

function MobileSystem(props) {
  const { state, sys, isZh, onOpenSub } = props
  const organStates = mobOrganStateMap(state)
  const subs = SUBSYSTEMS.filter((x) => x.sys === sys.id)
  return h('div', { className: 'mob-page' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, sys.code + ' / ' + sys.tag),
      h('h1', null, sys.name),
      h('p', null, isZh ? sys.blurb : (sys.blurbEn || sys.blurb))
    ),
    h('div', { className: 'mob-sublist' }, subs.map((sub) => {
      const status = mobSubStatus(organStates, sub.id)
      return h('button', { key: sub.id, type: 'button', className: 'mob-subcard', onClick: () => onOpenSub(sub.id) },
        h('span', { className: 'mob-subid' }, sub.id),
        h('span', { className: 'mob-submain' }, h('b', null, sub.name), h('small', null, sub.tag)),
        h('i', { className: 'mob-statuschip', 'data-s': status }, mobStatusText(status))
      )
    }))
  )
}

function MobileSubsystem(props) {
  const { state, sub, isZh } = props
  const organStates = mobOrganStateMap(state)
  const linked = ORGANS_BY_SUB[sub.id] || []
  const series = (state.history && Array.isArray(state.history.series) ? state.history.series : [])
    .filter((s) => s && s.target_id === sub.id && Array.isArray(s.points) && s.points.length >= 2)
  return h('div', { className: 'mob-page mob-detailpage' },
    h('div', { className: 'mob-pagehead' },
      h('small', null, sub.id + ' / ' + sub.tag),
      h('h1', null, sub.name),
      h('p', { className: 'mob-desc' }, sub.desc)
    ),
    linked.map((organ) => {
      const o = organStates[organ.id]
      const status = (o && o.status) || 'locked'
      const metrics = o && Array.isArray(o.metrics) ? o.metrics : []
      return h('section', { key: organ.id, className: 'mob-panel' },
        h('div', { className: 'mob-panelhead' },
          h('h2', null, dataName(organ, isZh)),
          h('i', { className: 'mob-statuschip', 'data-s': status }, mobStatusText(status))
        ),
        metrics.length
          ? h('dl', { className: 'mob-metriclist' }, metrics.map((m) => h('div', { key: m.key, className: 'mob-metricrow' },
              h('dt', null, m.label || m.key), h('dd', null, mobNum(m.value, m.unit))
            )))
          : h('p', { className: 'mob-muted' }, '未接入 — 这个数据源没有提供这组器官的读数。')
      )
    }),
    h('section', { className: 'mob-panel' },
      h('div', { className: 'mob-panelhead' }, h('h2', null, '历史'), h('small', null, 'HISTORY')),
      series.length
        ? series.map((s, i) => h('div', { key: (s.metric_key || 's') + ':' + i, className: 'mob-history' },
            h('div', { className: 'mob-historykey' }, String(s.metric_key || 'series')),
            h('div', { className: 'mob-spark' }, h(DynSparkline, { points: s.points, label: String(s.metric_key || 'series') + ' history' })),
            h('small', null, s.points.length + ' 点')
          ))
        : h('p', { className: 'mob-muted' }, '还没有历史 — 数据源没有提供时间序列，不画假线。')
    )
  )
}

function MobileCamera(props) {
  const { provider, canLook, isZh } = props
  const [phase, setPhase] = useState('idle')
  const [facing, setFacing] = useState('environment')
  const [issue, setIssue] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const generation = useRef(0)

  const stopStream = () => {
    const stream = streamRef.current
    streamRef.current = null
    if (stream && typeof stream.getTracks === 'function') {
      for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }
    }
    if (videoRef.current) { try { videoRef.current.srcObject = null } catch (e) {} }
  }

  const stop = () => {
    generation.current += 1
    stopStream()
    setPhase('idle')
    setIssue('')
    setNotice('')
  }

  const open = async (nextFacing) => {
    const mode = nextFacing || facing
    generation.current += 1
    const token = generation.current
    stopStream()
    setIssue('')
    setNotice('')
    setPhase('requesting')
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        const err = new Error('getUserMedia unavailable')
        err.name = 'NotSupportedError'
        throw err
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      if (token !== generation.current) {
        for (const track of stream.getTracks()) { try { track.stop() } catch (e) {} }
        return
      }
      streamRef.current = stream
      setFacing(mode)
      setPhase('ready')
    } catch (err) {
      if (token !== generation.current) return
      const name = err && err.name ? String(err.name) : ''
      setPhase('error')
      setIssue(name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError'
        ? '摄像头权限没有开：请在浏览器地址栏允许摄像头，再点一次。'
        : (name === 'NotFoundError' || name === 'DevicesNotFoundError')
          ? '没找到可用的摄像头。'
          : (name === 'NotReadableError' || name === 'TrackStartError')
            ? '摄像头被别的应用占着，关掉它再试。'
            : '摄像头打不开：' + (err && err.message ? String(err.message).slice(0, 120) : '未知原因'))
    }
  }

  const flip = () => { void open(facing === 'environment' ? 'user' : 'environment') }

  const look = async () => {
    if (busy) return
    if (!provider) { setNotice('这个通话提供方不支持「让她看看」。'); return }
    if (!canLook) { setNotice('先点下面的「接通」，接通后再让她看。'); return }
    const v = videoRef.current
    if (phase !== 'ready' || !v || !v.videoWidth) { setNotice('先把手机摄像头打开。'); return }
    setBusy(true)
    setNotice('把这张画面递给她…')
    try {
      const maxSide = 1024
      const scale = Math.min(1, maxSide / Math.max(v.videoWidth, v.videoHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(v.videoWidth * scale))
      canvas.height = Math.max(1, Math.round(v.videoHeight * scale))
      const g = canvas.getContext('2d')
      g.drawImage(v, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
      await provider.sendPhoto(dataUrl, '')
      setNotice('发出去了。等她的字幕和声音。')
    } catch (err) {
      setNotice(String(err && err.message ? err.message : err))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => () => {
    generation.current += 1
    stopStream()
  }, [])

  useEffect(() => {
    if (phase !== 'ready') return
    const v = videoRef.current
    const stream = streamRef.current
    if (!v || !stream || v.srcObject === stream) return
    v.srcObject = stream
    const p = typeof v.play === 'function' ? v.play() : null
    if (p && typeof p.catch === 'function') p.catch(() => {})
  }, [phase])

  return h('section', { className: 'mob-panel mob-camera' },
    h('div', { className: 'mob-panelhead' },
      h('h2', null, '带她看外面'),
      h('i', { className: 'mob-statuschip', 'data-s': phase === 'ready' ? 'live' : 'locked' },
        phase === 'ready' ? '摄像头开着' : phase === 'requesting' ? '请求权限…' : phase === 'error' ? '打不开' : '没开')
    ),
    phase === 'ready'
      ? h('div', { className: 'mob-camstage' },
          h('video', { ref: videoRef, className: 'mob-campreview', autoPlay: true, muted: true, playsInline: true, 'aria-label': '手机摄像头预览' }),
          h('div', { className: 'mob-camcontrols' },
            h('button', { type: 'button', className: 'mob-primarybtn', onClick: () => { void look() }, disabled: busy || !canLook }, busy ? '递过去中…' : '让她看看'),
            h('button', { type: 'button', className: 'mob-ghostbtn', onClick: flip, disabled: busy }, '翻转'),
            h('button', { type: 'button', className: 'mob-ghostbtn', onClick: stop, disabled: busy }, '关闭')
          )
        )
      : h('div', { className: 'mob-camidle' },
          h('p', null, isZh
            ? '打开手机摄像头（默认后置）。画面只在你点「让她看看」时发一张给她；不传视频流，不录像。'
            : 'Opens the phone camera. A single photo is sent only when you tap “让她看看”; no video stream is uploaded or recorded.'),
          h('button', { type: 'button', className: 'mob-primarybtn', onClick: () => { void open(facing) }, disabled: phase === 'requesting' }, phase === 'requesting' ? '请求权限…' : '打开手机摄像头')
        ),
    issue ? h('p', { className: 'mob-issue', role: 'alert' }, issue) : null,
    notice ? h('p', { className: 'mob-notice', role: 'status' }, notice) : null,
    h('p', { className: 'mob-fineprint' }, canLook ? '通话已接通 · 点「让她看看」会往她的正式聊天里送一张图，她会像平时一样回你。' : '需要先接通「蓝尾 · 真实对话」；否则只能看预览，不能递给她。')
  )
}

function MobileCall(props) {
  const { state, t, isZh, callProviders, onOpenConnect } = props
  const [live, setLive] = useState(null)
  const [transcript, setTranscript] = useState([])
  const lastKeyRef = useRef('')
  const providers = Array.isArray(callProviders) ? callProviders : []
  const photoProvider = (providers.find((p) => p && typeof p.sendPhoto === 'function') || null)

  const onLive = useCallback((next) => {
    setLive(next || null)
    if (!next || !next.text) return
    const key = String(next.ts || 0) + '|' + String(next.role || '') + '|' + next.text
    if (lastKeyRef.current === key) return
    lastKeyRef.current = key
    setTranscript((prev) => prev.concat([{ key, role: next.role || 'system', text: next.text }]).slice(-12))
  }, [])

  const phase = live && live.active ? live.phase : ''
  const connected = !!(live && live.connected)
  const clip = phase === 'speaking' ? 'bust_speak_01' : phase === 'listening' ? 'bust_listen_01'
    : (phase === 'connected' || phase === 'connecting') ? 'bust_idle_01' : 'idleBreath'
  const status = phase === 'speaking' ? '她正在说…' : phase === 'listening' ? '在听 / 在想…'
    : phase === 'connected' ? '已接通' : phase === 'connecting' ? '接通中…' : '待接通'

  return h('div', { className: 'mob-page mob-callpage' },
    h('div', { className: 'mob-callhero' },
      h('video', {
        key: clip, className: 'mob-callvideo', src: mobVideoSrc(clip), autoPlay: true, loop: true, muted: true,
        playsInline: true, preload: 'auto', 'aria-hidden': 'true',
      }),
      h('div', { className: 'mob-callheroshade', 'aria-hidden': 'true' }),
      h('div', { className: 'mob-callstatus' }, h('span', { className: 'mob-callkick' }, 'FISHARIUM CALL · 视频通话'), h('b', null, status)),
      transcript.length ? h('div', { className: 'mob-captionlast', role: 'status', 'aria-live': 'polite' }, transcript[transcript.length - 1].text) : null
    ),
    transcript.length > 1 ? h('div', { className: 'mob-captions', 'aria-label': '通话字幕' },
      transcript.slice().reverse().slice(0, 4).reverse().map((c, i) => h('p', {
        key: c.key + ':' + i, className: 'mob-cap ' + (c.role === 'peer' ? 'is-peer' : c.role === 'user' ? 'is-user' : 'is-system'),
      }, c.text))
    ) : null,
    h('div', { className: 'mob-callpanel' },
      h(CallView, {
        embedded: true, compact: true, t, isZh, callProviders: providers, motionActive: false,
        onOpenConnect: onOpenConnect || (() => {}), onLiveSubtitle: onLive,
      })
    ),
    h('p', { className: 'mob-callhint' }, '先点「接通」。然后点「说话」录一句再说，或者展开「文字」打字。屏幕熄灭/切到后台，通话会自动挂断。'),
    h(MobileCamera, { provider: photoProvider, canLook: connected, isZh })
  )
}

function MobileFisharium(props) {
  const { state, result, t, isZh, headingRef, callProviders, onOpenConnect, viewportRef,
    adapterList, effectiveAdapterId, onChooseAdapter, onOpenSettings } = props
  const [screen, setScreen] = useState({ name: 'home' })
  const sys = screen.sysId ? (SYS_BY_ID[screen.sysId] || null) : null
  const sub = screen.subId ? (SUB_BY_ID[screen.subId] || null) : null
  useEffect(() => {
    const v = viewportRef && viewportRef.current
    if (v && typeof v.scrollTo === 'function') v.scrollTo({ top: 0, left: 0 })
    else if (v) v.scrollTop = 0
  }, [screen.name, screen.sysId, screen.subId])
  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    document.documentElement.classList.add('fisharium-mob-active')
    return () => document.documentElement.classList.remove('fisharium-mob-active')
  }, [])

  const goHome = () => setScreen({ name: 'home' })
  const goSystems = () => setScreen({ name: 'systems' })
  const goSystem = (id) => setScreen({ name: 'system', sysId: id })
  const goSub = (id) => setScreen({ name: 'subsystem', sysId: screen.sysId || (SUB_BY_ID[id] && SUB_BY_ID[id].sys), subId: id })
  const goCall = () => setScreen({ name: 'call' })
  let back = null
  if (screen.name === 'systems' || screen.name === 'call') back = goHome
  else if (screen.name === 'system') back = goSystems
  else if (screen.name === 'subsystem') back = () => goSystem(screen.sysId || (sub && sub.sys))
  const showSource = screen.name === 'home'

  let body = null
  if (screen.name === 'systems') body = h(MobileSystems, { state, result, isZh, reduced: props.reduced, onOpen: goSystem })
  else if (screen.name === 'system' && sys) body = h(MobileSystem, { state, sys, isZh, onOpenSub: goSub })
  else if (screen.name === 'subsystem' && sub) body = h(MobileSubsystem, { state, sub, isZh })
  else if (screen.name === 'call') body = h(MobileCall, { state, t, isZh, callProviders, onOpenConnect })
  else body = h(MobileHome, { lifeTheme: props.lifeTheme, backdropActive: props.backdropActive, state, t, isZh, onDive: goSystems, onCall: goCall, onOpenConnect })

  return h('section', { className: 'mob-root', 'data-mob-screen': screen.name, 'aria-label': 'Fisharium 手机版' },
    h(MobileTop, {
      t, state: screen.name === 'home' ? state : null, onBack: back, showSource,
      adapterList: screen.name === 'home' ? adapterList : [],
      effectiveAdapterId, onChooseAdapter: screen.name === 'home' ? onChooseAdapter : null, onOpenSettings,
    }),
    body
  )
}

    function LifeBackdrop({ theme = 'orbit', active = false, preview = false, nursery = false }) {
      const ref = useRef(null)
      const phase = useRef(0)
      const setPlaying = useRef(null)
      React.useLayoutEffect(() => { setPlaying.current?.(active) }, [active])
      React.useLayoutEffect(() => {
        const canvas = ref.current, room = canvas.parentElement
        const dive = room.querySelector('.fh-pelagic')
        const plate = document.createElement('canvas')
        const sky = plate.getContext('2d'), ctx = canvas.getContext('2d')
        if (!sky || !ctx) return
        let w, h, scale, raf, last, unit, centerY, details, playing = active
        const tau = Math.PI*2
        function glow(c, x, y, r, color) {
          const g = c.createRadialGradient(x, y, 0, x, y, r)
          g.addColorStop(0, color)
          g.addColorStop(1, 'transparent')
          c.fillStyle = g
          c.fillRect(x-r, y-r, r*2, r*2)
        }
        function line(c, color, ...points) {
          c.beginPath()
          c.moveTo(points[0], points[1])
          for (let i=2; i<points.length; i+=2) c.lineTo(points[i], points[i+1])
          c.strokeStyle = color
          c.stroke()
        }
        // The cached plate and the animated accents use the same seeded composition at every size.
        function resize() {
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
          if (w === canvas.clientWidth && h === canvas.clientHeight && scale === dpr) return
          w = canvas.clientWidth
          h = canvas.clientHeight
          if (!w || !h) return
          scale = dpr
          canvas.width = plate.width = Math.ceil(w * scale)
          canvas.height = plate.height = Math.ceil(h * scale)
          unit = Math.min(w, h*1.75)
          centerY = h * (nursery ? .355 : .446)
          details = []
          let seed = 713
          const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
          const [base, halo, light] = {
            orbit: ['#020817','#194e80','#9edaff'],
            bio: ['#02100e','#0b513f','#67ffd0'],
            soft: ['#180f23','#803758','#ffb6d9'],
            neon: ['#08071a','#311963','#bb9aff'],
          }[theme]
          sky.setTransform(scale,0,0,scale,w/2,centerY)
          sky.fillStyle = base
          sky.fillRect(-w/2,-centerY,w,h)
          glow(sky,0,0,unit*.52,halo)
          for (let i=0; i<w*h/1050; i++) {
            const x = (random()-.5)*w, y = random()*h-centerY, r = random()**6
            sky.fillStyle = light + (r>.72 ? 'd0' : '55')
            sky.fillRect(x,y,.8+r,.8+r)
            if (r>.86) glow(sky,x,y,5,light+'77')
          }
          if (theme === 'orbit') {
            glow(sky,unit*.23,-unit*.16,unit*.32,'#555fb577')
            // Atmospheric limb beneath the inclined, interrupted orbital tracks.
            const radius = w*1.28, horizon = h*(nursery ? .155 : .31)
            const limb = sky.createRadialGradient(0,horizon+radius,radius-h*.14,0,horizon+radius,radius+h*.12)
            for (const [stop,color] of [[0,'#010818'],[.47,'#0b3356'],[.53,'#308cc2'],[.54,'#b4eeff'],[.55,'#2785c588'],[1,'transparent']])
              limb.addColorStop(stop,color)
            sky.fillStyle = limb
            sky.fillRect(-w/2,horizon-h*.12,w,h)
            for (const [a,b,tilt] of [[.244,.237,0],[.251,.244,0],[.332,.098,-.39],[.297,.125,.52]]) {
              const rx = a*unit, ry = b*unit
              details.push({rx,ry,tilt})
              sky.save()
              sky.rotate(tilt)
              sky.beginPath()
              sky.ellipse(0,0,rx,ry,0,0,tau)
              sky.strokeStyle = tilt ? '#a5ddff88' : '#73c7ff66'
              sky.setLineDash(tilt ? [unit*.34,unit*.018] : [unit*.002,unit*.004])
              sky.stroke()
              sky.restore()
            }
          } else if (theme === 'bio') {
            const step = Math.max(4,Math.min(17,unit/80))
            sky.font = Math.max(5,step*.82)+'px monospace'
            for (let col=0; col<w/step; col++) {
              const x = (col+.5)*step-w/2
              if (Math.abs(x)<unit*.12 || random()<.25) continue
              const y = random()*h-centerY, span = 6+random()*24
              const strength = (.34+random()*.62)*Math.min(1,Math.abs(x)/unit*4)
              details.push({x,y,step})
              for (let j=0; j<span; j++) {
                sky.globalAlpha = strength*(1-j/span)
                sky.fillStyle = '#67ffc1'
                sky.fillText(random()>.5?'1':'0',x,y-j*step)
              }
              sky.globalAlpha = 1
            }
            for (const side of [-1,1]) {
              sky.save()
              sky.scale(side,1)
              const u = unit/100
              for (let i=0; i<7; i++) {
                const y = (i-3)*u*1.45, end = (14+random()*9)*u
                line(sky,'#65eab966',w/2,y+6*u,30*u-i*u,y+6*u,24*u-i*u,y,end,y)
                glow(sky,end,y,4,'#83ffcb')
              }
              sky.restore()
            }
          } else if (theme === 'soft') {
            glow(sky,-unit*.26,-h*.12,unit*.32,'#b8548177')
            glow(sky,unit*.26,h*.03,unit*.31,'#795cc1aa')
            for (let i=0; i<36; i++) {
              const x = (i%2?1:-1)*(.19*unit+random()*(w*.40-unit*.19))
              const y = random()*h-centerY, r = unit*(.003+.038*random()**3)
              const bubble = sky.createRadialGradient(x,y,0,x,y,r)
              bubble.addColorStop(0,'#ffd2e111')
              bubble.addColorStop(.82,'#ffd3e942')
              bubble.addColorStop(1,'#ffcbe987')
              sky.fillStyle = bubble
              sky.beginPath()
              sky.arc(x,y,r,0,tau)
              sky.fill()
              glow(sky,x-r*.46,y-r*.62,r*.33,'#fff8ef')
              details.push({x,y,r})
            }
          } else {
            const horizon = h*.115
            for (const side of [-1,1]) {
              const ink = side<0 ? '#28deff' : '#e85aff'
              glow(sky,side*unit*.27,horizon,unit*.32,ink+'66')
              for (let i=0; i<55; i++) {
                const x = side*(unit*.13+random()*(w*.4-unit*.13))
                const y = horizon-h*(.04+random()**2*.45)
                sky.fillStyle = ink+'18'
                sky.fillRect(x,y,side*unit*.009,horizon-y)
                line(sky,ink+'66',x,horizon,x,y,x+side*unit*.009,y)
                details.push({x,y,ink})
              }
              line(sky,ink,0,horizon,side*w/2,horizon)
              for (let i=0; i<=28; i++)
                line(sky,ink+'66',0,horizon,side*i*w/14,h)
              for (let i=1; i<=16; i++) {
                const y = horizon+h*.0024*i*i
                line(sky,ink+'69',0,y,side*w/2,y)
              }
            }
          }
          paint()
        }
        function paint() {
          if (!w || !h) return
          ctx.setTransform(1,0,0,1,0,0)
          ctx.drawImage(plate,0,0)
          ctx.setTransform(scale,0,0,scale,w/2,centerY)
          const t = phase.current
          details.forEach((d,i) => {
            if (theme === 'orbit') {
              if (i===1) return
              const p = t*(i%2 ? -.036 : .046)+i*2.83+.36
              ctx.save()
              ctx.rotate(d.tilt)
              for (const q of [p,p+Math.PI]) {
                const x = d.rx*Math.cos(q), y = d.ry*Math.sin(q)
                const beam = ctx.createLinearGradient(d.rx*Math.cos(q-.52),d.ry*Math.sin(q-.52),x,y)
                beam.addColorStop(0,'transparent')
                beam.addColorStop(1,'#b6fcff')
                ctx.beginPath()
                ctx.ellipse(0,0,d.rx,d.ry,0,q-.52,q)
                ctx.strokeStyle = beam
                ctx.stroke()
                glow(ctx,x,y,Math.min(20,unit*.022),'#32cdffcc')
                glow(ctx,x,y,4,'#ffffff')
              }
              ctx.restore()
            } else if (theme === 'bio') {
              const k = (t*(.52+i%3*.12)+i*7)%16
              ctx.globalAlpha = Math.sin(k*Math.PI/16)
              ctx.font = Math.max(5,d.step*.82)+'px monospace'
              ctx.fillStyle = '#bbffdb'
              const y = d.y+(Math.floor(k)-10)*d.step
              ctx.fillText((i+Math.floor(k))%2?'1':'0',d.x,y)
              glow(ctx,d.x+d.step*.25,y-d.step*.3,d.step,'#43ff9977')
            } else if (theme === 'soft') {
              const r = Math.max(2,Math.min(9,d.r*.6))
              ctx.globalAlpha = .62+.32*Math.sin(t*.6+i)
              ctx.save()
              ctx.translate(d.x*.86,d.y+22+Math.sin(t*.36+i)*5)
              ctx.scale(r,r)
              ctx.fillStyle = '#ffd9e6'
              ctx.beginPath()
              if (i%4===0) {
                ctx.moveTo(0,1)
                ctx.bezierCurveTo(-2,-.4,-.6,-1.55,0,-.59)
                ctx.bezierCurveTo(.6,-1.55,2,-.4,0,1)
              } else {
                ctx.moveTo(0,-1)
                for (let j=0;j<4;j++) { ctx.quadraticCurveTo(0,0,1,0); ctx.rotate(Math.PI/2) }
              }
              ctx.fill()
              ctx.restore()
            } else if (i%3===0) {
              const k = (i*.37+t*.065)%1
              ctx.globalAlpha = Math.sin(k*Math.PI)
              const y = d.y+(h*.115-d.y)*k
              line(ctx,d.ink,d.x,y,d.x,y+9)
              glow(ctx,d.x,y,7,d.ink)
            }
          })
          ctx.globalAlpha = 1
        }
        function tick(now) {
          if (now-last >= 80) {
            phase.current += Math.min(now-last, 100)/1000
            last = now
            paint()
          }
          raf = requestAnimationFrame(tick)
        }
        function sync() {
          cancelAnimationFrame(raf)
          if (playing && !document.hidden && (!dive?.dataset.layer || dive.dataset.layer === 'room')) {
            last = performance.now()
            raf = requestAnimationFrame(tick)
          }
        }
        const size = new ResizeObserver(resize)
        const layer = new MutationObserver(sync)
        size.observe(canvas)
        if (dive) layer.observe(dive, { attributes:true, attributeFilter:['data-layer'] })
        setPlaying.current = value => { playing = value; sync() }
        if (!preview) document.addEventListener('visibilitychange', sync)
        resize()
        sync()
        return () => {
          cancelAnimationFrame(raf)
          setPlaying.current = null
          size.disconnect()
          layer.disconnect()
          document.removeEventListener('visibilitychange', sync)
        }
      }, [theme, nursery, preview])
      return h('canvas', { ref, className: preview ? 'life-preview' : 'fh-room-bg life-bg', 'data-life': theme, 'aria-hidden': true })
    }
    let roomEntered = false
    function roomEntry(root, enabled) {
      if (!root || roomEntered) return
      roomEntered = true
      try {
        const key = 'fisharium.room.entered'
        if (sessionStorage.getItem(key)) return
        sessionStorage.setItem(key, '1')
      } catch (_) { /* In restricted storage contexts keep the in-memory guard. */ }
      const w = root.clientWidth, h = root.clientHeight
      if (!enabled || window.innerWidth <= 760 || w <= 760 || !h ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

      const bg = root.querySelector('.fh-room-bg')
      if (!bg) return
      let canvas, frame, done = false
      function escape(e) { if (e.key === 'Escape') finish() }
      function finish() {
        if (done) return
        done = true
        window.removeEventListener('keydown', escape)
        window.removeEventListener('resize', finish)
        window.removeEventListener('pagehide', finish)
        cancelAnimationFrame(frame)
        canvas?.remove()
      }
      function start() {
        if (!bg.width || !bg.height) return finish()
        canvas = document.createElement('canvas')
        canvas.className = 'fh-room-entry'
        canvas.setAttribute('aria-hidden', 'true')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return finish()
        ctx.drawImage(bg, 0, 0, w, h)
        root.appendChild(canvas)
        const cells = []
        for (let y = 0; y < h; y += 32) {
          for (let x = 0; x < w; x += 32) {
            const distance = Math.hypot(x + 16 - w / 2, y + 16 - h / 2)
            cells.push({ x, y, radius: distance + Math.random() * 52 })
          }
        }
        cells.sort((a, b) => b.radius - a.radius)
        const max = cells[0].radius
        let began
        function reveal(now) {
          // Paint one intact grey frame.
          if (began === undefined) began = now
          const radius = max * (now - began) / 560
          while (cells.length && cells[cells.length - 1].radius <= radius) {
            const { x, y } = cells.pop()
            ctx.clearRect(x, y, 32, 32)
          }
          if (!cells.length) return finish()
          frame = requestAnimationFrame(reveal)
        }
        frame = requestAnimationFrame(reveal)
      }
      window.addEventListener('keydown', escape)
      window.addEventListener('resize', finish)
      window.addEventListener('pagehide', finish)
      start()
      return finish
    }

    function RoomStage(props) {
      const backplane = !props.reference
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, headingRef, result, lifetime, callProviders, onOpenConnect } = props
      const cameraBridge = (Array.isArray(callProviders) ? callProviders : []).map(p => p && p.camera).find(c => c && typeof c.subscribe === 'function' && typeof c.start === 'function' && typeof c.stop === 'function') || null
      const rootRef = useRef(null)
      React.useLayoutEffect(() => backplane ? undefined : roomEntry(rootRef.current, motionActive && !props.obstructed),
        [backplane, motionActive, props.obstructed])
      const [roomScale, setRoomScale] = useState({ x: 1, y: 1 })
      const [now, setNow] = useState(() => Date.now())
      const [cameraState, setCameraState] = useState('idle')
      const [cameraPresence, setCameraPresence] = useState(CAMERA_PRESENCE_EMPTY)
      const [cameraIssue, setCameraIssue] = useState('')
      const [cameraFrameUrl, setCameraFrameUrl] = useState('')
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      const [callOpen, setCallOpen] = useState(false)
      const [roomDirector, setRoomDirector] = useState('full')
      const [roomNearClip, setRoomNearClip] = useState('bust_idle_01')
      const [roomTake, setRoomTake] = useState(0)
      const roomConnectedRef = useRef(false)
      const roomSpeechTimerRef = useRef(0)
      const roomLastCaptionRef = useRef('')
      const roomWasConnectedRef = useRef(false)
      const roomWasSpeakingRef = useRef(false)
      const roomKeepNearRef = useRef(false)
      useEffect(() => {
        const el = rootRef.current
        if (!el) return undefined
        if (backplane) return
        const fit = () => {
          const rect = el.getBoundingClientRect()
          if (rect.width > 0 && rect.height > 0) {
            const sx = Math.min(rect.width / 1080, rect.height / 563)
            setRoomScale(prev => Math.abs(prev.x - sx) < 0.0005 ? prev : { x: sx, y: sx })
          }
        }
        fit()
        if (typeof ResizeObserver === 'function') {
          const ro = new ResizeObserver(fit)
          ro.observe(el)
          return () => ro.disconnect()
        }
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
      }, [backplane])
      const liveOn = !!(liveSubtitle && liveSubtitle.active)
      const livePeer = !!(liveOn && liveSubtitle.role === 'peer')
      const liveText = livePeer ? (liveSubtitle.text || '') : ''
      const liveEn = livePeer && liveSubtitle.textEn ? String(liveSubtitle.textEn).slice(0, 1200) : ''
      const roomConnected = !!(liveOn && liveSubtitle.connected)
      const roomSeen = !!(cameraState === 'ready' && cameraPresence.visible)
      const roomKeepNear = !!(roomConnected || roomSeen)
      roomConnectedRef.current = roomConnected
      roomKeepNearRef.current = roomKeepNear

      // Director: fullbody idle → approach → bust states → withdraw → fullbody idle.
      // prefersReduced skips both transitions (no autoplay of a moving clip).
      useEffect(() => {
        if (prefersReduced) {
          const next = roomKeepNear ? 'bust' : 'full'
          if (roomDirector !== next) setRoomDirector(next)
          return
        }
        if (roomKeepNear) {
          if (roomDirector === 'full') {
            setRoomTake(n => n + 1)
            setRoomDirector('approach')
          }
        } else if (roomDirector === 'bust') {
          setRoomDirector('withdraw')
        }
      }, [roomKeepNear, roomDirector, prefersReduced])

      // The text provider emits listening → speaking → connected, and captions.
      // User talking = bust_listen; peer reply = bust_speak (or bust_teary for
      // affect words), held for a readable beat, then bust_idle.
      useEffect(() => {
        if (!roomConnected) {
          roomWasConnectedRef.current = false
          roomWasSpeakingRef.current = false
          roomLastCaptionRef.current = ''
          if (roomSpeechTimerRef.current) {
            window.clearTimeout(roomSpeechTimerRef.current)
            roomSpeechTimerRef.current = 0
          }
          setRoomNearClip('bust_idle_01')
          return
        }
        if (!roomWasConnectedRef.current) {
          roomWasConnectedRef.current = true
          roomWasSpeakingRef.current = false
          roomLastCaptionRef.current = ''
          if (roomSpeechTimerRef.current) {
            window.clearTimeout(roomSpeechTimerRef.current)
            roomSpeechTimerRef.current = 0
          }
          setRoomNearClip('bust_idle_01')
        }
        const phase = liveSubtitle.phase || ''
        const role = liveSubtitle.role || ''
        const text = liveSubtitle.text || ''
        const wasSpeaking = roomWasSpeakingRef.current
        if (phase === 'speaking') {
          roomWasSpeakingRef.current = true
          setRoomNearClip(prev => (prev === 'bust_speak_01' || prev === 'bust_teary_01') ? prev : 'bust_speak_01')
        }
        if (role === 'user' || phase === 'listening') {
          roomWasSpeakingRef.current = false
          if (roomSpeechTimerRef.current) {
            window.clearTimeout(roomSpeechTimerRef.current)
            roomSpeechTimerRef.current = 0
          }
          setRoomNearClip('bust_listen_01')
          return
        }
        if (role === 'peer' && text) {
          const key = String(liveSubtitle.ts || 0) + '|' + text
          if (key !== roomLastCaptionRef.current) {
            roomLastCaptionRef.current = key
            const teary = /(抱抱|想你|爱你|舍不得|泪|哭|委屈|心疼|感动|别怕|不怕|辛苦|累|一直在|回来|乖)/.test(text)
            setRoomNearClip(teary ? 'bust_teary_01' : 'bust_speak_01')
            if (roomSpeechTimerRef.current) window.clearTimeout(roomSpeechTimerRef.current)
            roomSpeechTimerRef.current = 0
            if (teary) {
              const hold = Math.min(9000, Math.max(5200, 1400 + text.length * 130))
              roomSpeechTimerRef.current = window.setTimeout(() => {
                roomSpeechTimerRef.current = 0
                if (roomConnectedRef.current) setRoomNearClip('bust_idle_01')
              }, hold)
            }
          }
        }
        if (phase === 'connected' && wasSpeaking) {
          roomWasSpeakingRef.current = false
          if (!roomSpeechTimerRef.current) setRoomNearClip(prev => prev === 'bust_speak_01' ? 'bust_idle_01' : prev)
        }
        if (role === 'system' && phase === 'connected' && !roomSpeechTimerRef.current) {
          setRoomNearClip('bust_idle_01')
        }
      }, [roomConnected, liveSubtitle])

      useEffect(() => () => {
        if (roomSpeechTimerRef.current) {
          window.clearTimeout(roomSpeechTimerRef.current)
          roomSpeechTimerRef.current = 0
        }
      }, [])

      const onRoomClipEnded = useCallback((ended) => {
        if (ended === 'approach_01') setRoomDirector(roomKeepNearRef.current ? 'bust' : 'withdraw')
        else if (ended === 'withdraw_01') {
          if (roomKeepNearRef.current) {
            setRoomTake(n => n + 1)
            setRoomDirector('approach')
          } else setRoomDirector('full')
        }
      }, [])
      const roomDesiredClip = roomDirector === 'approach' ? 'approach_01'
        : roomDirector === 'withdraw' ? 'withdraw_01'
          : roomDirector === 'bust' ? roomNearClip
            : 'idleBreath'
      const pet = usePetClips(motionActive, roomDesiredClip, onRoomClipEnded)
      const state = result && result.state ? result.state : null
      const fish = state && state.fish ? state.fish : null
      useEffect(() => {
        if (backplane) return
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [backplane])
      useEffect(() => {
        if (!cameraBridge) {
          setCameraState('unavailable')
          setCameraIssue('')
          setCameraPresence(CAMERA_PRESENCE_EMPTY)
          setCameraFrameUrl('')
          return undefined
        }
        const apply = snapshot => {
          if (!snapshot) return
          setCameraState(String(snapshot.state || 'idle'))
          setCameraIssue(String(snapshot.issue || '').slice(0, 160))
          setCameraPresence(snapshot.presence || CAMERA_PRESENCE_EMPTY)
          setCameraFrameUrl(String(snapshot.frameUrl || ''))
        }
        apply(cameraBridge.snapshot ? cameraBridge.snapshot() : null)
        return cameraBridge.subscribe(apply)
      }, [cameraBridge])
      useEffect(() => {
        if (!cameraBridge) return undefined
        return () => { try { const r = cameraBridge.stop(); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {} }
      }, [cameraBridge])
      const startCamera = useCallback(async () => {
        if (!cameraBridge) { setCameraIssue('camera bridge unavailable'); setCameraState('unavailable'); return }
        setCameraState('requesting')
        setCameraIssue('')
        try { await cameraBridge.start() } catch (err) {
          setCameraIssue(String(err && err.message || err).slice(0, 160))
          setCameraState('blocked')
        }
      }, [cameraBridge])
      const stopCamera = useCallback(() => {
        if (!cameraBridge) return
        try { const r = cameraBridge.stop(); if (r && typeof r.catch === 'function') r.catch(() => {}) } catch (e) {}
      }, [cameraBridge])
      const motionLabel = prefersReduced ? t('action.motionReduced') : motionOn ? t('action.motionPause') : t('action.motionPlay')
      let cameraSenseLabel = ''
      if (cameraState === 'ready') {
        if (cameraPresence.mode === 'none') cameraSenseLabel = 'LOCAL · …'
        else if (cameraPresence.visible) {
          const near = cameraPresence.nearness === 'near' ? 'NEAR' : cameraPresence.nearness === 'mid' ? 'MID' : 'FAR'
          cameraSenseLabel = (cameraPresence.mode === 'face' ? '' : 'EST · ') + near + (cameraPresence.centered ? ' · CENTER' : '')
        } else {
          cameraSenseLabel = cameraPresence.light === 'dark' ? 'DARK' : cameraPresence.light === 'dim' ? 'DIM · AWAY' : (cameraPresence.mode === 'face' ? 'AWAY' : 'NO FACE')
        }
      }
      const cameraPresenceTitle = isZh ? '只在本机分析画面，不上传。' : 'Analyzed locally on this device; video is not uploaded.'
      const cameraBlockedLabel = /NotAllowed|SecurityError/.test(cameraIssue) ? 'CAMERA DENIED · RETRY' : /NotReadable|TrackStart/.test(cameraIssue) ? 'CAMERA BUSY · RETRY' : /NotFound|DevicesNotFound/.test(cameraIssue) ? 'NO CAMERA' : 'CAMERA BLOCKED · RETRY'
      // The 0.17 composition stays; these are now live adapter fields.
      // The reference's invented SSGA/SSOA/neuron numbers intentionally die here.
      const source = state && state.source ? state.source : null
      const sourceKind = source && source.kind ? source.kind : null
      const sampleSource = sourceKind === 'fixture' || sourceKind === 'demo' || sourceKind === 'replay'
      const overview = state && state.overview && typeof state.overview === 'object' ? state.overview : {}
      const readouts = state && state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const strip = Array.isArray(overview.strip) ? overview.strip.slice(0, 4) : []
      const kpis = Array.isArray(overview.kpis) ? overview.kpis.slice(0, 3) : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars.slice(0, 3) : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows.slice(0, 5) : []
      const upperKey = (item) => item ? String(item.key || item.label || '').replace(/[_-]+/g, ' ').toUpperCase() : ''
      const plainValue = (item) => {
        if (!item) return '？'
        if (item.enum !== undefined) return String(item.enum).toUpperCase()
        if (typeof item.value === 'number' && Number.isFinite(item.value)) {
          const unit = typeof item.unit === 'string' ? item.unit : ''
          return fmtNumber(item.value) + (unit ? (/^\d/.test(unit) ? ' ' : '') + unit : '')
        }
        if (typeof item.pct === 'number' && Number.isFinite(item.pct)) return fmtNumber(item.pct) + '%'
        return '？'
      }
      const leftSections = [
        { id: 'overview', title: 'OVERVIEW', rows: strip.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
        { id: 'inner', title: 'INNER SIGNAL', rows: kpis.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
        { id: 'readout', title: 'ACTIVE READOUT', rows: bars.map(item => ({ label: upperKey(item), value: typeof item.pct === 'number' ? fmtNumber(item.pct) + '%' : plainValue(item) })) },
        { id: 'trace', title: 'TRACE', rows: rows.map(item => ({ label: upperKey(item), value: plainValue(item) })) },
      ].filter(section => section.rows.length)
      if (!leftSections.length) {
        leftSections.push({ id: 'source', title: 'SOURCE', rows: [
          { label: 'FISH', value: fish && fish.name ? fish.name : '？' },
          { label: 'ADAPTER', value: sourceKind ? String(sourceKind).toUpperCase() : '？' },
        ] })
      }
      const topOne = strip[0] || kpis[0] || bars[0] || null
      const topTwo = strip[1] || kpis[1] || bars[1] || null
      const topThree = strip[2] || kpis[2] || bars[2] || null
      const topText = (item) => item ? upperKey(item) + ' ' + plainValue(item) : '？'
      const gaugeItem = bars.find(item => /attention|focus|memory/i.test(String(item.key || ''))) || bars[0] || null
      const gaugePct = gaugeItem && typeof gaugeItem.pct === 'number' ? Math.max(0, Math.min(100, gaugeItem.pct)) : null
      const gaugeLabel = gaugeItem ? upperKey(gaugeItem) + ' RATIO' : 'ACTIVE RATIO'
      const gaugeValue = gaugePct === null ? '？' : fmtNumber(gaugePct) + '%'
      const memoryItem = strip.concat(kpis).find(item => /memory|remember|记忆/i.test(String(item.key || '') + ' ' + String(item.label || ''))) || null
      const capacityLabel = memoryItem ? upperKey(memoryItem) : 'SOURCE'
      const capacityValue = memoryItem ? plainValue(memoryItem) : (sourceKind ? (sampleSource ? 'SAMPLE' : 'ADAPTER') : '？')
      const stamp = (() => {
        if (!state || !state.generated_at) return '？'
        const d = new Date(state.generated_at)
        if (Number.isNaN(d.getTime())) return '？'
        const p = n => String(n).padStart(2, '0')
        return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
      })()
      const warnCount = result && Array.isArray(result.warnings) ? result.warnings.length : 0
      const lifeSeconds = lifetime ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs) : null
      const lifeText = lifetime ? formatLife(lifeSeconds, false) : '？'
      const lifeParts = /^(\d+) Y (\d+) M (\d+) D /.exec(lifeText)
      const clockDate = new Date(now)
      const realClock = String(clockDate.getHours()).padStart(2, '0') + ':' + String(clockDate.getMinutes()).padStart(2, '0') + ':' + String(clockDate.getSeconds()).padStart(2, '0')
      const dayProgress = Math.max(0, Math.min(100, ((clockDate.getHours() * 3600 + clockDate.getMinutes() * 60 + clockDate.getSeconds()) / 86400) * 100))
      const recognitionRows = [
        ['SUBJECT', fish && fish.name ? fish.name : '？'],
        ['SOURCE', sourceKind ? String(sourceKind).toUpperCase() : (sampleSource ? 'SAMPLE' : '？')],
        ['STATE', state ? 'READY' : '？'],
        ['SYNC', stamp],
      ]
      const roomClipClass = (clip) => clip === 'approach_01' ? ' is-approach'
        : clip === 'withdraw_01' ? ' is-withdraw'
          : /^bust_/.test(clip) ? ' is-bust'
            : ''
      const roomAnimationName = (clip) => clip === 'approach_01'
        ? (roomTake % 2 ? 'fh-room-approach-b' : 'fh-room-approach')
        : clip === 'withdraw_01'
          ? (roomTake % 2 ? 'fh-room-withdraw-b' : 'fh-room-withdraw')
          : 'none'
      const readings = [...strip, ...kpis, ...bars, ...rows].filter(Boolean).slice(0, 3)
      return h('section', { className: 'fh-room-stage fh-room-reference' + (backplane ? ' backplane tw-room' : '') + (callOpen ? ' is-callopen' : ''), ref: rootRef, 'aria-label': t('room.aria') },
        h(Pelagic, { result, t, isZh, tidal: backplane, bridge:cameraBridge, ready:cameraState==='ready', blocked:callOpen||liveOn||props.obstructed, reduced:prefersReduced||!motionOn }),
        backplane ? h(React.Fragment, null,
          h(LifeBackdrop, { theme: props.lifeTheme, active: motionActive }),
          h('div', { className: 'tw-readings' }, [0, 1, 2].map(i => {
            const item = readings[i], value = plainValue(item)
            return h('div', { key: i }, h('span', null, item ? (isZh && item.label || upperKey(item)) : 'CH 0' + (i+1)),
              h('strong', null, value === '？' || !value ? (isZh ? '未适配' : 'Unmapped') : value))
          })),
          h(MotionSwitch, { t, reduced: prefersReduced, motionOn, toggle: onToggleMotion })
        ) : h(LifeBackdrop, { theme: props.lifeTheme, active: motionActive && !props.obstructed }),
        !backplane && h('div', { className: 'fh-room-shade', 'aria-hidden': 'true' }),
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, fish && fish.name ? fish.name : 'Fisharium'),
        h('div', { className: 'fh-ref-canvas', style: { '--fh-ref-sx': String(roomScale.x), '--fh-ref-sy': String(roomScale.y) } },
          !backplane && h('div', { className: 'fh-ref-top' },
            h('span', { className: 'fh-ref-logo', 'aria-hidden': 'true' }),
            h('div', { className: 'fh-ref-top-a' },
              h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' }),
              h('span', null, topText(topOne))
            ),
            h('div', { className: 'fh-ref-top-b' },
              h('span', { className: 'fh-ref-top-line1' }, topText(topTwo), h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' })),
              h('span', { className: 'fh-ref-top-line2' }, h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' }), ' ' + topText(topThree))
            ),
            h('div', { className: 'fh-ref-alerts' }, h('span', null, 'ALERTS'), h('b', null, String(warnCount))),
            h('div', { className: 'fh-ref-neuron' },
              h('span', null, gaugeLabel + ' ' + gaugeValue),
              h('i', { className: 'fh-ref-code', 'aria-hidden': 'true' })
            )
          ),
          !backplane && h('aside', { className: 'fh-ref-left' },
            leftSections.map(section => h('section', { key: section.title, className: 'fh-ref-block' },
              h('h2', null, section.title),
              section.rows.map((row, i) => h('div', { key: i, className: 'fh-ref-row' },
                h('span', null, row.label),
                h('b', null, row.value)
              ))
            ))
          ),
          h('aside', { className: 'fh-ref-right' },
            (!backplane || cameraBridge) && h('div', { className: 'fh-ref-camera' + (cameraState === 'ready' ? ' is-live' : '') + (cameraState === 'ready' && cameraPresence.visible ? ' has-you' : ''), 'aria-label': 'FRONT CAMERA', 'data-state': cameraState, 'data-presence': cameraState === 'ready' ? (cameraPresence.visible ? cameraPresence.nearness || 'mid' : cameraPresence.mode === 'none' ? 'sensing' : 'away') : 'off' },
              cameraState === 'ready'
                ? h(React.Fragment, null,
                    cameraFrameUrl
                      ? h('img', { className: 'fh-ref-camera-video', src: cameraFrameUrl, alt: '前置摄像头画面', draggable: false, onClick: stopCamera })
                      : h('div', { className: 'fh-ref-camera-wait', 'aria-hidden': 'true' }, '…'),
                    h('button', { type: 'button', className: 'fh-ref-camera-stop', onClick: stopCamera, 'aria-label': '关闭前置摄像头', title: '关闭前置摄像头' }, 'FRONT · LIVE'),
                    cameraSenseLabel ? h('span', { className: 'fh-ref-camera-sense', title: cameraPresenceTitle }, cameraSenseLabel) : null
                  )
                : h('div', { className: 'fh-ref-camera-idle' },
                    h('span', { className: 'fh-ref-camera-title' }, 'FRONT CAMERA'),
                    h('button', {
                      type: 'button', className: 'fh-ref-camera-start',
                      disabled: cameraState === 'requesting' || cameraState === 'unavailable',
                      title: cameraIssue || undefined,
                      onClick: () => { void startCamera() },
                    }, cameraState === 'requesting' ? 'REQUESTING…' : cameraState === 'unavailable' ? 'NO CAMERA' : cameraState === 'blocked' ? cameraBlockedLabel : 'ENABLE CAMERA')
                  )
            ),
            !backplane && h('h2', { className: 'fh-ref-recog-title' }, 'RECOGNITION'),
            !backplane && h('div', { className: 'fh-ref-recog' }, recognitionRows.map((item, i) => h('div', { key: item[0], className: 'fh-ref-reco' + ((i === 0 || i === 3) ? ' is-hi' : '') },
              h('span', null, item[0]), h('b', { title: item[1] }, item[1])
            ))),
            h('button', {
              type: 'button', className: 'fh-ref-calltoggle' + (liveOn ? ' is-live' : ''),
              'aria-expanded': !!callOpen, onClick: () => setCallOpen(v => !v),
            }, callOpen ? 'HIDE CALL' : (liveOn ? 'CALL · LIVE' : 'CALL')),
            h('div', { className: 'fh-room-calltray', hidden: !callOpen, 'aria-hidden': !callOpen },
              h(CallView, { compact: true, embedded: true, t, isZh, callProviders: callProviders || [], motionActive: false, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
            )
          ),
          liveText ? h('div', { className: 'fh-room-livecaption', role: 'status', 'aria-live': 'polite' },
            h('p', { className: 'fh-room-livezh' }, liveText),
            liveEn ? h('p', { className: 'fh-room-liveen' }, liveEn) : null
          ) : null
        ),
        !backplane && h('div', { className: 'fh-ref-bottomcanvas', style: { '--fh-ref-sx': String(roomScale.x) } },
          h('div', { className: 'fh-ref-bottom' },
            h('button', { type: 'button', className: 'fh-ref-pause', disabled: !!prefersReduced, onClick: onToggleMotion, 'aria-label': motionLabel, title: motionLabel },
              h('span', { className: (motionOn && !prefersReduced) ? 'fh-ref-pause-glyph is-pause' : 'fh-ref-pause-glyph is-play', 'aria-hidden': 'true' })
            ),
            h('div', { className: 'fh-ref-count' },
              lifeParts ? h(React.Fragment, null,
                h('span', { key: 'y' }, lifeParts[1]), h('small', { key: 'yu' }, 'Y'),
                h('span', { key: 'm' }, lifeParts[2]), h('small', { key: 'mu' }, 'M'),
                h('span', { key: 'd' }, lifeParts[3]), h('small', { key: 'du' }, 'D'),
                h('span', { key: 't' }, realClock)
              ) : h('span', null, lifeText)
            ),
            h('div', { className: 'fh-ref-ratio' }, h('span', null, gaugeLabel), h('b', null, gaugeValue)),
            h('div', { className: 'fh-ref-capacity' }, h('span', null, capacityLabel + ' ' + capacityValue), h('i', { className: 'fh-ref-capacity-code', 'aria-hidden': 'true' }))
          )
        ),
        !backplane && h('div', { className: 'fh-room-daybar', role: 'progressbar', 'aria-label': '24 小时进度', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(dayProgress) }, h('i', { style: { width: dayProgress + '%' } })),
        h('div', { className: 'fh-room-figure', 'aria-hidden': 'true' },
          h('video', { ref: pet.videoARef, className: 'fh-room-vid' + (pet.activeSlot === 'a' ? ' is-on' : '') + roomClipClass(pet.slotClips.a), style: { animationPlayState: motionActive ? 'running' : 'paused', animationName: roomAnimationName(pet.slotClips.a) }, src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !ROOM_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
          h('video', { ref: pet.videoBRef, className: 'fh-room-vid' + (pet.activeSlot === 'b' ? ' is-on' : '') + roomClipClass(pet.slotClips.b), style: { animationPlayState: motionActive ? 'running' : 'paused', animationName: roomAnimationName(pet.slotClips.b) }, src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !ROOM_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') })
        )
      )
    }

    function projectV2LegacySkin(result) {
      if (!result || result.phase !== 'ready' || !result.state || result.state.schema !== FISHARIUM_SCHEMA_V2 || !result.state.anatomy || result.state.anatomy.mode !== 'legacy_15') return result
      const byId = new Map((result.state.anatomy.parts || []).map(p => [p.id, p]))
      const organs = []
      for (const o of ORGANS) {
        const part = byId.get(o.id)
        if (!part) continue
        organs.push({ id: o.id, name: part.label, status: part.status || 'unavailable', source: part.source, updated_at: part.updated_at, metrics: Array.isArray(part.metrics) ? part.metrics : [] })
      }
      return Object.assign({}, result, { state: Object.assign({}, result.state, { organs, capabilities: { organs: organs.map(o => o.id) } }) })
    }

    function V02Stage(props) {
      const { t, isZh, motionActive, motionOn, prefersReduced, onToggleMotion, onReplay, onOpenSystem, onOpenOrgans, lifetime, hidden, organStates, headingRef, result, showDefaultVisual, onToggleDefaultVisual, callProviders, onOpenConnect } = props
      const stageRef = useRef(null)
      const [fullscreen, setFullscreen] = useState(false)
      const [now, setNow] = useState(() => Date.now())
      const [hoverSysId, setHoverSysId] = useState(null)
      const [liveSubtitle, setLiveSubtitle] = useState(null)
      const fullscreenTarget = () => {
        const s = stageRef.current
        return s && s.closest ? (s.closest('.fh-viewport') || s) : s
      }
      useEffect(() => {
        const onFs = () => setFullscreen(document.fullscreenElement === fullscreenTarget())
        document.addEventListener('fullscreenchange', onFs)
        onFs()
        return () => document.removeEventListener('fullscreenchange', onFs)
      }, [])
      useEffect(() => {
        if (hidden === 'hidden' || !lifetime || lifetime.kind !== 'since') return undefined
        const id = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(id)
      }, [hidden, lifetime && lifetime.kind, lifetime && lifetime.ms])
      const toggleFullscreen = () => {
        const el = fullscreenTarget()
        if (!el) return
        if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen().catch(() => {}) }
        else if (typeof el.requestFullscreen === 'function') el.requestFullscreen().catch(() => {})
      }
      const lifeSeconds = lifetime ? (lifetime.kind === 'since' ? Math.max(0, Math.floor((now - lifetime.ms) / 1000)) : lifetime.secs) : null
      const lifeText = lifetime ? formatLife(lifeSeconds, isZh) : '？'
      const lifeHint = lifetime ? (lifetime.kind === 'since' ? t('life.basisSince') : t('life.basisDuration')) : t('life.basisNone')
      const lifeLabel = lifetime && lifetime.kind === 'duration' ? t('life.accumLabel') : t('life.label')

      // v1.2: adapter mode never falls back to the old 大肥鱼 DEMO numbers.
      const demoMode = !result || result.phase === 'none'
      const adapterMode = !demoMode
      const state = result && result.state ? result.state : null
      const loading = !!result && result.phase === 'loading'
      const invalid = !!result && (result.phase === 'invalid' || result.phase === 'error')
      const brand = state && state.brand && typeof state.brand === 'object' ? state.brand : {}
      const overview = state && state.overview && typeof state.overview === 'object' ? state.overview : {}
      const readouts = state && state.readouts && typeof state.readouts === 'object' ? state.readouts : {}
      const strip = Array.isArray(overview.strip) ? overview.strip.slice(0, 6) : []
      const kpis = Array.isArray(overview.kpis) ? overview.kpis.slice(0, 4) : []
      const bars = Array.isArray(readouts.bars) ? readouts.bars.slice(0, 6) : []
      const rows = Array.isArray(readouts.rows) ? readouts.rows.slice(0, 12) : []
      const fish = state && state.fish ? state.fish : null
      const sourceKind = state && state.source ? state.source.kind : null
      const sourceLabel = state && state.source ? state.source.label : (result && result.adapter ? result.adapter.label : '')
      const sampleSource = sourceKind === 'fixture' || sourceKind === 'demo' || sourceKind === 'replay'
      const enumRow = rows.find(r => r.enum !== undefined)
      const toneColor = { info: '#59c3ff', ok: '#54d3bc', warn: '#ffb454', danger: '#ff6b6b' }

      // v0.4: eight HD clips. In DEMO mode this is an explicitly-labelled preview
      // rotation only; with an adapter the clip follows that state's safe fields.
      const [demoStep, setDemoStep] = useState(0)
      const [pulseClip, setPulseClip] = useState(null)
      const prevPhaseRef = useRef(result ? result.phase : 'none')
      const prevAdapterRef = useRef(result && result.adapter ? result.adapter.id : null)
      const prevMemoryRef = useRef(petMemoryMark(result && result.state))
      useEffect(() => {
        if (!demoMode || hidden === 'hidden') return undefined
        const id = window.setInterval(() => setDemoStep(s => s + 1), 5200)
        return () => window.clearInterval(id)
      }, [demoMode, hidden])
      useEffect(() => {
        if (demoMode) return
        const prevPhase = prevPhaseRef.current
        const prevAdapter = prevAdapterRef.current
        const nextAdapter = result && result.adapter ? result.adapter.id : null
        const nextPhase = result ? result.phase : 'none'
        const prevMemory = prevMemoryRef.current
        const nextMemory = petMemoryMark(result && result.state)
        let pulse = null
        if (prevAdapter === null && nextAdapter !== null) pulse = 'wave'
        else if (prevAdapter !== null && nextAdapter !== null && prevAdapter !== nextAdapter) pulse = 'wave'
        else if (prevPhase === 'loading' && nextPhase === 'ready') pulse = 'happy'
        else if (prevMemory !== null && nextMemory !== null && nextMemory > prevMemory) pulse = 'eat'
        if (pulse) setPulseClip(pulse)
        prevPhaseRef.current = nextPhase
        prevAdapterRef.current = nextAdapter
        prevMemoryRef.current = nextMemory
      }, [result && result.phase, result && result.adapter && result.adapter.id, result && result.state])
      useEffect(() => {
        if (!pulseClip) return undefined
        const id = window.setTimeout(() => setPulseClip(null), 6000)
        return () => window.clearTimeout(id)
      }, [pulseClip])
      const demoClip = CLIP_ORDER[demoStep % CLIP_ORDER.length]
      let wantedClip
      if (demoMode) wantedClip = demoClip
      else if (loading) wantedClip = 'seek'
      else if (invalid) wantedClip = 'uneasy'
      else if (state) wantedClip = pulseClip || petBaseClip(result)
      else wantedClip = pulseClip || 'idle'
      const showPetVideos = true
      const pet = usePetClips(motionActive && showPetVideos, wantedClip, () => setPulseClip(null))

      const focusSys = useMemo(() => {
        if (demoMode) return SYSTEMS[0]
        let best = SYSTEMS[0]
        let bestRank = 99
        let bestCount = -1
        for (const s of SYSTEMS) {
          const st = systemStatus(s.id, organStates || {})
          const rank = Object.prototype.hasOwnProperty.call(STATUS_RANK, st) ? STATUS_RANK[st] : 99
          let unlocked = 0
          for (const sub of (SUBS_BY_SYS[s.id] || [])) if (subsystemStatus(sub, organStates || {}) !== 'locked') unlocked += 1
          if (rank < bestRank || (rank === bestRank && unlocked > bestCount)) { best = s; bestRank = rank; bestCount = unlocked }
        }
        return best
      }, [demoMode, organStates])
      const shownSys = hoverSysId ? (SYS_BY_ID[hoverSysId] || focusSys) : focusSys
      const sysMeta = SYS_META2[shownSys.id] || { name: shownSys.name, en: shownSys.tag }
      const col = SYS_COLORS2[shownSys.id] || shownSys.color
      const dockSystems = sortByStatus(SYSTEMS, s => systemStatus(s.id, organStates || {}))

      const brandTitle = demoMode ? '大肥鱼意识' : (brand.title || (fish && fish.name) || 'Fisharium')
      const brandSub = demoMode ? '数字生命计划 / DIGITAL LIFE PROJECT' : (brand.subtitle || sourceLabel || t('stage.caption.adapterSub'))
      const observerText = demoMode ? t('stage.observer') : (brand.observer_label || (fish && fish.name) || '？')
      const observerSub = demoMode ? t('stage.observerSub') : (sourceLabel || '？')
      let badgeText = t('common.demoLong')
      if (adapterMode) {
        if (loading) badgeText = t('source.loading')
        else if (invalid) badgeText = t('source.invalid')
        else if (state) badgeText = sampleSource ? t('stage.badgeSample') : t('stage.badgeAdapter')
        else badgeText = t('stage.badgeAdapter')
      }
      const dayText = demoMode ? t('common.demoLong') : (lifetime ? t('stage.day', { n: Math.floor(lifeSeconds / 86400) + 1 }) : t('stage.adapterDay'))
      const clockMain = demoMode ? '旧回放示例' : (sourceLabel ? clipText(sourceLabel, 34) : '？')
      const clockSub = demoMode ? 'DEMO 数值 · 非新鱼 live' : (state && state.generated_at ? String(state.generated_at).replace('T', ' ').slice(0, 19) : (loading ? t('source.loading') : t('stage.readings.fromAdapter')))

      const capName = demoMode ? t('stage.caption.name') : (fish ? (fish.name + (fish.variant ? ' · ' + fish.variant : '')) : '？')
      const capLine = demoMode ? t('stage.caption.mood') : (brand.subtitle || sourceLabel || t('stage.caption.adapterSub'))
      const recogObject = demoMode ? t('stage.recog.objectValue') : (fish ? (fish.name + (fish.variant ? ' · ' + fish.variant : '')) : '？')
      const recogId = demoMode ? demoMaskValue(t('stage.recog.idValue')) : (fish ? fish.id : '？')
      const recogState = demoMode ? t('stage.recog.stateValue') : (enumRow ? t('enum.' + enumRow.enum) : (state ? t('status.' + systemStatus(shownSys.id, organStates)) : '？'))
      const recogAttach = demoMode ? demoMaskValue(t('stage.val.attachment')) : '？'
      const recogStage = demoMode ? '？' : '？'
      const capMetaMain = demoMode ? t('stage.caption.metaMood') : (sourceLabel || '？')
      const capMetaSub = demoMode ? t('stage.caption.metaLang') : t('status.' + systemStatus(shownSys.id, organStates))
      const liveCaptionOn = !!(liveSubtitle && liveSubtitle.active)
      const liveCaptionText = liveCaptionOn ? (liveSubtitle.text || t('call.subtitle.waiting')) : capLine
      const liveCaptionRole = liveSubtitle && liveSubtitle.role ? liveSubtitle.role : ''
      const liveCaptionEn = liveCaptionOn
        ? (liveCaptionRole === 'peer' ? t('call.subtitle.peer') : liveCaptionRole === 'user' ? t('call.subtitle.user') : t('call.subtitle.system'))
        : t('stage.caption.sub')

      const demoStrip = [
        [t('stage.strip.load'), '？', 3, null],
        [t('stage.strip.memory'), '？', 96, null],
        [t('stage.strip.actions'), '？', null, null],
        [t('stage.strip.milestones'), '？', null, null],
        [t('stage.strip.attachment'), t('stage.val.attachment'), null, null],
        [t('stage.strip.stage'), '？', null, null],
      ]
      let stripNodes
      if (demoMode) {
        stripNodes = demoStrip.map(([label, val, bar, small], i) => h('div', { className: 'ms-cell', key: i },
          h('span', null, label, i === 0 ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null),
          h('b', { id: i === 0 ? 'msLoad' : i === 1 ? 'msMem' : i === 2 ? 'msActions' : i === 3 ? 'msMiles' : i === 4 ? 'msAttach' : 'msStage', style: i === 4 ? { fontSize: '12px' } : null }, val, small ? h('small', null, small) : null),
          bar != null ? h('div', { className: 'ms-bar' }, h('i', { id: i === 0 ? 'msLoadBar' : 'msMemBar', style: { width: '0%' } })) : null
        ))
      } else if (strip.length) {
        stripNodes = strip.map((item, i) => {
          const pct = item.pct === undefined ? null : Math.max(0, Math.min(100, item.pct))
          return h('div', { className: 'ms-cell', key: 's-' + item.key + '-' + i },
            h('span', null, item.label),
            h('b', null, fmtNumber(item.value) + (item.unit || '')),
            pct != null ? h('div', { className: 'ms-bar' }, h('i', { style: { width: pct + '%' } })) : null
          )
        })
        for (let i = strip.length; i < 6; i += 1) stripNodes.push(h('div', { className: 'ms-cell fh-cell-empty', key: 's-empty-' + i }, h('span', null, '？'), h('b', null, '？')))
      } else {
        stripNodes = [h('div', { className: 'ms-cell fh-strip-empty', key: 's-empty', style: { gridColumn: '1 / -1' } }, h('span', null, t('stage.noOverview')), h('b', null, '？'))]
      }

      let kpiNodes
      if (demoMode) {
        kpiNodes = [
          h('div', { className: 'v20-kpi', key: 'k0' }, h('span', null, t('stage.kpi.valence')), h('b', null, '？'), h('em', null, t('stage.kpi.valenceNote'))),
          h('div', { className: 'v20-kpi', key: 'k1' }, h('span', null, t('stage.kpi.memory')), h('b', null, '？'), h('em', null, t('stage.kpi.memoryUnit'))),
          h('div', { className: 'v20-kpi', key: 'k2' }, h('span', null, t('stage.kpi.actions')), h('b', null, '？'), h('em', null, t('stage.kpi.actionsUnit'))),
          h('div', { className: 'v20-kpi', key: 'k3' }, h('span', null, t('stage.kpi.milestones')), h('b', null, '？')),
        ]
      } else if (kpis.length) {
        kpiNodes = kpis.map((item, i) => h('div', { className: 'v20-kpi', key: 'k-' + item.key + '-' + i },
          h('span', null, item.label),
          h('b', null, fmtNumber(item.value)),
          item.unit ? h('em', null, item.unit) : null
        ))
        for (let i = kpis.length; i < 4; i += 1) kpiNodes.push(h('div', { className: 'v20-kpi fh-kpi-empty', key: 'k-empty-' + i }, h('span', null, '？'), h('b', null, '？')))
      } else {
        kpiNodes = [h('div', { className: 'v20-kpi fh-kpi-empty', key: 'k-empty', style: { gridColumn: '1 / -1' } }, h('span', null, t('stage.noOverview')), h('b', null, '？'))]
      }

      let stateRowNodes
      if (demoMode) {
        stateRowNodes = DEMO_STATE_ROWS.map(([key, val]) => h('div', { className: 'mrow', key }, h('span', null, t(key)), h('b', null, demoMaskValue(demoRowValue(val, t)))))
      } else if (rows.length) {
        stateRowNodes = rows.map((row, i) => h('div', { className: 'mrow', key: 'r-' + row.key + '-' + i },
          h('span', null, row.label),
          h('b', null, row.enum !== undefined ? t('enum.' + row.enum) : fmtNumber(row.value) + (row.unit || ''))
        ))
      } else {
        stateRowNodes = [h('div', { className: 'mrow fh-row-empty', key: 'r-empty' }, h('span', null, t('stage.noStateRows')), h('b', null, '？'))]
      }

      let readoutNodes
      if (demoMode) {
        readoutNodes = DEMO_READINGS2.map(([key, v, c]) => h('div', { className: 'reading-row', key },
          h('span', { className: 'rk' }, t(key)),
          h('div', { className: 'bar' }, h('i', { style: { width: '0%', background: c } })),
          h('b', { className: 'rv' }, '？')
        ))
      } else if (bars.length) {
        readoutNodes = bars.map((bar, i) => h('div', { className: 'reading-row', key: 'b-' + bar.key + '-' + i },
          h('span', { className: 'rk' }, bar.label),
          h('div', { className: 'bar' }, h('i', { style: { width: bar.pct + '%', background: toneColor[bar.tone || 'info'] } })),
          h('b', { className: 'rv' }, bar.pct + '%')
        ))
      } else {
        readoutNodes = [h('div', { className: 'reading-row fh-reading-empty', key: 'b-empty' }, h('span', { className: 'rk' }, t('stage.noBars')), h('b', { className: 'rv' }, '？'))]
      }

      return h('div', { className: 'stage life-stage', ref: stageRef, 'data-fh-demo': demoMode ? 'true' : 'false' },
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, 'Fisharium 鱼境 · ' + t('action.home') + ' · ' + (demoMode ? t('common.demoLong') : badgeText)),
        showPetVideos
          ? h('div', { className: 'pet-wrap', 'aria-hidden': 'true' },
              h('video', { ref: pet.videoARef, className: 'pet-vid' + (pet.activeSlot === 'a' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
              h('video', { ref: pet.videoBRef, className: 'pet-vid' + (pet.activeSlot === 'b' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') })
            )
          : h('div', { className: 'pet-wrap fh-avatar-wrap', 'aria-hidden': 'true' }, h(NeutralAvatar, { name: fish ? fish.name : '？', label: t('visual.placeholderLabel') })),
        h('div', { className: 'life-shell' },
          h('header', { className: 'v20-top' },
            h('div', { className: 'life-brand' },
              h('div', { className: 'life-mark life-eye', 'aria-hidden': 'true' }, h('i')),
              h('div', null,
                h('h1', null, brandTitle, demoMode ? [' ', h('span', { className: 'brand-model', key: 'bm' }, '550W')] : null),
                h('p', null, brandSub)
              )
            ),
            h('div', { className: 'v20-title' },
              h('div', { className: 'sys-title-wrap on', style: { '--tc': col, '--tc-rgb': hexToRgbStr(col) } },
                h('div', { className: 'st-kicker mono' }, h('span', { className: 'st-code' }, shownSys.id), h('i'), h('span', { className: 'st-en' }, sysMeta.en)),
                h('div', { className: 'st-name' }, sysMeta.name),
                h('div', { className: 'st-line', 'aria-hidden': 'true' }),
                h('div', { className: 'st-sub mono' }, String((SUBS_BY_SYS[shownSys.id] || []).length).padStart(2, '0') + ' 个小系统')
              ),
              h('span', { className: 'v20-day' }, dayText)
            ),
            h('div', { className: 'v20-status' },
              h('span', { className: 'v20-badge' }, h('i', { className: 'dot' }), h('span', { id: 'modeBadge' }, badgeText)),
              h('div', { className: 'v20-clock' }, h('span', { id: 'simClock', title: sourceLabel || undefined }, clockMain), h('small', { id: 'simSub' }, clockSub)),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onReplay }, t('action.replay')),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onToggleMotion, disabled: prefersReduced, title: prefersReduced ? t('action.motionReduced') : '' }, prefersReduced ? t('action.motionReduced') : (motionOn ? t('action.motionPause') : t('action.motionPlay'))),
              h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: toggleFullscreen }, fullscreen ? t('action.exitFullscreen') : t('action.fullscreen'))
            )
          ),
          h('div', { className: 'moss-strip' }, ...stripNodes),
          h('main', { className: 'life-main' },
            h('aside', { className: 'life-left' },
              h('div', { className: 'life-tag' },
                h('span', { className: 'life-pulse', 'aria-hidden': 'true' }),
                h('div', null, h('b', null, observerText), h('span', null, observerSub)),
                demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null
              ),
              h('section', { className: 'hud-block' },
                h('div', { className: 'hud-h' }, h('span', null, t('stage.block.system')), h('i', null, demoMode ? '01' : 'ADAPTER')),
                h('div', { className: 'v20-kpis', id: 'v20Kpis' }, ...kpiNodes)
              ),
              h('section', { className: 'hud-block' },
                h('div', { className: 'hud-h' }, h('span', null, t('stage.block.state')), h('i', null, demoMode ? 'DEMO' : 'v1.2')),
                h('div', { className: 'moss-rows', id: 'mossRows' }, ...stateRowNodes)
              )
            ),
            h('section', { className: 'life-center' },
              h('div', { className: 'life-window', id: 'heroStage', 'aria-hidden': 'true' }),
              h('div', { className: 'life-caption' + (liveCaptionOn ? ' is-live-sub' : '') },
                h('div', { className: 'caption-id' }, h('b', null, capName), h('span', { id: 'v20HeroSub', 'aria-live': liveCaptionOn ? 'polite' : undefined }, liveCaptionText)),
                h('div', { className: 'caption-en' }, liveCaptionEn),
                h('div', { className: 'caption-meta', id: 'v20Mood' }, h('span', null, capMetaMain), h('span', null, capMetaSub))
              )
            ),
            h('aside', { className: 'life-right' },
              h('section', { className: 'moss-orb' },
                h('div', { className: 'orb-head' }, h('span', null, t('stage.recog.title')), h('i', null, demoMode ? 'DEMO' : 'ADAPTER')),
                h('div', { className: 'orb-wrap' },
                  h('div', { className: 'orb', 'aria-hidden': 'true' },
                    h('svg', { viewBox: '0 0 120 120', focusable: 'false' },
                      h('circle', { cx: 60, cy: 60, r: 51 }),
                      h('ellipse', { cx: 60, cy: 60, rx: 52, ry: 20 }),
                      h('ellipse', { cx: 60, cy: 60, rx: 22, ry: 52 }),
                      h('path', { d: 'M15 47C34 58 86 74 106 63' }),
                      h('circle', { cx: 34, cy: 30, r: 1.4 }),
                      h('circle', { cx: 72, cy: 19, r: 1.1 }),
                      h('circle', { cx: 93, cy: 41, r: 1.5 }),
                      h('circle', { cx: 79, cy: 72, r: 1.2 }),
                      h('circle', { cx: 46, cy: 84, r: 1.4 }),
                      h('circle', { cx: 21, cy: 64, r: 1.1 })
                    )
                  ),
                  h('div', { className: 'rec-list' },
                    h('div', null, h('span', null, t('stage.recog.object')), h('b', null, recogObject)),
                    h('div', null, h('span', null, t('stage.recog.id')), h('b', null, recogId)),
                    h('div', null, h('span', null, t('stage.recog.state')), h('b', null, recogState)),
                    h('div', null, h('span', null, t('stage.recog.attach')), h('b', null, recogAttach)),
                    h('div', null, h('span', null, t('stage.recog.stage')), h('b', null, recogStage))
                  )
                )
              ),
              h('section', { className: 'v20-card readings' },
                h('div', { className: 'card-head' }, h('h3', null, t('stage.readings.title')), h('span', { id: 'v20ReadingNote' }, demoMode ? t('stage.readings.now') : t('stage.readings.fromAdapter'))),
                h('div', { className: 'reading-list', id: 'v20Readings' }, ...readoutNodes)
              )
            )
          ),
          h('nav', { className: 'life-dock', 'aria-label': t('stage.dock.label') },
            h('span', { className: 'dock-label' }, t('stage.dock.label')),
            h('div', { className: 'wheel-dock', id: 'wheelDock' },
              dockSystems.map(s => h('button', { key: s.id, type: 'button', className: 'dock-item', style: { '--c': SYS_COLORS2[s.id] || s.color, '--c-rgb': hexToRgbStr(SYS_COLORS2[s.id] || s.color) }, onClick: () => onOpenSystem(s.id), onMouseEnter: () => setHoverSysId(s.id), onMouseLeave: () => setHoverSysId(v => v === s.id ? null : v), title: t('stage.enter', { name: dataName(s, isZh) }) },
                h('i', null), h('b', null, s.code), h('span', null, dataName(s, isZh))
              ))
            ),
            h('button', { type: 'button', className: 'life-all', onClick: onOpenOrgans }, t('stage.dock.organs'))
          ),
          h('footer', { className: 'moss-foot' },
            h('div', { className: 'mf-clock' },
              h('span', { className: 'mf-label' }, lifeLabel),
              h('div', { className: 'mf-time', id: 'bigClock', title: lifeHint }, lifeText)
            ),
            h('div', { className: 'mf-meter' },
              h('div', { className: 'mf-line' }, h('span', null, t('stage.footer.mem'), demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null), h('b', null, '？')),
              h('div', { className: 'mf-bar' }, h('i', { id: 'memFill', style: { width: '0%' } }))
            ),
            h('div', { className: 'mf-meter' },
              h('div', { className: 'mf-line' }, h('span', null, t('stage.footer.strength'), demoMode ? h('span', { className: 'fh-demo-flag' }, 'DEMO') : null), h('b', null, '？')),
              h('div', { className: 'mf-bar' }, h('i', { id: 'memStrengthFill', style: { width: '0%' } }))
            )
          )
        ),
        h(CallView, { embedded: true, t, isZh, callProviders, motionActive, onOpenConnect, onLiveSubtitle: setLiveSubtitle })
      )
    }

    function subPrimaryMetric(sub, organStates) {
      const organs = ORGANS_BY_SUB[sub.id] || []
      for (const organ of organs) {
        const st = organStateOf(organStates, organ.id)
        if (st.status !== 'locked' && st.metrics.length) return { metric: st.metrics[0], organ, state: st, all: st.metrics }
      }
      return null
    }
    function traceSvgHtml(points) {
      if (!Array.isArray(points) || points.length === 0) return ''
      let min = Infinity
      let max = -Infinity
      for (const pt of points) { const val = Number(pt[1]); if (val < min) min = val; if (val > max) max = val }
      if (!Number.isFinite(min) || !Number.isFinite(max)) return ''
      if (min === max) { min -= 1; max += 1 }
      const t0 = points[0][0]
      const t1 = points[points.length - 1][0]
      const span = t1 - t0
      const xy = points.map(pt => {
        const x = span > 0 ? ((pt[0] - t0) / span) * 100 : 50
        const y = 30 - ((pt[1] - min) / (max - min)) * 26 - 2
        return [Number(x.toFixed(1)), Number(y.toFixed(1))]
      })
      const line = xy.map(p => p[0] + ',' + p[1]).join(' ')
      return '<svg class="trace" viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label="adapter-submitted history">' +
        '<polygon class="ta" points="0,32 ' + line + ' 100,32"/>' +
        '<polyline class="tl" fill="none" style="stroke-dasharray:none;stroke-dashoffset:0;animation:none" points="' + line + '"/></svg>'
    }
    function ovVizHtml(type, metric, statusLabel, series, windowSec) {
      // r4: draw only what the adapter actually supplies.
      // - direct target history → line chart (regardless of the old OV_VIZ guess)
      // - a real percentage → the original gauge ring
      // - everything else: no skeleton chart; missing values already show ？
      const pct = metric && typeof metric.value === 'number' && /%/.test(metric.unit || '') ? Math.max(0, Math.min(100, metric.value)) / 100 : null
      if (series && Array.isArray(series.points) && series.points.length >= 2) {
        const hours = Math.round((Number(windowSec) || 86400) / 3600)
        return '<div class="ov-viz ov-viz-wave" title="适配器历史 · ' + hours + 'h 窗口"><div class="ov-spark">' + traceSvgHtml(series.points) + '</div></div>'
      }
      if (metric && pct !== null) {
        return `<div class="ov-viz ov-viz-gauge"><span class="ov-vg-ring" data-ov-ring style="--p:${pct}"><i></i></span><b class="ov-vg-val">${escHtml(fmtNumber(metric.value) + (metric.unit || ''))}</b></div>`
      }
      return ''
    }
    function ovCardHtml(sub, sysId, organStates, t, color, historySeries, windowSec) {
      const m = subPrimaryMetric(sub, organStates)
      const st = subsystemStatus(sub, organStates)
      const metric = m ? m.metric : null
      const organ = m ? m.organ : null
      const shared = !!(metric && organ && Array.isArray(organ.covers) && organ.covers.length > 1)
      const minors = []
      minors.push(`<div class="ov-minor"><span>状态</span><b>${escHtml(t('status.' + st))}</b></div>`)
      if (m && m.all.length > 1 && !shared) minors.push(`<div class="ov-minor"><span>${escHtml(m.all[1].label)}</span><b>${escHtml(fmtNumber(m.all[1].value) + (m.all[1].unit || ''))}</b></div>`)
      // Only a series addressed directly to this subsystem may be drawn here.
      const series = Array.isArray(historySeries) ? (historySeries.find(s => s && s.target_id === sub.id) || null) : null
      const primaryLabel = metric
        ? metric.label + (shared ? ' · ' + t('stage.ov.sharedValue') + ' ' + organ.id : '')
        : (sub.tag || '')
      return `<div class="ov-card${shared ? ' fh-shared' : ''}" role="button" tabindex="0" data-ov-sub="${escHtml(sub.id)}" style="--mc:${escHtml(color)}">` +
        `<div class="ov-card-head"><span class="ov-id">${escHtml(sub.sys)} / ${escHtml(sub.id)}</span><span class="ov-open">OPEN ↗</span></div>` +
        `<div class="ov-name">${escHtml(sub.name)}</div>` +
        `<div class="ov-main"><span class="ov-val">${metric ? escHtml(fmtNumber(metric.value)) : '？'}</span>${metric && metric.unit ? `<span class="ov-unit">${escHtml(metric.unit)}</span>` : ''}<span class="ov-primary-label">${escHtml(primaryLabel)}</span></div>` +
        ovVizHtml(null, metric, t('status.' + st), series, windowSec) +
        `<div class="ov-minors">${minors.join('')}</div></div>`
    }
    function ovSummaryHtml(sys, subs, organStates, t, isZh, color) {
      const meta = SYS_META2[sys.id] || { name: sys.name, en: sys.tag }
      const rows = []
      for (const organ of (ORGANS_BY_SYS[sys.id] || [])) {
        const st = organStateOf(organStates, organ.id)
        if (st.metrics.length) for (const mm of st.metrics) { if (rows.length < 3) rows.push({ label: mm.label, value: fmtNumber(mm.value) + (mm.unit || '') }) }
        if (rows.length >= 3) break
      }
      const fallback = (ORGANS_BY_SYS[sys.id] || []).map(o => dataName(o, isZh))
      while (rows.length < 3) rows.push({ label: fallback[rows.length] || '？', value: '？' })
      return `<div class="ov-card ov-summary" style="--mc:${escHtml(color)}">` +
        `<div class="ov-card-head"><span class="ov-id">SYSTEM ${escHtml(sys.id)}</span><span class="ov-open">${subs.length} SUBSYSTEMS</span></div>` +
        `<div class="ov-name">${escHtml(meta.name)} · 系统总览</div>` +
        `<div class="ov-sum-list">${rows.map(r => `<div><span>${escHtml(r.label)}</span><b class="${r.value === '？' ? 'fh-ov-sum-empty' : ''}">${escHtml(r.value)}</b></div>`).join('')}</div>` +
        `<div class="ov-sum-note">点一张小系统卡 → 进入它的专属特写。<br>未提供遥测的标注保持 ？。</div>` +
        `<div class="ov-sum-foot">SELECT A SUBSYSTEM // DEEP DIVE</div></div>`
    }

    function systemHoloCalls(sys, subs, isZh, t, st) {
      if (sys.id === 'S1') {
        return [
          { pos: 'tr', zh: '神经负荷', en: 'SLEEP-DEBT // 睡眠债', val: '？', note: isZh ? '未接入遥测' : 'no data' },
          { pos: 'lm', zh: '生物核心', en: 'CORE // 体力稳态', val: '？', note: isZh ? '未接入遥测' : 'no data' },
          { pos: 'rl', zh: '情绪场', en: 'AFFECT // 情绪色彩', val: '？', note: isZh ? '未接入遥测' : 'no data' },
        ]
      }
      return subs.slice(0, 3).map((s, i) => ({
        pos: ['tr', 'lm', 'rl'][i], zh: s.name, en: s.tag || s.id, val: '？', note: t('status.' + st),
      }))
    }

    function V02System(props) {
      const { sys, t, isZh, organStates, result, onBack, onHome, onPrevSystem, onNextSystem, onOpenSubsystem, motionActive, headingRef, showDefaultVisual } = props
      const rootRef = useRef(null)
      const subsAll = SUBS_BY_SYS[sys.id] || []
      const subs = sortByStatus(subsAll, s => subsystemStatus(s, organStates))
      const meta = SYS_META2[sys.id] || { name: sys.name, en: sys.tag }
      const color = SYS_COLORS2[sys.id] || sys.color
      const sysIdx = SYSTEMS.findIndex(s => s.id === sys.id) + 1
      const st = systemStatus(sys.id, organStates)
      const cols = subs.length === 5 || subs.length === 4 ? 3 : (subs.length === 7 ? 4 : 3)
      const totalCells = cols * Math.ceil((subs.length + 1) / cols)
      const state0 = result && result.state ? result.state : null
      const demoMode = !result || result.phase === 'none'
      const adapterMode = !demoMode
      const [demoStep, setDemoStep] = useState(0)
      useEffect(() => {
        if (!demoMode) return undefined
        const id = window.setInterval(() => setDemoStep(s => s + 1), 5200)
        return () => window.clearInterval(id)
      }, [demoMode])
      const demoClip = CLIP_ORDER[demoStep % CLIP_ORDER.length]
      const baseClip = petBaseClip(result)
      const wantedClip = 'idle'
      const showPetVideos = true
      const pet = usePetClips(motionActive && showPetVideos, wantedClip)
      const hist = state0 && state0.history && typeof state0.history === 'object' ? state0.history : null
      const histSeries = hist && Array.isArray(hist.series) ? hist.series : []
      const histWindow = hist && Number.isFinite(hist.window_sec) ? hist.window_sec : 86400
      const brand = state0 && state0.brand && typeof state0.brand === 'object' ? state0.brand : {}
      const cards = subs.map(s => ovCardHtml(s, sys.id, organStates, t, color, histSeries, histWindow)).join('') + ovSummaryHtml(sys, subs, organStates, t, isZh, color)
      const calls = systemHoloCalls(sys, subsAll, isZh, t, st)
      const fishName = state0 && state0.fish ? state0.fish.name : (result && result.phase === 'none' ? (isZh ? '大肥鱼 · 蓝尾' : 'Da Fei Yu · Blue') : '？')
      const stateValue = t('status.' + st)
      const sourceLabel = result.phase === 'ready' && result.state && result.state.source ? result.state.source.label : t('source.none')
      const brandTitle = brand.title || (state0 && state0.fish ? state0.fish.name : '大肥鱼意识')
      const brandSub = brand.subtitle || (state0 && state0.source ? state0.source.label : '生物计算终端 // OBSERVATION DECK · 示例回放')
      const feelingText = state0 ? (brand.subtitle || sourceLabel || t('stage.caption.adapterSub')) : t('stage.caption.mood')
      const feelingNote = state0 ? (sourceLabel || t('stage.readings.fromAdapter')) : 'SIMULATION · 示例回放'
      const scanStatus = state0 ? 'SCANNING · ADAPTER' : 'SCANNING · DEMO'
      const footSuffix = state0 ? '只读适配器' : 'SIMULATION · 示例回放'

      useEffect(() => {
        const root = rootRef.current
        if (!root) return undefined
        let raf = 0
        const draw = () => {
          const svg = root.querySelector('.holo-leaders')
          const holo = root.querySelector('.dt-holo')
          const petEl = root.querySelector('.fh-dt-pet')
          if (!svg || !holo || !petEl) return
          const hr = holo.getBoundingClientRect()
          const pr = petEl.getBoundingClientRect()
          const W = Math.max(1, holo.clientWidth), H = Math.max(1, holo.clientHeight)
          svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H)
          const cx = pr.left + pr.width / 2 - hr.left
          const cy = pr.top + pr.height / 2 - hr.top
          const rx = Math.max(34, pr.width * 0.245), ry = Math.max(48, pr.height * 0.25)
          let out = ''
          root.querySelectorAll('.holo-call').forEach((el) => {
            const r = el.getBoundingClientRect()
            if (!r.width || !r.height) return
            const bx = r.left - hr.left, by = r.top - hr.top
            const ccx = bx + r.width / 2, ccy = by + r.height / 2
            const vx = cx - ccx, vy = cy - ccy
            const tt = Math.min(vx ? (r.width / 2) / Math.abs(vx) : Infinity, vy ? (r.height / 2) / Math.abs(vy) : Infinity) * 0.94
            const sx = ccx + vx * tt, sy = ccy + vy * tt
            const ang = Math.atan2(ccy - cy, ccx - cx)
            const tx = cx + Math.cos(ang) * rx, ty = cy + Math.sin(ang) * ry
            if (![sx, sy, tx, ty].every(Number.isFinite)) return
            out += '<path class="ll" d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>' +
              '<circle class="ll-dot" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="2.3"/>' +
              '<circle class="ll-origin" cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="1.4"/>'
          })
          svg.innerHTML = out
        }
        const schedule = () => { window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(draw) }
        schedule()
        const timer = window.setTimeout(schedule, 300)
        window.addEventListener('resize', schedule)
        return () => { window.cancelAnimationFrame(raf); window.clearTimeout(timer); window.removeEventListener('resize', schedule) }
      }, [sys.id, subs.length, motionActive])

      const onGridClick = (event) => {
        const card = event.target && event.target.closest ? event.target.closest('[data-ov-sub]') : null
        if (card && card.getAttribute) {
          const sid = card.getAttribute('data-ov-sub')
          if (sid) onOpenSubsystem(sys.id, sid)
        }
      }
      const onGridKey = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        const card = event.target && event.target.closest ? event.target.closest('[data-ov-sub]') : null
        if (!card) return
        event.preventDefault()
        const sid = card.getAttribute('data-ov-sub')
        if (sid) onOpenSubsystem(sys.id, sid)
      }
      const dtState = result.phase === 'ready' ? stateValue : '未适配'
      return h('div', { className: 'dt-layer on', id: 'detailLayer', ref: rootRef, style: { '--sc': color }, 'aria-hidden': 'false' },
        h('h1', { className: 'fh-sr', tabIndex: -1, ref: headingRef }, sys.id + ' ' + meta.name + ' · ' + meta.en),
        h('div', { className: 'dt-top' },
          h('div', { className: 'dt-brand' },
            h('svg', { className: 'mark', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': 'true' },
              h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M7.5 12h4l1.5-3 2 6 1.4-3h1.6' })),
            h('div', null, h('h1', null, brandTitle), h('p', null, brandSub))
          ),
          h('div', { className: 'dt-subject' }, h('span', null, '系统状态'), h('b', null, fishName), h('span', { className: 'mono' }, sys.id + ' · 0' + sysIdx + ' / 07')),
          h('div', { className: 'dt-actions' },
            h('span', { className: 'dt-state mono', id: 'dtState' }, h('i'), dtState + ' ' + (st === 'locked' ? 'LOCKED' : 'ADAPTER')),
            h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onPrevSystem, title: '上一个系统' }, '◀ 上一系统'),
            h('button', { type: 'button', className: 'fsbtn v20-btn', onClick: onNextSystem, title: '下一个系统' }, '下一系统 ▶'),
            h('button', { type: 'button', className: 'fsbtn v20-btn strong', onClick: onHome, title: '返回主面板（Esc）' }, '返回主面板')
          )
        ),
        h('div', { className: 'dt-wrap' },
          h('section', { className: 'dt-holo', id: 'dtHolo', 'data-sys': sys.id, 'data-num': sys.id.replace('S', '') },
            h('span', { dangerouslySetInnerHTML: { __html: CAPSULE_SVG } }),
            h('div', { className: 'fh-dt-pet' },
              showPetVideos
                ? [
                    h('video', { ref: pet.videoARef, key: 'va', className: 'pet-vid' + (pet.activeSlot === 'a' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.a], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.a), playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('a'), onEnded: () => pet.onSlotEnded('a') }),
                    h('video', { ref: pet.videoBRef, key: 'vb', className: 'pet-vid' + (pet.activeSlot === 'b' ? ' on is-on' : ''), src: MEDIA.pet[pet.slotClips.b], muted: true, loop: !PET_ONESHOT.has(pet.slotClips.b), playsInline: true, preload: 'auto', 'aria-hidden': 'true', tabIndex: -1, onCanPlay: () => pet.onSlotCanPlay('b'), onEnded: () => pet.onSlotEnded('b') })
                  ]
                : h(NeutralAvatar, { name: fishName, label: t('visual.placeholderLabel') })
            ),
            h('svg', { className: 'holo-leaders', id: 'holoLeaders', 'aria-hidden': 'true' }),
            h('div', { className: 'holo-grid', 'aria-hidden': 'true' }),
            h('i', { className: 'holo-scan-line', 'aria-hidden': 'true' }),
            h('div', { className: 'bio-scan-status' }, h('i'), scanStatus),
            h('div', { className: 'holo-title' }, h('b', null, '全息生物体'), h('span', null, 'HOLO-BIOSCAN')),
            h('div', { className: 'holo-calls', id: 'holoCalls' },
              calls.map((c, i) => h('div', { className: 'holo-call ' + c.pos, key: i },
                h('span', { className: 'hc-zh' }, c.zh),
                h('span', { className: 'hc-en mono' }, c.en),
                h('span', { className: 'hc-val' }, c.val),
                h('span', { className: 'hc-note fh-call-note-empty' }, c.note)
              ))
            ),
            h('div', { className: 'holo-bottom', id: 'holoBottom' },
              h('div', { className: 'hb-item' },
                h('div', { className: 'hb-k' }, '身体感觉 FEELING'),
                h('div', { className: 'hb-v warm' }, feelingText),
                h('div', { className: 'hb-sub' }, feelingNote)
              ),
              h('div', { className: 'hb-item' },
                h('div', { className: 'hb-k' }, '状态 STATE'),
                h('div', { className: 'hb-v cool' }, stateValue),
                h('div', { className: 'hb-sub' }, sourceLabel)
              )
            ),
            h('div', { className: 'holo-foot', id: 'holoFoot' }, 'SPECIMEN 01 // ' + fishName + ' · ' + sys.id + ' ' + meta.name + ' · 只读看板 · ' + footSuffix)
          ),
          h('section', { className: 'dt-main', id: 'dtMain' },
            h('div', { className: 'dash-head', id: 'dashHead' },
              h('div', { className: 'dh-title' }, h('span', { className: 'dh-code mono' }, sys.id), h('h2', null, meta.name), h('span', { className: 'dh-tag mono' }, meta.en)),
              h('div', { className: 'sub-nav', id: 'subNav' },
                h('button', { type: 'button', className: 'sn-chip on', 'data-sub': '' }, h('span', null, '总览')),
                subs.map(s => h('button', { key: s.id, type: 'button', className: 'sn-chip', 'data-sub': s.id, onClick: () => onOpenSubsystem(sys.id, s.id) }, h('b', null, s.id), h('span', null, s.name)))
              )
            ),
            h('div', { className: 'dash-body', id: 'dtDash' },
              h('div', { className: 'ov-grid', style: { '--cols': cols }, onClick: onGridClick, onKeyDown: onGridKey, dangerouslySetInnerHTML: { __html: cards } })
            )
          )
        )
      )
    }


    class FishariumErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null } }
      static getDerivedStateFromError(error) { return { error } }
      componentDidCatch(error, info) { try { console.error('[fisharium] render error', error, info) } catch (e) {} }
      render() {
        if (this.state.error) {
          return h('div', { className: 'fh-root fh-crash' },
            h('div', { className: 'fh-crash-panel' },
              h('b', null, 'FISHARIUM RENDER ERROR'),
              h('pre', null, String(this.state.error && this.state.error.stack || this.state.error))
            )
          )
        }
        return this.props.children
      }
    }

    /* ── page ──────────────────────────────────────────────────────── */
    function makePage(ctx, tBound) {
      const subscribeLocale = (fn) => ctx.locale.subscribe(fn)
      const getLocaleSnap = () => ctx.locale.getSnapshot()
      const getVisibility = () => (typeof document !== 'undefined' && document.visibilityState === 'hidden' ? 'hidden' : 'visible')
      const subscribeVisibility = (fn) => {
        if (typeof document === 'undefined') return () => {}
        document.addEventListener('visibilitychange', fn)
        return () => document.removeEventListener('visibilitychange', fn)
      }
      const getReducedMotion = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false)
      const pageHub = getHub()
      const subscribeHub = (fn) => pageHub.subscribe(fn)
      const getHubRevision = () => pageHub.revision

      const storage = () => window.localStorage
      const demo = typeof window !== 'undefined' && window.__FISHARIUM_DEMO__ === true
      return function FishariumPage() {
        const [newborn, updateNewborn] = useState(() => {
          const now = Date.now()
          const saved = loadNewborn(storage, now)
          return { ...saved, now, active: demo || saved.active }
        })
        useEffect(() => {
          if (newborn.active && !newborn.fresh && !newborn.volatile && !saveNewborn(storage, true, newborn.state))
            updateNewborn(prev => ({ ...prev, volatile: true }))
        }, [newborn])
        const adopt = () => {
          const now = Date.now()
          updateNewborn(prev => ({ ...prev, active: true, fresh: false, state: prev.fresh ? createNewborn(now) : tickNewborn(prev.state, now), now }))
        }
        const leave = have => {
          const saved = !newborn.volatile && saveNewborn(storage, false, newborn.state)
          updateNewborn({ ...newborn, active: false, volatile: !saved })
          setStack(have ? [{ name: 'stage' }, { name: 'connect', have: true }] : [{ name: 'stage' }])
        }
        const localeSnap = useSyncExternalStore(subscribeLocale, getLocaleSnap, getLocaleSnap)
        const lang = String(localeSnap && localeSnap.active || 'zh').toLowerCase()
        const isZh = lang.indexOf('zh') === 0
        const t = useCallback((key, params) => tBound(key, params), [])

        const hubRevision = useSyncExternalStore(subscribeHub, getHubRevision, getHubRevision)
        const hidden = useSyncExternalStore(subscribeVisibility, getVisibility, getVisibility)
        const callProviders = pageHub.listCallProviders()

        const [stack, setStack] = useState(() => [{ name: 'stage' }])
        const route = stack[stack.length - 1]
        const viewportRef = useRef(null)
        const headingRef = useRef(null)
        const firstRouteEffect = useRef(true)
        const [replayNonce, setReplayNonce] = useState(0)
        const [retryNonce, setRetryNonce] = useState(0)
        const [prefersReduced, setPrefersReduced] = useState(getReducedMotion)
        const [motionOn, setMotionOn] = useState(() => !getReducedMotion())
        const [settings, setSettings] = useState(loadStoredSettings)
        const [bgImage, setBgImage] = useState(loadStoredBg)
        const [settingsOpen, setSettingsOpen] = useState(false)
        const [supportOpen, setSupportOpen] = useState(false)
        const [phoneNotice, setPhoneNotice] = useState('')
        const [settingsError, setSettingsError] = useState('')
        const [chosenAdapterId, setChosenAdapterId] = useState(() => {
          try { return window.localStorage.getItem('fisharium.adapter.v1') || null } catch (e) { return null }
        })
        useEffect(() => {
          try {
            if (newborn.active) return
            if (chosenAdapterId) window.localStorage.setItem('fisharium.adapter.v1', chosenAdapterId)
            else window.localStorage.removeItem('fisharium.adapter.v1')
          } catch (e) {}
        }, [chosenAdapterId])
        const [sampleActive, setSampleActive] = useState(false)
        const samplePrevRef = useRef(null)
        const [defaultMode, setDefaultMode] = useState(() => {
          try { return window.localStorage.getItem('fh_default_mode') === '1' } catch (e) { return false }
        })
        const [showDefaultVisual, setShowDefaultVisual] = useState(true)
        const [themeLight, setThemeLight] = useState(false)
        const fileInputRef = useRef(null)
        const fhRootRef = useRef(null)
        const edgeRef = useRef(null)
        const narrow = useMobileWidth()

        useEffect(() => {
          if (newborn.active) return
          try { window.localStorage.setItem('fh_default_mode', defaultMode ? '1' : '0') } catch (e) {}
        }, [defaultMode])

        useEffect(() => {
          if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
          const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
          const onChange = (e) => { setPrefersReduced(e.matches); if (e.matches) setMotionOn(false) }
          if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange)
          else if (typeof mq.addListener === 'function') mq.addListener(onChange)
          return () => {
            if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange)
            else if (typeof mq.removeListener === 'function') mq.removeListener(onChange)
          }
        }, [])

        const lastSettings = useRef(settings)
        useEffect(() => {
          if (lastSettings.current !== settings) saveStoredSettings(settings)
          lastSettings.current = settings
        }, [settings])

        useEffect(() => {
          if (newborn.active) return undefined
          if (!settings.example && !sampleActive) return undefined
          let unregister
          try { unregister = pageHub.registerAdapter(createExampleAdapter()) } catch (e) { unregister = null }
          return () => { if (typeof unregister === 'function') unregister() }
        }, [settings.example, sampleActive, newborn.active])

        useEffect(() => {
          if (settings.bgMode !== 'theme') { setThemeLight(false); return }
          try {
            const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--dsw-alias-bg-base').trim()
            const lum = colorLuminance(raw)
            setThemeLight(lum !== null && lum > 0.55)
          } catch (e) { setThemeLight(false) }
        }, [settings.bgMode])

        const adapterList = pageHub.listAdapters()
        const samplePreviewId = sampleActive && adapterList.some(a => a.id === 'fisharium.example.preview')
          ? 'fisharium.example.preview' : null
        const effectiveAdapterId = newborn.active || defaultMode ? null : (samplePreviewId
          || ((chosenAdapterId && adapterList.some(a => a.id === chosenAdapterId))
            ? chosenAdapterId : (adapterList[0] ? adapterList[0].id : null)))

        const [readResult, setReadResult] = useState({ phase: 'none', state: null, error: '', adapter: null })
        useEffect(() => {
          let alive = true
          const adapter = effectiveAdapterId ? pageHub.get(effectiveAdapterId) : null
          if (!adapter) {
            setReadResult({ phase: 'none', state: null, error: '', adapter: null })
            return undefined
          }
          const meta = { id: adapter.id, label: typeof adapter.label === 'string' ? adapter.label : adapter.id }
          setReadResult(prev => ({ phase: 'loading', state: prev.state, error: '', adapter: meta }))
          let timeoutId = null
          const timedOut = new Promise((_, reject) => {
            timeoutId = window.setTimeout(() => reject(new Error('adapter read timed out after 5000ms')), 5000)
          })
          Promise.race([Promise.resolve().then(() => adapter.read()), timedOut]).then((raw) => {
            if (timeoutId !== null) window.clearTimeout(timeoutId)
            if (!alive) return
            const wantsV2 = adapter.capability === FISHARIUM_SCHEMA_V2 || !!(raw && (raw.schema === FISHARIUM_SCHEMA_V2 || raw.capability === FISHARIUM_SCHEMA_V2))
            const checked = wantsV2 ? validateStateV2(raw) : validateFishariumState(raw, ORGANS.map(o => o.id), SUBSYSTEMS.map(s => s.id))
            if (!checked.ok) setReadResult({ phase: 'invalid', state: null, error: checked.errors[0] || 'invalid', adapter: meta })
            else setReadResult({ phase: 'ready', state: checked.state, error: '', adapter: meta, warnings: checked.warnings || [] })
          }).catch((err) => {
            if (timeoutId !== null) window.clearTimeout(timeoutId)
            if (!alive) return
            setReadResult({ phase: 'error', state: null, error: String(err && err.message ? err.message : err), adapter: meta })
          })
          return () => { alive = false; if (timeoutId !== null) window.clearTimeout(timeoutId) }
        }, [hubRevision, retryNonce, effectiveAdapterId])

        const activeResult = readResult
        const legacySkinResult = useMemo(() => projectV2LegacySkin(activeResult), [activeResult])
        const dynamicState = activeResult.phase === 'ready' && activeResult.state && activeResult.state.schema === FISHARIUM_SCHEMA_V2 && activeResult.state.anatomy && activeResult.state.anatomy.mode === 'dynamic' ? activeResult.state : null
        const isDynamicAnatomy = !!dynamicState
        const noAdapterNeutral = activeResult.phase === 'none' && !defaultMode

        const organStates = useMemo(() => {
          const out = {}
          const byId = {}
          if (legacySkinResult.state && Array.isArray(legacySkinResult.state.organs)) {
            for (const o of legacySkinResult.state.organs) byId[o.id] = o
          }
          for (const o of ORGANS) {
            const d = byId[o.id]
            out[o.id] = d
              ? {
                  status: d.status,
                  metrics: Array.isArray(d.metrics) ? d.metrics : [],
                  source: d.source || (legacySkinResult.state && legacySkinResult.state.source && legacySkinResult.state.source.label) || '',
                  updated_at: d.updated_at || null,
                  name: d.name || '',
                }
              : lockedOrganState()
          }
          return out
        }, [legacySkinResult.state])

        const lifetime = activeResult.phase === 'ready' ? resolveLifetime(activeResult.state) : null

        const pickBgFile = () => {
          const input = fileInputRef.current
          if (!input) return
          input.value = ''
          input.click()
        }
        const onBgFile = (event) => {
          const file = event.target && event.target.files && event.target.files[0]
          if (!file) return
          if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { setSettingsError('bad'); return }
          if (file.size > 4 * 1024 * 1024) { setSettingsError('big'); return }
          const reader = new FileReader()
          reader.onload = () => {
            const data = typeof reader.result === 'string' ? reader.result : null
            if (!data) { setSettingsError('bad'); return }
            setBgImage(data)
            const stored = saveStoredBg(data)
            setSettings(prev => Object.assign({}, prev, { bgMode: 'local', veil: Math.max(prev.veil, 45) }))
            setSettingsError(stored ? '' : 'storage')
          }
          reader.onerror = () => setSettingsError('bad')
          reader.readAsDataURL(file)
        }
        const clearBg = () => {
          setBgImage(null)
          saveStoredBg(null)
          setSettings(prev => Object.assign({}, prev, { bgMode: prev.bgMode === 'local' ? 'space' : prev.bgMode }))
          setSettingsError('')
        }
        const chooseBgMode = (mode) => {
          setSettingsError('')
          setSettings(prev => Object.assign({}, prev, { bgMode: mode }))
          if (mode === 'local' && !bgImage) pickBgFile()
        }
        const resetSettings = () => {
          setSettings(Object.assign({}, DEFAULT_SETTINGS))
          setBgImage(null)
          saveStoredBg(null)
          setSettingsError('')
        }

        const go = useCallback((next) => setStack(prev => [...prev, next]), [])
        const back = useCallback(() => setStack(prev => prev.length > 1 ? prev.slice(0, -1) : prev), [])
        const home = useCallback(() => setStack((prev) => (prev.length === 1 && prev[0].name === 'stage') ? prev : [{ name: 'stage' }]), [])
        const jump = useCallback((index) => setStack(prev => prev.slice(0, index + 1)), [])
        const openSystem = useCallback((sysId) => go({ name: 'system', sysId }), [go])
        const openSubsystem = useCallback((sysId, subId) => setStack([{ name: 'stage' }, { name: 'system', sysId }, { name: 'subsystem', sysId, subId }]), [])
        const openOrgan = useCallback((organId) => go({ name: 'organ', organId }), [go])
        const openOrgans = useCallback(() => setStack([{ name: 'stage' }, { name: 'organs' }]), [])
        const openConnect = useCallback(() => setStack(prev => (prev[prev.length - 1] && prev[prev.length - 1].name === 'connect') ? prev : [...prev, { name: 'connect' }]), [])
        const openCall = useCallback(() => setStack(prev => (prev[prev.length - 1] && prev[prev.length - 1].name === 'call') ? prev : [...prev, { name: 'call' }]), [])
        const startSample = useCallback(() => {
          if (!sampleActive) samplePrevRef.current = { defaultMode }
          setSampleActive(true)
          setDefaultMode(false)
          setStack([{ name: 'stage' }])
        }, [sampleActive, defaultMode])
        const exitSample = useCallback(() => {
          setSampleActive(false)
          const prev = samplePrevRef.current
          samplePrevRef.current = null
          if (prev) setDefaultMode(prev.defaultMode)
        }, [])
        const cycleSystem = useCallback((delta) => setStack(prev => {
          const top = prev[prev.length - 1]
          if (!top || top.name !== 'system') return prev
          const idx = SYSTEMS.findIndex(s => s.id === top.sysId)
          if (idx < 0) return prev
          const next = SYSTEMS[(idx + delta + SYSTEMS.length) % SYSTEMS.length]
          const copy = prev.slice()
          copy[copy.length - 1] = { name: 'system', sysId: next.id }
          return copy
        }), [])

        useEffect(() => {
          if (viewportRef.current && typeof viewportRef.current.scrollTo === 'function') viewportRef.current.scrollTo({ top: 0, left: 0 })
        }, [stack.length, route.name, route.sysId, route.subId, route.organId])

        useEffect(() => {
          if (firstRouteEffect.current) { firstRouteEffect.current = false; return undefined }
          const id = window.setTimeout(() => {
            const el = headingRef.current
            if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
          }, 30)
          return () => window.clearTimeout(id)
        }, [stack.length, route.name, route.sysId, route.subId, route.organId])

        useEffect(() => {
          const onKey = (e) => {
            if ((newborn.active && !settingsOpen) || e.key !== 'Escape' || e.defaultPrevented) return
            if (supportOpen) { e.preventDefault(); setSupportOpen(false); return }
            if (settingsOpen) { e.preventDefault(); setSettingsOpen(false); return }
            if (document.fullscreenElement) return
            if (stack.length > 1) { e.preventDefault(); back() }
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [stack.length, back, settingsOpen, supportOpen, newborn.active])

        const source = (() => {
          if (defaultMode) return { kind: 'none', text: t('source.defaultMode') }
          if (activeResult.phase === 'loading') return { kind: 'loading', text: t('source.loading') }
          if (activeResult.phase === 'invalid') return { kind: 'invalid', text: t('source.invalid') }
          if (activeResult.phase === 'error') return { kind: 'error', text: t('source.error') }
          if (activeResult.phase === 'ready' && activeResult.state && activeResult.state.source) {
            const rawKind = activeResult.state.source.kind
            const sample = rawKind === 'fixture' || rawKind === 'demo' || rawKind === 'replay'
            return {
              kind: sample ? 'demo' : 'adapter',
              text: sample ? t('source.demo', { label: activeResult.state.source.label }) : t('source.adapter', { label: activeResult.state.source.label }),
            }
          }
          return { kind: 'none', text: t('source.none') }
        })()

        const crumbLabel = (crumb) => {
          if (crumb.name === 'stage') return t('action.home')
          if (crumb.name === 'system') { const s = SYS_BY_ID[crumb.sysId]; return s ? s.code + ' ' + dataName(s, isZh) : 'S' }
          if (crumb.name === 'subsystem') { const s = SUB_BY_ID[crumb.subId]; return s ? s.id + ' ' + s.name : 'Subsystem' }
          if (crumb.name === 'organ') { const o = ORGAN_BY_ID[crumb.organId]; return o ? dataName(o, isZh) : 'Organ' }
          if (crumb.name === 'organs') return isDynamicAnatomy ? t('nav.parts') : t('nav.organs')
          if (crumb.name === 'connect') return t('connect.crumb')
          if (crumb.name === 'call') return t('call.crumb')
          return ''
        }

        const motionActiveNow = motionOn && !prefersReduced && hidden !== 'hidden'
        const isRoomHome = route.name === 'stage' && activeResult.phase === 'ready' && !!activeResult.state
        const reference = true
        const backplaneHome = isRoomHome && !reference
        const mobileView = reference && narrow && isRoomHome && !isDynamicAnatomy && !!legacySkinResult.state
        // v0.3-restore r3: one red comet ring — border only — slowly walks
        // through the visible interactive buttons. No fills, no text glow.
        useEffect(() => {
          if (newborn.active || backplaneHome) return
          const root = fhRootRef.current
          const ring = edgeRef.current
          if (!root || !ring) return undefined
          let current = null
          let hover = null
          let tickId = 0
          let firstId = 0
          const visible = (el) => {
            if (!el || !el.isConnected || el.disabled) return false
            const r = el.getBoundingClientRect()
            const cs = window.getComputedStyle(el)
            return r.width > 6 && r.height > 6 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none'
          }
          const candidates = () => {
            const pop = root.querySelector('.fh-pop')
            const scope = pop || root
            return Array.from(scope.querySelectorAll('button:not([disabled]):not(.fh-pop-scrim), [data-ov-sub]')).filter(visible)
          }
          const place = (el) => {
            if (!visible(el)) { ring.style.opacity = '0'; return }
            const r = el.getBoundingClientRect()
            const cs = window.getComputedStyle(el)
            const layer = root.querySelector('.dt-layer.on')
            const sc = layer && layer.style ? layer.style.getPropertyValue('--sc') : ''
            ring.style.setProperty('--fh-edge', sc || '#ff5b46')
            ring.style.left = r.left + 'px'
            ring.style.top = r.top + 'px'
            ring.style.width = r.width + 'px'
            ring.style.height = r.height + 'px'
            ring.style.borderRadius = cs.borderRadius
            ring.style.opacity = '1'
          }
          const step = () => {
            if (document.hidden) return
            if (hover && visible(hover)) { current = hover; place(hover); return }
            const list = candidates()
            if (!list.length) { ring.style.opacity = '0'; current = null; return }
            const idx = current && current.isConnected ? list.indexOf(current) : -1
            const next = list[(idx + 1) % list.length]
            current = next
            place(next)
          }
          const interactiveFrom = (ev) => (ev.target && ev.target.closest ? ev.target.closest('button:not([disabled]):not(.fh-pop-scrim), [data-ov-sub]') : null)
          const onOver = (ev) => {
            const target = interactiveFrom(ev)
            if (!target || !root.contains(target) || !visible(target)) return
            hover = target
            current = target
            place(target)
          }
          const onOut = (ev) => {
            if (!hover) return
            const next = ev.relatedTarget
            if (!next || !hover.contains(next)) hover = null
          }
          const onResize = () => { if (current) place(current) }
          const mo = typeof MutationObserver === 'function' ? new MutationObserver(() => {
            if (document.hidden) return
            if (current && visible(current)) place(current)
            else step()
          }) : null
          firstId = window.setTimeout(step, 1200)
          tickId = window.setInterval(step, 4200)
          root.addEventListener('pointerover', onOver)
          root.addEventListener('pointerout', onOut)
          window.addEventListener('resize', onResize)
          if (mo) mo.observe(root, { childList: true, subtree: true })
          return () => {
            window.clearTimeout(firstId); window.clearInterval(tickId); window.removeEventListener('resize', onResize)
            root.removeEventListener('pointerover', onOver); root.removeEventListener('pointerout', onOut)
            if (mo) mo.disconnect()
          }
        }, [newborn.active, backplaneHome])

        const bgLabelKey = (mode) => 'settings.bg' + mode[0].toUpperCase() + mode.slice(1)
        const settingsPop = settingsOpen ? h('div', { className: 'fh-pop-layer' },
          h('button', { type: 'button', className: 'fh-pop-scrim', 'aria-label': t('action.close'), tabIndex: -1, onClick: () => setSettingsOpen(false) }),
          h('section', { className: 'fh-pop fh-settings', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('settings.title') },
            h('div', { className: 'fh-pop-head' },
              h('h2', null, t('settings.title')),
              h('button', { type: 'button', className: 'fh-pop-close', onClick: () => setSettingsOpen(false) }, t('action.close'))
            ),
            h('div', { className: 'fh-pop-group' },
              h('h3', null, isZh ? '数字生命 · 房间与新生鱼' : 'Digital life · Room & Newborn'),
              h('div', { className: 'life-options' }, LIFE_THEMES.map(([id, zh, en]) =>
                h('label', { key: id },
                  h('input', { type: 'radio', name: 'life-theme', value: id, checked: settings.lifeTheme === id,
                    onChange: () => setSettings(prev => ({ ...prev, lifeTheme: id })) }),
                  h(LifeBackdrop, { theme: id, preview: true }),
                  h('span', null, isZh ? zh : en, isZh && h('small', null, en)))))),
            !newborn.active && h('div', { className: 'fh-pop-group' },
              h('h3', null, t('settings.bgTitle')),
              ['space', 'theme', 'local'].map(mode => h('label', { key: mode, className: 'fh-radio' },
                h('input', { type: 'radio', name: 'fh-bg-mode', checked: settings.bgMode === mode, onChange: () => chooseBgMode(mode) }),
                h('span', null, h('b', null, t(bgLabelKey(mode))), h('em', null, t(bgLabelKey(mode) + 'Hint')))
              )),
              h('div', { className: 'fh-bgrow' },
                bgImage ? h('img', { className: 'fh-bgthumb', src: bgImage, alt: '' }) : null,
                h('button', { type: 'button', className: 'fh-pop-btn', onClick: pickBgFile }, t('settings.bgPick')),
                bgImage ? h('button', { type: 'button', className: 'fh-pop-btn', onClick: clearBg }, t('settings.bgClear')) : null
              ),
              !bgImage ? h('p', { className: 'fh-pop-note' }, t('settings.bgNoImage')) : null,
              h('label', { className: 'fh-range' },
                h('span', null, t('settings.bgVeil', { v: settings.veil })),
                h('input', { type: 'range', min: 0, max: 80, step: 5, value: settings.veil, onChange: (e) => setSettings(prev => Object.assign({}, prev, { veil: Number(e.target.value) })) })
              ),
              h('p', { className: 'fh-pop-note' }, t('settings.bgPrivacy')),
              settingsError
                ? h('p', { className: 'fh-pop-error', role: 'alert' }, t(settingsError === 'big' ? 'settings.bgTooBig' : settingsError === 'bad' ? 'settings.bgBadType' : 'settings.storageError'))
                : null
            ),
            !newborn.active && h('div', { className: 'fh-pop-group' },
              h('h3', null, t('settings.exampleTitle')),
              h('label', { className: 'fh-check' },
                h('input', { type: 'checkbox', checked: settings.example, onChange: (e) => setSettings(prev => Object.assign({}, prev, { example: e.target.checked })) }),
                h('span', null, h('b', null, t('settings.example')), h('em', null, t('settings.exampleHint')))
              ),
              h('label', { className: 'fh-check' },
                h('input', { type: 'checkbox', checked: settings.showSupport, onChange: (e) => { const v = e.target.checked; setSettings(prev => Object.assign({}, prev, { showSupport: v })); if (!v) setSupportOpen(false) } }),
                h('span', null, h('b', null, t('settings.supportShow')), h('em', null, t('settings.supportShowHint')))
              )
            ),
            !newborn.active && h('div', { className: 'fh-pop-foot' },
              h('button', { type: 'button', className: 'fh-pop-btn', onClick: resetSettings }, t('settings.reset'))
            )
          )
        ) : null

        if (newborn.active) return h('div', { className: 'fh-root nb-root' },
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('style', { dangerouslySetInnerHTML: { __html: ORIGIN_CSS } }),
          h(NewbornRoom, { t, isZh, lifeTheme: settings.lifeTheme, settingsOpen, openSettings: () => setSettingsOpen(true), session: newborn, update: updateNewborn, onExit: leave, adopt, demo, hidden, reduced: prefersReduced }), settingsPop)

        const connectProps = {
          t, isZh, adapters: adapterList, defaultMode, exampleOn: settings.example,
          onBack: back, onHome: home, headingRef, onNewborn: adopt, resume: !newborn.fresh, have: route.have, firstRun: route.name === 'stage',
          sampleActive, onTrySample: startSample, onExitSample: exitSample,
        }
        let content = null
        if (route.name === 'stage') {
          if (isRoomHome) {
            content = mobileView
              ? h(MobileFisharium, {
                  key: (activeResult.adapter ? activeResult.adapter.id : 'room') + ':mobile:' + replayNonce,
                  state: legacySkinResult.state, result: activeResult, t, isZh, headingRef, callProviders, reduced: prefersReduced || !motionOn,
                  lifeTheme: settings.lifeTheme, backdropActive: motionActiveNow && !settingsOpen,
                  onOpenConnect: openConnect, viewportRef, adapterList, effectiveAdapterId,
                  onChooseAdapter: (id) => { setDefaultMode(false); setSampleActive(false); samplePrevRef.current = null; setChosenAdapterId(id) },
                  onOpenSettings: () => { setSettingsOpen(true); setSupportOpen(false) },
                })
              : h(RoomStage, {
                  key: (activeResult.adapter ? activeResult.adapter.id : 'room') + ':' + replayNonce,
                  t, isZh, hidden, motionActive: motionActiveNow, motionOn, prefersReduced,
                  onToggleMotion: () => setMotionOn(v => !v),
                  reference, lifeTheme: settings.lifeTheme, headingRef, result: activeResult, lifetime, obstructed: settingsOpen || supportOpen || hidden==='hidden',
                  callProviders, onOpenConnect: openConnect,
                })
          } else if (dynamicState) {
            content = h(DynamicAnatomyView, {
              t, isZh, state: dynamicState, headingRef, result: activeResult,
              callProviders, onOpenConnect: openConnect,
            })
          } else if (noAdapterNeutral) {
            content = h(ConnectView, connectProps)
          } else {
            content = h(V02Stage, {
              key: replayNonce,
              t, isZh, hidden,
              motionActive: motionActiveNow,
              motionOn, prefersReduced,
              onToggleMotion: () => setMotionOn(v => !v),
              onReplay: () => setReplayNonce(n => n + 1),
              onOpenSystem: openSystem,
              onOpenOrgans: openOrgans,
              lifetime, organStates, headingRef, result: legacySkinResult,
              showDefaultVisual, onToggleDefaultVisual: () => setShowDefaultVisual(v => !v),
              callProviders, onOpenConnect: openConnect,
            })
          }
        } else if (route.name === 'system') {
          const sys = SYS_BY_ID[route.sysId]
          content = sys ? h(V02System, {
            sys, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenSubsystem: openSubsystem,
            onPrevSystem: () => cycleSystem(-1), onNextSystem: () => cycleSystem(1),
            motionActive: motionActiveNow, headingRef,
            showDefaultVisual,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'System not found')))
        } else if (route.name === 'subsystem') {
          const sub = SUB_BY_ID[route.subId]
          const sys = SYS_BY_ID[route.sysId] || (sub && SYS_BY_ID[sub.sys])
          content = sub && sys ? h(SubsystemView, {
            sub, sys, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenOrgan: openOrgan, onOpenSubsystem: openSubsystem,
            headingRef,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'Subsystem not found')))
        } else if (route.name === 'organ') {
          const organ = ORGAN_BY_ID[route.organId]
          content = organ ? h(OrganView, {
            organ, t, isZh, organStates, result: activeResult,
            onBack: back, onHome: home, onOpenSubsystem: openSubsystem,
            headingRef,
          }) : h('div', { className: 'fh-detail' }, h('div', { className: 'fh-plain' }, h('h3', null, 'Organ not found')))
        } else if (route.name === 'organs') {
          content = dynamicState
            ? h(DynamicAnatomyView, { t, isZh, state: dynamicState, headingRef, result: activeResult, callProviders, onOpenConnect: openConnect })
            : h(OrgansView, {
                t, isZh, organStates, result: activeResult,
                onBack: back, onHome: home, onOpenOrgan: openOrgan,
                headingRef,
              })
        } else if (route.name === 'connect') {
          content = h(ConnectView, { ...connectProps, key: 'connect' })
        } else if (route.name === 'call') {
          content = h(CallView, {
            t, isZh, callProviders, motionActive: motionActiveNow,
            onOpenConnect: openConnect, onBack: back, onHome: home, headingRef,
          })
        }

        const openMobileAccess = () => {
          setSettingsOpen(false)
          setSupportOpen(false)
          const entry = Array.from(document.querySelectorAll('button, [role="button"]')).find(el => {
            if (el.closest && el.closest('.fh-root')) return false
            const aria = (el.getAttribute('aria-label') || '').trim()
            const title = (el.getAttribute('title') || '').trim()
            const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
            return [aria, title, text].some(value => value === '移动访问' || /^mobile access$/i.test(value))
          })
          if (!entry) { setPhoneNotice(t('action.mobileMissing')); return }
          setPhoneNotice('')
          if (entry.getAttribute('aria-expanded') !== 'true') entry.click()
          window.setTimeout(() => {
            const gen = Array.from(document.querySelectorAll('button')).find(el => !el.closest('.fh-root') && (el.textContent || '').trim() === '生成配对二维码' && !el.disabled && el.getClientRects().length > 0)
            if (gen) gen.click()
          }, 450)
        }

        const topbar = h(backplaneHome ? 'details' : 'header', {
          className: backplaneHome ? 'tw-menu' : 'fh-top',
          onClick: backplaneHome ? e => {
            if (e.target.closest('button')) e.currentTarget.open = false
          } : undefined,
          onKeyDown: backplaneHome ? e => {
            if (e.key === 'Escape' && e.currentTarget.open) {
              e.preventDefault()
              e.currentTarget.open = false
              e.currentTarget.querySelector('summary').focus()
            }
          } : undefined,
          onBlur: backplaneHome ? e => {
            if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
          } : undefined,
        },
          backplaneHome ? h('summary', null, isZh ? '菜单' : 'Menu',
            h('svg', { width: 17, height: 14, 'aria-hidden': true },
              h('path', { d: 'M0 4h17M5 10h12', stroke: 'currentColor', strokeWidth: 1.5 }))) : null,
          h('div', { className: 'fh-brand' },
            h(BrandMark, { className: 'fh-brand-mark' }),
            h('div', null,
              h('span', { className: 'fh-brand-title' }, t('page.title')),
              h('span', { className: 'fh-brand-sub' }, t('page.tagline'))
            )
          ),
          h('nav', { className: 'fh-crumbs', 'aria-label': 'Fisharium' },
            stack.map((crumb, index) => h(React.Fragment, { key: index + ':' + crumb.name + (crumb.subId || crumb.organId || crumb.sysId || '') },
              index > 0 ? h('span', { className: 'fh-crumb-sep', 'aria-hidden': 'true' }, '/') : null,
              h('button', {
                type: 'button', className: 'fh-crumb',
                'aria-current': index === stack.length - 1 ? 'page' : undefined,
                onClick: () => jump(index),
              }, crumbLabel(crumb))
            ))
          ),
          h('div', { className: 'fh-top-meta' },
            !isRoomHome ? h('button', { type: 'button', className: 'fh-topbtn fh-call-open', onClick: openCall }, t('call.open')) : null,
            h('button', { type: 'button', className: 'fh-topbtn fh-connect-open', onClick: openConnect }, t('connect.open')),
            sampleActive ? h('button', { type: 'button', className: 'fh-topbtn fh-sample-exit', onClick: exitSample }, t('connect.sample.exitShort')) : null,
            h('button', { type: 'button', className: 'fh-topbtn fh-phone-open', onClick: openMobileAccess, title: t('action.mobileHint'), 'data-fh-phone-open': 'true' }, t('action.mobile')),
            h('button', {
              type: 'button', className: 'fh-topbtn fh-mode-btn', 'aria-pressed': defaultMode,
              title: defaultMode ? t('mode.defaultHint') : t('mode.switchHint'),
              onClick: () => setDefaultMode(v => !v),
            }, t('mode.default')),
            !defaultMode && !sampleActive && adapterList.length > 1
              ? h('select', {
                  className: 'fh-adapter-select', 'aria-label': t('adapter.choose'), value: effectiveAdapterId || '',
                  onChange: (e) => { setDefaultMode(false); setSampleActive(false); samplePrevRef.current = null; setChosenAdapterId(e.target.value) },
                }, adapterList.map(a => h('option', { key: a.id, value: a.id }, a.label)))
              : null,
            h('span', { className: 'fh-src', 'data-kind': source.kind, title: activeResult.error || source.text, role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'fh-src-dot', 'aria-hidden': 'true' }),
              source.text
            ),
            (source.kind === 'invalid' || source.kind === 'error')
              ? h('button', { type: 'button', className: 'fh-topbtn', onClick: () => setRetryNonce(n => n + 1) }, t('action.retry'))
              : null,
            !isRoomHome && !isDynamicAnatomy && !noAdapterNeutral ? h('button', { type: 'button', className: 'fh-topbtn', onClick: openOrgans }, t('action.organs')) : null,
            settings.showSupport
              ? h('button', { type: 'button', className: 'fh-topbtn', 'aria-haspopup': 'dialog', onClick: () => { setSupportOpen(v => !v); setSettingsOpen(false) } }, t('action.support'))
              : null,
            h('button', { type: 'button', className: 'fh-topbtn', 'aria-haspopup': 'dialog', onClick: () => { setSettingsOpen(v => !v); setSupportOpen(false) } }, t('action.settings'))
          )
        )

        const stateNotice = (activeResult.phase === 'invalid' || activeResult.phase === 'error')
          ? h('div', { className: 'fh-alert', role: 'alert' },
              activeResult.phase === 'invalid'
                ? t('error.adapterRejected', { detail: clipText(activeResult.error || 'invalid', 120) })
                : t('source.error') + (activeResult.error ? ' · ' + clipText(activeResult.error, 120) : '')
            )
          : null

        const supportPop = supportOpen ? h('div', { className: 'fh-pop-layer' },
          h('button', { type: 'button', className: 'fh-pop-scrim', 'aria-label': t('action.close'), tabIndex: -1, onClick: () => setSupportOpen(false) }),
          h('section', { className: 'fh-pop fh-support', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('support.title') },
            h('div', { className: 'fh-pop-head' },
              h('h2', null, t('support.title')),
              h('button', { type: 'button', className: 'fh-pop-close', onClick: () => setSupportOpen(false) }, t('support.close'))
            ),
            h('p', { className: 'fh-support-copy' }, t('support.body')),
            h('div', { className: 'fh-qr' },
              MEDIA.wechatQr
                ? h('img', { className: 'fh-qr-img', src: MEDIA.wechatQr, alt: t('support.qrTitle') })
                : h('div', { className: 'fh-qr-box', 'aria-hidden': 'true' }, h('span', null, 'QR')),
              h('div', { className: 'fh-qr-text' }, h('b', null, t('support.qrTitle')), h('p', null, t('support.qrBody')))
            ),
            h('p', { className: 'fh-pop-note' }, t('support.note'))
          )
        ) : null

        const isV02View = (route.name === 'stage' && !noAdapterNeutral) || route.name === 'system'
        const viewportContent = isV02View
          ? h('div', {
              className: 'fh-v20 v20 life' + (motionActiveNow ? ' fh-motion-on' : '') + (themeLight ? ' fh-light-bg' : ''),
              'data-bg': settings.bgMode,
              style: {
                '--fh-veil-alpha': String(Math.max(0, Math.min(80, settings.veil)) / 100),
                '--fh-bg-image': bgImage ? 'url("' + bgImage + '")' : 'none',
              },
            }, content)
          : content

        return h('div', { className: 'fh-root' + (mobileView ? ' fh-mobile' : ''), ref: fhRootRef },
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('style', { dangerouslySetInnerHTML: { __html: ORIGIN_CSS } }),
          h('input', { ref: fileInputRef, type: 'file', accept: 'image/png,image/jpeg,image/webp', style: { display: 'none' }, tabIndex: -1, 'aria-hidden': 'true', onChange: onBgFile }),
          backplaneHome ? h('header', { className: 'tw-brand' },
            h('strong', null, h(BrandMark, { size: 26 }), 'dsh-fisharium', h('small', null, 'SEVEN-BUS BACKPLANE')),
            h('span', { role: 'status', title: source.text }, source.text)) : null,
          topbar,
          phoneNotice ? h('div', { className: 'fh-phone-notice', role: 'status' },
            h('span', null, phoneNotice),
            h('button', { type: 'button', onClick: () => setPhoneNotice(''), 'aria-label': t('action.close') }, '×')
          ) : null,
          stateNotice,
          settingsPop,
          supportPop,
          h('div', { className: 'fh-sr', role: 'status', 'aria-live': 'polite' }, t('route.nowAt', { name: crumbLabel(route) })),
          h('div', { className: 'fh-viewport', ref: viewportRef }, viewportContent),
          !backplaneHome && h('div', { className: 'fh-edge-light', 'aria-hidden': 'true', ref: edgeRef })
        )
      }
    }

    function FishariumIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 18
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, opacity: props && props.active ? 1 : 0.86 },
        'aria-hidden': 'true',
      }, h(BrandMark, { className: 'fh-sidebar-mark', size }))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const tBound = ctx.locale.bind('fisharium')
        ctx.effect(() => ctx.locale.register('fisharium', DICT), 'fisharium: locale dictionaries')

        const hub = getHub()
        const api = {
          version: 1,
          contract: 'fisharium.adapter.v4',
          stateSchema: 'fisharium.state.v1.1',
          registerAdapter: (adapter) => hub.registerAdapter(adapter),
          listAdapters: () => hub.listAdapters(),
          registerCallProvider: (provider) => hub.registerCallProvider(provider),
          listCallProviders: () => hub.listCallProviders(),
          callContract: 'fisharium.call.v1',
          subscribe: (fn) => hub.subscribe(fn),
        }
        ctx.effect(() => {
          const previous = window.Fisharium
          window.Fisharium = api
          return () => { if (window.Fisharium === api) window.Fisharium = previous }
        }, 'fisharium: adapter bridge')

        const Page = makePage(ctx, tBound)
        const SafePage = (props) => h(FishariumErrorBoundary, null, h(Page, props))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'fisharium', order: 3,
          label: () => tBound('nav.label'),
        }, FishariumIcon))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'fisharium' }, SafePage))
      },
    }
  },
})
