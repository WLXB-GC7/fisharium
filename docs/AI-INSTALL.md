# Install Fisharium with your DSH / AI

Copy the prompt below to your DeepSeek Harness assistant (or any coding agent with access to this DSH install). It asks the agent to use DSH's normal plugin manager and then check the result — no scripts, tokens or command-line shortcuts are assumed.

```text
Please install the Fisharium plugin for DeepSeek Harness.
Source: https://github.com/WLXB-GC7/fisharium
Plugin package: dsh-fisharium (DSH 0.3.0-rc.4 or newer)
Use DSH's own plugin manager/bundle install for this local directory or GitHub source — don't paste shell commands from random sites and don't modify global security settings.

After installation:
1. Enable dsh-fisharium and confirm the sidebar entry "鱼境" exists.
2. Open it and tell me whether the Room / backdrop page loads without console errors.
3. Confirm the latest version you see against the repository's release page (do not hard-code a version) and whether "接入你的鱼" and "设置" work.
4. Do not enter or save any API key for me. If I want the experimental real-kernel whiteboard fish, tell me it additionally needs a local fish_runtime/kernel (FISHARIUM_ROOT + FISHARIUM_PYTHON) which is not in the public repository, and let me decide whether to provide it. The ordinary Room, backdrops, Brain/body atlas, external JSON snapshot and legacy fish work without it.
5. If the plugin market listing is old: the market is a third-party daily catalog (awesome-dsh-plugin.com); installing from this GitHub URL is still the current release. Do not edit the market's files.

You may read README.md and docs/DETAIL.md first. If a plugin-manager step needs my approval or asks for an update, ask me before approving it; report what you actually verified.
```

## Short version (English)

> Install `dsh-fisharium` from https://github.com/WLXB-GC7/fisharium using DSH's plugin manager, enable it, confirm the **鱼境** sidebar entry opens, and report the version and any error. Do not enter API keys for me; the experimental whiteboard fish needs a separate local runtime that is not in the public repo. Do not change unrelated settings or approve plugin updates without asking.

## 中文版（可直接粘贴给 DSH）

```text
请帮我给这台 DeepSeek Harness 安装 Fisharium 插件（dsh-fisharium）。
来源：https://github.com/WLXB-GC7/fisharium
要求 DSH 0.3.0-rc.4 或更新。请用 DSH 自己的插件管理器/本地 bundle 安装，不要执行网上的随便脚本，也不要动无关的系统设置。

装好后请：
1. 启用 dsh-fisharium，确认侧栏出现「鱼境」；
2. 打开鱼境，看 Room/背景能否正常加载，收集控制台错误（如果有）；
3. 告诉我看到的版本号（以仓库当前 release 为准，不要写死旧版本号），并确认「接入你的鱼」「设置」可用；
4. 不要替我填任何 API Key。如果要试真内核的白板鱼，那是开发预览，还要本地私有 fish_runtime/kernel（FISHARIUM_ROOT + FISHARIUM_PYTHON），公开仓库里不带；先告诉我这一限制，由我决定是否提供。普通 Room、背景、脑镜/全身图、外部 JSON 快照、旧版规则鱼不需要它；
5. 插件市场的条目可能是旧缓存（它读的是第三方 awesome-dsh-plugin.com 每日目录），从上面的 GitHub 地址安装到的就是当前版本；不要改市场文件。

需要你批准插件管理器操作/更新时请先问我；最后只报告你实际验证过的结果。
```

> Note: the real-kernel whiteboard fish is a developer preview and needs a local runtime; no prompt can make a missing runtime work. The ordinary plugin is MIT, local-first, and has no external network in its Room/ABYSS/atlas/external-JSON paths.
