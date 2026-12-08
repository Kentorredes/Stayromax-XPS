# STAYROMAX XPS Website — Agent Instructions

## Project Overview
- **Brand:** STAYROMAX (XPS insulation boards)
- **Manufacturer:** Al-Sharq Polystyrene Factory (SPF), Dammam, Saudi Arabia
- **Holding:** Yousef M. Al-Dossary & Sons Holding Group Co.
- **Stack:** Static HTML/CSS/JS + Three.js (r158+) + GSAP ScrollTrigger
- **Architecture:** Single static site in `public/` — no build step

## Your Role Assignment
See `AGENTS.md` for ownership map. You are assigned based on worktree:
- `D:\worktrees\claude\` → **Claude** (Design System, Homepage Hero)
- `D:\worktrees\codex\` → **Codex** (3D Scene, Animation, HTML Pages)
- `D:\worktrees\opencode\` → **OpenCode** (UI Logic, Forms, Assets, Cart/Quote)

## Critical Rules

1. **NEVER edit `specs/`** — Read-only. Source of truth.
2. **NEVER edit outside your ownership** — File PR if you need something from another domain
3. **ALWAYS rebase before work:** `git fetch && git rebase origin/main`
4. **ALWAYS lint before PR:** `npm run lint && npm run validate`
5. **Branch naming:** `yourname/feature-description` (e.g., `claude/glassmorphism-tokens`)

## Key Files to Read First

| File | Purpose |
|------|---------|
| `specs/PRD.md` | Product requirements & features |
| `specs/DESIGN_SYSTEM.md` | Colors, typography, components, motion |
| `specs/API_CONTRACTS.md` | Form data, 3D config, localization schemas |
| `AGENTS.md` | Full coordination protocol |

## Commands Reference

```bash
# Sync with main (run daily)
git fetch && git rebase origin/main

# Start new feature
git checkout -b yourname/feature-name

# Work in public/ or packages/

# Verify before PR
npm run lint      # stylelint + eslint
npm run validate  # htmlhint

# Push & create PR
git push -u origin yourname/feature-name
# Create PR via GitHub web or: gh pr create --fill

# Serve locally for testing
npm run dev       # npx serve public -l 3000
```

## STAYROMAX Brand Constraints (Non-Negotiable)

### Corporate Hierarchy
- **Holding:** Yousef M. Al-Dossary & Sons Holding Group Co.
- **Manufacturer:** Al-Sharq Polystyrene Factory Co. Ltd. (SPF)
- **Product Brand:** STAYROMAX (XPS insulation)
- **NEVER** identify SPF as the holding group

### Colors (from `specs/DESIGN_SYSTEM.md`)
```css
--color-navy: #16306b;        /* Primary dark */
--color-accent: #1b8fd0;      /* Primary cyan */
--color-ink: #0e1a33;         /* Text */
--color-bg: #f3f1ec;          /* Background */
--color-card: #ffffff;        /* Surfaces */
```
**NO arbitrary colors** — if not in design system, ask before inventing.

### Typography
- **EN:** Manrope (400, 600, 800) — self-hosted in `public/assets/fonts/`
- **AR:** IBM Plex Sans Arabic (400, 600, 700) — self-hosted
- **Fluid scaling:** `clamp()` for all display text

### Glassmorphism
```css
--glass-bg: rgba(243,241,236,0.94);
--glass-blur: 10px;
--glass-border: rgba(14,26,51,0.1);
```
Apply selectively: header, floating panels, configurator controls, drawers.

### Motion
- **Micro:** 150-250ms (buttons, hover)
- **UI:** 250-450ms (transitions)
- **Content:** 500-800ms (reveals)
- **Cinematic:** 900-1600ms (3D chapter transitions)
- **Stagger:** 60-120ms

### Claims: Zero Invention
Every spec claim must trace to factory source doc in `public/assets/docs/`:
- MSDS, TDS, catalogues
- ISO certificates
- No invented prices, certifications, test results, capacities

### Images
- User-supplied assets only (`public/assets/images/`)
- WebP format, responsive `srcset`
- No stock photos

## 3D Scene Architecture

### Files
- `public/scene.js` — Three.js scene, GSAP ScrollTrigger, 9-chapter keyframes
- `public/scene-start.js` — Intro animation (0-2s)
- `public/models/STAYROMAX-XPS-Board-Template.glb` — Lightweight (3.8 KB)

### Keyframe System
```javascript
const K = [
  { g: {x, y, s, rx, ry}, b: [...] },  // Chapter 0: Hero
  { g: {...}, b: [...] },               // Chapter 1: Intro
  // ... 9 chapters total
];
```

### Events
```javascript
// Configurator → 3D
window.dispatchEvent(new CustomEvent('stayromax:config-change', {
  detail: { config: ProductConfig, source: 'ui' }
}));

// 3D → UI (if needed)
window.dispatchEvent(new CustomEvent('stayromax:3d-interaction', {
  detail: { type: 'rotate' | 'inspect', chapter: number }
}));
```

## Bilingual (EN/AR)

### Language Switch
- `localStorage.setItem('stx-lang', 'en' | 'ar')`
- URL param `?lang=en|ar` overrides
- `html[lang="ar"]` triggers RTL + Arabic font

### RTL Rules
- Use **logical properties**: `margin-inline-start`, `padding-inline-end`
- Flexbox/Grid auto-mirror — no manual RTL styles
- `html[lang="ar"]` disables letter-spacing on headlines

## Definition of Done

- [ ] Code follows `DESIGN_SYSTEM.md` exactly (colors, spacing, typography)
- [ ] Works in EN (LTR) and AR (RTL)
- [ ] Responsive at all breakpoints (420, 760, 900, 1000, 1240px)
- [ ] Keyboard accessible, focus visible
- [ ] Reduced motion respected (`prefers-reduced-motion`)
- [ ] Touch targets ≥ 44×44px
- [ ] Color contrast ≥ 4.5:1
- [ ] No layout shift on load
- [ ] Graceful 3D failure fallback (static hero image)
- [ ] `npm run lint` passes
- [ ] `npm run validate` passes
- [ ] PR description references spec section
- [ ] No console errors in browser