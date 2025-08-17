#!/usr/bin/env tsx
/**
 * Design Anchor Validator - ECOMMIND
 * Validates that all required design system files exist
 */

import { existsSync } from 'fs';
import { resolve } from 'path';

const PROJECT_ROOT = process.cwd();

const MUST_EXIST = [
  // Tokens & Theme
  'src/styles/tokens.css',
  'src/styles/theme.config.ts',
  
  // UI Components
  'src/components/ui/button.tsx',
  'src/components/ui/input.tsx',
  'src/components/ui/textarea.tsx',
  'src/components/ui/select.tsx',
  'src/components/ui/checkbox.tsx',
  'src/components/ui/radio.tsx',
  'src/components/ui/switch.tsx',
  'src/components/ui/card.tsx',
  'src/components/ui/badge.tsx',
  
  // Primitive Components
  'src/components/primitives/MetricCard.tsx',
  'src/components/primitives/StatList.tsx',
  'src/components/primitives/SectionHeader.tsx',
  
  // Site Components
  'src/features/site/components/Hero.tsx',
  'src/features/site/components/FeatureGrid.tsx',
  'src/features/site/components/ModulesSection.tsx',
  'src/features/site/components/HowItWorks.tsx',
  'src/features/site/components/BenefitsSection.tsx',
  'src/features/site/components/ResultsSection.tsx',
  'src/features/site/components/TestimonialsCarousel.tsx',
  'src/features/site/components/PricingSection.tsx',
  'src/features/site/components/SecuritySection.tsx',
  'src/features/site/components/FAQSection.tsx',
  'src/features/site/components/CTASection.tsx',
  'src/features/site/components/Navbar.tsx',
  'src/features/site/components/Footer.tsx',
  'src/features/site/components/MobileMenu.tsx',
  
  // Auth Components
  'src/features/auth/components/AuthForm.tsx',
  'src/features/auth/components/SignInForm.tsx',
  'src/features/auth/components/SignUpForm.tsx',
  'src/features/auth/components/ResetForm.tsx',
  
  // Pages
  'src/app/(site)/page.tsx',
  'src/app/auth/signin/page.tsx',
  'src/app/auth/reset/page.tsx',
  'src/app/auth/signup/page.tsx',
];

function validateFiles(): { missing: string[]; total: number } {
  const missing: string[] = [];
  
  for (const filePath of MUST_EXIST) {
    const fullPath = resolve(PROJECT_ROOT, filePath);
    if (!existsSync(fullPath)) {
      missing.push(filePath);
    }
  }
  
  return { missing, total: MUST_EXIST.length };
}

function main() {
  console.log('🔍 DESIGN ANCHOR VALIDATOR - Validando arquivos obrigatórios...\n');
  
  const { missing, total } = validateFiles();
  
  if (missing.length === 0) {
    console.log('✅ DESIGN ANCHOR COMPLETO');
    console.log(`📊 ${total}/${total} arquivos encontrados`);
    console.log('🎨 Todos os componentes do design system estão presentes!');
    process.exit(0);
  } else {
    console.log('❌ DESIGN ANCHOR INCOMPLETO');
    console.log(`📊 ${total - missing.length}/${total} arquivos encontrados`);
    console.log(`🚨 ${missing.length} arquivos faltando:\n`);
    
    // Group missing files by category
    const categories = {
      'Tokens & Theme': missing.filter(f => f.includes('styles/')),
      'UI Components': missing.filter(f => f.includes('components/ui/')),
      'Primitives': missing.filter(f => f.includes('components/primitives/')),
      'Site Components': missing.filter(f => f.includes('features/site/components/')),
      'Auth Components': missing.filter(f => f.includes('features/auth/components/')),
      'Pages': missing.filter(f => f.includes('app/'))
    };
    
    for (const [category, files] of Object.entries(categories)) {
      if (files.length > 0) {
        console.log(`📁 ${category}:`);
        files.forEach(file => console.log(`   - ${file}`));
        console.log('');
      }
    }
    
    console.log('🔧 AÇÃO NECESSÁRIA:');
    console.log('  1. Crie os arquivos faltantes listados acima');
    console.log('  2. Certifique-se de que cada arquivo exporta o componente correto');
    console.log('  3. Execute novamente: npm run validate-design-anchor');
    console.log('');
    
    process.exit(1);
  }
}

// Execute if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { validateFiles, MUST_EXIST };
