# STAYROMAX Multi-Agent Coordination Protocol

## Repository Structure
```
D:\Stayromax-xps-website\          ← MAIN DESK (you review/merge here)
D:\worktrees\claude\               ← CLAUDE'S DESK (full copy)
D:\worktrees\codex\                ← CODEX'S DESK (full copy)
D:\worktrees\opencode\             ← OPENCODE'S DESK (full copy)
```

## Branch Strategy
- **Main branch:** `main` (only you merge here)
- **Agent branches:** `claude/*`, `codex/*`, `opencode/*`
- **Never commit directly to main** — always PR

## Ownership Map (Prevents Conflicts)

| Domain | Primary Agent | Backup Agent |
|--------|---------------|--------------|
| `packages/ui/` (design system, components) | **Claude** | — |
| `packages/app/` (pages, routing, client state) | **Codex** | OpenCode |
| `packages/api/` (backend routes, middleware) | **OpenCode** | Codex |
| `packages/data/` (DB schema, queries, migrations) | **Codex** | OpenCode |
| `tests/e2e/` (Playwright) | **OpenCode** | Claude |
| `tests/visual/` (Chromatic/Percy) | **Claude** | — |
| `specs/` (PRD, DESIGN_SYSTEM, API_CONTRACTS) | **You only** | — |

## Communication Protocol
1. **Git commits** = Primary communication (every commit = decision log)
2. **PR descriptions** = "What I did, what you need to know"
3. **`specs/` changes** = ONLY you modify; agents read-only
4. **GitHub Issues** = Claim work before starting: "claude: building Button component"

## Agent Rules (All Agents)
1. **Before starting:** `git fetch && git rebase origin/main`
2. **Work on branches:** `agentname/feature-name` (e.g., `claude/button-component`)
3. **Only edit your owned domains** (see ownership map)
4. **Push:** `git push -u origin agentname/feature-name`
5. **Before PR:** Run `pnpm test && pnpm lint && pnpm build`
6. **PR description must reference:** Spec section (e.g., "Implements specs/PRD.md#checkout")

## Conflict Prevention
- If touching shared files (`packages/shared/types.ts`, `tokens.ts`): Coordinate in PR comments
- Design system tokens (`packages/ui/tokens.ts`) owned exclusively by **Claude**
- API contracts defined in `specs/API_CONTRACTS.md` first — both Codex & OpenCode implement against it

## Your Workflow (Supervisor)
```bash
# Daily review
cd D:\Stayromax-xps-website
gh pr list --state open

# For each PR:
gh pr checkout 123          # Brings branch to main desk
pnpm test && pnpm build     # Verify
gh pr review --approve      # Or request changes
gh pr merge --squash        # Clean history

# Agents sync next morning:
# cd D:\worktrees\claude && git fetch && git rebase origin/main
```