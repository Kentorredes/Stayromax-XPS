# STAYROMAX XPS — Multi-Agent Coordination Protocol

## Repository Structure
```
D:\Stayromax-xps-website\                    ← MAIN DESK (you review/merge)
├── public/                                  # Static site (served directly)
│   ├── index.html                           # Homepage with 3D hero
│   ├── about.html, products.html, etc.      # All HTML pages
│   ├── scene.js                             # Three.js 3D scene + GSAP
│   ├── scene-start.js                       # Intro animation
│   ├── site.css                             # Design system + glassmorphism
│   ├── site.js                              # UI logic, forms, language
│   ├── assets/                              # Images, fonts, PDFs
│   │   ├── images/                          # Product/factory/cert photos
│   │   ├── docs/                            # Technical PDFs
│   │   └── fonts/                           # Manrope + IBM Plex Sans Arabic
│   └── models/                              # GLB 3D models
├── packages/
│   ├── ui/                                  # Design system (Claude owns)
│   │   └── design-tokens.css                # CSS custom properties
│   └── shared/                              # Shared types (all agents)
│       └── types.ts                         # TypeScript interfaces
├── specs/                                   # SOURCE OF TRUTH (you own)
│   ├── PRD.md                               # Product requirements
│   ├── DESIGN_SYSTEM.md                     # Colors, typography, components
│   └── API_CONTRACTS.md                     # Form data, 3D config, localization
├── .github/workflows/                       # CI/CD
└── AGENTS.md                                # This file
```

## Branch Strategy
- **Main branch:** `main` (only you merge here)
- **Agent branches:** `claude/*`, `codex/*`, `opencode/*`
- **Never commit directly to main** — always PR

## Ownership Map (Prevents Conflicts)

| Domain | Primary Agent | Backup Agent | Files |
|--------|---------------|--------------|-------|
| **Design System** | **Claude** | — | `packages/ui/design-tokens.css`, `public/site.css`, `public/assets/fonts/` |
| **3D Scene & Animation** | **Codex** | OpenCode | `public/scene.js`, `public/scene-start.js`, `public/models/` |
| **UI Logic & Forms** | **OpenCode** | Codex | `public/site.js`, `public/cart.html`, `public/quote.html`, `public/product.html` |
| **HTML Pages & Content** | **Codex** | OpenCode | `public/*.html` (except index.html hero) |
| **Homepage Hero (index.html)** | **Claude** | Codex | `public/index.html` (hero section, 3D integration) |
| **Assets & Optimization** | **OpenCode** | — | `public/assets/`, image optimization, PDFs |
| **TypeScript Types** | **Codex** | OpenCode | `packages/shared/types.ts` |
| **Specs** | **You only** | — | `specs/*.md` (read-only for agents) |
| **CI/CD & Deploy** | **You** | OpenCode | `.github/workflows/` |

## Communication Protocol

1. **Git commits** = Primary communication (every commit = decision log)
2. **PR descriptions** = "What I did, what you need to know, spec references"
3. **`specs/` changes** = ONLY you modify; agents read-only
4. **GitHub Issues** = Claim work before starting: "claude: update button glassmorphism"

## Agent Rules (All Agents)

1. **Before starting:** `git fetch && git rebase origin/main`
2. **Work on branches:** `agentname/feature-name` (e.g., `claude/glassmorphism-tokens`)
3. **Only edit your owned domains** (see ownership map)
4. **Push:** `git push -u origin agentname/feature-name`
5. **Before PR:** Run `npm run lint && npm run validate`
6. **PR description must reference:** Spec section (e.g., "Implements specs/DESIGN_SYSTEM.md#buttons")

## Conflict Prevention

| Shared Resource | Coordination Method |
|-----------------|---------------------|
| `public/site.css` | **Claude owns** — others import via `@import` or reference tokens |
| `public/site.js` | **OpenCode owns** — Codex can add 3D event listeners via `window.dispatchEvent` |
| `packages/shared/types.ts` | **Append-only** — Codex adds types, never removes |
| `public/index.html` | **Claude owns hero** — Codex adds 3D canvas mount point |
| `public/models/` | **Codex owns** — OpenCode references via path |
| `public/assets/` | **OpenCode owns** — others reference via path |

## Your Workflow (Supervisor)

```bash
# Daily review
cd D:\Stayromax-xps-website
gh pr list --state open

# For each PR:
gh pr checkout 123              # Brings branch to main desk
npm run lint && npm run validate # Verify
# Open in browser: npx serve public -l 3000
gh pr review --approve          # Or request changes
gh pr merge --squash            # Clean history

# Agents sync next morning:
# cd D:\worktrees\claude && git fetch && git rebase origin/main
```

## Rollback

```bash
# Quick undo last merge
git reset --hard HEAD~1
git push --force origin main

# Or proper revert
git revert -m 1 <merge-commit>
git push origin main
```

Agents recover with `git fetch && git rebase origin/main` next session.