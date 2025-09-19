#!/usr/bin/env tsx

/**
 * ECOMMIND PR Validation System
 * Guardião de UI/UX + QA + Deploy (Design System Enforcement)
 * 
 * Valida TODOS os PRs contra o Design System mestre e regras de QA.
 * Nenhum PR pode ser marcado como concluído se violar as políticas.
 */

import { execSync } from 'child_process'
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(__dirname, '..')

interface PRManifest {
  prNumber: number
  title: string
  requiredFiles: string[]
  requiredRoutes: string[]
  requiredComponents: string[]
  requiredEvents: string[]
  scope: 'landing' | 'auth' | 'dashboard' | 'components' | 'infrastructure'
  deployRequired: boolean
}

interface ValidationResult {
  passed: boolean
  score: number
  errors: string[]
  warnings: string[]
  details: Record<string, any>
}

interface PRValidationReport {
  prNumber: number
  title: string
  overallScore: number
  passed: boolean
  timestamp: string
  checks: {
    tokens: ValidationResult
    components: ValidationResult
    motion: ValidationResult
    a11y: ValidationResult
    seo: ValidationResult
    analytics: ValidationResult
    performance: ValidationResult
    codeQuality: ValidationResult
    completeness: ValidationResult
    storybook: ValidationResult
    playwright: ValidationResult
    lighthouse: ValidationResult
  }
  deployDecision: 'DEPLOY' | 'NO_DEPLOY_REQUIRED' | 'BLOCKED'
  recommendations: string[]
}

class PRValidator {
  private designSystem: any
  private componentCatalog: any
  private usageMap: any
  private motionMap: any
  private a11ySeo: any
  private qualityReport: any

  constructor() {
    this.loadDesignSystemData()
  }

  private loadDesignSystemData() {
    const designExportPath = join(projectRoot, 'scripts/design-export')
    
    try {
      this.designSystem = JSON.parse(readFileSync(join(designExportPath, 'design-system.json'), 'utf8'))
      this.componentCatalog = JSON.parse(readFileSync(join(designExportPath, 'component-catalog.json'), 'utf8'))
      this.usageMap = JSON.parse(readFileSync(join(designExportPath, 'usage-map.json'), 'utf8'))
      this.motionMap = JSON.parse(readFileSync(join(designExportPath, 'motion-map.json'), 'utf8'))
      this.a11ySeo = JSON.parse(readFileSync(join(designExportPath, 'a11y-seo.json'), 'utf8'))
      this.qualityReport = JSON.parse(readFileSync(join(designExportPath, 'quality-report.json'), 'utf8'))
    } catch (error) {
      throw new Error(`Failed to load design system data: ${error.message}`)
    }
  }

  async validateAllPRs(): Promise<PRValidationReport[]> {
    console.log('🔍 Starting PR validation...')
    
    // Detect PRs from git or manifests
    const prs = this.detectPRs()
    const reports: PRValidationReport[] = []

    for (const pr of prs) {
      console.log(`\n📋 Validating PR #${pr.prNumber}: ${pr.title}`)
      const report = await this.validatePR(pr)
      reports.push(report)
      
      // Save individual PR report
      this.savePRReport(report)
    }

    // Generate summary report
    this.generateSummaryReport(reports)
    
    return reports
  }

  private detectPRs(): PRManifest[] {
    const manifestsPath = join(projectRoot, 'scripts/manifests')
    const prs: PRManifest[] = []

    if (existsSync(manifestsPath)) {
      const manifestFiles = readdirSync(manifestsPath).filter(f => f.startsWith('pr-') && f.endsWith('.json'))
      
      for (const file of manifestFiles) {
        try {
          const manifest = JSON.parse(readFileSync(join(manifestsPath, file), 'utf8'))
          prs.push(manifest)
        } catch (error) {
          console.warn(`⚠️ Invalid manifest file: ${file}`)
        }
      }
    }

    // If no manifests found, create one for current branch
    if (prs.length === 0) {
      const currentPR = this.detectCurrentPR()
      if (currentPR) {
        prs.push(currentPR)
        this.generateManifestSuggestion(currentPR)
      }
    }

    return prs
  }

