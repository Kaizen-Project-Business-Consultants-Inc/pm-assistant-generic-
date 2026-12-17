import { ScheduleService, Task } from './ScheduleService';
import { changeHistoryService } from './ChangeHistoryService';
import { CriticalPathService } from './CriticalPathService';
import { claudeService, isAIUnavailableError } from './claudeService';
import { config } from '../config';
import { rescheduleProposalRepository, RescheduleProposalRow } from '../database/RescheduleProposalRepository';
import { v4 as uuidv4 } from 'uuid';
import { auditLedgerService } from './AuditLedgerService';
import { deadLetterService } from './DeadLetterService';
import logger from '../utils/logger';
import {
  DelayedTask,
  ProposedChange,
  RescheduleProposal,
  RescheduleAIResponseSchema,
  RescheduleAIResponse,
} from '../schemas/autoRescheduleSchemas';
import { sanitizeForPrompt } from '../utils/promptSanitizer';
import { calendarService } from './CalendarService';
import { scheduleRecomputeService } from './ScheduleRecomputeService';
import { taskRepository } from '../database/TaskRepository';
import {
  type IsWorking, weekdaysOnly, onOrAfterWorking, shiftWorking, workingDaysAfter, utcDay, ymdOf, finishFor, addCalendarDays,
} from '../utils/workingDays';

/**
 * Room for the AI's working-out plus a row of dates per moved task. An answer that long would not
 * arrive inside the AI request timeout: a very large proposal times out and the PM gets the standard
 * calculation instead.
 */
const AI_PROPOSAL_MAX_TOKENS = 16_000;

/**
 * Above this many tasks to move, the AI is not asked and the PM gets the standard calculation at
 * once. Measured on staging 2026-12-17: about 10 s plus a third of a second per moved task (200 tasks = 72 s)
 * against a 90 s AI request timeout, so a larger plan would wait a minute and a half for nothing.
 */
export const AI_MAX_TASKS_TO_MOVE = 200;

/**
 * The tasks a reschedule may move: the late ones and everything that follows them, in the order
 * found. Finished work does not move and nothing waits longer because of it; a phase rolls up from
 * its tasks and is never moved itself, but tasks linked after it follow it.
 */
function tasksThatMayMove(lateIds: string[], taskById: Map<string, Task>, dependentsOf: Map<string, Task[]>): Task[] {
  const movable: Task[] = [];
  const queue: Task[] = [];
  const seen = new Set<string>();
  for (const id of lateIds) { const t = taskById.get(id); if (t) queue.push(t); }
  for (let i = 0; i < queue.length; i++) {
    const t = queue[i];
    if (seen.has(t.id) || t.status === 'completed' || t.status === 'cancelled') continue;
    seen.add(t.id);
    if (!t.isSummary) movable.push(t);
    for (const dep of dependentsOf.get(t.id) ?? []) queue.push(dep);
  }
  return movable;
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Put dates the AI proposed onto the project calendar: a start on a day off moves to
 * the next working day and the task keeps its working-day length (start day counted).
 * Dates that don't parse are returned unchanged.
 */
export function snapToWorking(startStr: string, endStr: string, isWorking: IsWorking): { start: string; end: string } {
  const s = utcDay(startStr);
  const e = utcDay(endStr);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return { start: startStr, end: endStr };
  const start = onOrAfterWorking(s, isWorking);
  if (e < s) return { start: ymdOf(start), end: ymdOf(onOrAfterWorking(e, isWorking)) };
  const length = workingDaysAfter(s, e, isWorking) + (isWorking(s) ? 1 : 0);
  return { start: ymdOf(start), end: ymdOf(finishFor(start, length, isWorking)) };
}

function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0];
}

function rowToProposal(row: RescheduleProposalRow): RescheduleProposal {
  let data: any;
  try {
    data = JSON.parse(row.proposal_data);
  } catch {
    data = { delayedTasks: [], proposedChanges: [], rationale: 'Parse error', estimatedImpact: {} };
  }
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    status: row.status as RescheduleProposal['status'],
    delayedTasks: data.delayedTasks ?? [],
    proposedChanges: data.proposedChanges ?? [],
    rationale: data.rationale ?? '',
    estimatedImpact: data.estimatedImpact ?? {
      originalEndDate: '',
      proposedEndDate: '',
      daysChange: 0,
      criticalPathImpact: '',
    },
    createdAt: row.created_at,
    feedback: row.feedback ?? undefined,
  };
}

/**
 * The proposal no longer fits the plan (a task in it, or the plan itself, was deleted after it was
 * made): the PM asks for a new proposal. The message says whether anything was saved.
 */
