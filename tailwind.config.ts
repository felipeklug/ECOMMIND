import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Colors using CSS variables from tokens.css
      colors: {
        // Brand
        brand: {
          1: 'var(--brand-1)',
          2: 'var(--brand-2)',
          3: 'var(--brand-3)',
        },
        // Neutral
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        text: 'var(--text)',
        'text-muted': 'var(--text-muted)',
        border: 'var(--border)',
        // Semantic
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        info: 'var(--info)',
      },
      
      // Typography
      fontFamily: {
        display: 'var(--font-display)',
        mono: 'var(--font-mono)',
      },

      // Spacing
      spacing: {
        '1': 'var(--space-1)',
        '2': 'var(--space-2)',
        '3': 'var(--space-3)',
        '4': 'var(--space-4)',
        '5': 'var(--space-5)',
        '6': 'var(--space-6)',
        '8': 'var(--space-8)',
        '10': 'var(--space-10)',
        '12': 'var(--space-12)',
        '16': 'var(--space-16)',
        '20': 'var(--space-20)',
        '24': 'var(--space-24)',
        '32': 'var(--space-32)',
      },

      // Border Radius
      borderRadius: {
        'sm': 'var(--radius-sm)',
        'md': 'var(--radius-md)',
        'lg': 'var(--radius-lg)',
        'xl': 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
        'full': 'var(--radius-full)',
      },

      // Box Shadow
      boxShadow: {
        'brand-sm': 'var(--shadow-sm)',
        'brand-md': 'var(--shadow-md)',
        'brand-xl': 'var(--shadow-xl)',
      },

      // Backdrop Blur
      backdropBlur: {
        'sm': 'var(--blur-sm)',
        'md': 'var(--blur-md)',
        'lg': 'var(--blur-lg)',
      },

      // Animation Duration
      transitionDuration: {
        'ui': 'var(--duration-ui)',
        'ui-slow': 'var(--duration-ui-slow)',
        'section': 'var(--duration-section)',
        'section-slow': 'var(--duration-section-slow)',
      },

      // Animation Timing
      transitionTimingFunction: {
        'brand': 'var(--easing-brand)',
      },

      // Z-Index
      zIndex: {
        'dropdown': 'var(--z-dropdown)',
        'sticky': 'var(--z-sticky)',
        'fixed': 'var(--z-fixed)',
        'modal-backdrop': 'var(--z-modal-backdrop)',
        'modal': 'var(--z-modal)',
        'popover': 'var(--z-popover)',
        'tooltip': 'var(--z-tooltip)',
        'toast': 'var(--z-toast)',
      },

      // Background Images
      backgroundImage: {
        'gradient-brand': 'var(--gradient-brand-glow)',
        'gradient-hero': 'var(--gradient-hero-orbit)',
      },

      // Container
      container: {
        center: true,
        padding: {
          DEFAULT: 'var(--space-6)',
          sm: 'var(--space-6)',
          lg: 'var(--space-8)',
          xl: 'var(--space-10)',
          '2xl': 'var(--space-12)',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1536px',
        },
      },

      // Animation
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        'fade-in': 'fade-in var(--duration-ui) var(--easing-brand)',
        'fade-in-up': 'fade-in-up var(--duration-ui) var(--easing-brand)',
        'scale-in': 'scale-in var(--duration-ui) var(--easing-brand)',
        'slide-in-right': 'slide-in-right var(--duration-ui) var(--easing-brand)',
        'glow': 'glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
