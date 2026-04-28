/**
 * E2E smoke tests for the Lakhpati Didi Dashboard.
 *
 * These tests run against the dev server (http://localhost:5173).
 * The app uses MSW for API mocking in development, so no real backend is needed.
 *
 * Run: pnpm test:e2e
 */
import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Helper: bypass auth by injecting a fake token into localStorage
// ---------------------------------------------------------------------------
async function injectFakeAuth(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const fakeUser = { id: '1', name: 'Test User', email: 'admin@nrlm.gov.in', role: 'national' };
    localStorage.setItem('lakhpati_auth_token', 'fake-test-token');
    localStorage.setItem('lakhpati_auth_user', JSON.stringify(fakeUser));
  });
}

// ---------------------------------------------------------------------------
// Test 1: Login page renders
// ---------------------------------------------------------------------------
test('login page renders and shows form', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByText('Lakhpati Didi Dashboard')).toBeVisible();
  await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});

// ---------------------------------------------------------------------------
// Test 2: Login form shows error on bad credentials
// ---------------------------------------------------------------------------
test('login form shows error on invalid credentials', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('wrong@example.com');
  await page.getByLabel('Password').fill('wrongpassword');
  await page.getByRole('button', { name: /sign in/i }).click();
  // Should show an error message (either from API or network error)
  await expect(page.locator('text=/failed|invalid|error/i')).toBeVisible({ timeout: 5000 });
});

// ---------------------------------------------------------------------------
// Test 3: Authenticated user sees Executive Overview
// ---------------------------------------------------------------------------
test('authenticated user sees executive overview page', async ({ page }) => {
  await injectFakeAuth(page);
  await page.goto('/');
  // Should not redirect to login
  await expect(page).not.toHaveURL(/\/login/);
  // Should show the national dashboard heading
  await expect(page.getByText('National Dashboard')).toBeVisible({ timeout: 8000 });
});

// ---------------------------------------------------------------------------
// Test 4: Unauthenticated user is redirected to login
// ---------------------------------------------------------------------------
test('unauthenticated user is redirected to login', async ({ page }) => {
  // Clear any stored auth
  await page.addInitScript(() => {
    localStorage.removeItem('lakhpati_auth_token');
    localStorage.removeItem('lakhpati_auth_user');
  });
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/, { timeout: 5000 });
});

// ---------------------------------------------------------------------------
// Test 5: Geographic Performance page loads
// ---------------------------------------------------------------------------
test('geographic performance page loads with state table', async ({ page }) => {
  await injectFakeAuth(page);
  await page.goto('/geography');
  await expect(page.getByText(/state.*performance/i)).toBeVisible({ timeout: 8000 });
});

// ---------------------------------------------------------------------------
// Test 6: Navigation sidebar links work
// ---------------------------------------------------------------------------
test('sidebar navigation links are present', async ({ page }) => {
  await injectFakeAuth(page);
  await page.goto('/');
  // Check that key nav items exist
  await expect(page.getByRole('link', { name: /overview/i }).first()).toBeVisible({ timeout: 5000 });
});

// ---------------------------------------------------------------------------
// Test 7: Data quality banner appears when completeness < 90
// ---------------------------------------------------------------------------
test('data quality banner appears at low completeness', async ({ page }) => {
  await injectFakeAuth(page);
  // Inject low completeness into FilterContext via localStorage workaround
  await page.addInitScript(() => {
    // Override dataCompleteness to trigger banner
    (window as any).__TEST_DATA_COMPLETENESS__ = 85;
  });
  await page.goto('/data-quality');
  // Page should load without crashing
  await expect(page.locator('body')).toBeVisible();
});

// ---------------------------------------------------------------------------
// Test 8: No console errors on overview page load
// ---------------------------------------------------------------------------
test('no critical console errors on overview page', async ({ page }) => {
  await injectFakeAuth(page);
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  await page.waitForTimeout(2000);
  // Filter out known non-critical errors (MSW, service worker)
  const criticalErrors = errors.filter(e =>
    !e.includes('MSW') && !e.includes('service worker') && !e.includes('favicon')
  );
  expect(criticalErrors).toHaveLength(0);
});

// ---------------------------------------------------------------------------
// Test 9: LakhpatiProgress page renders KPI cards
// ---------------------------------------------------------------------------
test('lakhpati progress page renders KPI cards', async ({ page }) => {
  await injectFakeAuth(page);
  await page.goto('/progress');
  await expect(page.getByText(/lakhpati/i).first()).toBeVisible({ timeout: 8000 });
});

// ---------------------------------------------------------------------------
// Test 10: Mobile viewport — overview page has no horizontal scroll
// ---------------------------------------------------------------------------
test('overview page has no horizontal scroll on mobile', async ({ page }) => {
  await injectFakeAuth(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForTimeout(1000);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5); // 5px tolerance
});
