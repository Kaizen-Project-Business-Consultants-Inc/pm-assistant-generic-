import { useDoneOnly } from './shared/progressStyle';
import { ProgressInput } from './ProgressInput';
import React, { useState, useEffect, useRef, useId, useMemo } from 'react';
import { ResourceLoadWarning } from '../resources/ResourceLoadWarning';
import { ResourcePickList } from '../resources/ResourcePickList';
import { isPlaceholderEmail } from '../../utils/placeholderEmail';
import { progressFromHours } from '../../utils/progressFromHours';
import { X, Save, Trash2, Sparkles, ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { GanttTask } from './GanttChart';
import { TaskActivityPanel } from './TaskActivityPanel';
import { TimeLogForm } from '../timetracking/TimeLogForm';
import { CustomFieldsSection } from '../customfields/CustomFieldsSection';
import { AttachmentPanel } from '../attachments/AttachmentPanel';
import { TaskChecklistPanel } from '../sprints/TaskChecklistPanel';
import { ConfirmModal } from '../ui/ConfirmModal';
import { apiService } from '../../services/api';
import { useInProjectPool } from '../../hooks/useInProjectPool';
import { findResourceForAssignee } from '../../utils/resourceLookup';
import { firstByKey } from '../../utils/lookup';
import { peopleRows, peopleToSave, type PersonRow } from '../../utils/taskPeople';
import { workFigures } from '../../utils/taskWork';
import { PersonHours, WorkTotal } from './PersonHours';
import { useModal } from '../../hooks/useModal';
import { isWorkingDay, workingDaysBetween, finishAfterWorkingDays, type WorkCalendar } from '../../utils/workingDays';
import { formatCalendarDate } from '../../utils/dateUtils';
import { STATUS_LABEL, statusChoices } from '../../utils/taskStatus';
import { summariesNeedingChoice } from '../../utils/deleteSummaryChoice';
import { ViewOnlyNote } from '../ui/ViewOnlyNote';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** The Duration field: the dates' working-day span when both dates are set, else the stored length (a milestone has none) */
const shownDuration = (spanDays: number | null | undefined, isMilestone: boolean, stored: string): string =>
  spanDays != null && spanDays > 0 && !isMilestone ? String(spanDays) : stored;

export interface PredecessorEntry {
  dependencyId: string;
  dependencyType: string;
  lagDays: string;
}

export interface TaskFormData {
  name: string;
  description: string;
  status: string;
  priority: string;
  taskType: string;
  epicId: string;
  acceptanceCriteria: string;
  assignedTo: string;
  startDate: string;
  endDate: string;
  progressPercentage: number;
  /** @deprecated — kept for backward compat; use predecessors[] */
  dependency: string;
  /** @deprecated */
  dependencyType: string;
  /** @deprecated */
  dependencyLagDays: string;
  parentTaskId: string;
  estimatedDays: string;
  recurrenceRule: string;
  isRecurrenceTemplate: boolean;
  isMilestone: boolean;
  predecessors: PredecessorEntry[];
  constraintType: string;
  constraintDate: string;
  assignments: Array<{ resourceId: string; allocationPct: number; roleOnTask: string }>;
}

interface TaskFormModalProps {
  /** null = create mode, object = edit mode */
  task: GanttTask | null;
  /** All tasks in the schedule (for dependency & parent dropdowns) */
  allTasks: GanttTask[];
  onSave?: (data: TaskFormData) => void;
  onDelete?: (taskId: string) => void;
  onClose: () => void;
  isSaving?: boolean;
  /** Schedule ID for comments/activity panel */
  scheduleId?: string;
  /** Project ID for custom fields, time tracking, and attachments */
  projectId?: string;
  /** ID of the currently active/selected task (used to pre-fill parent in create mode) */
  activeTaskId?: string | null;
  /** Project calendar, to warn when a date falls on a day off */
  workCalendar?: WorkCalendar | null;
  /** Pre-fill start date in create mode (from drag-to-create) */
  initialStartDate?: string;
  /** Pre-fill end date in create mode (from drag-to-create) */
  initialEndDate?: string;
}

// ---------------------------------------------------------------------------
// Assigned To — resource picker for the form
// ---------------------------------------------------------------------------

function AssignedToPicker({ value, onChange, ariaLabel }: { value: string; onChange: (id: string) => void; ariaLabel: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { data } = useQuery({
    queryKey: ['resources'],
    queryFn: () => apiService.getResources(),
    staleTime: 60_000,
  });
  const resources: { id: string; name: string; role: string; userId?: string | null; email?: string; isGeneric?: boolean }[] = data?.resources || [];

  const current = findResourceForAssignee(resources, value);

  // only this project's client's people and My resources (U8)
  const inPool = useInProjectPool();
  const filtered = resources.filter(r => inPool(r as { clientId?: string | null })).filter(r =>
    search === '' ||
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.role.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        className="input w-full text-left flex items-center justify-between gap-2"
        onClick={() => setOpen(!open)}
      >
        <span className={current ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}>
          {current ? current.name : 'Select person...'}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 mt-1 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg overflow-hidden">
          <div className="p-1.5">
            <input
              aria-label="Search resources"
              ref={searchRef}
              type="text"
              className="w-full text-xs px-2 py-1.5 rounded border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:border-primary-400"
              placeholder="Search resources..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
            />
          </div>
          {current && (
            <button
              type="button"
              className="w-full text-left px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border-b border-gray-100 dark:border-gray-700"
              onClick={() => { onChange(''); setOpen(false); setSearch(''); }}
            >
              Clear assignment
            </button>
          )}
          <div className="max-h-48 overflow-y-auto">
            <ResourcePickList
              resources={filtered}
              currentId={current?.id}
              onPick={(r) => { onChange(r.id); setOpen(false); setSearch(''); }}
              emptyText={resources.length === 0 ? 'No resources — add them in Resources' : 'No matches'}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toInputDate(s?: string): string {
  if (!s) return '';
  // Extract YYYY-MM-DD directly to avoid UTC timezone shift
  const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  try {
    const d = new Date(s);
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

/** The buttons that change the plan: not there for someone who can only look */
function ChangeOnly({ readOnly, children }: { readOnly: boolean; children: React.ReactNode }) {
  return readOnly ? null : <>{children}</>;
}

/** The form's title and its closing button: a viewer reads "Task details" and "Close" */
function formWords(readOnly: boolean, isEdit: boolean) {
  if (readOnly) return { title: 'Task details', close: 'Close' };
  return { title: isEdit ? 'Edit Task' : 'Add Task', close: 'Cancel' };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TaskFormModal({
  task,
  allTasks,
  onSave,
  onDelete,
  onClose,
  isSaving,
  scheduleId,
  projectId,
  activeTaskId,
  initialStartDate,
  initialEndDate,
  workCalendar,
}: TaskFormModalProps) {
  const uid = useId();
  const { dialogRef, handleKeyDown: handleModalKeyDown } = useModal(true, onClose);
  const isEdit = !!task;
  // A task opened by someone who cannot change the plan (no onSave): the plan fields are locked and the buttons that change them are hidden
  const readOnly = isEdit && !onSave;
  const words = formWords(readOnly, isEdit);
  const isSummary = !!task?.isSummary;

  const [form, setForm] = useState<TaskFormData>({
    name: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    taskType: 'task',
    epicId: '',
    acceptanceCriteria: '',
    assignedTo: '',
    startDate: initialStartDate || '',
    endDate: initialEndDate || '',
    progressPercentage: 0,
    dependency: '',
    parentTaskId: '',
    estimatedDays: '',
    recurrenceRule: '',
    isRecurrenceTemplate: false,
    dependencyType: 'FS',
    dependencyLagDays: '',
    isMilestone: false,
    predecessors: [],
    constraintType: 'ASAP',
    constraintDate: '',
    assignments: [],
  });

  // Pre-fill form when editing
  useEffect(() => {
    if (task) {
      const deps: PredecessorEntry[] = task.dependencies?.length
        ? task.dependencies.map((d) => ({
            dependencyId: d.dependencyId,
            dependencyType: d.dependencyType || 'FS',
            lagDays: d.lagDays?.toString() || '0',
          }))
        : task.dependency
          ? [{ dependencyId: task.dependency, dependencyType: task.dependencyType || 'FS', lagDays: task.dependencyLagDays?.toString() || '0' }]
          : [];
      setForm({
        name: task.name || '',
        description: task.description || '',
        status: task.status || 'pending',
        priority: task.priority || 'medium',
        taskType: (task as any).taskType || 'task',
        epicId: (task as any).epicId || '',
        acceptanceCriteria: (task as any).acceptanceCriteria || '',
        assignedTo: task.assignedTo || '',
        startDate: toInputDate(task.startDate),
        endDate: toInputDate(task.endDate),
        progressPercentage: task.progressPercentage ?? 0,
        dependency: task.dependency || '',
        parentTaskId: task.parentTaskId || '',
        estimatedDays: task.estimatedDays?.toString() || '',
        recurrenceRule: task.recurrenceRule || '',
        isRecurrenceTemplate: task.isRecurrenceTemplate || false,
        dependencyType: task.dependencyType || 'FS',
        dependencyLagDays: task.dependencyLagDays?.toString() || '',
        isMilestone: task.isMilestone || false,
        predecessors: deps,
        constraintType: task.constraintType || 'ASAP',
        constraintDate: task.constraintDate || '',
        assignments: task.assignments?.map(a => ({
          resourceId: a.resourceId,
          allocationPct: a.allocationPct ?? 100,
          roleOnTask: a.roleOnTask || '',
        })) || [],
      });
    }
  }, [task]);

  // Pre-fill parentTaskId based on active task context (create mode only)
  useEffect(() => {
    if (isEdit || !activeTaskId) return;
    const activeTask = allTasks.find(t => t.id === activeTaskId);
    if (!activeTask) return;
    const hasChildren = allTasks.some(t => t.parentTaskId === activeTask.id);
    if (hasChildren) {
      // Active task is a parent — new task becomes its child
      setForm(f => ({ ...f, parentTaskId: activeTask.id }));
    } else if (activeTask.parentTaskId) {
      // Active task is a child — new task becomes sibling (same parent)
      setForm(f => ({ ...f, parentTaskId: activeTask.parentTaskId || '' }));
    }
    // If active task is a top-level leaf, no parent pre-fill
  }, [isEdit, activeTaskId, allTasks]);

  const [estimating, setEstimating] = useState(false);
  const [estimationHint, setEstimationHint] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleAiEstimate = async () => {
    if (!form.name.trim() || !projectId) return;
    setEstimating(true);
    setEstimationHint(null);
    try {
      const res = await apiService.estimateTaskDuration({
        taskName: form.name,
        taskDescription: form.description || undefined,
        projectId,
        scheduleId: scheduleId || undefined,
      });
      const est = res.estimation;
      setDuration(String(Math.max(1, Math.round(est.estimatedDays))));
      setEstimationHint(`${est.estimatedDays}d (${est.confidence}% confidence) — ${est.reasoning}`);
    } catch {
      setEstimationHint('Estimation failed. Try again later.');
    } finally {
      setEstimating(false);
    }
  };

  // One length per task: typing a Duration moves the End date to fit (working days, project calendar); the
  // shown Duration follows the dates when both are set (same as the Duration column; 2026-11-27)
  const setDuration = (value: string) => setForm((prev) => {
    if (prev.isMilestone) return prev; // a milestone has no length
    const n = parseInt(value, 10);
    const end = prev.startDate && n > 0 ? finishAfterWorkingDays(prev.startDate, n, workCalendar) : null;
    return { ...prev, estimatedDays: value, ...(end ? { endDate: end } : {}) };
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'estimatedDays') { setDuration(value); return; }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const doneOnly = useDoneOnly();
  const spanDays = form.startDate && form.endDate ? workingDaysBetween(form.startDate, form.endDate, workCalendar) : null;
  // while the field is being typed in, show what was typed (a cleared field must stay empty); otherwise the dates' span
  const [typedDuration, setTypedDuration] = useState<string | null>(null);
  const durationShown = typedDuration ?? shownDuration(spanDays, form.isMilestone, form.estimatedDays);
  // Work (hours): each person's hours = Duration x Units x the project's hours per day; the task's Work is their total
  const { lengthDays, hoursPerDay } = workFigures(form.isMilestone, durationShown, workCalendar);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !onSave) return;
    // people list not here yet: save what the form holds, never guess the main person
    if (!resourceData) { onSave(form); return; }
    const saved = peopleToSave(rows, assignedResource ? '' : form.assignedTo, (task?.assignments?.length ?? 0) > 0);
    // same main person as saved: send the saved value as it was (a linked user id or an older name), so no false "assigned to you" notice
    const assignedTo = task && saved.assignedTo === savedMain ? (task.assignedTo ?? '') : saved.assignedTo;
    onSave({ ...form, estimatedDays: durationShown, assignedTo, assignments: saved.assignments as typeof form.assignments });
  };

  // Filter tasks for dependency/parent dropdowns (exclude self)
  const otherTasks = allTasks.filter((t) => t.id !== task?.id);

  // People for the Assigned To rows, and the over-100% warnings (not for headings or
  // milestones — they book no time)
  const { data: resourceData } = useQuery({ queryKey: ['resources'], queryFn: () => apiService.getResources(), staleTime: 60_000 });
  const resourceList = useMemo<{ id: string; name: string; role: string; userId?: string | null; email?: string; isGeneric?: boolean }[]>(
    () => resourceData?.resources || [], [resourceData]);
  const resourceById = useMemo(() => firstByKey(resourceList, r => r.id), [resourceList]);
  const assignedResource = findResourceForAssignee(resourceList, form.assignedTo);
  // Assigned To is one list: the main person first, then the others (see utils/taskPeople)
  const rows = useMemo(() => peopleRows(assignedResource?.id ?? '', form.assignments), [assignedResource?.id, form.assignments]);
  const people = rows.length > 0 ? rows : [{ resourceId: '', allocationPct: 100, roleOnTask: '' }];
  const setPeople = (next: PersonRow[]) => setForm(f => ({ ...f, assignedTo: next.find(r => r.resourceId)?.resourceId ?? '', assignments: next }));
  // % complete on a task with planned hours comes from approved hours: shown, not typed. The
  // server's answer while dates and people are as saved; the screen's own guess once they change.
  const plannedPeople = rows.filter(a => a.resourceId);
  const idsOf = (ids: string[]) => JSON.stringify([...new Set(ids)].sort());
  const savedMain = findResourceForAssignee(resourceList, task?.assignedTo)?.id ?? '';
  const lockInputsAsSaved = !!task && JSON.stringify([form.startDate, form.endDate, !!form.isMilestone])
    === JSON.stringify([toInputDate(task.startDate), toInputDate(task.endDate), !!task.isMilestone])
    && idsOf(plannedPeople.map(a => a.resourceId)) === idsOf([savedMain, ...(task.assignments ?? []).map(a => a.resourceId)].filter(Boolean));
  const lockedProgress = !isSummary && progressFromHours({
    startDate: form.startDate, endDate: form.endDate, isMilestone: form.isMilestone,
    assignedTo: plannedPeople[0]?.resourceId ?? form.assignedTo, assignments: plannedPeople,
    progressFromHours: lockInputsAsSaved ? task?.progressFromHours : undefined,
  });
  // Picked someone whose email is still a placeholder? They won't hear about this task
  const unreachable = rows.map(a => resourceById.get(a.resourceId))
    // eslint-disable-next-line no-restricted-syntax -- small: the few people picked on this one task
    .filter((r, i, all): r is NonNullable<typeof r> => !!r && !r.isGeneric && isPlaceholderEmail(r.email) && all.findIndex(x => x?.id === r.id) === i);
  const checkLoad = !isSummary && !form.isMilestone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      {/* A double-click on a task name opens this form on the first click: its second click lands here and must not close it */}
      <div className="absolute inset-0 bg-black/50" onClick={(e) => { if (e.detail < 2) onClose(); }} aria-hidden="true" />

      {/* Modal */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div ref={dialogRef} onKeyDown={handleModalKeyDown} tabIndex={-1} className="relative w-full max-w-lg mx-4 bg-white dark:bg-gray-800 rounded-xl shadow-2xl flex flex-col max-h-[90vh]" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 id="task-form-title" className="text-base font-bold text-gray-900 dark:text-gray-100">
            {words.title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {readOnly && <ViewOnlyNote />}
          {/* The plan's own fields: locked for a viewer. Time, files, checklists and comments below stay as they are. */}
          <fieldset disabled={readOnly} className="space-y-4 border-0 p-0 m-0 min-w-0 [&_:disabled]:opacity-60 [&_:disabled]:cursor-not-allowed">
          {/* Task Name */}
          <div>
            <label htmlFor={`${uid}-task-name`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Task Name <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id={`${uid}-task-name`}
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Site Survey & Analysis"
              className="input w-full"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor={`${uid}-description`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Description
            </label>
            <textarea
              id={`${uid}-description`}
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={2}
              placeholder="Brief description of the task..."
              className="input w-full resize-none"
            />
          </div>

          {/* Summary task info banner */}
          {isSummary && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2">
              <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">Summary task — dates, progress, status, and budget are computed from child tasks</span>
            </div>
          )}

          {/* Task Type selector */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Type</label>
            <div className="flex gap-1.5">
              {([
                { value: 'task', label: 'Task', color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200', active: 'bg-gray-600 text-white dark:bg-gray-500' },
                { value: 'story', label: 'Story', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300', active: 'bg-green-600 text-white dark:bg-green-700' },
                { value: 'bug', label: 'Bug', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300', active: 'bg-red-600 text-white dark:bg-red-700' },
                { value: 'epic', label: 'Epic', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', active: 'bg-purple-600 text-white dark:bg-purple-700' },
              ] as const).map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, taskType: t.value }))}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${form.taskType === t.value ? t.active : t.color}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status + Priority row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${uid}-status`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
              <select
                id={`${uid}-status`}
                name="status"
                value={statusChoices(form.status).value}
                onChange={handleChange}
                disabled={isSummary}
                className="input w-full"
              >
                {/* In Review / Testing show as On Track; Cancelled stays selectable only while the task has it */}
                {statusChoices(form.status).options.map(s => (
                  <option key={s} value={s}>{STATUS_LABEL[s] ?? s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${uid}-priority`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Priority</label>
              <select
                id={`${uid}-priority`}
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="input w-full"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Epic dropdown (visible when type != 'epic') */}
          {form.taskType !== 'epic' && (() => {
            const epics = allTasks.filter(t => (t as any).taskType === 'epic');
            if (epics.length === 0) return null;
            return (
              <div>
                <label htmlFor={`${uid}-epic`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Epic</label>
                <select
                  id={`${uid}-epic`}
                  name="epicId"
                  value={form.epicId}
                  onChange={handleChange}
                  className="input w-full"
                >
                  <option value="">None</option>
                  {epics.map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
            );
          })()}

          {/* Acceptance Criteria */}
          <div>
            <label htmlFor={`${uid}-acceptance-criteria`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Acceptance Criteria
              {form.acceptanceCriteria && (() => {
                const lines = form.acceptanceCriteria.split('\n').filter(l => l.trim().startsWith('- ['));
                const checked = lines.filter(l => l.includes('[x]') || l.includes('[X]')).length;
                return lines.length > 0 ? <span className="ml-2 text-gray-500">({checked}/{lines.length} met)</span> : null;
              })()}
            </label>
            <textarea
              id={`${uid}-acceptance-criteria`}
              name="acceptanceCriteria"
              value={form.acceptanceCriteria}
              onChange={handleChange}
              rows={3}
              placeholder={"- [ ] Criterion 1\n- [ ] Criterion 2\n- [ ] Criterion 3"}
              className="input w-full resize-none font-mono text-xs"
            />
          </div>

          {/* Dates row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${uid}-start-date`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Start Date</label>
              <input
                id={`${uid}-start-date`}
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                disabled={isSummary}
                className="input w-full"
              />
            </div>
            <div>
              <label htmlFor={`${uid}-end-date`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">End Date</label>
              <input
                id={`${uid}-end-date`}
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                disabled={isSummary}
                className="input w-full"
              />
            </div>
          </div>
          {!isSummary && (['startDate', 'endDate'] as const).map(k => {
            const v = form[k];
            if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isWorkingDay(v, workCalendar)) return null;
            const day = formatCalendarDate(v, { weekday: 'long', day: 'numeric', month: 'short' }, 'en-GB');
            return (
              <p key={k} role="status" className="-mt-2 flex items-start gap-2 rounded-md border border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-xs text-gray-800 dark:text-gray-100">
                <span className="font-bold text-amber-700 dark:text-amber-300" aria-hidden="true">!</span>
                <span>{day} isn't a working day in this project's calendar. The task will still {k === 'startDate' ? 'start' : 'finish'} then.</span>
              </p>
            );
          })}

          {/* Progress + Duration */}
          <div className="grid grid-cols-2 gap-4">
            {lockedProgress ? (
            <div>
              <div className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Progress: {form.status === 'completed' ? 100 : form.progressPercentage}%</div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                From approved hours{task && ((task as any).labourHours ?? 0) > 0 ? ` (${(task as any).labourHours}h so far)` : ''} — 99% until it's marked done.
              </p>
              {form.status !== 'completed' && (
                <ChangeOnly readOnly={readOnly}><button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, status: 'completed', progressPercentage: 100 }))}
                  className="mt-1.5 px-3 py-1.5 rounded-md border border-primary-600 dark:border-primary-400 text-xs font-semibold text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30"
                >
                  Mark done
                </button></ChangeOnly>
              )}
            </div>
            ) : (
            <ProgressInput id={`${uid}-progress`} value={form.progressPercentage} disabled={isSummary} doneOnly={doneOnly && !isSummary}
              onChange={(v) => setForm((prev) => ({ ...prev, progressPercentage: v }))} />
            )}
            <div>
              <label htmlFor={`${uid}-est-duration`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Duration (working days)
              </label>
              <div className="flex gap-1.5">
                <input
                  id={`${uid}-est-duration`}
                  type="number"
                  name="estimatedDays"
                  value={durationShown}
                  onChange={(e) => { setTypedDuration(e.target.value); setDuration(e.target.value); }}
                  onBlur={() => setTypedDuration(null)}
                  disabled={isSummary || form.isMilestone}
                  min="1"
                  step="1"
                  placeholder="—"
                  className="input flex-1"
                />
                {/* AI estimate is for the project's PM only (user rule, 2026-09-30) — a read-only form has no onSave */}
                {projectId && onSave && !form.isMilestone && (
                  <button
                    type="button"
                    onClick={handleAiEstimate}
                    disabled={estimating || !form.name.trim()}
                    title="AI Estimate"
                    aria-label="AI Estimate duration"
                    className="px-2 py-1.5 rounded-md text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    {estimating ? (
                      <div className="w-3.5 h-3.5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
              {estimationHint && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight">{estimationHint}</p>
              )}
            </div>
          </div>

          {/* Assigned To — everyone on the task in one list; the first person is the main one */}
          {unreachable.length > 0 && (
            <p role="status" className="rounded-lg border border-amber-500 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-500/70 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
              {unreachable.map(r => r.name).join(', ')} {unreachable.length === 1 ? 'has' : 'have'} a placeholder email, so {unreachable.length === 1 ? "they won't" : "they won't"} be notified or see this task. Add the real email on the Resources page or the project's Team tab.
            </p>
          )}

          <div>
            <span className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Assigned To ({people.filter(a => a.resourceId).length}/10)
            </span>
            {people.map((a, idx) => (
              <div key={idx} className="mb-2">
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <AssignedToPicker
                    value={a.resourceId}
                    ariaLabel={idx === 0 ? 'Assigned To' : `Assigned To, person ${idx + 1}`}
                    onChange={(id) => setPeople(people.map((p, i) => (i === idx ? { ...p, resourceId: id } : p)))}
                  />
                </div>
                <input
                  aria-label={`Allocation % for person ${idx + 1}`}
                  type="number"
                  value={a.allocationPct}
                  onChange={(e) => setPeople(people.map((p, i) => (i === idx ? { ...p, allocationPct: Math.min(100, Math.max(1, parseInt(e.target.value) || 100)) } : p)))}
                  min="1"
                  max="100"
                  className="input w-16 text-xs"
                  title="Allocation %"
                />
                <span className="text-xs text-gray-500">%</span>
                <PersonHours
                  show={!!a.resourceId && !form.isMilestone}
                  label={`Hours for person ${idx + 1}`}
                  days={lengthDays}
                  allocationPct={a.allocationPct}
                  hoursPerDay={hoursPerDay}
                  onDuration={(d) => setDuration(String(d))}
                />
                <input
                  aria-label={`Role on task for person ${idx + 1}`}
                  type="text"
                  value={a.roleOnTask}
                  onChange={(e) => setPeople(people.map((p, i) => (i === idx ? { ...p, roleOnTask: e.target.value } : p)))}
                  placeholder="Role"
                  className="input w-24 text-xs"
                />
                <ChangeOnly readOnly={readOnly}><button
                  type="button"
                  onClick={() => {
                    // eslint-disable-next-line no-restricted-syntax -- small: runs once on this click, over the few people picked on this task
                    setPeople(people.filter((_, i) => i !== idx));
                  }}
                  className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs px-1"
                  title="Remove person"
                  aria-label={`Remove person ${idx + 1}`}
                >
                  &times;
                </button></ChangeOnly>
              </div>
              {idx === 0 && a.resourceId && people.length > 1 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Main person (shown first in the schedule)</p>
              )}
              {/* eslint-disable-next-line no-restricted-syntax -- small: the few people picked on this one task */}
              {checkLoad && a.resourceId && people.findIndex(x => x.resourceId === a.resourceId) === idx && (
                <ResourceLoadWarning resourceId={a.resourceId} startDate={form.startDate} endDate={form.endDate} allocationPct={a.allocationPct} excludeTaskId={task?.id} />
              )}
              </div>
            ))}
            {people.length < 10 && (
              <ChangeOnly readOnly={readOnly}><button
                type="button"
                onClick={() => setPeople([...people, { resourceId: '', allocationPct: 100, roleOnTask: '' }])}
                className="text-xs text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 font-medium"
              >
                + Add person
              </button></ChangeOnly>
            )}
            <WorkTotal pcts={people.filter(a => a.resourceId).map(a => a.allocationPct)} days={lengthDays} hoursPerDay={hoursPerDay} />
          </div>

          {/* Money: worked out, never typed — budget = planned hours × rate, actual = approved hours × rate.
              Non-labour costs (licences, vendors) go in the project's Financials → Expenses. */}
          <div className="grid grid-cols-2 gap-4" aria-live="polite">
            <div>
              <div className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Planned cost</div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{task?.budgetAllocated != null ? `$${Number(task.budgetAllocated).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '—'}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Planned hours × each person's rate</p>
            </div>
            <div>
              <div className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Actual cost</div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">{task?.actualCost != null ? `$${Number(task.actualCost).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '—'}{task && ((task as any).labourHours ?? 0) > 0 ? <span className="font-normal text-gray-600 dark:text-gray-400"> ({(task as any).labourHours}h approved)</span> : null}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Approved hours × rate. Other costs: Financials → Expenses.</p>
            </div>
          </div>

          {/* Parent Task */}
          <div>
            <label htmlFor={`${uid}-parent-task`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Parent Task</label>
            <select
              id={`${uid}-parent-task`}
              name="parentTaskId"
              value={form.parentTaskId}
              onChange={handleChange}
              className="input w-full"
            >
              <option value="">None (top-level)</option>
              {otherTasks
                .filter((t) => !t.parentTaskId)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Multi-predecessor list */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Predecessors ({form.predecessors.length}/20)
            </label>
            {form.predecessors.map((pred, idx) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <select
                  aria-label={`Predecessor ${idx + 1}`}
                  value={pred.dependencyId}
                  onChange={(e) => {
                    const updated = [...form.predecessors];
                    updated[idx] = { ...updated[idx], dependencyId: e.target.value };
                    setForm(f => ({ ...f, predecessors: updated }));
                  }}
                  className="input flex-1 text-xs"
                >
                  <option value="">Select task...</option>
                  {otherTasks.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <select
                  aria-label={`Link type for predecessor ${idx + 1}`}
                  value={pred.dependencyType}
                  onChange={(e) => {
                    const updated = [...form.predecessors];
                    updated[idx] = { ...updated[idx], dependencyType: e.target.value };
                    setForm(f => ({ ...f, predecessors: updated }));
                  }}
                  className="input w-16 text-xs"
                >
                  <option value="FS">FS</option>
                  <option value="SS">SS</option>
                  <option value="FF">FF</option>
                  <option value="SF">SF</option>
                </select>
                <input
                  aria-label={`Lag days for predecessor ${idx + 1}`}
                  type="number"
                  value={pred.lagDays}
                  onChange={(e) => {
                    const updated = [...form.predecessors];
                    updated[idx] = { ...updated[idx], lagDays: e.target.value };
                    setForm(f => ({ ...f, predecessors: updated }));
                  }}
                  placeholder="Lag"
                  className="input w-16 text-xs"
                />
                <ChangeOnly readOnly={readOnly}><button
                  type="button"
                  onClick={() => {
                    // eslint-disable-next-line no-restricted-syntax -- small: runs once on this click, over this task's few predecessors
                    const updated = form.predecessors.filter((_, i) => i !== idx);
                    setForm(f => ({ ...f, predecessors: updated }));
                  }}
                  className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 text-xs px-1"
                  title="Remove predecessor"
                >
                  &times;
                </button></ChangeOnly>
              </div>
            ))}
            {form.predecessors.length < 20 && (
              <ChangeOnly readOnly={readOnly}><button
                type="button"
                onClick={() => {
                  setForm(f => ({
                    ...f,
                    predecessors: [...f.predecessors, { dependencyId: '', dependencyType: 'FS', lagDays: '0' }],
                  }));
                }}
                className="text-xs text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 font-medium"
              >
                + Add Predecessor
              </button></ChangeOnly>
            )}
          </div>

          {/* Milestone checkbox */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isMilestone}
              onChange={(e) => setForm((prev) => ({ ...prev, isMilestone: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Mark as Milestone</span>
          </label>

          {/* Constraint */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${uid}-constraint-type`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Constraint Type</label>
              <select
                id={`${uid}-constraint-type`}
                name="constraintType"
                value={form.constraintType}
                onChange={handleChange}
                className="input w-full"
              >
                <option value="ASAP">As Soon As Possible</option>
                <option value="ALAP">As Late As Possible</option>
                <option value="SNET">Start No Earlier Than</option>
                <option value="SNLT">Start No Later Than</option>
                <option value="FNET">Finish No Earlier Than</option>
                <option value="FNLT">Finish No Later Than</option>
                <option value="MSO">Must Start On</option>
                <option value="MFO">Must Finish On</option>
              </select>
            </div>
            {form.constraintType !== 'ASAP' && form.constraintType !== 'ALAP' && (
              <div>
                <label htmlFor={`${uid}-constraint-date`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Constraint Date</label>
                <input
                  id={`${uid}-constraint-date`}
                  type="date"
                  name="constraintDate"
                  value={form.constraintDate}
                  onChange={handleChange}
                  className="input w-full"
                />
              </div>
            )}
          </div>

          {/* Recurrence */}
          <RecurrenceSection form={form} setForm={setForm} isRecurringInstance={!!task?.recurrenceParentId} />
          </fieldset>

          {/* Time Tracking (edit mode only) */}
          {isEdit && scheduleId && projectId && task && (
            <TimeLogForm taskId={task.id} scheduleId={scheduleId} projectId={projectId} />
          )}

          {/* Custom fields and checklists save only for the Manager or Owner (the server refuses anyone else): locked for a viewer */}
          {/* Custom Fields (edit mode only) */}
          {isEdit && projectId && task && (
            <fieldset disabled={readOnly} className="border-0 p-0 m-0 min-w-0 [&_:disabled]:opacity-60 [&_:disabled]:cursor-not-allowed"><CustomFieldsSection entityType="task" entityId={task.id} projectId={projectId} /></fieldset>
          )}

          {/* Attachments (edit mode only) */}
          {isEdit && task && (
            <AttachmentPanel entityType="task" entityId={task.id} projectId={projectId} />
          )}

          {/* Checklists (edit mode only) */}
          {isEdit && task && projectId && (
            <fieldset disabled={readOnly} className="border-0 p-0 m-0 min-w-0 [&_:disabled]:opacity-60 [&_:disabled]:cursor-not-allowed"><TaskChecklistPanel taskId={String(task.id)} projectId={projectId} readOnly={readOnly} /></fieldset>
          )}

          {/* Comments & Activity (edit mode only) */}
          {isEdit && scheduleId && task && (
            <TaskActivityPanel scheduleId={scheduleId} taskId={task.id} />
          )}
        </form>

        {/* Footer buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-xl">
          <div>
            {isEdit && onDelete && (
              <button
                type="button"
                // A heading with tasks under it is confirmed (with its tasks) in the Schedule screen's own dialog: one question, not two
                onClick={() => (task && summariesNeedingChoice(allTasks, [task.id]) ? onDelete(task.id) : setShowDeleteConfirm(true))}
                className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {words.close}
            </button>
            {onSave && <button
              type="submit"
              onClick={handleSubmit}
              disabled={isSaving || !form.name.trim()}
              className="btn btn-primary flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEdit ? 'Update Task' : 'Create Task'}
                </>
              )}
            </button>}
          </div>
        </div>
      </div>

      {showDeleteConfirm && task && onDelete && (
        <ConfirmModal
          title="Delete Task"
          message={`Delete "${task.name}"? You can undo this from History.`}
          confirmLabel="Delete"
          onConfirm={() => { onDelete(task.id); setShowDeleteConfirm(false); }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Recurrence section
// ---------------------------------------------------------------------------

const DAYS_OF_WEEK = [
  { key: 'MO', label: 'Mon' },
  { key: 'TU', label: 'Tue' },
  { key: 'WE', label: 'Wed' },
  { key: 'TH', label: 'Thu' },
  { key: 'FR', label: 'Fri' },
  { key: 'SA', label: 'Sat' },
  { key: 'SU', label: 'Sun' },
];

function parseFrequency(rule: string): string {
  if (!rule) return 'none';
  if (rule.startsWith('FREQ=DAILY')) return 'daily';
  if (rule.startsWith('FREQ=BIWEEKLY')) return 'biweekly';
  if (rule.startsWith('FREQ=WEEKLY')) return 'weekly';
  if (rule.startsWith('FREQ=MONTHLY')) return 'monthly';
  return 'none';
}

function parseDays(rule: string): string[] {
  const match = rule.match(/BYDAY=([A-Z,]+)/);
  return match ? match[1].split(',') : [];
}

function buildRule(freq: string, days: string[]): string {
  if (freq === 'none') return '';
  let rule = `FREQ=${freq.toUpperCase()}`;
  if ((freq === 'weekly' || freq === 'biweekly') && days.length > 0) {
    rule += `;BYDAY=${days.join(',')}`;
  }
  return rule;
}

function RecurrenceSection({
  form,
  setForm,
  isRecurringInstance,
}: {
  form: TaskFormData;
  setForm: React.Dispatch<React.SetStateAction<TaskFormData>>;
  isRecurringInstance: boolean;
}) {
  const uid = useId();
  const freq = parseFrequency(form.recurrenceRule);
  const selectedDays = parseDays(form.recurrenceRule);

  if (isRecurringInstance) {
    return (
      <div className="rounded-lg bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 px-3 py-2">
        <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">This is a recurring task instance</span>
      </div>
    );
  }

  const setFreq = (newFreq: string) => {
    const rule = buildRule(newFreq, selectedDays);
    setForm(prev => ({
      ...prev,
      recurrenceRule: rule,
      isRecurrenceTemplate: newFreq !== 'none',
    }));
  };

  const toggleDay = (day: string) => {
    const newDays = selectedDays.includes(day)
      ? selectedDays.filter(d => d !== day)
      : [...selectedDays, day];
    const rule = buildRule(freq, newDays);
    setForm(prev => ({ ...prev, recurrenceRule: rule }));
  };

  return (
    <div>
      <label htmlFor={`${uid}-recurrence`} className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Recurrence</label>
      <div className="flex items-center gap-3">
        <select
          id={`${uid}-recurrence`}
          value={freq}
          onChange={e => setFreq(e.target.value)}
          className="input"
        >
          <option value="none">None</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="biweekly">Biweekly</option>
          <option value="monthly">Monthly</option>
        </select>

        {(freq === 'weekly' || freq === 'biweekly') && (
          <div className="flex gap-1">
            {DAYS_OF_WEEK.map(d => (
              <button
                key={d.key}
                type="button"
                onClick={() => toggleDay(d.key)}
                className={`px-1.5 py-0.5 text-xs rounded font-medium transition-colors ${
                  selectedDays.includes(d.key)
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