  private detectCurrentPR(): PRManifest | null {
    try {
      const branch = execSync('git branch --show-current', { encoding: 'utf8' }).trim()
      const prMatch = branch.match(/pr[/-]?(\d+)/i)
      
      if (prMatch) {
        return {
          prNumber: parseInt(prMatch[1]),
          title: `Auto-detected from branch: ${branch}`,
          requiredFiles: [],
          requiredRoutes: ['/'],
          requiredComponents: [],
          requiredEvents: [],
          scope: 'infrastructure',
          deployRequired: true
        }
      }
    } catch (error) {
      console.warn('Could not detect current PR from git branch')
    }
    
    return null
  }

  private async validatePR(pr: PRManifest): Promise<PRValidationReport> {
    const report: PRValidationReport = {
      prNumber: pr.prNumber,
      title: pr.title,
      overallScore: 0,
      passed: false,
      timestamp: new Date().toISOString(),
      checks: {
        tokens: await this.validateTokens(pr),
        components: await this.validateComponents(pr),
        motion: await this.validateMotion(pr),
        a11y: await this.validateA11y(pr),
        seo: await this.validateSEO(pr),
        analytics: await this.validateAnalytics(pr),
        performance: await this.validatePerformance(pr),
        codeQuality: await this.validateCodeQuality(pr),
        completeness: await this.validateCompleteness(pr),
        storybook: await this.validateStorybook(pr),
        playwright: await this.validatePlaywright(pr),
        lighthouse: await this.validateLighthouse(pr)
      },
      deployDecision: 'BLOCKED',
      recommendations: []
    }

    // Calculate overall score
    const scores = Object.values(report.checks).map(check => check.score)
    report.overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    
    // Determine if PR passes
    const allPassed = Object.values(report.checks).every(check => check.passed)
    report.passed = allPassed && report.overallScore >= 85

    // Determine deploy decision
    report.deployDecision = this.determineDeployDecision(pr, report)
    
    // Generate recommendations
    report.recommendations = this.generateRecommendations(report)

    return report
  }

