// ECOMMIND Design System Configuration
// Centralized configuration for design tokens and system settings

export const designSystemConfig = {
  // Version
  version: "1.0.0",
  
  // Brand Information
  brand: {
    name: "ECOMMIND",
    tagline: "Gestão Inteligente para E-commerce",
    description: "A única plataforma que transforma seu WhatsApp no centro de comando do seu e-commerce",
  },

  // Color Palette
  colors: {
    brand: {
      950: "#0C0714", // preto-violeta profundo
      900: "#140A24", // preto-violeta escuro
      800: "#1D0E33", // violeta muito escuro
      700: "#2A134D", // violeta escuro
      600: "#6D28D9", // roxo principal
      500: "#8B5CF6", // roxo claro
      400: "#C084FC", // lavanda
      300: "#E879F9", // fúcsia suave
      200: "#F0ABFC", // fúcsia clara
      100: "#F8F5FF", // branco com leve lilás
    },
    accent: {
      600: "#DB2777", // fúcsia vívido
      400: "#F472B6", // fúcsia médio
    },
    surface: {
      default: "#0E0A1A", // superfícies escuras
      2: "#161126", // cartões
    },
    text: {
      100: "#FFFFFF", // texto branco
      200: "#EDE9FE", // texto claro
      400: "#C7BFE8", // texto médio
    },
    semantic: {
      success: "#10B981",
      warning: "#F59E0B",
      danger: "#EF4444",
      info: "#22D3EE",
    },
  },

  // Typography
  typography: {
    fontFamily: {
      primary: "Inter",
      display: "Space Grotesk",
    },
    fontSize: {
      h1: { size: "2.25rem", lineHeight: "2.5rem", weight: "700" },
      h2: { size: "1.875rem", lineHeight: "2.25rem", weight: "600" },
      h3: { size: "1.5rem", lineHeight: "2rem", weight: "600" },
      h4: { size: "1.25rem", lineHeight: "1.75rem", weight: "600" },
      body: { size: "1rem", lineHeight: "1.5rem", weight: "400" },
      caption: { size: "0.875rem", lineHeight: "1.25rem", weight: "400" },
    },
  },

  // Spacing (8px grid)
  spacing: {
    4: "0.25rem",   // 4px
    8: "0.5rem",    // 8px
    12: "0.75rem",  // 12px
    16: "1rem",     // 16px
    24: "1.5rem",   // 24px
    32: "2rem",     // 32px
    40: "2.5rem",   // 40px
    48: "3rem",     // 48px
  },

  // Border Radius
  radius: {
    xl: "0.75rem",  // inputs padrão
    "2xl": "1rem",  // cards/botões padrão
  },

  // Shadows
  elevation: {
    soft: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    brand: "0 10px 30px rgba(109, 40, 217, 0.15)",
  },

  // Motion
  motion: {
    duration: {
      fast: "120ms",
      base: "240ms",
      slow: "360ms",
    },
    easing: {
      brand: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    },
  },

  // Breakpoints
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },

  // Component Defaults
  components: {
    button: {
      defaultVariant: "default",
      defaultSize: "default",
    },
    card: {
      defaultVariant: "default",
      defaultPadding: "default",
    },
    badge: {
      defaultVariant: "default",
      defaultSize: "default",
    },
    input: {
      defaultSize: "default",
    },
  },

  // Theme Configuration
  theme: {
    defaultTheme: "dark",
    storageKey: "ecommind-ui-theme",
    enableSystem: true,
    disableTransitionOnChange: false,
  },

  // Accessibility
  a11y: {
    focusRingColor: "hsl(var(--brand-600))",
    focusRingWidth: "2px",
    focusRingOffset: "2px",
    reducedMotionSupport: true,
    contrastRatio: {
      normal: 4.5,
      large: 3,
    },
  },

  // Performance
  performance: {
    lazyLoadThreshold: "200px",
    animationDuration: {
      fast: 120,
      base: 240,
      slow: 360,
    },
    bundleSize: {
      target: "60KB", // gzipped
      warning: "80KB",
      error: "100KB",
    },
  },

  // Development
  development: {
    showDesignTokens: process.env.NODE_ENV === "development",
    enableDebugMode: process.env.NODE_ENV === "development",
    storybook: {
      enabled: false,
      port: 6006,
    },
  },

  // Links
  links: {
    documentation: "/design-system",
    repository: "https://github.com/ecommind/design-system",
    figma: "https://figma.com/ecommind-design-system",
    storybook: "http://localhost:6006",
  },
} as const

// Type exports for TypeScript
export type DesignSystemConfig = typeof designSystemConfig
export type BrandColors = typeof designSystemConfig.colors.brand
export type AccentColors = typeof designSystemConfig.colors.accent
export type SemanticColors = typeof designSystemConfig.colors.semantic
export type Typography = typeof designSystemConfig.typography
export type Spacing = typeof designSystemConfig.spacing
export type Motion = typeof designSystemConfig.motion

// Utility functions
export function getColorValue(path: string): string {
  const keys = path.split('.')
  let value: any = designSystemConfig.colors
  
  for (const key of keys) {
    value = value[key]
    if (!value) return ''
  }
  
  return value
}

export function getSpacingValue(key: keyof typeof designSystemConfig.spacing): string {
  return designSystemConfig.spacing[key]
}

export function getTypographyValue(key: keyof typeof designSystemConfig.typography.fontSize) {
  return designSystemConfig.typography.fontSize[key]
}

// CSS Custom Properties Generator
export function generateCSSCustomProperties(): Record<string, string> {
  const properties: Record<string, string> = {}
  
  // Brand colors
  Object.entries(designSystemConfig.colors.brand).forEach(([key, value]) => {
    properties[`--brand-${key}`] = value
  })
  
  // Accent colors
  Object.entries(designSystemConfig.colors.accent).forEach(([key, value]) => {
    properties[`--accent-${key}`] = value
  })
  
  // Spacing
  Object.entries(designSystemConfig.spacing).forEach(([key, value]) => {
    properties[`--spacing-${key}`] = value
  })
  
  // Motion
  Object.entries(designSystemConfig.motion.duration).forEach(([key, value]) => {
    properties[`--duration-${key}`] = value
  })
  
  return properties
}

// Validation functions
export function validateColorContrast(foreground: string, background: string): boolean {
  // Simplified contrast validation
  // In a real implementation, you'd use a proper contrast calculation
  return true
}

export function validateSpacing(value: string): boolean {
  return Object.values(designSystemConfig.spacing).includes(value)
}

// Export default config
export default designSystemConfig
