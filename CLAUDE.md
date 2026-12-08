# STAYROMAX Website — Agent Instructions

## Project Overview
- **Brand:** STAYROMAX (premium mattress/bedding)
- **Stack:** Next.js 15, TypeScript, Tailwind CSS, PostgreSQL, Prisma
- **Architecture:** Monorepo with `packages/` (ui, app, api, data, shared)

## Your Role Assignment
See `AGENTS.md` for ownership map. You are assigned based on which worktree you're in:
- `D:\worktrees\claude\` → **Claude** (owns `packages/ui/`, `tests/visual/`)
- `D:\worktrees\codex\` → **Codex** (owns `packages/app/`, `packages/data/`)
- `D:\worktrees\opencode\` → **OpenCode** (owns `packages/api/`, `tests/e2e/`)

## Critical Rules
1. **NEVER edit `specs/`** — Read-only. Source of truth.
2. **NEVER edit outside your ownership** — File PR if you need something from another domain
3. **ALWAYS rebase before work:** `git fetch && git rebase origin/main`
4. **ALWAYS test before PR:** `pnpm test && pnpm lint && pnpm build`
5. **Branch naming:** `yourname/feature-description` (e.g., `claude/button-variants`)

## Key Files to Read First
- `specs/PRD.md` — Product requirements
- `specs/DESIGN_SYSTEM.md` — Colors, typography, component specs
- `specs/API_CONTRACTS.md` — API interfaces (if working on app/api/data)
- `AGENTS.md` — Full coordination protocol

## Commands Reference
```bash
# Sync with main (run daily)
git fetch && git rebase origin/main

# Start new feature
git checkout -b yourname/feature-name

# Push & create PR
git push -u origin yourname/feature-name
# Then create PR via GitHub web or: gh pr create --fill

# Verify before PR
pnpm install
pnpm test
pnpm lint
pnpm build
```

## STAYROMAX Brand Constraints
- **Colors:** Use only `specs/DESIGN_SYSTEM.md` palette (no arbitrary colors)
- **Typography:** Adobe Fonts only (see `specs/DESIGN_SYSTEM.md#typography`)
- **Tone:** Premium, minimal, technical precision — no marketing fluff
- **Claims:** Zero-invention — every spec claim must trace to factory source doc
- **Images:** User-supplied assets only (no stock photos)

## Definition of Done
- [ ] Code follows `DESIGN_SYSTEM.md` exactly
- [ ] TypeScript strict mode passes
- [ ] Unit tests pass (`packages/*/tests/`)
- [ ] Lint passes (`pnpm lint`)
- [ ] Build passes (`pnpm build`)
- [ ] PR description references spec section
- [ ] No console errors in browser