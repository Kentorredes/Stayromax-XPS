# STAYROMAX XPS — API Contracts & Data Structures

> **Note:** This is a **static website with no backend**. "API contracts" here define:
> 1. **Form data structures** — for quote/cart forms (localStorage + WhatsApp)
> 2. **3D scene configuration** — product configurator state
> 3. **Localization schema** — EN/AR content structure
> 4. **Future backend integration points** — where APIs would connect

---

## 1. Form Data Structures

### Quote Request Form (`quote.html`)
```typescript
interface QuoteRequest {
  // User role (required)
  role: 'contractor' | 'consultant' | 'developer' | 'owner' | 'architect' | 'other';

  // Contact info (required)
  name: string;           // 2-100 chars
  company: string;        // 0-100 chars
  phone: string;          // 8-20 chars, Saudi format preferred
  email: string;          // Valid email

  // Product selection (required)
  product: ProductId;     // From product catalog

  // Optional details
  city: string;           // Saudi city
  quantity: string;       // Free text (e.g., "5000 m²" or "200 boards")
  message: string;        // 0-2000 chars

  // Metadata (auto-filled)
  lang: 'en' | 'ar';      // Current language
  timestamp: string;      // ISO 8601
  userAgent: string;      // Browser info
  referrer: string;       // Page referrer
}
```

**Submission Flow:**
1. Validate client-side
2. Store in `localStorage` (`stayromax_quotes` array)
3. Generate WhatsApp message with formatted text
4. Open `https://wa.me/966508886726?text=<encoded>`
5. Show success toast (local only)

**WhatsApp Message Format:**
```
New Quote Request — STAYROMAX XPS

Role: Contractor
Name: Ahmed Al-Rashid
Company: Al-Rashid Contracting
Phone: +966 50 123 4567
Email: ahmed@example.com
Product: XPS Insulation Board 50mm
City: Riyadh
Quantity: 5000 m²
Message: Need delivery schedule for Q2 project

Lang: EN
Time: 2026-12-08T10:30:00Z
```

---

### Contact Form (`contact.html`)
```typescript
interface ContactRequest {
  role: 'general' | 'sales' | 'technical' | 'careers' | 'media';
  name: string;
  company?: string;
  phone?: string;
  email: string;
  subject: string;
  message: string;
  lang: 'en' | 'ar';
  timestamp: string;
}
```

**Submission:** Same WhatsApp flow with different number routing.

---

### Newsletter Signup (if added)
```typescript
interface NewsletterSignup {
  email: string;
  lang: 'en' | 'ar';
  source: 'footer' | 'popup' | 'quote-form';
  timestamp: string;
}
```

---

## 2. Shopping Cart (`cart.html`)

### Cart Item
```typescript
interface CartItem {
  id: string;                 // UUID v4
  productId: ProductId;       // From catalog
  productName: string;        // Snapshot
  variantId: string;          // Specific configuration
  variantName: string;        // Snapshot
  quantity: number;           // 1-999
  unitPrice?: number;         // SAR (if available)
  currency: 'SAR';
  addedAt: string;            // ISO 8601
}
```

### Cart State
```typescript
interface CartState {
  items: CartItem[];
  updatedAt: string;
  version: number;            // For conflict resolution
}
```

**Storage:** `localStorage.stayromax_cart` (JSON)

**Operations:**
- `add(item)` → upsert by variantId
- `update(id, quantity)` → 0 removes item
- `remove(id)` → delete
- `clear()` → empty array
- `getTotal()` → sum (if prices available)

---

## 3. Product Configurator (`product.html`)

### Configuration State
```typescript
interface ProductConfig {
  productId: ProductId;
  grade: 'XPS-300' | 'XPS-500' | 'XPS-700' | 'HORDI' | 'GEOFOAM' | 'EIFS';
  thickness: number;          // mm (25-200, step 5)
  edgeProfile: 'shiplap' | 'straight' | 'tongue-groove';
  surfaceFinish: 'smooth' | 'rough';
  dimensions: {
    length: number;           // mm (default 1250)
    width: number;            // mm (default 600)
  };
  quantity: number;           // Boards or m²
  unit: 'boards' | 'sqm';
}
```

### 3D Sync Events
```typescript
// Dispatched when config changes
window.dispatchEvent(new CustomEvent('stayromax:config-change', {
  detail: { config: ProductConfig, source: 'ui' | '3d' }
}));

// 3D scene listens and updates geometry/material
// UI listens for 3D interactions (e.g., click thickness preset)
```

### Configuration Persistence
```typescript
// Saved per product in localStorage
localStorage.setItem(`stayromax:config:${productId}`, JSON.stringify(config));

// Restored on page load
const saved = localStorage.getItem(`stayromax:config:${productId}`);
```

---

## 4. 3D Scene Configuration

