import { test, expect, Page } from '@playwright/test';
import { STAGING_USER, STAGING_TEAM_MEMBER, STAGING_OUTSIDER } from './staging-helpers';
import { signedIn, makeProject, archiveProject, day, plusDays } from './qa-data';

/**
 * Reports on real staging, without asking the AI for anything and without sending email:
 * the Reports page opens, an edited status report is drawn and downloads as a Word file,
 * a half-filled report gets a plain message (not a server error), and only the project's
 * manager can ask for a status report.
 */

let pm: Page;
let projectId = '';
const stamp = Date.now().toString(36);
const projectName = `QA – reports ${stamp}`;

const report = {
  projectName,
  reportNumber: 'SR-001',
  reportingPeriod: 'Week 1',
  preparedBy: 'QA PM',
  executiveSummary: `On track. Marker ${stamp}.`,
  reportDate: day(new Date()),
  areas: [{ name: 'Schedule', status: 'green', comments: 'No slippage' }],
  milestones: [{ ref: 'M1', name: `Design signed off ${stamp}`, schedWeek: '2', dueDate: plusDays(day(new Date()), 14), status: 'On track', comments: '' }],
  achievements: ['Kick-off held'],
  plannedActivities: ['Start design'],
};

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  pm = await signedIn(browser, STAGING_USER);
  const today = day(new Date());
  projectId = (await makeProject(pm, 'QA – reports', today, plusDays(today, 30))).projectId;
});

test.afterAll(async () => {
  if (projectId) await archiveProject(pm, projectId);
  await pm.context().close();
});

test('the Reports page opens for the PM, and picking a project unlocks the report cards', async () => {
  await pm.goto('/reports');
  await expect(pm.getByRole('heading', { name: 'Reports', level: 1 })).toBeVisible();
  // report cards wait for a project; picking this spec's project unlocks them
  const statusCard = pm.getByRole('button', { name: /Status Report/ }).first();
  await expect(statusCard).toBeDisabled();
  await pm.getByRole('combobox', { name: 'Select Project' }).selectOption({ value: projectId });
  await expect(statusCard).toBeEnabled();
  await expect(pm.getByText(/something went wrong/i)).toHaveCount(0);
});

test('an edited status report is drawn with its own text', async () => {
  const r = await pm.request.post('/api/v1/status-reports/render', { data: report });
  expect(r.status()).toBe(200);
  const { html } = await r.json();
  expect(html).toContain(projectName);
  expect(html).toContain(`Design signed off ${stamp}`);
  expect(html).toContain(`Marker ${stamp}`);
});

test('it downloads as a Word file', async () => {
  const r = await pm.request.post('/api/v1/status-reports/export/docx', { data: report });
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toContain('wordprocessingml.document');
  expect(r.headers()['content-disposition']).toMatch(/attachment; filename="status-report-.*\.docx"/);
  const body = await r.body();
  expect(body.subarray(0, 2).toString('latin1'), 'a .docx is a zip file').toBe('PK');
  expect(body.length).toBeGreaterThan(2000);
});

test('a report with no project name gets a plain message, not a server error', async () => {
  const { projectName: _gone, ...rest } = report;
  for (const url of ['/api/v1/status-reports/render', '/api/v1/status-reports/export/docx']) {
    const r = await pm.request.post(url, { data: rest });
    expect(r.status(), url).toBe(400);
    expect(JSON.stringify(await r.json())).toContain('missing its project name');
  }
});

test('only the project\'s manager can ask for a status report', async ({ browser }) => {
  for (const who of [STAGING_TEAM_MEMBER, STAGING_OUTSIDER]) {
    const page = await signedIn(browser, who);
    const r = await page.request.post('/api/v1/status-reports/generate', { data: { projectId } });
    expect([403, 404], `${who.username} asked for a status report: ${r.status()}`).toContain(r.status());
    await page.context().close();
  }
});
