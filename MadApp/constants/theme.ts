// Color scales with main, light, dark, and text variants
export const colors = {
  primary: {
    50: '#FEF7F4',
    100: '#FCD7CA',
    200: '#FAB8A0',
    300: '#F69976',
    400: '#F47A5C',
    500: '#F15B3F',
    600: '#D94834',
    700: '#BC3729',
    800: '#8B2617',
    900: '#5E1A0F',
    main: '#F15B3F',
    light: '#F69976',
    dark: '#D94834',
    text: '#FFFFFF',
  },
  secondary: {
    50: '#F4F7F5',
    100: '#D6E4DC',
    200: '#B8D1C4',
    300: '#94C0A8',
    400: '#70AE8C',
    500: '#5A9F7D',
    600: '#4A846B',
    700: '#39695A',
    800: '#2A4E44',
    900: '#1C332E',
    main: '#5A9F7D',
    light: '#94C0A8',
    dark: '#4A846B',
    text: '#FFFFFF',
  },
  neutral: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  semantic: {
    success: {
      main: '#10B981',
      light: '#6EE7B7',
      dark: '#059669',
      text: '#FFFFFF',
    },
    error: {
      main: '#EF4444',
      light: '#FCA5A5',
      dark: '#DC2626',
      text: '#FFFFFF',
    },
    warning: {
      main: '#F59E0B',
      light: '#FCD34D',
      dark: '#D97706',
      text: '#FFFFFF',
    },
    info: {
      main: '#3B82F6',
      light: '#93C5FD',
      dark: '#1D4ED8',
      text: '#FFFFFF',
    },
  },
} as const;

// Typography system
export const typography = {
  sizes: {
    xs: 12,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 28,
    '3xl': 34,
  } as const,
  lineHeights: {
    xs: 16,
    sm: 18,
    base: 20,
    md: 22,
    lg: 26,
    xl: 30,
    '2xl': 36,
    '3xl': 42,
  } as const,
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  } as const,
} as const;

// Spacing system (4px base unit)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

// Border radius system
export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

// Shadows (React Native compatible with elevation for Android)
export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;

// Complete theme export
export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
} as const;

// TypeScript type definitions
export type ColorScale = typeof colors.primary;
export type SemanticColor = typeof colors.semantic.success;
export type ThemeSizes = keyof typeof typography.sizes;
export type ThemeWeights = keyof typeof typography.weights;
export type ThemeSpacing = keyof typeof spacing;
export type ThemeBorderRadius = keyof typeof borderRadius;
export type ThemeShadow = keyof typeof shadows;

export type ThemeColors = typeof colors;
export type ThemeTypography = typeof typography;
export type Theme = typeof theme;

// Utility type for accessing color values
export type ColorValue = string & {};
