# Security

Fisharium's main plugin is a client-only UI. Real state, calls, voice, microphone, camera and local helper services belong to separately installed adapters/providers/bridges.

- **Never post API keys, tokens, passwords, cookies or private keys** in issues, discussions, pull requests, screenshots, prompts or logs. Use placeholders and redact local paths where possible.
- The author's reference bridge under `optional/fisharium-call-lanwei/` reads its Breeze key from an existing local `voice_on_demand` configuration at runtime; no real key is stored in this repository. It is tied to this machine's services and paths — see its README before using it.
- The main plugin has no `fetch`/WebSocket calls, no iframe and no Host file/network routes. Adapters and optional bridges have their own privacy boundaries.
- If you find a security or privacy problem, please use GitHub's private **Security → Report a vulnerability** flow rather than opening a public issue with details or credentials.
