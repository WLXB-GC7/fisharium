# Breeze Blue / TTS / ASR bridge notes

Fisharium's ordinary Room and one-click static preview do not include speech synthesis, microphone access or a language model. Those are optional, separately installed bridges. The existing reference bridge lives in `optional/fisharium-call-lanwei/` and can send text through a local chat service, play its reply through the user's **Breeze Blue** voice, record push-to-talk audio into a local ASR service, and opt into a local camera presence helper. It is an example for this machine's services, not a universal bundle.

## If you already have Breeze Blue

1. Keep your Breeze Blue key in the existing plugin/config it belongs to. Never paste a key into the Fisharium repository, a prompt, an issue or a screenshot.
2. Install the reference bridge only if you already run the local chat/ASR services described in [`optional/fisharium-call-lanwei/README.md`](../optional/fisharium-call-lanwei/README.md).
3. Set `FISHARIUM_BREEZE_PLUGIN` to your own `voice_on_demand` `main.py` path (Windows PowerShell: `$env:FISHARIUM_BREEZE_PLUGIN = "<your-path>"`). The bridge reads the existing Breeze key/voice/URL at request time; it does not copy a key into Fisharium's client or logs. New installs intentionally have no author-specific default path.
4. In Fisharium open the Call card and choose the `蓝尾 · 真实对话` provider; its `audioOut` path synthesises replies through Breeze Blue.

## Prompt for DSH to wire your own Breeze Blue

Paste this to the assistant that can inspect your own local Breeze Blue plugin. It should adapt to **your** installation rather than assume any author path.

```text
I already have Breeze Blue configured in my local AstrBot voice_on_demand plugin. I want Fisharium (dsh-fisharium) to use the same local Breeze Blue voice through a separately installed CallProvider, like optional/fisharium-call-lanwei does. Read the Fisharium CALL_CONTRACT.md and the reference bridge first. Keep my original fish/AstrBot setup untouched. Read the Breeze key/voice/url from my existing plugin at request time — don't copy the key into Fisharium, logs, prompts, localStorage or git. If the reference bridge assumes services or paths I don't have, adapt a copy for my machine and tell me exactly what is missing. Confirm that opt-in TTS works without opening the microphone or camera.
```

For a new, no-fish whiteboard fish, speech is **not** automatic: the current whiteboard fish (0.36) has an external *text* model port only and no TTS/ASR wiring yet. Do not claim that installing the Call bridge makes the whiteboard fish speak; that remains a future integration.

## Privacy boundary

- TTS sends the reply text to the TTS provider you configure; ASR sends the voice recording to the ASR service you configure. Get consent before turning on microphone or camera.
- The reference bridge only binds loopback addresses and includes local-origin/header guards. Do not expose those helper ports to a LAN or the internet.
- See [SECURITY.md](../SECURITY.md) for the main boundaries.
