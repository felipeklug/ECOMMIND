import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Dashboard Smoke Tests', () => {
  test('should render dashboard with all widgets', async ({ page }) => {
    await page.goto('/app')
    
    // Check main dashboard title
    const title = page.locator('h1')
    await expect(title).toContainText('Dashboard')
    
    // Check refresh button exists
    const refreshButton = page.locator('button:has-text("Atualizar")')
    await expect(refreshButton).toBeVisible()
    
    // Check KPI widgets
    await expect(page.locator('text=Vendas Hoje')).toBeVisible()
    await expect(page.locator('text=Pedidos do Dia')).toBeVisible()
    
    // Check operational widgets
    await expect(page.locator('text=Itens com Ruptura')).toBeVisible()
    await expect(page.locator('text=Tickets Abertos')).toBeVisible()
    
    // Check AI widget
    await expect(page.locator('text=Alertas de IA')).toBeVisible()
    
    // Check ETL feed
    await expect(page.locator('text=Feed ETL')).toBeVisible()
  })

  test('should load data in widgets', async ({ page }) => {
    await page.goto('/app')
    
    // Wait for data to load (should show actual values, not loading states)
    await page.waitForTimeout(2000)
    
    // Check if KPI widgets show currency values (R$)
    const salesWidget = page.locator('text=Vendas Hoje').locator('..')
    await expect(salesWidget).toContainText('R$')
    
    // Check if orders widget shows numbers
    const ordersWidget = page.locator('text=Pedidos do Dia').locator('..')
    // Should contain numbers, not just dashes
    await expect(ordersWidget).not.toContainText('--')
  })

  test('should handle refresh functionality', async ({ page }) => {
    await page.goto('/app')
    
    // Wait for initial load
    await page.waitForTimeout(1000)
    
    // Click refresh button
    const refreshButton = page.locator('button:has-text("Atualizar")')
    await refreshButton.click()
    
    // Should show loading state briefly
    await expect(refreshButton).toBeDisabled()
    
    // Wait for refresh to complete
    await page.waitForTimeout(1000)
    
    // Button should be enabled again
    await expect(refreshButton).toBeEnabled()
  })

  test('should be responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/app')
    
    // Check if dashboard is visible on mobile
    const title = page.locator('h1')
    await expect(title).toBeVisible()
    
    // Check if widgets stack vertically
    const widgets = page.locator('[class*="grid"]').first()
    await expect(widgets).toBeVisible()
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.reload()
    
    await expect(title).toBeVisible()
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.reload()
    
    await expect(title).toBeVisible()
  })

  test('should show ETL feed with status indicators', async ({ page }) => {
    await page.goto('/app')
    
    // Wait for ETL feed to load
    await page.waitForTimeout(2000)
    
    const etlFeed = page.locator('text=Feed ETL').locator('..')
    
    // Should show ETL items with status badges
    await expect(etlFeed).toBeVisible()
    
    // Look for status indicators (success, error, running, pending)
    const statusBadges = etlFeed.locator('[class*="badge"]')
    await expect(statusBadges.first()).toBeVisible()
  })

  test('should track analytics', async ({ page }) => {
    // Mock analytics tracking
    await page.addInitScript(() => {
      window.dataLayer = []
      window.gtag = (...args: any[]) => {
        window.dataLayer.push(args)
      }
    })
    
    await page.goto('/app')
    
    // Wait for analytics to fire
    await page.waitForTimeout(1000)
    
    // Check if analytics event was fired
    const dataLayer = await page.evaluate(() => window.dataLayer)
    expect(dataLayer.length).toBeGreaterThan(0)
    
    // Check for dashboard_view event
    const dashboardEvents = dataLayer.filter((event: any) => 
      event[0] === 'event' && event[1] === 'dashboard_view'
    )
    expect(dashboardEvents.length).toBeGreaterThan(0)
  })

  test('should handle API errors gracefully', async ({ page }) => {
    // Mock API to return error
    await page.route('/api/dashboard/summary', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal server error' })
      })
    })
    
    await page.goto('/app')
    
    // Wait for error state
    await page.waitForTimeout(2000)
    
    // Should show error states in widgets instead of crashing
    const errorMessages = page.locator('text=Erro ao carregar')
    await expect(errorMessages.first()).toBeVisible()
  })

  test('should show loading states', async ({ page }) => {
    // Slow down API responses
    await page.route('/api/dashboard/**', route => {
      setTimeout(() => route.continue(), 2000)
    })
    
    await page.goto('/app')
    
    // Should show loading states initially
    const skeletons = page.locator('[class*="animate-pulse"]')
    await expect(skeletons.first()).toBeVisible()
    
    // Wait for loading to complete
    await page.waitForTimeout(3000)
    
    // Loading states should be gone
    await expect(skeletons.first()).not.toBeVisible()
  })

  test('should pass accessibility audit', async ({ page }) => {
    await page.goto('/app')
    
    // Wait for content to load
    await page.waitForTimeout(2000)
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    
    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('should show real-time updates', async ({ page }) => {
    await page.goto('/app')
    
    // Check for last update timestamp
    const lastUpdate = page.locator('text=Última atualização')
    await expect(lastUpdate).toBeVisible()
    
    // Check for auto-refresh info
    const autoRefresh = page.locator('text=Próxima atualização automática')
    await expect(autoRefresh).toBeVisible()
  })

  test('should handle widget interactions', async ({ page }) => {
    await page.goto('/app')
    
    // Wait for data to load
    await page.waitForTimeout(2000)
    
    // Look for interactive elements in widgets
    const externalLinks = page.locator('[class*="external-link"], button:has([class*="external-link"])')
    if (await externalLinks.count() > 0) {
      await expect(externalLinks.first()).toBeVisible()
    }
    
    // Look for retry buttons in error states
    const retryButtons = page.locator('button:has-text("Tentar novamente")')
    if (await retryButtons.count() > 0) {
      await expect(retryButtons.first()).toBeVisible()
    }
  })
})
