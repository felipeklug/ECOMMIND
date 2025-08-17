#!/usr/bin/env tsx
/**
 * Design System Exporter - ECOMMIND
 * Generates design-system.json with theme and component specifications
 */

import fs from 'fs';
import { resolve } from 'path';

const PROJECT_ROOT = process.cwd();

const designSystem = {
  meta: {
    name: 'ECOMMIND Design System',
    version: '1.0.0',
    description: 'Premium design system with purple/fuchsia palette',
    generated: new Date().toISOString(),
  },
  theme: {
    colors: {
      primary: {
        description: 'Purple brand colors',
        values: ['950', '900', '800', '700', '600', '500', '400'],
        default: '500'
      },
      accent: {
        description: 'Fuchsia accent color',
        values: ['500'],
        default: '500'
      },
      semantic: {
        surface: 'Dark background',
        surface2: 'Secondary background',
        text: 'Primary text color',
        muted: 'Secondary text color',
        success: 'Success state color',
        warning: 'Warning state color',
        error: 'Error state color',
        white: 'Pure white'
      }
    },
    radius: {
      description: 'Border radius tokens',
      values: ['xl', '2xl'],
      default: 'xl'
    },
    shadows: {
      description: 'Box shadow tokens',
      values: ['soft', 'glow'],
      usage: {
        soft: 'Default card shadow',
        glow: 'Hover/focus states'
      }
    },
    typography: {
      fontFamily: 'Inter',
      scale: [11, 12, 14, 16, 18, 20, 24, 30, 36, 48],
      weights: ['normal', 'medium', 'semibold', 'bold']
    },
    spacing: {
      scale: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'],
      values: ['4px', '8px', '12px', '16px', '24px', '32px', '48px', '64px']
    }
  },
  components: {
    // UI Components
    Button: {
      variants: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'accent', 'link'],
      sizes: ['default', 'sm', 'lg', 'xl', 'icon', 'icon-sm', 'icon-lg'],
      props: ['variant', 'size', 'asChild', 'loading', 'leftIcon', 'rightIcon', 'disabled']
    },
    Input: {
      variants: ['default', 'error', 'success'],
      sizes: ['default', 'sm', 'lg'],
      props: ['variant', 'size', 'type', 'error', 'leftIcon', 'rightIcon', 'placeholder']
    },
    Textarea: {
      variants: ['default', 'error', 'success'],
      sizes: ['default', 'sm', 'lg'],
      props: ['variant', 'size', 'error', 'placeholder', 'rows']
    },
    Card: {
      variants: ['default', 'elevated', 'outline', 'ghost'],
      sizes: ['default', 'sm', 'lg', 'xl'],
      props: ['variant', 'size', 'children']
    },
    Badge: {
      variants: ['default', 'secondary', 'accent', 'success', 'warning', 'error', 'outline', 'ghost'],
      props: ['variant', 'children']
    },
    
    // Primitive Components
    MetricCard: {
      props: ['label', 'value', 'delta', 'trend', 'icon', 'description', 'loading'],
      trends: ['up', 'down', 'neutral']
    },
    StatList: {
      props: ['items', 'orientation', 'size'],
      orientations: ['vertical', 'horizontal'],
      sizes: ['sm', 'default', 'lg']
    },
    SectionHeader: {
      props: ['eyebrow', 'title', 'description', 'cta', 'align', 'size'],
      alignments: ['left', 'center', 'right'],
      sizes: ['sm', 'default', 'lg']
    },
    
    // Site Components
    Navbar: {
      features: ['scroll-aware', 'mobile-menu', 'blur-backdrop'],
      props: ['className']
    },
    Footer: {
      features: ['social-links', 'lgpd-badge', 'responsive-grid'],
      props: ['className']
    },
    Hero: {
      features: ['gradient-background', 'floating-elements', 'framer-motion'],
      props: ['title', 'subtitle', 'ctaPrimary', 'ctaSecondary']
    },
    FeatureGrid: {
      props: ['items'],
      itemProps: ['icon', 'title', 'description']
    },
    ModulesSection: {
      props: ['modules'],
      moduleProps: ['key', 'title', 'summary', 'highlights', 'category']
    },
    HowItWorks: {
      props: ['steps'],
      stepProps: ['step', 'title', 'text', 'icon']
    },
    BenefitsSection: {
      props: ['items'],
      itemProps: ['title', 'kpi', 'detail', 'icon', 'trend']
    },
    ResultsSection: {
      props: ['metrics'],
      metricProps: ['label', 'value', 'delta', 'trend']
    },
    TestimonialsCarousel: {
      props: ['items', 'autoplay'],
      itemProps: ['id', 'role', 'companySize', 'quote', 'results']
    },
    PricingSection: {
      props: ['plans'],
      planProps: ['id', 'name', 'description', 'monthlyPrice', 'annualPrice', 'features']
    },
    SecuritySection: {
      props: ['items'],
      itemProps: ['icon', 'title', 'description', 'details']
    },
    FAQSection: {
      props: ['items'],
      itemProps: ['id', 'question', 'answer', 'category']
    },
    CTASection: {
      props: ['title', 'subtitle', 'cta'],
      features: ['gradient-background', 'trust-indicators']
    },
    
    // Auth Components
    AuthForm: {
      modes: ['signin', 'signup', 'reset'],
      props: ['mode', 'onSubmit']
    },
    SignInForm: {
      props: ['onSubmit'],
      fields: ['email', 'password']
    },
    SignUpForm: {
      props: ['onSubmit'],
      fields: ['name', 'email', 'password', 'company']
    },
    ResetForm: {
      props: ['onSubmit'],
      fields: ['email']
    }
  },
  accessibility: {
    standards: 'WCAG AA',
    features: [
      'Focus visible with custom ring',
      'Keyboard navigation',
      'Screen reader support',
      'Color contrast compliance',
      'Semantic HTML',
      'ARIA attributes'
    ]
  },
  performance: {
    features: [
      'Server Components by default',
      'Client Components only when needed',
      'Framer Motion for animations',
      'Optimized bundle size',
      'CSS-in-JS with Tailwind'
    ]
  }
};

function exportDesignSystem() {
  const outputPath = resolve(PROJECT_ROOT, 'design-system.json');
  
  try {
    fs.writeFileSync(outputPath, JSON.stringify(designSystem, null, 2));
    console.log('🟣 DESIGN SYSTEM EXPORT COMPLETO');
    console.log(`📄 Arquivo gerado: design-system.json`);
    console.log(`📊 ${Object.keys(designSystem.components).length} componentes documentados`);
    console.log(`🎨 ${Object.keys(designSystem.theme.colors).length} grupos de cores`);
    console.log(`✨ ${designSystem.accessibility.features.length} recursos de acessibilidade`);
  } catch (error) {
    console.error('❌ Erro ao gerar design-system.json:', error);
    process.exit(1);
  }
}

// Execute if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  exportDesignSystem();
}

export { exportDesignSystem, designSystem };
