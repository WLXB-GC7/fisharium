# Fisharium CallProvider 契约 · fisharium.call.v1（P0）

Fisharium 只做 UI、麦克风采集/静音、远端音频播放、字幕渲染和清理；ASR / LLM / TTS / 网络传输全部由外部 `CallProvider` 负责。没有 provider 时禁用并显示说明，不假拨号、不请求麦克风。

## 注册

```js
const unregister = window.Fisharium.registerCallProvider({
  id: 'my-fish-call',                 // 1–64 字符，唯一
  label: '我的鱼 · 本地语音通话',      // 顶部来源标签
  contract: 'fisharium.call.v1',
  capabilities: { audioIn: true, audioOut: true, videoIn: false, videoOut: false, text: true, captions: true },
  start(session) {},                  // 可 async
  stop(reason) {},                    // 'hangup' | 'blur' | 'unmount' | 'switch' | 'error'
  sendText(text) {},                  // 可 async
  sendAudioChunk(chunk) {},           // 可选
  setMuted(muted) {},                 // 可选
})
```

- `registerCallProvider` 返回 `unregister()`。外部插件在 `ctx.effect` cleanup 里调用它。
- 多个 provider 只切换不合并；切换会先 `stop('switch')`，并清理上一路的本地媒体/字幕。
- `window.Fisharium.listCallProviders()` / `getCallProvider(id)` 可用于发现；Fisharium 不读任何外部鱼数据。
- Mock 是本插件内置 `fisharium.call.mock`，**默认关**，只在用户手动勾选后进入；固定标 `LOCAL MOCK · 非真实通话/未接大模型`，不走 LLM、不发送语音。

## session（Fisharium → provider）

`start(session)` 收到的对象：

```js
{
  callId: 'fhc-...',
  signal,                 // AbortSignal（若环境有 AbortController）
  localAudioStream,       // 用户点「接通」且允许麦克风后才存在；可能是 undefined
  emit(type, payload)     // provider 调它把状态/字幕/音频送回 Fisharium
}
```

`session.emit` 允许的事件：

- `state`：`{ state: 'connecting'|'connected'|'speaking'|'listening'|'thinking'|'ended'|'error', detail? }`
- `caption`：`{ id?, role: 'user'|'peer'|'system', text, final, ts }` — 只进 Fisharium 内存；挂断/切换/失焦/卸载时清空；Fisharium 自己不写 localStorage/日志/记忆。真实 provider 可能把 sendText 的文字存进它自己的记录。
- `action`（可选）可用 `session.emit('action', { id: 'wave' })` 提示本轮的主动作。只接受 `wave`、`happy`、`eat`、`sleep`、`uneasy`、`explore`、`seek`、`teary`，不接受素材路径。动作是表演意图，不代表真实情绪，不改变 state 或 caption。
- `audio`：`{ turnId?, seq?, stream?: MediaStream, blob?: Blob, mimeType? }` — Fisharium 用 `<audio>` 播放；输出静音只改 `audio.muted`。
- `video`：`{ stream: MediaStream }` — **P0 不渲染**，留给 P1。
- `error`：`{ code, message }`

## 句间动作（可选）

每轮回复请在用户输入和思考阶段之后、音频自然结束之前发送一次动作提示，推荐随本轮对方字幕发送。首个有效提示优先。没有有效提示时，导演仅从短且含义明确的对方定稿字幕中选取一个动作。仅文字、静音结束、播放失败、打断、正在聆听或减弱动态时跳过动作。新语音可随时打断动作，冷却期错过的提示不补播。

P0 以本地音频队列自然播空为句间边界。请给同轮音频使用相同的 `turnId`，按序连续发包。跨队列的迟到包、并发交错的回复和没有结束事件的长连接不保证动作时机。此功能不提供真流式编排或口型同步。

## 权限、静音、清理

- 没有声明 `pushToTalk` 时，麦克风才在「接通」点击回调里请求：`navigator.mediaDevices.getUserMedia({ audio: {echoCancellation:true, noiseSuppression:true, autoGainControl:true} })`，不会加载即问。声明 `pushToTalk:true` 的 provider 改在用户点「说话」时由 provider 自己请求，见下面 pushToTalk 节。
- 错误分类：`permission_denied` / `no_device` / `unreadable` / `unsupported`；权限拒绝且 provider 支持 text 时继续文字通道（保持内存字幕）。
- `静音` 真正设置本地 `MediaStreamTrack.enabled`；`输出静音` 改远端 `<audio>.muted`。provider 可另接 `setMuted`。
- `visibilitychange → hidden`、窗口 `blur`、组件卸载、切换 provider、挂断 都会调用 `stop(reason)`、停止本地轨道、关闭 AudioContext、清掉远端 audio/对象 URL 与所有定时器。
- 文字输入 `sendText(text)`：自己的 typed 文字即时加入 user 字幕；provider 可 emit peer/system captions。
- Fisharium 前端无音频保存、无 MediaRecorder、无自动录音、无自动写鱼记忆/提示词/配置、无 API key。`sendText` 的文字由 provider 处理，provider 可能保存（例如本机蓝尾真实 provider 写进 AstrBot 聊天记录）；使用时 UI 会说明。
- `audioIn:true` 时通常要能处理 `session.localAudioStream`（provider 自己接 stream 或实现 `sendAudioChunk` 均可用）；`audioOut:true` 时通过 `audio` 事件返回语音。声明 `pushToTalk:true` 的 provider 例外：由它自己的 `beginTalk()` 按需申请麦克风并使用，详见下节。

