import { test, expect, Browser } from '@playwright/test';
import { STAGING_URL } from './staging-helpers';

/**
 * Sign-up on real staging, the way a stranger does it: the form, the "Confirm your email"
 * screen, and the two refusals that follow (sign-in before the email is confirmed; the same
 * email a second time).
 *
 * The address is the email provider's own test mailbox (delivered+<label>@resend.dev): the
 * confirmation email is really sent and accepted, reaches nobody, and cannot bounce. Each run
 * leaves one unconfirmed account and its company row on staging; no company database is built
 * until an email is confirmed, so nothing heavier is left behind. It needs the human check
 * (Turnstile) off on staging, as it is on production: with keys in staging's .env the server
 * rightly refuses an automated sign-up (400, "We could not confirm you are a person").
 * Staging only: never point
 * this at production.
 */

const stamp = Date.now().toString(36);
const email = `delivered+qa-signup-${stamp}@resend.dev`;
const password = `Qa-${stamp}-signup!`;

/** A visitor: no saved session (the suite's default is the signed-in QA PM) */
async function visitor(browser: Browser) {
  const ctx = await browser.newContext({ baseURL: STAGING_URL, storageState: { cookies: [], origins: [] } });
  return ctx.newPage();
}

async function fillForm(page: Awaited<ReturnType<typeof visitor>>) {
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Start your free 7-day trial' })).toBeVisible();
  await page.fill('#fullName', `QA Signup ${stamp}`);
  await page.fill('#email', email);
  await page.fill('#password', password);
}

test.describe.configure({ mode: 'serial' });

test('a visitor signs up and is told to confirm their email', async ({ browser }) => {
  const page = await visitor(browser);
  await fillForm(page);

  // nothing can be sent until the terms are accepted
  const create = page.getByRole('button', { name: 'Start my free trial' });
  await expect(create).toBeDisabled();
  await page.check('#terms');
  await expect(create).toBeEnabled();

  const answer = page.waitForResponse(r => r.url().includes('/api/v1/auth/register') && r.request().method() === 'POST');
  await create.click();
  expect((await answer).status()).toBe(201);

  await expect(page.getByRole('heading', { name: 'Confirm your email' })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
  await page.context().close();
});

test('sign-in is refused until the email is confirmed', async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto('/login');
  await page.fill('#username', email);
  await page.fill('#password', password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText(/confirm your email address before signing in/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send me a new confirmation link' })).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
  await page.context().close();
});

test('the same email cannot sign up twice', async ({ browser }) => {
  const page = await visitor(browser);
  await fillForm(page);
  await page.check('#terms');
  const answer = page.waitForResponse(r => r.url().includes('/api/v1/auth/register') && r.request().method() === 'POST');
  await page.getByRole('button', { name: 'Start my free trial' }).click();
  expect((await answer).status()).toBe(409);
  await expect(page.locator('#register-error')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Confirm your email' })).toHaveCount(0);
  await page.context().close();
});
