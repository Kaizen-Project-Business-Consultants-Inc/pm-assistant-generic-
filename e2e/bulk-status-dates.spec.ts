import { test, expect, Page } from '@playwright/test';
import { signedIn, makeProject, makeTask, archiveProject, removeTestPeople, api } from './qa-data';
import { STAGING_USER } from './staging-helpers';
import { getTasks } from './schedule-helpers';

/**
 * Two server rules checked through the API on staging (2026-12-12). Own QA project, archived afterwards.
 *  - Changing the status of several tasks at once sets the actual dates, like a single change does.
 *  - Schedule Review "Suspicious names" looks only at people on this plan's tasks.
 */
test.describe.configure({ mode: 'serial' });

let page: Page;
let projectId = '';
let scheduleId = '';
const stamp = Date.now().toString(36);
const day = (v: unknown) => (v ? String(v).slice(0, 10) : null);

test.beforeAll(async ({ browser }) => {
  page = await signedIn(browser, STAGING_USER);
  const made = await makeProject(page, 'QA – bulk status dates', '2027-02-01', '2027-04-30');
  projectId = made.projectId;
  scheduleId = made.scheduleId;
});

test.afterAll(async () => {
  if (projectId) await archiveProject(page, projectId);
  await removeTestPeople(page, stamp);
  await page.context().close();
});

test('several tasks set to Done at once get an actual start and finish; back to Not started clears them', async () => {
  const made = [];
  for (const name of ['Design', 'Build']) made.push(await makeTask(page, scheduleId, { name, startDate: '2027-02-01', endDate: '2027-02-05' }));
  const ids = (await getTasks(page, scheduleId)).filter(t => ['Design', 'Build'].includes(t.name)).map(t => t.id);
  expect(ids.length).toBe(2);

  await api(page, 'put', '/api/v1/bulk/tasks/status', { scheduleId, taskIds: ids, status: 'completed' });
  let now = (await getTasks(page, scheduleId)).filter(t => ids.includes(t.id)) as any[];
  for (const t of now) {
    expect(t.status).toBe('completed');
    expect(day(t.actualEndDate), `${t.name} finish`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(day(t.actualStartDate), `${t.name} start`).toBe(day(t.actualEndDate)); // never started: it started the day it finished
  }

  await api(page, 'put', '/api/v1/bulk/tasks/status', { scheduleId, taskIds: ids, status: 'pending' });
  now = (await getTasks(page, scheduleId)).filter(t => ids.includes(t.id)) as any[];
  for (const t of now) {
    expect(day(t.actualStartDate), `${t.name} start`).toBeNull();
    expect(day(t.actualEndDate), `${t.name} finish`).toBeNull();
  }
});

test('Schedule Review ignores an oddly named person who is not on this plan, and names them once they are', async () => {
  // a spreadsheet range stuck on the end of a name is what the check is for
  const person = (await api(page, 'post', '/api/v1/resources', { name: `QA Range ${stamp}+D9:D27`, role: 'Developer', email: `qa.range.${stamp}@pm.kpbc.ca` })).resource;
  const taskId = (await getTasks(page, scheduleId)).find(t => t.name === 'Design')!.id;

  const offPlan = JSON.stringify(await api(page, 'post', `/api/v1/schedules/${scheduleId}/review`, {}));
  expect(offPlan.includes(person.name)).toBe(false);

  await api(page, 'put', `/api/v1/schedules/${scheduleId}/tasks/${taskId}`, { assignedTo: person.id });
  const onPlan = JSON.stringify(await api(page, 'post', `/api/v1/schedules/${scheduleId}/review`, {}));
  expect(onPlan.includes(person.name)).toBe(true);
});
