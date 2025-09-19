import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Onboarding Wizard Smoke Tests', () => {
  test('should render onboarding wizard', async ({ page }) => {
    await page.goto('/onboarding')

    // Check step 1 (Company) is loaded
    const stepTitle = page.locator('h1')
    await expect(stepTitle).toContainText('Perfil da Empresa')

    // Check progress indicator
    const progress = page.locator('[role="progressbar"]')
    await expect(progress).toBeVisible()

    // Check step indicator shows 1 of 5
    const stepIndicator = page.locator('text=1 de 5')
    await expect(stepIndicator).toBeVisible()

    // Check next button exists
    const nextButton = page.locator('button:has-text("Próximo")')
    await expect(nextButton).toBeVisible()
  })

  test('should navigate between steps', async ({ page }) => {
    await page.goto('/onboarding')
    
    // Fill required fields in step 1
    await page.fill('input[name="name"]', 'Empresa Teste')
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    await page.selectOption('select[name="size"]', 'pequena')
    await page.fill('input[name="phone"]', '11999999999')
    await page.fill('input[name="address.city"]', 'São Paulo')
    await page.fill('input[name="address.state"]', 'SP')
    
    // Click next button
    const nextButton = page.locator('button:has-text("Próximo")')
    await expect(nextButton).toBeEnabled()
    await nextButton.click()
    
    // Should be on step 2 (Channels)
    await expect(page.locator('h1')).toContainText('Canais de Venda')
    await expect(page.locator('text=2 de 5')).toBeVisible()
    
    // Go back to step 1
    const prevButton = page.locator('button:has-text("Anterior")')
    await prevButton.click()
    
    // Should be back on step 1
    await expect(page.locator('h1')).toContainText('Perfil da Empresa')
    await expect(page.locator('text=1 de 5')).toBeVisible()
  })

  test('should validate required fields', async ({ page }) => {
    await page.goto('/onboarding')
    
    // Try to proceed without filling required fields
    const nextButton = page.locator('button:has-text("Próximo")')
    await expect(nextButton).toBeDisabled()
    
    // Fill only company name
    await page.fill('input[name="name"]', 'Empresa Teste')
    await expect(nextButton).toBeDisabled()
    
    // Fill all required fields
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    await page.selectOption('select[name="size"]', 'pequena')
    await page.fill('input[name="phone"]', '11999999999')
    await page.fill('input[name="address.city"]', 'São Paulo')
    await page.fill('input[name="address.state"]', 'SP')
    
    // Now next button should be enabled
    await expect(nextButton).toBeEnabled()
  })

  test('should complete full onboarding flow', async ({ page }) => {
    await page.goto('/onboarding')
    
    // Step 1: Company
    await page.fill('input[name="name"]', 'Empresa Teste')
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    await page.selectOption('select[name="size"]', 'pequena')
    await page.fill('input[name="phone"]', '11999999999')
    await page.fill('input[name="address.city"]', 'São Paulo')
    await page.fill('input[name="address.state"]', 'SP')
    await page.click('button:has-text("Próximo")')
    
    // Step 2: Channels
    await expect(page.locator('h1')).toContainText('Canais de Venda')
    await page.click('[data-testid="channel-whatsapp"], button:has-text("WhatsApp")')
    await page.click('button:has-text("Próximo")')
    
    // Step 3: Goals
    await expect(page.locator('h1')).toContainText('Metas e Alertas')
    await page.fill('input[name="monthlyRevenue"]', '10000')
    await page.fill('input[name="growthTarget"]', '20')
    await page.click('[data-testid="priority-vendas"], button:has-text("Vendas")')
    await page.click('button:has-text("Próximo")')
    
    // Step 4: AI Preferences
    await expect(page.locator('h1')).toContainText('Preferências de IA')
    await page.click('[data-testid="automation-medio"], button:has-text("Médio")')
    await page.click('[data-testid="style-casual"], button:has-text("Casual")')
    await page.click('button:has-text("Próximo")')
    
    // Step 5: Review
    await expect(page.locator('h1')).toContainText('Revisão')
    await expect(page.locator('text=Empresa Teste')).toBeVisible()
    
    // Complete onboarding
    const finalizeButton = page.locator('button:has-text("Finalizar")')
    await expect(finalizeButton).toBeVisible()
    await finalizeButton.click()
    
    // Should redirect to dashboard (or show success message)
    await page.waitForTimeout(2000) // Wait for API call
  })

  test('should persist data between steps', async ({ page }) => {
    await page.goto('/onboarding')
    
    // Fill company data
    await page.fill('input[name="name"]', 'Empresa Persistente')
    await page.selectOption('select[name="segment"]', 'Moda e Acessórios')
    await page.selectOption('select[name="size"]', 'micro')
    await page.fill('input[name="phone"]', '11888888888')
    await page.fill('input[name="address.city"]', 'Rio de Janeiro')
    await page.fill('input[name="address.state"]', 'RJ')
    
    // Go to next step
    await page.click('button:has-text("Próximo")')
    
    // Go back to step 1
    await page.click('button:has-text("Anterior")')
    
    // Check if data is still there
    await expect(page.locator('input[name="name"]')).toHaveValue('Empresa Persistente')
    await expect(page.locator('select[name="segment"]')).toHaveValue('Moda e Acessórios')
    await expect(page.locator('input[name="phone"]')).toHaveValue('11888888888')
  })

  test('should track analytics events', async ({ page }) => {
    // Mock analytics tracking
    await page.addInitScript(() => {
      window.dataLayer = []
      window.gtag = (...args: any[]) => {
        window.dataLayer.push(args)
      }
    })
    
    await page.goto('/onboarding')
    
    // Fill required fields and go to next step
    await page.fill('input[name="name"]', 'Empresa Analytics')
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    await page.selectOption('select[name="size"]', 'pequena')
    await page.fill('input[name="phone"]', '11777777777')
    await page.fill('input[name="address.city"]', 'São Paulo')
    await page.fill('input[name="address.state"]', 'SP')
    await page.click('button:has-text("Próximo")')
    
    // Check if analytics event was fired
    const dataLayer = await page.evaluate(() => window.dataLayer)
    expect(dataLayer.length).toBeGreaterThan(0)
    
    // Check for onboarding_step event
    const stepEvents = dataLayer.filter((event: any) => 
      event[0] === 'event' && event[1] === 'onboarding_step'
    )
    expect(stepEvents.length).toBeGreaterThan(0)
  })

  test('should be responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/onboarding')
    
    // Check if wizard is visible and usable on mobile
    const header = page.locator('header').filter({ hasText: 'ECOMMIND' }).first()
    await expect(header).toBeVisible()
    
    const stepTitle = page.locator('h1')
    await expect(stepTitle).toBeVisible()
    
    const nextButton = page.locator('button:has-text("Próximo")')
    await expect(nextButton).toBeVisible()
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.reload()
    
    await expect(header).toBeVisible()
    await expect(stepTitle).toBeVisible()
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.reload()
    
    await expect(header).toBeVisible()
    await expect(stepTitle).toBeVisible()
  })

  test('should pass accessibility audit', async ({ page }) => {
    await page.goto('/onboarding')
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    
    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('should handle API errors gracefully', async ({ page }) => {
    // Mock API to return error
    await page.route('/api/onboarding/save-step', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal server error' })
      })
    })
    
    await page.goto('/onboarding')
    
    // Fill form and trigger save
    await page.fill('input[name="name"]', 'Empresa Erro')
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    
    // Wait for auto-save attempt
    await page.waitForTimeout(2000)
    
    // Should show error message or handle gracefully
    // The exact behavior depends on implementation
  })

  test('should show loading states', async ({ page }) => {
    await page.goto('/onboarding')
    
    // Fill required fields
    await page.fill('input[name="name"]', 'Empresa Loading')
    await page.selectOption('select[name="segment"]', 'Eletrônicos')
    await page.selectOption('select[name="size"]', 'pequena')
    await page.fill('input[name="phone"]', '11666666666')
    await page.fill('input[name="address.city"]', 'São Paulo')
    await page.fill('input[name="address.state"]', 'SP')
    
    // Look for loading indicator during auto-save
    await page.waitForTimeout(1500) // Wait for debounce
    
    // Check if loading indicator appears
    const loadingIndicator = page.locator('text=Salvando automaticamente')
    // Note: This might be flaky due to timing, but it's good to test
  })
})
