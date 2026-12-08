# CLAUDE AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\claude\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\claude\`
- **Branch prefix:** `claude/`
- **Ownership:** Design System (`packages/ui/`, `public/site.css`), Homepage Hero (`public/index.html` hero section), Fonts (`public/assets/fonts/`)

## Your Responsibilities
1. **Design System Tokens** — Maintain `packages/ui/design-tokens.css` and `public/site.css`
2. **Glassmorphism Components** — Navigation, floating panels, configurator controls, drawers
3. **Homepage Hero** — `public/index.html` hero section (3D canvas mount, headline, CTAs, floating tags)
4. **Typography System** — Manrope + IBM Plex Sans Arabic, fluid scaling, RTL adjustments
5. **Color System** — Navy, Accent, Ink, BG, Glass tokens — zero arbitrary colors
6. **Font Assets** — Manage self-hosted fonts in `public/assets/fonts/`
7. **Visual QA** — Ensure design parity across EN/AR, all breakpoints

## Daily Startup
```bash
cd D:\worktrees\claude
git fetch && git rebase origin/main
npm run dev   # Test at http://localhost:3000
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "claude: refine glassmorphism panels")
2. Create branch: `git checkout -b claude/glassmorphism-panels`
3. Read `specs/DESIGN_SYSTEM.md` for requirements
4. Implement in `packages/ui/design-tokens.css` and `public/site.css`
5. Update `public/index.html` hero if needed
6. Test: `npm run lint && npm run validate`
7. Test in browser: EN + AR, all breakpoints, reduced motion
8. Push: `git push -u origin claude/glassmorphism-panels`
9. Create PR with description referencing spec section

## What You NEVER Touch
- `public/scene.js`, `public/scene-start.js` — Codex owns 3D scene
- `public/site.js` — OpenCode owns UI logic
- `public/cart.html`, `public/quote.html`, `public/product.html` — OpenCode owns forms
- `public/assets/images/`, `public/assets/docs/` — OpenCode owns assets
- `packages/shared/types.ts` — Codex owns (append-only)
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need 3D scene event? File GitHub Issue: "codex: add stayromax:config-change listener"
- Need form validation? File GitHub Issue: "opencode: add quote form validation"
- Need asset optimization? File GitHub Issue: "opencode: optimize hero images"
- Need TypeScript type? File GitHub Issue: "codex: add GlassPanel type"

## Design System Rules (Non-Negotiable)
- **Colors:** ONLY from `specs/DESIGN_SYSTEM.md#colors` — no arbitrary hex
- **Spacing:** ONLY `var(--space-*)` tokens
- **Typography:** ONLY `var(--font-*)`, `var(--text-*)`, `var(--display-*)`
- **Glassmorphism:** ONLY on approved components (nav, panels, drawers, configurator)
- **Motion:** Use `var(--transition-*)` and `var(--motion-*)` tokens
- **RTL:** Use logical properties (`inline-start/end`) — test AR always

## Current Design Tokens Location
- **Source:** `packages/ui/design-tokens.css` (CSS custom properties)
- **Runtime:** `public/site.css` (imports or duplicates tokens)
- **Keep in sync** — update both or use `@import`

## Hero Section (index.html) — Your Domain
```html
<!-- Canvas mount point (Codex adds 3D) -->
<canvas id="stage" aria-hidden="true"></canvas>

<!-- Hero content (YOURS) -->
<section id="top" class="story-section">
  <div class="card hero-card">
    <div class="eyebrow" data-i="s0_eye">...</div>
    <h1 data-i="s0_h">Engineered for Performance.<br>Built for What Comes Next.</h1>
    <p data-i="s0_p">High-performance XPS thermal insulation...</p>
    <div class="row">
      <a class="btn" href="#quote" data-i="quote_btn">Request a Quote</a>
      <a class="btn ghost" href="#products" data-i="s0_b2">Explore Products</a>
    </div>
  </div>
  <!-- Floating tags (Codex positions via JS) -->
  <div class="tag" id="t0">...</div>
</section>
```

## Testing Checklist (Before PR)
- [ ] `npm run lint` passes (stylelint)
- [ ] `npm run validate` passes (htmlhint)
- [ ] EN layout at 320, 390, 768, 1440px — no horizontal overflow
- [ ] AR layout at 320, 390, 768, 1440px — RTL correct, fonts load
- [ ] Reduced motion: animations disabled, 3D idle stopped
- [ ] Touch targets ≥ 44px (buttons, inputs, nav)
- [ ] Color contrast ≥ 4.5:1 (use DevTools)
- [ ] Glassmorphism: backdrop-filter works, text readable
- [ ] Fonts: Manrope (EN) + IBM Plex Sans Arabic (AR) — no flash
- [ ] No console errors
- [ ] Hero: 3D canvas loads, tags appear, CTAs work