import { test, expect, Page } from '@playwright/test';
import { STAGING_USER, STAGING_TEAM_MEMBER, STAGING_OUTSIDER } from './staging-helpers';
import { signedIn, api, thisMonday, plusDays, archiveProject } from './qa-data';

/**
 * The one lessons box on a project's Overview, against real staging. The spec makes a past
 * project with a lesson and a new project in Planning: the PM sees one box with that lesson and
 * never the sample project's; nobody is offered the sample's lessons; another company never
 * sees this company's lesson. The lesson is deleted and both projects archived at the end.
 */

const SAMPLE = 'demo-sample-webapp';
// a project type staging hardly uses, so other lessons can't crowd this one out of the five shown
const TYPE = 'roads';
const TITLE = `E2E lesson ${Date.now().toString(36)}`;
let pm: Page;
let past: string, planning: string, lessonId: string;

test.describe.configure({ mode: 'serial' });

const newProject = async (name: string, status: string) =>
  (await api(pm, 'post', '/api/v1/projects', { name: `${name} ${Date.now().toString(36)}`, status, projectType: TYPE, category: 'E2E free text', startDate: thisMonday(), endDate: plusDays(thisMonday(), 60) })).project.id as string;

test.beforeAll(async ({ browser }) => {
  pm = await signedIn(browser, STAGING_USER);
  past = await newProject('QA – e2e lessons past', 'active');
  planning = await newProject('QA – e2e lessons planning', 'planning');
  lessonId = (await api(pm, 'post', '/api/v1/lessons-learned', {
    projectId: past, projectName: 'QA – e2e lessons past', projectType: TYPE, category: 'schedule', title: TITLE,
    description: 'E2E description', impact: 'negative', recommendation: 'E2E book the test window early', confidence: 100,
  })).lesson.id;
  await api(pm, 'post', `/api/v1/projects/${planning}/members`, { userName: 'QA Team Member', email: STAGING_TEAM_MEMBER.username, role: 'viewer' });
});

test.afterAll(async () => {
  if (lessonId) await pm.request.delete(`/api/v1/lessons-learned/${lessonId}`);
  for (const id of [past, planning]) if (id) await archiveProject(pm, id);
});

const offered = async (page: Page, type = TYPE) => (await api(page, 'get', `/api/v1/lessons-learned/relevant?projectType=${type}`)).lessons as { title: string; projectId: string }[];
const offeredAll = async (page: Page) => (await api(page, 'get', '/api/v1/lessons-learned/relevant')).lessons as { title: string; projectId: string }[];

test('the PM sees one box on Overview with the company\'s own lesson, never the sample\'s', async () => {
  // the box asks for lessons of this project's type, and does not send the project's free-text Category
  const asked = pm.waitForRequest(r => r.url().includes('/lessons-learned/relevant'), { timeout: 30_000 });
  await pm.goto(`/project/${planning}`);
  const url = new URL((await asked).url());
  expect(url.searchParams.get('projectType')).toBe(TYPE);
  expect(url.searchParams.has('category')).toBe(false);
  const box = pm.getByRole('region', { name: 'Lessons from your past projects' });
  await expect(box).toBeVisible({ timeout: 20_000 });
  const row = box.getByRole('listitem').filter({ hasText: TITLE });
  await expect(row).toContainText('E2E book the test window early');
  await expect(row).toContainText('Negative');
  await expect(row).toContainText('From: QA – e2e lessons past');
  await expect(box).not.toContainText('Sample Web App Development');
  // one box only: the old headings are gone from the page
  await expect(pm.getByRole('heading', { name: /Lessons from (Past|Similar) Projects/ })).toHaveCount(0);
  await expect(pm.getByRole('heading', { name: 'Lessons from your past projects' })).toHaveCount(1);

  await box.getByRole('button', { name: 'Dismiss lessons' }).click();
  await expect(box).toHaveCount(0);
});

test('a project that is not in Planning has no lessons box', async () => {
  await pm.goto(`/project/${past}`);
  await expect(pm.getByRole('heading', { name: 'QA – e2e lessons past', exact: false }).first()).toBeVisible({ timeout: 20_000 });
  await expect(pm.getByRole('region', { name: 'Lessons from your past projects' })).toHaveCount(0);
});

test('nobody is offered the sample project\'s lessons — PM, team member, another company', async ({ browser }) => {
  for (const who of [STAGING_USER, STAGING_TEAM_MEMBER, STAGING_OUTSIDER]) {
    const page = who === STAGING_USER ? pm : await signedIn(browser, who);
    for (const list of [await offered(page), await offeredAll(page)]) {
      expect(list.filter(l => l.projectId === SAMPLE), `${who.username} is offered sample lessons`).toEqual([]);
    }
    if (page !== pm) await page.context().close();
  }
});

test('a lesson is only offered to projects of its own type', async () => {
  expect((await offered(pm)).map(l => l.title)).toContain(TITLE);
  expect((await offered(pm, 'construction')).map(l => l.title)).not.toContain(TITLE);
});

test('another company never sees this company\'s lesson', async ({ browser }) => {
  const outsider = await signedIn(browser, STAGING_OUTSIDER);
  expect((await offered(outsider)).map(l => l.title)).not.toContain(TITLE);
  await outsider.context().close();
});

test('a team member on the project sees the same box', async ({ browser }) => {
  const member = await signedIn(browser, STAGING_TEAM_MEMBER);
  await member.goto(`/project/${planning}`);
  const box = member.getByRole('region', { name: 'Lessons from your past projects' });
  await expect(box).toBeVisible({ timeout: 20_000 });
  await expect(box).not.toContainText('Sample Web App Development');
  await member.context().close();
});
