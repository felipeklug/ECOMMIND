#!/usr/bin/env tsx

/**
 * ECOMMIND PR Validation Demo
 * Simplified version to demonstrate the validation system
 */

import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const projectRoot = process.cwd()

interface ValidationCheck {
  name: string
  passed: boolean
  score: number
  errors: string[]
  warnings: string[]
}

interface PRReport {
  prNumber: number
  title: string
  overallScore: number
  passed: boolean
  checks: ValidationCheck[]
  deployDecision: 'DEPLOY' | 'NO_DEPLOY_REQUIRED' | 'BLOCKED'
  recommendations: string[]
}

class SimplePRValidator {
  async validatePR(): Promise<PRReport> {
    console.log('🔍 Starting PR validation...')
    console.log('📋 Validating PR #20: Landing Page + Auth System + Design System Implementation')

    const checks: ValidationCheck[] = [
      await this.validateTokens(),
      await this.validateComponents(),
      await this.validateMotion(),
      await this.validateA11y(),
      await this.validateSEO(),
      await this.validateCodeQuality()
    ]

    const overallScore = Math.round(checks.reduce((sum, check) => sum + check.score, 0) / checks.length)
    const passed = checks.every(check => check.passed) && overallScore >= 85

    const report: PRReport = {
      prNumber: 20,
      title: 'Landing Page + Auth System + Design System Implementation',
      overallScore,
      passed,
      checks,
      deployDecision: passed ? 'DEPLOY' : 'BLOCKED',
      recommendations: this.generateRecommendations(checks)
    }

    this.saveReport(report)
    this.printSummary(report)

    return report
  }

