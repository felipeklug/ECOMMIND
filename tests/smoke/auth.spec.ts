import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Auth Pages Smoke Tests', () => {
  test.describe('Login Page', () => {
    test('should render login form', async ({ page }) => {
      await page.goto('/login')
      
      // Check login form exists
      const loginForm = page.locator('form, [data-auth="login"]')
      await expect(loginForm).toBeVisible()
      
      // Check email input
      const emailInput = page.locator('input[type="email"], input[name="email"]')
      await expect(emailInput).toBeVisible()
      
      // Check password input
      const passwordInput = page.locator('input[type="password"], input[name="password"]')
      await expect(passwordInput).toBeVisible()
      
      // Check submit button
      const submitButton = page.locator('button[type="submit"], button:has-text("Entrar")')
      await expect(submitButton).toBeVisible()
    })

    test('should have Google login option', async ({ page }) => {
      await page.goto('/login')
      
      // Check Google login button
      const googleButton = page.locator('button:has-text("Google"), button:has-text("Continuar com Google")')
      await expect(googleButton).toBeVisible()
      await expect(googleButton).toBeEnabled()
    })

    test('should validate form inputs', async ({ page }) => {
      await page.goto('/login')
      
      // Try to submit empty form
      const submitButton = page.locator('button[type="submit"], button:has-text("Entrar")')
      await submitButton.click()
      
      // Check for validation (HTML5 or custom)
      const emailInput = page.locator('input[type="email"], input[name="email"]')
      const isRequired = await emailInput.getAttribute('required')
      expect(isRequired).not.toBeNull()
    })

    test('should have link to signup', async ({ page }) => {
      await page.goto('/login')
      
      // Check signup link
      const signupLink = page.locator('a[href="/signup"], a:has-text("Criar conta")')
      await expect(signupLink).toBeVisible()
    })

    test('should have forgot password link', async ({ page }) => {
      await page.goto('/login')
      
      // Check forgot password link
      const forgotLink = page.locator('a[href="/forgot-password"], a:has-text("Esqueci")')
      await expect(forgotLink).toBeVisible()
    })

    test('should not show header/footer', async ({ page }) => {
      await page.goto('/login')
      
      // Check that main site header is not present
      const siteHeader = page.locator('header nav')
      await expect(siteHeader).not.toBeVisible()
      
      // Check that footer is not present
      const siteFooter = page.locator('footer')
      await expect(siteFooter).not.toBeVisible()
    })

    test('should have back button', async ({ page }) => {
      await page.goto('/login')
      
      // Check back button exists
      const backButton = page.locator('a:has-text("Voltar"), button:has-text("Voltar")')
      await expect(backButton).toBeVisible()
      
      // Test back button functionality
      await backButton.click()
      await expect(page).toHaveURL('/')
    })

    test('should pass accessibility audit', async ({ page }) => {
      await page.goto('/login')
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      
      expect(accessibilityScanResults.violations).toEqual([])
    })

    test('should be responsive', async ({ page }) => {
      // Test mobile
      await page.setViewportSize({ width: 375, height: 667 })
      await page.goto('/login')
      
      const loginForm = page.locator('form, [data-auth="login"]')
      await expect(loginForm).toBeVisible()
      
      // Test tablet
      await page.setViewportSize({ width: 768, height: 1024 })
      await page.reload()
      await expect(loginForm).toBeVisible()
      
      // Test desktop
      await page.setViewportSize({ width: 1920, height: 1080 })
      await page.reload()
      await expect(loginForm).toBeVisible()
    })
  })

  test.describe('Signup Page', () => {
    test('should render signup form', async ({ page }) => {
      await page.goto('/signup')
      
      // Check signup form exists
      const signupForm = page.locator('form, [data-auth="signup"]')
      await expect(signupForm).toBeVisible()
      
      // Check required inputs exist
      const emailInput = page.locator('input[type="email"], input[name="email"]')
      await expect(emailInput).toBeVisible()
      
      const passwordInput = page.locator('input[type="password"], input[name="password"]')
      await expect(passwordInput).toBeVisible()
      
      // Check submit button
      const submitButton = page.locator('button[type="submit"], button:has-text("Criar")')
      await expect(submitButton).toBeVisible()
    })

    test('should have Google signup option', async ({ page }) => {
      await page.goto('/signup')
      
      // Check Google signup button
      const googleButton = page.locator('button:has-text("Google"), button:has-text("Continuar com Google")')
      await expect(googleButton).toBeVisible()
    })

    test('should have link to login', async ({ page }) => {
      await page.goto('/signup')
      
      // Check login link
      const loginLink = page.locator('a[href="/login"], a:has-text("Entrar"), a:has-text("login")')
      await expect(loginLink).toBeVisible()
    })

    test('should validate form inputs', async ({ page }) => {
      await page.goto('/signup')
      
      // Try to submit empty form
      const submitButton = page.locator('button[type="submit"], button:has-text("Criar")')
      await submitButton.click()
      
      // Check for validation
      const emailInput = page.locator('input[type="email"], input[name="email"]')
      const isRequired = await emailInput.getAttribute('required')
      expect(isRequired).not.toBeNull()
    })

    test('should not show header/footer', async ({ page }) => {
      await page.goto('/signup')
      
      // Check that main site header is not present
      const siteHeader = page.locator('header nav')
      await expect(siteHeader).not.toBeVisible()
      
      // Check that footer is not present
      const siteFooter = page.locator('footer')
      await expect(siteFooter).not.toBeVisible()
    })

    test('should pass accessibility audit', async ({ page }) => {
      await page.goto('/signup')
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      
      expect(accessibilityScanResults.violations).toEqual([])
    })
  })

  test.describe('Auth Flow Integration', () => {
    test('should navigate between login and signup', async ({ page }) => {
      // Start at login
      await page.goto('/login')
      
      // Go to signup
      const signupLink = page.locator('a[href="/signup"], a:has-text("Criar conta")')
      await signupLink.click()
      await expect(page).toHaveURL('/signup')
      
      // Go back to login
      const loginLink = page.locator('a[href="/login"], a:has-text("Entrar")')
      await loginLink.click()
      await expect(page).toHaveURL('/login')
    })

    test('should track auth analytics events', async ({ page }) => {
      // Mock analytics
      await page.addInitScript(() => {
        window.dataLayer = []
        window.gtag = (...args: any[]) => {
          window.dataLayer.push(args)
        }
      })
      
      await page.goto('/login')
      
      // Fill form and submit
      await page.fill('input[type="email"]', 'test@example.com')
      await page.fill('input[type="password"]', 'password123')
      
      const submitButton = page.locator('button[type="submit"]')
      await submitButton.click()
      
      // Check if analytics event was fired
      const dataLayer = await page.evaluate(() => window.dataLayer)
      expect(dataLayer.length).toBeGreaterThan(0)
    })
  })
})
