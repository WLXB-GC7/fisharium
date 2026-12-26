# fisharium-call-lanwei · 蓝尾真实对话 CallProvider

这是给 Fisharium 用的**独立真实对话 provider**，不属于 `@local/fisharium` 主包。

> **这是给熟悉本机服务的人用的参考桥，不是通用开箱插件。** 它对接你自备的本地聊天服务、SenseVoice（8898）、`voice_on_demand` 的 Breeze Blue 配置、ffmpeg 和带 OpenCV 的 Python。地址/路径通过环境变量配，**不会因为装了主 Fisharium 就自动工作**。没有这些服务时，接通会明确失败、不会假拨号；没装或没配好时，主包的状态面板和「默认模式」仍然能用。不要把任何 key 写进这个目录或提 issue。

## 它做什么

- 在 `window.Fisharium.registerCallProvider({contract:'fisharium.call.v1', ...})` 上注册一个 provider：`蓝尾 · 真实对话（本机聊天 · 记录进她的会话）`。
- **`pushToTalk:true` + `audioIn:true`**：接通本身**不**请求麦克风。点右侧通话卡的 `说话` 时才 `getUserMedia({audio:true})`；第一次会要麦克风授权，授权后才 `MediaRecorder` 录，按钮变 `说完`，再点一次结束并送识别。不点、不授权、取消都只是继续文字通道，不会偷偷录。
- **连续语音（0.36，P0 半双工）**：用户主动点 `连续语音` 并批准麦克风后才持续采集（显式请求 echoCancellation / noiseSuppression / autoGainControl，核对 getSettings；不全都确认时提示戴耳机）。AudioWorklet 20ms 能量 VAD、300ms 预卷、约 720ms 静音收尾、连续发声 15s 强切；16k PCM16 WAV 复用原 `/voice-input` 和同一 `sendText`。思考/等待回复/合成/播报时闭麦；真实播放队列 ended 后自动续听。`打断` 先本地清队列/停声，再调 `interrupt()`；**播报中不自动听用户说话（不是全双工）**，打断不撤销她 AstrBot 正式记录里的文字。没有 AudioWorklet 就退回按键录音/文字；不点连续语音不会常开麦克风。
- **`audioOut:true`**：她回的文字经 Breeze Blue 变声音，`session.emit('audio', {turnId, seq, blob})` 交给 CallView 的播放队列（同回合按 seq 排序、去重，旧无序号仍按收到顺序）；右侧卡有 `静音` / `开声`。`emit('level', {rms})` 给真实输入电平，闭麦归零；`thinking` 是真实的等待状态。
- `sendText(text)` 通过 DSH 本机 Host 路由 `POST /api/fisharium-call/lanwei` → `http://127.0.0.1:8899/chat`（现有「鱼屋聊天」服务）。这条路径就是主人在 8899 聊天页发消息的路径：同一个 AstrBot 会话、同一个她、她的人格/记忆插件照常生效，**消息会写进她的正式聊天记录**。语音识别后的文字也走这同一个 `sendText`。
- 回复里的 `role:'her'` text 气泡逐条作为 Fisharium `caption`：主舞台中下方白色大字会说她的话；同时出现在 Call 字幕区。`/chat` 返回的 `me` 气泡不重复显示（Fisharium 已把用户刚发的那句放在本地字幕里）。**语音输入识别出的用户文字不挂中间字幕**，中间仍只显示她说的。
- **文字回复 → Breeze 出声**：`POST /api/fisharium-call/lanwei/tts` 用本机 `voice_on_demand/main.py` 里现有的 Breeze Blue 音色和 key 合成 MP3。Host 只在运行时读这份本机配置，不把 key 写进 client、log 或交付物；每次请求的回复文本会发给 Breeze TTS（同样文本有内存缓存，不重复合成）。
- **她主动发 voice-only Record（AstrBot 的 `reply_in_voice` / `say_voice`）**：`/chat` 返回的 `media` bubble 带着 `id`，bridge 用 `GET /api/fisharium-call/lanwei/audio?id=…` 从 8899 取原 WAV，同时 `POST /api/fisharium-call/lanwei/transcribe` 用本机 SenseVoice 转回她的原话作为 peer caption；播的是她这一轮真实的 Breeze 原声，不再只弹「暂不支持语音」。
- **麦克风 → ASR**：MediaRecorder 录 WebM/Opus，`POST /api/fisharium-call/lanwei/voice-input`（原始 `audio/*` body，≤4MB）→ Host ffmpeg 转 16k 单声道 WAV → `http://127.0.0.1:8898/asr` 的 SenseVoice → 文本交给同一个 `provider.sendText`。语音转写失败/空/超时只会发一条可读 notice 与 system caption，恢复 `connected`，文字仍可用。
- **摄像头在场感（0.26.0）**：`provider.camera` 外置 bridge，Fisharium Room 的 `ENABLE CAMERA` 调到 `GET/POST /api/fisharium-call/lanwei/camera?op=start|stop|presence|frame`。Host 按需启动本机 Python/OpenCV helper（`tools/camera_presence.py`，只绑 127.0.0.1:8896，可用 `FISHARIUM_CAMERA_PORT` 改；`FISHARIUM_PYTHON` 可改 Python），YuNet 模型 `tools/models/face_detection_yunet_2023mar.onnx` 用来判断是否有人脸、远近、是否在画面中间；光线/动作来自帧统计。模型对中文路径的 OpenCV 5 ONNX reader 不友好，所以 helper 启动时把它复制到 ASCII 临时路径。没有可用 helper 时显示 CAMERA BLOCKED，不伪造视频。
- **本机限制与隐私**：DSH 主窗口的 Electron `setPermissionRequestHandler` 只允许麦克风，直接 `getUserMedia({video})` 会 NotAllowedError；所以摄像头不经过浏览器授权，而是这条本机 helper。源码里没有上传、没有视频编码存储；`/frame` 只在 Host↔同源 client 间传当前 JPEG，`presence` 只有 JSON 布尔/枚举；不写聊天记录，也不发给 AstrBot。关闭摄像头（HUD 的 `关闭前置摄像头`）会把 helper 一起停掉；plugin unload 会 kill 子进程。
- 若她只发了图片/表情、或语音附件/转写暂时不可用，会显示一条 system 说明；不会假装有语音或文字。
- `/chat` 是同步等待回复的；provider 在声音播放期间保持 `speaking`，音频结束（或纯文字没有音频时的可读时长）回 `connected`。等待最多 190 秒。挂断/停止会 abort fetch、停 MediaRecorder 并清 stream/timer；已送达的消息仍按 8899 正常规则留在她的记录里。
- Host 路由只允许 loopback + 同源 + `X-Dsh-Fisharium-Call: lanwei-real` 头；只转本机 8899 / 8898、ffmpeg 和 Breeze Blue TTS，不写任何自己的“记忆”，不保存 API key 到文件。
- 依赖：你自己的本地聊天服务在 8899、AstrBot 在 6185、SenseVoice 在 8898、PATH 上有 ffmpeg（或设 `FISHARIUM_FFMPEG`）、带 cv2/numpy 的 Python（PATH 上有 `python` 或设 `FISHARIUM_PYTHON`）；Breeze TTS 配置从你自己的 `voice_on_demand/main.py` 读取，必须设 `FISHARIUM_BREEZE_PLUGIN`。地址见 `.env.example`。模型来自 OpenCV Zoo 的 YuNet（MIT，见 `tools/models/SOURCE.md`）。本 provider 不启动/不修改 8899/AstrBot/SenseVoice 服务。

