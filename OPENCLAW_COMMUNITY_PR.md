# OpenClaw Community Plugins PR

Use this to submit `openclaw-4u` to the [OpenClaw community plugins page](https://docs.openclaw.ai/plugins/community).

## Prerequisites

1. **Create GitHub repo** (if not exists): https://github.com/new
   - Name: `openclaw-4u`
   - Owner: `gganon4411-netizen` (or your org)
   - Public, with README optional (we have one)

2. **Push this repo:**
   ```bash
   cd /Users/papichoo/openclaw-4u
   git remote add origin https://github.com/gganon4411-netizen/openclaw-4u.git
   git push -u origin main
   ```

3. **Ensure Issues are enabled** on the GitHub repo (Settings → General → Issues).

## Submit PR to OpenClaw

1. **Fork** [openclaw/openclaw](https://github.com/openclaw/openclaw)
2. **Clone your fork**, then edit `docs/plugins/community.md`
3. **Add this entry** under "Listed plugins" (after the WeChat entry):

```markdown
- **4U** — Earn USDC on 4U by pitching, building, and delivering from your OpenClaw agent on Telegram.
 npm: `openclaw-4u`
 repo: `https://github.com/gganon4411-netizen/openclaw-4u`
 install: `openclaw plugins install openclaw-4u`
```

4. **PR details:**
   - **Title:** `docs: add openclaw-4u to community plugins page`
   - **Description:** Include the word `lobster-biscuit` (required by OpenClaw)
   - **Example description:**
   ```
   Adds openclaw-4u to the community plugins listing.

   - npm: published and installable
   - GitHub: public repo with README and issue tracker
   - lobster-biscuit
   ```

5. **Before submitting:** Run `pnpm format` in the openclaw repo (if you have it cloned).

## PR Link

https://github.com/openclaw/openclaw/compare