### Scene Parameters (from `scene.js`)
```typescript
interface SceneConfig {
  // Camera
  camera: {
    fov: 45;
    near: 0.1;
    far: 100;
    position: [0, 1.5, 5];
  };

  // Renderer
  renderer: {
    antialias: true;
    alpha: true;
    preserveDrawingBuffer: false;
    powerPreference: 'high-performance';
    dpr: Math.min(window.devicePixelRatio, 2);  // Cap at 2x
  };

  // Animation
  animation: {
    lerpFactor: 0.07;           // Scroll smoothing
    idleRotationSpeed: 0.35;    // Radians/sec
    idleRotationAmplitude: 0.12; // Radians
    reducedMotionLerp: 1;       // Instant for reduced motion
  };

  // Performance
  performance: {
    maxDpr: 2;
    offscreenSuspend: true;     // Pause when tab hidden
    contextLossRecovery: true;
  };
}
```

### Keyframe Structure (Chapter Animation)
```typescript
interface ChapterKeyframe {
  // Global camera/root transform
  g: {
    x: number;      // Horizontal position
    y: number;      // Vertical position
    s: number;      // Scale
    rx: number;     // Rotation X (radians)
    ry: number;     // Rotation Y (radians)
  };

  // Per-board transforms (array length = board count)
  b: BoardKeyframe[];
}

interface BoardKeyframe {
  p: [number, number, number];  // Position x, y, z
  r: [number, number, number];  // Rotation x, y, z (radians)
  s: number | [number, number, number];  // Scale (uniform or xyz)
  c: string;                    // Color hex (e.g., '#1b8fd0')
}
```

### Chapter Definitions (9 chapters)
```typescript
const CHAPTERS = [
  { id: 0, name: 'hero',        scrollStart: 0.00, scrollEnd: 0.12 },
  { id: 1, name: 'intro',       scrollStart: 0.12, scrollEnd: 0.24 },
  { id: 2, name: 'engineering', scrollStart: 0.24, scrollEnd: 0.36 },
  { id: 3, name: 'cellular',    scrollStart: 0.36, scrollEnd: 0.48 },
  { id: 4, name: 'edges',       scrollStart: 0.48, scrollEnd: 0.60 },
  { id: 5, name: 'applications',scrollStart: 0.60, scrollEnd: 0.72 },
  { id: 6, name: 'configurator',scrollStart: 0.72, scrollEnd: 0.86 },
  { id: 7, name: 'manufacturing',scrollStart: 0.86, scrollEnd: 0.95 },
  { id: 8, name: 'cta',         scrollStart: 0.95, scrollEnd: 1.00 },
];
```

---

## 5. Localization Schema

### Content Structure
```typescript
interface LocaleContent {
  lang: 'en' | 'ar';
  dir: 'ltr' | 'rtl';

  // Navigation
  nav: {
    products: string;
    solutions: string;
    export: string;
    projects: string;
    downloads: string;
    about: string;
    contact: string;
  };

  // Hero
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaMeeting: string;
  };

  // Sections (repeated pattern)
  sections: Record<string, {
    headline: string;
    description?: string;
    cta?: string;
  }>;

  // Forms
  forms: {
    quote: {
      title: string;
      description: string;
      roleLabel: string;
      roles: Record<string, string>;
      nameLabel: string;
      companyLabel: string;
      phoneLabel: string;
      emailLabel: string;
      productLabel: string;
      cityLabel: string;
      qtyLabel: string;
      messageLabel: string;
      privacyText: string;
      submitLabel: string;
      successMessage: string;
    };
  };

  // Products (catalog)
  products: Record<ProductId, {
    name: string;
    shortDesc: string;
    longDesc: string;
    specs: Record<string, string>;
    applications: string[];
    documents: DocumentRef[];
  }>;

  // UI strings
  ui: {
    loading: string;
    error: string;
    retry: string;
    close: string;
    next: string;
    previous: string;
    viewAll: string;
    learnMore: string;
    download: string;
    whatsapp: string;
    language: { en: 'English'; ar: 'العربية' };
  };
}
```

### Language Switching
```typescript
// Stored in localStorage
localStorage.setItem('stx-lang', 'en' | 'ar');

// Also via URL param
?lang=en  |  ?lang=ar

// Priority: URL param > localStorage > browser default > 'en'
```

### RTL CSS Hook
```css
html[lang="ar"] { direction: rtl; }
html[lang="en"] { direction: ltr; }

/* Use logical properties everywhere */
/* margin-inline-start, padding-inline-end, etc. */
```

---

## 6. Product Catalog Data

