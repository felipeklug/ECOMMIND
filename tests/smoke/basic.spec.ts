import { test, expect } from '@playwright/test';

test.describe('Smoke Tests - Basic Functionality', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/');
    
    // Check if the page loads
    await expect(page).toHaveTitle(/ECOMMIND/);
    
    // Check if main heading is visible
    await expect(page.locator('h1')).toBeVisible();
    
    // Check if CTAs are present
    await expect(page.locator('text=Começar agora')).toBeVisible();
  });

  test('navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Check if navigation links work (if they exist)
    const functionalitiesLink = page.locator('a[href*="#funcionalidades"]');
    if (await functionalitiesLink.count() > 0) {
      await functionalitiesLink.click();
      await expect(page.url()).toContain('#funcionalidades');
    }
  });

  test('page is responsive', async ({ page }) => {
    await page.goto('/');
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('h1')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('h1')).toBeVisible();
  });
});