export class StaleProposalError extends Error {
  static tasksGone(missing: number): StaleProposalError {
    return new StaleProposalError(`${missing === 1 ? 'A task' : `${missing} tasks`} in this proposal ${missing === 1 ? 'was' : 'were'} deleted after it was made. Nothing was changed — ask for a new proposal.`);
  }
  /** a task went in the moment between the check and its save, after others were saved */
  static partlySaved(): StaleProposalError {
    return new StaleProposalError('A task in this proposal was deleted while it was being applied. Some changes were saved and can be undone in History; ask for a new proposal for the rest.');
  }
  static nothingChosen(): StaleProposalError {
    return new StaleProposalError('No change was ticked. Nothing was changed.');
  }
  static planGone(): StaleProposalError {
    return new StaleProposalError('The plan this proposal was made for no longer exists. Nothing was changed.');
  }
}

export class AutoRescheduleService {
  private scheduleService = new ScheduleService();
  private criticalPathService = new CriticalPathService();

  // ---------------------------------------------------------------------------
  // Detect Delays
  // ---------------------------------------------------------------------------

  /** The schedule's project calendar; Mon–Fri if it can't be read */
  private async calendarFor(scheduleId: string): Promise<IsWorking> {
    try {
      const f = await this.scheduleService.workingDayTest(scheduleId);
      if (typeof f === 'function') return f;
    } catch { /* fall through to Mon–Fri */ }
    return weekdaysOnly;
  }

  /**
   * Plain-language description of the project's days off between two dates, for the
   * AI prompt: which weekdays are off, the holidays in range, and extra working days.
   */
  private async describeDaysOff(projectId: string | undefined, from: string, to: string): Promise<string> {
    const fallback = 'Working weekdays: Monday to Friday. Saturdays and Sundays are days off.';
    if (!projectId) return fallback;
    try {
      const spec = await calendarService.calendarSpec(projectId);
      const offDates = await calendarService.getNonWorkingDates(projectId, from, to);
      const workDays = [...spec.workingDays].sort((a, b) => a - b);
      const offWeekdays = [0, 1, 2, 3, 4, 5, 6].filter(d => !workDays.includes(d));
      const holidays = offDates.filter(d => !offWeekdays.includes(utcDay(d).getUTCDay()));
      const extraWorking = [...spec.working].filter(d => d >= from && d <= to).sort();
      const lines = [
        `Working weekdays: ${workDays.map(d => WEEKDAY_NAMES[d]).join(', ') || 'none'}.`,
        `Weekdays that are always off: ${offWeekdays.map(d => WEEKDAY_NAMES[d]).join(', ') || 'none'}.`,
        `Holidays (days off) between ${from} and ${to}: ${holidays.length ? holidays.join(', ') : 'none'}.`,
      ];
      if (extraWorking.length) lines.push(`Extra working days (worked although the weekday is normally off): ${extraWorking.join(', ')}.`);
      return lines.join('\n');
    } catch (err: any) {
      logger.warn('[AutoReschedule] could not read the project calendar for the prompt', { projectId, error: err?.message });
      return fallback;
    }
  }

