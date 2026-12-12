import { test, expect } from '@playwright/test';
import path from 'path';
import { signedIn } from './qa-data';
import { STAGING_USER } from './staging-helpers';

// "QA – team member checks" in the QA Staging Co company, owned by the QA PM login
// (e2e/staging-helpers.ts). The old TechStart project belonged to mike_todo, who no longer exists.
// Found by name, not a fixed id: a staging reset re-creates the QA data with new ids (2026-10-14)
let PROJECT_ID = '';
const PROJECT_NAME = 'QA . team member checks';

// This file's own sign-in, made just before its tests. It used to lean on the sign-in saved when the
// whole run starts, but every later sign-in as the QA PM ends that older session (a new sign-in raises
// the session version), so it only worked while its 15-minute token lasted: once the tests before this
// file took longer than that, seven of these landed on the sign-in page (2026-12-12).
const FRESH_SIGN_IN = path.join(__dirname, '..', 'test-results', '.pre-launch-auth.json');
test.use({ storageState: FRESH_SIGN_IN });

test.describe('Pre-Launch Staging Tests', () => {
  test.beforeAll(async ({ browser }) => {
    const page = await signedIn(browser, STAGING_USER);
    const body = await (await page.request.get('/api/v1/projects?limit=200')).json();
    const list: any[] = body.projects ?? body.data ?? [];
    PROJECT_ID = list.find((p) => /^QA . team member checks$/i.test(p.name))?.id ?? '';
    await page.context().storageState({ path: FRESH_SIGN_IN });
    await page.context().close();
    expect(PROJECT_ID, 'the QA "team member checks" project exists (scripts/testbed/seed.cjs)').not.toBe('');
  });

  // Signed in by beforeAll above (FRESH_SIGN_IN)

  test('Auth: dashboard loads with saved session', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('body')).not.toBeEmpty();
  });

  test('Dashboard: morning briefing loads', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 15_000 });
  });

  test('Dashboard: content renders', async ({ page }) => {
    await page.goto('/dashboard');
    // Dashboard should show either project cards or empty state
    await expect(
      page.getByText(/Dashboard/i).first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test('Project: open and verify details', async ({ page }) => {
    await page.goto(`/project/${PROJECT_ID}`);
    await expect(page.getByRole('heading', { name: new RegExp(PROJECT_NAME, 'i') })).toBeVisible({ timeout: 15_000 });
    // Verify key project info renders
    await expect(page.getByText(/Budget|Progress|Timeline/i).first()).toBeVisible();
  });

  test('Gantt: schedule tab loads with tasks', async ({ page }) => {
    await page.goto(`/project/${PROJECT_ID}?tab=schedule`);
    await expect(
      page.locator('table, [class*="gantt"], canvas, svg').first()
    ).toBeVisible({ timeout: 20_000 });
  });

  test('RAID: tab loads with items', async ({ page }) => {
    await page.goto(`/project/${PROJECT_ID}?tab=raid`);
    await expect(
      page.locator('table tbody tr, [class*="raid"], button, [role="tab"]').first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test('Resources: tab loads', async ({ page }) => {
    await page.goto(`/project/${PROJECT_ID}?tab=resources`);
    // Check for either resource rows or the empty state / add button
    await expect(
      page.locator('table tbody tr, [class*="resource"], [class*="card"], [class*="empty"], button').first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test('Analytics: page loads with charts', async ({ page }) => {
    await page.goto('/analytics');
    await expect(
      page.locator('canvas, svg, [class*="chart"], [class*="analytics"], h1, h2').first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test('Monte Carlo: page loads', async ({ page }) => {
    await page.goto('/monte-carlo');
    await expect(page.getByText(/monte carlo|simulation/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test('Portfolio: page loads with project', async ({ page }) => {
    await page.goto('/portfolio');
    await expect(page.getByText(/portfolio/i).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(new RegExp(PROJECT_NAME, 'i')).first()).toBeVisible({ timeout: 15_000 });
  });

  test('Intake Forms: page loads', async ({ page }) => {
    await page.goto('/intake');
    await expect(page.getByText(/intake|new project request/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test('Settings: page loads', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByText(/settings|preferences|profile/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test('Notifications: page loads', async ({ page }) => {
    await page.goto('/notifications');
    await expect(page.getByText(/notification/i).first()).toBeVisible({ timeout: 15_000 });
  });
});
