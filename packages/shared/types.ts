/**
 * STAYROMAX XPS — Shared TypeScript Types
 * Single source of truth for all type definitions.
 * Append-only — never remove or change existing types without coordination.
 * Owned by Codex agent.
 */

// ============================================
// BRANDED TYPES (Type Safety)
// ============================================

type Brand<T, B> = T & { __brand: B };
type ProductId = Brand<string, 'ProductId'>;
type VariantId = Brand<string, 'VariantId'>;
type CartId = Brand<string, 'CartId'>;
type QuoteId = Brand<string, 'QuoteId'>;
type UserId = Brand<string, 'UserId'>;

// ============================================
// PRODUCT CATALOG
// ============================================

export type ProductCategory =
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

export type ProductGrade =
  | 'XPS-300' | 'XPS-500' | 'XPS-700'
  | 'HORDI-STD'
  | 'GEOFOAM-LW'
  | 'EIFS-PREMIUM';

export type EdgeProfile = 'shiplap' | 'straight' | 'tongue-groove';
export type SurfaceFinish = 'smooth' | 'rough';
export type QuantityUnit = 'boards' | 'sqm';

export interface ProductSpecs {
  thermalConductivity: { value: number; unit: 'W/m·K'; standard: string };
  compressiveStrength: { value: number; unit: 'kPa'; standard: string };
  waterAbsorption: { value: number; unit: '%'; standard: string };
  vaporDiffusion: { value: number; unit: 'μ'; standard: string };
  fireRating: { value: string; standard: string };
  temperatureRange: { min: number; max: number; unit: '°C' };
  dimensions: {
    length: number;
    width: number;
    thicknesses: number[];
    unit: 'mm';
  };
}

export interface Product {
  id: ProductId;
  slug: string;
  category: ProductCategory;
  name: { en: string; ar: string };
  shortDescription: { en: string; ar: string };
  longDescription: { en: string; ar: string };
  heroImage: string;
  gallery: string[];
  grades: ProductGrade[];
  thicknesses: number[];
  edgeProfiles: EdgeProfile[];
  surfaceFinishes: SurfaceFinish[];
  dimensions: { length: number; width: number };
  specifications: ProductSpecs;
  applications: string[];
  certifications: string[];
  documents: DocumentRef[];
  isActive: boolean;
  sortOrder: number;
}

export interface DocumentRef {
  id: string;
  type: 'msds' | 'tds' | 'catalogue' | 'manual' | 'certificate';
  title: { en: string; ar: string };
  url: string;
  language: 'en' | 'ar' | 'both';
}

// ============================================
// PRODUCT CONFIGURATOR
// ============================================

export interface ProductConfig {
  productId: ProductId;
  grade: ProductGrade;
  thickness: number;
  edgeProfile: EdgeProfile;
  surfaceFinish: SurfaceFinish;
  dimensions: { length: number; width: number };
  quantity: number;
  unit: QuantityUnit;
}

export interface ConfigChangeEvent extends Event {
  detail: {
    config: ProductConfig;
    source: 'ui' | '3d';
  };
}

// ============================================
// SHOPPING CART
// ============================================

export interface CartItem {
  id: string;
  productId: ProductId;
  productName: { en: string; ar: string };
  variantId: VariantId;
  variantName: { en: string; ar: string };
  quantity: number;
  unitPrice?: number;
  currency: 'SAR';
  addedAt: string;
}

export interface CartState {
  items: CartItem[];
  updatedAt: string;
  version: number;
}

// ============================================
// QUOTE REQUEST
// ============================================

export type UserRole =
  | 'contractor'
  | 'consultant'
  | 'developer'
  | 'owner'
  | 'architect'
  | 'other';

export interface QuoteRequest {
  role: UserRole;
  name: string;
  company?: string;
  phone: string;
  email: string;
  product: ProductId;
  city?: string;
  quantity?: string;
  message?: string;
  lang: 'en' | 'ar';
  timestamp: string;
  userAgent: string;
  referrer: string;
}

export interface StoredQuote extends QuoteRequest {
  id: QuoteId;
  whatsappText: string;
}

// ============================================
// LOCALIZATION
// ============================================

export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface LocaleContent {
  lang: Locale;
  dir: Direction;

  nav: {
    products: string;
    solutions: string;
    export: string;
    projects: string;
    downloads: string;
    about: string;
    contact: string;
  };

  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaMeeting: string;
  };

  sections: Record<string, {
    headline: string;
    description?: string;
    cta?: string;
  }>;

  forms: {
    quote: {
      title: string;
      description: string;
      roleLabel: string;
      roles: Record<UserRole, string>;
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

  products: Record<ProductId, {
    name: string;
    shortDesc: string;
    longDesc: string;
    specs: Record<string, string>;
    applications: string[];
    documents: DocumentRef[];
  }>;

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

// ============================================
// 3D SCENE & ANIMATION
// ============================================

export interface BoardKeyframe {
  p: [number, number, number];
  r: [number, number, number];
  s: number | [number, number, number];
  c: string;
}

export interface ChapterKeyframe {
  g: {
    x: number;
    y: number;
    s: number;
    rx: number;
    ry: number;
  };
  b: BoardKeyframe[];
}

export interface SceneConfig {
  camera: { fov: number; near: number; far: number; position: [number, number, number] };
  renderer: {
    antialias: boolean;
    alpha: boolean;
    preserveDrawingBuffer: boolean;
    powerPreference: 'high-performance' | 'low-power' | 'default';
    maxDpr: number;
  };
  animation: {
    lerpFactor: number;
    idleRotationSpeed: number;
    idleRotationAmplitude: number;
    reducedMotionLerp: number;
  };
  performance: {
    offscreenSuspend: boolean;
    contextLossRecovery: boolean;
  };
}

// ============================================
// ANALYTICS
// ============================================

export interface AnalyticsEvent {
  event: string;
  params: Record<string, unknown>;
  timestamp: string;
  sessionId: string;
  userId?: string;
}

export type AnalyticsEventName =
  | 'nav_click'
  | 'model_rotate'
  | 'model_inspect'
  | 'chapter_complete'
  | 'config_change'
  | 'config_add_to_cart'
  | 'config_request_quote'
  | 'quote_submit'
  | 'contact_submit'
  | 'cart_add'
  | 'cart_update'
  | 'cart_remove'
  | 'document_download'
  | 'language_switch'
  | 'webgl_error'
  | 'model_load_time';

// ============================================
// ERROR CODES (Future Backend)
// ============================================

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE';

export interface ApiError {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}