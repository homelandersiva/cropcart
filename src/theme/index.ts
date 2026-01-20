/**
 * Theme Configuration for CropKart
 * Premium Modern Design System with Dark Mode Support
 */

// ============================================================================
// COLOR PALETTE - Premium Fresh Farm Theme
// ============================================================================
const Colors = {
  // Primary Green Palette - Refined for premium feel
  primary: {
    50: '#E8F5E9',
    100: '#C8E6C9',
    200: '#A5D6A7',
    300: '#81C784',
    400: '#66BB6A',
    500: '#22C55E', // Modern vibrant green
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
  },

  // Secondary colors - Warm amber accent
  secondary: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B', // Premium amber
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },

  // Neutral colors - Refined gray palette
  neutral: {
    50: '#FAFAFA',
    100: '#F4F4F5',
    200: '#E4E4E7',
    300: '#D4D4D8',
    400: '#A1A1AA',
    500: '#71717A',
    600: '#52525B',
    700: '#3F3F46',
    800: '#27272A',
    900: '#18181B',
  },

  // Semantic colors - Modern vibrant palette
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Background colors - Clean and modern
  background: {
    primary: '#FFFFFF',
    secondary: '#F8FAFC',
    tertiary: '#F0FDF4',
    elevated: '#FFFFFF',
  },

  // Text colors - High contrast for accessibility
  text: {
    primary: '#0F172A',
    secondary: '#475569',
    tertiary: '#94A3B8',
    inverse: '#FFFFFF',
    link: '#16A34A',
    muted: '#CBD5E1',
  },

  // Border colors - Subtle and refined
  border: {
    light: '#E2E8F0',
    medium: '#CBD5E1',
    dark: '#94A3B8',
    focus: '#22C55E',
  },

  // Status colors for orders
  status: {
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    processing: '#8B5CF6',
    shipped: '#06B6D4',
    delivered: '#10B981',
    cancelled: '#EF4444',
  },

  // Additional colors
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15, 23, 42, 0.5)',
  disabled: '#E2E8F0',
  textMuted: '#94A3B8',
  primaryLight: '#DCFCE7',
  backgroundSecondary: '#F8FAFC',
  textSecondary: '#64748B',

  // Gradient stops
  gradientStart: '#22C55E',
  gradientEnd: '#16A34A',
};

// ============================================================================
// TYPOGRAPHY - Premium Modern Font System
// ============================================================================
const Typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.25,
    wider: 0.5,
  },
};

// ============================================================================
// SPACING - Refined 8px Grid System
// ============================================================================
const Spacing = {
  '2xs': 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
};

// ============================================================================
// BORDER RADIUS - Modern Rounded Design
// ============================================================================
const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  full: 9999,
  round: 9999,
  large: 16,
};

// ============================================================================
// SHADOWS - Soft Premium Shadows
// ============================================================================
const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  xl: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    elevation: 12,
  },
  '2xl': {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 16,
  },
  // Colored shadows for buttons
  primary: {
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  small: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  medium: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
};

// ============================================================================
// COMPONENT STYLES - Modern UI Components
// ============================================================================
const ComponentStyles = {
  // Premium Card styles
  card: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.lg,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  cardElevated: {
    backgroundColor: Colors.background.elevated,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.lg,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  cardOutlined: {
    backgroundColor: Colors.background.primary,
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  
  // Modern Button styles
  button: {
    primary: {
      backgroundColor: Colors.primary[500],
      borderRadius: BorderRadius.xl,
      paddingVertical: Spacing.md + 2,
      paddingHorizontal: Spacing.xl,
      minHeight: 52,
    },
    secondary: {
      backgroundColor: Colors.primary[50],
      borderRadius: BorderRadius.xl,
      paddingVertical: Spacing.md + 2,
      paddingHorizontal: Spacing.xl,
      minHeight: 52,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: Colors.primary[500],
      borderRadius: BorderRadius.xl,
      paddingVertical: Spacing.md + 2,
      paddingHorizontal: Spacing.xl,
      minHeight: 52,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderRadius: BorderRadius.xl,
      paddingVertical: Spacing.md + 2,
      paddingHorizontal: Spacing.xl,
      minHeight: 52,
    },
    disabled: {
      backgroundColor: Colors.neutral[100],
      borderRadius: BorderRadius.xl,
      paddingVertical: Spacing.md + 2,
      paddingHorizontal: Spacing.xl,
      minHeight: 52,
    },
  },

  // Modern Input styles
  input: {
    backgroundColor: Colors.background.secondary,
    borderWidth: 1.5,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.fontSize.base,
    minHeight: 52,
  },
  inputFocused: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.background.primary,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorLight,
  },

  // Modern Badge styles
  badge: {
    paddingVertical: Spacing.xs + 1,
    paddingHorizontal: Spacing.sm + 2,
    borderRadius: BorderRadius.full,
    fontSize: Typography.fontSize.xs,
  },

  // Section header
  sectionHeader: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    letterSpacing: Typography.letterSpacing.tight,
  },
};

// ============================================================================
// GRADIENTS - Premium Gradient Configurations
// ============================================================================
const Gradients = {
  primary: ['#22C55E', '#16A34A', '#15803D'],
  primarySoft: ['#DCFCE7', '#BBF7D0', '#86EFAC'],
  header: ['#22C55E', '#16A34A'],
  headerDark: ['#15803D', '#166534'],
  card: ['#FFFFFF', '#F8FAFC'],
  cardAccent: ['#F0FDF4', '#DCFCE7'],
  sunset: ['#F59E0B', '#D97706'],
  ocean: ['#3B82F6', '#1D4ED8'],
};

// ============================================================================
// ANIMATION - Smooth Animation Durations
// ============================================================================
const Animation = {
  instant: 100,
  fast: 150,
  normal: 250,
  slow: 400,
  slower: 600,
  // Easing curves
  easeInOut: 'ease-in-out',
  easeOut: 'ease-out',
  easeIn: 'ease-in',
  spring: 'spring',
};

// ============================================================================
// LAYOUT CONSTANTS
// ============================================================================
const Layout = {
  screenPadding: Spacing.lg,
  cardGap: Spacing.md,
  inputGap: Spacing.base,
  sectionGap: Spacing.xl,
  headerHeight: 56,
  tabBarHeight: 64,
  bottomSheetRadius: BorderRadius['3xl'],
};

// ============================================================================
// THEME OBJECT - Easy Import
// ============================================================================
const theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
  componentStyles: ComponentStyles,
  gradients: Gradients,
  animation: Animation,
  layout: Layout,
};

// Export all constants
export { Colors, Typography, Spacing, BorderRadius, Shadows, ComponentStyles, Gradients, Animation, Layout };
export default theme;
