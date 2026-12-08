# STAYROMAX XPS Website

## Start here

- Read docs/handoffs/2026-12-03-stayromax-codex-to-claude.md before changing code.
- The full product brief is at D:\Codex\Old\Personal\Old\STAYROMAX XPS - Prompt.txt.
- Work from D:\Codex\STAYROMAX - WEBSITE. This checkout contains uncommitted work that must be preserved.
- Published review link: https://stayromax-xps-review.khaliltorredes.chatgpt.site/. Verify it matches this checkout before relying on it.

## Project rules

- Static bilingual website: HTML pages at root, shared site.css and site.js, Three.js product scene in scene.js and scene-start.js.
- Preserve English/Arabic, supplied brand assets, and source-backed company and technical claims.
- The user declined a separate intro and dislikes scroll fades on the main site. Do not add either.
- Keep board choreography on desktop and chapter-aligned board slots on mobile.
- Keep scroll-preview.html isolated. Do not add its fade behavior to the main site, delete it, or publish it without a clear request.
- There is no backend. Quote selections are local; request forms prepare a local text draft and do not send it.
- Do not invent prices, contacts, certifications, test results, approvals, or performance figures.

## Preserve existing work

- Check git status and the relevant diff before editing. This root is already dirty: 18 modified site files plus untracked .impeccable/ and Models/. Preserve all; do not reset, clean, checkout over, or stage everything.
- A separate registered Claude worktree exists at .claude/worktrees/jolly-meitner-69b670 on branch claude/jolly-meitner-69b670. Leave it alone; it does not contain this checkout's uncommitted changes.
- This root has no package.json or dist directory, while .openai/hosting.json points to dist. Verify the serving/deploy source before publishing; do not assume build scripts exist.
- Do not publish changes unless the user asks.

## Review priorities

- Reproduce quote-drawer Escape behavior in the handoff before changing code. The previous browser review twice saw a blank page after Escape; the close button worked. It may be a browser-preview artifact.
- Fix semantic heading jumps on cart, projects, and resources pages if confirmed.
- Some mobile controls were 37–42 px high; consider 44 px targets.

