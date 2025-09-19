import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Landing Page Smoke Tests', () => {
  test('should render hero section with CTA', async ({ page }) => {
    await page.goto('/')
    
    // Check hero section exists
    const hero = page.locator('[data-hero]')
    await expect(hero).toBeVisible()
    
    // Check main CTA button
    const ctaButton = page.locator('[data-hero] button').first()
    await expect(ctaButton).toBeVisible()
    await expect(ctaButton).toBeEnabled()
    
    // Check hero title
    const title = page.locator('h1').first()
    await expect(title).toBeVisible()
    await expect(title).toContainText('Futuro das Vendas')
  })

  test('should render all main sections', async ({ page }) => {
    await page.goto('/')
    
    // Check all required sections exist
    const sections = [
      '[data-hero]',
      '[data-section="modulos"]',
      '[data-section="como-funciona"]', 
      '[data-pricing]',
      '[data-section="faq"]'
    ]
    
    for (const selector of sections) {
      const section = page.locator(selector)
      await expect(section).toBeVisible()
    }
  })

  test('should have working navigation', async ({ page }) => {
    await page.goto('/')
    
    // Check header navigation
    const header = page.locator('header')
    await expect(header).toBeVisible()
    
    // Check navigation links
    const navLinks = page.locator('nav a')
    const linkCount = await navLinks.count()
    expect(linkCount).toBeGreaterThan(0)
    
    // Test anchor navigation
    const pricingLink = page.locator('a[href="#precos"]').first()
    if (await pricingLink.isVisible()) {
      await pricingLink.click()
      await page.waitForTimeout(1000) // Wait for scroll
      
      const pricingSection = page.locator('[data-pricing]')
      await expect(pricingSection).toBeInViewport()
    }
  })

  test('should have accessible pricing section', async ({ page }) => {
    await page.goto('/')
    
    // Navigate to pricing
    await page.locator('[data-pricing]').scrollIntoViewIfNeeded()
    
    // Check pricing cards exist
    const pricingCards = page.locator('[data-pricing] .pricing-card, [data-pricing] [class*="card"]')
    const cardCount = await pricingCards.count()
    expect(cardCount).toBeGreaterThan(0)
    
    // Check CTA buttons in pricing
    const pricingCTAs = page.locator('[data-pricing] button')
    const ctaCount = await pricingCTAs.count()
    expect(ctaCount).toBeGreaterThan(0)
  })

  test('should have working FAQ section', async ({ page }) => {
    await page.goto('/')
    
    // Navigate to FAQ
    await page.locator('[data-section="faq"]').scrollIntoViewIfNeeded()
    
    // Check FAQ items exist
    const faqItems = page.locator('[data-section="faq"] [data-state], [data-section="faq"] .accordion-item')
    const itemCount = await faqItems.count()
    expect(itemCount).toBeGreaterThan(0)
    
    // Test FAQ interaction
    const firstFAQ = faqItems.first()
    if (await firstFAQ.isVisible()) {
      await firstFAQ.click()
      await page.waitForTimeout(500) // Wait for animation
    }
  })

  test('should pass accessibility audit', async ({ page }) => {
    await page.goto('/')
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    
    expect(accessibilityScanResults.violations).toEqual([])
  })

  test('should have proper meta tags', async ({ page }) => {
    await page.goto('/')
    
    // Check title
    const title = await page.title()
    expect(title).toContain('ECOMMIND')
    
    // Check meta description
    const description = page.locator('meta[name="description"]')
    await expect(description).toHaveAttribute('content', /.*/)
    
    // Check Open Graph tags
    const ogTitle = page.locator('meta[property="og:title"]')
    await expect(ogTitle).toHaveAttribute('content', /.*/)
    
    const ogDescription = page.locator('meta[property="og:description"]')
    await expect(ogDescription).toHaveAttribute('content', /.*/)
  })

  test('should track analytics events', async ({ page }) => {
    // Mock analytics tracking
    await page.addInitScript(() => {
      window.dataLayer = []
      window.gtag = (...args: any[]) => {
        window.dataLayer.push(args)
      }
    })
    
    await page.goto('/')
    
    // Click hero CTA and check if event is tracked
    const ctaButton = page.locator('[data-hero] button').first()
    await ctaButton.click()
    
    // Check if analytics event was fired
    const dataLayer = await page.evaluate(() => window.dataLayer)
    expect(dataLayer.length).toBeGreaterThan(0)
  })

  test('should be responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    
    // Check hero is visible on mobile
    const hero = page.locator('[data-hero]')
    await expect(hero).toBeVisible()
    
    // Check navigation works on mobile
    const header = page.locator('header')
    await expect(header).toBeVisible()
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.reload()
    
    await expect(hero).toBeVisible()
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.reload()
    
    await expect(hero).toBeVisible()
  })
})
