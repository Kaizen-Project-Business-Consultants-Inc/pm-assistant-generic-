import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../../services/api', () => ({
  apiService: new Proxy({}, { get: (_t, name) => (name === 'getResources' ? async () => ({ resources: [] }) : async () => ({})) }),
}));

import { TaskFormModal } from '../../components/schedule/TaskFormModal';

const task: any = {
  id: 't1', name: 'Design review', status: 'in_progress', startDate: '2026-10-12', endDate: '2026-10-16', progressPercentage: 40,
  dependencies: [{ dependencyId: 't0', dependencyType: 'FS', lagDays: 0 }],
};
const other: any = { id: 't0', name: 'Kick-off', status: 'completed', startDate: '2026-10-05', endDate: '2026-10-09', progressPercentage: 100 };

function open(onSave?: () => void) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={qc}><TaskFormModal task={task} allTasks={[task, other]} projectId="p1" onClose={vi.fn()} onSave={onSave} /></QueryClientProvider>);
}

/** Someone who cannot change the plan opens a task: locked fields, no change buttons, a "view only" note */
describe('task form — read-only for someone who cannot change the plan', () => {
  afterEach(cleanup);

  it('a viewer sees "Task details", the view-only note, locked fields and Close', () => {
    open();
    expect(screen.getByRole('heading', { name: 'Task details' })).toBeTruthy();
    expect(screen.getByRole('note').textContent).toMatch(/View only/);
    expect(screen.getByLabelText(/Task Name/).closest('fieldset')?.disabled).toBe(true);
    expect(screen.getAllByRole('button', { name: 'Close' }).some(b => b.textContent === 'Close')).toBe(true);
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
  });

  it('a viewer has none of the buttons that change the plan', () => {
    open();
    expect(screen.queryByText('+ Add person')).toBeNull();
    expect(screen.queryByText('+ Add Predecessor')).toBeNull();
    expect(screen.queryByTitle('Remove predecessor')).toBeNull();
    expect(screen.queryByTitle('Remove person')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mark done' })).toBeNull();
  });

  it('a viewer has no Initialize from Template button on the checklists; the person who can change the plan has', async () => {
    open();
    await waitFor(() => expect(screen.getAllByText('No checklist initialized').length).toBeGreaterThan(0));
    expect(screen.queryByText('Initialize from Template')).toBeNull();
    cleanup();
    open(vi.fn());
    await waitFor(() => expect(screen.getAllByText('Initialize from Template').length).toBe(2));
  });

  it('the person who can change the plan sees the same form as before', () => {
    open(vi.fn());
    expect(screen.getByRole('heading', { name: 'Edit Task' })).toBeTruthy();
    expect(screen.queryByRole('note')).toBeNull();
    expect(screen.getByLabelText(/Task Name/).closest('fieldset')?.disabled).toBe(false);
    expect(screen.getByText('+ Add person')).toBeTruthy();
    expect(screen.getByText('+ Add Predecessor')).toBeTruthy();
    expect(screen.getByTitle('Remove predecessor')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy();
  });
});
