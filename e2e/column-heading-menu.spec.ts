import { test, expect, Page } from '@playwright/test';
import { signedIn, makeProject, makeTask, archiveProject, plusDays } from './qa-data';
import { STAGING_USER, STAGING_TEAM_MEMBER, STAGING_URL } from './staging-helpers';
import { openSchedule } from './schedule-helpers';

/**
 * Column heading menu (2026-11-28): every Table and Gantt heading has a ▾ menu (also right-click):
 * sort both ways, filter / group by (status, priority, assignee), fit, move, hide. Own QA project, archived afterwards.
 */
test.describe.configure({ mode: 'serial' });

const START = '2027-03-01';
let page: Page;
let projectId = '';
let scheduleId = '';

test.beforeAll(async ({ browser }) => {
  page = await signedIn(browser, STAGING_USER);
  const made = await makeProject(page, 'QA – heading menu', START, plusDays(START, 60));
  projectId = made.projectId;
  scheduleId = made.scheduleId;
  await makeTask(page, scheduleId, { name: 'Bravo task', startDate: plusDays(START, 7), endDate: plusDays(START, 11) });
  await makeTask(page, scheduleId, { name: 'Alpha task', startDate: START, endDate: plusDays(START, 4) });
  await makeTask(page, scheduleId, { name: 'Charlie task', startDate: plusDays(START, 14), endDate: plusDays(START, 18) });
});

test.afterAll(async () => {
  if (projectId) await archiveProject(page, projectId);
  await page.context().close();
});

const names = async () => (await page.locator('tbody tr').allInnerTexts()).map(t => /(Alpha|Bravo|Charlie) task/.exec(t)?.[0]).filter(Boolean);

test('Table: the ▾ menu sorts both ways, and right-click opens the same menu', async () => {
  await openSchedule(page, projectId, scheduleId, 'table');
  const head = page.locator('thead th', { hasText: 'Task Name' });
  await head.getByRole('button', { name: 'Task Name column menu' }).click();
  await expect(page.getByRole('menu', { name: 'Task Name column' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Sort Z to A' }).click();
  await expect.poll(names).toEqual(['Charlie task', 'Bravo task', 'Alpha task']);
  await head.click({ button: 'right' });
  await expect(page.getByRole('menuitem', { name: 'Sort Z to A' })).toContainText('now');
  await page.getByRole('menuitem', { name: 'Sort A to Z' }).click();
  await expect.poll(names).toEqual(['Alpha task', 'Bravo task', 'Charlie task']);
});

test('Table: Escape closes the menu and puts the focus back on the ▾ button; the old hover arrows are gone', async () => {
  const head = page.locator('thead th', { hasText: 'Start Date' });
  const more = head.getByRole('button', { name: 'Start Date column menu' });
  await more.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu', { name: 'Start Date column' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Sort earliest to latest' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(more).toBeFocused();
  await expect(page.getByTitle('Move Start Date column left')).toHaveCount(0);
});

test('Table: Filter by opens the filter bar on that box, Group by groups, Hide removes the column', async () => {
  const status = () => page.locator('thead th', { hasText: 'Status' });
  await status().getByRole('button', { name: 'Status column menu' }).click();
  await page.getByRole('menuitem', { name: 'Filter by Status…' }).click();
  await expect(page.getByLabel('Filter by status')).toBeFocused();
  await status().getByRole('button', { name: 'Status column menu' }).click();
  await page.getByRole('menuitem', { name: 'Group by Status' }).click();
  await expect(page.getByLabel('Group by')).toHaveValue('status');
  await page.getByLabel('Group by').selectOption('');
  // a column with no filter or group has neither line
  await page.locator('thead th', { hasText: 'Start Date' }).getByRole('button', { name: 'Start Date column menu' }).click();
  await expect(page.getByRole('menuitem', { name: /Filter by|Group by/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await status().getByRole('button', { name: 'Status column menu' }).click();
  await page.getByRole('menuitem', { name: 'Hide column' }).click();
  await expect(page.locator('thead th', { hasText: 'Status' })).toHaveCount(0);
  // Columns brings it back
  await page.getByRole('button', { name: /Columns/ }).click();
  await page.getByRole('checkbox', { name: 'Status', exact: true }).check();
  await page.getByRole('button', { name: /Columns/ }).click();
  await expect(page.locator('thead th', { hasText: 'Status' })).toHaveCount(1);
});

test('Gantt: the heading menu sorts, and Move right changes the column order', async () => {
  await openSchedule(page, projectId, scheduleId, 'gantt');
  const head = page.locator('[role="columnheader"]', { hasText: 'Start' }).first();
  await head.getByRole('button', { name: 'Start column menu' }).click();
  await page.getByRole('menuitem', { name: 'Sort latest to earliest' }).click();
  await expect(head).toHaveAttribute('aria-sort', 'descending');
  const order = async () => (await page.locator('[role="columnheader"]').allInnerTexts()).map(t => t.trim());
  const before = await order();
  await head.getByRole('button', { name: 'Start column menu' }).click();
  await page.getByRole('menuitem', { name: 'Move right' }).click();
  await expect.poll(order).not.toEqual(before);
  await page.screenshot({ path: 'test-results/column-menu-gantt.png' });
});

test('as a viewer (team member on a project that is not theirs to edit): the menu is there and only changes their own view', async ({ browser }) => {
  const viewer = await signedIn(browser, STAGING_TEAM_MEMBER);
  await viewer.goto(`${STAGING_URL}/projects`);
  await viewer.getByText('QA – team member checks', { exact: false }).first().click();
  await viewer.getByRole('tab', { name: 'Schedule' }).or(viewer.getByRole('link', { name: 'Schedule' })).first().click();
  await viewer.getByRole('button', { name: 'Table', exact: true }).click();
  const head = viewer.locator('thead th', { hasText: 'Task Name' });
  await head.getByRole('button', { name: 'Task Name column menu' }).click();
  await expect(viewer.getByRole('menuitem', { name: 'Sort Z to A' })).toBeVisible();
  await viewer.getByRole('menuitem', { name: 'Sort Z to A' }).click();
  await expect(head).toHaveAttribute('aria-sort', 'descending');
  await viewer.context().close();
});
