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

- `state`：`{ state: 'connecting'|'connected'|'speaking'|'listening'|'ended'|'error', detail? }`
- `caption`：`{ role: 'user'|'peer'|'system', text, final, ts }` — 只进 Fisharium 内存；挂断/切换/失焦/卸载时清空；Fisharium 自己不写 localStorage/日志/记忆。真实 provider 可能把 sendText 的文字存进它自己的记录。
- `audio`：`{ stream?: MediaStream, blob?: Blob, mimeType? }` — Fisharium 用 `<audio>` 播放；输出静音只改 `audio.muted`。
- `video`：`{ stream: MediaStream }` — **P0 不渲染**，留给 P1。
- `error`：`{ code, message }`

## 权限、静音、清理

- 没有声明 `pushToTalk` 时，麦克风才在「接通」点击回调里请求：`navigator.mediaDevices.getUserMedia({ audio: true })`，不会加载即问。声明 `pushToTalk:true` 的 provider 改在用户点「说话」时由 provider 自己请求，见下面 pushToTalk 节。
- 错误分类：`permission_denied` / `no_device` / `unreadable` / `unsupported`；权限拒绝且 provider 支持 text 时继续文字通道（保持内存字幕）。
- `静音` 真正设置本地 `MediaStreamTrack.enabled`；`输出静音` 改远端 `<audio>.muted`。provider 可另接 `setMuted`。
- `visibilitychange → hidden`、窗口 `blur`、组件卸载、切换 provider、挂断 都会调用 `stop(reason)`、停止本地轨道、关闭 AudioContext、清掉远端 audio/对象 URL 与所有定时器。
- 文字输入 `sendText(text)`：自己的 typed 文字即时加入 user 字幕；provider 可 emit peer/system captions。
- Fisharium 前端无音频保存、无 MediaRecorder、无自动录音、无自动写鱼记忆/提示词/配置、无 API key。`sendText` 的文字由 provider 处理，provider 可能保存（例如本机蓝尾真实 provider 写进 AstrBot 聊天记录）；使用时 UI 会说明。
- `audioIn:true` 时通常要能处理 `session.localAudioStream`（provider 自己接 stream 或实现 `sendAudioChunk` 均可用）；`audioOut:true` 时通过 `audio` 事件返回语音。声明 `pushToTalk:true` 的 provider 例外：由它自己的 `beginTalk()` 按需申请麦克风并使用，详见下节。

## UI（0.13.0）

- 顶栏 `通话` → 独立 Call 视图（`/call` 路由，`fisharium.call.v1`）。
- **主舞台也内嵌了同一个通话条**（右下角）：无需离开主页即可接通、静音、看字幕、展开文字输入；主舞台显示角色 HD 动作，仅 `speaking` 时换已有 `wave` 动作，不宣称真视频/口型同步。
- 无 provider 时主舞台通话条显示禁用说明与「接入你的鱼」入口；完整 Call 视图给出 `registerCallProvider` 示例说明。
- P0 未实现：远端 video MediaStream、本机摄像头 PiP、真实音量电平、断线重连/超时保护。`videoIn/videoOut` 字段保留给 P1。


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
- Room 的可选“在场感”：ready 且 presence.visible 时 `roomKeepNear` 与通话 connected 等价地保持镜头靠近；人离开且没通话时走 withdraw；通话 connected 时仍保持 near。没有 camera bridge 的 provider 不会显示假画面。