  async detectDelays(scheduleId: string): Promise<DelayedTask[]> {
    const tasks = await this.scheduleService.findTasksByScheduleId(scheduleId);
    const isWorking = await this.calendarFor(scheduleId);
    const criticalPathResult = await this.criticalPathService.calculateCriticalPath(scheduleId);
    const criticalIds = new Set(criticalPathResult.criticalPathTaskIds);

    // Today as a DAY, not a moment: task dates are calendar days, so measuring from "now"
    // made the same task's projected finish later in the evening than in the morning
    // (found 2026-09-30 when a test started failing after 19:00 UTC).
    const now = utcDay(new Date());
    const delayed: DelayedTask[] = [];

    for (const task of tasks) {
      // Only check in-progress or pending tasks that have dates
      if (task.status === 'completed' || task.status === 'cancelled') continue;
      if (!task.startDate || !task.endDate) continue;

      const startDate = utcDay(task.startDate);
      const endDate = utcDay(task.endDate);

      // Skip tasks that haven't started yet (start date in the future)
      if (startDate.getTime() > now.getTime()) continue;

      // Where the task should be by today, in WORKING days (2026-10-04: calendar time counted
      // weekends and holidays as days that should have had work)
      const totalWD = workingDaysAfter(utcDay(addCalendarDays(ymdOf(startDate), -1)), endDate, isWorking);
      if (totalWD <= 0) continue;
      const elapsedWD = Math.min(totalWD, workingDaysAfter(utcDay(addCalendarDays(ymdOf(startDate), -1)), now, isWorking));
      const expectedProgress = Math.min(100, (elapsedWD / totalWD) * 100);
      const actualProgress = task.progressPercentage ?? 0;

      // Flag as delayed if actual progress is more than 10% behind expected
      if (actualProgress < expectedProgress - 10) {
        // Estimate the finish from the pace so far, in working days from today
        let estimatedEndDate: Date;
        if (actualProgress <= 0) {
          // No progress at all — double the working days left; if the end has passed there is
          // nothing "left", so the whole task still has to be done, starting today.
          const leftWD = workingDaysAfter(now, endDate, isWorking);
          estimatedEndDate = shiftWorking(now, leftWD > 0 ? leftWD * 2 : totalWD, isWorking);
        } else {
          const perPercent = Math.max(elapsedWD, 1) / actualProgress;
          estimatedEndDate = shiftWorking(now, Math.ceil((100 - actualProgress) * perPercent), isWorking);
        }

        // The estimate lands on a working day; the delay is counted in working days
        estimatedEndDate = onOrAfterWorking(utcDay(estimatedEndDate), isWorking);
        const delayDays = workingDaysAfter(utcDay(endDate), estimatedEndDate, isWorking);

        if (delayDays <= 0) continue;

        const isOnCriticalPath = criticalIds.has(task.id);

        // Determine severity (working days: 10 ≈ two weeks, 15 ≈ three, 5 ≈ one)
        let severity: 'low' | 'medium' | 'high' | 'critical';
        if (isOnCriticalPath && delayDays > 10) {
          severity = 'critical';
        } else if (isOnCriticalPath || delayDays > 15) {
          severity = 'high';
        } else if (delayDays > 5) {
          severity = 'medium';
        } else {
          severity = 'low';
        }

        delayed.push({
          taskId: task.id,
          taskName: task.name,
          expectedEndDate: toDateStr(endDate),
          currentProgress: actualProgress,
          estimatedEndDate: toDateStr(estimatedEndDate),
          delayDays,
          isOnCriticalPath,
          status: task.status,
          isSummary: !!task.isSummary,
          severity,
        });
      }
    }

    // Sort by severity (critical first)
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    delayed.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    return delayed;
  }

  // ---------------------------------------------------------------------------
  // Generate Proposal
  // ---------------------------------------------------------------------------

