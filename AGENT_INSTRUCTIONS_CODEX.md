# CODEX AGENT INSTRUCTIONS
**Copy this to your worktree:** `D:\worktrees\codex\AGENT_INSTRUCTIONS.md`

## Your Workspace
- **Folder:** `D:\worktrees\codex\`
- **Branch prefix:** `codex/`
- **Ownership:** 3D Scene (`public/scene.js`, `public/scene-start.js`), Animation (GSAP ScrollTrigger), HTML Pages (`public/*.html` except index.html hero), 3D Models (`public/models/`), TypeScript Types (`packages/shared/types.ts`)

## Your Responsibilities
1. **Three.js Scene** — `public/scene.js`: scene setup, camera, renderer, procedural geometry, GLB loader
2. **Scroll Animation** — GSAP ScrollTrigger 9-chapter keyframe system (K array)
3. **Intro Animation** — `public/scene-start.js`: 0-2s hero board rise
4. **HTML Pages** — All pages except index.html hero section (about, products, product, applications, manufacturing, quality, projects, resources, careers, contact)
5. **3D Models** — `public/models/`: GLB optimization, DRACO compression, fallback procedural geometry
5. **TypeScript Types** — `packages/shared/types.ts`: Product, Config, Cart, Quote, Locale interfaces
6. **3D ↔ UI Events** — Dispatch `stayromax:config-change`, listen for configurator updates
7. **Performance** — DPR capping, reduced motion, offscreen suspend, context loss recovery

## Daily Startup
```bash
cd D:\worktrees\codex
git fetch && git rebase origin/main
npm run dev   # Test at http://localhost:3000
```

## Workflow
1. Check GitHub Issues for assigned work (e.g., "codex: add closed-cell macro transition")
2. Create branch: `git checkout -b codex/closed-cell-transition`
3. Read `specs/PRD.md` (chapters), `specs/DESIGN_SYSTEM.md` (motion tokens), `specs/API_CONTRACTS.md` (3D config schema)
4. Implement in `public/scene.js` or `public/scene-start.js`
5. Update HTML pages if needed (but NOT index.html hero)
6. Test: `npm run lint && npm run validate`
7. Test in browser: 3D loads, scroll chapters smooth, EN/AR, reduced motion
8. Push: `git push -u origin codex/closed-cell-transition`
9. Create PR with description referencing spec section

## What You NEVER Touch
- `packages/ui/design-tokens.css`, `public/site.css` — Claude owns design tokens
- `public/site.js` — OpenCode owns UI logic
- `public/cart.html`, `public/quote.html`, `public/product.html` — OpenCode owns forms
- `public/assets/` — OpenCode owns assets
- `specs/` — Read-only

## If You Need Something from Another Agent
- Need design token? File GitHub Issue: "claude: add --motion-cellular token"
- Need form integration? File GitHub Issue: "opencode: add quote form product sync"
- Need asset? File GitHub Issue: "opencode: add factory photo for manufacturing chapter"
- Need CSS class for 3D label? File GitHub Issue: "claude: add .tag.cellular style"

## 3D Scene Architecture (scene.js)

### Key Components
```javascript
// 1. Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth/innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

// 2. Keyframe Array (9 chapters)
const K = [
  { g: {x:0, y:0, s:1, rx:0, ry:0}, b: [...] },  // 0: Hero
  { g: {...}, b: [...] },                          // 1: Intro
  { g: {...}, b: [...] },                          // 2: Engineering
  { g: {...}, b: [...] },                          // 3: Cellular
  { g: {...}, b: [...] },                          // 4: Edges
  { g: {...}, b: [...] },                          // 5: Applications
  { g: {...}, b: [...] },                          // 6: Configurator
  { g: {...}, b: [...] },                          // 7: Manufacturing
  { g: {...}, b: [...] },                          // 8: CTA
];

// 3. Board Objects (procedural + GLB)
const boards = [];
const gables = [];
const concrete = new THREE.Mesh(...);
const heatArrows = [];

// 4. Scroll Animation Loop
function frame() {
  const scrollY = window.scrollY;
  const p = scrollY / storyMax;
  const target = p * (K.length - 1);
  k += (target - k) * 0.07;  // Lerp factor from design tokens
  // Interpolate between K[i0] and K[i0+1]
  // Apply to root, boards, gables, concrete, arrows
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
```

### Configurator Event Listener
```javascript
// Listen for configurator changes
window.addEventListener('stayromax:config-change', (e) => {
  const { config, source } = e.detail;
  if (source === 'ui') {
    updateBoardGeometry(config);
    updateBoardMaterial(config);
  }
});
```

### Chapter Definitions (from specs/PRD.md)
| Chapter | Scroll Range | Key Visual |
|---------|-------------|------------|
| 0 | 0-12% | Oversized board rises from below |
| 1 | 12-24% | Board tilts, headline reveals |
| 2 | 24-36% | Board moves left, callouts appear |
| 3 | 36-48% | Camera moves into cellular structure |
| 4 | 48-60% | Macro edge inspection (shiplap) |
| 5 | 60-72% | Architectural assemblies (roof, wall, floor) |
| 6 | 72-86% | Product showroom, 360° inspection |
| 7 | 86-95% | Factory photos, product recedes |
| 8 | 95-100% | Centered premium presentation |

## HTML Pages — Your Domain
| Page | Key Features |
|------|-------------|
| `about.html` | Company story, certifications, team |
| `products.html` | Category grid, expandable panels |
| `product.html` | Configurator UI (OpenCode handles form) |
| `applications.html` | Architectural assembly cards |
| `manufacturing.html` | Factory photo gallery, process steps |
| `quality.html` | ISO certificates, PDF downloads |
| `projects.html` | Verified projects grid, client logos |
| `resources.html` | Technical documents, search/filter |
| `careers.html` | Job listings, application form |
| `contact.html` | Contact form, map, info |

## TypeScript Types (packages/shared/types.ts) — Append Only
```typescript
// Add new types here, NEVER remove or change existing
export interface ProductConfig { ... }
export interface CartItem { ... }
export interface QuoteRequest { ... }
export interface LocaleContent { ... }
export interface ChapterKeyframe { ... }
```

## Testing Checklist (Before PR)
- [ ] `npm run lint` passes (eslint)
- [ ] `npm run validate` passes (htmlhint)
- [ ] 3D loads on all pages, no console errors
- [ ] Scroll chapters 0-8 smooth at 60fps (desktop)
- [ ] Mobile: simplified 3D, no scroll hijacking
- [ ] Reduced motion: lerp=1, idle rotation off
- [ ] EN/AR: 3D labels mirror correctly
- [ ] Configurator events fire: `stayromax:config-change`
- [ ] GLB loads, fallback works if failed
- [ ] DPR capped at 2x
- [ ] Offscreen suspend works (tab hidden)
- [ ] Context loss recovery works
- [ ] No horizontal overflow at 320px+