import { describe, it, expect, vi } from 'vitest';
import { actualDatesForStatus, planActualDates } from '../../services/actualDates';

/** The one rule for actual dates, shared by the single-task save and the bulk routes (2026-12-12) */
const DAY = '2026-12-12';

describe('actualDatesForStatus', () => {
  it('no status, or the same status: nothing', () => {
    expect(actualDatesForStatus({ status: 'pending' }, undefined, DAY)).toEqual({});
    expect(actualDatesForStatus({ status: 'in_progress' }, 'in_progress', DAY)).toEqual({});
  });
  it('started: start is today, once', () => {
    expect(actualDatesForStatus({ status: 'pending' }, 'in_progress', DAY)).toEqual({ actualStartDate: DAY });
    expect(actualDatesForStatus({ status: 'on_hold', actualStartDate: '2026-12-01' }, 'in_progress', DAY)).toEqual({});
  });
  it('finished: finish is today; never started means it started that day too', () => {
    expect(actualDatesForStatus({ status: 'in_progress', actualStartDate: '2026-12-01' }, 'completed', DAY)).toEqual({ actualEndDate: DAY });
    expect(actualDatesForStatus({ status: 'pending' }, 'completed', DAY)).toEqual({ actualStartDate: DAY, actualEndDate: DAY });
  });
  it('a date the person chose is kept, and a chosen finish is the start of a task never started', () => {
    expect(actualDatesForStatus({ status: 'pending' }, 'completed', DAY, { actualEndDate: '2026-12-10' })).toEqual({ actualStartDate: '2026-12-10' });
    expect(actualDatesForStatus({ status: 'pending' }, 'in_progress', DAY, { actualStartDate: '2026-12-09' })).toEqual({});
  });
  it('reopened: not finished any more; back to Not started: not started either; cancelled keeps its dates', () => {
    expect(actualDatesForStatus({ status: 'completed', actualStartDate: '2026-12-01', actualEndDate: '2026-12-05' }, 'in_progress', DAY)).toEqual({ actualEndDate: null });
    expect(actualDatesForStatus({ status: 'completed', actualStartDate: '2026-12-01', actualEndDate: '2026-12-05' }, 'pending', DAY)).toEqual({ actualStartDate: null, actualEndDate: null });
    expect(actualDatesForStatus({ status: 'completed', actualStartDate: '2026-12-01', actualEndDate: '2026-12-05' }, 'cancelled', DAY)).toEqual({});
  });
});

describe('planActualDates (bulk)', () => {
  const rows = [
    { id: 'a', schedule_id: 's1', status: 'pending', actual_start_date: null, actual_end_date: null },
    { id: 'b', schedule_id: 's1', status: 'pending', actual_start_date: null, actual_end_date: null },
    { id: 'c', schedule_id: 's1', status: 'in_progress', actual_start_date: '2026-12-01', actual_end_date: null },
    { id: 'x', schedule_id: 'other', status: 'pending', actual_start_date: null, actual_end_date: null },
  ];
  const changes = rows.map(r => ({ id: r.id, scheduleId: 's1', status: 'completed' }));

  it('one read, then one write per distinct change; a task of another plan is left alone', async () => {
    const read = vi.fn(async () => rows);
    const write = vi.fn(async () => ({}));
    const apply = await planActualDates(read, changes, DAY);
    expect(read).toHaveBeenCalledTimes(1);
    await apply(write);
    expect(write.mock.calls).toEqual([
      ['UPDATE tasks SET actual_start_date = ?, actual_end_date = ? WHERE id IN (?,?)', [DAY, DAY, 'a', 'b']],
      ['UPDATE tasks SET actual_end_date = ? WHERE id IN (?)', [DAY, 'c']],
    ]);
  });
  it('only the tasks that were saved are written', async () => {
    const write = vi.fn(async () => ({}));
    await (await planActualDates(async () => rows, changes, DAY))(write, new Set(['b']));
    expect(write.mock.calls).toEqual([['UPDATE tasks SET actual_start_date = ?, actual_end_date = ? WHERE id IN (?)', [DAY, DAY, 'b']]]);
  });
  it('a start recorded after today (allowed for time zones) comes back to the finish day, so a task never finishes before it started', async () => {
    const write = vi.fn(async () => ({}));
    const ahead = [{ id: 'a', schedule_id: 's1', status: 'in_progress', actual_start_date: '2026-12-13', actual_end_date: null }];
    await (await planActualDates(async () => ahead, [{ id: 'a', scheduleId: 's1', status: 'completed' }], DAY))(write);
    expect(write.mock.calls).toEqual([['UPDATE tasks SET actual_start_date = ?, actual_end_date = ? WHERE id IN (?)', [DAY, DAY, 'a']]]);
  });
  it('nothing to change: no read, no write', async () => {
    const read = vi.fn(async () => []);
    const write = vi.fn(async () => ({}));
    await (await planActualDates(read, [], DAY))(write);
    expect(read).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});