### Product Definition
```typescript
interface Product {
  id: ProductId;
  slug: string;
  category: ProductCategory;
  name: { en: string; ar: string };
  shortDescription: { en: string; ar: string };
  longDescription: { en: string; ar: string };
  heroImage: string;           // WebP path
  gallery: string[];           // WebP paths
  grades: Grade[];             // Available grades
  thicknesses: number[];       // mm
  edgeProfiles: EdgeProfile[];
  surfaceFinishes: SurfaceFinish[];
  dimensions: {
    length: number;            // mm
    width: number;             // mm
  };
  specifications: SpecTable;
  applications: ApplicationId[];
  certifications: CertId[];
  documents: DocumentRef[];
  isActive: boolean;
  sortOrder: number;
}

type ProductCategory =
  | 'xps-boards'
  | 'hordi'
  | 'geofoam'
  | 'eifs'
  | 'eps-insulation'
  | 'eps-packaging'
  | 'epp'
  | 'ice-boxes'
  | 'shapes'
  | 'sheets'
  | 'veg-boxes'
  | 'industrial';

type Grade = 'XPS-300' | 'XPS-500' | 'XPS-700' | 'HORDI-STD' | 'GEOFOAM-LW' | 'EIFS-PREMIUM';
type EdgeProfile = 'shiplap' | 'straight' | 'tongue-groove';
type SurfaceFinish = 'smooth' | 'rough';
```

### Specification Table
```typescript
interface SpecTable {
  thermalConductivity: { value: number; unit: 'W/m·K'; standard: string };
  compressiveStrength: { value: number; unit: 'kPa'; standard: string };
  waterAbsorption: { value: number; unit: '%'; standard: string };
  vaporDiffusion: { value: number; unit: 'μ'; standard: string };
  fireRating: { value: string; standard: string };
  temperatureRange: { min: number; max: number; unit: '°C' };
  dimensions: { length: number; width: number; thicknesses: number[]; unit: 'mm' };
}
```

---

## 7. Future Backend Integration Points

> These are **documented for future development** — not currently implemented.

### Authentication
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
GET    /api/v1/auth/me
```

### Quotes (Backend)
```
POST   /api/v1/quotes              # Submit quote (replaces WhatsApp)
GET    /api/v1/quotes              # List user quotes (auth)
GET    /api/v1/quotes/:id          # Get quote details
PATCH  /api/v1/quotes/:id/status   # Update status (admin)
```

### Cart/Orders (Backend)
```
GET    /api/v1/cart                # Get cart (sync across devices)
POST   /api/v1/cart/items          # Add item
PATCH  /api/v1/cart/items/:id      # Update quantity
DELETE /api/v1/cart/items/:id      # Remove item
DELETE /api/v1/cart                # Clear cart

POST   /api/v1/checkout/session    # Create Stripe/Tabby session
GET    /api/v1/orders              # Order history
GET    /api/v1/orders/:id          # Order details
POST   /api/v1/orders/:id/warranty # Register warranty
```

### Products (CMS)
```
GET    /api/v1/products            # List with filters
GET    /api/v1/products/:slug      # Single product
GET    /api/v1/products/:slug/variants
GET    /api/v1/categories
GET    /api/v1/specifications/:productId
```

### Assets
```
GET    /api/v1/assets/images       # Signed URLs for uploads
POST   /api/v1/assets/upload       # Upload product/factory images
GET    /api/v1/assets/documents    # Technical PDFs
```

### Webhooks
```
POST   /webhooks/stripe            # Payment events
POST   /webhooks/email             # Email delivery events
```

---

## 8. Analytics Events (Client-Side)

```typescript
// GA4 / Custom analytics events
interface AnalyticsEvent {
  event: string;
  params: Record<string, unknown>;
  timestamp: string;
  sessionId: string;
  userId?: string;        // If authenticated
}

const EVENTS = {
  // Navigation
  'nav_click': { item: string; location: 'header' | 'footer' | 'mobile' },

  // 3D Interaction
  'model_rotate': { chapter: number; method: 'drag' | 'auto' },
  'model_inspect': { mode: '360' | 'macro' | 'cutaway' },
  'chapter_complete': { chapter: number; direction: 'forward' | 'backward' },

  // Configurator
  'config_change': { productId: string; field: string; value: unknown },
  'config_add_to_cart': { productId: string; config: ProductConfig },
  'config_request_quote': { productId: string; config: ProductConfig },

  // Forms
  'quote_submit': { productId: string; role: string },
  'contact_submit': { type: string },

  // Cart
  'cart_add': { productId: string; quantity: number },
  'cart_update': { itemId: string; quantity: number },
  'cart_remove': { itemId: string },

  // Downloads
  'document_download': { docId: string; type: 'msds' | 'tds' | 'catalogue' },

  // Language
  'language_switch': { from: 'en' | 'ar'; to: 'en' | 'ar' },

  // Performance
  'webgl_error': { error: string; context: string },
  'model_load_time': { durationMs: number; model: string },
};
```

---

## 9. Error Codes (Future Backend)

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `UNAUTHORIZED` | 401 | Missing/invalid token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate resource |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Maintenance mode |

---

## 10. Versioning

| Contract | Version | Last Updated |
|----------|---------|--------------|
| Quote Form | 1.0 | 2026-12-08 |
| Cart State | 1.0 | 2026-12-08 |
| Product Config | 1.0 | 2026-12-08 |
| 3D Keyframes | 1.0 | 2026-12-08 |
| Localization | 1.0 | 2026-12-08 |
| Product Catalog | 1.0 | 2026-12-08 |

**Breaking changes** require version bump and agent coordination via `AGENTS.md`.