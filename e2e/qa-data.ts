import { Browser, Page, expect } from '@playwright/test';
import { STAGING_URL } from './staging-helpers';

/**
 * Test data for the real-staging specs: each spec makes its own project in "QA Staging Co"
 * through the app's API (as the QA PM) and archives it at the end — projects are archived,
 * never deleted. Dates are calendar days ('YYYY-MM-DD'), worked out in UTC.
 */

export const day = (d: Date) => d.toISOString().slice(0, 10);
export const plusDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return day(new Date(Date.UTC(y, m - 1, d + n)));
};
export const mondayOf = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return plusDays(ymd, -((dow + 6) % 7));
};
export const thisMonday = () => mondayOf(day(new Date()));

/** A fresh, signed-in page for a QA login (its own cookies) */
export async function signedIn(browser: Browser, creds: { username: string; password: string }): Promise<Page> {
  // its own sign-in: not the suite's saved QA PM session (the config's storageState)
  // tall enough that the Team Planner's rows fit without scrolling mid-drag
  const ctx = await browser.newContext({ baseURL: STAGING_URL, storageState: { cookies: [], origins: [] }, viewport: { width: 1500, height: 1600 },
    // the browser's "today" must be the same UTC day these helpers work out, or a run between
    // 00:00 UTC and local midnight sees a different week (Team Planner failed that way 2026-10-05)
    timezoneId: 'UTC' });
  const page = await ctx.newPage();
  await page.goto('/login');
  await page.fill('#username', creds.username);
  await page.fill('#password', creds.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  // the address changing is enough: waiting for the page's "load" event timed out on slow runs
  // (2026-12-12: platform-admin failed here while the sign-in itself had worked)
  await page.waitForURL(u => !u.pathname.startsWith('/login'), { timeout: 45_000, waitUntil: 'commit' });
  await closeAssistantPanel(page);
  return page;
}

/**
 * The assistant side panel is a saved preference: a spec that opens it leaves it open for the
 * account, and every later spec then runs 380px narrower (Table and Gantt screenshots came out
 * 932px wide, the Team Planner drag missed its drop, 2026-12-10/11). Every sign-in starts closed.
 */
export async function closeAssistantPanel(page: Page) {
  await page.request.put('/api/v1/users/me/view-preferences', { data: { aiPanelOpen: false } }).catch(() => {});
}

export async function api<T = any>(page: Page, method: 'get' | 'post' | 'put' | 'delete', url: string, data?: unknown): Promise<T> {
  const r = await page.request[method](url, data === undefined ? undefined : { data });
  const body = await r.json().catch(() => ({}));
  expect(r.status(), `${method.toUpperCase()} ${url}: ${JSON.stringify(body).slice(0, 300)}`).toBeLessThan(300);
  return body as T;
}

/** A new project with one plan, named so it's recognisable on staging */
export async function makeProject(page: Page, name: string, start: string, end: string) {
  const project = (await api(page, 'post', '/api/v1/projects', { name: `${name} ${Date.now().toString(36)}`, status: 'active', startDate: start, endDate: end })).project;
  const schedule = (await api(page, 'post', '/api/v1/schedules', { projectId: project.id, name: 'Plan', startDate: start, endDate: end })).schedule;
  return { projectId: project.id as string, scheduleId: schedule.id as string };
}

export async function makeTask(page: Page, scheduleId: string, body: Record<string, unknown>) {
  return (await api(page, 'post', `/api/v1/schedules/${scheduleId}/tasks`, body)).task as { id: string };
}

export async function archiveProject(page: Page, projectId: string) {
  await page.request.post(`/api/v1/projects/${projectId}/archive`, { data: {} });
}

/**
 * Remove the people a spec added to the company's list (their names carry the spec's stamp).
 * Without this each run left its people behind; on 2026-12-12 the list had grown long enough
 * that the Team Planner drag test could no longer reach its target row.
 */
export async function removeTestPeople(page: Page, stamp: string) {
  const r = await page.request.get('/api/v1/resources');
  const people = ((await r.json().catch(() => ({}))).resources ?? []) as Array<{ id: string; name: string }>;
  for (const p of people.filter(x => x.name.includes(stamp))) await page.request.delete(`/api/v1/resources/${p.id}`);
}
