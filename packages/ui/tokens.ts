/**
 * STAYROMAX Design Tokens
 * Single source of truth for all design values.
 * DO NOT EDIT — changes must go through DESIGN_SYSTEM.md first.
 * Owned exclusively by Claude agent.
 */

// Colors
export const colors = {
  // Primary
  charcoal: '#1A1A1A',
  graphite: '#2D2D2D',
  slate: '#4A4A4A',
  pearl: '#F5F5F5',
  white: '#FFFFFF',

  // Accent
  sage: '#6B8E6B',
  'sage-light': '#E8F0E8',
  'warm-sand': '#D4C4B0',

  // Semantic
  success: '#2E7D32',
  warning: '#F57F17',
  error: '#C62828',
  info: '#1565C0',

  // Aliases for semantic usage
  text: {
    primary: '#1A1A1A',
    secondary: '#2D2D2D',
    muted: '#4A4A4A',
    inverse: '#FFFFFF',
  },
  background: {
    primary: '#FFFFFF',
    secondary: '#F5F5F5',
    tertiary: '#E8F0E8',
  },
  border: {
    light: '#F5F5F5',
    default: '#D4C4B0',
    focus: '#6B8E6B',
  },
  button: {
    primary: {
      bg: '#6B8E6B',
      text: '#FFFFFF',
      hover: '#5A7A5A',
    },
    secondary: {
      bg: 'transparent',
      text: '#1A1A1A',
      border: '#4A4A4A',
      hover: '#F5F5F5',
    },
    ghost: {
      bg: 'transparent',
      text: '#1A1A1A',
      hover: '#F5F5F5',
    },
  },
} as const;

// Typography
export const typography = {
  fontFamily: {
    heading: '"Adobe Clean", system-ui, sans-serif',
    body: '"Adobe Clean Variable", system-ui, sans-serif',
    mono: '"Source Code Pro", monospace',
  },
  fontSize: {
    'display-xl': '3rem',      // 48px
    'display-lg': '2.25rem',   // 36px
    'display-md': '1.75rem',   // 28px
    'heading-lg': '1.5rem',    // 24px
    'heading-md': '1.25rem',   // 20px
    'heading-sm': '1.125rem',  // 18px
    'body-lg': '1.125rem',     // 18px
    'body-md': '1rem',         // 16px
    'body-sm': '0.875rem',     // 14px
    caption: '0.75rem',        // 12px
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeight: {
    tight: 1.1,
    snug: 1.2,
    normal: 1.3,
    relaxed: 1.5,
    loose: 1.6,
  },
} as const;

// Spacing
export const spacing = {
  0: '0',
  1: '0.25rem',   // 4px
  2: '0.5rem',    // 8px
  3: '0.75rem',   // 12px
  4: '1rem',      // 16px
  5: '1.5rem',    // 24px
  6: '2rem',      // 32px
  7: '3rem',      // 48px
  8: '4rem',      // 64px
} as const;

// Border Radius
export const borderRadius = {
  none: '0',
  sm: '0.25rem',   // 4px
  md: '0.5rem',    // 8px
  lg: '0.75rem',   // 12px
  full: '9999px',
} as const;

// Shadows
export const shadows = {
  sm: '0 1px 2px rgba(0,0,0,0.05)',
  md: '0 4px 6px rgba(0,0,0,0.07)',
  lg: '0 10px 15px rgba(0,0,0,0.1)',
  xl: '0 20px 25px rgba(0,0,0,0.15)',
} as const;

// Breakpoints
export const breakpoints = {
  mobile: '640px',
  tablet: '1024px',
  desktop: '1280px',
} as const;

// Z-index
export const zIndex = {
  dropdown: 100,
  sticky: 200,
  modal: 300,
  popover: 400,
  toast: 500,
} as const;

// Transitions
export const transitions = {
  fast: '150ms ease',
  normal: '200ms ease',
  slow: '300ms ease',
} as const;

// Export all as single design system object
export const designSystem = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  breakpoints,
  zIndex,
  transitions,
} as const;

export type DesignSystem = typeof designSystem;