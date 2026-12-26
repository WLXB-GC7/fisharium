# Security & privacy

Fisharium's ordinary Room, ABYSS, Brain lens, whole-body atlas and external-JSON paths are client-side and read-only. Real state, calls, voice, microphone, camera and local helper services belong to separately installed adapters/providers/bridges.

## Whiteboard fish (0.33, development preview)

- **Outbound model request.** The optional whiteboard fish asks for your own OpenAI-compatible HTTPS provider (Base URL, model, key). Only after you configure it, Fisharium sends your message and a small public state summary to that provider. Never send a key, private memory, raw snapshot or local path to a model.
- **Where the key lives.** The key is submitted once to Fisharium's loopback/same-origin host route, held only in the host process's memory for that session, and discarded on disconnect, session end, timeout or host unload. It is not written to browser storage, responses, logs or the Python process. The password field is cleared after submission. Clearing a key cannot undo a request that was already sent or billed.
- **Host boundary.** The newborn route accepts POST JSON with the `x-fisharium: 1` header, a session token after create, and either a normal loopback HTTP same-origin request or the DSH Desktop bridge shape (Host `127.0.0.1:52011` with omitted Origin from `dsh-app://app`). Forwarded headers, forged remote Hosts, cross-origin/null origins and non-loopback callers are rejected. Missing Origin cannot prove the caller is DSH; treat this as a trusted single-user desktop feature, not a multi-user service.
- **Runtime config.** `FISHARIUM_ROOT` and `FISHARIUM_PYTHON` (environment, or the per-user `~/.dsh/fisharium-runtime.json` fallback) are paths, not credentials. Only point them at your own trusted kernel and interpreter. The runtime is not vendored here and is not yet a public one-click package.
- **Session scope.** One non-persistent whiteboard session per host; state dies with it. The Python child is spawned with fixed module/arguments, shell off, minimal environment, a timeout and shutdown cleanup. `stderr` diagnostics are category + byte count only.

## Other boundaries

- **External fish snapshots.** Selecting a local JSON is local-only: no URL import, directory scanning, write-back, model call or kernel start. The preview filters likely credential/token/session/address branches before they enter the scene, but automatic detection can miss or over-block. Review the preview and hide branches you do not want to show.
- **Never put API keys, tokens, passwords, cookies or private keys** in issues, discussions, pull requests, screenshots, prompts, logs or this repository. Use placeholders and redact local paths.
- The optional reference bridge `optional/fisharium-call-lanwei/` reads its Breeze key at runtime from your local `voice_on_demand` configuration (`FISHARIUM_BREEZE_PLUGIN`); no real key is stored here. Its author-specific default machine paths were removed. It remains a local example, not a universal package.
- The QR image at `assets/media/wechat-qr.png` is a voluntary WeChat payment code supplied by the maintainer, not a credential. It is excluded from the static demo.
- Public git history contains an old author email. Future commits should use the GitHub noreply identity. Removing that email from history would rewrite commit SHAs and has not been done.
- If you find a security or privacy problem, please use GitHub's private **Security → Report a vulnerability** flow rather than opening a public issue with details or credentials.

This is not a third-party security certification. The in-repo checks are scenario tests plus a manual scan; no guarantee is made that arbitrary data, images, metadata or every package dependency has been audited.
