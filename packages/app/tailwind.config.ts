import type { Config } from 'tailwindcss';
import { designSystem } from '@stayromax/ui/tokens';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary
        charcoal: designSystem.colors.charcoal,
        graphite: designSystem.colors.graphite,
        slate: designSystem.colors.slate,
        pearl: designSystem.colors.pearl,
        // Accent
        sage: designSystem.colors.sage,
        'sage-light': designSystem.colors['sage-light'],
        'warm-sand': designSystem.colors['warm-sand'],
        // Semantic
        success: designSystem.colors.success,
        warning: designSystem.colors.warning,
        error: designSystem.colors.error,
        info: designSystem.colors.info,
        // Aliases
        text: designSystem.colors.text,
        background: designSystem.colors.background,
        border: designSystem.colors.border,
        button: designSystem.colors.button,
      },
      fontFamily: {
        heading: [designSystem.typography.fontFamily.heading],
        body: [designSystem.typography.fontFamily.body],
        mono: [designSystem.typography.fontFamily.mono],
      },
      fontSize: designSystem.typography.fontSize,
      fontWeight: designSystem.typography.fontWeight,
      lineHeight: designSystem.typography.lineHeight,
      spacing: designSystem.spacing,
      borderRadius: designSystem.borderRadius,
      boxShadow: designSystem.shadows,
      screens: {
        mobile: designSystem.breakpoints.mobile,
        tablet: designSystem.breakpoints.tablet,
        desktop: designSystem.breakpoints.desktop,
      },
      zIndex: designSystem.zIndex,
      transitionDuration: {
        fast: '150ms',
        normal: '200ms',
        slow: '300ms',
      },
      transitionTimingFunction: {
        ease: 'ease',
      },
    },
  },
  plugins: [],
};

export default config;