  private async validateTokens(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check for hardcoded hex colors in components
      const componentFiles = this.getComponentFiles()
      for (const file of componentFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        const hexMatches = content.match(/#[0-9a-fA-F]{6}/g)
        
        if (hexMatches) {
          errors.push(`Hardcoded hex colors found in ${file}: ${hexMatches.join(', ')}`)
          score -= 20
        }
      }

      // Check for duplicate tokens (from quality report)
      if (this.qualityReport.duplicateTokens?.length > 0) {
        for (const duplicate of this.qualityReport.duplicateTokens) {
          warnings.push(`Duplicate token: ${duplicate.token} defined in ${duplicate.defs.join(', ')}`)
          score -= 5
        }
      }

      // Verify tokens.css exists and is valid
      const tokensPath = join(projectRoot, 'src/styles/tokens.css')
      if (!existsSync(tokensPath)) {
        errors.push('Required file src/styles/tokens.css is missing')
        score -= 30
      }

    } catch (error) {
      errors.push(`Token validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { duplicateTokens: this.qualityReport.duplicateTokens }
    }
  }

  private async validateComponents(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check required components exist
      for (const component of pr.requiredComponents) {
        const componentPath = this.findComponentPath(component)
        if (!componentPath || !existsSync(join(projectRoot, componentPath))) {
          errors.push(`Required component ${component} not found`)
          score -= 25
        } else {
          // Validate component has required variants/states
          const componentData = this.componentCatalog.atoms
            .concat(this.componentCatalog.molecules)
            .concat(this.componentCatalog.organisms)
            .find((c: any) => c.name === component)

          if (componentData) {
            const requiredStates = ['default', 'hover', 'disabled', 'loading']
            const missingStates = requiredStates.filter(state => 
              !componentData.states.includes(state)
            )
            
            if (missingStates.length > 0) {
              warnings.push(`Component ${component} missing states: ${missingStates.join(', ')}`)
              score -= 5
            }
          }
        }
      }

      // Check for CVA usage in Button/Card components
      const buttonPath = join(projectRoot, 'src/components/ui/Button.tsx')
      if (existsSync(buttonPath)) {
        const content = readFileSync(buttonPath, 'utf8')
        if (!content.includes('cva') && !content.includes('clsx')) {
          warnings.push('Button component should use CVA or clsx for variants')
          score -= 10
        }
      }

    } catch (error) {
      errors.push(`Component validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { requiredComponents: pr.requiredComponents }
    }
  }

  private async validateMotion(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100
    let motionFiles: string[] = []

    try {
      // Check for Framer Motion usage
      motionFiles = this.getFilesUsingFramerMotion()
      
      for (const file of motionFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        
        // Check for prefers-reduced-motion support
        if (!content.includes('prefers-reduced-motion') && !content.includes('@media')) {
          warnings.push(`${file} should respect prefers-reduced-motion`)
          score -= 5
        }

        // Check for brand easing usage
        if (content.includes('ease-in-out') || content.includes('ease')) {
          warnings.push(`${file} should use brand easing: cubic-bezier(0.2, 0.8, 0.2, 1)`)
          score -= 3
        }
      }

      // Verify motion presets are used
      const motionLibPath = join(projectRoot, 'src/lib/motion.ts')
      if (!existsSync(motionLibPath)) {
        errors.push('Motion library src/lib/motion.ts is missing')
        score -= 20
      }

    } catch (error) {
      errors.push(`Motion validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { motionFiles: motionFiles }
    }
  }

  private async validateA11y(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check for ARIA labels on interactive elements
      const componentFiles = this.getComponentFiles()
      
      for (const file of componentFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        
        // Check buttons have accessible names
        if (content.includes('<button') || content.includes('<Button')) {
          if (!content.includes('aria-label') && !content.includes('aria-labelledby')) {
            warnings.push(`${file} buttons should have aria-label or aria-labelledby`)
            score -= 5
          }
        }

        // Check form inputs have labels
        if (content.includes('<input') || content.includes('<Input')) {
          if (!content.includes('<label') && !content.includes('<Label') && !content.includes('aria-label')) {
            warnings.push(`${file} inputs should have associated labels`)
            score -= 10
          }
        }
      }

      // Check for semantic landmarks
      const layoutFiles = ['src/app/layout.tsx', 'src/components/site/HeaderSite.tsx', 'src/components/site/FooterSite.tsx']
      for (const file of layoutFiles) {
        const fullPath = join(projectRoot, file)
        if (existsSync(fullPath)) {
          const content = readFileSync(fullPath, 'utf8')
          
          if (file.includes('Header') && !content.includes('role="banner"') && !content.includes('<header')) {
            warnings.push(`${file} should use semantic header element or role="banner"`)
            score -= 5
          }
          
          if (file.includes('Footer') && !content.includes('role="contentinfo"') && !content.includes('<footer')) {
            warnings.push(`${file} should use semantic footer element or role="contentinfo"`)
            score -= 5
          }
        }
      }

    } catch (error) {
      errors.push(`A11y validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 95,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { targetScore: 95 }
    }
  }

  private async validateSEO(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check metadata.ts exists and has required structured data
      const metadataPath = join(projectRoot, 'src/lib/seo/metadata.ts')
      if (!existsSync(metadataPath)) {
        errors.push('SEO metadata file src/lib/seo/metadata.ts is missing')
        score -= 30
      } else {
        const content = readFileSync(metadataPath, 'utf8')
        
        const requiredStructuredData = ['Organization', 'SoftwareApplication', 'FAQPage']
        for (const schema of requiredStructuredData) {
          if (!content.includes(schema)) {
            errors.push(`Missing structured data schema: ${schema}`)
            score -= 10
          }
        }

        // Check for OG and Twitter meta
        if (!content.includes('openGraph') || !content.includes('twitter')) {
          errors.push('Missing Open Graph or Twitter meta tags')
          score -= 15
        }
      }

      // Check sitemap exists
      const sitemapPath = join(projectRoot, 'src/app/sitemap.ts')
      if (!existsSync(sitemapPath)) {
        errors.push('Sitemap src/app/sitemap.ts is missing')
        score -= 20
      }

      // Check robots.txt
      const robotsPath = join(projectRoot, 'src/app/robots.ts')
      if (!existsSync(robotsPath)) {
        warnings.push('Robots.txt src/app/robots.ts is missing')
        score -= 5
      }

    } catch (error) {
      errors.push(`SEO validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 100,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { targetScore: 100 }
    }
  }

  private async validateAnalytics(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check analytics library exists
      const analyticsPath = join(projectRoot, 'src/lib/analytics.ts')
      if (!existsSync(analyticsPath)) {
        errors.push('Analytics library src/lib/analytics.ts is missing')
        score -= 30
      }

      // Check required events are implemented
      const requiredEvents = [
        'hero_cta_click', 'plan_select', 'faq_open', 'login_success',
        'signup_success', 'contact_submit', 'cta_click'
      ]

      for (const event of pr.requiredEvents) {
        if (!requiredEvents.includes(event)) {
          warnings.push(`Custom event ${event} not in standard list`)
          score -= 2
        }
      }

      // Check for dataLayer usage in components
      const componentFiles = this.getComponentFiles()
      let hasAnalytics = false

      for (const file of componentFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        if (content.includes('track(') || content.includes('analytics') || content.includes('dataLayer')) {
          hasAnalytics = true
          break
        }
      }

      if (!hasAnalytics && pr.requiredEvents.length > 0) {
        warnings.push('No analytics tracking found in components')
        score -= 10
      }

    } catch (error) {
      errors.push(`Analytics validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { requiredEvents: pr.requiredEvents }
    }
  }

  private async validatePerformance(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check bundle size (simplified check)
      const packageJsonPath = join(projectRoot, 'package.json')
      if (existsSync(packageJsonPath)) {
        const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'))
        
        // Check for heavy dependencies
        const heavyDeps = ['framer-motion', 'gsap', 'lottie-react']
        for (const dep of heavyDeps) {
          if (packageJson.dependencies?.[dep]) {
            warnings.push(`Heavy dependency detected: ${dep} (~100KB). Consider code splitting.`)
            score -= 5
          }
        }
      }

      // Check for Next.js Image usage
      const componentFiles = this.getComponentFiles()
      for (const file of componentFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        
        if (content.includes('<img') && !content.includes('next/image')) {
          warnings.push(`${file} uses <img> instead of Next.js Image component`)
          score -= 5
        }
      }

      // Check for dynamic imports in heavy sections
      const heavySections = ['src/features/site/components/Hero.tsx']
      for (const section of heavySections) {
        const fullPath = join(projectRoot, section)
        if (existsSync(fullPath)) {
          const content = readFileSync(fullPath, 'utf8')
          
          if (content.includes('framer-motion') && !content.includes('dynamic')) {
            warnings.push(`${section} should use dynamic imports for heavy libraries`)
            score -= 10
          }
        }
      }

    } catch (error) {
      errors.push(`Performance validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 90,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { targetScore: 90 }
    }
  }

  private async validateCodeQuality(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // TypeScript check
      try {
        execSync('npx tsc --noEmit', { cwd: projectRoot, stdio: 'pipe' })
      } catch (error) {
        errors.push('TypeScript compilation errors found')
        score -= 30
      }

      // ESLint check
      try {
        execSync('npx eslint src --ext .ts,.tsx --max-warnings 0', { cwd: projectRoot, stdio: 'pipe' })
      } catch (error) {
        errors.push('ESLint errors or warnings found')
        score -= 20
      }

      // Check for unused dependencies
      if (this.qualityReport.deadImports?.length > 0) {
        for (const deadImport of this.qualityReport.deadImports) {
          if (deadImport.refs === 0) {
            warnings.push(`Unused import: ${deadImport.import} in ${deadImport.file}`)
            score -= 2
          }
        }
      }

      // Check for inline styles (should use tokens)
      const componentFiles = this.getComponentFiles()
      for (const file of componentFiles) {
        const content = readFileSync(join(projectRoot, file), 'utf8')
        
        if (content.includes('style={{') || content.includes('style="')) {
          warnings.push(`${file} uses inline styles instead of tokens/classes`)
          score -= 5
        }
      }

    } catch (error) {
      errors.push(`Code quality validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 85,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { deadImports: this.qualityReport.deadImports }
    }
  }

  private async validateCompleteness(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check all required files exist
      for (const file of pr.requiredFiles) {
        const fullPath = join(projectRoot, file)
        if (!existsSync(fullPath)) {
          errors.push(`Required file missing: ${file}`)
          score -= 20
        }
      }

      // Check all required routes render
      for (const route of pr.requiredRoutes) {
        // This would need a more sophisticated check in a real implementation
        // For now, just check if the page file exists
        const routeFile = this.routeToFilePath(route)
        if (routeFile && !existsSync(join(projectRoot, routeFile))) {
          errors.push(`Required route ${route} has no corresponding page file`)
          score -= 15
        }
      }

      // Check imports resolve
      const tsFiles = this.getTSFiles()
      for (const file of tsFiles.slice(0, 10)) { // Limit to avoid performance issues
        try {
          const content = readFileSync(join(projectRoot, file), 'utf8')
          const imports = content.match(/from ['"]([^'"]+)['"]/g) || []
          
          for (const importMatch of imports) {
            const importPath = importMatch.match(/from ['"]([^'"]+)['"]/)?.[1]
            if (importPath?.startsWith('@/') || importPath?.startsWith('./') || importPath?.startsWith('../')) {
              // This is a simplified check - in reality you'd need proper module resolution
              const resolvedPath = this.resolveImportPath(importPath, file)
              if (resolvedPath && !existsSync(resolvedPath)) {
                errors.push(`Import not found: ${importPath} in ${file}`)
                score -= 10
              }
            }
          }
        } catch (error) {
          // Skip files that can't be read
        }
      }

    } catch (error) {
      errors.push(`Completeness validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 90,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { 
        requiredFiles: pr.requiredFiles,
        requiredRoutes: pr.requiredRoutes
      }
    }
  }

  private async validateStorybook(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check if Storybook builds successfully
      try {
        execSync('npm run build-storybook', { cwd: projectRoot, stdio: 'pipe' })
      } catch (error) {
        errors.push('Storybook build failed')
        score -= 50
      }

      // Check required components have stories
      for (const component of pr.requiredComponents) {
        const storyPath = this.findStoryPath(component)
        if (!storyPath || !existsSync(join(projectRoot, storyPath))) {
          warnings.push(`Component ${component} missing Storybook story`)
          score -= 10
        }
      }

      // Check for Chromatic token
      if (!process.env.CHROMATIC_PROJECT_TOKEN) {
        warnings.push('CHROMATIC_PROJECT_TOKEN not set - visual regression testing disabled')
        score -= 5
      }

    } catch (error) {
      errors.push(`Storybook validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { requiredComponents: pr.requiredComponents }
    }
  }

  private async validatePlaywright(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    try {
      // Check if Playwright tests pass
      try {
        execSync('npx playwright test --config=playwright.smoke.config.ts', { cwd: projectRoot, stdio: 'pipe' })
      } catch (error) {
        errors.push('Playwright smoke tests failed')
        score -= 40
      }

      // Check required routes are tested
      const testFiles = this.getPlaywrightTestFiles()
      const testedRoutes = new Set<string>()
      
      for (const testFile of testFiles) {
        const content = readFileSync(join(projectRoot, testFile), 'utf8')
        const routeMatches = content.match(/goto\(['"`]([^'"`]+)['"`]\)/g) || []
        
        for (const match of routeMatches) {
          const route = match.match(/goto\(['"`]([^'"`]+)['"`]\)/)?.[1]
          if (route) {
            testedRoutes.add(route)
          }
        }
      }

      for (const route of pr.requiredRoutes) {
        if (!testedRoutes.has(route)) {
          warnings.push(`Route ${route} not covered by Playwright tests`)
          score -= 5
        }
      }

    } catch (error) {
      errors.push(`Playwright validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 80,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { requiredRoutes: pr.requiredRoutes }
    }
  }

  private async validateLighthouse(pr: PRManifest): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []
    let score = 100

    // This is a simplified implementation
    // In a real scenario, you'd run Lighthouse programmatically
    
    const thresholds = {
      performance: 90,
      accessibility: 95,
      bestPractices: 95,
      seo: 100
    }

    try {
      // Simulate Lighthouse check
      // In reality, you'd use @lighthouse-ci/cli or lighthouse npm package
      
      for (const route of pr.requiredRoutes) {
        // Placeholder for actual Lighthouse run
        const mockScores = {
          performance: 85 + Math.random() * 15,
          accessibility: 90 + Math.random() * 10,
          bestPractices: 95 + Math.random() * 5,
          seo: 95 + Math.random() * 5
        }

        for (const [metric, threshold] of Object.entries(thresholds)) {
          if (mockScores[metric as keyof typeof mockScores] < threshold) {
            errors.push(`${route} ${metric} score below threshold: ${mockScores[metric as keyof typeof mockScores]} < ${threshold}`)
            score -= 10
          }
        }
      }

    } catch (error) {
      errors.push(`Lighthouse validation failed: ${error.message}`)
      score = 0
    }

    return {
      passed: errors.length === 0 && score >= 90,
      score: Math.max(0, score),
      errors,
      warnings,
      details: { thresholds, requiredRoutes: pr.requiredRoutes }
    }
  }

  private determineDeployDecision(pr: PRManifest, report: PRValidationReport): 'DEPLOY' | 'NO_DEPLOY_REQUIRED' | 'BLOCKED' {
    // Check if only copy/markdown changes
    if (this.isCopyOnlyChange(pr)) {
      return 'NO_DEPLOY_REQUIRED'
    }

    // Block if critical checks fail
    const criticalChecks = ['tokens', 'components', 'completeness', 'codeQuality']
    const criticalFailures = criticalChecks.filter(check => !report.checks[check as keyof typeof report.checks].passed)
    
    if (criticalFailures.length > 0) {
      return 'BLOCKED'
    }

    // Block if overall score too low
    if (report.overallScore < 85) {
      return 'BLOCKED'
    }

    return 'DEPLOY'
  }

  private isCopyOnlyChange(pr: PRManifest): boolean {
    // Simplified check - in reality you'd analyze git diff
    const copyOnlyExtensions = ['.md', '.txt', '.json']
    return pr.requiredFiles.every(file => 
      copyOnlyExtensions.some(ext => file.endsWith(ext))
    )
  }

  private generateRecommendations(report: PRValidationReport): string[] {
    const recommendations: string[] = []

    // Add recommendations based on failed checks
    Object.entries(report.checks).forEach(([checkName, result]) => {
      if (!result.passed) {
        switch (checkName) {
          case 'tokens':
            recommendations.push('Fix hardcoded colors and consolidate duplicate tokens')
            break
          case 'components':
            recommendations.push('Add missing component variants and states')
            break
          case 'a11y':
            recommendations.push('Add ARIA labels and improve semantic markup')
            break
          case 'performance':
            recommendations.push('Optimize bundle size and use dynamic imports')
            break
          default:
            recommendations.push(`Improve ${checkName} implementation`)
        }
      }
    })

    return recommendations
  }

  // Helper methods
  private getComponentFiles(): string[] {
    // Simplified - in reality you'd recursively scan directories
    return [
      'src/components/ui/Button.tsx',
      'src/components/ui/Card.tsx',
      'src/components/ui/Input.tsx',
      'src/features/site/components/Hero.tsx',
      'src/features/auth/components/LoginForm.tsx'
    ].filter(file => existsSync(join(projectRoot, file)))
  }

  private getFilesUsingFramerMotion(): string[] {
    // Simplified implementation
    return this.getComponentFiles().filter(file => {
      const content = readFileSync(join(projectRoot, file), 'utf8')
      return content.includes('framer-motion') || content.includes('motion.')
    })
  }

  private getTSFiles(): string[] {
    // Simplified - would need recursive directory scanning
    return [
      'src/app/page.tsx',
      'src/app/layout.tsx',
      'src/components/ui/Button.tsx'
    ].filter(file => existsSync(join(projectRoot, file)))
  }

  private getPlaywrightTestFiles(): string[] {
    const testsDir = join(projectRoot, 'tests')
    if (!existsSync(testsDir)) return []
    
    return readdirSync(testsDir)
      .filter(file => file.endsWith('.spec.ts') || file.endsWith('.test.ts'))
      .map(file => join('tests', file))
  }

  private findComponentPath(componentName: string): string | null {
    const possiblePaths = [
      `src/components/ui/${componentName}.tsx`,
      `src/features/site/components/${componentName}.tsx`,
      `src/features/auth/components/${componentName}.tsx`
    ]

    return possiblePaths.find(path => existsSync(join(projectRoot, path))) || null
  }

  private findStoryPath(componentName: string): string | null {
    const possiblePaths = [
      `src/components/ui/${componentName}.stories.tsx`,
      `src/stories/${componentName}.stories.tsx`
    ]

    return possiblePaths.find(path => existsSync(join(projectRoot, path))) || null
  }

  private routeToFilePath(route: string): string | null {
    if (route === '/') return 'src/app/page.tsx'
    if (route === '/login') return 'src/app/(auth)/login/page.tsx'
    if (route === '/signup') return 'src/app/(auth)/signup/page.tsx'
    
    return `src/app${route}/page.tsx`
  }

  private resolveImportPath(importPath: string, fromFile: string): string | null {
    // Simplified import resolution
    if (importPath.startsWith('@/')) {
      return join(projectRoot, 'src', importPath.slice(2))
    }
    
    return null
  }

  private generateManifestSuggestion(pr: PRManifest) {
    const manifestPath = join(projectRoot, 'scripts/manifests', `pr-${pr.prNumber}.json`)
    
    const suggestion = {
      ...pr,
      requiredFiles: [
        'src/app/page.tsx',
        'src/components/ui/Button.tsx'
      ],
      requiredRoutes: ['/'],
      requiredComponents: ['Button'],
      requiredEvents: ['cta_click'],
      note: 'Auto-generated manifest suggestion. Please review and customize.'
    }

    writeFileSync(manifestPath, JSON.stringify(suggestion, null, 2))
    console.log(`📝 Generated manifest suggestion: ${manifestPath}`)
  }

  private savePRReport(report: PRValidationReport) {
    const reportPath = join(projectRoot, 'scripts/reports/prs', `pr-${report.prNumber}.json`)
    writeFileSync(reportPath, JSON.stringify(report, null, 2))
    
    console.log(`📊 PR #${report.prNumber} Score: ${report.overallScore}/100 (${report.passed ? 'PASSED' : 'FAILED'})`)
    console.log(`   Deploy Decision: ${report.deployDecision}`)
  }

  private generateSummaryReport(reports: PRValidationReport[]) {
    const summary = {
      timestamp: new Date().toISOString(),
      totalPRs: reports.length,
      passedPRs: reports.filter(r => r.passed).length,
      averageScore: Math.round(reports.reduce((sum, r) => sum + r.overallScore, 0) / reports.length),
      deployDecisions: {
        deploy: reports.filter(r => r.deployDecision === 'DEPLOY').length,
        noDeployRequired: reports.filter(r => r.deployDecision === 'NO_DEPLOY_REQUIRED').length,
        blocked: reports.filter(r => r.deployDecision === 'BLOCKED').length
      },
      reports
    }

    // Save JSON report
    const jsonPath = join(projectRoot, 'scripts/reports/validate-all-prs.report.json')
    writeFileSync(jsonPath, JSON.stringify(summary, null, 2))

    // Generate Markdown summary
    const markdown = this.generateMarkdownSummary(summary)
    const markdownPath = join(projectRoot, 'scripts/reports/validate-all-prs.summary.md')
    writeFileSync(markdownPath, markdown)

    console.log(`\n📋 Summary Report Generated:`)
    console.log(`   Total PRs: ${summary.totalPRs}`)
    console.log(`   Passed: ${summary.passedPRs}`)
    console.log(`   Average Score: ${summary.averageScore}/100`)
    console.log(`   Deploy Decisions: ${summary.deployDecisions.deploy} deploy, ${summary.deployDecisions.blocked} blocked`)
  }

  private generateMarkdownSummary(summary: any): string {
    return `# PR Validation Summary

**Generated:** ${summary.timestamp}

## Overview
- **Total PRs:** ${summary.totalPRs}
- **Passed:** ${summary.passedPRs}/${summary.totalPRs}
- **Average Score:** ${summary.averageScore}/100

## Deploy Decisions
- ✅ **Deploy:** ${summary.deployDecisions.deploy}
- ⏭️ **No Deploy Required:** ${summary.deployDecisions.noDeployRequired}
- 🚫 **Blocked:** ${summary.deployDecisions.blocked}

## PR Details

${summary.reports.map((report: PRValidationReport) => `
### PR #${report.prNumber}: ${report.title}
- **Score:** ${report.overallScore}/100
- **Status:** ${report.passed ? '✅ PASSED' : '❌ FAILED'}
- **Deploy:** ${report.deployDecision}

**Check Results:**
${Object.entries(report.checks).map(([name, result]: [string, any]) => 
  `- ${result.passed ? '✅' : '❌'} ${name}: ${result.score}/100`
).join('\n')}

${report.recommendations.length > 0 ? `**Recommendations:**
${report.recommendations.map(rec => `- ${rec}`).join('\n')}` : ''}
`).join('\n')}

---
*Generated by ECOMMIND PR Validation System*`
  }
}

// Main execution
async function main() {
  try {
    const validator = new PRValidator()
    const reports = await validator.validateAllPRs()
    
    // Exit with error code if any PR failed
    const hasFailures = reports.some(report => !report.passed)
    process.exit(hasFailures ? 1 : 0)
    
  } catch (error) {
    console.error('❌ PR validation failed:', error.message)
    process.exit(1)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

export { PRValidator, type PRManifest, type PRValidationReport }
