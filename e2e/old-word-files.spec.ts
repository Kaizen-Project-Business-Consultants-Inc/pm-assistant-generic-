import { test, expect, Page } from '@playwright/test';
import { signedIn, makeProject, archiveProject } from './qa-data';
import { STAGING_USER } from './staging-helpers';

/**
 * Old Word files (.doc) cannot be read, only .docx (2026-12-12). Import does not offer them and says how to
 * save one as .docx; the Documents tab still stores them, with a note in place of "Analyse with AI".
 * Own QA project, archived afterwards.
 */
test.describe.configure({ mode: 'serial' });

let page: Page;
let projectId = '';
let scheduleId = '';
// the first bytes of a real old Word file: the upload checks them against the type
const OLD_WORD = Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(600)]);
const asDoc = { name: 'QA charter.doc', mimeType: 'application/msword', buffer: OLD_WORD };

test.beforeAll(async ({ browser }) => {
  page = await signedIn(browser, STAGING_USER);
  const made = await makeProject(page, 'QA – old Word files', '2027-02-01', '2027-04-30');
  projectId = made.projectId;
  scheduleId = made.scheduleId;
});

test.afterAll(async () => {
  if (projectId) await archiveProject(page, projectId);
  await page.context().close();
});

test('Import: .doc is not offered, choosing one says how to save it as .docx, and the server refuses it the same way', async () => {
  await page.addInitScript((p) => {
    try { localStorage.setItem(`readiness-dismissed-${p}`, '1'); localStorage.setItem(`schedule-view-mode-${p}`, 'table'); } catch { /* private window */ }
  }, projectId);
  await page.goto(`/project/${projectId}?tab=schedule`);
  await page.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('button', { name: /^Import/ }).first().click();
  const input = page.getByLabel('Choose a file to import');
  expect(((await input.getAttribute('accept')) || '').split(',')).not.toContain('.doc');
  await input.setInputFiles(asDoc);
  await expect(page.getByText(/Old Word files \(\.doc\) can.t be read/)).toBeVisible();

  const refused = await page.request.post(`/api/v1/schedules/${scheduleId}/import-document`, { multipart: { file: asDoc } });
  expect(refused.status()).toBe(400);
  expect((await refused.json()).message).toMatch(/Old Word files \(\.doc\) can.t be read.*\.docx/);
});

test('Documents: a .doc is stored, its panel shows a note instead of Analyse with AI, and the server refuses the analysis', async () => {
  const up = await page.request.post(`/api/v1/projects/${projectId}/documents/upload`, { multipart: { file: asDoc } });
  expect(up.status(), await up.text()).toBe(200);
  const documentId = (await up.json()).document.id as string;

  await page.goto(`/project/${projectId}?tab=documents`);
  await expect(page.getByText(/Old Word files \(\.doc\) are stored but can.t be analysed/)).toBeVisible({ timeout: 30_000 });
  await page.getByText('QA charter.doc').first().click();
  await expect(page.getByText(/Old Word files \(\.doc\) can.t be analysed/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Analyse/ })).toHaveCount(0);

  const refused = await page.request.post(`/api/v1/projects/${projectId}/documents/${documentId}/reprocess`);
  expect(refused.status()).toBe(400);
  expect((await refused.json()).message).toMatch(/can.t be analysed.*\.docx/);
  expect((await page.request.delete(`/api/v1/projects/${projectId}/documents/${documentId}`)).status()).toBe(200);
});
