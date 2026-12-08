# STAYROMAX Website

Premium mattress and bedding e-commerce platform. Factory-direct, technically transparent, premium UX.

## Architecture

```
stayromax/
├── packages/
│   ├── ui/          # Design system components (Claude owns)
│   ├── app/         # Next.js frontend (Codex owns)
│   ├── api/         # Express backend (OpenCode owns)
│   ├── data/        # Prisma schema & queries (Codex owns)
│   └── shared/      # Shared TypeScript types
├── specs/           # Immutable requirements (You own)
│   ├── PRD.md
│   ├── DESIGN_SYSTEM.md
│   └── API_CONTRACTS.md
├── tests/
│   ├── e2e/         # Playwright (OpenCode owns)
│   └── visual/      # Chromatic (Claude owns)
└── AGENTS.md        # Multi-agent coordination protocol
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env
# Edit .env with your values

# Generate Prisma client
pnpm db:generate

# Push database schema
pnpm db:push

# Seed database (optional)
pnpm db:seed

# Start all dev servers
pnpm dev
```

## Agent Workspaces

Each agent has their own isolated git worktree:

```bash
# Main repo (you review/merge here)
D:\Stayromax-xps-website\

# Agent worktrees
D:\worktrees\claude\    # packages/ui, tests/visual
D:\worktrees\codex\     # packages/app, packages/data
D:\worktrees\opencode\  # packages/api, tests/e2e
```

## Agent Instructions

Each worktree contains `AGENT_INSTRUCTIONS.md` with role-specific guidance.

### Claude (Design System)
- Owns: `packages/ui/`, `tests/visual/`
- Reads: `specs/DESIGN_SYSTEM.md`, `specs/PRD.md`
- Branches: `claude/*`

### Codex (Frontend & Data)
- Owns: `packages/app/`, `packages/data/`
- Reads: `specs/PRD.md`, `specs/API_CONTRACTS.md`, `specs/DESIGN_SYSTEM.md`
- Branches: `codex/*`

### OpenCode (Backend & E2E)
- Owns: `packages/api/`, `tests/e2e/`
- Reads: `specs/API_CONTRACTS.md`, `specs/PRD.md`
- Branches: `opencode/*`

## Development Commands

```bash
# Run all tests
pnpm test

# Type check all packages
pnpm typecheck

# Lint all packages
pnpm lint

# Build all packages
pnpm build

# Database commands
pnpm db:generate    # Generate Prisma client
pnpm db:push        # Push schema changes
pnpm db:migrate     # Create migration
pnpm db:studio      # Open Prisma Studio
pnpm db:seed        # Seed database
```

## Specs (Source of Truth)

| File | Purpose | Owner |
|------|---------|-------|
| `specs/PRD.md` | Product requirements | You |
| `specs/DESIGN_SYSTEM.md` | Colors, typography, components | You |
| `specs/API_CONTRACTS.md` | API endpoints, schemas | You |

**Agents read these — never modify them.**

## Git Workflow

```bash
# Agent daily startup (in their worktree)
git fetch && git rebase origin/main

# Create feature branch
git checkout -b agentname/feature-name

# Work, test, commit
pnpm test && pnpm lint && pnpm build
git push -u origin agentname/feature-name

# Create PR via GitHub

# You review & merge in main repo
gh pr checkout 123
pnpm test && pnpm build
gh pr merge --squash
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

Agents sync next session with `git fetch && git rebase origin/main`.

## Brand Guidelines

- **Colors**: Only from `specs/DESIGN_SYSTEM.md` (charcoal, sage, pearl, etc.)
- **Typography**: Adobe Fonts only (Adobe Clean, Source Code Pro)
- **Tone**: Premium, minimal, technical precision
- **Claims**: Zero-invention — trace to factory source docs
- **Images**: User-supplied assets only

## License

Private — STAYROMAX proprietary.