  private async validateTokens(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check if tokens.css exists
    const tokensPath = join(projectRoot, 'src/styles/tokens.css')
    if (!existsSync(tokensPath)) {
      errors.push('Required file src/styles/tokens.css is missing')
      score -= 30
    } else {
      console.log('✅ Design tokens file found')
    }

    // Check for hardcoded colors (simplified)
    const componentFiles = [
      'src/components/ui/Button.tsx',
      'src/features/site/components/Hero.tsx'
    ]

    for (const file of componentFiles) {
      const fullPath = join(projectRoot, file)
      if (existsSync(fullPath)) {
        const content = readFileSync(fullPath, 'utf8')
        const hexMatches = content.match(/#[0-9a-fA-F]{6}/g)
        
        if (hexMatches) {
          warnings.push(`Potential hardcoded colors in ${file}`)
          score -= 5
        }
      }
    }

    return {
      name: 'Design Tokens',
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private async validateComponents(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check required components exist
    const requiredComponents = [
      'src/components/ui/Button.tsx',
      'src/components/ui/Card.tsx',
      'src/components/ui/Input.tsx',
      'src/features/site/components/Hero.tsx'
    ]

    for (const component of requiredComponents) {
      const fullPath = join(projectRoot, component)
      if (!existsSync(fullPath)) {
        errors.push(`Required component missing: ${component}`)
        score -= 20
      } else {
        console.log(`✅ Component found: ${component}`)
      }
    }

    // Check for CVA usage in Button
    const buttonPath = join(projectRoot, 'src/components/ui/Button.tsx')
    if (existsSync(buttonPath)) {
      const content = readFileSync(buttonPath, 'utf8')
      if (!content.includes('cva') && !content.includes('clsx')) {
        warnings.push('Button component should use CVA for variants')
        score -= 10
      }
    }

    return {
      name: 'Components',
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private async validateMotion(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check motion library exists
    const motionPath = join(projectRoot, 'src/lib/motion.ts')
    if (!existsSync(motionPath)) {
      warnings.push('Motion library src/lib/motion.ts is missing')
      score -= 10
    } else {
      console.log('✅ Motion library found')
    }

    // Check for Framer Motion usage
    const heroPath = join(projectRoot, 'src/features/site/components/Hero.tsx')
    if (existsSync(heroPath)) {
      const content = readFileSync(heroPath, 'utf8')
      if (content.includes('framer-motion')) {
        console.log('✅ Framer Motion detected in Hero')
        
        if (!content.includes('prefers-reduced-motion')) {
          warnings.push('Hero should respect prefers-reduced-motion')
          score -= 5
        }
      }
    }

    return {
      name: 'Motion & Animation',
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private async validateA11y(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check for semantic landmarks
    const layoutPath = join(projectRoot, 'src/app/layout.tsx')
    if (existsSync(layoutPath)) {
      const content = readFileSync(layoutPath, 'utf8')
      if (content.includes('<header') || content.includes('<main') || content.includes('<footer')) {
        console.log('✅ Semantic landmarks detected')
      } else {
        warnings.push('Layout should use semantic HTML elements')
        score -= 10
      }
    }

    // Check Button component for accessibility
    const buttonPath = join(projectRoot, 'src/components/ui/Button.tsx')
    if (existsSync(buttonPath)) {
      const content = readFileSync(buttonPath, 'utf8')
      if (!content.includes('aria-') && !content.includes('role=')) {
        warnings.push('Button component should include ARIA attributes')
        score -= 5
      }
    }

    return {
      name: 'Accessibility',
      passed: errors.length === 0 && score >= 95,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private async validateSEO(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check metadata file
    const metadataPath = join(projectRoot, 'src/lib/seo/metadata.ts')
    if (!existsSync(metadataPath)) {
      errors.push('SEO metadata file src/lib/seo/metadata.ts is missing')
      score -= 30
    } else {
      console.log('✅ SEO metadata file found')
      
      const content = readFileSync(metadataPath, 'utf8')
      if (!content.includes('openGraph')) {
        errors.push('Missing Open Graph metadata')
        score -= 15
      }
      
      if (!content.includes('twitter')) {
        errors.push('Missing Twitter Card metadata')
        score -= 10
      }
    }

    // Check sitemap
    const sitemapPath = join(projectRoot, 'src/app/sitemap.ts')
    if (!existsSync(sitemapPath)) {
      warnings.push('Sitemap src/app/sitemap.ts is missing')
      score -= 10
    } else {
      console.log('✅ Sitemap found')
    }

    return {
      name: 'SEO',
      passed: errors.length === 0 && score >= 100,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private async validateCodeQuality(): Promise<ValidationCheck> {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check package.json exists
    const packagePath = join(projectRoot, 'package.json')
    if (!existsSync(packagePath)) {
      errors.push('package.json is missing')
      score -= 50
    } else {
      console.log('✅ package.json found')
      
      const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'))
      
      // Check for TypeScript
      if (!packageJson.devDependencies?.typescript) {
        warnings.push('TypeScript not found in devDependencies')
        score -= 10
      }
      
      // Check for ESLint
      if (!packageJson.devDependencies?.eslint) {
        warnings.push('ESLint not found in devDependencies')
        score -= 10
      }
    }

    return {
      name: 'Code Quality',
      passed: errors.length === 0 && score >= 85,
      score: Math.max(0, score),
      errors,
      warnings
    }
  }

  private generateRecommendations(checks: ValidationCheck[]): string[] {
    const recommendations: string[] = []

    checks.forEach(check => {
      if (!check.passed) {
        switch (check.name) {
          case 'Design Tokens':
            recommendations.push('Fix token usage and remove hardcoded colors')
            break
          case 'Components':
            recommendations.push('Add missing components and implement CVA variants')
            break
          case 'Accessibility':
            recommendations.push('Improve ARIA labels and semantic markup')
            break
          case 'SEO':
            recommendations.push('Complete SEO metadata implementation')
            break
          default:
            recommendations.push(`Improve ${check.name} implementation`)
        }
      }
    })

    return recommendations
  }

  private saveReport(report: PRReport) {
    const reportsDir = join(projectRoot, 'scripts/reports')
    const reportPath = join(reportsDir, 'demo-validation-report.json')
    
    writeFileSync(reportPath, JSON.stringify(report, null, 2))
    console.log(`\n📊 Report saved: ${reportPath}`)
  }

  private printSummary(report: PRReport) {
    console.log('\n' + '='.repeat(60))
    console.log('📋 PR VALIDATION SUMMARY')
    console.log('='.repeat(60))
    console.log(`PR #${report.prNumber}: ${report.title}`)
    console.log(`Overall Score: ${report.overallScore}/100`)
    console.log(`Status: ${report.passed ? '✅ PASSED' : '❌ FAILED'}`)
    console.log(`Deploy Decision: ${report.deployDecision}`)
    console.log('')

    console.log('📊 CHECK RESULTS:')
    report.checks.forEach(check => {
      const status = check.passed ? '✅' : '❌'
      console.log(`${status} ${check.name}: ${check.score}/100`)
      
      if (check.errors.length > 0) {
        check.errors.forEach(error => console.log(`   ❌ ${error}`))
      }
      
      if (check.warnings.length > 0) {
        check.warnings.forEach(warning => console.log(`   ⚠️  ${warning}`))
      }
    })

    if (report.recommendations.length > 0) {
      console.log('\n💡 RECOMMENDATIONS:')
      report.recommendations.forEach(rec => console.log(`   • ${rec}`))
    }

    console.log('\n' + '='.repeat(60))
    
    if (report.passed) {
      console.log('🎉 PR validation completed successfully!')
      console.log('✅ Ready for deployment')
    } else {
      console.log('🚫 PR validation failed')
      console.log('❌ Deployment blocked until issues are resolved')
    }
  }
}

// Main execution
async function main() {
  try {
    const validator = new SimplePRValidator()
    const report = await validator.validatePR()
    
    // Exit with error code if validation failed
    process.exit(report.passed ? 0 : 1)
    
  } catch (error) {
    console.error('❌ PR validation failed:', error.message)
    process.exit(1)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
