// Post-deploy smoke check (read-only): sign in as the dedicated smoke-test customer, open the
// dashboard and a project, and fail on any server error or error screen.
//
//   SMOKE_CREDENTIALS=path/to/prod-smoke-account.json node scripts/prod-smoke.cjs
//
// The credentials file ({ email, password, site }) is kept outside the repository. Never use a
// real customer's account, and never make changes here — this only looks.
const { chromium } = require('@playwright/test');
const fs = require('fs');

// Node gives each of the site's addresses 250 ms to connect before trying the next: too little
// on this laptop's network, where the upload check's fetch ended in "fetch failed" on a healthy
// site (release of 2026-12-17). Same
// effect as NODE_OPTIONS=--network-family-autoselection-attempt-timeout=5000, for every caller.
require('net').setDefaultAutoSelectFamilyAttemptTimeout(5000);

(async () => {
  const cred = JSON.parse(fs.readFileSync(process.env.SMOKE_CREDENTIALS, 'utf8'));
  const failures = [];
  const browser = await chromium.launch();
  const page = await browser.newPage({ baseURL: cred.site, viewport: { width: 1400, height: 900 } });
  page.on('response', (r) => { if (r.status() >= 500 && r.url().includes('/api/')) failures.push(`${r.status()} ${r.url()}`); });

  await page.goto('/login');
  await page.fill('#username', cred.email);
  await page.fill('#password', cred.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 });

  await page.goto('/dashboard');
  await page.waitForTimeout(6000);
  if (!(await page.getByText('Morning Briefing').count())) failures.push('dashboard: no Morning Briefing');
  if (await page.getByText('This page encountered an error').count()) failures.push('dashboard: error screen');

  // Open the first project the account can see
  const projects = await page.request.get('/api/v1/projects');
  const body = await projects.json();
  const list = body.projects ?? body.data ?? [];
  if (list.length > 0) {
    await page.goto(`/project/${list[0].id}`);
    await page.waitForTimeout(5000);
    if (await page.getByText('This page encountered an error').count()) failures.push('project page: error screen');
    await page.goto(`/project/${list[0].id}?tab=schedule`);
    await page.waitForTimeout(5000);
    if (await page.getByText('This page encountered an error').count()) failures.push('schedule: error screen');
  } else failures.push('no projects visible');

  await page.goto('/notifications');
  await page.waitForTimeout(3000);
  await browser.close();

  // Uploads: the web server must pass files up to the app's 10 MB limit. Without its own
  // client_max_body_size nginx refuses anything over 1 MB with 413 (2026-10-14). Sent without a
  // login to a project that doesn't exist, so the app refuses it and nothing is stored.
  const upload = await fetch(`${cred.site}/api/v1/projects/00000000-0000-0000-0000-000000000000/documents`, {
    method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: Buffer.alloc(2 * 1024 * 1024),
    signal: AbortSignal.timeout(30000), // a stalled connection must not hang the release
  });
  if (upload.status === 413) failures.push('uploads: the web server refuses a 2 MB file (413) — set client_max_body_size in nginx');

  if (failures.length) { console.log('SMOKE FAILED\n' + failures.join('\n')); process.exit(1); }
  console.log(`SMOKE OK — dashboard, project "${list[0]?.name}", schedule, notifications, 2 MB upload passes the web server; no server errors`);
})().catch((e) => { console.log('SMOKE FAILED', e.message, e.cause?.code ?? e.cause?.message ?? ''); process.exit(1); });
