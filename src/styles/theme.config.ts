/**
 * ECOMMIND Theme Configuration
 * Helper para acessar tokens de design
 */

export const tokens = {
  color: {
    primary: {
      950: 'var(--color-primary-950)',
      900: 'var(--color-primary-900)',
      800: 'var(--color-primary-800)',
      700: 'var(--color-primary-700)',
      600: 'var(--color-primary-600)',
      500: 'var(--color-primary-500)',
      400: 'var(--color-primary-400)'
    },
    accent: {
      500: 'var(--color-accent-500)'
    },
    surface: 'var(--color-surface)',
    surface2: 'var(--color-surface-2)',
    text: 'var(--color-on-surface)',
    muted: 'var(--color-on-muted)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    error: 'var(--color-error)',
    white: 'var(--white)'
  },
  radius: {
    xl: 'var(--radius-xl)',
    '2xl': 'var(--radius-2xl)'
  },
  shadow: {
    soft: 'var(--shadow-soft)',
    glow: 'var(--shadow-glow)'
  },
  spacing: {
    xs: 'var(--spacing-xs)',
    sm: 'var(--spacing-sm)',
    md: 'var(--spacing-md)',
    lg: 'var(--spacing-lg)',
    xl: 'var(--spacing-xl)',
    '2xl': 'var(--spacing-2xl)',
    '3xl': 'var(--spacing-3xl)',
    '4xl': 'var(--spacing-4xl)'
  },
  fontSize: {
    xs: 'var(--font-size-xs)',
    sm: 'var(--font-size-sm)',
    base: 'var(--font-size-base)',
    md: 'var(--font-size-md)',
    lg: 'var(--font-size-lg)',
    xl: 'var(--font-size-xl)',
    '2xl': 'var(--font-size-2xl)',
    '3xl': 'var(--font-size-3xl)',
    '4xl': 'var(--font-size-4xl)',
    '5xl': 'var(--font-size-5xl)'
  },
  fontFamily: 'var(--font-family)',
  transition: {
    fast: 'var(--transition-fast)',
    base: 'var(--transition-base)',
    slow: 'var(--transition-slow)'
  },
  zIndex: {
    dropdown: 'var(--z-dropdown)',
    sticky: 'var(--z-sticky)',
    fixed: 'var(--z-fixed)',
    modalBackdrop: 'var(--z-modal-backdrop)',
    modal: 'var(--z-modal)',
    popover: 'var(--z-popover)',
    tooltip: 'var(--z-tooltip)',
    toast: 'var(--z-toast)'
  }
};

/**
 * Helper para acessar tokens via path string
 * @param path - Caminho do token (ex: 'color.primary.500')
 * @returns Valor do token CSS
 */
export const getToken = (path: string): string => {
  return path.split('.').reduce((acc: any, key) => acc?.[key], tokens) || '';
};

/**
 * Semantic color mappings
 */
export const semanticColors = {
  // Backgrounds
  background: tokens.color.surface,
  backgroundSecondary: tokens.color.surface2,
  
  // Text
  textPrimary: tokens.color.text,
  textSecondary: tokens.color.muted,
  textInverse: tokens.color.white,
  
  // Interactive
  interactive: tokens.color.primary[500],
  interactiveHover: tokens.color.primary[400],
  interactivePressed: tokens.color.primary[600],
  
  // Accent
  accent: tokens.color.accent[500],
  
  // Status
  success: tokens.color.success,
  warning: tokens.color.warning,
  error: tokens.color.error,
  
  // Borders
  border: tokens.color.primary[800],
  borderSubtle: tokens.color.primary[900]
};

/**
 * Component variants
 */
export const variants = {
  button: {
    primary: {
      background: tokens.color.primary[500],
      color: tokens.color.white,
      hover: tokens.color.primary[400],
      pressed: tokens.color.primary[600]
    },
    secondary: {
      background: 'transparent',
      color: tokens.color.primary[400],
      border: tokens.color.primary[400],
      hover: tokens.color.primary[500]
    },
    accent: {
      background: tokens.color.accent[500],
      color: tokens.color.white,
      hover: 'rgba(244, 114, 182, 0.9)',
      pressed: 'rgba(244, 114, 182, 1.1)'
    }
  },
  card: {
    default: {
      background: tokens.color.surface2,
      border: tokens.color.primary[800],
      shadow: tokens.shadow.soft
    },
    elevated: {
      background: tokens.color.surface2,
      border: tokens.color.primary[700],
      shadow: tokens.shadow.glow
    }
  }
};

/**
 * Breakpoints (matching Tailwind defaults)
 */
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
};

/**
 * Theme utilities
 */
export const themeUtils = {
  /**
   * Get responsive value based on breakpoint
   */
  responsive: (values: Record<string, any>, defaultValue: any = values.base) => {
    return values;
  },
  
  /**
   * Create CSS custom property
   */
  cssVar: (name: string, value: string) => {
    return `--${name}: ${value}`;
  },
  
  /**
   * Get CSS custom property reference
   */
  cssVarRef: (name: string) => {
    return `var(--${name})`;
  }
};
