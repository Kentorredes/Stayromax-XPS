# STAYROMAX Design System

## Colors

### Primary
| Name | Hex | Usage |
|------|-----|-------|
| `charcoal` | `#1A1A1A` | Primary text, headers |
| `graphite` | `#2D2D2D` | Secondary text |
| `slate` | `#4A4A4A` | Muted text, borders |
| `pearl` | `#F5F5F5` | Backgrounds, cards |
| `white` | `#FFFFFF` | Primary background |

### Accent
| Name | Hex | Usage |
|------|-----|-------|
| `sage` | `#6B8E6B` | Primary CTA, links (hover) |
| `sage-light` | `#E8F0E8` | CTA backgrounds, badges |
| `warm-sand` | `#D4C4B0` | Secondary accent, dividers |

### Semantic
| Name | Hex | Usage |
|------|-----|-------|
| `success` | `#2E7D32` | Success states |
| `warning` | `#F57F17` | Warnings |
| `error` | `#C62828` | Errors |
| `info` | `#1565C0` | Info states |

## Typography

### Font Families
```css
--font-heading: "Adobe Clean", system-ui, sans-serif;
--font-body: "Adobe Clean Variable", system-ui, sans-serif;
--font-mono: "Source Code Pro", monospace;
```
*Adobe Fonts: Adobe Clean (heading/body), Source Code Pro (mono)*

### Scale
| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `display-xl` | 48px / 3rem | 1.1 | 700 | Hero headlines |
| `display-lg` | 36px / 2.25rem | 1.2 | 700 | Page titles |
| `display-md` | 28px / 1.75rem | 1.3 | 600 | Section headers |
| `heading-lg` | 24px / 1.5rem | 1.3 | 600 | Card titles |
| `heading-md` | 20px / 1.25rem | 1.4 | 600 | Subsections |
| `heading-sm` | 18px / 1.125rem | 1.4 | 500 | Small headers |
| `body-lg` | 18px / 1.125rem | 1.6 | 400 | Lead paragraphs |
| `body-md` | 16px / 1rem | 1.6 | 400 | Body text |
| `body-sm` | 14px / 0.875rem | 1.5 | 400 | Captions, meta |
| `caption` | 12px / 0.75rem | 1.4 | 400 | Legal, footnotes |

## Spacing Scale
| Token | Value | Usage |
|-------|-------|-------|
| `space-0` | 0 | Reset |
| `space-1` | 4px | Tight gaps |
| `space-2` | 8px | Default gap |
| `space-3` | 12px | Component padding |
| `space-4` | 16px | Card padding |
| `space-5` | 24px | Section gaps |
| `space-6` | 32px | Large sections |
| `space-7` | 48px | Page margins |
| `space-8` | 64px | Hero sections |

## Border Radius
| Token | Value |
|-------|-------|
| `radius-none` | 0 |
| `radius-sm` | 4px |
| `radius-md` | 8px |
| `radius-lg` | 12px |
| `radius-full` | 9999px |

## Shadows
| Token | Value |
|-------|-------|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.07)` |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` |
| `shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` |

## Component Specs

### Button
- **Primary:** `sage` background, `white` text, `radius-md`, `space-3` x `space-5` padding
- **Secondary:** `transparent` background, `charcoal` text, `1px solid slate` border
- **Ghost:** `transparent`, `charcoal` text, no border
- **Disabled:** `slate` background, `pearl` text
- **Height:** 44px minimum (touch target)

### Input
- **Height:** 44px
- **Padding:** `space-3` horizontal
- **Border:** `1px solid slate`, focus: `2px solid sage`
- **Radius:** `radius-md`
- **Label:** `body-sm`, `graphite`, above input

### Card
- **Background:** `white`
- **Border:** `1px solid pearl`
- **Radius:** `radius-lg`
- **Padding:** `space-5`
- **Shadow:** `shadow-sm` (hover: `shadow-md`)

## Breakpoints
| Name | Width |
|------|-------|
| `mobile` | < 640px |
| `tablet` | 640px - 1023px |
| `desktop` | 1024px - 1279px |
| `wide` | ≥ 1280px |

## RTL Support
- All components must support RTL
- Logical properties: `margin-inline-start`, `padding-inline-end`
- Test Arabic content in all components