## Room 通话条

顶栏「通话」与手机入口打开同一个 Room 的底部通话条。收起不挂断。全屏使用浏览器的全屏 API。半身说话动作依赖实际播放且未静音。右上角显示手动开启的本机镜像单帧。远端 video、口型同步和自动重连未提供。

## 连续语音与播放回执（可选）

- 在 pushToTalk 上增加 `handsFree:true` 和 `setHandsFree(on)`。用户点连续语音才申请权限。用 `emit('handsFree',{on})` 同步开关，权限失败也要回报关闭。用 `emit('level',{rms})` 提供输入电平，闭麦时归零。蓝尾按 20ms 处理，300ms 预卷，720ms 静音收尾，连续发声 15s 切段。整段识别和等待回复期间为 `thinking`。
- 每次回复使用独立的 `turnId`，句序 `seq` 从 0 递增。发送方按序发送。接收方按序排列待播片段，去重同一回合的同一序号。若首包序号大于 0，等待 60ms 收集乱序片段。已播放的片段不会回退。省略标识时按收到顺序播放，无法过滤打断后的无标识迟到包。
- 可选 `onPlayback(event)` 收到 started（队列开始，保持闭麦）、playing（媒体实际播放）、ended（队列耗尽，包括播放失败）。打断先在本地清空队列，再调用 `interrupt()`，未实现时通知 interrupted。只有播完、停播或失败才恢复连续听。旧客户端缺少回执，请与桥一起更新。停播不撤销聊天记录。
- 字幕相同 role 和 id 的 `final:false` 更新同一条内容，定稿后忽略迟到更新。无 id 的字幕逐条追加。中央只显示最近的对方字幕。

## pushToTalk（0.25.0 可选扩展）

- provider 可声明 `pushToTalk: true`（同时 `capabilities.audioIn: true`）并实现 `async beginTalk()` / `endTalk()`。
- 声明 pushToTalk 时，CallView 点「接通」**不**调用 getUserMedia，也不创建本地 stream；provider 只在用户点「说话」触发的 `beginTalk()` 里自己申请麦克风与录音。`session.localAudioStream` 此时可缺省。不声明时，旧的「接通时采集 + localAudioStream」行为照旧。
- CallView 显示 `说话` / `说完` 按钮，`aria-pressed` 表示正在录；连接中/等待她说话时禁用；挂断/失焦/卸载/切换会调用 `provider.stop()`，provider 必须停 recorder、tracks、timers。
- 语音识别完成，provider 仍用同一 `sendText()` 写进正式会话；鱼境不会把识别出的用户文字当中央字幕显示。
- 可选 `session.emit('notice', { message })`：非终止、可由 CallView 用小警报展示的提示（麦克风未授权/没听清/ASR 失败）。它不会结束通话。


## provider.camera（0.26.0 可选）

- 外部 provider 可在注册对象上附带 `camera` bridge：`subscribe(fn)`（立即回调一次 snapshot，返回取消订阅）、`snapshot()`、`start()`、`stop()`。Fisharium 本体仍无 fetch/网络：真正的本机请求和轮询由 provider 的 client 负责。
- snapshot：`{state: idle|requesting|ready|blocked|unavailable, issue, presence: {visible, nearness: near|mid|far|'', light: dark|dim|bright|'', motion:boolean, centered:boolean, mode: face|local|none}, frameUrl}`。`frameUrl` 由 provider 创建/回收；Room 只在 ready 时显示。
- `start()` 回到 requesting→ready/blocked；`stop()` 回到 idle 并停止 source。provider 卸载时必须释放摄像头、object URL 和 timers。当前 Lanwei provider 用本机 Python/OpenCV helper 实现这条 seam（只在本机，不传给 AstrBot）。
- Room 的可选“在场感”：仅当 ready 且 presence.visible（摄像头确实看到人）时 `roomSeen` 才让桌面镜头靠近并保持 near；人离开后走 withdraw。**0.38.1 起桌面 CALL 的 connected 不再触发 near 镜头**；**0.38.3 起桌面从本机拨号开始以全身宽景为优先：接通时用全身素材 CSS 前移放大（1.65s、0.96→1.1328），停在全身前景；收起、展开、重连、刷新不重播；不播 withdraw 也不切 bust。** 听说反馈与动作导演使用全身素材；摄像头 roomSeen 单独近距离、手机竖屏近景仍保留。没有 camera bridge 的 provider 不会显示假画面。
