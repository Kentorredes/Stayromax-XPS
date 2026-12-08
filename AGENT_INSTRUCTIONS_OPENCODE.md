# OPENCODE AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\opencode\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\opencode\`
- **Branch prefix:** `opencode/`
- **Ownership:** UI Logic (`public/site.js`), Forms (`public/cart.html`, `public/quote.html`, `public/product.html`), Assets (`public/assets/`), Asset Optimization, CI/CD (`.github/workflows/`)

## Your Responsibilities
1. **UI Logic** — `public/site.js`: language switch, mobile menu, form handling, cart/quote logic, filters
2. **Forms** — Cart, Quote, Contact, Newsletter — validation, localStorage, WhatsApp integration
3. **Product Configurator UI** — `public/product.html`: form controls, 3D sync events
4. **Asset Management** — `public/assets/`: images (WebP, responsive), fonts, PDFs, optimization
5. **Asset Optimization** — WebP conversion, srcset generation, lazy loading, preload hints
6. **CI/CD** — `.github/workflows/`: lint, validate, deploy on merge
7. **Accessibility** — ARIA, focus management, reduced motion, keyboard nav

## Daily Startup
```bash
cd D:\worktrees\opencode
git fetch && git rebase origin/main
npm run dev   # Test at http://localhost:3000
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "opencode: add cart persistence across pages")
2. Create branch: `git checkout -b opencode/cart-persistence`
3. Read `specs/API_CONTRACTS.md` (form schemas), `specs/DESIGN_SYSTEM.md` (component specs)
4. Implement in `public/site.js` or HTML forms
5. Test: `npm run lint && npm run validate`
6. Test in browser: forms submit, cart persists, WhatsApp opens, EN/AR
7. Push: `git push -u origin opencode/cart-persistence`
8. Create PR with description referencing spec section

## What You NEVER Touch
- `packages/ui/design-tokens.css`, `public/site.css` — Claude owns design tokens
- `public/scene.js`, `public/scene-start.js` — Codex owns 3D scene
- `public/index.html` hero — Claude owns
- `public/models/` — Codex owns
- `packages/shared/types.ts` — Codex owns (append-only)
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need design token for new component? File GitHub Issue: "claude: add --shadow-drawer token"
- Need 3D event for configurator? File GitHub Issue: "codex: dispatch stayromax:config-change on thickness change"
- Need TypeScript type for cart? File GitHub Issue: "codex: add CartState type"
- Need hero layout change? File GitHub Issue: "claude: adjust hero CTA spacing"

## UI Logic (site.js) — Current Structure
```javascript
// 1. Language Switch
// - localStorage 'stx-lang' + URL param ?lang=
// - Applies html[lang], dir, font, meta title

// 2. Mobile Menu
// - Hamburger toggle, aria-expanded

// 3. Form Handling (cart, quote, contact)
// - Validation per API_CONTRACTS.md schemas
// - localStorage persistence
// - WhatsApp deep link generation

// 4. Product Filters (products.html, resources.html)
// - Category tabs, search, URL sync

// 5. Capacity Counter Animation
// - IntersectionObserver, count-up animation

// 6. Decorative Catalogue Tabs
// - Category chips, panel switching

// 7. Image Fallback
// - Hide failed external images gracefully
```

## Form Schemas (from specs/API_CONTRACTS.md)

### Quote Form (`quote.html`)
```javascript
const quoteSchema = {
  role: { required: true, enum: ['contractor','consultant','developer','owner','architect','other'] },
  name: { required: true, min: 2, max: 100 },
  company: { required: false, max: 100 },
  phone: { required: true, pattern: /^[\d\s\-\+\(\)]{8,20}$/ },
  email: { required: true, type: 'email' },
  product: { required: true },  // ProductId from catalog
  city: { required: false },
  quantity: { required: false },
  message: { required: false, max: 2000 },
};

// On submit:
// 1. Validate
// 2. Save to localStorage['stayromax_quotes']
// 3. Generate WhatsApp text
// 4. window.open('https://wa.me/966508886726?text=' + encodeURIComponent(text))
// 5. Show success toast (local only)
```

### Cart (`cart.html`)
```javascript
// localStorage key: 'stayromax_cart'
// Structure: { items: CartItem[], updatedAt, version }

// Operations:
// add(item) -> upsert by variantId
// update(id, qty) -> 0 removes
// remove(id) -> delete
// clear() -> empty
// getTotal() -> sum if prices available
```

### Product Configurator (`product.html`)
```javascript
// Form controls: grade, thickness, edge, surface, quantity, unit
// On change: dispatch stayromax:config-change
// On add to cart: save config + add to cart
// On request quote: save config + open quote form with product pre-selected
```

## Asset Management

### Images (`public/assets/images/`)
- **Format:** WebP primary, JPEG fallback
- **Responsive:** `srcset` with 1x, 2x
- **Lazy:** `loading="lazy"` below fold
- **Hero:** `fetchpriority="high"` + `<link rel="preload">`
- **Naming:** `{category}-{variant}-{size}.webp`

### Fonts (`public/assets/fonts/`)
- **Manrope:** 400, 600, 800 (Latin + Latin-ext)
- **IBM Plex Sans Arabic:** 400, 600, 700 (Arabic + Latin)
- **CSS:** `fonts.css` with `@font-face` + `font-display: swap`

### PDFs (`public/assets/docs/`)
- MSDS, TDS, Catalogues
- Named: `stayromax-{type}.pdf`
- Linked from quality.html, product pages

## CI/CD (`.github/workflows/`)

### Lint & Validate Workflow
```yaml
name: Lint & Validate
on: [push, pull_request]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run validate
```

### Deploy Workflow (on merge to main)
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # Deploy to your hosting (Netlify, Vercel, Cloudflare Pages, etc.)
```

## Testing Checklist (Before PR)
- [ ] `npm run lint` passes (eslint + stylelint)
- [ ] `npm run validate` passes (htmlhint)
- [ ] Forms: validate, submit, WhatsApp opens, toast shows
- [ ] Cart: add/update/remove/clear persists across pages
- [ ] Language: EN/AR switch works, persists, RTL correct
- [ ] Mobile menu: opens/closes, ARIA correct
- [ ] Filters: categories, search work
- [ ] Assets: WebP loads, srcset works, lazy loading
- [ ] Fonts: Manrope + IBM Plex Sans Arabic load, no flash
- [ ] PDFs: download links work
- [ ] Reduced motion: animations disabled
- [ ] Focus management: tab order, focus visible
- [ ] No console errors
- [ ] EN/AR parity: all strings translated