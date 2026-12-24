# optional · 可选参考桥

这里的目录**不随主插件自动启用**，也不需要为了实现 Fisharium 的状态面板去安装它。

## fisharium-call-lanwei（作者本机参考桥）

`fisharium-call-lanwei/` 是作者自己的蓝尾通话桥，演示了 Fisharium 的外置桥接方式：真实 AstrBot 会话、Breeze Blue TTS、原生语音消息、麦克风 ASR、摄像头在场感。它**不是通用开箱 provider**，默认绑定作者本机的：

- AstrBot / 鱼屋聊天：`http://127.0.0.1:8899`
- 本机 SenseVoice：`http://127.0.0.1:8898`
- `voice_on_demand` 里的 Breeze Blue 配置（key / voice 由 Host 在运行时读取，不写进 repo）
- ffmpeg，以及带 cv2 / numpy 的 Python
- 摄像头 helper 的 YuNet 模型（本目录内，MIT，见 `fisharium-call-lanwei/tools/models/SOURCE.md`）

**别人的机器上这些服务/路径通常不存在。** 需要先按自己的环境修改 host 常量或环境变量、准备自己的 AstrBot 与 TTS/ASR 服务，再单独用 DSH 插件管理器安装 `fisharium-call-lanwei/`。不要把任何 API key、token、密码或本机凭据提交到 repo。

未安装或未配置时，主 Fisharium 仍能正常显示状态面板和「默认模式」；带语音/麦克风/摄像头的按钮应显示未接入、阻塞或失败，而不是伪造结果。

接口与接入步骤见 `fisharium-call-lanwei/README.md`；主包的 `CALL_CONTRACT.md` 也记录了 CallProvider / audioOut / pushToTalk / notice 与 `provider.camera` 的接缝。
