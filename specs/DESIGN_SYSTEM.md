# STAYROMAX XPS — Design System Specification

## Color System

### Primary Palette (from SPF Logo)
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-navy` | `#16306b` | Primary buttons, header solid, headings |
| `--color-accent` | `#1b8fd0` | Links, focus rings, accent lines, tags |
| `--color-accent-light` | `#e5f6fa` | Accent backgrounds, badges |
| `--color-ink` | `#0e1a33` | Primary body text |

### Neutral Palette
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg` | `#f3f1ec` | Page background |
| `--color-card` | `#ffffff` | Cards, modals, surfaces |
| `--color-muted` | `#566074` | Secondary text, captions |
| `--color-line` | `rgba(14,26,51,0.14)` | Borders, dividers |

### Semantic Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-success` | `#1d5a32` | Success text |
| `--color-success-bg` | `#e8f4ec` | Success backgrounds |
| `--color-success-border` | `#9bcfac` | Success borders |
| `--color-warning` | `#b3261e` | Error text, invalid borders |
| `--color-note-bg` | `#fff8e6` | Warning/info notes |
| `--color-note-line` | `#e5c66a` | Note borders |

### Glassmorphism Tokens
| Token | Value | Usage |
|-------|-------|-------|
| `--glass-bg` | `rgba(243,241,236,0.94)` | Header, floating panels |
| `--glass-border` | `rgba(14,26,51,0.1)` | Glass borders |
| `--glass-blur` | `10px` | Backdrop blur |
| `--glass-shadow` | `0 8px 24px rgba(14,26,51,0.08)` | Glass shadows |

### WhatsApp
| Token | Hex | Usage |
|-------|-----|-------|
| `--wa-green` | `#25d366` | WhatsApp FAB |

---

## Typography

### Font Families
```css
--font-en: 'Manrope', system-ui, sans-serif;
--font-ar: 'IBM Plex Sans Arabic', 'Manrope', system-ui, sans-serif;
```

### Font Weights
| Token | Value |
|-------|-------|
| `--weight-regular` | 400 |
| `--weight-medium` | 500 |
| `--weight-semibold` | 600 |
| `--weight-bold` | 700 |
| `--weight-extrabold` | 800 |

### Fluid Type Scale
| Token | Value | Usage |
|-------|-------|-------|
| `--display-lg` | `clamp(48px, 7vw, 96px)` | Hero headlines |
| `--display-md` | `clamp(42px, 6.2vw, 86px)` | Section headlines |
| `--display-sm` | `clamp(30px, 4vw, 52px)` | Sub-section headlines |
| `--text-xl` | `17px` | Card titles |
| `--text-lg` | `16px` | Body text |
| `--text-md` | `15px` | Form labels, small cards |
| `--text-base` | `14px` | Buttons, nav |
| `--text-sm` | `13px` | Captions, meta |
| `--text-xs` | `12px` | Eyebrows, chips |

### Line Heights
| Token | Value | Usage |
|-------|-------|-------|
| `--leading-tight` | `1` | Display headlines |
| `--leading-snug` | `1.05` | Large headlines |
| `--leading-normal` | `1.3` | Sub-headlines |
| `--leading-relaxed` | `1.65` | Body text |
| `--leading-loose` | `1.7` | Arabic body |

### Arabic Adjustments
```css
html[lang="ar"] {
  --font-body: var(--font-ar);
  --leading-tight: 1.2;
  --leading-normal: 1.3;
}
html[lang="ar"] h1,
html[lang="ar"] h2 {
  letter-spacing: 0;
  line-height: 1.2;
}
```

---

## Spacing System

### Base Unit: 2px
| Token | Value | Usage |
|-------|-------|-------|
| `--space-0` | `0` | Reset |
| `--space-1` | `4px` | Micro gaps |
| `--space-2` | `8px` | Tight gaps |
| `--space-3` | `10px` | Small gaps |
| `--space-4` | `12px` | Default gaps |
| `--space-5` | `14px` | Component gaps |
| `--space-6` | `16px` | Standard padding |
| `--space-7` | `18px` | Generous gaps |
| `--space-8` | `20px` | Card padding |
| `--space-10` | `22px` | Section inner gaps |
| `--space-12` | `24px` | Block gaps |
| `--space-16` | `28px` | Large gaps |
| `--space-24` | `32px` | Section gaps |
| `--space-40` | `40px` | Major section gaps |
| `--space-96` | `96px` | Page vertical padding |