## 安装与使用

- 工作副本：本目录；用 DSH plugin manager 安装并启用这个本地 bundle 后打开「鱼境」。
- 打开 **通话**（或在主舞台右下内嵌通话条），选择 `蓝尾 · 真实对话（本机聊天 · 记录进她的会话）`，点 **接通**。
- 打字：展开 **文字输入** 发送；她的文字回复会直接出声。
- 用嘴说：点 `说话` → 第一次允许麦克风 → 说 → 点 `说完`。识别完成后她会照常回复/出声。不点 `说话` 就不请求麦克风；`说完` 才结束录音并上传；挂断会立刻停止录音与麦克风轨道。
- 连续语音：先点 **接通** → 看聊天记录提醒并确认 → 点 **连续语音** → 首次批准麦克风 → 说完自然停顿即可（约 0.7 秒静音收尾，15 秒最多一段）。等整段回复播完会自动再听；播报时点 **打断** 只停本地声音/清队列。再点“关闭连续”或挂断、切走、隐藏页面会停止采集。当前是**连续半双工**，不是实时全双工；未实测真麦、扬声器、AEC 或端到端时延；连续语音的文字仍会写进她的正式会话。
- 在场感：点右上 `ENABLE CAMERA`。预览右下会显示 `NEAR/MID/FAR` 或 `AWAY`（`DARK/DIM` 表示太暗），看到你时 Room 会靠近并留在 bust；关闭摄像头 / 人离开后她收回全身（通话仍连着就继续 near）。
- 她的正式聊天记录仍在 `http://127.0.0.1:8899/`。如果 8899 没开、AstrBot 没登录或未启动，接通时会显示可读的错误，不会假装接通。

## 测试

- `node tools/test-voice-input.mjs`：在 Node 里用隔离假 MediaRecorder/fetch 回归旧按键说话/语音输入/ASR 静音/camera 等流程。新的 P0 的 VAD/预卷/静音/续听/打断/队列/隐藏清理由合成 PCM (`call-pcm.mjs`)、Chromium 真实 AudioWorklet (`call-worklet.py`) 和 mock provider 浏览器测试验过；**没有真实麦克风、扬声器、AEC 或延迟测量**。阈值只挡无语音，真实房间环境声仍可能被识别。
- Host `/voice-input` 路由另用真实 WebM/Opus 合成样本验证过（1.98s → ffmpeg → 本机 SenseVoice → 正确文本）。
