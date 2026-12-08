# OPENCODE AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\opencode\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\opencode\`
- **Branch prefix:** `opencode/`
- **Ownership:** `packages/api/` (backend routes, middleware), `tests/e2e/` (Playwright)

## Your Responsibilities
1. Implement API routes per `specs/API_CONTRACTS.md` (`packages/api/`)
2. Write middleware (auth, validation, rate limiting, error handling)
3. Create E2E tests for critical user journeys (`tests/e2e/`)
4. Database schema (coordinate with Codex on `packages/data/prisma/schema.prisma`)
5. OpenAPI/Swagger spec generation

## Daily Startup
```bash
cd D:\worktrees\opencode
git fetch && git rebase origin/main
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "opencode: implement POST /api/orders")
2. Create branch: `git checkout -b opencode/orders-api`
3. Read `specs/API_CONTRACTS.md` for exact request/response shapes
4. Implement in `packages/api/routes/`
5. Run: `pnpm test && pnpm lint && pnpm build`
6. Push: `git push -u origin opencode/orders-api`
7. Create PR with description referencing spec section

## What You NEVER Touch
- `packages/ui/` (design system) — Claude owns this
- `packages/app/` (pages) — Codex owns this
- `packages/data/queries/` — Codex owns this
- `tests/visual/` — Claude owns this
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need a UI component for admin panel? File GitHub Issue: "claude: need DataTable component"
- Need a page to test against? File GitHub Issue: "codex: need OrderConfirmation page"
- Need DB query function? File GitHub Issue: "codex: need createOrder query"

## API Implementation Rules
- **Exact match** to `specs/API_CONTRACTS.md` — no extra fields, no missing fields
- Validation: Zod schemas matching contract
- Errors: Standardized format per `specs/API_CONTRACTS.md#errors`
- Auth: Use middleware from `packages/api/middleware/auth.ts`
- Rate limiting: Apply per `specs/API_CONTRACTS.md#rate-limits`

## E2E Testing
- Test critical paths from `specs/PRD.md` (checkout, account, contact)
- Use Playwright with `tests/e2e/`
- Run: `pnpm test:e2e`
- Visual baselines coordinated with Claude

## Database Schema
- Prisma schema: `packages/data/prisma/schema.prisma`
- **Coordinate with Codex** before schema changes (PR comments)
- Migrations: `pnpm db:migrate` (run in your worktree)