### Container
| Token | Value |
|-------|-------|
| `--container-max` | `1240px` |
| `--container-padding` | `clamp(16px, 4vw, 48px)` |
| `--section-padding` | `96px clamp(16px, 6vw, 96px)` |

---

## Border Radius
| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `4px` | Inputs, chips, small cards |
| `--radius-md` | `6px` | Buttons, panels |
| `--radius-lg` | `8px` | Cards, modals |
| `--radius-xl` | `12px` | Hero cards, featured panels |
| `--radius-full` | `50%` | Avatars, FAB, tags |

---

## Shadows
| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(14,26,51,0.05)` | Subtle depth |
| `--shadow-md` | `0 4px 12px rgba(14,26,51,0.08)` | Cards, dropdowns |
| `--shadow-lg` | `0 10px 28px rgba(14,26,51,0.1)` | Hover cards, modals |
| `--shadow-xl` | `0 20px 40px rgba(14,26,51,0.12)` | Large modals |
| `--shadow-glass` | `0 8px 24px rgba(14,26,51,0.08)` | Glass panels |

---

## Transitions & Motion

### Durations
| Token | Value | Usage |
|-------|-------|-------|
| `--transition-fast` | `150ms ease` | Micro-interactions |
| `--transition-base` | `200ms ease` | UI transitions |
| `--transition-slow` | `300ms ease` | Content reveals |
| `--transition-slower` | `400ms ease` | Major transitions |

### Motion Timing (Design Spec)
| Category | Duration | Examples |
|----------|----------|----------|
| Micro | 150-250ms | Button hover, focus, tag appear |
| UI | 250-450ms | Panel open/close, tab switch |
| Content | 500-800ms | Section reveals, scroll reveals |
| Cinematic | 900-1600ms | 3D chapter transitions, intro |
| Stagger | 60-120ms | List item cascades |

### Easing
- Default: `ease` (cubic-bezier(0.25, 0.1, 0.25, 1))
- Cinematic: Custom cubic-bezier per chapter

---

## Z-Index Scale
| Layer | Value | Elements |
|-------|-------|----------|
| Background 3D | 0 | Three.js canvas |
| Loader | 1 | Spinner |
| Floating Tags | 1 | Product labels on 3D |
| Scroll Hint | 1 | Down arrow |
| WhatsApp FAB | 8 | Fixed contact button |
| Header | 6 | Fixed navigation |
| Progress Bar | 7 | Top scroll indicator |
| Main Content | 2 | Story sections |
| Regular Blocks | 3 | Content sections |

---

## Breakpoints
| Name | Value | Target |
|------|-------|--------|
| `--bp-mobile` | `420px` | Small phones |
| `--bp-tablet` | `760px` | Tablets, large phones |
| `--bp-laptop` | `900px` | Small laptops |
| `--bp-desktop` | `1000px` | Standard desktop |
| `--bp-wide` | `1240px` | Large desktop |

---

## Component Specifications

### Button
```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-6) var(--space-8);
  border-radius: var(--radius-md);
  background: var(--color-navy);
  color: #fff;
  font-weight: var(--weight-semibold);
  font-size: var(--text-base);
  font-family: inherit;
  border: 0;
  cursor: pointer;
  transition: transform var(--transition-base), background var(--transition-base);
  min-height: 44px;  /* Touch target */
}
.btn:hover { transform: translateY(-1px); }
.btn.ghost { background: rgba(255,255,255,0.65); color: var(--color-ink); border: 1px solid var(--color-line); }
.btn.sm { padding: var(--space-4) var(--space-6); font-size: var(--text-sm); }
```

### Input
```css
.input {
  font: inherit;
  font-size: var(--text-md);
  padding: var(--space-4) var(--space-5);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--color-ink);
  width: 100%;
  min-height: 44px;
}
.input:focus { outline: var(--focus-ring); outline-offset: var(--focus-offset); }
```

### Card
```css
.card {
  background: var(--color-card);
  border: 1px solid var(--color-line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: border-color var(--transition-base), transform var(--transition-base), box-shadow var(--transition-base);
}
.card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
```

### Glass Panel
```css
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
}
```

### Grid
```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-6);
}
.grid > * { min-width: 0; }
```

---

## RTL / Bilingual Rules

### Direction
```css
html[lang="ar"] { direction: rtl; }
html[lang="en"] { direction: ltr; }
```

### Font Switching
```css
body { font-family: var(--font-en); }
html[lang="ar"] body { font-family: var(--font-ar); }
```

### Logical Properties (use instead of left/right)
| Instead of | Use |
|------------|-----|
| `margin-left` | `margin-inline-start` |
| `margin-right` | `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `padding-right` | `padding-inline-end` |
| `border-left` | `border-inline-start` |
| `border-right` | `border-inline-end` |
| `left` | `inset-inline-start` |
| `right` | `inset-inline-end` |
| `text-align: left` | `text-align: start` |
| `text-align: right` | `text-align: end` |

