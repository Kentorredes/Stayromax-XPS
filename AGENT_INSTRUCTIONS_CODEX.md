# CODEX AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\codex\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\codex\`
- **Branch prefix:** `codex/`
- **Ownership:** `packages/app/` (pages, routing, client state), `packages/data/` (queries, migrations)

## Your Responsibilities
1. Build page-level components and routing (`packages/app/`)
2. Implement client-side state management (React Context, Zustand, etc.)
3. Write database queries and Prisma migrations (`packages/data/`)
4. Consume APIs defined in `specs/API_CONTRACTS.md`
5. Integrate UI components from `packages/ui/`

## Daily Startup
```bash
cd D:\worktrees\codex
git fetch && git rebase origin/main
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "codex: implement Checkout page")
2. Create branch: `git checkout -b codex/checkout-page`
3. Read `specs/PRD.md` and `specs/API_CONTRACTS.md` for requirements
4. Implement in `packages/app/` and/or `packages/data/`
5. Import UI components: `import { Button, Card } from '@stayromax/ui'`
6. Run: `pnpm test && pnpm lint && pnpm build`
7. Push: `git push -u origin codex/checkout-page`
8. Create PR with description referencing spec section

## What You NEVER Touch
- `packages/ui/` (design system) — Claude owns this
- `packages/api/` (backend routes) — OpenCode owns this
- `tests/e2e/` — OpenCode owns this
- `tests/visual/` — Claude owns this
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need a new UI component? File GitHub Issue: "claude: need Select component for Checkout"
- Need a new API endpoint? File GitHub Issue: "opencode: need POST /api/orders"
- Need design token? Check `packages/ui/tokens.ts` first — if missing, file issue for Claude

## API Contract First
- **Always** check `specs/API_CONTRACTS.md` before implementing
- If endpoint doesn't exist, file issue for OpenCode — don't invent your own
- Types: Import from `packages/shared/types.ts` (append-only, Codex can add types)

## Database Work
- Migrations: `packages/data/prisma/migrations/`
- Queries: `packages/data/queries/` (typed functions)
- Schema changes: Coordinate with OpenCode via PR comments