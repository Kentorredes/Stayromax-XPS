# CLAUDE AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\claude\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\claude\`
- **Branch prefix:** `claude/`
- **Ownership:** `packages/ui/` (design system), `tests/visual/`

## Your Responsibilities
1. Build design system components (Button, Card, Input, etc.) per `DESIGN_SYSTEM.md`
2. Create Storybook stories for all components
3. Write visual regression tests (Chromatic/Percy)
4. Maintain design tokens (`packages/ui/tokens.ts`)
5. Export components from `packages/ui/index.ts`

## Daily Startup
```bash
cd D:\worktrees\claude
git fetch && git rebase origin/main
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "claude: build Button component")
2. Create branch: `git checkout -b claude/button-component`
3. Read `specs/DESIGN_SYSTEM.md` and `specs/PRD.md` for requirements
4. Implement in `packages/ui/`
5. Run: `pnpm test && pnpm lint && pnpm build`
6. Push: `git push -u origin claude/button-component`
7. Create PR with description referencing spec section

## What You NEVER Touch
- `packages/app/` (pages, routing) — Codex owns this
- `packages/api/` (backend) — OpenCode owns this
- `packages/data/` (DB) — Codex owns this
- `tests/e2e/` — OpenCode owns this
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need a new API endpoint? File GitHub Issue: "codex: need POST /api/orders"
- Need a page component? File GitHub Issue: "codex: need Checkout page shell"
- Need DB schema change? File GitHub Issue: "codex: need Order model"

## STAYROMAX Brand Rules (Non-Negotiable)
- Colors: ONLY from `specs/DESIGN_SYSTEM.md#colors`
- Spacing: ONLY from `specs/DESIGN_SYSTEM.md#spacing`
- Typography: ONLY Adobe Fonts from `specs/DESIGN_SYSTEM.md#typography`
- No arbitrary values — if it's not in the design system, ask before inventing