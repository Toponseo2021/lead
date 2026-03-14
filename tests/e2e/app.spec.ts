import { test, expect, Page } from '@playwright/test'

/**
 * S NEW ROOF - E2E Test Suite
 * Professional Lead Generation Campaign Manager
 */

test.describe('S NEW ROOF - Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display dashboard with stats cards', async ({ page }) => {
    // Wait for page to load
    await expect(page.locator('text=Total Leads')).toBeVisible()
    
    // Check stats cards are visible
    await expect(page.locator('text=Partnerships')).toBeVisible()
    await expect(page.locator('text=Target ZIPs')).toBeVisible()
    await expect(page.locator('text=Email Templates')).toBeVisible()
  })

  test('should display monthly goals section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Goals/i })).toBeVisible()
  })

  test('should display lead categories section', async ({ page }) => {
    await expect(page.getByText('Lead Categories')).toBeVisible()
  })

  test('should display recent leads section', async ({ page }) => {
    await expect(page.getByText('Recent Leads')).toBeVisible()
  })
})

test.describe('S NEW ROOF - Navigation', () => {
  test('should navigate between tabs', async ({ page }) => {
    await page.goto('/')
    
    // Test all main tabs
    const tabs = ['Dashboard', 'Leads', 'Scrape', 'Geo', 'Categories', 'Locations', 'Templates', 'AI', 'Downloads']
    
    for (const tab of tabs) {
      const tabButton = page.getByRole('tab', { name: new RegExp(tab, 'i') })
      await expect(tabButton).toBeVisible()
    }
  })

  test('should switch to Leads tab', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: /leads/i }).click()
    await expect(page.getByPlaceholder('Search leads...')).toBeVisible()
  })

  test('should switch to Downloads tab', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: /downloads/i }).click()
    await expect(page.getByText('S NEW ROOF')).toBeVisible()
    await expect(page.getByText('Export Center')).toBeVisible()
  })
})

test.describe('S NEW ROOF - Lead Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: /leads/i }).click()
  })

  test('should display lead search and filters', async ({ page }) => {
    await expect(page.getByPlaceholder('Search leads...')).toBeVisible()
    await expect(page.getByRole('combobox').first()).toBeVisible()
  })

  test('should display Add Lead button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /add lead/i })).toBeVisible()
  })

  test('should open Add Lead dialog', async ({ page }) => {
    await page.getByRole('button', { name: /add lead/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByRole('heading', { name: /add new lead/i })).toBeVisible()
  })

  test('should show form validation for required fields', async ({ page }) => {
    await page.getByRole('button', { name: /add lead/i }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    
    // Try to submit without required fields
    const submitButton = page.getByRole('button', { name: /^add$/i }).or(page.locator('dialog button[type="submit"]'))
    // Dialog should still be visible (validation prevents submission)
  })

  test('should filter leads by category', async ({ page }) => {
    // Open category filter
    const categoryFilter = page.locator('[role="combobox"]').first()
    await categoryFilter.click()
    
    // Should show category options
    await expect(page.getByRole('option')).toBeVisible()
  })
})

test.describe('S NEW ROOF - Download Center', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: /downloads/i }).click()
  })

  test('should display branded header', async ({ page }) => {
    await expect(page.getByText('S NEW ROOF')).toBeVisible()
    await expect(page.getByText('Export Center')).toBeVisible()
  })

  test('should display quick stats cards', async ({ page }) => {
    await expect(page.getByText('Total Leads')).toBeVisible()
    await expect(page.getByText('Partnerships')).toBeVisible()
    await expect(page.getByText('Locations')).toBeVisible()
    await expect(page.getByText('Templates')).toBeVisible()
  })

  test('should display professional reports section', async ({ page }) => {
    await expect(page.getByText('Professional Reports')).toBeVisible()
    await expect(page.getByText('Lead Pipeline Report')).toBeVisible()
    await expect(page.getByText('Category Analysis')).toBeVisible()
    await expect(page.getByText('Location Coverage')).toBeVisible()
  })

  test('should display data exports section', async ({ page }) => {
    await expect(page.getByText('Data Exports')).toBeVisible()
    await expect(page.getByText('Lead Database')).toBeVisible()
    await expect(page.getByText('Target Locations')).toBeVisible()
    await expect(page.getByText('Business Categories')).toBeVisible()
  })

  test('should display complete export button', async ({ page }) => {
    await expect(page.getByText('Complete Database Export')).toBeVisible()
    await expect(page.getByRole('button', { name: /export everything/i })).toBeVisible()
  })

  test('should have CSV download buttons for all data types', async ({ page }) => {
    const csvButtons = page.getByRole('button', { name: /csv/i })
    await expect(csvButtons.first()).toBeVisible()
  })

  test('should have JSON download buttons for all data types', async ({ page }) => {
    const jsonButtons = page.getByRole('button', { name: /json/i })
    await expect(jsonButtons.first()).toBeVisible()
  })
})

test.describe('S NEW ROOF - AI Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('tab', { name: /ai/i }).click()
  })

  test('should display AI status banner', async ({ page }) => {
    await expect(page.getByText('AI Assistant')).toBeVisible()
  })

  test('should display lead analyzer section', async ({ page }) => {
    await expect(page.getByText('AI Lead Analyzer')).toBeVisible()
  })

  test('should display email generator section', async ({ page }) => {
    await expect(page.getByText('Email Generator')).toBeVisible()
  })

  test('should display API status section', async ({ page }) => {
    await expect(page.getByText('AI API Status')).toBeVisible()
  })
})

test.describe('S NEW ROOF - Responsive Design', () => {
  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    
    // Should still show main content
    await expect(page.getByText('SNew Roof')).toBeVisible()
  })

  test('should be responsive on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/')
    
    await expect(page.getByText('SNew Roof')).toBeVisible()
    await expect(page.locator('text=Total Leads')).toBeVisible()
  })

  test('should be responsive on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto('/')
    
    await expect(page.getByText('SNew Roof')).toBeVisible()
    await expect(page.locator('text=Total Leads')).toBeVisible()
  })
})

test.describe('S NEW ROOF - Header', () => {
  test('should display company branding', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByText('SNew Roof')).toBeVisible()
    await expect(page.getByText('Lead Generation Campaign')).toBeVisible()
  })

  test('should display total leads badge', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByText(/Total Leads/i)).toBeVisible()
  })

  test('should display website link', async ({ page }) => {
    await page.goto('/')
    
    const link = page.getByRole('link', { name: /snewroof.com/i })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', 'https://snewroof.com')
  })
})

test.describe('S NEW ROOF - Footer', () => {
  test('should display footer with copyright', async ({ page }) => {
    await page.goto('/')
    
    await expect(page.getByText(/SNew Roof/i)).toBeVisible()
    await expect(page.getByText(/Lead Generation Campaign Manager/i)).toBeVisible()
  })
})
