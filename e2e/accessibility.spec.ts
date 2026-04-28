/**
 * Accessibility smoke tests using @axe-core/playwright.
 * Checks major pages for WCAG 2.1 AA violations.
 *
 * Run: pnpm test:e2e --project=chromium e2e/accessibility.spec.ts
 *
 * NOTE: These tests detect automated accessibility issues only.
 * Full WCAG compliance requires manual testing with assistive technologies.
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function injectFakeAuth(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    const fakeUser = { id: '1', name: 'Test User', email: 'admin@nrlm.gov.in', role: 'national' };
    localStorage.setItem('lakhpati_auth_token', 'fake-test-token');
    localStorage.setItem('lakhpati_auth_user', JSON.stringify(fakeUser));
  });
}

const PAGES = [
  { name: 'Login', path: '/login' },
  { name: 'Executive Overview', path: '/', auth: true },
  { name: 'Lakhpati Progress', path: '/progress', auth: true },
  { name: 'Geographic Performance', path: '/geography', auth: true },
  { name: 'Data Quality', path: '/data-quality', auth: true },
];

for (const { name, path, auth } of PAGES) {
  test(`Accessibility: ${name} has no critical violations`, async ({ page }) => {
    if (auth) await injectFakeAuth(page);
    await page.goto(path);
    await page.waitForTimeout(1500); // allow page to render

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .exclude('#radix-portal') // exclude portals/modals from scan
      .analyze();

    // Filter to critical and serious violations only
    const critical = results.violations.filter(v =>
      v.impact === 'critical' || v.impact === 'serious'
    );

    if (critical.length > 0) {
      console.log(`\n${name} — ${critical.length} critical/serious violations:`);
      critical.forEach(v => {
        console.log(`  [${v.impact}] ${v.id}: ${v.description}`);
        v.nodes.slice(0, 2).forEach(n => console.log(`    → ${n.html.slice(0, 100)}`));
      });
    }

    expect(critical, `${name} has ${critical.length} critical/serious accessibility violations`).toHaveLength(0);
  });
}

// Keyboard navigation test
test('Login page is keyboard navigable', async ({ page }) => {
  await page.goto('/login');
  // Tab through form elements
  await page.keyboard.press('Tab');
  const focused1 = await page.evaluate(() => document.activeElement?.tagName);
  expect(['INPUT', 'BUTTON', 'A']).toContain(focused1);

  await page.keyboard.press('Tab');
  const focused2 = await page.evaluate(() => document.activeElement?.tagName);
  expect(['INPUT', 'BUTTON', 'A']).toContain(focused2);
});

// Form labels test
test('Login form has proper labels', async ({ page }) => {
  await page.goto('/login');
  const emailInput = page.getByLabel('Email');
  const passwordInput = page.getByLabel('Password');
  await expect(emailInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
});