  async generateProposal(scheduleId: string, userId?: string, source: 'manual' | 'agent' = 'manual', opts: { useAi?: boolean } = {}): Promise<RescheduleProposal> {
    const delayedTasks = await this.detectDelays(scheduleId);
    const criticalPathResult = await this.criticalPathService.calculateCriticalPath(scheduleId);
    const allTasks = await this.scheduleService.findTasksByScheduleId(scheduleId);
    // Looked up by id below — the first task per id, as a .find would
    const taskById = new Map<string, Task>();
    for (const t of allTasks) if (!taskById.has(t.id)) taskById.set(t.id, t);
    const schedule = await this.scheduleService.findById(scheduleId);

    if (!schedule) {
      throw new Error(`Schedule ${scheduleId} not found`);
    }

    const originalEndDate = toDateStr(new Date(schedule.endDate));
    const isWorking = await this.calendarFor(scheduleId);

    // Each task's dependents (tasks linking to it), in plan order, each once
    const dependentsOf = new Map<string, Task[]>();
    for (const t of allTasks) {
      const seen = new Set<string>();
      for (const d of t.dependencies) {
        if (seen.has(d.dependencyId)) continue;
        seen.add(d.dependencyId);
        const list = dependentsOf.get(d.dependencyId);
        if (list) list.push(t); else dependentsOf.set(d.dependencyId, [t]);
      }
    }

    let proposedChanges: ProposedChange[] = [];
    let rationale = '';
    let estimatedImpact!: RescheduleProposal['estimatedImpact'];

    // the AI inbox's weekly agent asks for the rules-based plan (no AI cost, the same answer every time)
    let aiDone = false;
    let aiNote = '';
    const wantAi = opts.useAi !== false && config.AI_ENABLED && claudeService.isAvailable() && delayedTasks.length > 0;
    // The AI is sent what can move, not the whole plan (2026-12-17: on a plan of 50 tasks its
    // working-out and answer no longer fitted the output limit and the PM got the standard
    // calculation after a minute's wait): the late tasks, everything that follows them, and
    // the dates of the tasks those wait for.
    const movable = wantAi ? tasksThatMayMove(delayedTasks.map(d => d.taskId), taskById, dependentsOf) : [];
    if (wantAi && movable.length > AI_MAX_TASKS_TO_MOVE) {
      aiNote = `This plan has more than ${AI_MAX_TASKS_TO_MOVE} tasks to move, which is too many for the AI to work through in one go, so this is the standard calculation. `;
    } else if (wantAi) {
      try {
        // Use AI to generate intelligent rescheduling proposal
        const systemPrompt = `You are an expert project scheduling AI. Your role is to analyze delayed tasks in a project schedule and propose minimal-disruption date changes to get the project back on track.

  Rules:
  - Only propose changes for tasks that NEED to be moved (delayed tasks and their dependents).
  - Respect dependency chains: if task B depends on task A, B cannot start before A finishes.
  - Minimize the overall project end date impact.
  - Prefer compressing non-critical-path tasks over extending the critical path.
  - Dates must be in YYYY-MM-DD format.
  - Durations, delays and lag count WORKING days from the project calendar given below; a task of N days includes its start day.
  - Every proposedStartDate and proposedEndDate MUST be a working day — never a weekday that is off, and never a listed holiday.
  - Be realistic with proposed dates — account for the delays already detected.
  - proposedEndDate in estimatedImpact should be the latest proposedEndDate among all tasks, or the original end date if it's later.
  - daysChange (in working days) should be positive if the project is extended, negative if shortened, 0 if unchanged.
  - Tasks are named by a short ref (T1, T2, ...). Use that ref as taskId. Only tasks under "Tasks that may move" can be changed; "Fixed tasks" are for reference.
- Keep the answer short: leave taskName out (the ref is enough), and keep each reason under 10 words.`;

        // Short refs stand in for the long task ids, which cost output room on every row.
        const refOf = new Map<string, string>(movable.map((t, i) => [t.id, `T${i + 1}`]));
        const taskOfRef = new Map<string, Task>(movable.map(t => [refOf.get(t.id)!, t]));
        const fixed: Task[] = [];
        for (const t of movable) {
          for (const d of t.dependencies) {
            const pre = taskById.get(d.dependencyId);
            if (pre && !refOf.has(pre.id)) { refOf.set(pre.id, `F${fixed.length + 1}`); fixed.push(pre); }
          }
        }
        const dateOf = (v: Task['startDate']) => (v ? toDateStr(new Date(v)) : null);
        const criticalIds = new Set(criticalPathResult.criticalPathTaskIds);
        const taskSummary = movable.map((t) => ({
          ref: refOf.get(t.id),
          name: sanitizeForPrompt(t.name),
          status: t.status,
          priority: t.priority,
          startDate: dateOf(t.startDate),
          endDate: dateOf(t.endDate),
          progress: t.progressPercentage ?? 0,
          ...(criticalIds.has(t.id) ? { critical: true } : {}),
          // eslint-disable-next-line no-restricted-syntax -- small: one task's own links (each read once)
          after: t.dependencies.filter(d => refOf.has(d.dependencyId)).map(d => ({ ref: refOf.get(d.dependencyId), type: d.dependencyType, lag: d.lagDays })),
        }));
        const fixedSummary = fixed.map(t => ({ ref: refOf.get(t.id), startDate: dateOf(t.startDate), endDate: dateOf(t.endDate), status: t.status }));
        const movableIds = new Set(movable.map(t => t.id));
        const delaySummary = delayedTasks.filter(d => movableIds.has(d.taskId)).map(d => ({
          ref: refOf.get(d.taskId), delayDays: d.delayDays, estimatedEndDate: d.estimatedEndDate, progress: d.currentProgress, severity: d.severity,
        }));

        // The project's days off across the plan, with about six months' room for it to grow
        const planDates = [originalEndDate];
        for (const t of allTasks) { const a = dateOf(t.startDate); const b = dateOf(t.endDate); if (a) planDates.push(a); if (b) planDates.push(b); }
        const sortedDates = planDates.filter(d => !isNaN(utcDay(d).getTime())).sort();
        const rangeFrom = sortedDates[0] ?? originalEndDate;
        const rangeTo = ymdOf(shiftWorking(utcDay(sortedDates[sortedDates.length - 1] ?? originalEndDate), 130, weekdaysOnly));
        const daysOff = await this.describeDaysOff(schedule.projectId, rangeFrom, rangeTo);

        const userMessage = `Here is the current schedule state:

  Schedule: ${schedule.name} (${scheduleId})
  Original End Date: ${originalEndDate}

  Project calendar (proposed dates must be working days):
  ${daysOff}

  Tasks that may move (the late tasks and every task that follows them; "after" lists what each waits for):
  ${JSON.stringify(taskSummary)}

  Fixed tasks (not moving: only their dates matter):
  ${JSON.stringify(fixedSummary)}

  Project Duration (days): ${criticalPathResult.projectDuration}

  Detected Delays:
  ${JSON.stringify(delaySummary)}

  Please propose date changes to reschedule affected tasks with minimal disruption. Only include tasks whose dates actually need to change.`;

        const aiResult = await claudeService.completeWithJsonSchema<RescheduleAIResponse>({
          systemPrompt,
          userMessage,
          schema: RescheduleAIResponseSchema,
          // rows of dates: the model's working-out comes out of the same limit as its answer
          maxTokens: AI_PROPOSAL_MAX_TOKENS,
          effort: 'low',
        });

        const aiResponse = aiResult.data;

        // Map AI proposed changes to full ProposedChange objects with current dates. A
        // proposed date on a day off is put back on the calendar (start → next working
        // day, the task keeps its working-day length).
        // a ref the AI made up (or a fixed task's) is dropped: accepting a proposal with a task that is not in the plan would fail as a whole
        const usable = aiResponse.proposedChanges.filter((pc) => taskOfRef.has(pc.taskId));
        // rows, but none for a task it was given: an answer that says "no changes" while tasks are late would mislead
        if (aiResponse.proposedChanges.length > 0 && usable.length === 0) throw new Error('none of the AI\'s proposed changes named a task it was given');
        proposedChanges = usable.map((pc) => {
          const task = taskOfRef.get(pc.taskId)!;
          const snapped = snapToWorking(pc.proposedStartDate, pc.proposedEndDate, isWorking);
          return {
            taskId: task.id,
            taskName: task.name,
            currentStartDate: dateOf(task.startDate) ?? '',
            currentEndDate: dateOf(task.endDate) ?? '',
            proposedStartDate: snapped.start,
            proposedEndDate: snapped.end,
            reason: pc.reason,
          };
        });

        // The new finish and its change in working days, from the (snapped) proposed dates
        const latestAiEnd = proposedChanges.reduce((latest, pc) => {
          const d = utcDay(pc.proposedEndDate);
          return !isNaN(d.getTime()) && d > latest ? d : latest;
        }, utcDay(originalEndDate));

        rationale = aiResponse.rationale;
        estimatedImpact = {
          originalEndDate,
          proposedEndDate: ymdOf(latestAiEnd),
          daysChange: workingDaysAfter(utcDay(originalEndDate), latestAiEnd, isWorking),
          criticalPathImpact: aiResponse.estimatedImpact.criticalPathImpact,
        };
        aiDone = true;
      } catch (err: any) {
        // the AI's answer was cut off or unreadable: the plan-based calculation below still gives the PM a proposal
        // over the AI budget, out of credit, breaker open: pressing the button again will not help
        aiNote = isAIUnavailableError(err) || err?.code === 'AI_BUDGET_EXCEEDED' || err?.code === 'UPGRADE_REQUIRED'
          ? "The AI isn't available right now, so this is the standard calculation. "
          : 'The AI could not finish its answer, so this is the standard calculation. ';
        logger.warn('[AutoReschedule] AI proposal failed, using the standard calculation: ' + (err?.message || err));
      }
    }

    if (!aiDone) {
      // Fallback: generate a simple heuristic-based proposal without AI
      proposedChanges = [];
      const proposedIds = new Set<string>();

      // a task moved twice (late itself and after another late task) keeps one row: the later finish
      const rowOf = new Map<string, ProposedChange>();
      for (const delayed of delayedTasks) {
        const task = taskById.get(delayed.taskId);
        // a phase rolls up from its tasks when the plan is recalculated — never moved by hand
        if (!task || task.isSummary || !task.startDate || !task.endDate) continue;

        const currentStart = toDateStr(new Date(task.startDate));
        const currentEnd = toDateStr(new Date(task.endDate));
        // The finish moves out by the delay, in working days
        const newEndDate = shiftWorking(utcDay(task.endDate), delayed.delayDays, isWorking);

        // the finish its dependents follow: the later of this delay and an earlier push (one row per task)
        let effEnd = newEndDate;
        const already = rowOf.get(task.id);
        if (already) {
          if (toDateStr(newEndDate) > already.proposedEndDate) already.proposedEndDate = toDateStr(newEndDate);
          effEnd = utcDay(already.proposedEndDate);
        } else {
        proposedIds.add(task.id);
        const row: ProposedChange = {
          taskId: task.id,
          taskName: task.name,
          currentStartDate: currentStart,
          currentEndDate: currentEnd,
          proposedStartDate: currentStart,
          proposedEndDate: toDateStr(newEndDate),
          reason: `Task is ${delayed.delayDays} working days behind schedule (${delayed.currentProgress}% complete vs expected progress). Extending end date to accommodate current velocity.`,
        };
        rowOf.set(task.id, row);
        proposedChanges.push(row);
        }

        // Also shift dependent tasks
        const dependents = dependentsOf.get(task.id) ?? [];
        for (const dep of dependents) {
          if (!dep.startDate || !dep.endDate || dep.isSummary) continue;
          if (dep.status === 'completed' || dep.status === 'cancelled') continue;

          const depCurrentStart = utcDay(dep.startDate);
          const depCurrentEnd = utcDay(dep.endDate);
          // Keep the dependent's length in working days
          const depDuration = Math.max(0, workingDaysAfter(depCurrentStart, depCurrentEnd, isWorking));
          // eslint-disable-next-line no-restricted-syntax -- small: one task's own links (each read once)
          const lag = dep.dependencies.find(d => d.dependencyId === task.id)?.lagDays ?? 0;

          // New start: the working day after the delayed task's new finish (plus lag)
          const depNewStart = onOrAfterWorking(shiftWorking(effEnd, lag + 1, isWorking), isWorking);
          const depNewEnd = shiftWorking(depNewStart, depDuration, isWorking);

          // Only push later; a task already moved keeps one row, now the later of the two
          const moved = rowOf.get(dep.id);
          if (moved && depNewStart > depCurrentStart) {
            if (toDateStr(depNewStart) > moved.proposedStartDate) moved.proposedStartDate = toDateStr(depNewStart);
            if (toDateStr(depNewEnd) > moved.proposedEndDate) moved.proposedEndDate = toDateStr(depNewEnd);
            continue;
          }
          if (depNewStart > depCurrentStart && !proposedIds.has(dep.id)) {
            proposedIds.add(dep.id);
            const depRow: ProposedChange = {
              taskId: dep.id,
              taskName: dep.name,
              currentStartDate: toDateStr(depCurrentStart),
              currentEndDate: toDateStr(depCurrentEnd),
              proposedStartDate: toDateStr(depNewStart),
              proposedEndDate: toDateStr(depNewEnd),
              reason: `Shifted due to delay in dependency "${task.name}".`,
            };
            rowOf.set(dep.id, depRow);
            proposedChanges.push(depRow);
          }
        }
      }

      // Calculate impact
      const latestProposedEnd = proposedChanges.reduce((latest, pc) => {
        const d = utcDay(pc.proposedEndDate);
        return d > latest ? d : latest;
      }, utcDay(originalEndDate));

      // In working days from the project calendar
      const daysChange = workingDaysAfter(utcDay(originalEndDate), latestProposedEnd, isWorking);

      // phases are rolled up, not counted
      const lateTasks = delayedTasks.filter(d => !taskById.get(d.taskId)?.isSummary).length;
      rationale = aiNote;
      rationale += lateTasks > 0
        ? `Detected ${lateTasks} delayed task(s). Proposed date adjustments extend delayed tasks to match current velocity and shift dependent tasks accordingly.`
        : 'No delays detected. Schedule is on track.';

      estimatedImpact = {
        originalEndDate,
        proposedEndDate: toDateStr(latestProposedEnd),
        daysChange,
        criticalPathImpact: delayedTasks.some((d) => d.isOnCriticalPath)
          ? 'Critical path is affected. Project end date will likely be extended.'
          : 'Critical path is not directly affected. Impact may be limited to non-critical tasks.',
      };
    }

    // An agent run that would propose exactly what is already waiting for the PM returns that one —
    // the overdue workflow fires per task, so one import of a late plan saved a copy per task (U59)
    if (source === 'agent') {
      const waiting = await rescheduleProposalRepository.findLatestPending(scheduleId, 'agent').catch(() => null);
      if (waiting) {
        const existing = rowToProposal(waiting);
        // the impact too: a moved plan end with no task moving is a different proposal
        const same = JSON.stringify([existing.proposedChanges, existing.estimatedImpact]) === JSON.stringify([proposedChanges, estimatedImpact]);
        if (same) return existing;
      }
    }

    const proposalId = uuidv4();
    const now = new Date().toISOString();

    const proposal: RescheduleProposal = {
      id: proposalId,
      scheduleId,
      status: 'pending',
      delayedTasks,
      proposedChanges,
      rationale,
      estimatedImpact,
      createdAt: now,
    };

    // Persist to DB
    const proposalData = JSON.stringify({ delayedTasks, proposedChanges, rationale, estimatedImpact });
    try {
      await rescheduleProposalRepository.insert(proposalId, scheduleId, proposalData, source, now.replace('T', ' ').substring(0, 19));
    } catch {
      // Table may not exist yet — log and continue with in-memory behavior
      logger.warn('[AutoReschedule] Could not persist proposal to DB');
    }

    // Log activity on the first proposed task (logActivity requires a valid taskId)
    if (userId && proposedChanges.length > 0) {
      await this.scheduleService.logActivity(
        proposedChanges[0].taskId,
        userId,
        'System',
        'auto-reschedule-proposed',
        'proposal',
        undefined,
        `Proposal ${proposal.id}: ${delayedTasks.length} delayed task(s), ${proposedChanges.length} proposed change(s)`,
      );
    }

    return proposal;
  }

