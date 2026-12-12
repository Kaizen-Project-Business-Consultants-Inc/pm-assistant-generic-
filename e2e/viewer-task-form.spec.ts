import { test, expect } from '@playwright/test';
import { signedIn } from './qa-data';
import { STAGING_TEAM_MEMBER, STAGING_URL } from './staging-helpers';

/**
 * Task form for someone who cannot change the plan (2026-11-29): "Task details", a view-only note, locked fields,
 * and none of the buttons that change the plan (+ Add person, + Add Predecessor, the × buttons, Mark done).
 * Uses the team member (Viewer) on the standing "QA – team member checks" project.
 */
test('as a viewer: the task opens as read-only details, with no change buttons', async ({ browser }) => {
  const viewer = await signedIn(browser, STAGING_TEAM_MEMBER);
  await viewer.goto(`${STAGING_URL}/projects`);
  await viewer.getByText('QA – team member checks', { exact: false }).first().click();
  await viewer.getByRole('tab', { name: 'Schedule' }).or(viewer.getByRole('link', { name: 'Schedule' })).first().click();
  await viewer.getByRole('button', { name: 'Table', exact: true }).click();
  // clicking the task's name opens it too (for someone who cannot edit, the name is not an edit box)
  await viewer.locator('tbody tr').first().getByRole('rowheader').click();
  const form = viewer.getByRole('dialog');
  await expect(form.getByRole('heading', { name: 'Task details' })).toBeVisible();
  await expect(form.getByRole('note')).toContainText('View only');
  await expect(form.getByLabel(/Task Name/)).toBeDisabled();
  await expect(form.getByRole('button', { name: '+ Add person' })).toHaveCount(0);
  await expect(form.getByRole('button', { name: '+ Add Predecessor' })).toHaveCount(0);
  await expect(form.getByTitle('Remove predecessor')).toHaveCount(0);
  await expect(form.getByRole('button', { name: 'Mark done' })).toHaveCount(0);
  await expect(form.getByRole('button', { name: 'Update Task' })).toHaveCount(0);
  await expect(form.getByRole('button', { name: 'Initialize from Template' })).toHaveCount(0);
  await expect(form.getByRole('button', { name: 'Close', exact: true }).last()).toBeVisible();
  await viewer.context().close();
});

test('as a viewer: double-clicking a task name in the Gantt leaves the form open', async ({ browser }) => {
  const viewer = await signedIn(browser, STAGING_TEAM_MEMBER);
  await viewer.goto(`${STAGING_URL}/projects`);
  await viewer.getByText('QA – team member checks', { exact: false }).first().click();
  await viewer.getByRole('tab', { name: 'Schedule' }).or(viewer.getByRole('link', { name: 'Schedule' })).first().click();
  await viewer.getByRole('button', { name: 'Gantt', exact: true }).click();
  await viewer.getByRole('rowheader', { name: /Design/ }).first().dblclick();
  await expect(viewer.getByRole('dialog').getByRole('heading', { name: 'Task details' })).toBeVisible();
  await viewer.waitForTimeout(800);
  await expect(viewer.getByRole('dialog')).toBeVisible();
  await viewer.context().close();
});

/**
 * Keyboard only (2026-12-11): a viewer Tabs onto the task list, and Enter on a task's name opens it
 * read-only, in the Table and in the Gantt. Typing and Delete change nothing.
 */
for (const view of ['Table', 'Gantt'] as const) {
  test(`as a viewer, keyboard only, ${view}: Enter on a task name opens Task details; nothing can be changed`, async ({ browser }) => {
    const viewer = await signedIn(browser, STAGING_TEAM_MEMBER);
    await viewer.goto(`${STAGING_URL}/projects`);
    await viewer.getByText('QA – team member checks', { exact: false }).first().click();
    await viewer.getByRole('tab', { name: 'Schedule' }).or(viewer.getByRole('link', { name: 'Schedule' })).first().click();
    await viewer.getByRole('button', { name: view, exact: true }).click();
    const grid = viewer.getByRole('treegrid').first();
    await expect(grid).toBeVisible();
    const namesBefore = await grid.getByRole('rowheader').allInnerTexts();
    await grid.focus();
    await expect(grid).toHaveAttribute('aria-activedescendant', /-name$/);
    await expect(grid).toHaveAccessibleDescription(/Enter or F2 on a task's name opens the task/);
    if (view === 'Table') {
      // nothing a viewer can never use: no tick boxes, no bin button, and the right-click menu only opens the task
      await expect(grid.locator('input[type="checkbox"]')).toHaveCount(0);
      await expect(grid.getByRole('button', { name: /^Delete / })).toHaveCount(0);
      await grid.getByRole('rowheader').first().click({ button: 'right' });
      const menu = viewer.getByRole('menu', { name: 'Row menu' });
      await expect(menu.getByRole('menuitem')).toHaveText(['Open Task']);
      await viewer.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await grid.focus();
    }
    // keys that would change a plan do nothing for a viewer
    await viewer.keyboard.press('Delete');
    await viewer.keyboard.press('x');
    await viewer.keyboard.press('Control+d');
    await expect(viewer.getByRole('dialog')).toHaveCount(0);
    await expect(grid.locator('input[type="text"]')).toHaveCount(0);
    await viewer.keyboard.press('ArrowDown');
    await viewer.keyboard.press('ArrowUp');
    await viewer.keyboard.press('Enter');
    const form = viewer.getByRole('dialog');
    await expect(form.getByRole('heading', { name: 'Task details' })).toBeVisible();
    await expect(form.getByRole('note')).toContainText('View only');
    await expect(form.getByRole('button', { name: 'Update Task' })).toHaveCount(0);
    await viewer.keyboard.press('Escape');
    await expect(viewer.getByRole('dialog')).toHaveCount(0);
    expect(await grid.getByRole('rowheader').allInnerTexts()).toEqual(namesBefore);
    await viewer.context().close();
  });
}
