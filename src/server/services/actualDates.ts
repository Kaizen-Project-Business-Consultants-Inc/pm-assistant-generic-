/**
 * Actual start / finish dates follow a task's status (2026-11-27). One rule for every way a status
 * is changed: the single-task save (ScheduleService.updateTask) and, since 2026-12-12, the two bulk
 * routes (routes/core/bulk.ts), which used to write the status alone.
 */

type Before = { status?: string | null; actualStartDate?: unknown; actualEndDate?: unknown };
type Run = (sql: string, params: any[]) => Promise<any>;

/**
 * The actual dates a status change sets by itself. `day` is today in the organisation's time zone.
 * `sent` holds dates the caller chose in the same save (the "Started on" / "Finished on" choice):
 * a date that was sent is never overwritten. Returns only what changes; null clears a date.
 */
export function actualDatesForStatus(
  old: Before, status: string | null | undefined, day: string,
  sent: { actualStartDate?: unknown; actualEndDate?: unknown } = {},
): { actualStartDate?: any; actualEndDate?: any } {
  const out: { actualStartDate?: any; actualEndDate?: any } = {};
  if (!status || status === old.status) return out;
  const startSent = sent.actualStartDate !== undefined;
  const endSent = sent.actualEndDate !== undefined;
  if (status === 'in_progress' && !old.actualStartDate && !startSent) out.actualStartDate = day;
  if (status === 'completed' && !old.actualEndDate && !endSent) out.actualEndDate = day;
  // A task finished without ever being started: it started the day it finished
  if (status === 'completed' && !old.actualStartDate && !startSent) {
    const start = (endSent ? sent.actualEndDate : out.actualEndDate) ?? (old.actualEndDate ? undefined : day);
    if (start !== undefined) out.actualStartDate = start;
  }
  // Reopened: it is not finished any more (and a task sent back to Not started has not started)
  const reopened = old.status === 'completed' && status !== 'completed' && status !== 'cancelled';
  if ((reopened || status === 'pending') && !endSent) out.actualEndDate = null;
  if (status === 'pending' && old.status !== 'pending' && !startSent) out.actualStartDate = null;
  return out;
}

type Row = { id: string; schedule_id: string; status: string; actual_start_date: string | null; actual_end_date: string | null };

/** The SET clause for one task of a bulk status change, or null when its dates stay as they are */
function datesToWrite(r: Row, status: string, day: string): { sets: string[]; params: unknown[] } | null {
  const set = actualDatesForStatus({ status: r.status, actualStartDate: r.actual_start_date, actualEndDate: r.actual_end_date }, status, day);
  // A start recorded later than the finish being stamped (a start of "tomorrow" is allowed, for time zones):
  // the single-task save refuses that; here the start comes back to the finish day
  const startAfter = set.actualStartDate === undefined ? r.actual_start_date : set.actualStartDate;
  if (typeof set.actualEndDate === 'string' && startAfter && String(startAfter) > set.actualEndDate) set.actualStartDate = set.actualEndDate;
  const sets: string[] = [];
  const params: unknown[] = [];
  if (set.actualStartDate !== undefined) { sets.push('actual_start_date = ?'); params.push(set.actualStartDate); }
  if (set.actualEndDate !== undefined) { sets.push('actual_end_date = ?'); params.push(set.actualEndDate); }
  return sets.length > 0 ? { sets, params } : null;
}

/**
 * For a bulk status change. Call BEFORE the statuses are written (it reads each task's status and
 * actual dates as they stand); the function it returns writes the dates for the tasks that were
 * saved, one statement per distinct change. Two reads/writes however many tasks.
 */
export async function planActualDates(
  run: Run, changes: Array<{ id: string; scheduleId: string; status: string }>, day: string,
): Promise<(run: Run, savedIds?: Set<string>) => Promise<void>> {
  const wanted = new Map(changes.map(c => [c.id, c]));
  const groups = new Map<string, { sets: string[]; params: unknown[]; ids: string[] }>();
  if (wanted.size > 0) {
    const ids = [...wanted.keys()];
    const rows = (await run(
      `SELECT id, schedule_id, status, DATE_FORMAT(actual_start_date, '%Y-%m-%d') AS actual_start_date,
              DATE_FORMAT(actual_end_date, '%Y-%m-%d') AS actual_end_date
         FROM tasks WHERE id IN (${ids.map(() => '?').join(',')})`, ids,
    )) as Row[];
    for (const r of rows) {
      const change = wanted.get(r.id);
      const write = change && change.scheduleId === r.schedule_id ? datesToWrite(r, change.status, day) : null;
      if (!write) continue;
      const key = JSON.stringify([write.sets, write.params]);
      const group = groups.get(key);
      if (group) group.ids.push(r.id);
      else groups.set(key, { ...write, ids: [r.id] });
    }
  }
  return async (write, savedIds) => {
    for (const g of groups.values()) {
      // eslint-disable-next-line no-restricted-syntax -- not a list search: savedIds is a Set, and each task is in one group only
      const ids = savedIds ? g.ids.filter(id => savedIds.has(id)) : g.ids;
      if (ids.length === 0) continue;
      // eslint-disable-next-line no-await-in-loop -- one statement per distinct change (at most a handful: set start, set finish, clear)
      await write(`UPDATE tasks SET ${g.sets.join(', ')} WHERE id IN (${ids.map(() => '?').join(',')})`, [...g.params, ...ids]);
    }
  };
}