  // ---------------------------------------------------------------------------
  // Accept Proposal
  // ---------------------------------------------------------------------------

  /** `taskIds`: apply only these changes (the PM ticked them); omitted = all of them */
  async acceptProposal(proposalId: string, taskIds?: string[]): Promise<boolean> {
    const stored = await this.getProposalById(proposalId);
    if (!stored || stored.status !== 'pending') return false;
    // a copy: the stored proposal keeps all its changes if this accept fails
    const proposal = { ...stored, proposedChanges: taskIds ? stored.proposedChanges.filter(c => taskIds.includes(c.taskId)) : stored.proposedChanges };
    if (taskIds && proposal.proposedChanges.length === 0) throw StaleProposalError.nothingChosen();

    // The dates as they are now (the proposal's "current" dates may be stale) — for History's Undo.
    // One read for every task in the proposal. If it fails, or a task in the proposal has been
    // deleted since, NOTHING is changed (audit 2026-10-09 M6: the tasks before the deleted one were
    // saved, then the accept stopped with no History entry to undo them and the proposal still open).
    const found = await taskRepository.findByIds(proposal.proposedChanges.map(c => c.taskId));
    const byId = new Map(found.map(t => [t.id, t]));
    const missing = proposal.proposedChanges.filter(c => !byId.has(c.taskId));
    if (missing.length) throw StaleProposalError.tasksGone(missing.length);
    const before: Array<{ taskId: string; startDate: string | null; endDate: string | null }> = proposal.proposedChanges.map(c => {
      const t = byId.get(c.taskId)!;
      return { taskId: t.id, startDate: t.startDate ? String(t.startDate).slice(0, 10) : null, endDate: t.endDate ? String(t.endDate).slice(0, 10) : null };
    });
    // No plan, no History entry to undo with: refuse before anything is saved
    const schedule = await this.scheduleService.findById(proposal.scheduleId);
    if (!schedule) throw StaleProposalError.planGone();
    /** One History entry for what was saved, so Undo can put it back — also when the accept stops part-way */
    const recordHistory = async (moved: typeof before) => {
      if (moved.length === 0) return;
      await changeHistoryService.record({
        projectId: schedule.projectId,
        scheduleId: proposal.scheduleId,
        kind: 'ai_reschedule',
        ref: proposalId,
        summary: `Accepted AI Reschedule: ${moved.length} task${moved.length === 1 ? '' : 's'} re-dated`,
        taskIds: moved.map(b => b.taskId),
        undo: { moved },
      });
    };

    // Apply all proposed changes. updateTask stays one task at a time: each save also records
    // the field changes, re-rolls the parent summary, writes the task.update audit and fires the
    // task-changed event, none of which a plain bulk date write does. The 'auto-rescheduled'
    // activity lines are written together (one INSERT) after the saves.
    type Change = (typeof proposal.proposedChanges)[number];
    const activityFor = (change: Change) => ({
      taskId: change.taskId,
      userId: '1',
      userName: 'System',
      action: 'auto-rescheduled',
      field: 'dates',
      oldValue: `${change.currentStartDate} - ${change.currentEndDate}`,
      newValue: `${change.proposedStartDate} - ${change.proposedEndDate}`,
    });
    const saved: Change[] = [];
    try {
      for (const change of proposal.proposedChanges) {
        // eslint-disable-next-line no-await-in-loop -- each task's save has its own rollup, audit and change event (see above)
        const ok = await this.scheduleService.updateTask(change.taskId, {
          startDate: change.proposedStartDate,
          endDate: change.proposedEndDate,
        });
        // deleted in the moment between the check above and its save
        if (!ok) throw saved.length ? StaleProposalError.partlySaved() : StaleProposalError.tasksGone(1);
        saved.push(change);

        auditLedgerService.append({
          actorId: 'system',
          actorType: 'system',
          action: 'schedule.auto_reschedule',
          entityType: 'task',
          entityId: change.taskId,
          projectId: null,
          payload: {
            proposalId,
            before: { startDate: change.currentStartDate, endDate: change.currentEndDate },
            after: { startDate: change.proposedStartDate, endDate: change.proposedEndDate },
            reason: change.reason,
          },
          source: 'system',
        }).catch(err => deadLetterService.capture('audit.reschedule', { proposalId, taskId: change.taskId }, err));
      }
    } catch (err) {
      // What was saved is written down and can be undone from History; a failure here must not hide `err`
      await taskRepository.logActivities(saved.map(activityFor)).catch(e => logger.warn('[AutoReschedule] activity lines not written', { proposalId, error: e?.message }));
      const savedIds = new Set(saved.map(c => c.taskId));
      await recordHistory(before.filter(b => savedIds.has(b.taskId)))
        .catch(e => logger.warn('[AutoReschedule] History entry for the saved part not recorded', { proposalId, error: e?.message }));
      throw err;
    }
    await taskRepository.logActivities(saved.map(activityFor));

    // Successors follow the new dates: anything now starting before its predecessor
    // allows is pushed later, in working days (never pulled earlier; audited).
    const movedIds = proposal.proposedChanges.map(c => c.taskId);
    if (movedIds.length) {
      try {
        const { deltas } = await scheduleRecomputeService.recompute(proposal.scheduleId, { onlyFrom: movedIds, reason: 'ai_reschedule' });
        // Tasks the re-flow moved are part of this change, so Undo restores them too
        const known = new Set(before.map(b => b.taskId));
        for (const d of deltas) {
          if (!known.has(d.taskId)) before.push({ taskId: d.taskId, startDate: d.oldStart, endDate: d.oldEnd });
        }
      } catch (err: any) {
        logger.warn('[AutoReschedule] successors could not be re-flowed after accepting', { proposalId, error: err?.message });
      }
    }

    try {
      await rescheduleProposalRepository.updateStatus(proposalId, 'accepted');
    } catch {
      logger.warn('[AutoReschedule] Could not update proposal status in DB');
    }

    // every task is saved: a History hiccup must not turn a done change into an error
    await recordHistory(before).catch((err: any) =>
      logger.warn('[AutoReschedule] accepted, but the History entry could not be written', { proposalId, error: err?.message }));
    return true;
  }