### Letter Spacing
```css
html[lang="ar"] h1,
html[lang="ar"] h2,
html[lang="ar"] .eyebrow,
html[lang="ar"] .brand {
  letter-spacing: 0;
}
```

### Flex/Grid Mirroring
- Flexbox and Grid **automatically mirror** in RTL — no changes needed
- Only absolute positioning needs `inset-inline-start/end`

---

## Accessibility

### Focus Visible
```css
:focus-visible {
  outline: var(--focus-ring);
  outline-offset: var(--focus-offset);
}
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Touch Targets
- Minimum 44×44px for all interactive elements
- Buttons: `min-height: 44px`
- Inputs: `min-height: 44px`

### Color Contrast
- Text on `--color-bg`: ≥ 4.5:1 (Ink #0e1a33 on #f3f1ec = 12.8:1 ✓)
- Text on `--color-card`: ≥ 4.5:1
- Focus ring: `--color-accent` on white = 3.2:1 (meets 3:1 for UI)

---

## 3D Scene Integration

### Canvas
```css
#stage {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  z-index: var(--z-bg);
  opacity: 0;
  transition: opacity 0.8s;
}
#stage.ready { opacity: 1; }
```

### Labels on 3D Objects
```css
.tag {
  position: fixed;
  z-index: var(--z-tags);
  pointer-events: none;
  background: #fff;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm);
  box-shadow: var(--shadow-glass);
  opacity: 0;
  white-space: nowrap;
  transition: opacity var(--transition-base);
}
.tag.side { background: var(--color-ink); color: #fff; border: 0; font-weight: var(--weight-bold); text-transform: uppercase; }
```

### Post-Story Fade
```css
/* After story, hide 3D labels and stop rendering */
@media (prefers-reduced-motion: reduce) {
  .tag { display: none; }
}
```

---

## Performance Budgets

| Metric | Budget |
|--------|--------|
| HTML (gzipped) | < 50 KB |
| CSS (gzipped) | < 30 KB |
| JS (gzipped) | < 100 KB |
| Three.js (gzipped) | < 200 KB |
| GSAP (gzipped) | < 50 KB |
| Fonts (woff2) | < 150 KB total |
| Images (WebP) | < 200 KB per page |
| Total page weight | < 1 MB |
| LCP | < 2.5s |
| CLS | < 0.1 |
| FID | < 100ms |
| 3D FPS (desktop) | 60 FPS |
| 3D FPS (mobile) | 30 FPS |

---

## Asset Optimization

### Images
- Format: WebP (with JPEG fallback for Safari < 14)
- Responsive: `srcset` with 1x, 2x
- Lazy loading: `loading="lazy"` below fold
- Hero: `fetchpriority="high"` + preload

### Fonts
- Format: WOFF2 only
- Subsetting: Latin + Arabic only
- `font-display: swap`
- Preload: Critical fonts only

### 3D Model
- Primary: `STAYROMAX-XPS-Board-Template.glb` (3.8 KB)
- Fallback: Procedural geometry (no model load)
- Compression: DRACO if > 100 KB

---

## Quality Checklist

### Per Component
- [ ] Matches design tokens exactly
- [ ] Works in EN (LTR) and AR (RTL)
- [ ] Responsive at all breakpoints
- [ ] Keyboard accessible
- [ ] Focus visible
- [ ] Reduced motion respected
- [ ] Touch targets ≥ 44px
- [ ] Color contrast ≥ 4.5:1
- [ ] No layout shift on load
- [ ] Graceful 3D failure fallback

### Per Page
- [ ] Meta tags (title, description, OG, Twitter)
- [ ] Structured data (JSON-LD)
- [ ] Canonical URL
- [ ] hreflang for EN/AR
- [ ] Sitemap entry
- [ ] No console errors
- [ ] LCP < 2.5s