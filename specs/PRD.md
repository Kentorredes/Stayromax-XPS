# STAYROMAX XPS — Product Requirements Document

## Overview
Static bilingual (EN/AR) corporate website for **STAYROMAX** — the XPS insulation brand of **Al-Sharq Polystyrene Factory (SPF)**, member of **Yousef M. Al-Dossary & Sons Holding Group**.

**Goal:** Premium industrial product website with immersive Three.js 3D visualization, cinematic scroll storytelling, and functional product configuration/quotation workflows.

---

## Core Features

### 1. Immersive 3D Homepage Narrative (9 Chapters)
| Chapter | Scroll | Content | 3D State |
|---------|--------|---------|----------|
| 0 | 0% | Hero — oversized board rises | Board low, oversized |
| 1 | 12% | Introduction — tilt, headline | Board rises, rotates |
| 2 | 24% | Engineering — callouts | Board moves left, annotations |
| 3 | 36% | Closed-cell structure | Camera moves into material |
| 4 | 48% | Edge profiles | Macro edge inspection |
| 5 | 60% | Applications | Architectural assemblies |
| 6 | 72% | Product selection | Configurator showroom |
| 7 | 86% | Manufacturing | Factory photos, product recedes |
| 8 | 100% | Final CTA | Centered premium presentation |

### 2. Product Catalog & Configurator
- **Products:** XPS Boards, Hordi, Geofoam, EIFS, EPS Insulation, EPS Packaging, EPP, Ice Boxes, Shapes, Sheets, Veg Boxes, Industrial
- **Configuration:** Grade, thickness (25-200mm), edge profile (shiplap/straight), surface (smooth/rough), quantity
- **3D Response:** Board updates geometry/material in real-time
- **360° Inspection:** Drag-to-rotate mode

### 3. Commercial Workflows (Frontend Only)
- **Shopping Cart:** Add/remove/update quantities, localStorage persistence
- **Request for Quotation:** Form with role, product, quantity, message → local draft + WhatsApp
- **No Backend:** All interactions client-side; forms prepare text drafts only

### 4. Technical Content
- **Specifications Tables:** Thermal, compressive, moisture, fire ratings (from PDFs)
- **Certifications:** ISO 9001, 14001, 45001, 50001, 17025, SASO, DCL, GRS, Saudi Made
- **Downloads:** MSDS, TDS, catalogues (PDF)
- **Projects:** Verified client projects (Aramco, NEOM, Roshn, SABIC, etc.)

### 5. Bilingual Experience
- **Languages:** English (LTR) + Arabic (RTL)
- **Fonts:** Manrope (EN) + IBM Plex Sans Arabic (AR) — self-hosted
- **Persistence:** localStorage + URL param
- **Mirrored:** Navigation, layouts, form fields

---

## Technical Requirements

| Requirement | Target |
|-------------|--------|
| **Performance** | 60 FPS on capable devices; graceful degradation |
| **Loading** | < 3s initial; progressive 3D model loading |
| **Accessibility** | WCAG 2.1 AA; keyboard nav; reduced motion; semantic HTML |
| **Browser Support** | Modern evergreen (Chrome, Firefox, Safari, Edge) |
| **Mobile** | Touch-friendly; simplified 3D; no scroll hijacking |
| **SEO** | Server-rendered HTML; meta tags; structured data; sitemap |

---

## Design System

### Colors (from SPF logo)
```css
--color-navy: #16306b;        /* Primary dark */
--color-accent: #1b8fd0;      /* Primary cyan */
--color-ink: #0e1a33;         /* Text */
--color-bg: #f3f1ec;          /* Background */
--color-card: #ffffff;        /* Surfaces */
--color-muted: #566074;       /* Secondary text */
--color-line: rgba(14,26,51,0.14);
```

### Typography
- **EN:** Manrope (400, 600, 800)
- **AR:** IBM Plex Sans Arabic (400, 600, 700)
- **Fluid scaling:** `clamp()` for all display text

### Glassmorphism
- `backdrop-filter: blur(10px)`
- Translucent backgrounds
- Subtle borders + shadows

### Motion Vocabulary
- **Micro:** 150-250ms (buttons, hover)
- **UI:** 250-450ms (transitions)
- **Content:** 500-800ms (reveals)
- **Cinematic:** 900-1600ms (major transitions)
- **Stagger:** 60-120ms

---

## Corporate Hierarchy (MANDATORY)

| Entity | Role | Never Confuse With |
|--------|------|-------------------|
| Yousef M. Al-Dossary & Sons Holding Group Co. | Holding group | — |
| Al-Sharq Polystyrene Factory Co. Ltd. (SPF) | Manufacturer | Holding group |
| STAYROMAX | Product brand (XPS) | SPF, Holding group |

**Rule:** Never identify SPF as the holding group. Never identify STAYROMAX as the factory.

---

## Verified Claims Only (ZERO INVENTION)

From official documents only:
- Established 1981 (some docs say 1995)
- Location: Second Industrial City, Dammam, Saudi Arabia
- European extrusion process technology
- Rigid closed-cell XPS insulation boards
- Integrated recovery/reprocessing of in-house scrap
- Exporting to 105 countries
- Certifications: ISO 9001, 14001, 45001, 50001, 17025, SASO, DCL, GRS, Saudi Made

**FORBIDDEN:** Invented prices, certifications, test results, capacities, testimonials, sustainability claims.

---

## Asset Sources

| Asset Type | Source |
|------------|--------|
| Product photography | `public/assets/images/` (blu, hordi, geofoam, eifs, eps, epp, ice, shapes, sheets, veg) |
| Factory photos | `public/assets/images/factory/` |
| Certifications | `public/assets/images/certs/` |
| Client logos | `public/assets/images/clients/` |
| Technical PDFs | `public/assets/docs/` |
| Fonts | `public/assets/fonts/` (Manrope + IBM Plex Sans Arabic) |
| 3D Model | `public/models/STAYROMAX-XPS-Board-Template.glb` |
| Design tokens | `packages/ui/design-tokens.css` |

---

## Success Metrics

- LCP < 2.5s, CLS < 0.1, FID < 100ms
- 60 FPS scroll animation on desktop
- No horizontal overflow at 320px+
- Arabic/English parity in all components
- Zero console errors