  // ---------------------------------------------------------------------------
  // Reject Proposal
  // ---------------------------------------------------------------------------

  async rejectProposal(proposalId: string, feedback?: string): Promise<boolean> {
    const proposal = await this.getProposalById(proposalId);
    if (!proposal || proposal.status !== 'pending') return false;

    try {
      await rescheduleProposalRepository.updateStatus(proposalId, 'rejected', feedback);
    } catch {
      logger.warn('[AutoReschedule] Could not update proposal status in DB');
    }

    return true;
  }

  // ---------------------------------------------------------------------------
  // Modify Proposal
  // ---------------------------------------------------------------------------

  async modifyProposal(proposalId: string, modifications: ProposedChange[]): Promise<boolean> {
    const proposal = await this.getProposalById(proposalId);
    if (!proposal || proposal.status !== 'pending') return false;

    proposal.proposedChanges = modifications;
    const proposalData = JSON.stringify({
      delayedTasks: proposal.delayedTasks,
      proposedChanges: modifications,
      rationale: proposal.rationale,
      estimatedImpact: proposal.estimatedImpact,
    });

    try {
      await rescheduleProposalRepository.updateProposalData(proposalId, 'modified', proposalData);
    } catch {
      logger.warn('[AutoReschedule] Could not update proposal in DB');
    }

    return true;
  }

  // ---------------------------------------------------------------------------
  // Get Proposals
  // ---------------------------------------------------------------------------

  async getProposals(scheduleId: string): Promise<RescheduleProposal[]> {
    try {
      const rows = await rescheduleProposalRepository.findBySchedule(scheduleId);
      return rows.map(rowToProposal);
    } catch {
      logger.warn('[AutoReschedule] Could not read proposals from DB');
      return [];
    }
  }

  /** A proposal as stored (the AI inbox checks its "current" dates are still the plan's before applying it) */
  async getProposal(proposalId: string): Promise<RescheduleProposal | null> {
    return this.getProposalById(proposalId);
  }

  /** For access checks: which schedule a proposal belongs to */
  async findProposalScheduleId(proposalId: string): Promise<string | null> {
    return (await this.getProposalById(proposalId))?.scheduleId ?? null;
  }

  private async getProposalById(proposalId: string): Promise<RescheduleProposal | null> {
    try {
      const row = await rescheduleProposalRepository.findById(proposalId);
      if (!row) return null;
      return rowToProposal(row);
    } catch {
      logger.warn('[AutoReschedule] Could not read proposal from DB');
      return null;
    }
  }
}

export const autoRescheduleService = new AutoRescheduleService();
