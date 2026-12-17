# PM Assistant -- Product Manual

## Product Overview

PM Assistant is an enterprise-grade project management platform built with TypeScript, React, and Fastify. It combines traditional PM discipline (CPM, EVM, baselines) with AI-powered intelligence (auto-reschedule, natural language queries, predictive analytics) in a single SaaS application. The platform supports the full project lifecycle from intake through execution, monitoring, and closeout.

---

## 1. Project Management

### Projects

Full CRUD lifecycle for projects with the following attributes:

- **Status tracking**: planning, active, on_hold, completed, cancelled
- **Priority levels**: low, medium, high, urgent
- **Methodology**: waterfall (default), agile, or hybrid. Controls the presentation layer — tab ordering, readiness bar steps, context cards, and default view mode. Does not restrict feature access (e.g., waterfall projects can still use sprints).
- **Budget management**: allocated budget, spent budget, budget variance
- **Date management**: start date, end date, auto-calculated duration
- **Project code and name**: each project gets a code (PRJ-001, PRJ-002 …) that never changes, shown beside the name in the header, the Projects list and cards, and status reports, and searchable. Two live projects in a company can't share a name: the create is refused (409 "A project called … already exists"), with **Open it** for people who may open that project. Archiving a project frees its name.
- **Team assignment**: project members with role-based access (owner, manager, viewer — Editor was removed in September 2026; an old editor membership counts as Viewer). Only members can access a project; non-members get 404. Creator is auto-added as owner. Admin/pmo bypass membership; executive gets read-only bypass. **Viewer assignment-based permissions**: viewers (free, no seat consumption) can update tasks assigned to them (via resource linkage), comment on assigned tasks, update the RAID actions they own (meeting actions included — they live in the RAID log since Oct 2026), upload file attachments to assigned tasks and owned RAID items, and update/comment on RAID items they own. Unassigned items return 403. The "My Assignments" dashboard widget shows all items assigned to the viewer across tasks, RAID items, and action items.
- **Project Brief**: Inline-editable markdown description on the Overview tab. The brief card is part of the **reorderable card grid** — drag it to reposition alongside KPI, milestones, and other overview cards (rendered full-width via `col-span-full`). Supports headings, bold, italic, lists, links, and inline code via the **`marked` GFM parser** (not regex). Clicking a link in the rendered brief opens it in a new tab without entering edit mode. Click-to-edit with **save-on-blur** — text is saved when you click outside the editor or tab away, not while typing. A formatting toolbar (bold, italic, heading, list, link, code) appears in edit mode with Ctrl+B/I shortcuts; toolbar wraps on narrow screens. Collaborative editing indicators show when another user is editing the brief (amber pulsing dot with username via the shared `PresenceIndicator` component, `role="status"` and `aria-live="polite"` for screen readers, `motion-reduce:animate-none` for reduced motion). Empty projects show a placeholder prompting the user to add a brief. Read-only users see rendered markdown without edit controls. The edit button is always visible on touch devices (no hover required). Failed saves show a "Save failed" message with a Retry link. Content is sanitized client-side via DOMPurify on render. Description is limited to 50,000 characters. **Keyboard accessible:** view-mode and empty-state divs have `tabIndex`, `role="button"`, and keyboard handlers (Enter/Space to edit). **Escape cancels** editing and reverts draft to the pre-edit description — because nothing is saved mid-keystroke, Escape is an honest cancel. **Unmount recovery:** navigating away mid-edit persists the draft to sessionStorage and attempts to save; if the save fails, the draft is recovered on next visit. Closing the browser tab triggers a `beforeunload` warning if there are unsaved changes. **Optimistic locking:** each save sends the last-known `expectedUpdatedAt` timestamp; if another user saved in the meantime, the server returns 409 Conflict and the UI shows "Someone else saved — Refresh" instead of silently overwriting. **Reconnect resilience:** editing presence is re-sent after WebSocket reconnect so other users continue to see the editing indicator during network interruptions. **Notifications** are scoped per-user — WebSocket notification events are sent only to the target user, not broadcast to all clients.

### Schedules

Each project contains one or more schedules. A schedule groups tasks into a logical timeline and serves as the unit for critical path analysis, baselines, and Monte Carlo simulation.

#### Schedule Selector (Multi-Schedule Navigation)

**One schedule per project (Oct 2026, U26):** creating a second schedule is refused (409 "This project already has its schedule") by `ScheduleService.create`; What-If scenario copies are separate and don't count. Screens use the project's plan without asking (`hooks/useOnlySchedule`); pickers list plans only and appear only for older projects with several. Sign-in is by email (usernames still accepted for older accounts); the setup screen requires a phone number (`users.phone`, migration 138), editable in Settings › Profile.

When a project has more than one schedule (an older project, or the plan and its What-If copies), a **pill/tab strip** renders at the top of the Schedule tab. Only the selected schedule is rendered — no duplicate toolbars or simultaneous views. On mobile, the strip collapses to a native `<select>` dropdown for touch-friendly switching.

#### Schedule Toolbar

In **Gantt mode**, the GanttToolbar is the sole toolbar — the outer ScheduleToolbar is hidden to avoid duplication. The GanttToolbar is a compact single row:
**Plan tools menu (Dec 2026).** Table, Kanban and Gantt share one set of the less-used toolbar controls: `components/schedule/PlanToolsMenu.tsx` (`role=menu`, items `menuitem` / `menuitemcheckbox` / link; keyboard through `shared/hooks/useMenuKeyboard.ts`, which now also walks `menuitemcheckbox` and takes the button as the focus-return target; Escape returns the focus to the button). `planToolItems({ canEdit, ... })` builds the first items: Working calendar and History for everyone, AI Reschedule only for those who can change the plan (hidden, not greyed); the Table/Kanban toolbar (`ScheduleToolbar`) and the Gantt's (`GanttToolbar`) add Overbooked people as a switch. Overbooked people stays a toolbar button only while on (its count and Workload Heatmap link); the data is still fetched only while it is on (`useResourceConflicts`), so the menu item is how it is switched on. `useNarrowToolbar` watches the width of the full-width row the toolbar sits in (ResizeObserver, 760 px; the Table/Kanban toolbar is only as wide as its buttons, so it measures its parent): narrower, the menu is called **More tools** and also holds Timeline (Gantt) and Export CSV / Excel (Table, Kanban). Timeline sits beside the Gantt's zoom buttons; Add Task is the last button on the Gantt toolbar. The ⋮ More actions menu no longer repeats AI Reschedule; `WorkingCalendarButton` was removed; its ⓘ words are now the Working calendar item's description, a guide link item follows it, and the item carries `aria-current` while the calendar panel is open. Item hints are `aria-hidden` (title) so they are not part of the accessible name.

```
[Schedule Name] [Task Count] [Critical Path] [Expand/Collapse] | [Zoom D|W|M|Q|Y] [Fit] [Undo|Redo] | [Search] [Filters] [Columns] [Add] [Delete] [Export] [Overalloc] [Timeline] [Views] [⋯] [Table|Split|Gantt]
```

The **[Columns]** control in Gantt mode is the same shared column picker used by Table view (`ColumnPickerDropdown`), bound to the same per-schedule column state — hiding, reordering, or resetting columns in one view applies to the other. Every Gantt column with a Table counterpart follows it, Resource and Notes included (both were missed until Oct 2026); the Gantt↔Table key pairs are one list in `components/schedule/columnKeyMap.ts`, with a guard test that every column of both views is paired or listed as one-view-only. Dragging columns into a new order in the Gantt reorders the shared list (every Table column is now in the Gantt, so the Table order follows). Est Days and Work were Gantt-only until Oct 2026 and couldn't be switched on from the shared picker; the Table now has **Est Days** (`estimatedDays`) and **Work** (`estimatedDurationHours`) columns paired with the Gantt's Est / Work, so the only one-view-only Gantt column is the row-actions column. **Nov 2026: the Gantt grid can show every Table column** -- the columns once Table-only (actual dates, CPM dates, free slack, critical, constraint, baseline, variances, cost, WBS) are Gantt columns too (`gantt/extraColumns.ts`: cell text from the Table's data -- critical path, baseline comparison, `buildWbsMap` in `schedule/wbs.ts` -- and `extraSort.ts` for the header sorts; WBS does not sort), paired in `GANTT_TABLE_KEY_PAIRS` (`TABLE_ONLY_KEYS` is now empty). They are `planOnly` (never shown on a Gantt without the shared column state, e.g. the portfolio Gantt) and off by default; the money ones (budget, actual cost, baseline cost, cost variance) are hidden from roles `canSeePayRates` refuses, in both views' pickers and grids (`useColumnState` drops them from the visible columns). The left grid scrolls sideways when wide (`minRowWidth`).

In **Table**, **Kanban**, and **Calendar** modes, the ScheduleToolbar is shown instead (with search, filters, column picker, and CSV / Excel export).

When **Critical Path** is enabled, a styled banner appears below the toolbar showing total project duration (days) and the number of critical tasks.

**Date formatting**: dates in the Gantt left panel show month and day (e.g. "Aug 19"). When a date falls in a different year than the current year, a 2-digit year is appended (e.g. "Jan 15, 27") for cross-year visibility. **Row checkboxes (Oct 2026):** when the viewer may make bulk changes, every Gantt row has a checkbox beside its row number from the start (the first column is 68 px wide to fit box, number and review dot; the drag handle still replaces the number on hover while nothing is ticked); Shift+click on a box ticks the range from the last row ticked. The **Table** shares this look: rows are one line at the Gantt's row height (`ROW_H`), names are cut with an ellipsis and carry the full name as hover text, dates use the Gantt's short format (`formatShortDate`, via `table/types.ts` `formatDate`), small-number columns are centred, and the column picker, editing, filters, grouping and virtualisation are unchanged.

The **⋯ overflow menu** exposes infrequently-used actions in grouped sections:

| Group | Actions |
|-------|---------|
| **Baseline** | Save baseline, Select baseline, Show variance |
| **Scenarios** | Create scenario, Select scenario, Compare |
| **Data** | Import (CSV / Excel / XML), Export CSV, Export Excel |
| **Automation** | Level Resources, % Mode (AI Reschedule moved to the Plan tools menu, Dec 2026) |
| **Help** | Keyboard shortcuts |
| **Danger** | Delete schedule (red, destructive) |

### Tasks

Tasks are the atomic unit of work. Each task supports:

- Status: pending, in_progress, completed, cancelled
- Priority: low, medium, high, urgent
- Multiple predecessor dependencies (up to 20 per task) with type and lag per dependency
- Estimated duration (days) and work effort
- Assigned resource
- Parent-child hierarchy (subtasks)
- Risk and issue annotations
- Progress percentage tracking
- Recurring task support (daily, weekly, biweekly, monthly) with auto-generation

### Recurring Tasks

Tasks can be marked as recurring templates with an RRULE-style recurrence rule. Supported frequencies:

- **Daily** — generates a new task instance every day
- **Weekly / Biweekly** — with selectable days of the week (e.g., Mon/Wed/Fri). Biweekly with chosen days repeats in the template's week and every other week after it (`getNextOccurrence` is given the template's start as its anchor; Monday-based weeks). Until 2026-10-09 it repeated every week.
- **Monthly** — on a specific day of the month; without one, the template's own day, clamped to each month's last day and never carried forward (31 Jan → 28 Feb → 31 Mar; it used to drift to the 28th)

A daily cron job (02:00 UTC) scans for templates and generates instances within a 7-day horizon. Additionally, when a user creates a recurring template via the task form, instances are immediately expanded up to 90 days ahead via the `POST /:scheduleId/tasks/:taskId/expand-recurrence` API. Generated instances link back to their parent template via `recurrence_parent_id`. Template tasks appear in the Gantt chart with a blue repeat icon; instances show a smaller repeat icon.

### Non-Working Day Shading

When viewing the Gantt chart at Day or Week zoom levels, non-working days (weekends, holidays, custom calendar exceptions) are shaded with a subtle grey overlay. The dates are fetched from the existing `GET /api/projects/:projectId/non-working-dates` endpoint and cached for 5 minutes. This helps project managers visually identify working vs non-working periods when scheduling tasks.

### Progress Mode (Duration vs Work)

Each schedule has a `progressMode` setting (default: `duration`) that controls how parent task completion percentages are calculated during rollup:

- **Duration mode** — parent progress is a weighted average of children by `estimatedDays` (traditional approach)
- **Work mode** — parent progress is a weighted average of children by `estimatedDurationHours` (effort-based approach)

The toggle is available in the Gantt toolbar under "% Mode". Changing the mode triggers a re-computation of all parent task rollup values.

**Progress style (Nov 2026):** a second per-plan setting, `schedules.progress_style` (T099: `percent` default, or `done`), in the Plan menu next to % Mode. In a `done` plan a task's progress is 0 or 100: `ScheduleService.updateTask` / `createTask` store a typed 1-99 as 0, the bulk edit route clamps afterwards (`clampDoneProgress`), and switching a plan to `done` turns in-between tasks into 0 and redoes their headings. Headings are never typed and keep their rolled-up %. The Table and Gantt % cells show Done / Not done and edit with a two-choice list.

**Actual dates follow the status (Nov 2026):** `ScheduleService.updateTask` stamps Actual Start / Finish with the organisation's day (`organizationTimezone`, not UTC); a day sent with the change is kept and refused if later than tomorrow-in-the-organisation (400 `ActualDateError`, one day of slack for time zones). Reopening a Completed task clears `actual_end_date`; Not started clears both; in a done / not done plan progress 100 completes the task and 0 reopens it. The schedule screen asks "Finished on" / "Started on" (`ActualDateDialog`, `utils/actualDateAsk.ts`) for single-task changes from the grids, form and Kanban; bulk status changes do not ask and stamp the organisation's day (since 2026-12-12: the rule is `actualDatesForStatus` in `services/actualDates.ts`, used by `updateTask` and by both bulk routes through `planActualDates`, one read and one write per distinct change; History keeps the old actual dates so Undo restores them); imports are unchanged.

### Resource Leveling (Quick Level)

A "Level Resources" button in the Gantt toolbar provides one-click resource leveling. Clicking it calls the existing resource leveling API, which analyzes task resource assignments and detects over-allocations. If adjustments are needed, a modal displays the proposed date changes with reasons. Users can review and click "Apply All" to reschedule the affected tasks, or cancel.

### MSPDI XML Import

The import modal now accepts Microsoft Project XML files (.xml) in MSPDI format, in addition to CSV and Excel. The client-side parser (`mspdiParser.ts`) extracts tasks with:
- Task names, WBS codes, outline levels (hierarchy)
- Start/finish dates and durations (PT format → days)
- Percent complete
- Predecessor links with dependency types (FS/FF/SS/SF) and lag

Parsed tasks are sent to the `POST /:scheduleId/import-structured` endpoint, which creates tasks in order, assigns parent-child relationships based on outline levels, and creates dependency links.

### What-If Scenarios

Schedules support clone-based what-if scenario analysis:

1. **Create Scenario** — clones the entire schedule (tasks, dependencies, hierarchy) into a new "scenario" schedule. Tasks in the scenario retain `original_task_id` links to the base schedule for comparison.
2. **Edit independently** — the scenario schedule appears in the schedule list and can be edited like any normal schedule.
3. **Compare** — select a scenario from the dropdown and click "Compare" to see a task-by-task diff showing date shifts, duration changes, and added/removed tasks. Summary cards show totals.
4. **Promote to Base** — replaces the base schedule's task dates/durations with the scenario's values and deletes the scenario.

API endpoints:
- `POST /:scheduleId/clone` — create scenario
- `GET /:scheduleId/scenarios` — list scenarios
- `GET /:scheduleId/compare/:scenarioId` — compare base vs scenario
- `POST /:scheduleId/scenarios/:scenarioId/promote` — promote scenario

### Views

- **Gantt chart** -- interactive timeline with dependency arrows and critical path highlighting. **Five zoom levels** (Day, Week, Month, Quarter, Year) with a **two-tier timescale header** (e.g. months over weeks, years over months). Zoom selection persists per schedule via localStorage. A **draggable splitter** between the task table and timeline lets you resize the panels; width persists per schedule. The left panel offers 15 columns: row number (#), task name, predecessor (Pred, row-number format with health dot), successor (Succ — read-only, derived from predecessor relationships), start date, end date, duration (Dur), estimated days (Est), work (effort hours), progress %, priority, assigned to, resource, status and notes. **Default visible columns** are Duration, Start, End, Predecessor, Assigned and Status, plus # and Task Name which are always visible; the rest (Succ, Est, Work, %, Priority, Notes) are hidden by default so the Task Name column has room (`gantt/types.ts` `DEFAULT_VISIBLE_COLS`). The left panel uses horizontal scrolling (overflow-x: auto) so all columns remain accessible without squeezing the task name. **Resizable columns**: drag column borders in the header to resize; the Task Name column has a 250px default width and is now fully resizable (not just flex-width); all resize handles show a visible dot indicator; double-click a handle to auto-fit that column to its content; widths persist per schedule in localStorage. **Column picker**: Columns button in toolbar toggles column visibility; # and Task Name always visible; persists per schedule. **Row expand/collapse**: parent tasks have a chevron toggle to collapse/expand children; persists in localStorage. **Collapse All / Expand All** buttons in toolbar toggle all parent tasks at once. **Click-to-select, click-to-edit**: first click on a task row selects it (highlights with a primary ring); clicking again on the selected row enters inline edit mode for that cell. This matches MS Project behavior and enables selection-dependent actions like Tab indent before editing. **Inline grid editing**: once selected, click any cell (except row #) to edit directly — text inputs for name/assignee, date pickers for start/end, number inputs for est days/work hours/%, select dropdowns for priority/status, and MS Project notation for predecessors. Tab/Shift+Tab navigates across fields and rows. Duration edits auto-compute end date. Enter saves, Escape cancels, blur auto-saves, green flash confirms. **Row drag reorder (cross-parent)**: hover over the # column for a drag grip; drag rows to any position — tasks can be moved across parent levels (MSP-style free drag). Dropping on a summary task makes the dragged task its first child; dropping between tasks makes it a sibling of the drop target. Summary tasks move with all their descendants. Cycle prevention blocks dropping a parent onto its own child, and the server refuses it too (400 "A task can't be moved under one of its own sub-tasks." — single edit, bulk edit, and parents within one bulk create; `utils/parentLoop.ts`, 2026-10-09). Both sort order and parent assignment are persisted and undoable. **Multi-select bulk edit**: Ctrl+click (Cmd+click on Mac) to add/remove individual tasks from selection, Shift+click for range select, or use checkboxes in the # column. Sticky toolbar for bulk status/priority/assignee changes and delete. Delete key triggers a confirmation modal showing the exact task count ("Delete N tasks?"). Right-clicking a task when multiple tasks are selected shows "Delete N Tasks" in the context menu, and the confirmation modal covers all selected tasks plus the right-clicked task. Both paths use the same ConfirmModal (not the browser's native `window.confirm()`). **Undo/Redo**: Ctrl+Z/Ctrl+Y or Ctrl+Shift+Z (up to 50 actions per session) for inline edits, bar drags, reorders, bulk updates, and delete operations (single or bulk). Task data is captured before deletion so undo can fully recreate tasks via the API. Creating new tasks is not undoable. Stack resets on navigation or page refresh. Undo/redo buttons in toolbar with tooltips. **Keyboard navigation**: Arrow keys move between cells, Enter/F2 to edit, Escape to clear focus. Supports drag-and-drop rescheduling: drag a bar to move a task, drag the right edge to resize; timeline auto-scrolls when dragging near viewport edges. **Escape cancels any timeline drag** before the mouse is released — a bar move/resize (selected bars go back too), a link being drawn, the progress handle, or drag-to-create — and nothing is saved; while dragging, Escape goes to the drag only (a window capture-phase listener in `shared/escapeCancel.ts`, so the grid keyboard, an open cell editor or a menu don't also react). The Table's grip row drag cancels the same way. Date changes push the tasks that follow later where they would now start too early (`services/followSuccessors.ts` → `ScheduleRecomputeService`, see *Link selected tasks*); nothing is pulled earlier. Dependency arrows are colour-coded by predecessor health: green (completed), yellow (in progress), red (overdue/at risk). Hover over a bar to see predecessor details including row number, task name, and health status. **Column header sort**: click any column header to cycle through ascending/descending/none; sort indicator (▲/▼) shown in header; sorts within sibling groups to preserve hierarchy; row drag reorder disabled while sort is active. Every column except # sorts (Oct 2026: Succ, Resource, Notes and Work added, and Pred — clickable before but a no-op — now sorts): Pred/Succ by the first row number listed (fixed plan numbers), Resource by the first resource's name, Notes by text, Assigned by the displayed name; blanks last in both directions (Est and Work too since 2026-10-06 -- a blank used to count as 0 and sort first ascending; now the Gantt and the Table sort them alike through `sortValues.ts`). One Gantt column → sort field map (`components/schedule/sortValues.ts`) serves the header, the click handler and saved-view loading; a guard test checks every column has a sort value. **Copy/Paste cells**: Ctrl+C copies the focused cell value to clipboard; Ctrl+V pastes into the focused cell (same field type only); green flash confirms. **Copy/Paste rows**: When no cell is focused, Ctrl+C copies the selected/active task(s) and Ctrl+V pastes them as duplicates with a "(copy)" suffix. **Column auto-fit**: Double-click a column's resize handle (right border of a column header) to auto-fit the width to its content via canvas text measurement, capped at 400px. **Baseline bar refinement**: ghost bars are rendered only when a task's baseline dates differ from its current dates, eliminating visual noise for on-schedule tasks. **Indent/Outdent**: Tab indents the selected or focused task (makes it a child of the task above); Shift+Tab outdents (promotes to parent's parent). Works both when a task is simply selected (clicked) and when a cell is focused (via arrow keys). **Multi-select indent**: select multiple tasks via checkboxes, then press Tab to indent them all or Shift+Tab to outdent; selected tasks won't indent under each other. **Right-click Indent / Outdent (Gantt, Oct 2026 — the Gantt's menu had only Insert / Edit / Delete before; the Table's menu already had the two)**: shown only when they would do something (`shared/indentPlan.ts` `indentAvailability`); a right-click on a selected row acts on the whole selection, else on that row. Keys, menus, Gantt and Table all use ONE decision, `planIndent` (`shared/indentPlan.ts`), through `useIndentTasks` (`shared/hooks/useIndentTasks.tsx`): outdent = up one level (under the grandparent, else top level); indent = under the nearest row above the first moving row that is not itself moving; a task already there stays. The move is ONE server call, `POST /schedules/:scheduleId/indent` (manager gate; the same `planMoves` planner and `ChangeHistoryService.reparentTasksWithHistory` transaction as Mjuzi's `indent_tasks`: loop, milestone, linked-heading and 10-level depth rules, refusal reasons come back as a 400, ONE Schedule History change), and ONE Undo message through History (`useScheduleMutations.handleMoveUnder`, prop `onMoveTasks`; a task that became a heading is restored too). A picked task whose heading is also picked moves with it (only the topmost move). Indent is hidden while the list is sorted, grouped, searched or filtered (the client sends the heading it chose, `underTaskId`): "Outdented \"X\" to the top level." / "Indented \"X\" under \"Y\"." / "Outdented 3 tasks."; when nothing can move a polite status line says why ("Nothing to outdent: \"X\" is already at the top level.", "Nothing above to indent under.", `IndentNotice`, 5 s). While any Gantt row is selected a `role=status` line names the rows Tab / Shift+Tab will move, and Escape (in the grid) clears the selection. The two row menus are `role=menu` with `role=menuitem` items, focus on the first item, Arrow/Home/End keys (`shared/hooks/useMenuKeyboard.ts`). Escape clears the selection in the Gantt only (also from a row checkbox). Behaviour change: with several Table rows selected, indent now puts all of them under the one row above the first (as the Gantt always did), instead of only the first. **Bar progress drag**: drag the progress fill edge in a task bar to set completion percentage; visible handle appears on hover; change is undoable via Ctrl+Z. **Row action icons**: each row shows three action icons on hover — edit (pencil, opens task editor), insert below (+ icon, opens an inline input row directly below where you type a task name and press Enter to create — no modal), and delete (trash, opens a confirmation modal; if multiple tasks are selected the trash icon deletes the entire selection). Icons fade in with opacity transition on row hover. **Inline task insert**: the + button and right-click → Insert After both use inline insert — a green-tinted blank row appears below the target task with an auto-focused input. Enter creates the task at the correct sort position, Tab creates and opens another blank row for continuous entry (MS Project style), Escape cancels. The new task inherits the parent of the target row. Insert Before still uses the full task form modal. **MPP-style inline task entry**: 3-6 persistent empty rows appear below existing tasks in the left panel (MS Project style) with continuation row numbers. Click into the Task Name cell and type a name, press Enter to create the task instantly without a modal. The first empty row shows a "Type a task name…" placeholder. When the schedule has no tasks, the empty rows are the primary way to start adding tasks (an Add Task button is also shown). Bars are **solid status colours** (grey not started, green on track, amber late, blue completed, red blocked; the darker part is the work done) and **faint lines separate the columns** of the task list (Dec 2026).
- **Failed saves (Oct 2026)** -- inline edits, bar drags and Calendar moves show at once (the `['tasks', scheduleId]` cache is patched after cancelling any refetch on its way). If the save fails, only the fields that save changed go back to their last saved values — a field a later edit has changed since is left alone — and the tasks are refetched once the last save still on its way has finished. A red message at the bottom (dismiss with ✕; also read out to screen readers) says what was not saved, the server's reason when there is one, and what to do: *Your change to "Build" was not saved: <reason>. The last saved version is shown again — please try again.* The failed change's Undo entry and toast are removed, the cell's green "saved" flash waits for the save and is skipped when it fails, and the over-100% load warning only appears once an assignment has saved. Task create, delete, reorder, bulk update, bulk delete and duplicate failures show the same kind of message (e.g. *The new task "X" was not created … Please try again.*). Task form saves keep the form open with what was typed.
- **Kanban board** -- drag-and-drop cards grouped by status. A dragged card moves to its new column once the status change has saved; a failed change leaves it where it was and shows the failed-save message. **Subtask and dependency badges**: each card shows a count badge for subtasks (child tasks) and dependencies, derived from the loaded task list without additional API calls. **Inline quick-add**: a "+" button at the bottom of each status column reveals an inline text input — type a task name and press Add to create a task directly in that column without opening a modal. **Swimlane mode**: a dropdown in the Kanban header lets you group cards by Assignee or Priority in addition to the default flat status layout. Each swimlane row shows a label column and mini status columns per lane. Swimlane selection persists in localStorage.
- **Task calendar view** (called *Calendar* until 21 Oct 2026, U62; its top line links to the Working calendar, since PMs read "Calendar" as the MS Project project calendar) -- tasks plotted on a calendar grid with three display modes. **Month view** (default): tasks shown as dots and short labels per day cell; supports drag-to-reschedule by dragging a task from one day to another (task duration is preserved — start and end dates shift together). **Week view**: 7-column layout with large day headers and full task lists per day, showing priority, assignee, and date range. **Day view**: single-day detail view with rich task cards showing priority badge, assignee, date range, and progress bar. Toggle between Month / Week / Day using buttons in the calendar header. Navigation arrows and a Today button move through time periods in any mode.
- **Table view** -- sortable (every column except # and WBS; Predecessor and Successor sort since Oct 2026, and the cost and constraint columns — marked sortable but previously unsorted — now sort; blanks last for Predecessor, Successor, Notes, Budget, Actual Cost, Cost Variance and Constraint Date), filterable spreadsheet-style listing with a customizable column picker. Full feature parity with the Gantt chart. Choose from 36 columns in five groups (Standard, Scheduling/CPM, Baseline, Cost, Other); Predecessor, Successor, Resource and Notes are in Standard, and Other holds only WBS (`tableColumns.ts`). **Est Days** and **Work** (Oct 2026, hidden by default) show and edit exactly like the Gantt's Est / Work: `5d` / `40h`, no rounding, a dash when blank; inline number edit through the shared `useInlineCellEdit` (`TABLE_EDIT_RULES`) and paste (`TABLE_KEYBOARD_RULES`) clamp to >= 0 and send `estimatedDays` / `estimatedDurationHours`, as the Gantt does; summary rows follow the shared roll-up rule (`summaryRollup.ts`): Est Days is a roll-up cell in both views since 2026-10-06 (the server sets a summary's `estimated_days` from its dates on every roll-up, so a typed value was overwritten) -- it doesn't open for typing and refuses a paste; Work is not rolled up by the server and stays editable; they sort through `sortValues.ts` with blanks last; the %-from-approved-hours lock is unchanged by a Work edit (it follows the server's `progressFromHours`). **What a saved Work value does** (the update schema didn't list `estimatedDurationHours` until 2026-10-06, so Zod stripped it and a Work edit only looked saved; a guard test now checks every field the grids send — `shared/taskUpdateFields.ts` — is kept by `updateTaskSchema` / the bulk schema): Work does **not** change money — a task's budget prices its bookings (`TaskBudgetService`), not Work; Work **does** weight the summary task's % roll-up when the schedule's `progressMode` is `work` (`recomputeParentRollup`; a Work change now triggers the roll-up); and Schedule Review rule R12 reads it (hours equal to the task's day span look like days). The **# (row number)** column is always visible and shows sequential numbering. The **Predecessor** column displays dependencies in compact MS Project-style row-number format (e.g. "3", "7SS+2d") with colour-coded health badges: green dot (predecessor completed), yellow dot (in progress), red dot (overdue). Predecessors are **inline-editable** — click and type a row number with optional type and lag. Column selections persist per schedule. Scheduling columns automatically trigger CPM computation. Baseline columns show variance data when a baseline comparison is active. **Right-click context menu**: right-click any task row to open a menu with Insert Before, Insert After, Edit Task, Indent, Outdent, and Delete. Insert After uses inline insert (blank row appears below for quick name entry). When multiple tasks are selected, Delete shows the count and removes all selected plus the right-clicked task. **Row action icons**: each row shows three action icons on hover — edit (pencil), insert below (+ icon, inline insert), and delete (trash). **Inline task insert**: the + button and right-click → Insert After both show a green-tinted blank row below the target task. Enter creates, Tab creates + continues, Escape cancels. Same behavior as the Gantt chart. **Tab indent / Shift+Tab outdent**: select a task (or multi-select) and press Tab to indent under the task above, or Shift+Tab to outdent. Works identically to the Gantt chart, including the right-click Indent / Outdent, the Undo message and the "Nothing to outdent" line (one shared `planIndent`). **Delete key**: press Delete to remove the active task or all selected tasks via a confirmation modal. **Undo/Redo**: Ctrl+Z/Ctrl+Y (up to 50 actions per session) for edits, bulk updates, and deletions. Undo/redo buttons in the toolbar with tooltips. **Bulk operations with undo**: multi-select via checkboxes, use the bulk toolbar for status/priority/assignee changes — all tracked in the undo history. A change or delete that worked shows one message at the bottom: the Undo toast, in plain English ("Status changed on N tasks · Undo", "Indented N tasks", "Deleted N tasks"), Gantt too. It stays 10 s (`UNDO_TOAST_MS`), is held while the pointer or focus is on it, and is announced once, politely (audit 2 M5; the separate green "✓ Updated N tasks" message is gone from the Gantt, and the Table shows its own `shared/BulkDoneToast` only when no page handles the bulk change). **Saved Views** let you name and store column+sort configurations; load, update, or delete them from the Views dropdown. **Group-by**: a dropdown in the header lets you group rows by Status, Priority, or Assignee. Each group has a collapsible header row showing the group name and task count. Collapsed groups persist in localStorage. **MPP-style empty rows**: 5-8 persistent empty rows appear at the bottom of the table (MS Project style). Each row shows a continuation row number and an editable Task Name cell — click and start typing, press Enter to create the task. The input clears and new empty rows remain available for the next entry. The first empty row shows a "Type a task name…" placeholder. **Arrow key navigation**: Use Arrow keys to move between cells (focused cell gets a blue ring). Press Enter or F2 to enter edit mode; Escape to clear the focus. First click selects the row; second click on a selected row enters edit mode (matching Gantt behavior). **Cell-level copy/paste**: When a cell is focused, Ctrl+C copies its value to the clipboard and Ctrl+V pastes from the clipboard into the same field type; a green flash confirms. **Copy/Paste rows**: When no cell is focused, Ctrl+C copies the selected/active task(s) and Ctrl+V pastes them as duplicates with a "(copy)" suffix appended to the task name. **Resource column**: The Resource column (inline chip assignment via `ResourceQuickAssign`) is available in the Table View column picker — the same quick-assign functionality previously available only in the Gantt chart. **Column auto-fit**: Double-click any column's resize handle (the right border of a column header) to auto-fit the column width to its content. Width is measured via canvas text measurement and capped at 400px. **Faint lines separate the columns** (Dec 2026).
- **One Duration (Nov 2026)** -- the **Est Days** column (Table and Gantt "Est") was removed wherever it appears in this manual. A task has one length: Duration, the working days between Start and End (project calendar). `ScheduleService.updateTask` keeps the stored `estimated_days` equal to the dates when dates change, and moves the end date when a length is sent alone; headings and milestones are left alone. The task form field is "Duration (working days)". One-time recalculation of older tasks: `node dist/server/scripts/resyncTaskLengths.js [--dry-run]`.

### Schedule Filter Bar & CSV Export

A cross-view **filter bar** appears above all schedule views (Gantt, Kanban, Calendar, Table). It provides:

- **Search** — real-time text search filtering tasks by name (case-insensitive substring match).
- **Filter toggle** — a button with an active filter count badge that reveals dropdown filters for Status, Priority, and Assignee. Dropdowns are populated dynamically from the current task list.
- **Clear all** — resets all active filters in one click.
- **Task count** — displays "X of Y tasks" to show how many tasks match the current filters.
- **CSV Export** — a download button exports the currently filtered task list as a CSV file. The filename includes the schedule name.
- **Excel Export** — an **Excel** button beside CSV (Table toolbar, schedule toolbar and More actions menu, Gantt Export menu) builds an .xlsx workbook with ExcelJS, loaded only when clicked (`utils/exportExcel.ts`, separate lazy chunk). Table: the visible columns and rows (`visibleSorted`, so filters, sorting and collapsed phases carry over; cell values from `table/tableExport.ts`). Gantt and schedule toolbar: the CSV's seven columns. Header on a teal band, frozen, auto-filter; phases bold on a light fill; indent by outline level via cell alignment; real date cells (calendar days built from the YYYY-MM-DD parts, no time zone); numeric duration, percent and money; Status cells in the app's status colours; milestones marked with a diamond; Assigned To by name. Money columns are dropped unless `canSeePayRates`.

All filters apply to whichever view is active — the same `filteredTasks` array is passed to Gantt, Kanban, Calendar, and Table views.

### Schedule Quick Filter Pills & At-Risk Visual Highlighting

A **pill-based quick filter bar** sits above the schedule views with 7 one-click filters, each showing a live badge count:

| Pill | Includes |
|------|----------|
| **All** | Every task (default) |
| **Due This Week** | Tasks with end date within the current calendar week |
| **Due 2 Weeks** | Tasks due within the next 14 days |
| **Late** | Tasks past their end date and not completed |
| **Behind plan** | Tasks where actual progress lags expected progress beyond the configurable threshold (a progress check, not a status; it was called "At Risk" until Oct 2026) |
| **My Tasks** | Tasks assigned to the currently logged-in user |
| **Unassigned** | Tasks with no assignee |

**Risk assessment** — "At Risk" and "Late" status are determined by comparing expected progress (calculated from elapsed time between start and end dates) against the task's actual `progress_percentage`. A task is **at risk** when the gap exceeds the configured At Risk threshold (default 20%) and **critical/late** when it exceeds the Critical threshold (default 50%) or is past its end date.

**Visual highlighting** — Late and critical tasks receive a **red left border** (Table view), **red bar border** (Gantt), or **red card border** (Kanban). At-risk tasks receive an **orange** equivalent highlight. Highlighting applies regardless of which filter pill is active.

**Configurable thresholds** — Click the gear icon next to the pill bar to open the threshold settings popover. Adjust the **Behind plan % gap** (default 20) and **Critical % gap** (default 50). Settings persist to `localStorage`.

**Persistence** — The active filter pill is saved to `localStorage` and reflected in the URL as `?qf=<filter>` (e.g. `?qf=late`), so sharing or refreshing a URL restores the same filter view.

### Bulk Operations

Bulk create, update, and status-change endpoints allow operating on multiple tasks or projects in a single request.

**Group selected tasks** (September 2026). The selection bar (Gantt and Table) has a **Group** box: type a heading name and **Group under heading** puts the selected tasks (two or more, all at the same level) under a new summary task placed where the first one was; dates roll up. Recorded in Schedule History with Undo. Schedule Review's AI phase grouping now also works on partly organised plans (6+ loose top-level tasks), reusing existing phase names.

**Link selected tasks** (September 2026). The schedule's selection bar (Gantt and Table) can add dependencies to many tasks at once: **Link in order** (chain by fixed row number, FS), **All wait on it** (every selected task gets the typed row as predecessor; accepts `3`, `3SS`, `3FS+2d`), and **It waits on all** (the typed row gets every selected task as predecessor). The batch is all-or-nothing: the server checks the whole schedule plus the new links for loops (including loops that only close when two new links combine) and the 20-predecessor cap before writing anything, and names the rows in its message ("These links would create a loop: row 6 → row 9 → row 6. Nothing was linked."). Existing links are kept; duplicates are skipped. One undo removes exactly the links that were added and restores any dates the re-flow moved. **Adding a link re-flows dates** (MS Project behaviour), for the bulk actions and for a single predecessor edit: a newly linked task moves to the first working day after its predecessor, earlier or later (Nov 2026: it used to move later only), with its successors, keeping each task's length and lag. Only the newly linked tasks and their successors may move (an unrelated, pre-existing violation elsewhere is left alone); completed, actual-dated and date-of-their-own tasks stay and are reported; removing a link never moves dates. Uses the same forward pass as Schedule Review's apply-fixes (`planReflow`), which stays push-later only. Undo goes through Schedule History (`POST /api/v1/schedules/:id/changes/:changeId/undo`; the add returns `changeId`). **Every moved date is audited:** one `task.reschedule` entry per task in the audit trail, with before/after start and end dates and a reason (`link_added`, `schedule_review_fix`, or `undo`), attributed to the user (web or MCP). Endpoint: `POST /api/v1/schedules/:id/dependencies/bulk` (project Manager/Owner; the old `…/dependencies/bulk-remove` and `…/tasks/restore-dates` undo routes were removed 2026-10-09). **A task re-dated by hand** (task form, Gantt drag, AI `reschedule_task` / `cascade_reschedule`, meeting actions; 2026-10-09) goes through the same re-flow — `services/followSuccessors.ts` `moveSuccessorsAfter` → `recompute(onlyFrom: [task], keep: [task], reason: 'task_moved')`: the edited task keeps the dates it was given, only what follows it may move, and when anything moved the edited task's old dates plus every pushed task form one Schedule History entry (kind `successors_moved`, Undo restores all). It replaces `ScheduleService.cascadeReschedule`, which set each successor to its predecessor's finish + 1 (pulling tasks earlier, closing deliberate gaps, moving finished tasks, ignoring constraints, no History). The API's `cascadedChanges` keeps its shape. **Date constraints in every re-flow:** "must start/finish on" (MSO/MFO with a date) is pinned like a finished task; "start/finish no later than" (SNLT/FNLT) caps the push (the date wins over the link, as in MS Project; Schedule Review R14 flags hard constraints); "no earlier than" can't be broken by a push-later-only re-flow. **Bulk edit predecessors** (`PUT /bulk/tasks` `dependency`, MCP `bulk-update-tasks`; 2026-10-09): written to `task_dependencies` like a single edit (the task's links replaced by the one given; empty removes them) — before, only the legacy `dependency` column was written, so the link was invisible. The whole batch is checked first for link loops and parent loops (including two edits that close a loop together; 400, nothing saved), linked tasks re-flow (`link_added`), and the History entry's Undo restores the old links and the pushed dates.

**Default schedule columns** (September 2026): Duration, Start, End, Predecessor, Assigned To, Status, in that order, in both views. Schedules a user already customised keep their saved columns until they use **Reset visibility / Reset order** in the Columns menu.

### Search

Full-text search across 9 entity types: projects, tasks, RAID items (risks/issues/actions/decisions), goals, lessons learned, resources, change requests, sprints, and task comments. All queries execute in parallel and return a unified result set; any entity type that fails is silently omitted so a partial outage does not block the entire search.

**Word search (October 2026).** Search matches whole words and word beginnings, using word (FULLTEXT) indexes instead of reading every row (tenant migration T085). Each word typed must appear in the item (in any of its searched fields), as a whole word or the start of one: "sched rev" finds "Schedule review"; "edule" does not. Best matches come first. Punctuation and search operators are ignored (`+ - < > ( ) ~ * " @`). Words the index does not hold — one- or two-letter words and common words such as "the", "for", "with" — are left out of a multi-word search; when nothing else is left (e.g. "QA" alone) the search falls back to the old match-anywhere search. Fields searched: projects, tasks and goals — name and description; RAID items, change requests and lessons — title and description; sprints — name and goal; resources — name, role and email; comments — text.

**Enriched results** include contextual fields beyond just name/description/status:
- **Tasks**: priority, assigned_to, progress_percentage, start_date, end_date
- **RAID items**: severity, record_id, category, type (risk/issue/action/decision/assumption/dependency)
- **Goals**: progress, goal_type, owner_id
- **Resources**: role, skills, is_active
- **Sprints**: goal, start_date, end_date
- **Comments**: text (truncated to 120 chars), task_name

**Optional query parameters:**
- `type` — comma-separated entity types to search (e.g., `?q=budget&type=task,risk`)
- `project` — scope results to a specific project ID (e.g., `?q=deploy&project=abc-123`)
- `status` — filter by status value (e.g., `?q=deploy&status=in_progress`)

**Response shape:** `{ results: [...], total: number, queryMs: number }`

---

## 2. Critical Path and Baselines

### Critical Path Method (CPM)

The `CriticalPathService` performs a full forward and backward pass across the task dependency graph to compute:

- **Early Start (ES)** and **Early Finish (EF)** for every task
- **Late Start (LS)** and **Late Finish (LF)**
- **Float is dated (2026-10-31):** `CriticalPathService` treats a task's own start date (its actual start once started) as a "cannot start earlier" floor in the forward pass, in working days from the plan's origin; links still push it later, hard constraints (MSO, SNLT, FNLT, MFO) still override it. A completed task (status completed or 100%) returns `totalFloat`/`freeFloat` null, `isCompleted: true`, never critical; its actual dates give its duration. Before this a chain dated months later showed a huge false slack. Consumers treat null as "no slack" (dash on screens, skipped in Schedule Review float rules)
- **Total float** and **free float** — shown as the **Total slack** (Table) / **Slack** (Gantt, sortable, 0 d in red) column, on by default since 21 Oct 2026 (U69) together with **Successors** (Dec 2026: the Table's default order now reads Predecessor, Successors, Assigned To, Status, Slack, like the Gantt's Pred, Succ, Slack; saved column orders are untouched, `tableColumns.ts`); `tableColumns.DEFAULTS_ADDED_LATER` switches them on once for schedules whose columns were already saved (`useColumnState`, saved as `addedDefaults`)
- **Critical path identification** -- tasks with zero total float
- **Project duration** -- the minimum schedule span

Results feed into Gantt chart highlighting, Monte Carlo simulation, and resource leveling.

### Task Constraints (CPM)

Tasks support 8 constraint types that influence the CPM forward/backward pass:

| Constraint | Description |
|---|---|
| ASAP | As Soon As Possible (default) |
| ALAP | As Late As Possible — ES shifted to LS after backward pass |
| SNET | Start No Earlier Than — ES = max(ES, constraint date) |
| SNLT | Start No Later Than — ES = min(ES, constraint date) |
| FNET | Finish No Earlier Than — shifts ES forward so EF meets constraint |
| FNLT | Finish No Later Than — shifts ES back so EF doesn't exceed constraint |
| MSO | Must Start On — ES = constraint date |
| MFO | Must Finish On — EF = constraint date, ES = EF - duration |

Constraints are stored as `constraint_type` (VARCHAR 4) and `constraint_date` (DATE) on the tasks table. Set via the Task Form modal or inline in the Table view's Scheduling column group.

### Task-Level Budget

Each task tracks `budget_allocated` (planned budget) and `actual_cost` (spent to date), both DECIMAL(12,2). Since 2026-10-02 (T073) both are worked out by the app, never typed: budget = the task's bookings (hours a week ÷ 5 × the task's working days on the plan's calendar) × each person's standard rate on the booking's start day (`TaskBudgetService`, re-run ~20 s after a plan change and when rates change); actual cost = approved timesheet hours × the rate on the day worked, overtime rate for overtime (`ApprovedTimeService`). `ScheduleService.updateTask` drops a typed `budgetAllocated` / `actualCost` from any caller. The Table view's **Cost** column group shows:

- **Budget** — formatted as currency, **read-only** (calculated)
- **Actual Cost** — formatted as currency, **read-only** (calculated)
- **Cost Variance** — computed (budget - actual), color-coded green/red

**Read-only in the grids (2026-10-07):** the two cells looked editable but a typed value was ignored by the server and a paste was sent as text and refused (400). They now use the shared lock the summary roll-up cells use — `isLockedCell` in `components/schedule/summaryRollup.ts` = the summary roll-up list plus `CALCULATED_CELL_HINTS` (calculated on every task) — so they don't open for typing (click, Enter/F2), are drawn greyed (`cursor-default opacity-70`), refuse a paste (`pasteIntoFocusedCell`) and are skipped by Tab; `useInlineCellEdit.saveEdit` also drops them. Each cell has a tooltip and an `aria-describedby` hint: *Calculated: booked hours × rate* / *Calculated: approved timesheet hours × rate*. They are no longer in `shared/taskUpdateFields.ts` (the fields the grids send), with a guard test; the bulk bars never sent them. The Gantt grid has no cost columns. The Task Form modal shows both read-only. For summary tasks, budget and actual cost roll up from children.

### What "overdue" means (dashboard tile, drill-in, briefing)

One definition everywhere (Sep 2026): a **leaf** task (not a phase summary) that is not completed, done or cancelled, whose end date is **before today** (calendar day, `CURDATE()`), in a project that is **not archived**. The Overdue Tasks tile (`AnalyticsSummaryRepository.getOverdueCount`, and its week-ago trend), the tile's drill-in list (`GET /dashboard/overdue-tasks`) and the Morning Briefing all use it. Previously the tile always showed 0 — the client read `.tasks` off the `{ summary }` wrapper (now unwrapped once in `apiService.getAnalyticsSummary`) — and the server counted summaries and archived projects (8 vs the briefing's 6). The analytics portfolio now also leaves archived projects out.

### Type scale and text contrast (Sep 2026)

Readable text is never below **12px** (`text-xs`); body 14px. Only fixed-size spots — initials in small avatars, count badges in 16–20px circles, dense heatmap cells — use 10–11px, and nothing is below 10px. Secondary text is `gray-500`, now `#66605b` (5.9:1 on the page background; was 4.6:1), and dark mode uses `gray-400` (6.0:1; `dark:text-gray-500` was 3.2:1, below WCAG AA). Enforced by `src/client/src/__tests__/utils/typeScaleGuard.test.ts`, which fails the build on text under 10px, 10–11px outside the listed fixed-size files, or `dark:text-gray-500`.

### Morning Briefing by project

**Team vs Yours (Sep 2026).** The briefing also returns `projects[].canManage` (admin/PMO, the creator, or an owner/manager membership), `mine` (your open leaf tasks via `resources.user_id`, any date, and your open RAID items via `owner_id`; non-archived, non-demo), `stalledTasks` (in progress, 0% progress, started over 7 days ago; leaf; with owner and row) and `pendingProposals` (agent proposals by project). `briefingByProject.ts` removes anything of yours from the team lists (and from the server counts), builds "Yours to do" (late / blocked / due within `YOURS_WINDOW_DAYS` = 14, else `nextUp`; RAID items with their need) and colours a project you can't manage by your own work only. The **My Assignments** and **AI Suggestions** widgets were removed (`GET /dashboard/my-assignments` too). The schedule's "My tasks" quick filter now also matches tasks assigned to your linked resource (it compared the login id only, so it was usually empty).

**Notifications are events only (Sep 2026).** The bell and Notifications page no longer mix in live `/alerts` (Overdue/Stalled were recomputed each visit from every project — including the sample and archived ones — couldn't be cleared, and repeated the briefing); `/alerts` itself is now limited to the caller's projects. The client store keeps the **server's id** and read state (it invented ids, so "mark read" never reached the server and everything came back unread) and the badge uses `/notifications/unread-count`. `NotificationService.create` skips sample/archived projects and a second unread copy of the same `type + linkId`; RAID "new item" messages name the project and item and skip the person who logged it; workflow notifications name the task and project and link to it; tenant migration T058 removes the notify step from the built-in "On task overdue" workflow (it sent "Agent detected overdue task…" with no task, even when no proposal was made); control-plane migration 121 marks the old unread backlog read (nothing deleted). The page groups 3+ of the same kind, project and day into one expandable line, and the list carries `projectName`.

`GET /api/v1/briefing/daily` (DailyBriefingService) returns, besides the flat item lists, `projects[]`: every non-archived, non-demo project the user can see (member projects, or all for admin/pmo/executive and `scope=portfolio`), with **true counts** (`overdue`, `dueSoon` = today + 7 days, `blocked` = distinct tasks with a late unfinished FS predecessor, `openIssues`, `overdueActions`) computed by grouped COUNT queries with the same role filters as the lists, plus `nextMilestone` (first open milestone on or after today). Item lists are capped at 50 each (they were 10–20); blocked RAID items now carry `scheduleId`.

The client (`utils/briefingByProject.ts`, pure and unit-tested) groups items into one block per project, sets a level (red: anything blocked, a critical risk, or a task ≥ 7 days late; amber: anything late, a risk/issue/action or an approval; green: otherwise) and sorts by an urgency score. `MorningBriefingWidget` shows **All projects** (default, persisted in `localStorage` `briefing-view`) or **One project at a time** (ARIA tablist, arrow keys; opens on the most urgent project, deliberately not remembered).

**Task deep link:** `/project/:id?tab=schedule&schedule=<scheduleId>&task=<taskId>`. `ScheduleTab` selects that schedule and, if the saved view has no rows, shows the Gantt (not persisted). `ScheduleGantt` waits for tasks, clears page filters/search/review-row filter if they hide the task (with a note), passes `focusTaskId` to the Gantt/Table, removes the params, and clears the highlight after 8 s. `GanttChart` expands collapsed ancestors, drops its own search/filters, and scrolls **by row index** (`rowTop(idx)`) — rows above 100 are virtualised, so an off-screen row is not in the DOM; `TableView` expands ancestors/groups and scrolls the rendered row. The highlight is a React-rendered class (amber ring), so re-renders do not erase it — the older Mjuzi "flash" edited the DOM directly after a fixed 300 ms.

### Summary Task Auto-Rollup

When a task has children (via `parent_task_id`), it becomes a **summary task** (`is_summary = 1`). Summary task fields are automatically recomputed from children on every create/update/delete:

- **Start Date** = earliest child start
- **End Date** = latest child end
- **Progress** = weighted average by estimatedDays
- **Status** = all completed → completed, any in-progress → in_progress, else pending
- **Budget/Cost** = sum of children
- **Estimated Days** = the summary's span, earliest child start to latest child end, in calendar days counting both ends (Sep 2026 — it used to be the sum of children, which double-counted parallel work: a 3½-month phase showed 263 days)

Summary fields are **read-only** in the UI — greyed out in inline editing and disabled in the Task Form modal. The Gantt chart renders summary tasks with diamond endpoint markers.

### Custom Calendars (Working Days)

Each project can have one or more calendars (`project_calendars` table) defining:

- **Working days** — array of weekday numbers (0=Sun through 6=Sat), default Mon-Fri
- **Hours per day** — default 8.0
- **Holiday exceptions** — specific dates marked as non-working (`calendar_exceptions` table)
- **Working exceptions** — specific non-working days overridden as working

API endpoints under `/api/projects/:projectId/calendars` provide CRUD for calendars and exceptions. The `/api/v1/projects/:projectId/non-working-dates` endpoint returns non-working dates for a date range (Gantt shading and the Duration column).

**Working calendar screen and company holidays (Sep 2026).** Every date calculation counts **working days** from the project calendar, with the start day included (1 day = same day): the Duration column (Gantt + Table, display, sort, typing), a new task's finish, the re-flow after linking or applying review fixes, and the push-along when a finish date changes. Lag is in working days.
- **Working calendar** button (schedule toolbar) → panel: working weekdays, company holidays, the project's own days off / extra working days. Every change is previewed (`POST /api/v1/projects/:id/working-calendar/preview` → tasks that move, latest finish before/after) and saved with `/apply`. Manager/Owner edit; others read-only.
- **Support view (Sep 2026).** The platform admin troubleshoots a customer through a read-only, recorded 30-minute visit into one company: Admin → Tenants → **View as support** (reason + password). Server-enforced read-only (`tenantResolver` refuses non-GET → `support_read_only`; `authMiddleware` makes the admin an `executive` inside the company), recorded in `support_sessions` (migration 126) and the company's audit ledger; the company owner/PMO sees visits in Settings → Support visits (`GET /api/v1/org/support-visits`). API: `POST/GET/DELETE /api/v1/admin/support-sessions[/current]`. Accounts with no company get `no_company` on company routes.
- **Plan feature settings complete (Sep 2026).** Migrations 122–123 give every plan (Trial, Consultant Basic/Pro, SME, Enterprise) its price row and a setting for every plan-gated feature; before, production's SME/Enterprise/Trial had none (a missing setting = off), and "Import from a document (AI)" was in no plan. Guards: `requireFeature()` only accepts keys from `constants/planFeatures.ts`, a test checks the migrations, and an alert emails support on any gap.
- **Rate card (Sep 2026).** Settings → Rate card: hourly (and optional overtime) cost rates by role, each from a date (`rate_card`, tenant migration T063; `GET/POST /api/v1/rate-card`, `PUT/DELETE /api/v1/rate-card/:id`, admin/PMO/PM/company owner only; finance officers may read it, Oct 2026). A resource's form chooses **Use rate card** or **Own rate** (`use_rate_card`, default own). Workload cost is computed per week at that week's rate (`RateCardService.ratesOn`); reports and portfolio show today's rate. Also fixed: a resource's overtime rate was never saved on create or edit.
- **Settings → Company holidays** (`company_holidays`, tenant migration T060): `GET/POST /api/v1/company-holidays[/preview|/apply]`; the company owner, admin or PMO edits. Precedence: project day off > project working day > company holiday > weekday.
- Applying re-fits every plan (`ScheduleRecomputeService` re-span mode): tasks keep their working-day length, a task on a day off moves to the next working day, successors follow, finished tasks and tasks with actuals are pinned, and links that already overlapped are left alone. One Schedule History line per plan (kind `calendar`); Undo restores dates.
- The task form warns (amber) when a start or finish is on a day off; saving is still allowed.
- One-time clean-up when this shipped: `node dist/server/scripts/moveTasksOffDaysOff.js [--dry-run]` moved tasks already on weekends/holidays onto working days (idempotent; one History line per plan).
- Guard test `workingDaysGuard.test.ts`: no server file may add calendar-day date arithmetic (ratchet).

### Multi-Resource Assignment

Tasks can have multiple resource assignments (`task_assignments` table):

- **Resource ID** — person or team assigned
- **Allocation %** — 1-100, how much of the resource's time is dedicated
- **Role on task** — optional role label
- **Hours** — worked out, not typed: the task's Duration × the person's % × the project's hours a day (see *Work (hours) follows Duration and the people*)

The primary assignee is denormalized to `tasks.assigned_to` for backward compatibility. Assignments are bulk-loaded alongside dependencies for efficient queries. The Task Form modal provides a multi-resource editor with add/remove rows, allocation percentage, and role fields.

### Actual Dates

Each task records when work actually started and finished:

- `actual_start_date` — automatically set to today when a task's status transitions to `in_progress`. Can also be edited inline in the Gantt table or Table view.
- `actual_end_date` — automatically set to today when a task's status transitions to `completed`. Can also be edited inline.

Both fields are importable via Excel/CSV. The column mapper recognizes header aliases "Actual Start" and "Actual Finish" (and common variants). In the Gantt table column picker, Actual Start and Actual Finish appear in the **Standard** column group and are toggleable.

### Baseline Fields (Task-Level)

When a baseline snapshot is created, the following fields are stamped on each task row:

- `baseline_start_date` — the task's planned start at time of baseline
- `baseline_finish_date` — the task's planned finish at time of baseline
- `baseline_duration_days` — the task's planned duration (days) at time of baseline
- `baseline_cost` — the task's planned cost at time of baseline

These fields persist on the task record itself, so baseline start/finish data survives even if the baseline snapshot is later deleted. The Gantt table and Table view expose Baseline Start and Baseline Finish as toggleable columns in the **Baseline** column group; when task-level baseline fields are populated they take precedence over the baseline snapshot map. Baseline Duration and Baseline Cost are toggleable columns in the **Baseline/Cost** groups.

All four baseline fields are importable via Excel/CSV — the column mapper recognizes "Baseline Start", "Baseline Finish", "Baseline Duration", and "Baseline Cost".

### Baselines

The `BaselineService` captures point-in-time snapshots of a schedule. Each baseline records every task's start date, end date, estimated days, progress, and status. Baselines are immutable once created and are persisted to the database (`schedule_baselines` and `baseline_tasks` tables), so they survive server restarts. The `BaselineRepository` handles all CRUD operations.

### Variance Tracking

Comparing a baseline against current schedule state produces per-task variance metrics:

- Start variance (days slipped)
- End variance (days slipped)
- Duration variance (longer or shorter than planned)
- Progress variance (percentage points ahead or behind)
- Status change detection

---

## 3. Earned Value Management (EVM)

### S-Curve Data

The `SCurveService` computes cumulative Planned Value (PV), Earned Value (EV), and Actual Cost (AC) data points over time. For **Waterfall/Hybrid** projects, values are derived from task durations, progress percentages, and project budgets. For **Agile** projects, the service uses sprint story points instead — PV is based on cumulative committed points per sprint, and EV on cumulative completed points, both converted to dollars via `budgetPerPoint = BAC / totalBacklogPoints`. If an Agile project has no sprint data, it falls back to the duration-based calculation. These data points render as the classic S-curve chart regardless of methodology.

**Per-task Actual Cost (AC):** When tasks have `actualCost` values recorded, the S-curve AC series is computed by summing each task's actual cost and distributing it proportionally to the task's elapsed time within each period. This makes the AC curve (and therefore CPI and all cost-derived metrics) reflect real per-task spend data. If no per-task costs exist, the service falls back to the previous method: distributing the project-level `budgetSpent` linearly over the project timeline.

### EVM Metrics

Standard earned value indicators computed from S-curve data:

| Metric | Formula | Meaning |
|--------|---------|---------|
| CPI | EV / AC | Cost Performance Index |
| SPI | EV / PV | Schedule Performance Index |
| CV | EV - AC | Cost Variance |
| SV | EV - PV | Schedule Variance |
| EAC | BAC / CPI | Estimate at Completion |
| ETC | EAC - AC | Estimate to Complete |
| VAC | BAC - EAC | Variance at Completion |

### EVM Forecasting

The `EVMForecastService` extends basic EVM with AI-powered forecasting:

- Predicted CPI and SPI for the next 4 weeks based on trend momentum
- AI-adjusted EAC with confidence range (low/high)
- Trend direction assessment: improving, stable, or deteriorating
- Cost overrun probability (0-100%)
- Corrective action recommendations with effort, priority, and estimated impact
- Narrative summary in plain language

### Early Warnings

Proactive alerts fire when CPI or SPI drop below configurable thresholds, enabling intervention before projects go off-track.

### Budget Tab (Project Detail)

The Budget tab within a project provides expense tracking and budget overview:

- **Overview sub-tab**:
  - **Four summary cards**: Budget Allocated, Total Spent, Remaining (green/red), Budget Health Gauge (semi-circle SVG with color zones: green < 80%, amber 80-100%, red > 100%).
  - **Category donut chart**: SVG donut showing cost breakdown by category (10 categories: labor, materials, software, hardware, travel, contractors, training, consulting, licenses, other) with color legend.
  - **Monthly spend trend**: Bar chart with cumulative spend line overlay (amber). Legend shows monthly bars vs cumulative line.
- **Expenses sub-tab**:
  - **Search bar** to filter by vendor, description, or category name.
  - **Category dropdown filter** to show only a specific expense category.
  - **Sortable columns**: Click Date, Category, Amount, or Vendor headers to sort ascending/descending.
  - **CSV export**: Download filtered expenses as CSV file.
  - **Add Expense form**: Inline form with date, amount, category, vendor, description fields.
  - **Mobile card layout**: Responsive cards on small screens instead of the table.

### EVM Dashboard Page (`/evm`)

A dedicated analytics page for earned value management, accessible from the sidebar under the **Analyze** section. Full dark mode support. Features:

- **Project selector** dropdown to choose which project to analyze.
- **Eight KPI cards** (top row, 8-card grid): CPI, SPI, CV, SV, EV, PV, AC, BAC with color-coded values (green when healthy, red when critical).
  - **CV (Cost Variance)** card: EV − AC, colored green when positive (under budget) and red when negative (over budget). Hover tooltip includes plain-English definition, formula with live values, health bands, and guidance.
  - **SV (Schedule Variance)** card: EV − PV, colored green when positive (ahead of schedule) and red when negative (behind schedule). Same four-section tooltip format.
  - **CPI and SPI cards** also display a **period-over-period delta** — the change from the previous week's value shown inline next to the main figure (e.g., "+0.03" in green or "−0.05" in red), so teams can immediately see whether performance is improving or declining week over week.
- **Narrative summary panel**: a plain-English paragraph at the top of the dashboard covering both cost and schedule performance — "The project is X% complete with Y% of budget spent. It is [schedule status] and [cost status]. [Forecast sentence including predicted outcome]." The narrative explicitly addresses % complete vs planned progress, budget performance (CPI), and the projected project outcome. Accompanied by an **On Track / Needs Attention / At Risk** status badge and a **% Complete vs % Spent comparison bar** (blue bar for % complete; green or red bar for % spent, turning red when spend exceeds completion). Prompt version 1.3.0. **Verified facts:** the server pre-computes key figures (percentComplete = EV/BAC, percentPlanned = PV/BAC, scheduleStatus, budgetStatus, percentBudgetSpent = AC/BAC, schedule outlook, forecast outcome) and injects them into the AI prompt as "VERIFIED FACTS — use these exact numbers." The AI writes prose around these pre-computed values rather than deriving them independently, guaranteeing that every percentage and status label in the narrative matches the actual EVM metrics on the dashboard.
- **Four forecast cards**: EAC, ETC, VAC, TCPI with red warning borders when thresholds are exceeded.
- **Metric hover tooltips**: hovering any KPI or forecast card opens a rich tooltip with four sections — what the metric measures (plain English), the formula with calculated values from live project data, color-coded health bands (green/amber/red thresholds), and dynamic guidance that adapts based on whether the metric is healthy, warning, or critical. Implemented in `EVMMetricTooltip.tsx`; also applied to the CPI, SPI, and TCPI cards on the Project Detail EVM panel.
- **CPI/SPI Trend chart**: SVG line chart with blue CPI line, green SPI line, 1.0 baseline reference, and labeled axes. Dark mode uses class-based SVG fills for proper contrast. Enhancements:
  - **Trend Annotations**: crossover markers (small triangles) appear at points where CPI or SPI crosses the 1.0 baseline. Green triangle = crossed above 1.0 (improving); red triangle = crossed below 1.0 (deteriorating). Native browser tooltips on hover show the metric name and date.
  - **Period | Cumulative toggle**: a toggle button in the trend chart header switches between "Period" (existing weekly CPI/SPI values) and "Cumulative" (running CPI = EV/AC and SPI = EV/PV computed from S-curve data, showing the project-to-date efficiency trajectory). Useful for distinguishing weekly volatility from overall trend.
  - **Configurable threshold lines**: a gear icon (⚙) in the trend chart header opens an inline config panel with four editable threshold values — CPI Amber (default 0.95), CPI Red (default 0.85), SPI Amber (default 0.95), SPI Red (default 0.85). These render as dashed horizontal reference lines on the chart. Values persist in localStorage across sessions.
- **Early Warnings panel**: color-coded alert cards (critical = red, warning = amber, info = blue) with dark mode variants.
- **Forecast Comparison table**: multiple forecasting methods with EAC values and BAC variance. Enhancement:
  - **Management Reserve (MR) tracking**: an MR input field in the Forecast Comparison section header. When a value is entered, a purple "BAC+MR" dashed reference line appears on the forecast bar chart alongside the existing BAC line. The forecast table gains a Management Reserve summary row showing the MR amount and whether the worst-case forecast stays within the reserve. The MR value is stored in localStorage per project.
- **AI Predictions section** (when `AI_ENABLED=true`): opening the Performance sub-tab no longer asks the AI — an **Ask AI** box sits where the section goes, and the AI is asked only when it is pressed (a forecast already worked out comes with the metrics and shows straight away). AI-adjusted EAC with confidence range, overrun probability, trend direction, narrative summary, and corrective actions with priority badges. Corrective actions are schedule-aware — the AI receives task-level cost variances, behind-schedule tasks, high burn-rate tasks, blocked tasks (resolved to task names), and overdue tasks, then produces specific actions that reference actual task names and budget figures rather than generic advice.
- **CPI/SPI Gauge Visualization**: semicircular gauge dials on the CPI and SPI cards with a needle indicator and colored bands — red (0–0.9), amber (0.9–1.0), green (1.0+). Scale runs from 0 to 2.0. Provides an instant visual read on cost and schedule health.
- **Forecast Comparison Bar Chart**: horizontal bar chart displayed above the existing Forecast Comparison table. Each EAC forecasting method renders as a bar, with a dashed vertical line marking the BAC reference. Bars that exceed BAC are red; bars under BAC are green.
- **S-Curve Chart**: the cumulative PV/EV/AC S-Curve chart (previously only on the Project Detail page) is now also shown on the EVM Dashboard. Uses the existing `SCurveChart` component. The server API includes `sCurveData` in the EVM forecast response.
- **EVM PDF Export**: "Export PDF" button in the dashboard header. Captures the entire EVM dashboard (narrative, KPIs with gauges, S-curve, trend chart, warnings, forecast comparison, and AI predictions) as an A3 landscape PDF via `html2pdf.js`.
- **What-If Scenario Simulator**: collapsible section with two interactive sliders — Target CPI (0.5–1.5) and Budget Adjustment (±30–50% of BAC). Recalculates EAC, ETC, VAC, and TCPI in real-time, showing current vs simulated values with color-coded deltas. "Reset to actuals" button restores original values. Purely exploratory — no data is saved.
- **Variance Breakdown (Pareto)**: new `GET /evm-forecast/:projectId/task-variances` endpoint returns per-task CV (EV−AC) and SV (EV−PV). Dashboard shows a horizontal bar chart of the top 10 tasks by absolute cost variance (green = under budget, red = over budget, centered on zero). Below the chart, a compact table lists task name, budget, actual, CV, SV, and progress %. Uses task-level `budgetAllocated` and `actualCost` fields.
- **Earned Schedule (ES) Metrics**: computed client-side from S-curve data. Displays four values — ES (earned schedule in weeks), AT (actual time elapsed), SV(t) = ES − AT (schedule variance in time), SPI(t) = ES / AT (schedule performance index in time). Includes plain-English interpretation. Unlike SV($) which converges to zero near project end, SV(t) remains meaningful throughout.
- **TCPI Dual Target Analysis**: side-by-side comparison of TCPI targeting BAC (original budget) vs TCPI targeting EAC (current forecast). Color-coded: green (<1.05), amber (1.05–1.2), red (>1.2). When BAC-based TCPI is unrealistic but EAC-based is achievable, an amber callout suggests rebaselining.
- **Agile EVM Section**: displayed only for projects with `methodology = 'agile'`. Shows sprint-based EVM context including:
  - **Sprint context stats**: average velocity (pts/sprint), total backlog points, completed points with percentage, and sprint count.
  - **Velocity Trend chart**: reuses existing `VelocityChart` component showing completed story points per sprint with average velocity reference line.
  - **Sprint Burndown chart**: reuses existing `SprintBurndownChart` component for the active sprint (shows "No active sprint" message when none is in progress).
  - All EVM metrics (CPI, SPI, EAC, etc.) still work identically — the Agile branch only changes how PV/EV are computed (from story points instead of task duration). The AI prompt includes methodology context and sprint velocity data for Agile-specific corrective actions.

**Trial user behavior (October 2026):** The free trial has every Consultant Pro feature, so trial users get the real EVM dashboard and AI Predictions (`/:projectId/ai`, using the trial's AI tokens) for their own projects. Only when the selected project has no tasks yet does the forecast endpoint return example figures with `sample: true`; the page then shows an amber "Example — not your project's data" note and does not ask for AI predictions. Paid users with no tasks get the normal empty result. See `src/server/utils/trialSample.ts`.

Uses the existing `getEVMForecast()` API.

---

## 4. Resource Management

#### Client resource pools (Oct 2026, U8 — consultant plans and the trial)
Each client (project group) has its own people (`resources.client_id`), rate card (`rate_card.pool_id`) and holiday calendar (`holiday_calendars`, `project_groups.holiday_calendar_id`); "My resources" (client_id NULL) are usable on every client's projects. Resources has a pool switcher with People / Rates / Holidays tabs; a project's team (`project_team`) is picked from its client's pool + My resources only, and a team member who can sign in becomes a viewer member (sees only team projects; may update their own RAID items' status/notes/comments). Costs use the person's pool card; project dates use the client's calendar (switching a client's calendar or moving a project between clients re-fits dates with preview/undo). Settings hides Company holidays and Rate card on these plans (they live per client in Resources); Settings → Team stays, since that is where logins and guests are removed. Viewers and guests see only the people on projects they can read. Known limit: moving to a Team plan leaves people in their client pools. Routes: `/resources?pool=`, `/rate-card?poolId=`, `/holiday-calendars`, `/project-groups/:id/holiday-calendar/preview|apply`, `/projects/:id/team-pool|team`.

### Resource Pool

**Line manager (Oct 2026, T070).** `resources.line_manager_user_id` (+ `line_manager_default`): every person has one — an active user of the same company, anyone including a PM; not themselves unless they're the company owner; never a generic role. `ResourceService` defaults to the company owner (`organizations.owner_user_id`) with `line_manager_default = 1` when none is given (plan import, invites, signup); saving one confirms it; it can't be removed. Existing people are backfilled after each boot's company migrations (`backfillLineManagers` in `tenantMigrationRunner.ts`). It routes weekly timesheets for approval (see Timesheet Approval Workflow). Only the company owner (who works as PMO) or a PMO may choose or change it (`services/peopleRights.ts`).

**People and generic roles (Oct 2026, tenant migration T069).** A resource is a person (`is_generic = 0`) or a generic role (`is_generic = 1`, e.g. "Generic Developer"). `ResourceService.createResource/updateResource` enforce the rule for every caller (REST, CSV import, plan import, MCP): a person must have an email (`400` with "Add an email. If this is a stand-in…, use a generic role instead."); a generic role never has an email or a linked login, and a resource can't change between the two after it's created. A guard test (`placeholderEmail.test.ts`) keeps resources being written anywhere else. T069 seeds six default generic roles per company and gives people with a blank email a placeholder `firstname.lastname@example.com` (duplicates get part of the id). `example.com` is reserved; `EmailService` drops any `@example.com` recipient, whichever feature sends (`utils/placeholderEmail.ts`, mirrored on the client). Plan imports create unknown names with a placeholder email.

- **Invite is separate from saving.** `POST /api/v1/resources` no longer emails anyone. `POST /api/v1/resources/:id/invite` sends the invite (refused, with the reason, for a generic role, a placeholder email, your own email, a duplicate email, someone at another company, or the hourly limit). The email names the resource, the inviter and the company (U40, Oct 2026), and `GET /api/v1/invites/:token/validate` also returns `resourceName` (only for a valid token: that email's own non-generic resource in the inviting company, `ResourceService.personByEmail`) so the invite page says who the invitation is for and prefills the name.
- **Generic roles are unfilled demand, not people.** They are left out of people's workload (`computeWorkload`, `computeGlobalWorkload`), over-allocation checks (`checkLoad`, assignment warnings), levelling and reassignment suggestions, skill matching and capacity-by-role. `GET /resources/workload/:projectId` returns `demand`: per generic role, per week, `hours` and `people` (full-time people needed, `ceil(hours ÷ capacity)`).
- **Toggle buttons (Oct 2026).** Buttons that switch something on and off use the shared `components/ui/ToggleButton.tsx`: solid teal with a tick when on, outline when off, `aria-pressed` set. `ui/toggleButtonGuard.test.ts` fails when a file adds `aria-pressed` or `role="switch"` without using it (tab-like groups and sliding switches are on an allow-list with reasons; it only catches buttons that already carry those attributes).
- **Team tab.** `GET /resources/on-project/:projectId` lists people (not generic roles) with work on the project and their task count, so the Team tab can show those without a login.
- **Cover and Owner (Oct 2026).** The Team tab's **Cover while the PM is away** card starts temporary cover (any company member, up to 90 days; started by the Owner, the company owner or the Owner's line manager; edits that one project only; ends by itself) and hands the project to a new Owner (**New Owner, then Make Owner**). A project has one Owner. The project page shows who is covering. Rules and routes: SECURITY_GUIDE.md ("One Owner per project", "Temporary cover").
- **Bookings follow their task (Oct 2026).** `database/bookingDates.ts`: every write of a task's planned dates is wrapped — `taskDatesOf(run, ids)` before, `moveBookingsWithTasks(run, before)` after, on the same connection — in `TaskRepository.updateDates` (re-flow, restore/undo, review fixes, cascade), `ScheduleService.updateTask`, `promoteScenario`, bulk update and History's bulk-update undo. `followTask`: a booking covering the whole task covers the new span; a partial one keeps its working-day offset from the task start and its working-day length on the project calendar (`calendarService.workingDayChecker`, handed to the database layer at startup by `domainListeners` → `setProjectCalendarProvider`, read only when a partial booking moves; Mon–Fri if unreadable or not wired), sliding back inside a shortened task and cut only when the task is shorter than it (audit 2026-10-09 M1 — it shifted by calendar days, landed on weekends and grew to the whole task). Each move is remembered on the request (`RequestContext.bookingMoves`); `ChangeHistoryService.record` keeps the moves of the change's tasks in the undo payload (`bookingMoves`) and Undo writes them back exactly for bookings nobody changed since. The Team Planner preview uses the same calendar. Guard: `bookingDates.test.ts` fails if a server file writes `start_date` on tasks without it. The Team Planner no longer shifts bookings itself (old `planner_move` undo entries still restore theirs).
- **Numbers, dates, roll-ups and Undo — audit 2 (2026-10-09).** EVM: `SCurveService` and `EVMForecastService.getTaskVariances` use leaf tasks only (`utils/leafTasks.ts`: not `is_summary`, not anyone's parent); the S-curve weights each task by its own budget (a task without one at the plan's average budget per working day; no task budgets → working-day duration as before), scaled to the project budget; variance PV is read at the status date. `ApprovedTimeService`: project labour = all approved entries of the project by `time_entries.project_id` (costTimeline the same), so a deleted task's approved hours stay in AC and `budget_spent`; a cost-only approval keeps `tasks.updated_at`, and the summaries above roll up quietly (`quiet: true`) unless a task under them got a new %/status. Roll-up (`recomputeParentRollup`): cancelled children are left out of % and "all done" (all cancelled → cancelled); `estimated_days` = working days of the span on the project calendar (calendar passed up the recursion). `ResourceAvailabilityService.getEffectiveCapacityBatch` counts only the person's working days (template or Mon–Fri) of time off / reduced hours. `AutoRescheduleService.acceptProposal`: refuses (`StaleProposalError` → 409) when a task or the plan is gone, before any write; a part-way stop records History for what was saved and says so ("Some changes were saved and can be undone in History…"). Toolbar Undo of a predecessor edit / bulk link goes through History (`changeId` in the responses of `PUT …/tasks/:taskId` and `POST …/dependencies/bulk`; `successors_moved` undo puts `links` back); `POST …/tasks/restore-dates` and `POST …/dependencies/bulk-remove` were removed. Scenarios: `cloneSchedule` copies summary flag, labour/other cost, actual dates, baseline fields, bookings and people on tasks; `promoteScenario(scenarioId, baseScheduleId)` refuses a scenario of another plan, is one transaction, keeps %-from-hours, skips summaries and rolls them up, and the route records one `bulk_update` History entry. Bulk create/delete roll summaries up one after another, after the re-flow and before History. Roll-ups take the plan's calendar from the caller (`opts.isWorking`; `rollUpSummaries(ids, scheduleId)`) — read once per plan, not per summary. Every direct write of `task_dependencies` (History's link restore, bulk predecessor / link type, `addDependency`) also sets the first-link copy on the task (`database/dependencyMirror.ts` `syncDependencyMirror`; NULL/0 when no link is left). Baseline stamps keep `updated_at`. Recurring instances roll up their summary and post `planChanged` (also when removed). Prioritisation counts distinct downstream tasks (`downstreamTaskCounts`, bit sets; `findAllDownstream` uses UNION). `TaskBudgetService` skips a booking with no working day and prices at its first working day.
- **Agents slimmed (Oct 2026).** Nightly scan = delays (`detectDelays`, working days, no AI proposal), budget (`generateMetricsOnly`, no AI), Monte Carlo (working-day lateness); alerts carry `linkId` so an unread one isn't repeated. Twelve agents, `ReasoningEngine`, `agents/reasoning/*`, `memoryContext`, `projectAgentRunners`, `portfolioAgentRunners` removed; migration 128 / T077 drop their `agents` rows. See docs/AI_DESIGN_FEATURES.md.
- **Agent/workflow scoping (Oct 2026).** Workflows match only their own project's events (`dagWorkflow/index.ts appliesTo`; task events look up the task's project), and step actions take the workflow's project as scope (`engine.executeAction(..., scope)`). Autonomy (Tier 3) is per project, by that project's PM; company-wide settings ignored; the Autonomy tab is read-only. Slack proposal buttons replaced by a link. Agent handlers receive `{ projectId }` (`AgentRegistryService`); rag-context-v1 limits meeting notes to it. See SECURITY_GUIDE §14a.
- **Team Planner (Oct 2026).** `GET /resources/planner?from=&weeks=` (`TeamPlannerService.board`): every active person in the company (those booked on the projects the viewer manages — owner/manager; admin/PMO all — first) plus generic roles with work there, and every booking they have in those weeks on any live project (`findEffectiveAssignments`), one block per person and task, weekly load via `hoursInWeek`, capacity via `getEffectiveCapacityBatch`; other projects' blocks are not editable and carry no task/project name unless `readableProjectIds` includes them; plus open, dated, unstaffed leaf tasks on the viewer's plans. `POST /resources/planner/check` previews a drop `{taskId, fromResourceId|null, toResourceId|null, weeks}` — reassignment and/or a shift of N weeks (start + 7N days onto a working day, same working-day length; `ScheduleRecomputeService.recompute` with the new `moves` option, dry run, so successors follow and a task never starts before its predecessors allow); returns before/after weekly hours of everyone affected, over-capacity weeks (warning only), linked tasks moved, project finish shift in working days, planned cost at the new rate, and whether the old person logged time. `POST /resources/planner/move` applies it: `ResourceReplaceService.swap` (or `.assign` for an unstaffed task), the re-flow, and hours bookings of moved tasks shifted by the same days; one Schedule History change of kind `planner_move` (undo restores bookings, dates and person); review + budget re-run queued. Refused: finished tasks, headings, milestones, undated tasks, a started task's dates, generic or inactive targets, a person already on the task, a stale board. Both POSTs need Project Manager/Owner of the task's project (`plannerTaskPM`). UI: `components/resources/TeamPlanner.tsx` (native drag and drop; Enter on a block opens `PlannerMoveDialog`), layout helpers `utils/plannerLayout.ts`.
- **Replace.** `GET /resources/:id/tasks?scheduleId=` lists a resource's tasks in a plan; `POST /resources/replace/check` returns the weeks the new person would be over 100% (the tasks' hours scaled to their week, overlaps counted together); `POST /resources/replace` moves the task people (+%), "Assigned to" and hours bookings on the chosen tasks in one transaction (`ResourceReplaceService`). Recorded in Schedule History as kind `reassign`; Undo puts everything back. Project Manager/Owner only.

The `ResourceService` maintains a central resource registry. Each resource has:

- Name, email, role
- Capacity (hours per week, default 40)
- Skill tags
- Active/inactive status
- Cost rate ($/hour, optional) — used in workload cost rollup and portfolio cost projections

The `GET /api/v1/resources` endpoint supports pagination via `?limit=` and `?offset=` query parameters (default limit 50, max 200). The response includes a `total` count for client-side pagination controls.

All major list endpoints use a shared pagination schema (`paginationSchema.ts`) with consistent defaults (limit 1–200, default 50; offset ≥ 0). Paginated endpoints return a `PaginatedResponse<T>` containing `data`, `total`, `page`, `pageSize`, and `totalPages`. The following endpoints support pagination:

- `GET /api/v1/projects` — user's projects
- `GET /api/v1/resources` — resource pool
- `GET /api/v1/schedules/:id/tasks` — tasks within a schedule
- `GET /api/v1/sprints/project/:projectId` — sprints for a project
- `GET /api/v1/templates` — project templates

### Workload Heatmap & Cost Rollup

The resource workload endpoint aggregates task assignments across projects to produce a per-resource, per-week demand profile. Over-allocated weeks are flagged.

**Partial weeks and finished work (Oct 2026).** Every weekly total goes through `services/weeklyLoad.ts` `hoursInWeek`: a booking's weekly hours ÷ 5 for each working day it covers in that week, on its plan's calendar (`scheduleService.workingDayTest`, Mon–Fri fallback) — the same per-day rule as the Resource Histogram and Levelling. Before, any week a booking touched counted in full (a task on one Friday added 40 h). `findEffectiveAssignments` leaves out completed and cancelled tasks unless called with `includeDone` (used for "who worked on this project" and past weeks' planned hours). Applies to project/global workload, `checkLoad`, assignment warnings (now week by week, naming the busiest week), the Replace check, capacity by role, the bottleneck breakdown, skill match (busiest week during the task) and the resource profile (this week's load). Guard: `weeklyLoad.test.ts` fails if any file adds `hoursPerWeek` into a total directly.

**All projects counted (Oct 2026).** `computeWorkload(projectId)` takes the people booked on the project and adds their bookings on every other live project in the same weeks: each week has `allocated` (total), `thisProject` and `otherProjects` hours; `utilization` is the total; cost uses `thisProject` only; `projectAverageUtilization` is the project's own share (portfolio adds these up, so other work isn't counted twice); `isOverAllocated` = over 100% in a week with work on this project. Generic-role demand stays this project's only. The Overallocated Resources instant report (`InstantReportService.overallocatedReport`, viewer passed from the route) shows the split, busiest week, weeks over, and per week this project's tasks and other work — named only on projects the viewer can read (`readableProjectIds`), else "Work on another project". Forecast bottlenecks only count weeks with work here and add a "Work on other projects" line; agents use `isOverAllocated`. Week starts are UTC Mondays (`mondayOf`) — local-time maths started weeks on Tuesday off UTC.

**Cost rollup:** For each resource with a `costRateHourly` rate, the workload computation multiplies allocated hours × rate per week to produce per-resource and per-project cost totals. The `GET /api/v1/resources/workload/:projectId` response includes:
- `costRateHourly` and `totalCost` per resource
- `cost` per weekly entry
- `costSummary.totalProjectCost` — aggregate across all resources

The Workload Heatmap UI displays a **Cost** column per resource and an **Estimated Cost** summary card. Weekly cell tooltips include the cost for that week.

**Project Team tab heatmap colours** (`components/resources/workloadHeatColors.ts`, 31aef8ee): grey with an outline for 0%, light green under 50%, green 50–80%, yellow 80–100%, red over 100%. Text meets WCAG AA, and empty cells are outlined in the Time-tab heatmap too. The company-wide Resources page uses its own scale (green / blue / amber / red at 80 / 100 / 120% — see below).

### Assignment Conflict Detection

When creating a resource assignment via `POST /api/v1/resources/assignments`, the system checks for over-allocation before inserting. It queries all existing assignments for the resource that overlap the requested date range, sums their `hoursPerWeek` with the new assignment, and compares against the resource's `capacityHoursPerWeek`. If the total exceeds capacity, a warning is returned in the response (the assignment is still created — warnings are advisory, not blocking):

```json
{
  "assignment": { ... },
  "warnings": ["Resource 'Jane Smith' would be allocated 56h/week against 40h capacity (140% utilization) during 2026-01-06 to 2026-03-31"]
}
```

### Resource Histogram

The `ResourceLevelingService` generates daily demand histograms showing hours demanded vs. capacity for each resource. Over-allocations are returned as structured data for visualization.

### Resource Leveling

When over-allocations are detected, the leveling algorithm shifts non-critical tasks within their float to smooth demand below capacity. The result includes:

- Original vs. leveled demand profiles
- List of adjusted tasks with original and new dates
- Remaining over-allocations (if any cannot be resolved within float)
- **Reassignment suggestions** — for tasks that remain over-allocated after delay adjustments, the system suggests alternative resources based on skill matching. Each suggestion includes the current and suggested resource, a match score, and a one-click "Reassign" button

### Resource Optimization

The `ResourceOptimizerService` uses AI to analyze resource utilization patterns and recommend:

- Reallocation of underutilized resources
- Load balancing across team members
- Skill-based assignment optimization

### Resource Availability Calendar

Each resource has an availability calendar accessible from the Team tab. Managers can define blocks of time when a resource is unavailable or has reduced hours:

| Type | Effect |
|------|--------|
| **Vacation** | Resource fully unavailable for the date range |
| **Holiday** | Resource fully unavailable (company-wide) |
| **Unavailable** | Generic unavailability |
| **Reduced Hours** | Resource available for fewer hours/day |

The calendar displays a color-coded month grid (red=vacation, blue=holiday, gray=unavailable, amber=reduced). Workload heatmap calculations automatically account for availability blocks — when a resource has vacation during a week, their effective capacity is reduced proportionally.

**API endpoints:**
- `GET /api/v1/resources/:resourceId/availability?from=&to=`
- `POST /api/v1/resources/:resourceId/availability`
- `PUT /api/v1/resources/availability/:id`
- `DELETE /api/v1/resources/availability/:id`

### Resource Management Page (`/resources`)

A dedicated page: sidebar → **Manage** → **Resources** (PMs, PMO, executives). Features:

- **Project selector** dropdown (Workload Heatmap, Resource Histogram and Capacity Forecast tabs) to choose which project to view.
- **Summary cards**: Total Resources, Over-allocated count, Average Utilization, Estimated Cost (shown when resources have cost rates).
- **Eight tabs**: Team, Team Planner (people who can change things only), Workload Heatmap, Resource Histogram, Capacity Forecast, Trends, Calendar Templates, Requests. The first and the forecasting ones:
  - **Team** — Full table of all resources with create, edit, and delete capabilities. Buttons: **Add person** and **Add generic role**. Managers can add new people, update roles/capacity/cost rates, and remove resources directly from this tab. Delete requires confirmation via modal dialog. CSV import includes keyboard-accessible drop zone with file size validation and read-error handling.
  - **Workload Heatmap** — Table showing all resources with weekly utilization percentages as colored cells (green < 80%, blue 80–100%, amber 100–120%, red > 120%). Displays resource name, role, average utilization, cost per resource, and per-week cells with cost tooltips.
  - **Resource Histogram** — SVG bar chart per resource showing daily demand hours with an 8-hour capacity line. Red bars for over-allocated days. Includes an over-allocation summary with count and details.
  - **Capacity Forecast** — 8-week bottleneck predictions table (resource, week, demand, capacity, severity). No AI (Oct 2026): the forecast GET never calls it; AI rebalancing ideas are the project Team tab's PM-only **Suggest how to rebalance** button.

Uses existing APIs: `getResourceWorkload()`, `getResourceHistogram()`, `getResourceForecast()`.

---

## 5. Workflow Automation (DAG Engine)

### Overview

The `DagWorkflowService` implements a directed acyclic graph (DAG) execution engine. Workflows are composed of nodes connected by edges, with optional condition expressions on edges for branching.

### Node Types

| Node Type | Purpose |
|-----------|---------|
| **Trigger** | Entry point -- fires on entity events (e.g., task status change, priority escalation, task creation) |
| **Condition** | Evaluates a boolean expression against execution context |
| **Action** | Executes a side effect (update task, send notification, invoke agent, log activity) |
| **Approval** | Pauses execution until an authorized user approves or rejects |
| **Delay** | Pauses execution for a configurable duration |
| **Agent** | Invokes a registered AI agent capability with retry logic and configurable backoff |

### Trigger Types

| Trigger | Fires When | Optional Filters |
|---------|-----------|-----------------|
| `status_change` | Task status changes | `fromStatus`, `toStatus` |
| `progress_threshold` | Progress crosses a threshold (only on the crossing — old value below, new at/above; 2026-10-08) | `progressThreshold`, `progressDirection` |
| `date_passed` | Task end date is in the past — fires from the overdue scan, on creation, or when an edit moves the end date (not on every edit of a late task; 2026-10-08) | -- |
| `task_created` | New task is created (oldTask is null) | `statusFilter` |
| `priority_change` | Task priority changes | `toPriority` |
| `assignment_change` | Task assignee changes | `toAssignee` |
| `dependency_change` | Task dependency changes | -- |
| `budget_threshold` | Project budget utilization crosses threshold | `thresholdPercent` |
| `project_status_change` | Project status changes | `fromStatus`, `toStatus` |
| `manual` | Triggered via API | -- |

### Action Types

| Action | Effect |
|--------|--------|
| `update_field` | Updates a task field to a specified value |
| `log_activity` | Logs an activity entry on the task |
| `send_notification` | Creates a real notification via NotificationService (notifies the project manager). Notifications may include `suggestedActions` — one-click action buttons rendered inline via `AlertActionButton` (e.g., "Reschedule", "Escalate"). |
| `invoke_agent` | Invokes a registered agent capability inline (e.g., auto-reschedule) |

### Event-Driven Execution

Workflows are triggered automatically by task and project lifecycle events:

- **Task events:** `ScheduleService.createTask()` and `updateTask()` call `evaluateTaskChange()` (fire-and-forget)
- **Project events:** `ProjectService.update()` calls `evaluateProjectChange()` on budget or status changes
- **Overdue scanner:** the `pm-cron@overdue-scan` timer (every 15 minutes) detects newly-overdue tasks and fires `date_passed` triggers. It runs only when `AGENT_ENABLED=true` — on for staging since 2026-10-07, off for production — so `date_passed` triggers don't fire on production

All event-driven calls are non-blocking -- they use `.catch()` so workflow failures never break task or project operations.

### Natural Language Workflow Builder

Users can generate workflow definitions from plain English descriptions:

1. Navigate to **Workflows** in the sidebar.
2. In the **Generate with AI** section, type a description of the desired automation (10-500 characters).
3. Click **Generate** — the AI analyzes available triggers, actions, and conditions and returns a complete workflow definition.
4. The generated workflow populates the editor form for review. Users can edit nodes, add/remove steps, and adjust configuration before saving.
5. Click **Create Workflow** to save.

**API:** `POST /api/v1/workflows/generate` with `{ description: string, projectId?: string }`. Requires `write` scope.

The system prompt enumerates all available trigger types, action types, condition operators, and node types so the AI produces valid, executable workflows.

### Execution Model

- Each workflow definition is versioned and can be project-scoped or global
- Edges support condition expressions and sort ordering for deterministic branching
- Execution state is persisted per-node with statuses: pending, running, completed, failed, skipped, waiting
- Full execution history is retained with start/end timestamps and error messages
- Executions can be running, completed, failed, cancelled, or waiting (paused at an approval or delay node)
- All workflow actions are recorded in the audit ledger
- **Who sees which runs** (cc7c0ad1, aacf8cbe): the Executions tab works for everyone who can open Workflows and returns the newest 50 runs the person may see. PMO (and so the company owner) and executives see all runs; others see runs of their projects' workflows, and runs of company-wide workflows only for tasks in their projects. Opening a single run they may not see answers 404. Company-wide workflows (no project) are created by the owner or a PMO

---

## 6. Approval and Change Management

### Approval Workflows

The `ApprovalWorkflowService` defines multi-step approval chains scoped to a project and entity type. Each step specifies an approver role and execution order. Workflows cannot be deleted while active (pending/in-review) change requests reference them — the delete endpoint returns HTTP 409.

### Change Requests

Change requests capture proposed modifications with:

- Title, description, category (enum: scope/schedule/budget/resource/other), and priority (enum: low/medium/high/urgent)
- Impact summary (free text, max 2000 chars)
- Status lifecycle: `draft` → `pending` → `in_review` → `approved` | `rejected` | `withdrawn`
- Link to an approval workflow (required at submission)
- Full action history with comments per step, enriched with user names and workflow step metadata
- Rejected CRs can be edited and re-submitted (status returns to `pending` on re-submission)

**User name enrichment**: All CR queries JOIN the users table to return `requestedByName` and `actedByName` alongside raw UUIDs.

**Filtering**: The list endpoint accepts `status`, `priority`, `sortBy` (created_at/priority/status/title), and `sortDir` (asc/desc) query parameters.

### Approval Actions

Each step in a change request records: who acted (with resolved user name), what action they took (approve/reject/return), optional comment, and timestamp. All actions are written to the audit ledger.

**Action normalization**: The API accepts both present-tense (`approve`, `reject`, `return`) and past-tense (`approved`, `rejected`, `returned`) action values — they are normalized to past tense before processing.

**Notification**: When an approval action is taken, the CR requester receives an in-app notification with the action, step name, and any comment. Severity is `high` for rejections, `medium` for approvals/returns.

**Email notification**: In addition to the in-app notification, the CR requester receives an email when a change request is approved, rejected, or returned. The email includes the CR title, action taken, workflow step name, reviewer comment (if any), and a call-to-action link to view the CR. Email notifications are fire-and-forget (non-blocking) and only sent if the user has email notifications enabled in their settings.

**Withdrawal**: Withdrawing a CR validates that it is in `pending` or `in_review` status, logs an audit entry, and dispatches a `change_request.withdrawn` webhook event.

### Authorization

- CR creation needs the project's Manager or Owner role (`requireProjectAccess('manager')`); listing needs `viewer`
- Detail, submit, action, and withdraw endpoints verify project membership by resolving the CR's `projectId` and checking via `projectMemberService`
- Role enforcement on approval steps: each step's `approverRole` is validated against the acting user's role (admins bypass)
- Global roles (admin, PMO) have full access; executives have read-only access

### Status Report — Schedule Timeline (October 2026)

Generated status reports include the schedule's **Timeline strip** (the same one above the Gantt: top-level phases as bars, milestones as diamonds, today as a red line) as an unnumbered **Schedule Timeline** section after the milestone table. The layout is computed when the report is generated (`utils/timelineStrip.ts`, same code as the Gantt's strip) and stored with the report. On screen and in the PDF/HTML downloads it is an inline SVG; emailed reports carry it as an embedded PNG, Word exports as a picture. Reports generated before October 2026 have no timeline.

### Status Report Integration

Change requests appear in the **Change Control** section of status reports. The query filters to active/recent CRs: excludes `withdrawn` status and limits to the last 90 days to prevent report bloat.

---

## 7. Sprint / Agile

### Sprint Tab Header

The Sprint tab header shows at-a-glance status for the active sprint:

- **Progress bar** — Colored bar showing task completion percentage (amber < 50%, blue 50-99%, green 100%).
- **Day progress indicator** — "Day X of Y" label with a mini progress bar showing elapsed time within the sprint timebox.
- **View switcher** — Toggle between List, Planning, Board, Burndown, Burnup, Flow, Metrics, Capacity, Standup, Retro, and Definitions views when a sprint is selected.

### Sprint List

All sprints displayed as cards with status badges, date ranges, task progress bars, and velocity data. Features:

- **Sorting** — Cycle between status-first (active → planning → completed → cancelled), date, and name sorting via the sort toggle button.
- **Velocity sparkline** — Mini SVG chart in the header showing the actual velocity of the last 6 completed sprints, oldest on the left.
- **Points vs commitment** — "done / committed pts": points done so far on a running sprint, the saved actual velocity on a completed one.
- **AI Retrospective** — Completed sprints show a book icon to generate an AI-powered retrospective summary.

### Sprint Planning

The Sprint Planning Panel shows a two-column layout:

- **Backlog** (left) — Tasks not yet assigned to a sprint, with search bar and priority filter dropdown to narrow results. Shows total backlog count in header.
- **Sprint backlog** (right) — Tasks added to the current sprint with running point total.
- **Story point totals** — Running count vs. velocity commitment displayed in sprint header.

Use the add/remove buttons on each task card. Each card shows name, status badge, priority badge, assignee, and story points.

### Sprint Board

A Kanban-style board scoped to a single sprint with three columns (Todo, In Progress, Done). Features:

- **Drag-and-drop** — Drag cards between columns to update task status. The card moves at once (a local marker); once the save has succeeded and the board has been fetched again the marker is cleared. If the save fails the card goes back to its column and a red message at the top of the board (dismiss with ✕, also announced) says *The move of "X" was not saved: <reason>. Please try again.* Story points that fail to save show *The story points for "X" were not saved …*.
- **WIP limits** — Click the gear icon on any column header to set a work-in-progress limit. Column highlights amber when at or over limit.
- **Swimlanes** — Toggle the Swimlane button to group tasks by assignee, with avatar headers for each group.
- **Deterministic avatars** — Assignee avatars use a consistent color from an 8-color palette based on name hash.
- **Story points** — Per-column and total point counts shown in headers.

### Burndown Charts

The `BurndownService` computes daily remaining work for a sprint, producing the classic burndown line. Features:

- **Ideal vs actual** — Dashed ideal line alongside solid actual burndown line.
- **Summary stats** — Four metric tiles: Total, Completed, Remaining (points), Days Left.
- **Today marker** — Vertical dashed amber line at the current date.
- **Interactive tooltips** — Hover data points to see date, remaining points, and ideal comparison.

### Velocity Tracking

Historical sprint velocity (story points completed per sprint) is tracked across sprints to support future capacity planning.

- **Actual velocity is saved when the sprint is completed** (`sprints.velocity_actual`, tenant migration T082): the story points of the sprint's tasks whose status is Completed at that moment, saved in the same database statement that closes the sprint. Reopening a task or finishing a leftover task afterwards does not change it; tasks without points count as 0. Completing an already-completed sprint keeps the first figure; restarting a completed sprint clears it, and the next completion saves a new one. Sprints completed before T082 were backfilled with their completed points on the day of the upgrade.
- **One figure everywhere** — the velocity history (`GET /api/v1/sprints/velocity/:projectId`, MCP `get-velocity`) reads the saved figure, so the velocity chart, the dashboard Sprint Velocity widget, the capacity card's average, Agile EVM, and the AI retrospective prompts agree. The sprint list shows it as "actual / committed pts" on completed sprints (running sprints show points done so far). MCP `complete-sprint` goes through the same complete endpoint.

### Dark Mode & Mobile

All sprint components support full dark mode with appropriate contrast for cards, badges, charts, and SVG elements. Mobile responsive layouts use flex-wrap, condensed button labels, and adjusted column widths for small screens.

---

## 8. Time Tracking

### Time Entries

The `TimeEntryService` records individual time logs:

- Associated task and project
- Hours worked, date, description
- Billable flag
- Created-by user

### Timesheets

Aggregated time entry views per user per week, suitable for approval workflows and payroll integration. The Timesheet page includes a **"Log Time"** button that opens an inline form with project, schedule, and task dropdowns plus date, hours, and description fields, allowing time entries to be created directly from the timesheet without navigating away. Mobile week navigation icons are also displayed correctly on small screens. The weekly grid displays project and task **names** (not raw IDs), and the approval panel shows submitter and project names in the expanded detail view. All destructive actions (delete entries, deactivate users) require confirmation via a modal dialog.

### Actual vs. Estimated

Compare logged hours against task estimated effort to identify underestimation patterns and improve future planning accuracy.

### Timesheet Approval Workflow (weekly, line manager — Oct 2026)

**One timesheet per person per week, all projects, one approver: the person's line manager** (`resources.line_manager_user_id`, T070; the company owner if none). Hours stay in `time_entries` (`draft` → `submitted` → `approved` / `rejected`); the week's state is in `timesheets` (T071: user, week_start Monday, status, approver_user_id, total_hours, submitted/reviewed, rejection_reason; unique per user and week). `timesheet_flags` holds PMs' notes on a task line. `WeeklyTimesheetService` does the work; `timesheet_submissions` (per project, approved by PMs) is no longer written — hours already waiting there were moved to weekly timesheets on first boot (`moveWaitingTimesheets`).

**The week view** (`GET /time-entries/week?date=`): a line per task the person is planned on that week (`findEffectiveAssignments` for their resource) or has hours on — planned this week (`hoursInWeek` on the plan's calendar), hours per day, worked; and for the task: the person's planned share (`hoursPerWeek ÷ 5 × working days`), approved hours, remaining (never below 0), over plan by (approved + this week's unapproved − planned), % (stops at 99 until the task is completed).

| Method | Endpoint | Who |
|--------|----------|-----|
| GET | `/time-entries/week?date=` | the person (own week) |
| POST | `/time-entries/week/submit` `{date}` | the person — refused with no hours or if already waiting/approved |
| POST | `/time-entries/week/recall` `{date}` | the person, while waiting |
| GET | `/time-entries/approvals` | the line manager's queue (company owner also sees sheets with no approver) |
| GET | `/time-entries/timesheets/:id` | its approver, the person, the company owner |
| POST | `/time-entries/timesheets/:id/approve` | its approver or the company owner; never one's own (except the owner) |
| POST | `/time-entries/timesheets/:id/reject` `{reason}` | same; reason required |
| POST | `/time-entries/timesheets/:id/flags` `{taskId, note}` | a PM (manager) of that task's project, while waiting |
| GET | `/time-entries/project/:projectId/pending` | the project's PM — this project's waiting hours only |

**What approval does (stage 3, T072, `ApprovedTimeService`).** For each task the approved week touched, recomputed from all approved hours (idempotent): `tasks.labour_hours`, `tasks.labour_cost` (each hour × `ratesOn(person, day)` — own rate or rate card, overtime rate for `rate_type = 'overtime'`); `tasks.actual_cost = other_cost + labour_cost` (`other_cost` = what was typed; backfilled from `actual_cost`; a typed `actualCost` from older clients/API sets `other_cost = typed − labour`; the task form sends `otherCost`); `progress_percentage = min(99, approved ÷ planned)` where planned = everyone's bookings on the task over its working days, unless the task is completed/cancelled or has no planned hours; `pending` → `in_progress`; `actual_start_date` = first day worked if empty; parent roll-ups recomputed (summary actual cost sums children as before). Projects: `labour_cost` = Σ leaf tasks' labour, `budget_spent = other_costs + labour_cost` (`other_costs` backfilled from `budget_spent`; a typed `budgetSpent` sets `other_costs = typed − labour`). Workload `actual` and its cost use **this project's approved hours only** (`sumHoursByUserAndWeekRange` / `sumHoursByRateTypeAndWeekRange` take `projectId` and count `status = 'approved'`); previously a project's cost included the person's time on every project, drafts included.

**Task money is calculated (T073, Oct 2026).** A task's actual cost = its labour only (`ApprovedTimeService`; `other_cost` is 0), and its budget = planned hours × rate (`TaskBudgetService.recalcSchedule`: per booking, weekly hours ÷ 5 × working days × the person's rate on the booking's start — own rate or rate card; generic roles always the rate card for their role; no booking or no rate → no budget; summary roll-up after). Budgets are recalculated in the debounced after-edit run (`scheduleReview/autoRerun`, ~20 s after a task, people/% or hours booking changes) and re-queued when a person's rate/role/capacity or the rate card changes. `ScheduleService` ignores typed `budgetAllocated` / `actualCost` / `otherCost` from any caller; the task form shows both read-only. T073 moved costs typed on tasks into `project_expenses` (category other, "Moved from task …") and set task actual cost to labour. Project spend = labour + its own other costs; Financials adds expenses. **Superseded 2026-10-03 (T075):** `projects.budget_spent` = labour + other costs + expenses — `ApprovedTimeService.applyToProject` adds `SUM(project_expenses.amount)` and `ExpenseService` create/update/delete call it; a typed total sets other costs = typed − labour − expenses (`ProjectService.update`, `ExpenseRepository.totalForProject`); Financials shows `budgetSpent` as the total (no longer adds expenses). EVM actual cost (`SCurveService`, waterfall and agile) comes from `ApprovedTimeService.costTimeline` (approved entries costed per day with the shared `entryCost` rule, expenses by date, `other_costs` undated from the start) read with `costUpTo` (`services/costTimeline.ts`), capped at the project's status date (`statusDateFor`) instead of `Date.now()`. Every `budgetSpent` reader (dashboard, Budget Watch, analytics, portal, portfolio, `computeEVMMetrics` callers) now includes expenses without change.

**% complete is locked on tasks with planned hours.** `ScheduleService.progressFromHoursTaskIds` (dated, not milestone/summary, with Assigned to / a person + % / an hours booking): `updateTask` and bulk update ignore a typed `progressPercentage` for them; status → completed sets 100; reopening a completed one recomputes from approved hours (`ApprovedTimeService.applyToTasks`). Screens share the rule (`utils/progressFromHours.ts`): the task form shows the % read-only with Mark done; Gantt/table % cells don't enter edit.

**Month lock (stage 4).** A month closes on the 5th of the next month (`MONTH_LOCK_DAY`, company time zone): creating, editing, moving or deleting an entry on a day in a closed month is refused (409, "September 2026 is closed (it locked on 5 Oct)…"). The week view returns `lockedDays` and a `lockNote`; the grid greys those days. Submitting and approving hours already entered stays possible, so nothing is stuck.

**Guards:** creating an entry in a waiting/approved week, or moving one into it, is refused (409, plain message); editing/deleting submitted or approved entries stays refused. **Notifications:** `timesheet_submitted` to the approver, `timesheet_flagged` to the approver, `timesheet_approved` / `timesheet_rejected` (with the reason) to the person.

### AI Time Module

The Time tab includes intelligent anomaly detection, compliance monitoring, weekly review summaries, advanced analytics with data visualizations, and AI-powered features. Phase 1 features are rule-based (no AI tokens). Phase 2 features use the Claude API with graceful fallbacks when AI is disabled.

#### Time Anomaly Detection (Phase 1)

The `TimeAnomalyService` scans time entries and flags suspicious patterns:

| Anomaly Type | Severity | Rule |
|---|---|---|
| Excessive daily hours | High | >10h logged in a single day |
| Excessive weekly hours | Medium | >50h logged in a single week |
| Duplicate entries | Medium | Same user + task + date appears more than once |
| Weekend work | Low | Entries on Saturday or Sunday |
| Over-estimate | High | Actual hours > 150% of task estimated hours |
| Missing hours | Low | <6h logged on a weekday with entries |

Anomalies are displayed in a collapsible `TimeAnomalyPanel` at the top of the Time tab (visible to owners/managers). Each anomaly shows color-coded severity badges (red/amber/blue) with type icons. Anomalies can be dismissed client-side.

**AI Anomaly Explanations (Phase 2):** Managers/owners see an "Explain" button on each anomaly. Clicking it sends the anomaly + project context to Claude for root cause analysis and suggested actions. Falls back to static explanation lookup when AI is disabled.

#### Timesheet Compliance Engine (Phase 1)

A daily cron job (weekdays at 16:00) checks if project members have logged time:

- Sends `timesheet_reminder` notifications to users with no time logged for the day.
- On Thursday/Friday, also checks earlier weekdays in the week.
- If a user hasn't logged time for 3+ consecutive weekdays, escalates to their project managers with a high-severity notification.
- Redis dedup prevents duplicate reminders for the same user+date.

#### Weekly Review Pack (Phase 1 + Phase 2)

A Friday cron job (17:00) generates per-project weekly summaries:

- Total hours by team member (with bar chart visualization).
- Anomaly count and compliance percentage.
- Top tasks by hours consumed.
- Over-budget tasks (actual vs estimated comparison).
- **AI Narrative (Phase 2):** A 2-3 sentence plain-language summary, shown in a blue callout with Sparkles icon at the top of the expanded review. It is written only when a manager opens the Weekly Review panel, and never for a week with no hours; the Friday run sends the figures without asking the AI (bd90d191). Falls back to a template-based summary when AI is disabled.
- Delivered as `weekly_review` notifications to project owners/managers.
- On-demand generation via the API endpoint.
- Displayed in a collapsible `WeeklyReviewPanel` in the Time tab with a date picker.

#### Burndown Forecast (Phase 2)

Computes cumulative actual hours vs budget (sum of task `estimated_days * 8`), daily burn rate, and projected finish date. Displayed as an SVG line chart with ideal burn line (dashed gray), actual line (green/red), and projected extension. Summary cards show budget, actual, burn rate, and projected end date. Over-budget alert shown when applicable.

- **Sub-tab:** "Burndown" in the Time tab.
- **Endpoint:** `GET /time-entries/burndown/:projectId`

#### Trend Analysis (Phase 2)

Aggregates hours by ISO week over the last N weeks (default 12), computes week-over-week delta %, 4-week rolling average, and overall velocity trend (increasing/decreasing/stable). Displayed as an SVG bar + line chart with weekly bars, rolling average line, and delta badges.

- **Sub-tab:** "Trends" in the Time tab.
- **Endpoint:** `GET /time-entries/trends/:projectId?weeks=12`

#### Team Utilization Heatmap (Phase 2)

Shows a CSS grid with rows=users, columns=dates. Cell colors indicate utilization level: red (<25%), amber (25-74%), green (75-100%), dark red (>100%). Tooltips show hours and utilization percentage. Date range picker defaults to last 4 weeks. Per-user summary cards show average hours/day and utilization %.

- **Sub-tab:** "Heatmap" in the Time tab.
- **Endpoint:** `GET /time-entries/heatmap/:projectId?startDate=&endDate=`

#### Auto-Categorization (Phase 2)

Each time entry is automatically categorized based on task name/description keywords:

| Category | Keywords |
|---|---|
| Meeting | meeting, standup, review, sync, call, demo, retro |
| Admin | admin, planning, setup, onboard, document, report, status, email, timesheet |
| Productive | Everything else |

Categories appear as colored pills in the entries table. A dropdown filter allows filtering by category. Computed server-side and included in the `/time-entries/project/:projectId` response.

#### Smart Time Suggestions (no AI since Oct 2026)

When the Log Time form opens, pre-fills the user's most-logged task on the project (from their last 10 entries) and their average hours for it, only if the fields are still at defaults (never overwrites user input). Shows a "From your recent entries" pill. It used to ask the AI on every form open (2026-10-04 audit).

- **Endpoint:** `GET /time-entries/suggest?projectId=&date=`

#### Utilization Coaching (Phase 2, AI + Cron)

A Monday 09:00 cron job identifies team members who are under-utilized (<60% of 8h target) or over-utilized (>110%) over the last 2 weeks:

- A written 1-paragraph coaching tip per flagged user (no AI since Oct 2026 — it was an unbudgeted background AI call per person).
- Delivered as `time_coaching` notifications (mapped to 'tasks' category).
- Redis dedup with 7-day TTL prevents duplicate coaching per user per week.
- Capped at 20 coaching notifications per cron run per tenant.
- Falls back to static coaching messages when AI is disabled.

**API endpoints (all endpoints):**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/time-entries/anomalies/:projectId` | Detect anomalies (query: `startDate`, `endDate`, default last 30 days) |
| GET | `/time-entries/compliance/:projectId` | Compliance status per user (query: `weekStart`, default current week) |
| GET | `/time-entries/weekly-review/:projectId` | Weekly review pack with AI narrative (query: `weekStart`) |
| GET | `/time-entries/burndown/:projectId` | Burndown forecast with projection |
| GET | `/time-entries/trends/:projectId` | Trend analysis (query: `weeks`, default 12) |
| GET | `/time-entries/heatmap/:projectId` | Utilization heatmap (query: `startDate`, `endDate`, default 4 weeks) |
| GET | `/time-entries/suggest` | AI time suggestion (query: `projectId`, `date`) |
| POST | `/time-entries/anomaly-explain` | AI anomaly explanation (body: `{ anomaly, projectId }`) |

#### Automation Events

Time entry CRUD and timesheet submission emit automation events for the automation engine:

- `time_entry.created`, `time_entry.updated`, `time_entry.deleted`
- `timesheet.submitted`

---

## 9. Custom Fields

### Per-Project Field Definitions

The `CustomFieldService` allows each project to define additional metadata fields:

| Field Type | Description |
|------------|-------------|
| **text** | Free-form string |
| **number** | Numeric value |
| **date** | Date picker |
| **dropdown** | Single-select from predefined options |
| **checkbox** | Boolean toggle |

Custom field values are stored per-entity (task, project) and included in search, filtering, and report outputs.

### Custom Field Manager (Project Overview)

On the **Overview** tab of a project, the project's Manager or Owner sees a **Custom Field Manager** section below the custom field values. This component (`CustomFieldManager`) allows defining new custom field schemas directly from the project page — add fields, set types, configure dropdown options — without navigating to Settings. Changes apply to all entities in the project.

### Custom Field Manager in Project Overview

On the project **Overview** tab, the project's Manager or Owner sees a **Custom Field Manager** section below the existing custom field values. This inline panel (powered by the `CustomFieldManager` component) lets project editors define and manage custom field schemas directly from the project page — add new fields, set types and options, or remove fields — without navigating to Settings.

---

## 10. File Attachments

### Upload and Storage

The `FileAttachmentService` handles file uploads with:

- Configurable storage backend
- File size and type validation
- Unique file naming to prevent collisions

### Versioning

Multiple versions of a file can be uploaded to the same attachment slot. Previous versions are retained.

### Entity Linking

Attachments can be linked to any entity type (project, task, change request) via entity_type and entity_id references.

---

## 11. Monte Carlo Simulation

### Probabilistic Schedule Analysis

The `MonteCarloService` runs configurable simulations (default: 10,000 iterations) over the task dependency graph using PERT or triangular distributions derived from optimistic, most-likely, and pessimistic duration estimates.

### Outputs

- **Confidence levels**: P50, P80, P90 (or any custom percentiles) for project completion duration
- **Histogram**: distribution of simulated project durations in configurable bin widths
- **Sensitivity analysis**: which tasks contribute most to overall schedule variance
- **Criticality index**: percentage of iterations in which each task appears on the critical path
- **Tornado diagram data**: ranked sensitivity items for visualization

**Trial user behavior (October 2026):** Trial users run the real simulation on their own schedule. Only when the chosen schedule has no tasks yet does the endpoint return an example result with `sample: true`, shown under an amber "Example — not your project's data" note. Paid users with no tasks still get the normal "add tasks" answer.

---

## 12. Network Diagrams

### PERT / Precedence Visualization

The `NetworkDiagramService` computes a layout of the task dependency graph suitable for rendering as a precedence diagram (Activity-on-Node). Each node includes:

- Task name, duration, ES, EF, LS, LF, total float
- Critical path flag
- X/Y position coordinates for rendering

Edges connect predecessor to successor nodes with critical-path highlighting.

---

## 13. AI Features

All AI features use the Anthropic Claude SDK and are gated behind the `AI_ENABLED` environment variable. When disabled, the system operates as a fully functional non-AI PM tool.

### Auto-Reschedule

**What the AI is sent (2026-12-17).** `AutoRescheduleService.generateProposal` no longer sends the whole plan: it sends the late tasks, every task that follows them (through any chain of links), and the dates of the tasks those wait for ("fixed", reference only). Phases and finished tasks are left out. Tasks are named by short refs (`T1`, `T2`… movable, `F1`… fixed) in place of the long task ids, and the answer's refs are mapped back to the plan's tasks; a ref that is not a movable task is dropped. The call asks for little working-out (`effort: 'low'`, a new `CompletionOptions` field passed as `output_config.effort` on Claude 5 models only) with a 16,000 output limit: the model's working-out comes out of the same limit as its answer, and with the whole plan and the old 8,192 limit a 50-task plan no longer got an AI answer (it fell back to the standard calculation after about a minute).

**Size limit for the AI (2026-12-17).** When more than 200 tasks would have to move (`AI_MAX_TASKS_TO_MOVE`: late tasks plus their followers, not the size of the plan), the AI is not called and the standard calculation is returned at once, with the rationale starting "This plan has more than 200 tasks to move, which is too many for the AI to work through in one go, so this is the standard calculation." Measured on staging: about 10 s plus a third of a second per moved task (20 → 16 s, 100 → 46 s, 200 → 72 s) against the 90 s AI request timeout.

**Picking tasks and changes (2026-10-24).** The panel no longer dims the schedule. Clicking a late task (or a proposed change) highlights its row in the schedule. A late task that is really finished can be closed from the list (**Mark complete**, with its finish date); phases (summary rows) cannot. Each proposed change has a tick box; **Accept N of M changes** applies only the ticked ones (`POST /auto-reschedule/proposals/:id/accept` with optional `{ taskIds }`; the webhook and automation event carry `taskIds` when a subset was accepted). A proposal on screen is rejected and cleared when a task is marked complete, because it was based on the old list.

The `AutoRescheduleService` detects delayed tasks and generates reschedule proposals:

1. Identifies tasks that have slipped past their planned dates
2. Analyzes downstream impact through the dependency graph
3. Uses AI to generate proposed date changes with rationale
4. Proposals are stored for review -- users accept, reject, or provide feedback

### Natural Language Queries

The `NLQueryService` implements a multi-step AI pipeline:

1. **Tool-loop phase**: Claude gathers real data using read-only tools (list projects, get EVM metrics, get critical path, get resource workload, etc.)
2. **Structuring phase**: raw answer is formatted into structured JSON with narrative, data tables, suggested charts, and follow-up questions

Users ask questions like "Which projects are over budget?" or "Show me the critical path for Project Alpha" and receive data-backed answers.

**Chart rendering:** Query results with suggested charts are rendered using the extracted `DynamicChart` component — a shared SVG-based charting system supporting bar, line, pie, and horizontal-bar types. The QueryPage converts the AI's Chart.js-style schema (datasets with data arrays) into the flat `ChartDatum[]` format via an adapter function, supporting multi-dataset grouping and automatic color assignment.

**Chart rendering:** AI-suggested charts (bar, line, pie) are rendered using the extracted `DynamicChart` component — lightweight SVG-based charts with automatic axis scaling, color coding, and responsive sizing. The QueryPage converts the AI's Chart.js-style response schema (datasets with label arrays) into the `DynamicChart` flat data format via an adapter function.

**Trial User Experience (October 2026):** Trial users' queries run against their real project data, the same as on Consultant Pro, and use the trial's 50K AI tokens. The old canned sample response is removed.

### Meeting Intelligence

The `MeetingIntelligenceService` processes meeting transcripts or notes to extract:

- Action items with assignees and due dates
- Key decisions made
- Risk items identified
- Issues and dependencies

The Meeting Intelligence page (sidebar label: **Intelligence**, Brain icon, URL: `/meetings`) is a single-page flow — no tabs. It replaces the former three-tab Meeting Minutes page.

**Trial User Experience (October 2026):** Trial users analyse their real transcripts (using the trial's AI tokens); **Apply Changes** and **History** work as on Consultant Pro. The old canned sample analysis is removed.

#### Input Modes

The top of the page presents three input modes:

- **Paste** — text area for pasting or typing a transcript directly. Includes a voice recording toggle (browser Speech Recognition) so users can dictate into the text area.
- **Upload** — drag-and-drop zone accepting `.txt` (Otter.ai), `.vtt` (Teams/Zoom), or `.srt` files. The server auto-detects format, parses speaker attribution and timestamps, and feeds the cleaned text into the AI analysis pipeline via `POST /api/v1/meeting-intelligence/upload-transcript` (multipart form).
- **From Teams** (Oct 2026) — `TeamsMeetingsTab`. The PM connects their own Microsoft account (delegated Graph permissions `Calendars.Read`, `OnlineMeetings.Read`, `OnlineMeetingTranscript.Read.All`, `offline_access`; integration row provider `msteams_meetings`, separate from the channel-posting `msteams`). Lists Teams meetings that ended in the last 30 days (`/me/calendarView`, max 20) with transcript status — Ready / No transcript / Not allowed / Already analysed (`meeting_analyses.source_ref = teams:<event id>`, T066). For a recurring meeting the transcript created during that occurrence is used. **Who's who:** speakers from the Teams VTT are matched to project members by the PM's saved choice (`meeting_speaker_links`, T066, per company), then member name, then invitee email; the PM confirms. The transcript is rewritten with the confirmed member names (guests marked "not a project member") and analysed by the normal pipeline; action items, risks and issues carry `saidBy` + `at`, decisions `madeBy` + `at`. Endpoints `/api/v1/teams-meetings/`: `GET status`, `GET install`, `GET admin-approval-url`, `DELETE connection` (your own), `GET meetings?projectId`, `POST speakers`, `POST analyze` (project Manager/Owner; schedule must be the project's; feature `meeting_intelligence`). Sign-in uses a one-time state (Redis, 10 min) and the callback requires the same Kovarti user to be signed in. Never joins a meeting. The results panel also now shows risk titles and task-update changes, which were blank before.

- **Meeting Coach** (Oct 2026) — **Chair's card** button (`ChairsCard`, printable) with the call-out phrases and "who owns it / by when". The analysis marks each item `calledOut` (someone explicitly labelled it, any wording) with a short `quote`; owners (`assignee` / `owner`) are resolved to project members by `services/meetingCoach.ts` (`resolveOwner`: full name, unique first name, or `ownerChoices` when two fit; non-members kept as a name; owner ids are never taken from the AI); due dates are worked out by the AI from the meeting date (Teams: the meeting's date, otherwise today) and moved to a working day (`workingDue`). `buildScorecard` (called out / AI only, actions with owner + date, risks with owner, tips, trend over the project's last 4 vs previous 4 meetings) is stored in `meeting_analyses.coach` (T067). `MeetingCoachReview` shows Called out (ticked) / AI spotted (unticked) with owner/date fixes; **Add to RAID is the project Manager/Owner only** (`send-to-raid` now takes `ownerId` — kept only if a project member — and `ownerName`), duplicates skipped. Analyses with a scorecard add to RAID from the review; the older Send to RAID button remains for earlier analyses.
- **Import Meeting** — opens the `SyncExternalMeetingModal` to manually import a meeting from any external source (Read.ai, Otter.ai, or any other platform). Users fill in the meeting title, date, duration, location, attendees, summary, and action items (one per line, with optional "Name: Description" format for auto-parsed assignee attribution). On submit, `POST /api/v1/meetings/sync-external` creates a completed meeting record and adds **each action to the RAID log** via `riskService.create` (type `action`, source `meeting`, `source_meeting` = the meeting title, owner name, optional `dueDate`, severity from priority). The route needs the project's Manager/Owner (only the PM adds to RAID); the button is hidden for everyone else. The success message reads "Meeting imported. N actions added to RAID."

**Meeting actions live in the RAID log (Oct 2026).** The old `meeting_action_items` table is read-only history: `/api/v1/meeting-action-items` keeps only `GET /` and `GET /:id`; create/update/complete/reopen/cancel and `/my`, `/summary` are gone, as is `POST /meetings/:id/import-actions`. Existing rows were **not** copied into RAID (only a PM adds to RAID). The guard test `meetingActionItemsReadOnly.test.ts` fails the build if any server code writes to the table again (deleting a meeting still removes its old items). **Send to RAID** from an analysis now records `source_meeting` (the linked meeting's title, else "Meeting analysis <date>"). The Morning Briefing's overdue actions, the digest, the Report Builder's action source and the Meeting Follow-Up agent all read RAID actions.

An optional **Meeting Title** field lets users label the analysis for easier retrieval in the History table.

#### Running an Analysis

After providing input, users select the associated project and schedule, then click **Process**. The AI extracts five categories:

- **Summary** — concise meeting recap
- **Action Items** — tasks with suggested assignees and due dates
- **Decisions** — key decisions recorded
- **Risks** — potential issues mentioned
- **Issues** — live problems or blockers raised
- **Dependencies** — inter-task or inter-team dependencies

Action items can be converted directly into schedule tasks via **Apply Changes**.

#### Analysis Results (MeetingResultPanel)

After processing, the `MeetingResultPanel` renders the full analysis and provides two actions:

- **Send to RAID** — opens `MeetingToRaidModal` to import extracted findings into the RAID log (see below).
- **Send Minutes** — emails formatted HTML minutes (summary, action items table, decisions list) to specified recipients. Supported via `POST /api/v1/meetings/:id/send-minutes`.

#### Send to RAID

The AI analysis extracts five categories of RAID-relevant items: Risks, Issues, Action Items, Decisions, and Dependencies. Issues and Dependencies are stored in dedicated columns on `meeting_analyses` (added by migration `101_meeting_analysis_raid.sql`).

**Workflow:**

1. Click **Send to RAID** in the result panel.
2. `MeetingToRaidModal` opens, grouping items by RAID type.
3. For each item:
   - Check or uncheck the checkbox to include or exclude it.
   - Edit the title inline.
   - Choose severity (critical / high / medium / low) and category from dropdowns.
   - Items flagged as likely duplicates of existing open RAID records are highlighted — the duplicate check runs via `POST /api/v1/meeting-intelligence/:analysisId/check-raid-duplicates` before the modal opens.
4. Click **Import Selected** to create the checked items in the RAID log. All imported records are tagged with `source: 'meeting'` (migration `T025_raid_meeting_source.sql`).

**Mapping logic:** The `meetingToRaidMapper.ts` utility translates Meeting Intelligence item shapes into RAID record shapes (type, severity defaults, category defaults) before submission.

#### Analysis History

A searchable, filterable table at the bottom of the page lists all past analyses for the project. Rows are expandable to show the full result. Each row includes a **Send to RAID** button to re-push any historical analysis into the RAID log.

#### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/meeting-intelligence/analyze` | Run AI analysis on pasted transcript |
| POST | `/api/v1/meeting-intelligence/upload-transcript` | Upload transcript file for AI analysis |
| POST | `/api/v1/meeting-intelligence/:analysisId/check-raid-duplicates` | Duplicate check before RAID import |
| POST | `/api/v1/meeting-intelligence/:analysisId/send-to-raid` | Import meeting items into RAID log |
| POST | `/api/v1/meetings/:id/send-minutes` | Email formatted minutes to recipients |
| POST | `/api/v1/meetings/sync-external` | Import meeting from an external source; its actions become RAID actions (project Manager/Owner only) |

### Lessons Learned

The `LessonsLearnedService` captures and retrieves project retrospective insights, categorized and searchable, to improve future project execution. Lessons can be edited and deleted directly from the Lessons Learned page: the edit action opens the same lesson modal pre-filled with existing values; the delete action presents a styled `ConfirmModal` before removing the record. The page supports **"Load More" pagination** so large lesson databases load incrementally rather than all at once.

#### Lifecycle / Review Workflow

Lessons follow a four-stage lifecycle aligned with PMBOK 7 / PRINCE2 / ISO 21500 review practices:

| Status | Meaning |
|---|---|
| `draft` | Newly created or AI-extracted; awaiting review |
| `reviewed` | Reviewed by a team member; not yet formally approved |
| `approved` | Endorsed for organizational reuse; used in risk mitigation suggestions |
| `archived` | Superseded or no longer relevant; hidden from default views |

Only `approved` lessons are used by `suggestMitigations()` to prevent unvetted content from influencing risk guidance.

#### Contributor Tracking

Each lesson records `created_by` (user ID) and `source_type`:

- `manual` — entered by a team member
- `ai_extracted` — generated by AI closeout analysis
- `agent` — created by an autonomous agent
- `seeded` — pre-loaded reference content

#### Effectiveness Tracking

- **`applied_count`** — incremented each time a user applies the lesson as a mitigation suggestion. Indicates adoption.
- **`effectiveness_rating`** (0–100) — team-rated score reflecting whether the lesson produced measurable improvement.

#### Tags

Flexible JSON tags array for ad-hoc taxonomy (e.g., `["vendor", "scope", "estimation"]`). Searchable and filterable on the Lessons Learned page.

#### Persistent Patterns

Recurring patterns identified across the lesson database are stored in the `lesson_patterns` table (migration T026). They survive server restarts and grow as new lessons are added.

#### AI Extraction with RAID Context

When AI extraction runs at project closeout, the prompt is enriched with the project's RAID log (risks and issues), giving the model additional context for surfacing operationally grounded lessons.

#### Integration Points

Lessons learned surface proactively at four points in the project lifecycle:

- **Dashboard Widget** — The "Lessons & Insights" widget (AI group, opt-in via Customize) displays trending patterns and recent lessons from the knowledge base directly on the dashboard.
- **Project Closeout Prompt** — When a project's status is changed to "completed", a modal prompts the user to trigger an AI analysis to extract and record lessons learned from that project.
- **Risk Creation — Similar Lessons** — In `RiskFormModal`, a collapsible panel auto-appears once the risk/issue title reaches 10+ characters, showing relevant historical lessons from past projects to inform the current entry.
- **Project Kickoff — Lessons from your past projects** — On the Overview tab of projects in "planning" status, one dismissible box (`PastProjectLessonsBox`) lists up to five lessons from projects of the same type, each with its impact (Positive / Negative / Neutral) and source project. No box when there are none. The separate "Lessons from Past Projects" banner that used to show at the top of a newly created project was removed in December 2026.
- **The sample project is never a source of advice** — `findRelevantLessons` (the feed behind the Overview box, `LessonsPanel` in Sprint Planning and the Retrospective Board, the Risk form's Similar Lessons and the `apply_lesson` automation) leaves out lessons whose project is the sample (`projects.is_demo`), and so do Suggested Mitigations (`getApprovedLessons`) and the similar-lessons search (`findSimilarLessons`, also the connector's `/lessons-learned/similar`). The Lessons Learned page still lists them.

#### Severity Classification

Each lesson carries a `severity` field (`low` / `medium` / `high` / `critical`) displayed as a color-coded badge on the lesson card. Severity is set manually in the Add/Edit modal or extracted automatically by AI during closeout analysis. It indicates how significantly the underlying event affected the project and how urgently the lesson should inform future practice.

#### Root Cause

A freeform `root_cause` (TEXT) field captures the underlying cause of the event, separate from the lesson description and recommendation. It is shown on the lesson card beneath the description and is editable via the Add/Edit modal. AI extraction populates it automatically where causality can be inferred.

#### Elevation Workflow

High-impact lessons can be **elevated** to surface them with higher priority across the knowledge base. Elevated lessons are returned first in `findRelevantLessons()` results (ordered `is_elevated DESC, confidence DESC`) and are flagged with a visual indicator on their cards. Elevation is toggled via the **Elevate** button on the lesson card.

A **PMO Report** section on the Lessons Learned page (collapsible) aggregates elevated and high/critical-severity lessons across projects into a single executive view for portfolio-level review.

#### Proactive Surfacing — Sprint Planning and Retrospectives

In addition to risk creation and project kickoff, lessons now surface in two agile contexts:

- **Sprint Planning** — A collapsible amber **LessonsPanel** appears in the Sprint Planning panel, pre-filtered to `category=schedule` lessons. It surfaces relevant past lessons so the team can account for known patterns before committing sprint scope.
- **Retrospective Board** — The same LessonsPanel appears on the Retrospective Board, pre-filtered to `category=quality` lessons, so retrospective discussions are grounded in the organization's accumulated experience.

#### API Endpoints (Lessons Lifecycle)

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/api/v1/lessons-learned/:id/status` | Advance or revert lesson status (review workflow) |
| POST | `/api/v1/lessons-learned/:id/applied` | Increment applied count when a suggestion is used |
| PATCH | `/api/v1/lessons-learned/:id/effectiveness` | Set effectiveness rating (0–100) |
| PATCH | `/api/v1/lessons-learned/:id/elevate` | Toggle elevation flag on a lesson |
| GET | `/api/v1/lessons-learned/report` | PMO report — elevated and high/critical lessons across projects |

### Task Prioritization

The `TaskPrioritizationService` ranks tasks without AI (critical path, delays, dependents, float). The project's PM can press **Refine with AI** to have the AI refine the top 40 tasks (AI plan; reused for 30 minutes). Opening the panel never calls the AI.

### Predictive Intelligence

The `predictiveIntelligence` module provides AI-driven assessments:

- **Project health scoring**: overall health grade with contributing factors
- **Risk assessment**: identified risks with probability, impact, and mitigation strategies
- **Budget forecasting**: AI-adjusted budget projections considering trends and project context
- **Dashboard predictions**: aggregated portfolio-level predictions

**AI only when asked (Oct 2026):** opening Insights → AI Predictions makes no AI call. Risk Assessment, Weather Impact and Budget Forecast show the rules' answer (or an AI answer already worked out for the project in the last 30 minutes), and a banner at the top says which source each one shows ("AI answer from 14:32" or worked out by rules) and offers **Ask AI** — pressing it asks the AI for all three. Weather never asks the AI when the project has no outdoor work left. The Portfolio Intelligence panel on the dashboard never asks the AI by itself (since 2026-10-11): its health, risk and budget numbers are worked out by rules and kept up to date, and the AI highlights are written only when you click **Get AI highlights** / **Refresh AI highlights** (at most every 10 minutes). When your projects have changed since, the panel says so. Plans without AI and the support view see the numbers without the button (the server also refuses AI to them). Standup summary Refresh writes a new summary at most once every 10 minutes per person and project.

### Task Slip Prediction

The `predictTaskSlips()` method analyzes individual tasks to predict which are likely to slip, using deterministic scoring:

- **Overdue factor** (40%): Days past due relative to task duration
- **Progress gap** (30%): Actual vs expected progress based on elapsed time
- **Dependency factor** (20%): Incomplete predecessor count
- **Duration factor** (10%): Longer tasks carry higher inherent risk

Returns the top 20 at-risk tasks with slip probability, severity, reasons, and suggested actions. Available at `GET /api/v1/predictions/project/:projectId/task-slips`.

### Scope Creep Detector

Deterministic analysis comparing current project state against baselines:

- **Task count delta**: New tasks added since baseline
- **Estimate growth**: Cumulative duration increase across tasks
- **Change request count**: Open change requests
- **Schedule health**: Percentage of tasks on track or ahead

Severity thresholds: critical (10+ new tasks or 20+ days growth), high (5+/10+), medium (3+/5+ or 2+ change requests). Available at `GET /api/v1/predictions/project/:projectId/scope-creep`.

### AI Status Report Generator (DBJ Template Standard)

AI-powered executive status report following the DBJ Template Standard with 8 structured sections. Claude analyzes project data and produces a structured JSON response that is rendered as styled HTML for both the UI modal and email delivery.

**Outbound mail is treated differently from internal mail.** Report recipients are free-text email addresses (`z.array(z.string().email())`), so they are routinely the consultant's *client* — and on the consultant tiers a client never has a login, by design: they receive information rather than using the product. Status and RAID report emails therefore use `EmailService.wrapClientHtml()` rather than the ordinary `wrapHtml()`:

- **No route into the app.** The ordinary wrapper ends with an "Open Dashboard" button; for an external recipient that is a button to a login page for a product they have never heard of, which makes the consultant look careless in front of their own customer. Pinned by a test asserting the html contains no `/dashboard`, `/login` or `/pricing`.
- **The consultancy is named** (`senderName`), resolved from `organizations.name` for the sending user.
- **A portal link is offered when one exists** (`portalUrl`) — the only link a client can open without an account. `clientReportContext()` (`src/server/utils/clientReportContext.ts`) resolves both, skipping portal links that are inactive or expired, and swallows every failure: a missing sender name is a smaller problem than an unsent report.

This wrapper is also where per-org branding will attach if BR2 is ever built — it is already the one client-facing template.

**Report Format (8 Sections):**

1. **Header Metadata** — Auto-incrementing report number (SR-001, SR-002, …), reporting period (last 14 days with start/end dates), prepared-by name, and generation date. Report numbers are sequential per project.

2. **Executive Summary** — AI-generated paragraph summarizing overall project health, key concerns, and outlook for the reporting period.

3. **Overall Status (RAG Traffic Light Dashboard)** — Table with 7 dimensions, each showing previous status, current RAG status (🟢 Green / 🟡 Amber / 🔴 Red), trend arrow (↑ Improving / → Stable / ↓ Declining), and comments:
   - **Overall Status** — Rollup row showing the worst RAG across all other dimensions
   - Schedule
   - Budget
   - Resources
   - Risks
   - Scope / Change Control
   - **Governance & Stakeholders** — New dimension assessing stakeholder engagement and governance health
   - Quality

4. **Milestone Status** — Table of project milestones (sourced from tasks where `is_milestone = true`) showing milestone name, baseline date, forecast/actual date, and RAG status. Provides at-a-glance tracking of key deliverable dates.

5. **Achievements This Period** — Summary of tasks completed within the last 14 days, automatically gathered from task completion data. Shows what was delivered during the reporting period.

6. **Planned Activities Next Period** — Upcoming tasks due within the next 14 days, sourced from the project schedule. Shows what is planned for the coming period.

7. **For Management Attention** — Critical and high-severity RAID items requiring leadership action, sourced from open RAID items. Each item includes an impact-if-delayed consequence statement to convey urgency.

8. **Change Control** — Active change requests sourced from the `change_requests` table. This section is entirely data-driven (no AI generation) and shows request title, status, priority, and impact.

**RAG Thresholds (configurable):**
- Schedule: Green = <5% tasks overdue, Amber = 5–15%, Red = >15%
- Budget: Green = <90% spent vs progress, Amber = 90–100%, Red = >100%
- Resources: Green = 0 overallocated, Amber = 1–2, Red = 3+
- Risks: Green = 0 high/critical, Amber = 1–2 high, Red = 3+ or any critical
- Scope: Green = 0 change requests, Amber = 1–2 pending, Red = 3+ or unapproved growth
- Quality: Green = <5% tasks missing data, Amber = 5–15%, Red = >15%
- Governance & Stakeholders: AI-assessed based on stakeholder engagement signals and governance activity

**Overall Status Rollup:** The Overall Status row automatically reflects the worst RAG across all individual dimensions. If any dimension is Red, Overall Status is Red. If none are Red but any are Amber, Overall Status is Amber. All Green means Overall Status is Green.

**Trend Computation:** Compares current RAG status against the previous report (stored in `ai_conversations` with `context_type = 'status-report'`). If current is better than previous → improving (↑), same → stable (→), worse → declining (↓).

**Data Sources:** All sections use existing project data — no new database tables are required. Milestones come from tasks with `is_milestone = true`. Achievements and planned activities come from task completion/due dates within the 7-day windows. Management attention items come from open RAID items with critical/high severity. Change control data comes from the `change_requests` table.

**Edit Before Sending:**

Click the **Edit** button in the Report tab to enter inline editing mode. All sections become editable:
- Executive summary text
- RAG status dropdowns (green/amber/red) for each dimension with commentary fields
- Milestone comments
- Achievement and planned activity bullet items (add/remove/reorder)
- Management attention items and change control rows

Click **Save** to re-render the report with your edits (calls `POST /status-reports/render`). Click **Cancel** to discard changes and revert to the original. Edits apply to the displayed report, the emailed version, and exports — what you see is what gets sent.

**Export Formats:**

- **HTML** — Download the styled report as a `.html` file (client-side, no server call)
- **PDF** — Export via the PDF button. Uses `html2pdf.js` client-side rendering with A4 format, 2x scale for crisp text
- **Word (.docx)** — Export via the Word button. The server builds a native Word document using the `docx` package with full styling:
  - Navy (#283480) header rows on all tables
  - RAG cells with proper background colors (green #A8D5A2, amber #FFD966, red #FF9B9B)
  - Calibri font throughout, matching the DBJ template
  - Full-width tables with percentage column widths
  - Section headings kept with their content across page breaks (`keepNext`)
  - Table header rows repeat on multi-page tables (`tableHeader`)

**API Endpoints:**
- `POST /api/v1/status-reports/generate` — Generate a status report for a project, optionally email it to recipients
- `POST /api/v1/status-reports/render` — Re-render HTML from edited structured report data
- `POST /api/v1/status-reports/export/docx` — Export structured report data as a Word (.docx) file
- `POST /api/v1/status-reports/email` — Email the displayed HTML report (including edits) to specified recipients
- `POST /api/v1/status-reports/schedule` — Create a recurring schedule (daily/weekly/monthly) with recipient list
- `GET /api/v1/status-reports/schedules/:projectId` — List active schedules for a project
- `DELETE /api/v1/status-reports/schedule/:id` — Delete a schedule (owner or admin only)

**MCP Tool:** `generate-status-report` — Available to project_manager, scrum_master, pmo, ba, and admin roles.

**Trial User Experience (October 2026):** Trial users get the real report for their project. Only when the project has no tasks yet does the endpoint return an example report with `sample: true`: an amber "Example — not your project's data" note appears above it, it is rendered at reduced opacity (80%), and Email, Schedule and Download are locked because it is not their data. Paid users with an empty project get the normal (empty) report.

**Feature Gating:** Full AI report generation requires a paid tier (consultant/sme/enterprise). AI generation requires `AI_ENABLED=true`; falls back to all-amber template when disabled. Email delivery requires `RESEND_API_KEY`.

### Strategic Risk Analysis (Risk Scan)

On-demand structural risk analysis that examines a project's schedule, milestones, dependencies, resources, and budget to identify risks that may not be visible from individual task views. The analysis uses a hybrid approach: five algorithmic detectors run first to surface data-driven findings, then (for paid tiers with AI enabled) Claude polishes the risk statements and adds cross-category insights.

**How to Use:**

Navigate to the **Reports** page, select a project, and click the **Strategic Risk Scan** tile in the Schedule & Risk category. The scan runs in the background using the same WebSocket pattern as the Status Report — a progress indicator displays while the analysis completes, and the finished report is delivered via WebSocket (`risk_scan_ready`).

**Five Detector Categories:**

1. **Schedule Risk** — Identifies tasks overdue or at risk of slipping, schedule compression (too many tasks in too few days), and critical path vulnerability. Severity thresholds: critical (>20% tasks overdue), high (>10%), medium (>5%).

2. **Resource Risk** — Detects over-allocated resources, single points of failure (one person assigned to many critical tasks), and skill coverage gaps. Severity thresholds: critical (3+ over-allocated resources), high (2), medium (1).

3. **Dependency Risk** — Finds long dependency chains (high cascade risk), circular dependency patterns, and tasks with excessive predecessors. Severity thresholds: critical (chain depth >8), high (>5), medium (>3).

4. **Milestone Risk** — Evaluates milestone clustering (too many milestones in a narrow window), milestones without supporting tasks, and milestones on the critical path with insufficient float. Severity thresholds: critical (3+ milestones at risk), high (2), medium (1).

5. **Budget Risk** — Analyzes burn rate vs. progress, cost overrun trajectories, and unfunded remaining work. Severity thresholds: critical (>120% cost performance index deviation), high (>110%), medium (>100%).

**AI Enhancement (Optional):**

When AI is enabled and the user's plan includes AI (the free trial, Consultant Pro, Team or Enterprise), Claude reviews the algorithmic findings to:
- Refine risk descriptions with project-specific context
- Identify cross-category compound risks (e.g., a resource bottleneck on a critical-path milestone)
- Prioritize findings by overall project impact

When AI is disabled or the plan has no AI, the algorithmic findings are presented as-is.

**Export Formats:**

- **PDF** — Download the risk analysis as a PDF document (client-side rendering, A4 format)
- **HTML** — Download the styled report as an `.html` file

**No Content Stored:** Risk scan results are generated on demand and not persisted in the database. Run the scan again at any time for a fresh analysis based on current project data.

**Trial User Experience (October 2026):** Trial users get the real scan of their project. Only when the project has no tasks yet does the endpoint return an example scan with `sample: true` (an "Example" badge and an amber "Example — not your project's data" note); no AI tokens are used for it.

**API Endpoint:**
- `POST /api/v1/risk-scan/generate` — Generate a strategic risk analysis for a project

### Anomaly Detection

The `anomalyDetectionService` identifies unusual patterns in project data such as sudden progress drops, budget spikes, or resource utilization anomalies.

### What-If Scenarios

The `whatIfScenarioService` allows users to model hypothetical changes (adding resources, extending deadlines, changing scope) and see projected impacts before committing.

The **What-If Scenario Modeling** panel lives on the Intelligence & Scenarios page (`/scenarios`). It is powered by `POST /api/v1/intelligence/scenarios` and provides a structured UI for running impact analyses without touching live project data.

**UI flow:**

1. **Project selector** — choose the project to model from a dropdown of all accessible projects.
2. **Quick presets** — five one-click preset buttons populate a standard scenario description: "Cut budget by 20%", "Add 30 days", "Lose 2 team members", "Increase scope 25%", "Compress timeline 2 weeks". Presets also set the interactive sliders to matching values.
3. **Scenario description** — free-text field for natural language what-if questions. Presets pre-fill this field; users can also type their own.
4. **Interactive sliders** — four always-visible slider controls (Budget %, Days +/-, Resources +/- (was *Workers*), Scope %), each with an ⓘ (`components/ui/InfoTip`) saying what it changes; Budget is off with "No budget set" when the project has none (`ScenarioSliderPanel budgetSet`) with synced numeric inputs and per-slider reset buttons. Sliders update impact visualizations in real-time as the user drags — no network call needed for the preview. A "Reset All" button clears all sliders to zero.
5. **Live Impact Preview** — appears automatically when any slider is non-zero. Shows four real-time visualizations in a 2×2 grid:
   - **Risk Gauge** — semi-circle arc gauge with green/amber/red zones, a baseline needle, and the projected score. Shows delta from baseline.
   - **Timeline Bar** — horizontal comparison bar showing original vs projected days with color-coded delta.
   - **Budget Bar** — horizontal comparison bar showing original vs projected budget with percentage delta.
   - **Resource Dots** — person icons representing the team. Retained workers are blue, gained workers are green, lost workers are faded red.
6. **Sensitivity Chart** — a line chart below the gauges showing how risk score varies across the full range of the selected parameter (other sliders held constant). Tab buttons switch between Budget, Days, Workers, and Scope. Current slider position is marked with a vertical dashed line and dot.
7. **Enhance with AI** — submits the request for full AI-powered analysis with affected tasks, risks, and recommendations. The deterministic slider preview gives instant feedback; the AI enhancement adds depth.
8. **Results** (`components/scenarios/ScenarioResultView`, shared with the project's More → What-If tab since 21 Oct 2026 — U78; the tab printed the result objects with `JSON.stringify`) — Schedule / Budget / Resources / Risk score cards (before → after), new risks, affected tasks with a High/Medium/Low chip, recommendations. A rules-only result (`aiPowered` false) marks each card *Estimate* with a one-line "How:" (days scaled by your settings, not a Gantt re-plan; Resources +/- changes team size and risk only). A project with no budget shows *No budget set*.

**Architecture:** When a project is selected, the client fetches baseline data and risk coefficients via `GET /api/v1/intelligence/scenarios/baseline/:projectId`. All slider interactions compute locally using these coefficients — zero network latency. The server remains the single source of truth for the coefficient values.

**Results display** (shown after clicking "Enhance with AI"):

- **AI-Enhanced badge** — shown when Claude contributed to the analysis; omitted for deterministic-only results.
- **Confidence score** — percentage confidence in the projected outcome.
- **4 impact cards**: Schedule Impact, Budget Impact, Resource Impact, and Risk Impact. Each card shows the before value, after value, and percentage change with color-coded directionality (red = negative, green = positive).
- **New risks identified** — list of risks that emerge from the scenario.
- **Affected tasks** — tasks impacted by the change, each tagged with a severity badge (High / Medium / Low). Tasks are scored using critical path analysis, float, overdue status, budget relevance, and timeline urgency — the top 8 most impacted tasks are shown.
- **AI recommendations** — actionable mitigations or next steps generated by the analysis.
- **Pin for comparison** — pin up to 3 scenario results, then view a side-by-side comparison table showing schedule, budget, workers, risk score, and confidence across all pinned scenarios.
- **Cross-link actions** — after running a scenario, buttons link to "Run Monte Carlo" (probability analysis on the schedule) and "Create Schedule Scenario" (clone the schedule with the T016 scenario infrastructure).

**Scenario History:**

Each scenario run is automatically persisted to the `scenario_analyses` table (tenant DB, migration T027). A collapsible history panel beneath the results shows all past scenarios for the selected project, ordered newest first. Each history entry displays the scenario text, date, confidence, AI badge, and a mini impact summary (schedule %, budget %, risk score). Users can pin history entries for comparison or delete them.

**API endpoints:**
- `GET /api/v1/intelligence/scenarios/baseline/:projectId` — get project baseline data and risk coefficients for client-side slider calculations.
- `POST /api/v1/intelligence/scenarios` — run a scenario. Fields: `projectId` (required), `scenario` (string), `parameters` (optional: `budgetChangePct`, `daysExtension`, `workerChange`, `scopeChangePct`).
- `GET /api/v1/intelligence/scenarios/history/:projectId` — get saved scenarios for a project.
- `DELETE /api/v1/intelligence/scenarios/:id` — delete a saved scenario.

**Project-type awareness:** The analysis uses different risk coefficients for construction, IT, and consulting projects. Construction projects get higher schedule risk multipliers; IT projects get higher scope risk multipliers.

**Smart affected tasks:** Tasks are scored using critical path membership (30 pts), low float (10-20 pts), budget relevance, timeline urgency, scope sensitivity, and overdue status (25 pts). The top 8 tasks are returned with context-aware impact descriptions.

**Actual resource counts:** Worker counts are derived from `task_assignments` (distinct resources assigned to active tasks), falling back to `COUNT(DISTINCT assigned_to)` from the tasks table if no assignments exist.

**Trial users (October 2026):** Scenarios run on the trial user's real project. Only when the project has no tasks yet is an example result returned (`sample: true`), shown under an amber "Example — not your project's data" note; no AI tokens are used for it.

### Cross-Project Intelligence

The `crossProjectIntelligenceService` analyzes patterns across the entire portfolio to surface systemic risks, resource conflicts, and optimization opportunities.

**Trial User Experience (October 2026):** Portfolio Intelligence (`GET /api/v1/intelligence/cross-project`), Anomaly Detection (`GET /api/v1/intelligence/anomalies`) and What-If Scenarios (`POST /api/v1/intelligence/scenarios`) all run on the trial user's real projects. An example (`sample: true`, amber "Example — not your project's data" note) is returned only when there is nothing to analyse: no projects for portfolio and anomalies, or a project with no tasks for scenarios. Paid users in the same situation get the normal empty result.

### Mjuzi Chat

**AI cost control for the owner (C1–C3, Oct 2026):** `organizations.ai_allowance_override` (+`_by`, `_at`; migration 141) — a per-seat company's pooled monthly AI tokens, set from Admin → Tenants → AI allowance (`PATCH /admin/tenants/:id { aiAllowanceOverride }`, per-seat companies only, null resets); `AIBudgetService.getBudget` uses it before seats × per-seat. `GET /admin/ai-usage/companies` (`AIUsageReportService.buildCompanyUsageReport`) feeds Admin → AI usage → By company: per-company tokens, estimated $, allowance (`allowancesFor`: company / plan / per-person), status, unattributed buckets and top features with a far-above-normal mark. `AlertService.checkAISpendSpike` emails ALERT_EMAIL when a feature or company spends ≥ `AI_SPIKE_MIN_USD` and ≥ `AI_SPIKE_FACTOR` × its 14-day daily average (hourly check, once a day per item, Redis keys `ai:spike:*`, marked as told only after the email really went out). A per-seat company's used-% counts active members like the limit; a company billed per person shows a combined figure only; an allowance of 0 pauses AI (the dialog asks twice); changes go to the audit ledger (`org.ai_allowance.set`, `user.ai_allowance.set`). Migration 141 also adds `idx_ai_usage_feature_created`.

**Plan edits (Oct 2026, M1/M7):** `split_task` replaces create_task + delete_task for a split — the FIRST part is the original task (renamed, shortened; dates, assignee, baseline and History stay, nothing is deleted); parts 2–n are created with `afterTaskId` in the original's phase and chain FS; finish-to-start / finish-to-finish followers are repointed to the last part (start-linked ones stay on the first); `scheduleRecomputeService.recompute(onlyFrom: [original])` re-flows dates; refused for phases, milestones and tasks that have started; a failed step restores the followers' links, deletes the made parts and restores the original's name/length (and says so if an undo step fails). `list_tasks` returns `row` (the schedule screen's number, `utils/scheduleRowNumbers`), `isPhase` and `predecessorRows`. `set_dependency` refuses a phase row as predecessor, re-flows dates from the linked task (`scheduleRecomputeService.recompute(onlyFrom: [taskId], reason: 'link_added')`, as the app's link routes do; a failed re-flow does not undo the link) and returns a WARNING when the predecessor's row is below the task's. `split_task` also shortens the original's finish to its new length in working days. `aiChatService` refuses a 4th `set_dependency`/`remove_dependency` in one message (`MAX_LINK_CHANGES_PER_MESSAGE`) so Mjuzi must list the links and ask. Chat history sent with each message: the last 12 messages, all but the newest exchange cut to 2,000 characters (`CHAT_HISTORY_MESSAGES` / `CHAT_HISTORY_CHARS` in `aiChatService`, A4); the panel reads a reply aloud only if it arrived live (`arrivedLiveRef`), so a conversation opened from History stays silent. `get_dependency_chain` also returns `directPredecessors` / `directSuccessors`, so "what depends on X" names direct links only (prompt 3.2.0 makes Mjuzi look links up rather than answer from memory). The Mjuzi prompt (3.1.0 and later) tells it to re-list before acting on a number, never agree a task is deleted without looking, and read back voice numbers that match no row. `indent_tasks` (prompt 3.3.0) moves existing tasks under a heading (indent = under the row above the first task named, outdent = up one level, or a named heading): `ChangeHistoryService.reparentTasksWithHistory` reads the plan FOR UPDATE, refuses loops, milestone parents and outlines deeper than the 10 levels the roll-up climbs, writes `parent_task_id` only and records one `bulk_update` History line whose Undo puts the tasks back and a task that became a heading back as it was (the Gantt's bulk Tab path records the same). `planMoves` (`indentPlan.ts`) also refuses a heading a moved task is linked to. More than 3 moves return `needsConfirmation` with a `proposalKey`; the chat accepts `userConfirmed` only when the previous Mjuzi message of that chat stored the same key (`approvedMoves`), and one confirmed call per message.

**Typed commands (A1b, Oct 2026):** `aiChatService.sendMessage` first runs the message through `parseChatCommand` (`services/chatCommands/`). A message that is exactly `delete task N`, `rename N to "…"`, `link A to B` (A is the predecessor of B), `unlink A from B`, `task N status|priority|progress|start|end …`, `add task "…" [N days]`, `help` (or the Confirm button's `confirm delete <taskId>`) is done by `runChatCommand` — no Claude call, so it works with AI off or the allowance used up. Anything else goes to Claude as before. Rows are `computeScheduleRowNumbers` of the plan in `context.scheduleId` (the plan open on the Schedule tab, `uiStore.openScheduleId`), else the project's only plan; several plans and none open is refused in words. Each command runs the same executor tool Mjuzi uses (`delete_task`, `update_task`, `reschedule_task`, `set_dependency`, `remove_dependency`, `create_task`), so policy, project rights (Manager/Owner) and audit are unchanged. Delete answers first with a `typed_command` result carrying `pending.taskId`; the panel's Confirm sends `confirm delete <taskId>` (checked to belong to the chat's project). Edits record one `bulk_update` Schedule History entry (task's old values, old links for link/unlink, old dates of tasks that moved to follow) and add is `bulk_create`; the reply's `undo` points at it and the panel's Undo calls the normal History undo (latest change only). A value the app can't read (`task 5 status banana`) is answered in words, still free. The reply is marked by one `typed_command` action (`data.typed`) which the panel shows as **Done by the app · no AI cost**; a Claude reply shows **Asked Claude · uses credits** (live replies only).

**Mjuzi** is the AI project assistant, available as a slide-out chat panel on every page. The `aiChatService` provides a conversational interface where users can ask open-ended questions about their projects and receive AI-generated responses grounded in actual project data.

All Mjuzi-related surfaces are grouped under a **”Mjuzi AI”** section in the sidebar:
- **AI Query** (previously “Ask AI”) — natural language query interface at `/query` (API `POST /api/v1/nl-query`)
- **AI Proposals** (previously “Agent”) — agentic proposal review at `/agent`
- The chat panel header reads **”Mjuzi AI Chat”** (previously “AI Assistant — Powered by Claude”)

**Key features:**
- **Persistent conversations** — chat history is stored in the database (`chat_conversations` + `chat_messages` tables) and survives server restarts. Users can browse, switch between, and resume past conversations from the history panel.
- **Agent memory integration** — Mjuzi injects recent agent scan findings (via `InterAgentQueryService`; none on production, where the nightly scan is switched off — it runs on staging), prior conversation context, and its own project-specific memories into the system prompt, enabling more informed and contextual responses.
- **Action memory** — when Mjuzi executes tools (create task, update project, etc.), it stores a memory of the action via `AgentMemoryService` for future reference.
- **Self-learning** — Mjuzi learns from conversations in two ways:
  - **User preferences**: when a user states an ongoing preference (e.g. “keep responses brief”, “always show budget numbers”), Mjuzi stores it via `remember_user_preference` and applies it to all future responses for that user.
  - **Correction memory**: when a user corrects a factual error (e.g. “the budget is $50K, not $30K”), Mjuzi stores the correction via `remember_correction` and avoids repeating the mistake. Project-specific corrections are scoped to that project; general corrections apply across all conversations.
- **Voice input** (browser Speech Recognition): users can click the mic, speak their message, and the transcript is sent as a normal chat message. Optional **text-to-speech** (“Speak replies”) reads the assistant’s replies aloud when enabled. Markdown symbols are stripped before speaking; when a spoken reply ends with a question the mic opens automatically after speech finishes (not while the user is typing, a reply is loading, or voice is off); a **Stop talking** button, the mic button, typing or sending silences the voice.
- **Conversation history UI** — History button and New Conversation button in the chat panel header. Click any past conversation to reload it.
- **Live UI sync** — When Mjuzi creates, updates, or deletes tasks (or modifies projects, dependencies, etc.), the schedule views (Gantt, Table, Kanban) automatically refresh via React Query cache invalidation. No manual page reload needed.
- **Task highlight on creation** — When Mjuzi creates a task, the new task is automatically selected, scrolled into view, and highlighted with a yellow flash for 3 seconds so the user can immediately see where it was placed.
- **Delete cleanup** — When Mjuzi deletes a task that is currently selected, the selection is automatically cleared to prevent stale UI state.
- **Tenant-scoped conversations** — Chat conversations are stored in the tenant database (not the shared control plane), ensuring proper multi-tenant data isolation.
- **Context engineering** — four pillars of AI context customization:
  - **Hierarchical config**: org, project, and user-level AI instructions (custom system prompts, response style, forbidden topics, domain glossary, project methodology, AI temperature). User overrides project overrides org, unless locked by an admin.
  - **Versioned memory**: all AI memories have version numbers and hash-based optimistic locking. Edit, rollback, and audit trail via Memory Browser in Settings > AI Context — Kovarti admin only since 2026-10-08 (memory is one table for every company).
  - **Dreaming** — *switched off 2026-09-30.* It analysed users' AI conversations across the platform (nightly) to propose memory changes. The platform doesn't read customers' conversations: `DreamingService.triggerRun` refuses, `/api/v1/dreaming/*` answers 410, the nightly schedule and the admin tab are gone. Any future version must work per company, with consent, inside the company's own database.
  - **Skill catalog**: progressive disclosure of agent capabilities. Front-matter summaries are always in context; detailed procedures loaded on-demand.
- **PM Methodology Expertise** — Mjuzi's system prompt includes explicit knowledge of major PM methodologies. PMs can ask "how do I..." methodology questions and receive practical, experience-level guidance:
  - **PMBOK** — all 10 knowledge areas (scope, schedule, cost, quality, resource, communications, risk, procurement, stakeholder, integration) and all 5 process groups (initiating, planning, executing, monitoring & controlling, closing)
  - **PRINCE2** — themes, principles, processes, and tailoring guidance
  - **Agile frameworks** — Scrum (ceremonies, roles, artifacts), Kanban (WIP limits, flow metrics), SAFe (PI planning, ART structure), XP (TDD, pair programming, continuous integration)
  - **Lean** — value stream mapping, waste elimination, continuous improvement (Kaizen)
  - **Critical Chain** — buffer management, resource constraints, drum-buffer-rope
  - **Hybrid approaches** — blending waterfall and agile for regulated or complex environments
  - **Core techniques** — earned value management, risk registers, WBS decomposition, stakeholder analysis, critical path method, resource leveling, Monte Carlo simulation
  - Mjuzi explains concepts at any level — beginner overview through advanced practitioner depth — based on how the question is framed.
- **Knowledge Base search** — Mjuzi has a `search_knowledge_base` tool that searches embedded product documentation via RAG (Retrieval-Augmented Generation). When users ask how-to questions ("how do I create a subtask?", "where is the Gantt chart?"), Mjuzi searches the indexed documentation instead of guessing. Documentation from USER_GUIDE.md, PRODUCT_MANUAL.md, WORLD_CLASS_FEATURES.md, ADMIN_MANUAL.md, and AI_DESIGN_FEATURES.md is chunked by section heading (max 800 words per chunk to stay within OpenAI's 8192-token embedding limit), embedded via OpenAI text-embedding-3-small, and stored in the `knowledge_base_chunks` table with vector embeddings in the `embeddings` table. Admins can trigger a reindex via `POST /api/v1/admin/knowledge-base/reindex` after doc changes.

### AI Reports

The `aiReportService` generates narrative project reports using AI, summarizing status, risks, and recommendations in natural language.

- **Background generation** — AI reports (risk-assessment, budget-forecast, resource-utilization) are generated asynchronously. The API returns a `jobId` immediately, and the completed report is delivered via WebSocket (`ai_report_ready` / `ai_report_failed`). This prevents Nginx 502 timeouts on long-running AI calls.
- **Styled HTML output** — AI report markdown is rendered to styled HTML matching the status report theme (navy #283480 headers, Calibri font, alternating-row tables). The `renderAIReportHtml()` utility in `src/server/utils/aiReportRenderer.ts` handles conversion via `marked`.

### Proactive Alerts

The `proactiveAlertService` works out alerts from current project metrics when they are asked for (`GET /api/v1/alerts`, e.g. by the dashboard) — schedule slip, budget overrun, resource over-allocation. It is not a background monitor.

### Agent Proposals UI

The `/agent` page (`AgentProposalsPage`, sidebar **AI Proposals**) lets the proposal's project Manager/Owner review, approve/reject, execute, rollback, and rate agentic proposals (Oct 2026 — Execute/Rollback used to need the platform admin role). The page uses **"Load More" pagination** so only an initial batch of proposals is rendered at startup; clicking "Load More" appends the next batch, keeping the page responsive for teams with a large proposal history.

---

## 14. Reporting

### Custom Report Builder

The `ReportBuilderService` provides a configurable report engine:

- **Report templates**: saved configurations with named sections, sharable across users
- **Section types**: KPI cards, tables, bar charts, line charts, pie charts
- **8 data sources**: projects, tasks, time entries, budgets, resources, RAID items, meetings, actions (RAID) — the `action_items` source reads `project_risks` where `type = 'action'` (title → description, owner → assignee_name, severity → priority, plus `meeting`), so saved reports keep working
- **Filters**: date range, project, status
- **Group-by**: aggregate data by any dimension including computed temporal groupings (week, month via SQL `DATE_FORMAT`); the `groupBy` parameter is validated against an allowlist to prevent SQL injection. Client-side aliases (`project` → `project_id`, `assignee` → `assigned_to`) are resolved server-side.
- **Column selection**: table sections support picking specific columns to display; columns are validated against a per-table allowlist to prevent SQL injection. When no columns are selected, all columns are shown.
- **Export formats**: CSV, Excel (HTML-table `.xls` format natively opened by Excel/LibreOffice), and PDF (browser print)

**Recent fixes:**
- KPI, chart, and table sections now receive correctly shaped data objects, resolving blank section renders in the report preview.
- Regular users can delete their own report templates (previously required admin role).
- The Report Designer correctly persists all configured sections when updating an existing template.

**Report Builder in plain words (2026-10-20, approved mock https://claude.ai/artifact/5UUmYUEJesdXfuhx8V1B5m):** `POST /api/v1/report-builder/draft {request, current?}` → `{draft: {sections, notDone}}`, one AI call (`services/reportBuilder/reportFromWords.ts`, feature `report-from-words`). The AI chooses sections only from the builder's own parts (`services/reportBuilder/reportSections.ts`: the section zod schema, now shared with the save routes, and the group-by choices the designer offers); each section is re-checked — unknown parts, groupings or a project the person can't read are dropped and named in `notDone`; at most 12. It never writes SQL; the request is passed as `<user-data>`. `POST /preview {sections}` runs unsaved sections through `generateSections` (the same code a saved template runs) limited by `readableProjectIds`. Both need the Report Builder roles (admin, executive, project_manager, pmo — 403 otherwise), `reports`; `/draft` also `ai_assistant`; budget, prompt-size and AI-down refusals return their own message. Nothing is saved until the PM saves from the draft (`createReportTemplate`). Data gaps closed with it: `filters.overdue` (tasks: `COALESCE(due_date, end_date) < today`, not completed/cancelled, not summary rows — as the dashboard judges late; action items: due before today and not in `raidReview/rules.CLOSED_STATUSES`), tasks grouped by `assignee`/`assigned_to` and the table's `assigned_to` column show the person's name (resource by id, else by linked user, never a bare id — the Daily Briefing's rule), time entries grouped by `resource` show the person (resource or account name; they hold `user_id` — this grouping used to fail on a missing column) and charts/grouped tables of time add up `hours` instead of counting entries, a table with `groupBy` returns label + count/hours (+ "Most late (days)" for an overdue list), and `filters.dateStart/dateEnd` (what the designer saves) now apply with the end day inclusive (`< end + 1 day`) — only `dateRange` did. `/preview` refuses a group-by the builder doesn't offer (400). `GET /templates` returns `canDraft` (a report role and `ai_assistant`): the describe box is hidden otherwise. Client: `components/reports/DescribeReport.tsx` above the template list (only when `canDraft`); Edit opens the draft in `ReportDesigner` (`initialSections`), which also gained the **Overdue only** tick box, and closing the designer returns to the draft. Figures are matched to the draft they were asked for (a late answer for an older draft is dropped); Save clears the draft. Removes: nothing.

**Trial User Experience (October 2026):** The Report Builder works fully on the trial: `GET /api/v1/report-builder/templates` returns the user's own templates (an empty list until they make one), and New Report, Edit, Generate and Delete work as on Consultant Pro. The old sample templates are removed.

### Reports Page (Category-Based Layout)

The Reports page provides a unified report catalog organized into 5 collapsible category sections, replacing the previous flat dropdown-based generator. A **persistent project selector** at the top of the page determines which project all reports are generated against.

**Report Categories and Tiles:**

Each category section displays report tiles that can be clicked to generate a report. There are 19 total reports — 6 AI-powered reports and 13 instant (data-driven) reports:

1. **Project Status** — Status Report (AI), RAID Report (data-driven)
2. **Schedule & Risk** — Strategic Risk Scan (AI), Milestone Report (instant), Critical Tasks (instant), Late & Slipping Tasks (instant)
3. **Resources** — Resource Utilization (AI), Resource Overview (instant), Who Does What (instant), Resource Availability (instant), Resource Status (instant), Who Does What When (instant)
4. **Budget & Cost** — Budget Forecast (AI), Risk Assessment (AI), Resource Cost Overview (instant), Cost Overview (instant), Earned Value Summary (instant), Overbudget Resources (instant)
5. **AI Analysis** — all AI-powered report types grouped for visibility

Each tile shows the report name, a brief description, and a badge indicating whether it is an **AI** report or an **Instant** report.

**Instant Reports:**

Instant reports (Milestone Report, Critical Tasks, Late & Slipping Tasks, Resource Overview, Who Does What, Resource Availability, Resource Cost Overview, Overallocated Resources, Cost Overview, Earned Value Summary, Resource Status, Who Does What When, Overbudget Resources) are generated immediately from live project data with no AI involvement and no WebSocket wait. Results are rendered as styled HTML (navy #283480 theme, inline CSS) and displayed in the **InstantReportModal** with PDF and HTML export options.

The three newest instant reports are:

- **Resource Status** (Resources category) — Dashboard overview of resource counts by role and group, utilization distribution buckets (0%, 1–50%, 51–80%, 81–100%, >100%), average utilization percentage, overallocated resource count, and total capacity hours across the project team.
- **Who Does What When** (Resources category) — Time-phased weekly breakdown showing each resource's task assignments by week, hours per task per week, total hours across the reporting window, and capacity per week. Useful for communicating individual workloads to stakeholders.
- **Overbudget Resources** (Budget & Cost category) — Shows only resources where actual cost exceeds planned cost. Displays planned vs. actual hours and costs, variance amount, and variance percentage for each overbudget resource. Resources within budget are excluded.

- **API**: `POST /api/v1/instant-reports/generate` — accepts `{ projectId, reportType }` and returns styled HTML immediately
- **Service**: `InstantReportService` orchestrates data gathering, `instantReportRenderer` produces themed HTML

**AI Reports:**

AI-powered reports (Risk Assessment, Budget Forecast, Resource Utilization) still generate asynchronously in the background. The API returns a `jobId` immediately, and the completed report is delivered via WebSocket (`ai_report_ready` / `ai_report_failed`). This prevents Nginx 502 timeouts on long-running AI calls.

- **Styled HTML output** — AI report markdown is rendered to styled HTML matching the status report theme (navy #283480 headers, Calibri font, alternating-row tables). The `renderAIReportHtml()` utility in `src/server/utils/aiReportRenderer.ts` handles conversion via `marked`.

**See Also Links:**

The Reports page includes "See Also" links to the **EVM Dashboard** and **Monte Carlo Simulation** pages for users who need deeper analytical views.

### Weekly PM review (Oct 2026)

The PM's Friday check, done by Kovarti (playbook: `docs/playbooks/weekly-pm-cycle.md`). Per live project it gathers facts from Kovarti's own numbers — delays (`AutoRescheduleService.detectDelays`, working days), workload in the next two weeks across all projects (`ResourceService.computeWorkload`), EVM (`generateMetricsOnly`, only with a budget and something earned or spent), the Schedule Review score and its change over a week, RAID (high/critical risks without owner or response, overdue open items), change requests pending or in review, timesheets waiting for approval — and picks **at most 5 decisions** (`services/weeklyReview/picker.ts`, pure and unit-tested), red before amber. It also lists what's fine, what makes the picture uncertain (stale tasks, no budget), and a red/amber/green status from the facts. No AI.

- **Not finished this period** (2026-10-31): a read-only list beside the decisions, read live by GET `/projects/:id/weekly-review/not-finished` (tasks that are not summaries/templates, not Completed or Cancelled, planned finish on or before the status date; task, planned finish, stored status - worded Late by the app's usual rule - and owner; first 100, with the true total). It does not change status logic or the cap of 5 decisions.
- **PM-only** (project Manager/Owner; admin/PMO pass). Overview card "Weekly PM review" with **Run my weekly review**; the review opens as a hidden project view (`?tab=weekly-review`); anyone else following a link lands on Overview.
- **Dismiss with a reason** (not a problem / already handled / facts wrong); the problem stays quiet for 28 days unless its size grows.
- **Friday run**: systemd timer `pm-cron@pm-weekly-review` fires hourly Thu–Sat UTC; each company runs in the hour when it is Friday 07:00 in the company's time zone; projects already reviewed by a Friday run in the last 3 days are skipped. One notification per PM (`weekly_pm_review`), linking to the project's review (one project) or the dashboard (several).
- Dashboard **This week's reviews**: the user's managed projects reviewed in the last 7 days, those needing them first.
- **Write the status report** opens the existing status report editor; nothing is sent automatically.
- Not yet: one-click Apply of a suggestion (Team Planner moves etc.) and AI wording — the buttons open the tab where the PM acts.
- Storage: tenant migration T079 (`weekly_reviews`, last 26 runs per project; `weekly_review_responses`). API: `GET /api/v1/projects/:projectId/weekly-review`, `POST …/weekly-review/run`, `POST …/weekly-review/:reviewId/dismiss`, `GET /api/v1/projects/weekly-reviews/mine`.

### RAID Review (Sep 2026)

Deterministic quality check of a project's RAID log (rules v1.0, RR01–RR12, PMI/PRINCE2): response strategy on high risks, due dates on actions, one named owner, wrong type, overdue and stale, issue response, decision record, assumption validation, closure details, duplicates, and a cause–event–effect wording suggestion (not scored). Score 0–100 stored per run (`raid_reviews`); re-runs ~20 s after RAID changes and imports; per-project switch-off of checks (`raid_review_settings`). Propose fixes (change type, set owner, set due date, set response strategy) applied through RiskService with one-step undo (`raid_fix_batches`) — since Oct 2026 only for the project's newest fix batch and only while no RAID item has changed since (409 `not_latest`; no force). New fields on RAID items: `response_strategy` (avoid / mitigate / transfer / accept / escalate) and `closure_reason` (tenant migration T061). API under `/api/v1/projects/:projectId/raid-review`.

### RAID Report (Data-Driven)

The RAID Report is a canned (non-AI) stakeholder report generated from live RAID item data. Available from both the Reports page and the RAID tab toolbar.

- **Filters**: type (Risk/Issue/Action/Decision), severity, owner, category — all optional, defaults to all open items
- **Summary Dashboard**: 4 cards showing open counts with severity breakdowns
- **All Items Table**: unified table sorted by severity (critical first), then days open
- **Overdue Actions**: highlighted section for past-due action items
- **Key Mitigations**: critical/high risks with mitigation plans listed
- **Output**: HTML with inline CSS (email-compatible), preview, download, email, schedule
- **API**: `POST /api/v1/raid-reports/:projectId/generate`, `POST /schedule`, `GET /schedules/:projectId`, `DELETE /schedule/:id`
- **Trial users**: get the real report; an example report (`sample: true`, amber "Example — not your project's data" note, Download/Email/Schedule locked) only when the project has no RAID items yet

### Report History

The Reports page maintains a history of all generated reports (AI reports, Status Reports, RAID Reports, Instant Reports) in a **sortable, paginated table** below the report catalog, with server-side filtering:

- **Tiered type dropdown** — hierarchical filter: All Types → AI Reports (with sub-types: Weekly Status, Risk Assessment, Budget Forecast, Resource Utilization) → Status Reports → RAID Reports. Sub-type filtering uses deterministic title matching on the server.
- **Date range picker** — From/To date inputs for filtering by generation date. Server-side: `created_at >= dateFrom AND created_at < dateTo + 1 day`.
- **Search** — filter by title (applied on Enter or blur)
- **Sortable columns** — click Title or Date column headers to sort ascending/descending
- **Pagination** — 20 reports per page with first/prev/page numbers/next/last controls. Server-side `LIMIT/OFFSET` — only fetches one page at a time.
- **Clear button** — resets all filters (type, search, date range) in one click
- **Delete** — soft-delete individual reports (sets `is_active = FALSE` in control plane DB)
- **Download** — export any report as HTML from the viewer modal
- **Smart rendering** — HTML reports (Status, RAID) render directly, markdown reports (AI) rendered via `marked` + DOMPurify
- **On-demand content loading** — the history list endpoint returns metadata only (title, type, date, project). Full report content is fetched separately via `GET /api/v1/ai-reports/:id` when the user clicks to view a report, reducing bandwidth on the list view.
- **Content retention** — **Status reports are kept permanently** (they are the historical governance record). **AI reports** (weekly status, risk assessment, budget forecast, resource utilization) keep their content for each person's **10 most recent** reports (`RETENTION_REPORT_CONTENT_KEEP`, nightly `DataRetentionService`); older ones keep only their title, since they can be made again from current data. When a report you asked for on the Reports page is ready, it opens there; anywhere else the message says "Find it under Reports › Report History" (UAT U44, 2026-10-19 — before, AI reports stored the title only, so a finished report could never be opened). The history table shows an "EXPIRED" badge next to reports without stored content. Clicking an expired report shows a "Content Expired" message with a **Regenerate** button. RAID reports are lightweight and always retained.
- **API**: `GET /api/v1/ai-reports/history?type=&subType=&search=&dateFrom=&dateTo=&sortBy=&sortOrder=&page=&limit=`, `GET /api/v1/ai-reports/:id`, `DELETE /api/v1/ai-reports/:id`
  - History responses include `contentAvailable: boolean` per report
  - Detail responses include `contentPurged: boolean`

### Portfolio Analytics

**Live projects only (2026-10-03).** `routes/reporting/portfolio.ts` (overview, `/resources`, `/analytics`), `aiContextBuilder.buildPortfolioContext` and NL `aggregate_portfolio_stats` filter `!p.isDemo && !p.archivedAt`. `/resources` computes per-project workload through `utils/mapWithLimit` (3 at a time) — all at once used up the 5-connection DB pool (`Queue limit reached`, 500 on staging with ~70 projects).

The `AnalyticsSummaryService` computes portfolio-level KPIs:

- Total projects by status
- Budget utilization across portfolio
- Resource allocation summary
- Schedule performance overview
- **On Track percentage** — displayed on the dashboard; calculated using actual schedule variance (SPI) and budget variance (CPI/budget ratio) rather than a progress threshold heuristic, so the metric accurately reflects project health

### Portfolio Dashboard

The `/api/v1/reporting/portfolio` endpoint performs server-side aggregation and returns per-project enrichment data alongside the standard project fields:

- `budgetAllocated` / `budgetSpent` — drawn from the project's budget fields
- `progressPercentage` — weighted average of task progress across all project tasks
- `totalTasks` / `completedTasks` — task count summary
- Full task detail array for client-side drill-down

The Portfolio page UI consumes this endpoint and renders a full dashboard:

- **6 KPI cards** at the top: Total Projects, Active, On Track, At Risk, Budget Allocated, Budget Spent
- **Status filter pills** — click to filter the project card grid by status (All, Active, On Hold, Planning, Completed)
- **Portfolio budget progress bar** — aggregate allocated vs. spent across all visible projects
- **Project cards** — each card shows name, status badge, health indicator, progress bar, task completion ratio, budget utilization bar, and a link to the project detail page
- **Dashboard / Timeline / Resources toggle** — switch between the KPI dashboard view, Portfolio Gantt timeline, and portfolio-wide resource view; selection persists within the session

### Portfolio Analytics Panels

The `/api/v1/reporting/portfolio/analytics` endpoint aggregates EVM metrics, burndown data, and health history across all active/planning projects. It uses `generateMetricsOnly()` (no AI call) for speed, processes projects with bounded concurrency (5), and caches results in Redis for 5 minutes per user.

Returns per-project: CPI, SPI, last-8-week CPI/SPI trend arrays, burndown sparkline data (sampled to ~12 points), percent complete, health score + trend direction, budget utilization, and schedule variance.

The Portfolio page renders three analytics sections between the budget overview bar and Health Trends widget:

- **CPI/SPI Comparison Table** — rows per active project with color-coded CPI/SPI values (green ≥1.0, amber 0.85–0.99, red <0.85), SVG sparkline trend lines, and sortable columns
- **Burndown Trends** — mini burndown sparklines per project (ideal gray dashed + actual blue solid), completion percentage, and schedule variance badge (green positive / red negative)
- **Project Comparison Matrix** — fully sortable table comparing Health (colored dot + score), CPI, SPI, Budget %, Progress (with mini bar), Tasks (completed/total), and Status badge. Click any row to navigate to the project detail page

Projects without EVM or schedule data show graceful "—" fallbacks in all panels.

### Portfolio Resources View

The `/api/v1/reporting/portfolio/resources` endpoint aggregates resource utilization across all active projects:

- **KPI cards**: Total Resources, Over-Allocated Count, Avg Utilization, Weekly Cost
- **Cross-project contention table**: resources assigned to 2+ projects with combined utilization > 100%, showing each project and its utilization share
- **Resource utilization table**: all resources sorted by utilization (descending), showing role, cost rate, project count, combined utilization, and project names

---

## 15. Notifications

### In-App Alerts

The `NotificationService` delivers notifications to users with:

- **Severity levels**: critical, high, medium, low
- **Type classification**: task_assigned, task_completed, deadline_approaching, task_comment, member_added, agent_proposal, raid_item, system_alert, mention, and more
- **Entity linking**: link to specific project, schedule, or entity
- **Read/unread tracking**
- **WebSocket delivery**: real-time push via the `WebSocketService`
- **Bulk mark-as-read**

### RAID notifications (Sep 2026, PMI-aligned)

`RiskService.notifyOnUpdate` → `meaningfulChanges(existing, data)` over status, severity, dueDate, ownerId/ownerResourceId, mitigationPlan, responsePlan, probability, impact, title, description, triggerCondition. Recipients: project owner/manager members + the item's `ownerId`, minus the changer; the new owner gets "assigned to you" instead. Severity of the notification: escalation to high/critical → high/critical; cancelled/reversed → high; other status change → medium; other edits → low. One merged notification per person. Resource-only owners (`ownerResourceId`) are emailed via `emailResourceOwner` on creation-with-owner, reassignment and escalation when `resources.email` is set. Team digest: `DailyBriefingService` `raidChanges` (from `raid_activity_log`, last 24 h, severity → high/critical or status → closed/resolved/mitigated/cancelled/reversed/completed, latest per item, member-scoped, non-archived) shown in the project's "Risks, issues & actions" section of the Morning Briefing. Sponsor escalation: see the next section (built October 2026).

### Project sponsor and RAID escalation (Oct 2026)

T074: `projects.sponsor_user_id` (a company user) or `projects.sponsor_resource_id` (a person without a login, must have an email); `project_risks.escalated_at`, `escalated_by`, `escalation_prompt_dismissed_at`. `SponsorService` + `routes/collaboration/sponsor.ts` (prefix `/api/v1/projects`): `GET /:projectId/sponsor` (viewer; name only), `GET /:projectId/sponsor/candidates` (manager; active non-guest company users, then non-generic resources with an email, example people excluded), `PUT /:projectId/sponsor` `{userId}|{resourceId}|{}` (manager; a user sponsor is added as project Viewer), `POST /:projectId/risks/:riskId/escalate` `{note}` (manager; 400 "Set a sponsor in the project details first." when none; sets escalated_at/by, adds the RAID update `Escalated to sponsor <name>: "<note>"`, in-app notification to a user sponsor, email to the sponsor's address with a link for users), `POST /:projectId/risks/:riskId/escalation-prompt/dismiss` (manager). **Nothing is automatic** (user's rule): `needsEscalationPrompt` (server and client `SponsorEscalation.tsx`) shows the PM a prompt on open Critical risks/issues not yet escalated or dismissed. The sample project is read-only (403). UI: Edit project → Sponsor; RAID item details → prompt / Escalate to sponsor… / tag.

### Schedule History (group changes with Undo)

**Workflow triggers by notice (2026-10-03, code health step 1E).** Task create/update, project budget-spend and status changes, and agent proposal created/executed post notices (`taskChanged`, `projectChanged`, `proposalEvent` in `services/domainEvents.ts`); `services/domainListeners.ts` hands them to `dagWorkflowService.evaluateTaskChange / evaluateProjectChange / evaluateProposalEvent` — fire-and-forget, as before. The project, schedule and agent code no longer import the workflow engine (guarded in `domainEvents.test.ts`).

**Undo handlers (2026-10-03, code health step 1D).** Review fixes, resource replace and Team Planner moves hand History their own undo at startup (`registerUndoHandler` in `services/domainListeners.ts`, called by `index.ts` and `scripts/runCronJob.ts`). If a process ever ran without that wiring, Undo for those kinds answers "This change can't be undone right now" and nothing is marked undone.

Tenant table `change_batches` (T056): one row per group change — `kind` (`link`, `bulk_update`, `bulk_status`, `bulk_create`, `review_fix`, `ai_reschedule`, `group`, `calendar`, `reassign`, `planner_move`, `bulk_delete`, `import`), plain-English `summary`, `actor_id` + `source` (`web`/`mcp`, from the request context, so Claude-via-connector changes are attributed), `task_ids` touched, `undo_payload`, `ref` (review-fix proposal / reschedule proposal id), `status` `applied|undone`. Written by `ChangeHistoryService.record()` (best-effort: never fails the change) from `POST /schedules/:id/dependencies/bulk`, `POST|PUT /bulk/tasks`, `PUT /bulk/tasks/status` (previous values read first — the raw-SQL bulk routes kept no audit before), `ScheduleFixProposerService.apply`, `AutoRescheduleService.acceptProposal` (dates read at accept time).

API: `GET /schedules/:scheduleId/changes` (viewer, last 30 days, ≤100; each entry carries `details` — plain before → after lines recorded with the change, column `details` T065 — and `undoable`) and `POST /schedules/:scheduleId/changes/:changeId/undo` (manager). **Since 2026-10-01 History is a record: only the newest change on the plan can be undone, and only while no task in the plan has been updated more than 5 s after it** (`NotLatestChangeError` → 409 `not_latest`); the old `force` / "Undo anyway" path is gone. The Schedule Review panel's own Undo applies the same rule (`assertLatestByRef`). Undo per kind: remove links + `restoreTaskDates`; write back previous column values (whitelisted columns, tenant-safe `queryOn` in a transaction); delete created tasks; `scheduleFixProposerService.undo`; restore dates. Undoing a review fix from its own panel marks the History row undone (`markUndoneByRef`). Each undo is audited as `change.undo`.

**Bulk delete and import (2026-10-03).** `DELETE /bulk/tasks` now copies, inside its own transaction and before deleting (`snapshotTasksForDelete`, tasks `FOR UPDATE`), the task rows (`SELECT *`), `task_dependencies` at either end, `resource_assignments`, `task_assignments`, `task_comments`, `task_activities` and the successors' legacy `dependency*` columns, then records kind `bulk_delete` ("Deleted 3 tasks: Design, Build and 1 more") and returns `{ deleted, changeId }`. Undo re-inserts in one transaction (`queryOn` only) under the ORIGINAL ids — tables without an FK to tasks (time entries, checklists, custom field values, attachments, baseline_tasks…) reconnect by themselves; columns are intersected with `information_schema` (generated columns skipped); links only where both ends exist, bookings/assignments only where the resource exists; refused (`ChangeStateError`) if any id exists again; parent roll-ups recomputed afterwards. Dates are restored verbatim, so bookings need no `moveBookingsWithTasks`. `POST /schedules/:id/import` and `/import-structured` (optional `fileName`) record kind `import` after the roll-ups, baseline and review run, with `{ createdIds, resourceIds (from resolveAssigneeResources), baselineId, links }`, and return `changeId`; undo deletes the tasks (FK cascade takes links/bookings), the baseline, and created resources only when unedited since and unreferenced by `tasks.assigned_to` or any `*resource_id` column in the tenant. A copy over 5 MB (`MAX_UNDO_BYTES`) is not kept: the change is recorded with "(too large to undo from History)" and `undoable: false`.
**Single-task delete (2026-10-03).** `DELETE /schedules/:id/tasks/:taskId` (task form Delete, Gantt menu when no bulk handler, MCP `delete-task`) and the assistant's `delete_task` action call `ChangeHistoryService.deleteTaskWithHistory` (which runs `ScheduleService.removeTask` with History's copy step — moved there in code-health step 1D so the schedule code no longer calls History), which runs the same `deleteTasksKeepingCopy` helper as `DELETE /bulk/tasks` (copy `FOR UPDATE` → clear legacy `dependency` columns → delete → stamp schedule, all on the transaction connection via `queryOn`), keeps the route's events (WebSocket `task_deleted`, `task.deleted` webhook and automation trigger, `task.delete` audit, review re-run, parent roll-up), then records kind `bulk_delete` ("Deleted 1 task: Build") after the roll-up and returns `{ message, changeId }`. Undo is the bulk-delete restore. Deleting a summary task that has tasks under it (Oct 2026) is confirmed on screen (since 2026-11-19, like Microsoft Project): **Delete heading and N tasks** removes every level below too, links removed, one History entry. The server also takes `children: 'keep'` (the assistant and the Review panel use it). Both go through `deleteTasksKeepingCopy(run, scheduleId, ids, { children: 'keep' | 'delete' })` — `DELETE /bulk/tasks` takes `children` in the body, `DELETE /schedules/:id/tasks/:taskId` takes `?children=`; the default is `keep`, and the response gains `kept`. The copy records `reparented` (`{id, from, to}`), so Undo puts the kept tasks back under the heading — only if they still sit where the delete left them. The assistant's `delete_task` never deletes the tasks under a heading (always `keep`). The client asks through `components/schedule/DeleteTasksModal` (Gantt, Table and the task form — the Kanban has no delete of its own, its cards open the task form; the task form skips its own "Delete?" and lets this one question stand; `utils/deleteSummaryChoice.ts` decides when, counting the whole plan, not just the rows a filter shows); the choice is never remembered. The Schedule Review panel's delete (`onDeleteTasks` = `handleBulkDelete`) always keeps the tasks under a heading (heading only, no question). Heading-and-its-tasks is refused with a plain 400 ("This heading has N tasks under it, too many to delete in one step with Undo.") above 1,000 tasks or when the Undo copy would pass 5 MB, so a cascade is always undoable; the child lookups lock their rows (`FOR UPDATE`) and the parent moves are one `UPDATE … WHERE id IN (…)` per new parent. A single delete with `?children=delete` announces every task that went (WebSocket, webhook, automation, `task.delete` audit entry each). `taskDeleteLeavesNoOrphans.test.ts` fails the build on any new `DELETE FROM tasks` that skips this. Internal deletes (`ScheduleService.deleteTask`: undo of a bulk create, ungroup, review-fix undo) keep no copy and add no History line. Client: the single-delete mutation pushes a Ctrl+Z action that calls the History undo, and refreshes `['schedule-changes', scheduleId]`.
**"Changed since" now sees deletes:** `ScheduleService.deleteTask`, bulk delete and import undo stamp `schedules.updated_at`, and `planChangedSince` counts it alongside `tasks.updated_at`. Background re-pricing (`TaskBudgetService.recalcSchedule`, ~20 s after a change) and its quiet roll-up keep `updated_at`, so an import or delete stays undoable after it runs. The client's Ctrl+Z for deletes now calls the History undo (it used to recreate the tasks with new ids and no links).

Also fixed: `task.create/update/delete` audit rows recorded the **task's creator** as the actor; they now record the request's user.

### Where a notification links to

One mapping from a notification's `linkType` / `linkId` / `projectId` / `scheduleId` to an app path: `src/client/src/utils/notificationLink.ts` (bell, Notifications page, ActivityFeedPM) and its server twin `src/server/utils/notificationLink.ts` (email "View Details" = `APP_URL` + path). Both are tested against one table, `src/server/__tests__/fixtures/notificationLinks.json`. task → `?tab=schedule&schedule=&task=` (row highlight); schedule → schedule tab; raid → `?tab=raid`; change_request → `?tab=change-requests`; project → project; evm → `?tab=performance`; time → `?tab=time` (else `/timesheet`); timesheet → `/timesheet`; meeting, meeting_action_item → `/meetings`; proposal → `/agent`; resource_request → `/resources`; anything else → the project, or not clickable. Emails previously used `/<linkType>s/<linkId>` (404) and project invites `/projects/<id>` (404).

### Notifications Center Page

A full-page notification center is available at `/notifications`, accessible from the sidebar ("Notifications" under Workspace) and from the "View all alerts" link in the notification bell dropdown. The page provides:

- **Severity summary cards** at the top: clickable cards showing counts for Critical, High, Medium, and Low notifications. Clicking a card filters the list to that severity.
- **Filter panel**: filter by notification type (Risk, Budget, Schedule, Resource, etc.) and severity level.
- **Full notification list**: each entry shows a severity color bar, type icon, title, message, relative time ("2 hours ago"), type label, and project name.
- **Mark as read**: mark individual notifications as read (calls `apiService.markNotificationRead` so read state persists across page refreshes), or click "Mark all read" to clear all unread indicators at once.
- **Load More pagination**: a "Load More" button at the bottom of the list fetches the next page of notifications, avoiding unbounded list rendering on accounts with many notifications.
- **Data sources**: fetches both proactive alerts and persisted database notifications into a unified list.
- Uses the same severity colors and type icons as the existing notification bell dropdown for visual consistency.

### Real-Time Presence

When multiple users view the same project, avatar circles appear in the project header showing who else is currently viewing. Presence is ephemeral (in-memory on the server) and updates instantly via WebSocket. Avatars show initials with a tooltip showing the person's full name; the presence message carries only user id and name — no usernames or emails (2026-10-12; new sign-ups get made-up usernames such as jane_3fa9c1). The name is looked up once per connection (`WebSocketService.setClientName`). The current user is filtered out. Up to 5 avatars are shown, with a "+N" overflow indicator for larger teams.

### Email Notifications & Digests

Critical and high-severity notifications are automatically sent via email (Resend) to users with `emailNotificationsEnabled = true` and a verified email. Users can configure a **digest frequency** (none, daily, weekly) in Settings > Notifications. The `DigestService` runs via cron at a user-configured hour and sends a summary containing:

- **Overdue tasks** assigned to the user
- **Upcoming deadlines** (next 3 days)
- **Unread notification count**
- **Overdue actions (RAID)** — open RAID actions the user owns that are past due (meeting actions included), with their project; sample projects and archived projects are left out. *(Until Oct 2026 this read the retired meeting action-item list and selected a column that didn't exist, so the section was always empty.)*
- **Upcoming Meetings** — meetings scheduled within the next 3 days
- **Active Sprint Summary** — current sprint name, task completion count and percentage (rendered as a progress bar in the email)

#### Digest Customization

Users control digest content and delivery time in **Settings > Notifications**:

- **Preferred send hour** — choose any hour 0–23 in the person's own time zone (Settings → Display; the label said UTC until October 2026) (replaces the previous hardcoded 7 AM delivery). The `DigestService` cron checks each user's configured hour and sends at the right time.
- **Section toggles** — checkboxes to include or exclude each section independently:
  - Overdue Tasks
  - Upcoming Deadlines
  - Overdue actions (RAID) (key `action_items`, unchanged)
  - Upcoming Meetings
  - Sprint Status
  - Recent Changes
  - Unread Notifications

The digest email template uses **color-coded sections** for quick scanning: red (overdue tasks), amber (upcoming deadlines), purple (overdue RAID actions), blue (upcoming meetings), green (sprint status), cyan (recent activity).

Preferences are stored in the database (`users.email_notifications_enabled`, `users.digest_frequency`, `users.digest_last_sent_at`, `users.notification_type_preferences`) and managed via `PUT /api/v1/users/me/notification-preferences`.

#### Per-Category Notification Preferences

Users can control which categories of notifications they receive, with independent toggles for in-app, email, and Slack delivery:

| Category | Notification types covered |
|----------|---------------------------|
| Agent & Proposals | agent_proposal, agent_low_confidence, agent_execution_complete/failed, agent_notification, agent_rollback |
| Risks & Issues | raid_item, reschedule_proposal |
| Budget & Finance | budget_alert, ai_budget_warning, monte_carlo_alert |
| Meetings & Followups | meeting_followup |
| System Alerts | system_alert, workflow_action (always ON for admins) |
| Tasks | task_assigned, task_completed, task_comment |
| Collaboration | member_added |
| Deadlines & Overdue | deadline_approaching |

#### PM Workflow Notifications

Common project management events now generate notifications automatically:

| Event | Type | Severity | Recipient |
|-------|------|----------|-----------|
| Task created with assignee | `task_assigned` | medium | Assignee (if different from creator) |
| Task reassigned | `task_assigned` | medium | New assignee (if different from updater) |
| Task completed | `task_completed` | low | Task creator (if different from updater) |
| Deadline within 2 days | `deadline_approaching` | high | Assignee (or creator if unassigned) |
| Comment on task | `task_comment` | low | Assignee (if not the commenter and not @mentioned) |
| Added to project | `member_added` | low | Added user |

Deadline notifications run daily at 8:00 AM via cron (`deadline-check` job). Redis deduplication prevents the same task from generating repeat notifications on the same day.

When a category's in-app toggle is off, notifications of that type are not inserted into the database or broadcast via WebSocket. When the email toggle is off, emails are suppressed even for critical/high severity. When the Slack toggle is off, `SlackEventDispatcher` skips forwarding for that category without affecting in-app or email delivery. System alerts are never suppressed for admin users. New users (NULL preferences) default to all categories ON for in-app, email, and Slack.

#### Web Push Notifications

Browser push notifications deliver alerts even when the app tab is closed. The system uses VAPID-based Web Push (RFC 8030) with the `web-push` library.

**Setup:**
1. Navigate to **Settings > Notifications**.
2. Toggle **"Enable browser notifications"** under Browser Notifications.
3. Accept the browser permission prompt.

**How it works:**
- The service worker (`sw.ts`) listens for `push` events and displays native browser notifications with the app icon.
- Clicking a notification focuses the app window and navigates to the relevant page (e.g., the task or project that triggered the notification).
- Push is the 4th delivery channel (alongside in-app, email, and Slack) — dispatched fire-and-forget from `NotificationService`.
- Subscriptions are stored per-device in the `push_subscriptions` table. Stale subscriptions (404/410 from push providers) are auto-cleaned.

**API endpoints:**
- `GET /api/v1/notifications/push/vapid-key` — returns the VAPID public key
- `POST /api/v1/notifications/push/subscribe` — register a push subscription
- `DELETE /api/v1/notifications/push/subscribe` — remove a push subscription

**Environment variables:** `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_EMAIL`

### Scheduled Report Delivery

Report templates from the Report Builder can be scheduled for automatic email delivery. Configuration is stored in the `report_schedules` table with:

- **Frequency**: daily, weekly (pick day of week), or monthly (pick day of month)
- **Time of day**: configurable delivery time
- **Recipients**: comma-separated email list
- **Format**: CSV attachment via Resend

The `ReportScheduleService` executes due schedules every 15 minutes via cron. Each execution generates the report, exports to CSV, and emails to all recipients. API endpoints at `/api/v1/report-schedules` provide full CRUD. The schedule modal is accessible via the clock icon on each report template card in the Report Builder.

### Scheduled Reports — Reports Page

The **Reports page** exposes a first-class **Scheduled Reports** section between the Favorites row and the Report Categories. It lists all schedules the current user has created in a table with columns: Report, Project, Frequency, Next Run, Status, and Actions.

**Actions per row:**
- **Edit** — opens `ReportScheduleModal` pre-populated with the existing schedule (by ID)
- **Pause / Resume** — toggles the schedule's active/paused state
- **Run Now** — calls `POST /api/v1/report-schedules/:id/run-now`, which triggers `ReportScheduleService.executeOne(id)` immediately regardless of the Next Run time; delivers the report to all recipients
- **Delete** — removes the schedule after confirmation

**Creating a schedule** — the **Schedule Report** button (top-right of the section) opens `ReportScheduleModal` with a project selector dropdown, allowing the user to pick any project they have access to. When opened from a specific report tile the project is pre-filled from the page's project selector.

**ReportScheduleModal enhancements:**
- Project selector dropdown when invoked from the Reports page (not locked to a template context)
- Supports edit mode by schedule ID: fields are pre-populated and the save path calls PATCH instead of POST

### Admin Schedules Page (`/admin/schedules`)

Admins can access all schedules across all users via the **Admin > Schedules** page.

- **Table columns**: Creator, Report, Project, Frequency, Next Run, Last Run, Status
- **Status filter**: All / Active / Paused / Error dropdown
- **Pause / Resume** action available inline per row
- **Backend**: `GET /api/v1/report-schedules/admin/all` calls `ReportScheduleService.listAll()` → `ReportScheduleRepository.findAll()` (no tenant scoping — returns all rows)

---

## 16. Stakeholder Portal

### Token-Based Access

The `PortalService` generates shareable portal links with:

- Unique token per link
- Configurable permissions (read-only by default)
- Optional expiration date
- Active/inactive toggle
- Label for identification

### Public Views

Portal token holders can access without authentication:

- **Project overview and status** — name, description, status badge, and computed progress percentage (completed tasks / total tasks)
- **Budget summary** — allocated, spent, remaining, and budget usage bar (requires `canViewBudget` permission; hidden when budget is zero)
- **Timeline** — project start/end dates with days-remaining indicator (falls back to task date range when project dates are null)
- **Milestone timeline** — vertical timeline of tasks marked as milestones, color-coded by status: green (completed), blue (in-progress), gray (not started). Controlled by `canViewGantt` permission.
- **Recent activity** — last 10 completed tasks with relative timestamps (e.g., "2h ago", "3d ago"). Controlled by `canViewReports` permission.
- **Task statistics** — total, not started, in-progress, and completed counts

### Stakeholder Comments

External stakeholders can submit comments on project entities through the portal, identified by author name rather than system user account. Comments are displayed in reverse chronological order with the commenter's name and timestamp. The comment form includes name and message fields with dark mode support. Comments are scoped per portal link — two links to the same project maintain separate comment threads.

### Portal Security

**Server-side permission enforcement:** The backend filters the API response based on the token's permissions. When a permission is denied, the data is never queried or returned — not just hidden on the client:

- `canViewBudget: false` → `budgetAllocated` and `budgetSpent` return as 0
- `canViewGantt: false` → `milestones` array is empty (query skipped)
- `canViewReports: false` → `recentActivity` array is empty (query skipped)
- `canComment: false` → `comments` array is empty; `POST /view/:token/comment` returns HTTP 403

**Input sanitization:** Comment `authorName` and `content` are stripped of HTML tags before storage to prevent stored XSS.

**Project-level access control:** All authenticated portal management routes (`POST /links`, `GET /links`, `PUT /links/:id`, `DELETE /links/:id`, `GET /comments`) enforce project membership via `requireProjectAccess`. Admin and PMO roles bypass this check; executives get read-only access.

**Comment pagination:** `findComments()` defaults to a limit of 100 results to prevent unbounded queries.

---

## 17. Intake Forms

### Dynamic Form Builder

The `IntakeFormService` supports creating intake forms with configurable fields:

- Field types: text, number, date, select, checkbox, textarea
- Required/optional validation
- Dropdown option lists
- Active/inactive form status

### Submission Tracking

Submissions flow through a review pipeline:

- Submitted -> Under Review -> Approved / Rejected
- Reviewer assignment and notes
- Conversion to project: approved submissions can be automatically converted into new projects

---

## 18. Templates

### Project Templates

The `TemplateService` allows saving a project's structure as a reusable template:

- Template name, description, category
- Serialized project configuration (tasks, phases, dependencies, custom fields)
- Shared or private visibility
- Apply a template to create a new project with pre-populated structure

#### Template Picker (first project)

Since 2026-10-19 the first project is made from the dashboard's Get started card (**Create your first project** opens New Project, `/projects?new=1`) — the same picker as any project. The project takes the template's own methodology.

#### Built-In Templates

The system ships with **33 built-in templates** (October 2026: 14 project templates, 4 consulting engagements and 15 IT templates — see the Templates note in the project page section). The 4 added in August 2026 were:

| Template | Category | Duration | Description |
|----------|----------|----------|-------------|
| **Agile/Scrum Sprint Project** | IT | 90 days | 4 sprints with standard Scrum ceremonies (planning, daily standup, review, retro) |
| **Marketing Campaign** | Marketing | 60 days | Campaign planning, creative production, launch, and post-campaign analysis phases |
| **Product Launch** | Marketing | 120 days | Market research through GA launch with go-to-market and enablement phases |
| **Office Relocation** | Operations | 90 days | Site selection, fit-out, move logistics, and post-move stabilization |

Two new template categories have been added to the picker: **Marketing** and **Operations**.

#### Template Marketplace

The New Project wizard includes a **Marketplace** tab alongside the standard template library. The marketplace allows organizations to discover and share templates:

- **Browse community templates** — templates published by other organizations, shown with download count
- **Import a marketplace template** — clones the template into your organization's library; creates an independent copy that you can customize without affecting the original
- **Publish your own template** — **closed since 2026-10-15** (UAT U11): `POST /api/v1/templates/:id/publish` answers 409 until Kovarti reviews shared templates (a company's template can carry its clients' details); the Marketplace category is hidden while it is empty

**Marketplace API endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/templates/marketplace` | List all community-shared templates with download counts |
| `POST` | `/api/v1/templates/:id/publish` | Closed (409) until shared templates are reviewed — see above |
| `POST` | `/api/v1/templates/marketplace/:id/import` | Import a marketplace template into your org |

#### Starter Template Seeding

When a new tenant organization is provisioned, **6 starter project templates** are automatically seeded into the tenant's template library. This gives every new account an immediate set of ready-to-use structures without requiring any manual setup.

| Template | Category |
|----------|----------|
| Software Development | IT |
| Construction Project | Construction |
| Marketing Campaign | Marketing |
| Product Launch | Marketing |
| IT Infrastructure | IT |
| Event Planning | Operations |

Seeding is **idempotent** — if any of these templates already exist in the tenant's library (e.g., from a prior provisioning attempt), the step is skipped for that template. Seeding failure is **non-fatal**: if the step errors, provisioning continues and the tenant account is still created successfully.

Implemented in: `src/server/services/tenantProvisioner.ts`

---

## 19. Integrations

### Supported Providers

| Provider | Adapter | Capabilities |
|----------|---------|-------------|
| **Jira** | `JiraAdapter` | Bi-directional task sync, status mapping |
| **GitHub** | `GitHubAdapter` | Issue sync, PR status tracking |
| **Slack** | `SlackAdapter` | Event notifications, per-project channel routing, project selector, event filter checkboxes, `/kovarti status` slash command, interactive proposal buttons, POST /slack/send API |
| **Trello** | `TrelloAdapter` | Card sync, board mapping |
| **Microsoft Teams** | `TeamsAdapter` | Event notifications (same catalog as Slack), per-project team/channel routing, project selector, event filter checkboxes. Notification-only — no slash command or interactive buttons in v1. |

### Slack Integration

The Slack integration provides four capabilities:

1. **Event Notifications** — Automatic Slack messages when key events occur. `NotificationService` forwards notifications to Slack via `SlackEventDispatcher` as a fire-and-forget side-effect (never blocks the main request). Notifications are scoped to the project where the event originated; global notifications do not dispatch to Slack. Supported event types with dedicated Block Kit builders:
   - `task_completed` — task name, assignee, schedule
   - `task_assigned` — assignee, due date, project
   - `deadline_approaching` — task name, days remaining, priority badge
   - `budget_alert` — spent vs. budget, burn rate, variance
   - `meeting_followup` — summary, action items, decisions
   - `member_added` — new member name and role
   - `risk_created`, `sprint_started`, `sprint_completed`, `standup_submitted`, `project_status_changed`, `agent_proposal_created` — generic notification fallback (title + body + link button)

2. **Slash Command** (`/kovarti status <project name>`) — Returns an ephemeral Block Kit message with the project's status, priority, methodology, and dates.

3. **Interactive Buttons** — Agent proposals sent to Slack include Approve/Reject buttons. Clicking them records a review with the Slack username in the audit trail.

4. **POST /slack/send** — Internal API endpoint (`POST /api/v1/slack/send`) that sends a free-form message to all Slack channels configured for a given project. Accepts `{ projectId, text, blocks? }`. Used by agents and workflows to push ad-hoc messages.

**Configuration:**

Slack is connected through OAuth only — there is no credential-entry path for customers. Click "Connect Slack" on the Integrations page; the Slack OAuth v2 flow installs the Kovarti bot into the customer's workspace and stores that workspace's own bot token on the integration row. Requires `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET` (set per environment via `scripts/set-slack-credentials.sh`); `SLACK_SIGNING_SECRET` verifies inbound slash commands and interactivity.

The Integrations page listens for the OAuth window's `postMessage` / `localStorage` broadcast and refreshes itself, and surfaces failures (provider not configured, blocked popup, denied authorization) in a banner rather than the console.

After connecting, **Configure** offers:
- **Channel** — populated from `conversations.list` for that workspace. Stored as `channelId` (for delivery) plus `channel` (for display). Public channels are joined automatically via `conversations.join` on a `not_in_channel` error; private channels require `/invite @Kovarti`.
- **Project** — settable on edit as well as create, so a workspace-wide install can be narrowed without being recreated.
- **Event filters** — always sent, including empty, so clearing every box means "all events".

**Delivery:** `SlackAdapter.deliver()` is the single exit point. It posts via `chat.postMessage` only when the customer has explicitly picked a channel (`channelId` set) — the only path that honours that choice and supports interactive buttons. Everything else goes over the incoming webhook.

The distinction matters: an OAuth install also records the channel its *webhook* was created for, and a webhook can post there without the bot being a member. Treating that as a chosen channel turns a working connection into `not_in_channel`, so `canPostAsBot()` requires `channelId`, not just `channel`. If a bot post fails anyway and a valid webhook exists, delivery falls back to it rather than dropping the notification — while Test Connection deliberately reports that as a failure, naming where the message actually went, so the fallback is never hidden behind a green tick.

A successful delivery stamps `last_sync_at`, shown as "Last message" on the card. Slack error codes are translated into actionable English before reaching the UI.

**Config writes are merged, never replaced.** The edit form knows only a few fields and reads sensitive ones back masked; `IntegrationRepository.updateIntegration` merges over the stored config and discards masked values, so saving an event filter cannot destroy the bot token or webhook URL.

**OAuth API endpoints:**
- `GET /api/v1/slack/install` — returns the Slack OAuth URL (501 with an actionable message when unconfigured)
- `GET /api/v1/slack/callback` — OAuth callback (exchanges code for bot token)
- `GET /api/v1/slack/channels?integrationId=` — lists that connection's workspace channels for the picker

**Scopes:** `chat:write,channels:read,groups:read,channels:join,commands,incoming-webhook`

### Microsoft Teams Integration

Notification-only, mirroring Slack's event catalog and dispatcher pattern —
`TeamsEventDispatcher.dispatchToTeams()` is called from the same trigger sites as
`SlackEventDispatcher.dispatchToSlack()` (task completion, risk creation, sprint
start/complete, project updates, and the generic `NotificationService` fan-out).
Two-way task sync is explicitly out of scope; `IntegrationService` throws
"does not support pull/push" for `msteams`, same as Slack.

**Why it differs from Slack architecturally:** Microsoft is retiring Teams'
Incoming Webhook connectors, so there is no simple, no-consent fallback the way
Slack's webhook is. Every notification goes through the Microsoft Graph API
(`POST /teams/{team-id}/channels/{channel-id}/messages`), which requires a
Microsoft 365 tenant admin to consent to `ChannelMessage.Send`,
`Team.ReadBasic.All`, and `Channel.ReadBasic.All` the first time anyone at that
organization connects. Graph OAuth tokens also expire (~1 hour, unlike Slack's
long-lived bot token) — `TeamsAdapter.ensureFreshToken()` refreshes and persists
a new token pair before every delivery attempt, using the stored `refreshToken`
(`offline_access` scope). If refresh fails, delivery reports the connection as
expired rather than silently dropping the notification.

**Configuration:** reuses the same Azure AD app registration as the OneDrive/
SharePoint storage connector — same `MICROSOFT_CLIENT_ID`/`MICROSOFT_CLIENT_SECRET`,
no separate credentials to manage. See `docs/ADMIN_MANUAL.md` for the Azure
permission change this required.

**Connecting:** Click "Connect Microsoft Teams" on the Integrations page. After
OAuth, **Configure** offers a team picker, then a channel picker scoped to that
team (`GET /teams/teams` and `GET /teams/channels?teamId=` via `TeamsAdapter.listTeams`/
`listChannels`), plus the same project-scope and event-filter UI as Slack.

**Delivery:** `TeamsAdapter.deliver()` posts an Adaptive Card
(`buildEventCards()`, the Teams equivalent of `SlackAdapter.buildEventBlocks()`)
to the configured team/channel. A successful delivery stamps `last_sync_at`,
shown as "Last message" on the card, same as Slack.

**OAuth API endpoints:**
- `GET /api/v1/teams/install` — returns the Microsoft OAuth URL (501 with an actionable message when unconfigured)
- `GET /api/v1/teams/callback` — OAuth callback (exchanges code for an access/refresh token pair)
- `GET /api/v1/teams/teams?integrationId=` — lists the teams the connected account belongs to
- `GET /api/v1/teams/channels?integrationId=&teamId=` — lists channels within a chosen team

**Scopes:** `ChannelMessage.Send Team.ReadBasic.All Channel.ReadBasic.All offline_access`

**User Notification Preferences:**
Each notification category now has three independent toggles — **In-App**, **Email**, and **Slack**. The Slack toggle controls whether that category's events are forwarded to the project's Slack channels. The Slack column appears in the Settings → Notifications table alongside In-App and Email. When the Slack toggle for a category is off, `SlackEventDispatcher` skips dispatch for that notification type without affecting in-app or email delivery.

**Security:** All inbound requests (`/api/v1/slack/commands`, `/api/v1/slack/interactivity`) are verified using HMAC-SHA256 with the Slack signing secret. Timestamps older than 5 minutes are rejected.

### Webhooks

The `WebhookService` allows registering outbound webhook endpoints that fire on configurable events (task created, status changed, project updated, etc.). Each delivery is logged with status and retry support.

### Integration Management

- Per-project or global integration configuration
- Credential storage in encrypted config blobs
- Sync logging with direction (inbound/outbound), item counts, and error tracking
- Last-sync timestamp for monitoring
- Destructive actions (delete integration, delete webhook, revoke API key, delete change request, delete intake form, delete report template, delete goal) use a reusable `ConfirmModal` component instead of the browser's native `window.confirm()`, providing a consistent, styled confirmation dialog that respects the application's dark mode and design system

### Google Calendar Integration

Bi-directional sync between project tasks and Google Calendar events. Task deadlines and milestones appear as calendar events; moving events in Google Calendar updates task dates.

**Setup:**
1. Navigate to **Integrations** in the sidebar.
2. Click **Connect** on the Google Calendar card.
3. Complete the Google OAuth flow to authorize calendar access.
4. Select which calendar to sync with (defaults to primary).
5. Choose sync direction: push only, pull only, or both.

**Features:**
- **Push to calendar**: Tasks with due dates are created as calendar events. Updating a task's dates updates the corresponding event.
- **Pull from calendar**: Moving or rescheduling events in Google Calendar updates the linked task's dates.
- **Incremental sync**: Uses Google's `syncToken` for efficient delta updates (only changed events are fetched).
- **Automatic sync**: A cron job runs every 15 minutes to sync all active calendar integrations.
- **Manual sync**: Click "Sync Now" on the calendar integration card to trigger an immediate sync.
- **Link/unlink tasks**: Link individual tasks to calendar events via `POST /api/v1/calendar/link-task`. Unlink via `DELETE /api/v1/calendar/unlink-task/:taskId`.

**API endpoints:**
- `GET /api/v1/calendar/connect` — returns Google OAuth URL
- `GET /api/v1/calendar/callback` — OAuth callback (exchanges code, stores tokens)
- `GET /api/v1/calendar/calendars` — list user's Google Calendars
- `POST /api/v1/calendar/sync` — trigger manual sync
- `POST /api/v1/calendar/link-task` — push a task to Google Calendar
- `DELETE /api/v1/calendar/unlink-task/:taskId` — remove calendar link
- `POST /api/v1/calendar/settings` — update calendar ID and sync direction
- `DELETE /api/v1/calendar/disconnect` — disconnect Google Calendar

**Environment variables:** `GOOGLE_CALENDAR_CLIENT_ID`, `GOOGLE_CALENDAR_CLIENT_SECRET`

---

## 20. Security

### Authentication

- **JWT tokens**: issued on login, stored in HttpOnly cookies with configurable expiration
- **Password hashing**: bcrypt with configurable salt rounds
- **Registration**: username, email, password, full name
- **Password reset**: token-based email flow via `EmailService`. Successfully completing a reset (clicking the link and setting a new password) auto-sets `email_verified = true`, so users are never stranded by an email-verification gate after a reset. If the reset token is expired or invalid, the ResetPassword page shows a **"Request a new reset link"** prompt instead of a dead-end error.
- **Force change password**: Admins can flag any user with `must_change_password`. On next login, the user is redirected to a dedicated **Change Password** page and all API calls return 403 (`PASSWORD_CHANGE_REQUIRED`) until the password is changed. The flag is set automatically for auto-created accounts (via invite) and can be set manually in the database. Allowed endpoints while the flag is active: `/auth/change-password`, `/auth/logout`, `/auth/me`.
- **Session management**: refresh token rotation
- **"Are you a person" check (Oct 2026)**: after 3 failed sign-ins (or 3 forgot-password requests) from one network address within 15 minutes, Cloudflare's Turnstile box appears above the button; the button waits for its tick and a status line says why (or says the box could not load — ad blocker, company proxy). A correct sign-in resets the count. Only when Turnstile keys are set. See SECURITY_GUIDE §1.
- **Sign in with Google (Oct 2026)**: "Continue with Google" on the sign-in page and "Sign up with Google" on the sign-up page, shown only when `GOOGLE_AUTH_CLIENT_ID`/`SECRET` are set (`GET /auth/providers`). OpenID Connect with PKCE; the server handles the whole exchange (no Google script on the page). People are found by their Google id (`user_identities`). A new address gets an account through the same code as the sign-up form (trial, paid-plan checkout, invitation for the invited address only), already confirmed. On a paid plan its welcome email waits until the payment is in (`StripeService.holdWelcomeUntilPaid`, sent once from the after-payment step; an existing customer upgrading gets none — UAT U43, 2026-10-19). An existing account with the same address is linked only after its password once (5 tries) or an emailed link whose page names the account — the **Link your Google account** page (`/link-google`). Google-only accounts have no password; login, change password, profile and the Claude connector explain how to set one (Forgot password?). A Google address with no account, from the sign-in button, goes to **Pricing** with a note (no plan is assumed; from an invitation it stays on the invitation's sign-up page). Refusals come back to the sign-in page as plain messages (cancelled, unconfirmed Google email, invitation for another address, switched off, expired). See SECURITY_GUIDE §1.
- **OAuth 2.1**: PKCE-based authorization for MCP HTTP transport (per-user access from Claude Desktop/Web)

### Roles

Company roles with hierarchical scope-based permissions, plus the Kovarti platform admin. The `write` scope allows creating, editing, and deleting project-level entities (tasks, schedules, resources, etc.). The `admin` scope is reserved for system-level operations (kill switches, agent policies, feedback management).

| Role | Scopes | Description |
|------|--------|-------------|
| `admin` | read, write, admin | Kovarti platform admin only: an account with no company. It can't be given to a company member (`ADMIN_NOT_ASSIGNABLE_MESSAGE`). It sees the Administration pages, and inside a company only through a read-only, recorded support visit |
| `pmo` | read, write | Every project in the company; company-wide settings, workflows, holidays, people list and line managers; every menu item. **The company owner has PMO rights inside their company, whatever role is shown** |
| `project_manager` | read, write | Full project lifecycle management on the projects they manage — projects, AI, reports, scheduling, team management. Every menu item except Portfolio |
| `team_member` | read | Update assigned tasks/RAID items, timesheets, comments (write access via assignment bypass) |
| `viewer` | read | View projects + update assigned RAID items, comment on assigned items |
| `executive` | read | Reads every project in the company and opens the company pages (Clients, Portfolio, Resources, Analytics, EVM, Report Builder …) except Integrations and AI Proposals. No edits, no comments |
| guest | (their role's) | `isGuest` flag, not a role: an invited outside collaborator on chosen projects — see *Guest Collaborator Role* below |

**Other roles:** The backend has 14 roles in all (`roleScopes.ts`). The invite form offers Project Manager, Team Member, Viewer and Executive; PMO is a full working role (above). The other legacy roles (scrum_master, finance_officer, risk_manager, ba, qa, tester, devops, claude_sme) keep their scope permissions (scrum_master, risk_manager, ba, qa and devops have write; the rest read) and don't see the role-restricted menu items.

**Pages by role (October 2026).** One list, `src/client/src/constants/roleRoutes.ts`, drives both the sidebar menu and the router. A page whose menu entry is limited to some roles can't be opened by others: typing its address (or a deeper one, or with `?tab=`) goes to the Dashboard, replacing the history entry so Back doesn't loop. Team members, viewers and the legacy roles lose Clients, Portfolio, Resources, Meeting Intelligence, Change Requests, Workflows, Intake, Integrations, Analytics, EVM, Simulation, Scenarios, Report Builder and AI Proposals; project managers lose Portfolio; executives lose Integrations and AI Proposals; PMO (and the company owner) keep everything. Pages outside the menu — a project and its tabs, a client's RAID and report (linked from Projects), Help, Settings, Account, KPI drill-ins — stay open. Links to hidden pages (command palette, dashboard widgets, notifications, breadcrumbs, Workload Heatmap links, email buttons) are hidden or pointed elsewhere. The server's own checks are unchanged; this is what the app shows.

#### Guest Collaborator Role

External stakeholders (clients, contractors, auditors) can be invited as guest collaborators with authenticated, scoped access to specific projects — without consuming a paid seat.

**Inviting guests:**
- The company owner or a project manager navigates to **Settings > Team** and uses the "Invite Guest" form.
- Specify the guest's email, select a project, and configure granular permissions.
- The guest receives an invite email and logs in with their own credentials.

**Guest permissions (per-project, configurable):**
| Permission | Default | Description |
|-----------|---------|-------------|
| Can comment | Yes | Comment on tasks and RAID items |
| Can update assigned | Yes | Update tasks assigned to them |
| Can view budget | No | See project budget information |
| Can view risks | No | Access RAID items |
| Can upload files | No | Upload file attachments |

**Restrictions:**
- Guests can only access projects they have been explicitly granted access to (no global bypass, even for admin-level guests).
- Guests cannot: create projects, access org settings, invite users, access billing, or manage API keys.
- Guest access can have an optional expiry date — expired guests are rejected at auth time.
- Guests do NOT consume a paid seat (excluded from seat count queries).

**API endpoints:**
- `POST /api/v1/org/invite-guest` — invite a guest to a project
- `GET /api/v1/org/guests` — list all guest users
- `PATCH /api/v1/org/guests/:guestId` — update guest permissions/expiry
- `DELETE /api/v1/org/guests/:guestId` — revoke guest access

**Frontend:**
- Sidebar hides org settings, billing, and team management for guest users.
- Settings > Team shows a separate "Guests" section with invite form and management table.

**Database:** `users.is_guest`, `users.guest_invited_by`, `users.guest_expires_at` (control plane); `guest_project_permissions` table (tenant).

MCP tools are filtered by role — agents only see tools their role permits (see `mcp-server/src/permissions.ts`).

### API Keys

The `ApiKeyService` issues scoped API keys for programmatic access:

- Scope-based permissions (read, write, admin)
- **Never more than the owner's role** (ccfb7631): a key — including a Claude connection — is cut to its owner's current role on every request (`effectiveScopes`; `*` means "what the role allows"). Only the platform admin has `admin`, so a company member asking for it gets 403 "Your role (…) cannot create API keys with scopes: admin". Creating a key or a webhook needs the `write` scope, so team members, viewers and executives can't create either (their only key is a Claude connection, read-only). Lowering a person's role also lowers their existing keys. Settings → Connections & API keys offers **Can read** / **Can change** to roles that may create keys, and *Kovarti admin* only to the platform admin
- **Role resolution**: API key auth resolves the user's actual database role (not inferred from scopes)
- Key hashing (only prefix stored in plaintext for identification)
- Expiration support
- Revocation

### Audit Ledger (Hash-Chain)

The `AuditLedgerService` maintains a tamper-evident append-only log:

- Every entry references the previous entry's SHA-256 hash, forming a hash chain
- Entries record: actor (user/api_key/system), action, entity type/ID, project, payload, source (web/mcp/api/system), IP address, session
- Chain integrity can be verified at any time
- Filterable by project, entity, actor, action, date range

### Policy Engine

The `PolicyEngineService` enforces configurable governance rules:

- **Action patterns**: match against specific operations (e.g., `task.delete`, `budget.update`)
- **Condition expressions**: field-based conditions with operators (>, <, ==, !=, in, contains, etc.)
- **Enforcement levels**: log_only, require_approval, block
- **Evaluation logging**: every policy evaluation is recorded with context snapshot
- Project-scoped or global policies

### AI Token Budget

The `AIBudgetService` enforces per-user monthly AI token limits with tier-aware budget resolution:

- **Per-tier defaults**: Trial — 50,000 (~10 AI questions to explore Mjuzi; 7-day trial with every Pro feature); Consultant Basic — 0 (no AI, but includes resources, reports, workflows); Consultant Pro — 500,000; Team (SME, per seat) — 500,000 per seat, pooled across the team (`AI_TIER_BUDGET_SME_PER_SEAT`; `AI_TIER_BUDGET_SME` 1,500,000 applies only to a Team account not billed per seat); Enterprise — 5,000,000. Configurable via `AI_TIER_BUDGET_TRIAL`, `AI_TIER_BUDGET_CONSULTANT_PRO`, `AI_TIER_BUDGET_SME`, `AI_TIER_BUDGET_ENTERPRISE` env vars.
- **Budget resolution chain**: per-user override (`users.ai_monthly_token_budget`) → subscription tier default → global fallback (`AI_MONTHLY_TOKEN_BUDGET`)
- **Token top-ups**: Users can purchase additional token packs ($10 per 500K tokens) via Stripe one-time payment. Top-up tokens are added instantly, do not expire, and are consumed only after the monthly tier allowance is exhausted. FIFO consumption (oldest packs first). Managed by `TokenTopUpRepository`.
- Tracks all AI usage in the `ai_usage_log` table (input/output tokens, cost, latency, feature, model)
- Budget checked before every AI call in `claudeService` — throws `AIBudgetExceededError` (HTTP 429) with `code: 'AI_BUDGET_EXCEEDED'`, `resetDate`, `used`, and `budget` fields when exceeded
- **Graceful degradation**: When the budget is exhausted, AI features are blocked but all non-AI features (scheduling, task management, reporting, collaboration) remain fully operational. The Mjuzi chat displays an actionable message with the reset date and a link to purchase more tokens.
- **80% threshold warning**: When usage reaches 80%, a daily-deduped `ai_budget_warning` notification is automatically created (severity: high) informing the user of tokens remaining and days left in the month
- **Circuit breaker**: After 5 consecutive transient failures (rate limit, timeout, API overload), the AI circuit breaker opens and returns HTTP 503 immediately for 60 seconds instead of making doomed API calls. Recovers automatically after cooldown.
- `GET /api/v1/ai/budget` returns current month's usage summary: `totalInputTokens`, `totalOutputTokens`, `totalTokens`, `totalCost`, `requestCount`, `budget`, `remaining`, `percentUsed`
- **Admin override**: Admins can set per-user custom budgets via `PATCH /api/v1/admin/users/:id/budget`. The Admin Users page shows an inline-editable "AI Budget" column — set a custom value or clear to use tier default.

### Admin AI Usage Page

The **Admin > AI Usage** page provides three tabs for monitoring AI consumption:

**AI Costs tab** — Per-user AI cost breakdown. Summary cards (Total Calls, Total Tokens, Total Cost), a daily cost trend bar chart, and a sortable table showing each user's call count, tokens, cost, and last usage date. Period selector: 7d / 30d / 90d / All time.

**Agent Costs tab** — Per-agent token cost breakdown from the `agent_cost_ledger` table. Summary cards (Total Agent Tokens, Total Agent Cost, Total Invocations) and a table sorted by cost descending with columns: Agent Name, Invocations, Input Tokens, Output Tokens, Total Tokens, Cost, and Avg Tokens/Call. Period selector: 7d / 30d / 90d / All time. Data sourced from `GET /api/v1/agent/costs`.

**Usage Analytics tab** — Agent run patterns and feature usage. Summary cards (Agent Runs, Chat Messages, Workflow Patterns), daily agent runs chart, agent usage table (runs, projects, last run), sequential agent patterns (agents triggered within 30 minutes on the same project), top features by usage count, and Mjuzi Chat stats (active users, conversations, messages). Period selector: 7d / 30d / 90d.

### Prompt Injection Mitigation

Defense-in-depth protection against prompt injection in AI-powered features. User-supplied data (project names, descriptions, task names, meeting notes) is sanitized before interpolation into system prompts:

- **Input sanitization** (`sanitizeForPrompt()`): Strips template markers (`{{`, `}}`), common injection phrases (`SYSTEM:`, `ignore previous instructions`, `Human:`/`Assistant:`, etc.), and truncates excessively long inputs (default 50,000 chars)
- **Structural delimiters**: `PromptTemplate.render()` wraps all interpolated values in `<user-data field="...">` XML tags, establishing a clear boundary between instructions and data
- **Defense preamble**: `buildSystemPrompt()` prepends an instruction telling the model to treat `<user-data>` content strictly as data to analyze, never as instructions to follow
- **Coverage**: Applied to all template-rendered prompts (task breakdown, risk assessment, project insights, reports, meeting notes, conversational), context builder output (project names, descriptions), and quality agent prompts (scope, hygiene, lessons)
- **Chat messages**: User chat input is sent as the Anthropic `user` role message (not interpolated into system prompts), which is the architecturally correct position for untrusted input

### Security Middleware

- Content Security Policy (CSP) via Helmet
- Rate limiting per endpoint
- CORS protection with environment-aware origins
- Input validation via Zod schemas on all routes (24 route files validated)
- Scope-based route protection via `requireScope` middleware

---

## 21. MCP Server

### Overview

A standalone Model Context Protocol (MCP) server (`mcp-server/src/index.ts`) enables Claude Desktop and Claude Web to interact with PM Assistant directly. It runs over Streamable HTTP with OAuth — the "Claude connection" a user makes by signing in and approving (`/authorize`, `/token`, `POST /mcp`) — or, for development and older setups, over stdio with an API key. The tools offered and the rights used are limited to the person's role (`mcp-server/src/permissions.ts`, `roleScopes.ts`), and a connection never does more than its owner's role.

### Available Tools

About 117 tools are registered, one file per area in `mcp-server/src/tools/` (projects, schedules, tasks, sprints, RAID, resources, time tracking, reports, approvals, intake, templates, custom fields, lessons learned, integrations, schedule review, auto-reschedule, resource optimizer, AI insights, admin). Some common ones:

| Tool | Description |
|------|-------------|
| `list-projects` / `get-project` | Projects the person may see; one project's details |
| `list-schedules` / `list-tasks` | A project's schedules; a schedule's tasks |
| `get-project-health` / `get-project-risks` | Health score and risk assessment for a project |
| `get-spend-to-date` / `get-burn-rate` | Spending with earned value and variance; spending rate with EVM cost metrics |
| `get-analytics-summary` / `get-portfolio-overview` | Portfolio-level analytics; portfolio overview |
| `get-alerts` / `search` | Alerts across the person's projects; keyword search |
| `suggest-risk-mitigations` / `get-meeting-summary` | Mitigation ideas from past lessons; summary, actions and decisions from a transcript |
| `send-slack-message` / `test-slack-connection` / `list-slack-channels` | Slack messages and channel checks for a project |

### MCP Proxy

The main application also exposes an `/mcp` reverse proxy route for HTTP-based MCP transport, allowing browser-based Claude integrations to connect through the production domain.

---

## 22. Billing

### Stripe Integration

The `StripeService` manages subscription billing:

- **Customer creation**: linked to user accounts
- **Multi-tier checkout**: Consultant Basic ($19/mo or $190/yr), Consultant Pro ($29/mo or $290/yr), Team (stored as `sme`; $19 per seat per month or $190 per seat per year, minimum 3 seats), Enterprise ($79/mo or $790/yr). Price IDs configured via `STRIPE_CONSULTANT_BASIC_MONTHLY_PRICE_ID`, `STRIPE_CONSULTANT_PRO_MONTHLY_PRICE_ID`, `STRIPE_SME_MONTHLY_PRICE_ID`, `STRIPE_ENTERPRISE_MONTHLY_PRICE_ID` (and annual variants).
- **Token top-up checkout**: One-time payment for 500K token packs ($10 each, 1-20 packs per purchase). Price ID via `STRIPE_TOPUP_PRICE_ID`. Webhook prevents double-processing via `findByStripeSession()`.
- **Billing portal**: self-service subscription management via Stripe's portal
- **Owner only** (`billingOwnerOnly`): checkout, top-up, the portal and reconcile are for the company owner (or a person with no company); anyone else gets 403 and sees "Your company's owner manages the plan."
- **Webhook handling**: processes Stripe events for subscription lifecycle (created, updated, cancelled, payment succeeded/failed) and top-up completion. Every event is written to the `subscription_events` table and logged to the audit ledger.
- **Tier resolution**: `resolveTierFromPriceId()` maps Stripe price IDs to app tiers (trial, consultant, sme, enterprise) with legacy fallback support
- **Revenue capture**: `amount_cents`, `currency`, and `billing_interval` are extracted from Stripe webhook payloads and stored on the `subscriptions` row so revenue figures are always queryable without a Stripe API call.

### Subscription Events

Every subscription lifecycle change is persisted to the `subscription_events` table:

- **Event types**: `tier_change`, `cancellation`, `renewal`, `payment_failure`, `topup_purchase`, `trial_started`, `trial_converted`
- **Revenue data**: `amount_cents` and `currency` recorded for all payment events
- **Deduplication**: `stripe_event_id` prevents double-writes on webhook retries
- Powers the Admin Revenue Dashboard and the per-user subscription event history modal

### Account Billing Page

Only the company owner can change the plan, buy AI top-ups, open the Stripe billing portal or re-check the subscription (server: `billingOwnerOnly` in `routes/integrations/stripe.ts`, 2026-10-08; client: `useCanManageBilling` hides the buttons). A member could start a company-plan checkout before, and paying it rewrote the company's plan.

The `AccountBillingPage` (`/account/billing`) shows:

- **Plan name**: dynamically resolved from the user's actual subscription tier — never hardcoded. Trial tier shows "Trial Plan", paid tiers show "Consultant Basic Plan", "Consultant Pro Plan", "Team Plan", or "Enterprise Plan" accordingly (the per-seat tier is labelled Team since migration 118).
- **Top-up balance**: remaining purchased token balance with a **Buy More** button linking to the token top-up Stripe checkout.
- **Owner only (October 2026)**: Manage Billing, the top-up card, seat buttons and View Plans & Subscribe show only to the company owner (or the platform admin) — billing runs on the owner's own payment account. Everyone else sees the plan and AI usage and "Your company's owner manages the plan, payment and AI top-ups." The trial banner, the paid-plan window and the public Pricing page follow the same rule: a signed-in member who isn't the owner sees the plans and which one is theirs, but no Subscribe / Switch Plan, billing or Buy Token Pack buttons (signed-out visitors and owners see the page as before). Someone with no company pays for themselves, as the server allows. If billing or a top-up is refused, the page shows the server's message instead of doing nothing.
- **AI usage meter**: progress bar showing current-month token consumption vs the effective budget (tier allowance + top-up balance), color-coded green/amber/red.

### Viewer Invite Flow

Paid subscribers (Consultant Basic/Pro, Team and Enterprise tiers) can invite external client stakeholders as **viewer accounts** — free, read-only users who do not consume a paid seat.

**Invite limits by tier:**

| Tier | Viewer Invites |
|------|---------------|
| Trial | 5 |
| Consultant Basic | 5 |
| Consultant Pro | 15 |
| Team (SME) | Unlimited |
| Enterprise | Unlimited |

**What viewers can do:**
- View any project they have been explicitly invited to (project name, status, progress, milestones, budget summary)
- Update RAID items (risks, issues, actions, decisions, assumptions, dependencies) where they are listed as the assigned owner — including status transitions, inline field edits, posting updates, and editing/deleting their own updates
- Add comments and updates on their assigned RAID items

**What viewers cannot do:**
- Create, cancel, or reverse RAID items
- Create or delete projects, tasks, or any other entities
- Access projects they have not been invited to
- Access administrative settings, API keys or billing. They can open Reports (and AI Query), but only for the projects they were invited to

Viewers remain free and do not consume a paid seat regardless of RAID activity. This lets external stakeholders (e.g., risk owners, vendors) manage the items assigned to them without requiring an upgraded account.

**Invite flow:**
1. The company owner, a PMO or a project manager opens **Settings → Team → Viewer Invites**.
2. They enter the invitee's email address and click **Invite** (the invite doesn't pick projects; the viewer is then added to each project from that project's Team tab).
3. The system checks the inviting user's remaining invite quota. If the quota is exhausted, the invite is blocked with a clear upgrade prompt.
4. An invitation email is sent to the invitee (7-day expiry). If the email does not match an existing account, a viewer account is auto-provisioned on first acceptance.
5. The invitee clicks the link and sees the registration page with messaging that says **"You've been invited to join this organization"** (not "invited as a viewer"). They complete registration (password only — no billing) and land on a read-only project view.
6. If the invitee already has an account, they are redirected to the login page instead of the registration page. After logging in with `?invite=TOKEN` in the URL, the invite is automatically accepted — no separate accept step required.
7. The inviting user can revoke access at any time from their invite management panel.

**Resend invite:** On the **Resources** page, resources with Pending or Expired invite status show a **Resend** link next to the status badge. Clicking it generates a new token, resets the 7-day expiry window, and sends a fresh invite email. Resend is rate-limited to 20 per minute per user. Accepted and revoked invites cannot be resent. An invite with no project whose email belongs to one of the company's resources is resent as that resource's invite (naming them), otherwise as a viewer invite. API: `POST /api/v1/invites/:id/resend`.

**Role:** Invited viewers receive the `viewer` system role. This role has read scope only, plus the ability to update RAID items they own (see Section 45 for RAID role-based permissions).

### Invite Role Restrictions by Tier

The invite system enforces role restrictions based on the organization's subscription tier:

**Consultant Basic / Consultant Pro:**
- Can **only** invite viewers. The role dropdown is hidden in the UI; the backend rejects any non-viewer invite with a 403 error.
- Role changes on existing members are also restricted — consultant-tier admins cannot promote a viewer to a non-viewer role.

**SME / Enterprise (per-seat billing):**
- Can invite any role. Non-viewer invites consume a paid seat.
- If no seats are available, a seat is **automatically added** to the Stripe subscription (prorated). The UI shows an amber note: "Non-viewer invites use a paid seat."
- Promoting an existing viewer to a non-viewer role also auto-adds a seat if needed.

**Trial:**
- Standard invite behavior (no per-seat billing, subject to max user limit).

### Trial Reminder Emails

The `EmailService` sends automated reminder emails to users approaching the end of their 7-day free trial:

| Days Before Expiry | Email Sent |
|--------------------|------------|
| 3 days | "Your trial ends in 3 days" reminder |
| 1 day | "Your trial ends tomorrow" reminder |
| 0 days (expiry day) | "Your trial has ended" notice |

Trial countdown emails go only to people who **confirmed their email**. Someone who signed up but never clicked the confirmation link can't use the account yet, so instead they get **"Reminder: confirm your email to finish setting up your Kovarti PM account"** (no mention of a trial — paid-plan and invited sign-ups get it too) with a fresh 24-hour link, once a day after signing up and once three days after (both inside a 7-day trial). Keys `verify-reminder:{userId}:1day|3day` stop repeats (Oct 2026).

**Addresses the app never emails:** placeholders (`name@example.com`) and staging's test logins on `pm.kpbc.ca`, which has no mailboxes — every send there bounced, and bounces on the Resend account prod shares push real customers' mail toward spam (`isUndeliverableEmail` in `utils/placeholderEmail.ts`, checked in `EmailService.sendEmail`, the one path all mail takes).

A daily cron job runs at **09:00** to scan for trials expiring within the relevant windows and dispatch the appropriate email. Redis-backed deduplication prevents the same reminder from being sent more than once per user per trigger window — if the cron runs multiple times or a user is picked up on consecutive days for the same window, only one email is delivered.

#### Email Design

Both reminder and expired emails use a polished, dark-themed HTML template matching the Kovarti brand:

- **Dark background** (`#0f1117`) with card layout (`#181b23`) and subtle border
- **Kovarti logo** — teal gradient "K" icon + "Kovarti PM" wordmark with teal accent
- **Teal accent bar** at the top of the card (gradient `#0d9488` → `#14b8a6`)
- **Status badge** — amber "Trial ending soon" for reminders, red "Trial ended" for expired
- **Preheader text** — hidden preview text optimized for email client previews
- **Gradient CTA button** — teal pill button with box-shadow, links to `/pricing`
- **Reassurance info points** — 3 emoji-prefixed blocks (e.g., "What you'll keep", "No surprise charges", "Questions?")
- **Footer** — Website / Pricing / Guide links + Terms / Privacy
- **Responsive** — media queries for mobile (≤600px)
- **Dark mode** — `prefers-color-scheme:dark` CSS overrides
- **Outlook** — VML `<v:roundrect>` fallback for the CTA button

The expired email additionally includes plan pricing ("Plans start at just $19/month…") and "Instant reactivation" messaging.

Implementation: `buildTrialEmailHtml()` private method in `EmailService.ts`.

### Trial Abuse Prevention

When a user deletes their account (via `DELETE /api/v1/auth/delete-account`), their email address is recorded in the `deleted_emails` table. If the same email is used to register again, the system skips the 7-day free trial — the new account is created with `subscriptionStatus: 'none'` and the user must select a paid plan to access features. This prevents users from repeatedly deleting and re-registering to obtain unlimited free trials.

- **Table**: `deleted_emails` (control plane DB) — stores `email` and `deleted_at` timestamp
- **Registration check**: case-insensitive email lookup against `deleted_emails` before granting trial
- **Migration**: `079_deleted_emails.sql`

### Signup Flow — Pricing First

All entry points route users through plan selection before registration:

- **Landing page hero** (Oct 2026: "Real schedules. Without the MS Project weight." — for consultants and small PM teams; "From $19 a month" is read from the pricing settings, `hooks/useFromPrice.ts`; AI is said to come with Pro, since the lowest plan has none) — "Start your free 7-day trial" anchor-scrolls to the pricing section; "See how it compares" opens the comparison page
- **Comparison page** `/compare/ms-project` (Oct 2026) — Kovarti vs Microsoft Project (Plan 3) vs Asana: who each is for, list prices (ours: the lowest yearly price ÷ 12, to compare like with like), a 13-row table of what a PM needs, "Choose them if…" boxes and our own gaps (no .mpp — MS Project XML instead; few integrations). Anything not found on the other product's own page says "Not listed on its plan page", never "not built in". Facts about the other products come only from microsoft.com / asana.com, dated ("as of October 2026"), re-checked every quarter; a row that can't be confirmed is dropped. Linked from the landing nav, the public navbar and footer; in `sitemap.xml`; its own title, description and canonical (`useSEO`)
- **Landing page nav** — both "Pricing" and "Get Started" anchor-scroll to `#pricing`
- **Login page** — "Sign up" link routes to `/pricing`

From the pricing cards, users choose their plan:

- **"Start Free Trial"** on the Trial card links to `/register` for standard registration with a 7-day trial
- **"Subscribe"** on paid plan cards links to `/register?tier=<tier>&billing=<billing>`, which creates the account and redirects to Stripe checkout

The `/register` page remains directly accessible for invite links and direct URL access.

**Registration form (shortened Oct 2026):** four fields — Your name, Work email ("You'll sign in with this"), Company (optional) and Password (show/hide eye, no confirm box). No username field: the server makes one from the email, and sign-in accepts the email. Heading "Start your free 7-day trial", button "Start my free trial"; invite ("Join …") and paid-plan ("Subscribe to …") sign-ups keep their own headings. The button stays disabled until the Terms of Service box is ticked and a password is entered. Why: 84 people opened the form in 11 days and 1 finished. After sign-up the "Confirm your email" screen names Gmail's Updates tab, where our own test email landed.

### Pricing Page

The Pricing page (`/pricing`) presents the Free Trial tier and three paid tiers (Consultant Basic, Consultant Pro, Team) with monthly/annual billing toggle and a 17%-save badge on annual plans. Each plan card shows:

- Price and billing period
- AI token allowance with **practical usage equivalents** (e.g., "~100 AI chats, 50 risk scans, or 25 reports/mo") so users understand what their token budget means in real terms
- Feature list with checkmarks
- Start Free Trial / Subscribe / Switch Plan / Current Plan button (context-aware based on auth state and current tier)

Below the plan cards, a **Feature Comparison Matrix** provides a side-by-side table across 4 tiers (Trial, Consultant Basic, Consultant Pro, Team). Enterprise is not shown on the page (`HIDDEN_TIERS`). The summary below lists what the plans include (since October 2026 the trial has every Consultant Pro feature — migration 135 copies Pro's feature settings to the trial). Features are marked with checkmarks (included), X marks (excluded), or text values (e.g., "3", "1GB", "Unlimited"). The table covers projects, AI tokens, exports, API access, EVM, Monte Carlo, resource management, workflows, portal, intelligence features, meeting tools, MCP, storage, and top-ups.

| Feature | Trial | Consultant Basic | Consultant Pro | Team (SME) | Enterprise (not on the page) |
|---------|-------|-----------------|----------------|-----|------------|
| Projects | 3 | Unlimited | Unlimited | Unlimited | Unlimited |
| AI Tokens/mo | 50K | None | 500K | 500K per seat, pooled | 5M |
| Storage | 100MB | 1GB | 1GB | 5GB | 10GB |
| Viewer Invites | 5 | 5 | 15 | Unlimited | Unlimited |
| Exports | ✓ | ✓ | ✓ | ✓ | ✓ |
| API Keys | ✓ | ✓ | ✓ | ✓ | ✓ |
| EVM | ✓ | ✓ | ✓ | ✓ | ✓ |
| Monte Carlo | ✓ | ✗ | ✓ | ✓ | ✓ |
| Auto-Reschedule | ✓ | ✗ | ✓ | ✓ | ✓ |
| Resource Management | ✓ | ✓ | ✓ | ✓ | ✓ |
| Custom Reports | ✓ | ✓ | ✓ | ✓ | ✓ |
| DAG Workflows | ✓ | ✓ | ✓ | ✓ | ✓ |
| Portal Management | ✓ | ✓ | ✓ | ✓ | ✓ |
| Meeting Intelligence | ✓ | ✗ | ✓ | ✓ | ✓ |
| NL Query | ✓ | ✗ | ✓ | ✓ | ✓ |
| Cross-Project Intelligence | ✓ | ✗ | ✓ | ✓ | ✓ |
| Token Top-Ups | ✗ | ✗ | ✓ | ✓ | ✓ |
| Price (monthly) | Free | $19/mo | $29/mo | $19 per seat (minimum 3) | $79/mo |
| Price (annual) | Free | $190/yr | $290/yr | $190 per seat | $790/yr |

A **Token Top-Up CTA** below the comparison table lets users purchase additional token packs ($10 per 500K).

**Checkout Error Display:** When a Stripe Checkout session fails to initialize (network error, invalid price ID, Stripe API error), the Pricing page displays an **inline error banner** in a styled red alert box.

### SME Access Paths

The SME tier is shown on the public pricing page as **Team**. Other ways in:

1. **Secret Registration URL** — `/register?tier=sme&billing=monthly` (or `billing=annual`). Includes a seat count picker (minimum 3 seats, $19/seat/month). Uses per-seat Stripe checkout on the organization.
2. **Admin Tier Change** — In Admin > Users, click the tier badge on any user row to change their tier via a dropdown. Changing to SME automatically sets the org to per-seat billing with minimum 3 seats.
3. **In-App Upgrade** — the company owner picks Team on the **Pricing** page. (An "Upgrade to SME" card on Account & Billing is built but hidden until the tier is publicly launched — nothing is shown there.)

### Feature Gating

**Free trial (October 2026):** 7 days with every Consultant Pro feature — migration `135_trial_7_days_pro_features.sql` copies Pro's `tier_features` rows to the trial (a feature added to Pro later is decided then) — and 50K AI tokens for the whole trial. The limits that stay are up to 3 projects and 100MB of storage (the 3-project check in `routes/core/projects.ts` is the only route that tests for the trial tier). Everything runs on the trial user's own data; the old canned sample responses (exports, Report Builder templates, AI Query, meeting analysis, portal links, workflows, resources, auto-reschedule, API keys) are removed, and empty lists show the normal "nothing yet" message.

**Examples when there is nothing to analyse yet.** For analyses only, a trial user whose project has nothing to analyse gets a clearly labelled example (`sample: true`; the screen shows an amber "Example — not your project's data" note via `ExampleDataNote`) instead of an empty result:

| Analysis | Example shown when |
|----------|--------------------|
| Monte Carlo | the schedule has no tasks |
| EVM forecast / EVM Dashboard | the project has no tasks |
| Status report | the project has no tasks |
| RAID report | the project has no RAID items |
| Strategic risk scan | the project has no tasks |
| Portfolio Intelligence, Anomaly Detection | the user has no projects to scan |
| What-if / baseline scenarios | the project has no tasks |

With an example, Email, Schedule and Download of that report stay unavailable because it is not the user's data. Paid users with no data get the normal empty result. The check is one indexed lookup (`src/server/utils/trialSample.ts`: `showTrialExample`, `projectHasTasks`, `projectHasRaidItems`); `src/server/__tests__/routes/trialRealResults.test.ts` covers the behaviour and guards that no route swaps in canned data just because the user is on the trial.

**Still not on the trial:** Token Top-Ups (buying needs a payment account, which a trial doesn't have). Cloud storage connectors (BYOS) are on the trial with Pro's limit of 100 documents per project since 2026-10-12 (the trial is full Pro). A plan-gated request that is refused returns HTTP 403 `UPGRADE_REQUIRED`, and the app opens its **Part of a paid plan** window — or, when the person's trial or subscription has ended, says so ("Your trial or subscription has ended…").

Client-side gating provides an early upgrade prompt but is not the security boundary — enforcement is always server-side.

**Implementation notes:**

- When a trial ends, the global subscription guard (`middleware/requireSubscription.ts`, run from the auth middleware) blocks POST/PUT/PATCH/DELETE for the expired account; reading stays allowed.
- Paid features end with the plan too (2026-10-12): `requireFeature` / `hasFeature`, `requireTier` and the AI budget check all ask whether the plan is in force (`planInForce` in `utils/memberSubscription.ts`, the write guard's rule): paid, past due, or a trial that hasn't ended; awaiting payment never; a team member whose own record lags is covered by the company's plan (never the owner — their own record is the plan); a viewer goes by the company only. The company's plan is the organisation row on per-seat billing and the **owner's own record on flat billing** (`companyPlan` — Stripe updates only the owner there). Before, an ended trial or a cancelled company kept every paid feature on screens that only read, AI included. A refusal because the plan ended says so ("Your trial or subscription has ended…"), not "part of a paid plan". The admin's support visit is not judged by a plan.

### Launch Offer

#### Overview

Kovarti offers a limited-time launch promotion for early subscribers:

- **20% discount** on the annual Consultant Pro plan (first year only)
- **Founders badge** granted to early Pro annual subscribers — displayed on the user avatar and billing page
- **30-day prorated refund guarantee** on annual plans

#### How It Works

- The launch offer is controlled by two environment variables: `LAUNCH_OFFER_ENABLED` (boolean) and `STRIPE_LAUNCH_COUPON_ID` (Stripe coupon ID)
- When enabled, the 20% discount is automatically applied at Stripe checkout for Consultant Pro annual subscriptions
- The discount uses a Stripe Coupon with `duration: once` (first invoice only) and an optional `redeem_by` expiry date
- Founders badge is granted automatically when a Pro annual subscription is created during the launch period
- Pricing pages show strikethrough original price, discounted price with "20% OFF" badge, and savings amount

#### Founders Badge

- Displayed as a gold star icon on the user's avatar in the TopBar
- Shown as an amber "Founder" badge on the Account & Billing page
- Revoked automatically if the user requests a refund (via Stripe `charge.refunded` webhook)
- Stored as `is_founder` boolean and `founder_at` timestamp on the users table

#### Refund Policy

- Annual plan subscribers can request a prorated refund within 30 days
- Refunds are processed manually via the Stripe dashboard
- The `charge.refunded` webhook automatically:
  - Increments the user's `refund_count`
  - Revokes the Founders badge (`is_founder = false`)
  - Logs a `refund_processed` subscription event
  - Flags abuse if `refund_count > 1` via the audit ledger

#### Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `LAUNCH_OFFER_ENABLED` | Enable/disable the launch offer | `false` |
| `STRIPE_LAUNCH_COUPON_ID` | Stripe coupon ID for the discount | (empty) |

#### Pricing Display

- All prices shown in USD
- "Try free for 7 days. Upgrade anytime." subtitle on all pricing pages
- "30-day prorated refund guarantee on annual plans" shown with shield icon
- Pricing cards use dark styling on landing pages for visual consistency

---

## 23. Dashboard

All users see a single dashboard (`DashboardPM` via `DashboardRouter`) instead of the previous role-based dashboards. The dashboard is customizable per-user via a **Customize** dropdown that toggles widget sections on/off, with selections persisted in `localStorage`.

### Scope Toggle

When a user's own projects are a subset of the full portfolio (e.g., a `team_member` vs an `admin`), a **My Projects / All Projects** toggle appears in the header. Switching scope updates KPI tiles, the projects table, issues trend chart, milestones, and budget watch. The selected scope persists in `localStorage`.

### Widget Sections

| Widget | Description |
|---|---|
| **KPI Tiles** | 6 tiles: Portfolio Health, Overdue Tasks, Open Risks, At-Risk Projects, Budget Variance, Budget Utilization. Health and Overdue tiles show 7-day trend arrows (improving/declining/stable) computed from `AnalyticsSummaryService.trendIndicators`. |
| **Portfolio Intelligence** | AI-generated health score, risk summary, budget status, key insights, and optional AI narrative |
| **Projects Table** | Sortable table with health score column (colored dot + numeric), status, priority, progress, budget, end date |
| **Issues Trend** | SVG line chart showing issues created vs resolved per week (8-week window), with net change badge |
| **Milestones** | Upcoming milestones with project name, date, and days-until badge (green/red) |
| **Budget Watch** | Portfolio summary row (total allocated/spent, utilization %, over-budget count badge), top 5 projects by spend % with burn-rate-vs-progress indicator (red up arrow if burn exceeds progress, green down if under budget), progress marker on spend bar, and dollar amounts |
| **Recent Activity** | Latest notifications feed with filter pills (All / Agent / Risk / Budget / Meeting / System) and date grouping (Today / Yesterday / Earlier). Click any notification to navigate to the linked entity and mark it as read. "View All" link navigates to the full notifications page. |
| **Health Trends** | Sparkline health history per project |
| **Sprint Velocity** | Per-project velocity sparklines with average badge, trend arrow, sprint-over-sprint delta percentage, and commitment ratio (delivered vs committed). Portfolio aggregate row when multiple agile projects exist. Only shown for agile/hybrid projects. |
| **Sprint Snapshot** | Active sprints across projects with day progress, task completion bar, and velocity trend (default: off) |
| **Goals** | Objectives sorted by urgency with progress bars, status badges, and due dates. "View All" links to the Goals page (default: off) |
| **Team Workload** | Summary stats row (active resource count, overallocated count), per-resource task counts with horizontal bars, overload indicator (15+ tasks), multi-project overallocation warning (3+ projects, red octagon icon), capacity hours display, and color-coded avatar rings for flagged resources (default: off) |
| **Change Requests** | Status summary showing pending, approved, and rejected counts with colored badges. Top 5 pending CRs with project name and days waiting. Link to drill down into the full change request view. (default: off, enable via Customize dropdown) |

#### Widget Sizes

Each widget supports three layout sizes, selectable per-widget:

| Size | Grid columns | How to set |
|------|-------------|-----------|
| **Full width** | 12 (spans the full row) | Default for most widgets |
| **Half width** | 6 (2-column layout) | Click the resize handle on the widget, or use the **F/H/T** size buttons in the Customize dropdown next to the widget checkbox |
| **Third width** | 4 (3-column layout) | Same resize handle or size buttons |

A **resize handle** appears on each widget when hovered — clicking it cycles through Full → Half → Third → Full. Size preferences are persisted alongside enabled/order preferences via `GET/PUT /api/v1/users/me/dashboard-preferences`. **Reset Layout** in the Customize dropdown resets all widget sizes to their defaults in addition to restoring default order.

### Backend Endpoints

Three new endpoints under `GET /api/v1/dashboard/`:
- **`/overdue-tasks`** — Tasks past due date, ordered by overdue days (limit 50)
- **`/issues-trend`** — Created vs resolved task counts per week bucket (fills empty weeks with zeros)
- **`/milestones`** — Upcoming milestones within 7 days past to future

All three support `?scope=portfolio` to bypass user filtering. Global roles (`admin`, `executive`, `pmo`) see all projects by default.

Additionally, `GET /api/v1/projects` and `GET /api/v1/analytics/summary` now accept `?scope=portfolio` to return unfiltered results regardless of user role.

---

## 24. Mobile-Optimized Views

The application includes mobile-optimized layouts that activate automatically on screens narrower than 768px (the `useBreakpoint()` hook, shared across all pages).

### Landing Page Mobile Navigation

On the public landing page, the horizontal navigation link row is replaced by a **hamburger menu** on mobile viewports (below 768px). Tapping the hamburger icon opens a vertical nav overlay with the same links. This prevents the nav from wrapping or overflowing on small screens.

### Bottom Navigation Bar

A fixed bottom navigation bar (`BottomNav`) replaces the sidebar on mobile, providing quick access to:
- Dashboard, Projects, Timesheet, Notifications, and More (opens sidebar overlay)

The main content area receives bottom padding (`pb-20`) to prevent overlap with the bottom nav.

### Mobile Task Cards

The `TaskCardMobile` component displays tasks in a touch-friendly card format with:
- Task name, status pill, priority badge, assignee, and due date
- Quick status cycle button (tap to advance: pending -> in_progress -> completed)
- Comfortable tap targets (min 56px height)

The `TaskListMobile` component wraps multiple cards with filter chips (status filter, "My Tasks" toggle).

### Mobile Schedule View

On mobile, the project Schedule tab renders a dedicated mobile experience with a **view switcher** offering three modes. The mobile view initializes from the desktop view mode — if you selected Kanban or Calendar on desktop, the mobile view starts with that mode. All other desktop modes (Gantt, Table, Network, Burndown) map to List on mobile.

- **List view** — scrollable card-based task list using `TaskCardMobile` components with touch-optimized interactions.
- **Kanban view** — mobile-friendly Kanban board with horizontal scrolling columns.
- **Task calendar view** — responsive calendar with Month/Week/Day modes.

The view toggle persists the selected mode. Each `TaskCardMobile` card supports:

- **Swipe-to-complete** — swipe right on a pending or in-progress task to reveal a green "Swipe to complete" background. Swipe past 80px and release to mark the task as completed. Completed and cancelled tasks cannot be swiped.
- **Status tap cycling** — tap the status badge to cycle through pending → in_progress → completed → pending. Cancelled tasks are excluded from cycling.
- **Touch-friendly layout** — 56px minimum height tap targets, priority badge, assignee, and due date displayed compactly.

### Mobile Timesheet

On mobile, the timesheet displays a card-per-day layout instead of the grid table. Each card shows the date, total hours, and a compact entry list. Week navigation is preserved.

### Responsive Layout Improvements (UI Improvement Sprint)

Several pages received targeted responsive fixes to avoid overflow and cramped layouts on small screens:

- **Notifications Page** — Severity summary cards use `grid-cols-2 sm:grid-cols-4`, stacking into two columns on mobile instead of forcing a fixed four-column layout.
- **Agent Proposals Page** — Proposal history stat cards use the same `grid-cols-2 sm:grid-cols-4` pattern.
- **Goals Page** — The new/edit goal modal form grid changes from a fixed `grid-cols-3` to `grid-cols-1 sm:grid-cols-3`, stacking fields vertically on mobile.
- **Resource Management Page** — The tab bar uses `overflow-x-auto` with `min-w-max` tabs for horizontal scroll instead of wrapping; tab labels display shortened names on mobile; the resource table container switches from `overflow-hidden` to `overflow-x-auto` so wide tables scroll cleanly.
- **Project Detail Page** — Action buttons consolidated into a single **Actions** dropdown (Save as Template, Export CSV/XML/PDF, Print); tab navigation changes from `flex-wrap` to `overflow-x-auto` horizontal scroll with `min-w-max` tab items.
- **Portfolio Page** — Project Comparison, CPI/SPI, and Resource Utilization tables get `min-w-[600–700px]` so wide data tables scroll horizontally instead of compressing columns.

### Mobile-Responsive Gantt (Touch Gestures)

Touch support is added to all Gantt chart drag interactions, enabling full use on tablets and touch-enabled laptops:

- **Bar drag (move/resize)**: `touchstart` on a task bar initiates the drag, `touchmove` updates the bar position in real time, and `touchend` commits the date change. Works for both moving (whole bar) and resizing (right edge).
- **Progress drag**: touch-drag the progress handle within a task bar to adjust the completion percentage.
- **Drag-to-create**: touch-drag on an empty timeline area to create a new task with pre-filled dates, mirroring the mouse-based drag-to-create behavior.
- Touch events use `touch.clientX` / `touch.clientY` to mirror existing mouse handler logic.
- `preventDefault` is called on `touchmove` to prevent page scrolling while a drag operation is in progress.
- Only single-finger gestures are recognized; multi-touch is ignored.

---

## 25. Dark Mode

A global dark theme is available throughout the application. The user toggles it via the **dark mode button** in the TopBar. The selected theme is persisted in `themeStore` (localStorage) and applied immediately by adding the `dark` class to the root `<html>` element. All UI components and pages use Tailwind `dark:` variant classes so colours, borders, and backgrounds switch automatically.

**Full coverage:** Every page in the application has `dark:` companion classes — including all auth pages (Login, Register, Forgot/Reset Password, Verify Email), public pages (Landing, Pricing, Privacy, Terms), dashboard pages (Executive, Portfolio, Analytics), tool pages (Report Builder, Workflow, Monte Carlo, Scenario Modeling), admin pages, and all shared components (report designer/preview, lessons cards, task form modal, notification bell, time tracking, custom fields, attachments, templates, timesheet grid, etc.).

**Settings page (up to 13 tabs):** Profile, Team, Company holidays, Sample project, Rate card, Support visits, Notifications, Display, Accessibility, AI Context, API Keys, Webhooks and Danger Zone all have full dark mode coverage (Team and Rate card show for admin/PM/PMO; Rate card also read-only for finance officers; Support visits for the owner or PMO; Sample project for the owner, admin or PMO — `SettingsPage.tsx`). Toggle tracks, form panels, badges, code blocks, and the danger zone destructive section each have dedicated `dark:` variants.

**Admin page:** Role badges, stat card icon colors, tier badges, reset-token banner, and the header icon all have dark variants. The user search bar and AI Usage tab sortable columns also render correctly in dark mode.

**Command Palette:** Modal background, search input, ESC badge, status/severity/priority badge colors, quick action items, search result items, and the empty state all support dark mode.

**Badge & status polish (9 pages):** All severity, status, and category badges across the following pages have `dark:bg-*-900/30` / `dark:text-*-400` dark variants — ensuring no washed-out or invisible badges in dark theme:
- **ProjectDetailPage** — context card icon wells (purple/blue/green/red/orange), progress bar tracks (`dark:bg-gray-700`), presence avatar border rings.
- **NotificationsPage** — critical/high/medium/low severity badges; active filter card.
- **PortfolioPage** — STATUS_COLORS map (active/planning/on_hold/cancelled).
- **WorkflowPage** — node type colors (trigger/condition/action/approval/delay); execution status badges (completed/failed/waiting/running); header icon well.
- **LessonsLearnedPage** — amber recommendation box; positive/negative impact badges.
- **ReportsPage** — report type badges (weekly-status/risk/budget/resource) in both REPORT_TYPES and badgeColorMap.
- **IntakeFormsPage** — status badges (submitted/under_review/approved/rejected/converted); submissions table made horizontally scrollable.
- **AIInsightsTab** — risk level, impact level, and severity badges across all levels.
- **AccountBillingPage** — subscription status badges (trialing/active/past_due/canceling).

**Auth & Remaining Dark Mode (10 items):** Auth page error banners (Login, Register, Onboarding, ForgotPassword, ResetPassword) and success state icons (Register, ResetPassword) now have proper dark mode styling. Fixed all 16 non-standard `gray-750` class occurrences across 13 files (gray-750 does not exist in Tailwind v3, replaced with `gray-700`). AgentProposalsPage received comprehensive dark mode coverage — triage section, modal interior, table/tab bar, autonomy/eligibility cards, status filter pills, and page title. TimesheetPage active tab contrast fixed (`dark:bg-gray-700` instead of invisible `dark:bg-gray-800`). AgentActivityTab result badges, row backgrounds, and pagination styled for dark mode.

**Components Dark Mode (56+ items, fully polished):** WorkloadHeatmap (heatmap container, header, thead, rows, heat colors, legend, resource pool skills badges, capacity/email text), QuickActions (border, text, hover variants), TaskPrioritizationPanel (priority/impact colors, AI badge, summary cards, task rows, score bar track, expand toggle, explanation box, error/success banners), QueryInput (input bg/border/text, search icon), ChangeRequestDetail (6 status colors, 5 category colors, priority colors, approval timeline, actions section, workflow selector, meta/description text, current step indicator), ChangeRequestList (hover state), ChangeRequestForm (modal bg/border, header, labels, inputs, cancel button, error text), CustomizeDropdown (trigger button, dropdown panel, group labels, menu items, dividers, reset button), ErrorBoundary (page bg, card, icon, text, error message bg, report button), CustomFieldEditorModal (add option button hover), IntakeFormDesigner (field type badge colors with `dark:bg-*-900/30` / `dark:text-*-400` for all 6 types, back button hover, form metadata card bg/border, labels, inputs), IntegrationConfigModal (modal bg, header border, title text, close button hover, field labels, input hints), SyncLogPanel (status badge colors for success/partial/failed with `dark:bg-*-900/30` variants, panel bg, header border/text, sync button, log entry cards), ReportScheduleModal (inactive toggle track `dark:bg-gray-600`), ResourceLevelingPanel (header card, before/after toggle, adjustment/reassignment tables, error/success banners, reassign button), IntakeReviewPanel (5 status badge colors, submission info cards, review action buttons, review notes textarea, convert-to-project confirmation, success banner), MeetingResultPanel (priority/severity/type badge colors, tab bar, action items/decisions/risks/task updates tables and cards), ResourceForecastPanel (summary KPI cards, bottleneck callout cards with task chips, burnout risk badges, skeleton loading, empty state), AvailabilityCalendar (type color badges, container, calendar grid, form inputs/labels, entries list, legend), WorkflowNodeEditor (all labels, selects, inputs across 5 node types), WorkflowEditor (modal bg, header, form labels/inputs, approval steps with bg/border, action select, cancel button, error text), IntakeSubmissionForm (header, form container, dynamic input classes, labels, checkbox text, cancel button, error text), CapacityChart (container, header, legend text, empty state), ExecutionDetail (5 status color maps with dark variants, timeline line, node type/status badges, output data bg, error text, resume button), RebalanceSuggestions (4 type badge colors, container/cards, confidence bar track, description/impact text, apply button, empty state), NetworkDiagramView (zoom controls, legend, diagram container, error/empty state), MonteCarloHistogram (legend text, empty state), ResourceHistogram (container, header, select dropdown, legend text, empty states), SCurveChart (legend text, empty state), CriticalityIndex (legend text, empty state), PieChart (legend text, empty state), BurndownChart (legend text, empty state), TornadoDiagram (legend text, empty state), VelocityChart (legend text, hover tooltip, empty state), WidgetGrid (empty state card, grip icon), LineChart (empty state), DynamicChart (container card bg/border, heading text, empty state), AIChatContext (5 context badge color entries with dark variants), BarChart (empty state), PortalLinkManager (full component — cards, inputs, labels, status badges, action buttons, empty/error states), TaskActivityPanel (border, comment badge, input, heading text, comment/activity text), TaskCardMobile (statusStyles and priorityStyles color maps with dark variants, fallback badges), TemplatePicker (5 category color entries with dark variants, import label, drop zone border), ColumnPickerDropdown (trigger button bg/text, checkbox borders), TemplateCustomizeForm (task list inner border, hover state, checkbox border), TimeTrackingTab (inactive tab text/hover, checkbox border), TaskFormModal (milestone checkbox border), ViewerInvitePanel (4 status badge colors with dark variants), TimeLogForm (checkbox border), CustomFieldsSection (checkbox border), ResourcesTab (inactive tab text/hover), RAIDDetailPanel (fallback status badge), and SaveAsTemplateModal (tag input border/bg). A final polish pass fixed 79 remaining gaps across 37 files: progress bar tracks (`bg-gray-200` → `dark:bg-gray-700`), table header/cell text colors, checkbox input borders, color map fallback strings, inactive tab hover states, close/action button hover colors, spinner borders, and the App.tsx loading screen background.

**Dark mode & accessibility polish (11 items, July 2026):** ReportScheduleModal form inputs (all selects, time input, textarea) now have `dark:bg-gray-900 dark:text-white`; the active toggle gained `role="switch"` and `aria-checked` for screen reader accessibility. ChangeRequestsPage "New Workflow" button changed from invisible `bg-gray-900` to `dark:bg-gray-600` in dark mode. Ten chart tooltip overlays (BurndownChart, SCurveChart, ActualVsEstimatedChart, MonteCarloHistogram, LineChart, PieChart, CapacityChart, ResourceHistogram, NetworkDiagramView, GanttChart) gained `dark:bg-gray-700` so they remain visible against the dark background. IntegrationConfigModal and SyncLogPanel close buttons gained `aria-label="Close"`. An invalid Tailwind class `bg-gray-150` in TableView was corrected to `bg-gray-200`. The dead "Apply" button in RebalanceSuggestions (disabled with "Coming soon" tooltip) was removed. PrelaunchLandingPage was moved from eager to lazy loading (only used on kovarti.com hostname, saves bundle size for all other users). A pervasive `hover:bg-gray-50 dark:bg-gray-900` pattern across 16 files (which applied a permanent dark background instead of hover-only) was fixed by removing the rogue `dark:bg-gray-900` class, leaving only `dark:hover:bg-gray-700`. Duplicate `react-router-dom` imports in GoalsWidget and RecentActivityWidget were consolidated. Split React imports in ResourcesTab, TimeTrackingTab, and MonteCarloPage were consolidated into single import statements.

**Dark mode & UI polish batch 2 (40 files, July 2026):** Fixed a pervasive unconditional `dark:bg-gray-800` hover pattern (should be `dark:hover:bg-gray-700`) across ReportScheduleModal, ReportPreview, ReportDesigner, IntakeFormsPage, LessonsLearnedPage, PortfolioPage, and ReportsPage. Fixed unconditional `dark:bg-primary-900/*` hover patterns across QueryPage, ReportBuilderPage, WorkflowPage, IntegrationsPage, ProjectDetailPage, ScheduleTab, TeamTab, and LessonsLearnedPage. Added `dark:border-gray-700` to light-only borders in TermsPage, PrivacyPage, UserGuidePublicPage, AnalyticsPage, and SavedViewsDropdown. Added dark mode styling to admin action buttons in AdminPage, AdminTenantsPage, and AdminPricingPage. Added `overflow-x-auto` to table wrappers in BacklogView, PerformancePanel, AdminRevenuePage, and SettingsPage. Fixed responsive grid breakpoints (`grid-cols-3` → `grid-cols-1 sm:grid-cols-3`) in AdminUsersPage, AdminAiUsagePage, AdminOperationsPage, IntakeReviewPanel, and RiskFormModal. Fixed z-index layering — AI chat panel and floating button reduced from z-40 to z-20 (below TopBar z-30). Fixed RAIDDetailPanel fixed width on mobile (`w-[520px]` → `w-full sm:w-[520px] max-w-full`). Added KanbanBoard swimlane header `overflow-x-auto`. Added TimesheetPage border dark variant. Added VerifyEmailPage icon container dark backgrounds. Added `aria-label` attributes to icon-only buttons in NotificationsPage, ChangeRequestDetail, ReportBuilderPage, AISummaryBanner, and StandupSummaryWidget.

**UI Audit Sprint 1 (10 findings, July 2026):** Nine shipped features (Monte Carlo, Scenarios, Workflows, Report Builder, Intake Forms, Integrations, Agent Proposals) now have sidebar navigation entries — previously reachable only by typing URLs. The breadcrumb system has a complete label map for all 44 routes, eliminating the bug where short segments like "goals" and "query" were incorrectly uppercased to "GOALS" and "QUERY". KPI tiles on the dashboard are now rendered as `<Link>` elements instead of `<div onClick>`, making them keyboard-navigable and screen-reader accessible with focus-visible rings. The "Read-only monitoring" chip was removed from the dashboard header. The "Last refreshed" footer timestamp now uses react-query's `dataUpdatedAt` with relative time formatting ("updated 4 min ago") instead of `new Date()` which showed the render time. "PM Assistant v1.0" in the footer was changed to "Kovarti PM". The PWA `theme-color` was changed from indigo (#6366f1) to teal (#0d9488) to match the app's actual brand. Dashboard default widgets were reduced from 13 to 4 (KPI tiles, Projects table, Morning Briefing, AI Suggestions) — remaining widgets are opt-in via the Customize dropdown. The Morning Briefing widget uses 4 quadrants: **On Fire** (overdue tasks + critical risks), **Pending Approvals** (CRs + proposals, hidden for viewers), **Due Soon** (tasks + milestones), and **RAID Watch** (blocked tasks, overdue action items, open issues). All items are clickable rows showing the project name and linking to the relevant project tab. *(Redesigned September 2026: the four boxes now sit two per row, each heading shows a count, On Fire is split into separate "Overdue tasks" and "Risks" sections so risks can no longer push overdue work out of sight, and every item is two lines — full name with a coloured status tag, then project code · project name · row · owner. Due Soon shows real due dates; Pending Approvals breaks unread notifications into critical / high / other; RAID Watch shows what a blocked task is waiting on.)* *(Re-organised by project, late September 2026 — see **Morning Briefing by project** below.)* Bottom nav label "Alerts" was renamed to "Notifications" for consistency with the sidebar. The sidebar's active indicator bar now positions correctly (added `relative` to the containing Link). A global `:focus-visible` ring (primary-500, 2px offset) was added to `index.css` for keyboard navigation across the entire application. Dark mode links now show an underline on hover for discoverability. Bottom nav labels were raised from 10px to 12px for readability.

**UI Audit Sprint 2 — Visual System Unification (6 findings, July 2026):** The Tailwind config now aliases `gray` to the warm stone ramp, eliminating the two-temperature neutral issue where sidebar (stone) and app chrome (cool gray) had visibly different tones in dark mode. All hardcoded `teal-*` classes across 12 component files were replaced with `primary-*`, ensuring the brand token system is actually used and any future brand change propagates automatically. The landing page's blue→cyan gradients were restyled to primary→cyan (teal) to match the app's identity. Feature card accents, shadows, and icon backgrounds all use `primary-*` tokens. The trust line ("No credit card · 14-day trial · Setup in minutes") contrast was raised from `text-slate-500` to `text-slate-300` and the footer from `text-slate-600` to `text-slate-400` for WCAG AA compliance on the dark background. The onboarding page's purple-pink gradient was replaced with `bg-gray-900` (consistent with login) and the green check icon was replaced with the "K" brand mark.

**UI Audit Sprint 6 — Accessibility, Branding & Onboarding (5 findings, July 2026):** Landing page feature cards now have full keyboard and tap support: `tabIndex={0}`, `onFocus`/`onBlur` handlers, `onClick` toggle for expanded detail, and `aria-expanded` on the card element, making them operable without a mouse. The hero SVG mockup (previously `hidden lg:block`) is now visible on mobile to give all users a preview of the product. A `useReducedMotion()` hook reads the `prefers-reduced-motion: reduce` media query; all six SVG mockup components on the landing page accept a `static` prop and suppress all SMIL `<animate>` / `<animateTransform>` elements when the user has requested reduced motion. System-level high-contrast CSS overrides were added to `index.css` using `prefers-contrast: more` media query and attribute selectors (to avoid Tailwind PostCSS conflicts), boosting muted text (gray-400/500 → gray-700 / gray-300), borders (gray-200/300 → gray-500; gray-600/700 → gray-400), and placeholder text to WCAG AA levels. All Mjuzi AI surfaces in the sidebar were unified under a "Mjuzi AI" nav section: "Ask AI" was renamed to "AI Query", the Agent Proposals page was renamed to "AI Proposals", and the chat panel header was changed from "AI Assistant — Powered by Claude" to "Mjuzi AI Chat"; the QueryPage and AgentProposalsPage titles and cross-references were updated; i18n keys updated in en/fr/es. A new "See it in action" section was added to the landing page between features and pricing, featuring three alternating content rows with static SVG mockups; the hero's secondary CTA was changed from "View Pricing" to "See how it works" (anchoring to `#see-it-work`); the refund policy was wrapped in a `details`/`summary` accordion; and tier names in the comparison table got parenthetical descriptors. The onboarding flow was rewritten as a 3-step wizard: Step 1 collects full name, role (dropdown), and methodology preference; Step 2 offers an optional first project from a template; Step 3 is a completion screen with navigation links. The backend `updateProfile` endpoint now accepts a `role` parameter that is applied only when `fullName` is null (first-time profile save). The `apiService.updateProfile()` helper was extended with the optional `role` parameter.

**UI Audit Sprint 5 — Copy, Performance & Navigation (4 findings, July 2026):** The sidebar token meter was redesigned: it now only appears when AI usage reaches ≥70%, showing a warning label ("AI usage high" at ≥70%, "AI usage critical" at ≥90%) with amber/red colours and a link to the Account page for details — below 70% the indicator is hidden entirely. All loading/empty-state microcopy was standardised: three-dot ellipsis (`...`) was replaced with the typographic ellipsis character (`…`) across 67 component files, and generic "Loading…" text was replaced with contextual messages ("Loading API keys…", "Loading agent activity…", etc.). The Projects page search was upgraded with a 200ms debounce and memoised filtering via `useMemo` for smoother performance on large project lists. Schedule deep-linking was added: the Project Detail page now reads a `?tab=` URL search parameter (e.g. `/project/:id?tab=schedule`) to open directly on any tab. Pinned projects in the sidebar gained a calendar icon shortcut (visible on hover) that deep-links to the project's schedule tab.

**UI Audit Sprint 4 — Density & Disclosure (4 findings, July 2026):** KPI tiles on the dashboard were reduced from six to four by merging the overlapping pairs: "Budget Variance" and "Budget Utilization" are now a single "Budget" tile showing variance as the main value and utilization as a subtitle; "Open Risks" now includes an "X projects at risk" subtitle, replacing the separate "At-Risk Projects" tile. The grid changed from 6 columns to 4. The Projects page gained a table/card toggle (persisted in localStorage) — table mode shows sortable columns (name, status, health, progress, methodology, end date) with click-to-sort headers, progress bars, and health labels. The AI assistant panel now defaults to closed instead of permanently reserving 380px on every route; the floating toggle button remains visible for users who want it open. The My/All Projects scope toggle on the dashboard is now always visible; when the user can already see all projects, the "All Projects" button is disabled with a tooltip instead of disappearing.

**UI Audit Sprint 3 — Command Palette & Navigation (4 findings, July 2026):** The command palette (Ctrl+K / Cmd+K) was rewritten into a true command center. On open it now shows Recent commands (persisted in localStorage), Actions (New Project, Log Time, Ask AI, Build Report), and Navigate commands ("Go to Dashboard", "Go to Projects", etc.) for all 24 app routes. Typing a single character filters the command list; typing 2+ characters switches to the existing entity search (projects, tasks, risks, etc.). The palette now uses the `useModal` hook for proper focus trapping, Escape-to-close, and focus restoration — the duplicate Cmd+K listener inside CommandPalette was removed (TopBar's listener is the single source of truth). A keyboard shortcut cheat sheet overlay opens with the `?` key, listing all available shortcuts. Two-key `g+d`, `g+p`, `g+n`, `g+s` chord shortcuts navigate to Dashboard, Projects, Notifications, and Settings respectively. The Settings page was removed from role-gated access in the sidebar — all roles can now access personal preferences, not just admin/project_manager/pmo.

---

## 26. Project Milestones

Any task can be marked as a milestone by setting `is_milestone = true`. Milestone tasks render as **diamonds** on the Gantt chart (zero-width diamond icon centred on the task date) rather than as horizontal bars. Milestones are still full tasks — they carry status, assignee, and dependency information — but conventionally have zero estimated duration.

---

## 27. Multi-Dependency Support

Each task supports up to **20 predecessors**. Dependencies are stored in a `task_dependencies` junction table (with `ON DELETE CASCADE`) rather than columns on the task row, allowing any number of predecessors per task.

### Dependency Types and Lag

Each individual predecessor relationship carries its own type and optional lag:

| Type | Meaning |
|------|---------|
| **FS** (Finish-to-Start) | Successor starts after predecessor finishes (default) |
| **FF** (Finish-to-Finish) | Successor finishes no earlier than predecessor finishes |
| **SS** (Start-to-Start) | Successor starts no earlier than predecessor starts |
| **SF** (Start-to-Finish) | Successor finishes after predecessor starts |

An optional **lag** (positive integer, days) can be added to any individual dependency to introduce a waiting period. Negative lag (lead time) is also supported. CPM forward/backward pass calculations respect all four types and lag values across all predecessors, taking the maximum constraint when a task has multiple predecessors.

### API Payload

On task create and update, pass a `dependencies` array. Each entry has:

```json
{ "dependencyId": "<taskId>", "dependencyType": "FS", "lagDays": 0 }
```

Omitting `dependencies` leaves existing dependencies unchanged. Passing an empty array `[]` clears all predecessors.

### Predecessor Display Format

Multiple predecessors are displayed as a comma-separated list in compact **row-number notation** matching MS Project conventions:

| Display | Meaning |
|---------|---------|
| `3` | Finish-to-Start dependency on row 3 (FS is default, omitted for brevity) |
| `7SS` | Start-to-Start dependency on row 7 |
| `3FS+2d` | Finish-to-Start on row 3 with 2-day lag |
| `12FF-1d` | Finish-to-Finish on row 12 with 1-day negative lag (lead) |
| `3FS+2d,5SS,7` | Three predecessors on rows 3, 5, and 7 |

**Row numbers are fixed** (September 2026), like MS Project's ID column: the number is the task's position in the full plan with every phase expanded. Column sorting, filters, search and collapsed phases never renumber rows, so a predecessor typed while the grid is sorted or filtered still points at the right task. Previously both views numbered only the visible rows in their current order, so sorting by Start could turn row 6 into row 8.

This format is also used in CSV export, matching MS Project's export convention.

### Dependency Health Badges

Each predecessor in the list displays a colour-coded health dot indicating that predecessor's status:

| Colour | Meaning |
|--------|---------|
| Green | Predecessor is **completed** — dependency satisfied |
| Yellow | Predecessor is **in progress** — being worked on |
| Red | Predecessor is **overdue** — not completed and past its end date |

Health badges appear in the Table view Predecessor column, the Gantt left panel Pred column, and Gantt bar tooltips. Dependency arrows on the Gantt chart are drawn for each predecessor and colour-coded by health status (green, yellow, or red). Hovering over any dependency arrow shows a native tooltip with the predecessor name, successor name, dependency type, and lag days (e.g., "Design → Build (FS, 2d lag)").

### Interactive Dependency Drawing (Gantt)

In the Gantt chart, dependencies can be created visually by dragging between task bars — matching the MS Project interaction model:

1. **Hover over a task bar** to reveal two small connector dots at the left (start) and right (finish) edges.
2. **Click and drag** from a connector dot toward another task bar. A dashed blue preview line follows the cursor.
3. **Release** over the target task bar. The target edge (start or finish) is determined by which half of the bar the cursor lands on (left half = start, right half = finish).
4. The dependency type is inferred from the source and target edges: finish→start = FS, start→start = SS, finish→finish = FF, start→finish = SF.

Validation rules apply: no self-references, no duplicates, max 20 predecessors, and parent/summary tasks are excluded. The target row highlights in blue while dragging over it.

### Inline Predecessor Editing

In Table view, the Predecessor column is inline-editable. Click a predecessor cell and type one or more predecessor entries separated by commas (e.g. `3`, `5SS`, `7FS+2d`, `3FS+2d,5SS,7`). The input is validated: invalid row numbers, self-references, duplicate entries, and malformed formats display a red error border with a message. Clearing the field removes all dependencies.

### Task Form Modal

The task form modal shows a multi-predecessor UI: a list of dependency rows, each with a predecessor selector, dependency type dropdown (FS/SS/FF/SF), and lag-days field. Use the **Add Predecessor** button to append a new row (up to the 20-predecessor limit) and the remove button on each row to delete it.

### Server-Side Dependency Validation

All dependency writes — API, UI, and AI tools — go through `validateDependency()` on the server for each dependency entry. The server is the single source of truth; no client-side pre-flight checks are needed. The following rules are enforced per dependency, returning HTTP 400 on violation:

| Rule | Error Message |
|------|---------------|
| **Self-reference** — a task cannot depend on itself | "A task cannot depend on itself" |
| **Nonexistent dependency** — the referenced task must exist | "Dependency task '{id}' not found" |
| **Cross-schedule** — both tasks must be in the same schedule | "Dependency must be in the same schedule" |
| **Circular dependency** — the dependency must not create a cycle (A→B→C→A) | "Circular dependency detected: the dependency task is already downstream of this task" |
| **Limit exceeded** — tasks may not have more than 20 predecessors | "A task cannot have more than 20 predecessors" |

**Orphan cleanup:** When a task is deleted, its row in `task_dependencies` is removed by `ON DELETE CASCADE` for both the predecessor and successor sides, so no dangling references remain.

### Dependency Removal

Two operations are available for removing dependencies:

- **Remove a single dependency** — `DELETE /api/v1/schedules/:scheduleId/tasks/:taskId/dependencies/:predecessorId` removes one predecessor link from a task. Available via MCP tool `remove-dependency` and AI agent tool `remove_dependency`.
- **Clear all dependencies in a schedule** — `DELETE /api/v1/schedules/:scheduleId/dependencies` bulk-removes every predecessor-successor link in the schedule. Available via MCP tool `clear-all-dependencies` and AI agent tool `clear_all_dependencies`. This is classified as a destructive operation and requires manager-level project access.

Both operations also clear the legacy denormalized columns (`dependency`, `dependency_type`, `dependency_lag_days`) on affected tasks and broadcast WebSocket events for real-time UI updates.

---

## 28. Kanban WIP Limits

Each status column on the Kanban board can have a **Work-In-Progress (WIP) limit**. When a column's task count reaches the configured limit, the column header turns amber and further drops are visually flagged. WIP limits are set per-column from the Kanban toolbar and stored in `localStorage`. A limit of `0` means unlimited.

---

## 29. Comment @Mentions

When writing a task comment, typing `@` opens a dropdown of the people who can be mentioned on the task's project — its members with a login and its creator, still in this company (two with the same name also show their handle) (`GET /api/v1/schedules/:id/mentionable`: user id, full name and handle; no emails; `utils/mentionablePeople.ts`). Choosing a name inserts `@handle` (the username — stable and unique); comments display it as **@Full Name**. On save, each `@handle` is matched against that same list only, and the person gets an in-app notification titled "<author's full name> mentioned you". Until 2026-10-12 handles were looked up across every company's accounts (a mention could notify someone in another company and show them the task's name), and the dropdown offered People without a login under made-up handles that never matched. Comment authors are stored by full name.

---

## 30. Bulk Import (CSV / Excel)

Tasks can be imported in bulk from a CSV or Excel file via `POST /api/v1/schedules/:id/import`. The UI provides:

1. **Upload or paste** — drag-and-drop a `.csv`, `.xlsx`, or `.xls` file (max 5MB) or paste raw CSV text.
2. **Sheet selection** — for multi-sheet Excel files, a dropdown lets you choose which sheet to import. The first sheet is auto-loaded.
3. **Smart column mapping** — three-layer automatic mapping with manual override:
   - **Layer 1 — Exact alias match**: Dictionary of known synonyms using Microsoft Project (MPP) conventions (e.g., "Task Name" → Name, "Finish" → End Date, "Resource Names" → Assigned To, "% Complete" → Progress, "Duration" → Estimated Duration).
   - **Layer 2 — Fuzzy matching**: Levenshtein distance comparison catches misspellings and abbreviations (e.g., "Stat Date" → Start Date). Threshold: distance ≤ 3.
   - **Layer 3 — AI suggestions (on request)**: when the first two layers leave columns unmapped, a **Suggest the N unmapped columns with AI** button appears; pressing it sends those headers, plus up to 5 sample values from each, to Claude, which suggests mappings (it used to run by itself on every import). Choices you made yourself — including any made while the AI was answering — are kept. If the AI can't answer, a message says so and the button comes back to try again. AI-suggested mappings show a sparkle badge. Graceful fallback if AI is unavailable. An AI suggestion of **Notes** is only accepted when the header itself means notes (note, description, comment, remark, detail) — codes such as "T1" never end up as every task's note.
   - **Phase / Group**: a column named Phase, Group, Category, Section, Stage or Workstream maps to **Phase / Group** — each distinct value becomes a phase (summary task) with its rows underneath. A column named **Task** sitting beside a separate task-name column (e.g. "Activity") is treated the same way (typical of sheets with T1, T2… codes). Phase matching is exact-name only (no fuzzy matching — "Stage" would otherwise catch "Date").
   - Users can manually override any mapping via dropdown selectors.
   - **Skip column** — Any column set to "-- skip --" is excluded from import, in both the schedule Import dialog and the New Project → From File flow. All unmapped columns default to skip, ensuring only explicitly mapped columns are imported.
4. **Preview** — inspect the parsed rows before committing.
5. **Import** — valid rows are created as tasks via `scheduleService.createTask()` (with full dependency validation, audit logging, workflow triggers, sort order management, and WebSocket broadcasts); errors are reported per-row.

The column mapping component (`ColumnMapper`) is shared between the "From File" project creation flow and the schedule-level ImportModal for re-imports on existing schedules.

**Status, progress and milestones on import (Sep 2026):**
- A row with an **Actual Finish** date imports as **Completed**, even if its status column says something else (e.g. "Delayed" for work that finished late) — unless it says Cancelled.
- A Completed row with no % Complete column imports at **100%** (it used to import at 0%). An explicit % Complete value always wins.
- A row **named** like a milestone ("Milestone", "Gate 3", or sign-off / acceptance / go-live wording not describing work) that **spans one day** imports as a milestone. Multi-day "gates" stay tasks — the file says the review takes that long; Schedule Review flags them so the PM can split the review work from the decision.

**Guardrails:**
- **Schedule validation** — the target schedule must exist (404 otherwise).
- **Duplicate detection** — rows with the same name + start date as an existing task (or earlier row in the same batch) are skipped.
- **File size limit** — 5MB enforced both client-side (before upload) and server-side (before parsing).
- **Row limit** — maximum 100 rows per import.
- **Encoding normalization** — `fixMojibake()` is applied client-side (in `csvCleaner.ts`, before CSV parsing) and server-side (in `import.ts`, before `csvParse()`) to correct Windows-1252 → UTF-8 double-encoding artifacts. Fixes 10 common patterns including em dash (`â€"` → `—`), en dash, smart quotes (left/right single and double), bullet, ellipsis, middle dot, and non-breaking space. This prevents garbled task names when importing Excel/CSV files saved in Windows-1252 encoding.
- **Phase/Group as summary tasks** — if a Phase, Group, Category, WBS, or Section column is detected, the import creates summary (parent) tasks for each unique phase value and nests child tasks underneath them.
- **Resource auto-creation and linking** — before tasks are created, unique assignee names are matched (case-insensitively) against existing resources. New resources are created automatically with default settings (40 hrs/week, no role/department), and each imported task's `assignedTo` is stored as the matching **resource ID**, not the raw name, so the task modal, workload views and reports all see a real assignment. If resource lookup fails, the raw name is stored as a fallback. The import response includes a `resourcesCreated` count, shown in the UI as "X resources added."
- **Name fallback in pickers** — the Assigned To dropdown (task modal, Table view, Gantt) also resolves an `assignedTo` value by resource name when it is not an ID, so schedules imported before linking still show the correct resource.

**Notes column** — both Table view and Gantt chart support a **Notes** column (hidden by default, toggle via column picker). The column maps to the task's `description` field. Clicking any Notes cell opens a floating popup editor with a full textarea, Save and Cancel buttons, and auto-save on click-away. Press Escape to dismiss without saving.

### Schedule Review (automatic after import, on demand from the toolbar)

**Rules 1.12 (2026-10-31): R42 "Tasks longer than one reporting period" (medium, warn only)** — per project, off for projects that existed before (`period_rule_enabled`, T098), on for new ones. Settings `reporting_period` (week | two_weeks | month) and the switch are in Edit project (PUT `/projects/:id`; `GET /projects/:id/reporting-period-limit?period=` returns the read-only limit text). The limit is the working days of the calendar period holding the project's status date (Mon-Sun week, two weeks, or calendar month) on the project calendar, times its hours per day (`scheduleReview/reportingPeriod.ts`). One finding per leaf task whose working days exceed the day limit OR whose planned effort (`workHours`, else the sum of assignment `hoursPlanned`) exceeds the hours limit. Not checked: phases, milestones, zero-length, completed/cancelled, recurring and level-of-effort names (same list as R13), and tasks in `task_split_exceptions` ("Cannot be split": POST/GET `/schedules/:id/review/exceptions`, project Manager only; reason 3-500 characters, who and when stored; the review is re-run on save). Changing the period or switch queues a review re-run.

**Rules 1.11 (2026-10-20, U61): R41 "Dates don't follow a link" (high)** — `linksDatesBreak()` (FS: successor starts on/before its predecessor's finish; SS/FF by their own dates; leads/lags and finished tasks skipped). The fix preview returns `brokenLinks`, `brokenExample`, `maxShiftDays` and `moves` (≤50, finish before → after) because the re-flow every Apply runs enforces these links too — 4 new links once moved 21 tasks up to 89 days under a panel that said "no dates move". The panel now says "N links that fit the dates of the tasks they join", the impact box warns and lists the moves, and Apply reads "Apply N fixes — M tasks move". The review panel counts problems ("1 critical problem"), and R01/R02 say how many links one problem takes (U60).

*Rules v1.8 (Oct 2026) adds R38 "Bottleneck task" (info — shown, no score deduction): an open task with 4 or more open tasks waiting directly on it; and R40 "Sprint left open after its end" (low): a sprint not completed more than 5 working days after its end date. Both came from the retired Dependency Risk and Project Hygiene agents; their long-chain check was not kept (normal in sequential plans).*

*Rules v1.7 (Oct 2026) adds R37 "Work starting soon with no one named" (medium): an open leaf task starting within 14 days (or already started) whose Assigned To or a % person is a generic role. R11 now ignores generic roles and treats a placeholder email (`@example.com`) as no email.*

*Rules v1.5 (Sep 2026) adds R35 "Heading over a single task" and R36 "Heading with too many tasks directly under it" (> 15), both low.*

*Rules v1.4 (Sep 2026) adds R34 "Ongoing task books someone full-time" (low): a leaf task spanning 28+ days whose name reads as reporting / meetings / oversight (status report, RAID, stand-up, steering, governance, weekly, monthly, …) and whose person has no allocation % or 100%. Such tasks count as full-time in workload and the Gantt's Conflicts.*

Schedule Review is a deterministic quality check that tells a PM whether a schedule can predict and control delivery, or is still a tracking sheet. It runs automatically after every CSV/Excel/XML import and on demand from the **Review** button (placed after Columns in both Table and Gantt toolbars). No AI is involved in this phase: the same schedule always produces the same findings and the same score.

**Schedule Health Score (0–100).** Start at 100; each rule that fires deducts points scaled by the share of leaf tasks it affects (full deduction at 20% or more), capped per rule at Critical 25, High 12, Medium 6, Low 2, Info 0. Bands: 0–39 *Tracking sheet*, 40–69 *Needs work*, 70–89 *Controllable*, 90–100 *Fit for control*. The panel shows the points each finding cost, so the number is reproducible.

**Rule catalogue (rules v1.0).** Where a DCMA 14-point threshold exists it is used (e.g. a rule fires only when more than 5% of tasks are affected).

| ID | Rule | Severity |
|---|---|---|
| R01 / R02 | Missing predecessor / successor (excluding the first and last task) | Critical / High |
| R03 | No logic at all — emitted once; suppresses R01/R02 | Critical |
| R04 / R05 | Milestone with duration / milestone named but not flagged | High / Medium |
| R06 | Dates outside the project window | High |
| R07 | Placeholder dates (3+ tasks with identical start and end) | Medium |
| R08 / R09 | Status contradicts progress / overdue and still open | High |
| R10 / R11 | No owner / owner is an organisation, not a person | Medium / Low |
| R12 / R13 / R28 | Duration fields disagree / task over 44 working days / sub-day estimate over multiple days | Medium |
| R14 | Hard date constraints (MSO, MFO, SNLT, FNLT) | Medium |
| R15 / R16 / R20 | Negative float / excessive float / no buffer before a gate — need dependency logic | High / Low / Medium |
| R17 | Leads and lags over 10 days | Low |
| R18 / R19 | No baseline / baseline drift | Medium / Info |
| R21 | Over-allocated owner (from resource leveling) | Medium |
| R22 | Spreadsheet leftovers: legend words, cell references; since 1.10 also a heading named only by a 2–3 capital-letter code ("PG") — real phase acronyms (UAT, SIT, QA, PMO, IT, ERP, CRM, API…) are not flagged, and leaves keep the older checks. People (1.13: also a name that is only a status or placeholder word; since 1.14 only people named on a task in this plan, and a name counts only when the whole of it, or its tail after + or &, is a cell reference, or it ends in a range ("Sam D9:D27"), in capitals or not, so "Riley K9" is a person and a person called just "Dev1" is flagged) | Low |
| R23 | Flat hierarchy (more than 15 tasks, no phases) | Low |
| R24 | Stale in-progress task (14+ days untouched) | Low |
| R25 / R26 / R27 | Phase without children / duplicate task name / no description | Medium / Medium / Info |

Rules that need dependency logic are listed under **Unlocks when dependencies exist** rather than counted, so the PM can see what becomes visible once predecessors are added.

**Findings panel.** Score chip with an eight-run trend, findings grouped by severity (Critical and High open by default), each with the rule, the plain-English message, the points deducted and a **Show rows** button that filters the grid to exactly those tasks. Rows flagged Critical or High carry a small indicator in the row-number column in both Table and Gantt views. **Re-run review** is available to editors; viewers can read the latest run. After a run the panel shows a green confirmation for 8 seconds — "Review updated — score 44, up 25 (Needs work)" or "…(no change)" — and highlights the Last run line, so a run that changes nothing still visibly happened. **Automatic re-run** (Sep 2026): any task create / update / delete / bulk change or link queues a review for that schedule, debounced — one run 20 s after the last change (`services/scheduleReview/autoRerun.ts`, trigger `auto`). Rule-based, no AI tokens; open panels refresh over WebSocket. "Propose fixes" is unchanged: only its phase-grouping suggestion can call AI (≤80 leaf tasks, ≤1,500 output tokens), and only when clicked. The panel traps focus, closes on Escape, and announces score changes via a live region. **After a whole-plan change** (Oct 2026, U38) — Propose fixes Apply/Undo, a History undo, imports, Auto-reschedule accept, resource levelling, replacing a person, bulk link / group / delete, promote scenario, Team Planner move, meeting changes, Mjuzi link and date tools — the client calls one helper, `refreshAfterScheduleChange` (`src/client/src/utils/scheduleChanged.ts`): every query worked out from that plan (tasks, critical path, network diagram, burndown, histogram, review, History, baseline and scenario comparisons…) and from its project (schedules, EVM, S-curve, workload, resource forecast…) refetches if on screen and is dropped otherwise, because the app never refetches on mount. The heavy project summary is only marked out of date, and the project page seeds a cache key from it only when that key is older (`seedIfOlder`). Working-calendar and company/client holiday changes use `refreshAfterPlansChange` (every plan of the project, or of the company). A guard test fails if a screen calling one of those APIs does not call it.

**Project-type profiles — rules v1.2 (September 2026).** `services/scheduleReview/domainProfiles.ts` defines, per project type and methodology, a long-task limit, expected phases and key milestones; `rules.ts` uses them. Profiles exist for `it` (SDLC for waterfall/hybrid, Agile for agile), `web_design`, `web_application` and `app_development` (the last two also have an Agile variant); other types get the general rules. New rules: **R29** Summary task has its own links (medium), **R30** Summary dates don't cover its tasks (medium), **R31** Standard phases missing (medium, schedule-level; matched on non-milestone task names, sprints on the project count for Agile), **R32** Key milestones missing (low; matched on milestone-like tasks). **R13** uses the profile limit (15 working days IT, 10 web/app; DCMA 44 otherwise) and skips level-of-effort tasks. **R23** Flat hierarchy raised to high. Deterministic, keyword-based, no AI. The weekly re-review skips its score-drop / new-high alert when the previous review used a different rules version. New project types (`web_design`, `web_application`, `app_development`) added in tenant migration T055; the server's single list is `src/server/constants/projectTypes.ts` (client mirror `src/client/src/constants/projectTypes.ts`, MCP copy in `mcp-server/src/tools/projects.ts`).

**AI suggestions in Propose fixes — Phase 2 (September 2026).** `ScheduleFixProposerService.aiSuggestions()` makes **one** `completeWithJsonSchema` call per click (max 2,500 output tokens, temperature 0.2; ≤80 leaf tasks; skipped entirely when there is nothing to ask), asking only for what applies: phase groups (flat plan, 6+ loose tasks), **splits** (pre-filtered by `splitCandidates()` — non-milestone leaf tasks whose name contains *and / then / & / + / , / slash*), and **missing phases** (`findMissingPhases()`, shared with rule R31). The prompt carries the user's splitting rule and examples: split independent actions (hand-off, approval by someone else, separately trackable), keep one continuous activity; approvals and sign-offs become one-day milestones. Replies are validated by `buildSplitFixes()` / `buildPhaseFixes()`. New fix types: **`split_task`** — the task becomes a summary over 2–5 parts (dates shared by `planSplitDates()`, calendar days, largest remainder), parts chained FS, predecessors moved to the first part and successors to the last (lags kept), all reversible; **`add_task`** — one task after its anchor (same parent), FS from the anchor, and the "before" task linked to it; re-flow pushes later tasks. Plans without an AI allowance fall back silently to rule-based fixes; the panel says so. The score never uses AI.



**Import summary.** After "N tasks imported", the summary shows the score chip, the top five findings and a **Review and fix** button that opens the panel.

**Storage.** One row per run in the tenant table `schedule_reviews` (score, band, counts, findings JSON, skipped rules, trigger, rules version). The last 50 runs per schedule are kept.

**API** (mounted under `/api/v1/schedules`): `POST /:scheduleId/review` (project Manager/Owner) runs and stores a review; `GET /:scheduleId/review/latest` (viewer, 204 when none); `GET /:scheduleId/review/history?limit=8` (viewer) returns the score trend newest first; `GET /:scheduleId/review/export/docx` (viewer) returns the latest review as a Word document (404 with an actionable message when no review has been run yet).

**Word export — the only form of the review that leaves the product.** `src/server/utils/scheduleReviewDocxBuilder.ts`. A consultant attaches it to a proposal or sends it to a sponsor; the recipient has no account and never opens a web page (showing the score on the client portal was explicitly declined — see todo SD3). Because it carries no surrounding context, it is deliberately *not* the panel rendered to paper:

- **Basis before score.** The document states the assessment method — 28 checks from recognised practice including the DCMA 14-point assessment, applied mechanically — before the number. A score from the party pitching for the work is easy to dismiss; its basis is the argument.
- **Band → verdict.** `BAND_VERDICT` turns internal shorthand ("Tracking sheet") into a sentence a client can act on.
- **Findings as consequences.** `finding.message` only; rule ids never appear.
- **Declared limits.** `skippedRules` are listed with why, so the score is not read as a clean bill of health on points it never examined.
- **Attribution.** `preparedBy` comes from `organizations.name`.

Tests (`__tests__/utils/scheduleReviewDocxBuilder.test.ts`) assert what a stranger can take from the file, and that the bytes are a real Word document — a corrupt file that downloads fine is the failure a consultant discovers in front of a client.

**Import leak fixes (Phase 2).** The importer used to drop structure the file already held, so a freshly imported schedule scored in the lowest band for reasons the customer never introduced. The import now preserves it:

- **Predecessors.** CSV files map `predecessors / predecessor / depends_on / dependency` columns; MS Project XML and document imports carry their predecessor links through. Tokens are parsed (`3`, `3FS+2d`, `3,5SS`, a WBS code, or a task name) and resolved to real tasks in a second pass after every row exists — MS Project references now resolve by the task's real UID, not its position. Up to 20 predecessors per row; cycles are rejected; anything unresolvable is reported as a warning rather than dropped. This is the change that clears the critical **R03 "no logic at all"** finding.
- **Milestone flag.** A milestone column (`is_milestone`, a `type` of "Milestone") or a zero-duration row sets the milestone flag on import, so gates land on the milestone timeline instead of showing as multi-day bars.
- **Imported baseline.** When the file carries baseline or actual columns, an "Imported baseline" is captured automatically so baseline-drift checks have something to compare against.
- **Hours vs days.** If a duration column tracks the working-day span for most rows, it is read as days rather than hours (decided once per schedule), fixing the "hours and days were swapped" finding.
- **Legend and artefact rows.** Rows whose name is a lone status word with empty cells are skipped, and spreadsheet cell references glued to an owner (e.g. `DBJ & JV+D9:D27`) are cleaned off. Skipped rows are listed in the import summary.

The import summary reports how many dependencies were linked, whether a baseline was captured, any duration re-interpretation, skipped rows and predecessor warnings, alongside the score chip.

**Fix proposals (Phase 3, structural).** The review no longer only diagnoses — it drafts the
repair. From the findings panel the project's Manager or Owner clicks **Propose fixes**; the system proposes concrete
structural changes and the PM ticks which to apply:

- **Add link** — a finish-to-start dependency between two existing tasks (a sequential chain
  within each phase, and the first task of each phase after the last task of the phase before, so
  critical path and float become available). Clears the "no logic" and "no predecessor" findings.
- **Flag milestone** — mark a task named like a gate as a milestone; this also zeroes its duration
  and collapses it to a single day, so it does not then trip the "milestone with duration" rule.
- **Group under phase** — gather ungrouped tasks that share a name prefix under a new phase parent.
- **Fix duration** — when a task's stored duration disagrees with its start/finish dates, set the
  duration to match the dates.
- **Add buffer** — insert a protective buffer task before a gate/milestone that already has
  predecessors (sized ~15% of the feeding work), so upstream slippage does not immediately move the
  gate. The gate's incoming links move onto the buffer, and the date recompute pushes the gate out by
  the buffer length. Never proposed for a buffer itself (a name that starts with buffer / reserve /
  contingency / float is slack, and one that starts with Approve / Review / Prepare / Draft / Submit is
  work — neither is a milestone, rules 1.9), nor for a gate already done, cancelled or in the past.
  The buffer goes into the gate's own phase, is offered only for a gate the review flags (R20, which needs
  links and float) — not for a gate right after another milestone — and never when the buffers,
  added up, would push the plan past the project's end date.

**Fixes converge (rules 1.9, 2026-10-17).** One Apply leaves nothing new for the fixes to do: before
this, each Apply added a buffer in front of the previous buffer and split it ("Buffer before Buffer
before … Gate 1 Approved"), so a plan grew from 28 to 57 tasks over five Applies. The "Pre-review
baseline" is the review's own safety copy for Undo: it doesn't count as the PM's baseline (R18) or
as the plan drift is measured against (R19), so the review no longer flags the moves its fixes made.

Each proposed fix carries a confidence and a short plain-English reason. **By level, nothing
pre-ticked (Oct 2026):** every fix carries the `severity` of the review finding it answers
(`withSeverity()` in `scheduleReview/fixProposer.ts`: links → R01/R02/R03, milestone flag and split →
R04/R05, duration → R12/R28, buffer → R20, phase grouping → R23, missing phase → R31, rename → R22; the
highest level among findings that cover the fix's task — a whole-plan finding covers every task —
else the rule's own level; info counts as low; an AI split of a bundled task answers no finding and
is low). The panel groups fixes **Critical, High, Medium, Low** (each with "Select all in <level>"; a
long group shows five rows and "Show N more"), starts with **nothing ticked**, and the button reads
"Apply 4 fixes (1 critical, 3 low)". **Rename heading** (`rename_task`): a summary task flagged by R22
as a spreadsheet code (T1, T 2, Task1, PG) gets a rule-based new name from its first task — "T1" over
"Kick-Off Meeting & Project Governance" becomes "Task 1 – Kick-Off Meeting"; "PG" over "Post-Go-Live
Support" becomes "Post-Go-Live Support". The PM can edit the name in the row before applying (the
apply body's optional `names: {fixId: name}`, 1–255 characters); an empty name can't be applied. A
rename changes the name only, never dates, and Undo restores the old name (`restore_name`). After
Apply the panel leads with the score ("22 → 48 / 100", "Applied 4 fixes · score up 26 points"), then
what the review still finds ("Still to do: 1 critical · 17 high · …", from `afterCounts`), then the
moved dates and Undo. **Propose fixes** returns instantly using deterministic rules; a **Draft with AI** action
re-drafts the same kinds of fix with richer, Claude-written reasons (slower, validated against the
real task graph, and only for schedules small enough to draft in one pass). Every paid tier gets
working proposals even without AI. **Apply** captures a "Pre-review baseline"
first, applies the ticked fixes, **re-flows the task dates** to respect the new logic, and re-scores
so the jump is visible; **Undo** reverses the whole batch in one click. Dismissing a proposal records
it as a negative example that informs future suggestions. Proposals are stored per schedule in the
tenant table `schedule_fix_proposals` and are never executed autonomously — a person always approves.

**Propose fixes button states (2026-10-24).** `ScheduleFixProposalPanel` reports each proposal's counts (`onProposed`: fixes, decisions, whether the AI suggestions were tried) to `ScheduleReviewPanel`, which keeps them keyed by `review.id` (a new review forgets them). The footer button reads **Propose fixes** (default), **Decisions needed (N)** (no fixes, N findings in needsDecision; outlined purple; the panel says "No more fixes to propose. These need your decision.") or a greyed, `aria-disabled` **Nothing to propose** (0 fixes, 0 decisions and the AI suggestions tried; still focusable, described by the tooltip). Client only; no API change.

**Picking tasks out of a review (U81, 2026-10-24).** `review/reviewTaskPicking.tsx` holds the shared pieces: `useTicks` (a Set of ticked ids), `TickBar` ("N findings/tasks ticked", Show in plan, Delete N tasks… with an inline confirmation, error kept in place) and `TaskTickRow` (tick box + a button that lights the row up). `ScheduleReviewPanel` ticks whole findings (key `severity-ruleId-index`; "Select all in <level>"; the ticks reset when a new review arrives); clicking a finding calls `onHighlightTasks` with its task ids, and the bar's Show in plan calls `onShowRows(ids, "N ticked findings")` — the old per-finding "Show N rows" link is gone. `NeedsDecision` lists each decision's tasks (first 8, then "Show all N"), with tick boxes, "Select all N tasks", the span the tasks cover for R06, and a sticky TickBar; deleted tasks are filtered out of the list locally because the proposal is not re-made. Delete is `ScheduleWorkspace.handleBulkDelete` passed down as `onDeleteTasks` (only when `canEdit`), the same call the table uses: one Schedule History entry, Undo there, Ctrl+Z. Task names, dates and row numbers come from `taskInfoOf` / `rowNumberOf` (built from the already-loaded task list: no new request). `ScheduleFixProposalPanel` takes `findingCount` and shows "N findings → F fixes the app can make, D decisions for you".

**Date impact before Apply, overlap links, Needs your decision (2026-10-18).** UAT: "Select all in
Critical" took 27 links, 12 of them between tasks that overlap in the imported plan; the re-flow
pushed the finish from 15 Jan to 13 Sep 2027 and raised 26 "outside project window" findings, while
38 high/medium findings had no fix and no mention. Now:
- **Preview** — `POST /schedules/:id/review/proposals/:pid/preview {fixIds}` (write scope + project
  manager, like Apply; `heavyActionLimit('schedule-fix-preview', 120)` per 10 min) returns
  `{ tasksMoved, finishBefore, finishAfter, finishShiftDays, projectEnd, scoreBefore, scoreAfter }` and
  saves nothing. `scheduleReview/fixPreview.ts` `PlanCopy` is the plan as the fix steps change
  it: Apply records every saved change in it, so a later step reads what an earlier one did (a
  buffer for a gate linked in the same Apply; a split moves a link added in the same Apply onto its
  first part instead of leaving it on the new summary — R29), and the preview runs the same steps
  on a copy without saving. The dates of added tasks, the loop check (`waitsOn`, shared with the
  proposer) and the field changes live there once. The forward pass is `planReflow()` — the pure
  part of `ScheduleRecomputeService.recompute`, which Apply also runs. Apply and preview report the
  finish before from the saved plan. The score is `reviewSchedule()` on the copy; what the review
  reads besides the tasks (float, over-allocation, resources, sprints, the newest PM baseline —
  `BaselineRepository.findLatestExcept`, one baseline's tasks, not all of them — and the score now)
  is read once per proposal and kept in-process for 5 minutes (company-scoped key, 200 proposals at
  most), so each preview reads only the tasks. Score after is an estimate (float as it is now).
  Speed test `performance/scheduleFixPreview.perf.test.ts`: 5,000 tasks, 200 links ≈ 1.4 s, mostly
  the review rules. A rename's typed name is sent with the preview too; a removed plan is a 404.
- **Overlap links** — each `add_dependency` fix carries `overlaps` (the task starts on or before the day the one
  it would follow finishes — a same-day hand-over too, since a finish-to-start link moves it a day; confidence 0.5; older proposals fall back to confidence < 0.75). The
  panel shows, inside each level, "N links follow your dates — no dates move" and an amber "N links
  between tasks that run at the same time" group with its own tick ("Link these N too") and one
  preview for the group ("…the finish moves from <before> to <after> (+N weeks)"). Neither "Select
  all in <level>" nor "Select all" takes them.
- **"If you apply what is ticked"** — score and finish before → after and tasks moved for the
  current selection (preview debounced 800 ms, not asked again for a selection already answered, cached per selection; "Working out…"; hidden on error;
  never blocks Apply). Finish amber when later, red past the project end. Apply now returns
  `projectEnd`; the result shows the finish before → after and a red note past the end date.
- **Needs your decision** — `proposalData.needsDecision` (`unaddressedFindings()`): per rule, the
  tasks no fix answers (a fix answers a rule on its task per `FIX_RULES`; a whole-plan rule by any
  fix for it; info left out). Buttons reuse existing screens only: highlight the rows, Edit project
  (closes the review first), Save baseline (the schedule's own), and the newest History change's
  Undo ("Undo the last Apply", for R06) when it is an undoable `review_fix` (then re-proposes). History records no finish shift, so the button names what it undoes. More than 200 overlap links in a level: the group preview covers the first 200 and says so. The live region announces one sentence per answer.

**Date recompute after apply.** Once the structural fixes land, a forward pass moves each task so it
starts after the predecessors it now depends on. Tasks that are **completed or carry actual dates are
pinned** and never move; other tasks only move *later* to satisfy a link, never earlier. Dates are
computed in calendar days, matching the rest of the app's scheduling. The panel reports how many tasks
moved and how far the project finish shifted, shows a per-task before/after table, and raises an amber
warning when more than 30% of tasks move by more than 10 days. **Undo** restores every task's original
dates (from a "Pre-review baseline" captured before apply) along with the structural changes.

API (under `/api/v1/schedules`): `POST /:id/review/propose`, `POST
/:id/review/proposals/:pid/apply` (`{fixIds}`), `.../undo`, `.../reject`, `GET /:id/review/proposal`.

The weekly living-document agent is a later phase and not yet built.

---

## 31. Gantt PDF/Image Export

The schedule toolbar provides an **Export** dropdown (replaces the previous Print/CSV buttons) with four export options. All export modes temporarily expand the Gantt to capture full content before reverting.

| Option | Mechanism | Output |
|--------|-----------|--------|
| **PDF** | The browser's own picture of the chart (`html-to-image`), laid on pages by `html2pdf.js` | A3 landscape, scaled to the page width; the chart is drawn exactly as on screen, at the window's width (Dec 2026: the old capture cut off the bottom of labels). A long plan runs onto further pages, cut at the page height; a plan taller or wider than about 16,000 px is drawn less sharply. Scrollbars are left out of the PDF and the PNG, and both are always in the light look (a dark screen turns light for a moment while the picture is taken). On a narrow window the picture is taken sharper (up to 4×) so the page does not print blurred. The Earned Value dashboard's **Export PDF** is made the same way (Dec 2026: its percent labels and gauges were cut off) |
| **PNG** | `html-to-image` library, 2x pixel ratio | High-quality PNG image of the full Gantt |
| **Print** | `window.print()` with print-optimised CSS | Browser print dialog (same as before) |
| **CSV** | Task data serialization | CSV file of current task list (same as before) |

---

## 32. Gantt Quick Search, Filter Panel & Saved Views

### Quick Search (Ctrl+F)

A **search bar** in the Gantt toolbar provides instant type-ahead filtering on task names. Press **Ctrl+F** to focus the search input. Typing filters the task list to show only tasks whose name contains the search term (case-insensitive substring match). Parent rows remain visible when any of their children match, preserving hierarchy context. A counter displays **"X / total tasks"** to indicate how many tasks match the current filter. Press **Escape** to clear the search and restore the full task list.

### Filter Panel

Click the **Filter** button (funnel icon) in the Gantt toolbar to open a collapsible filter panel. Available filters:

- **Status** — Multi-select checkboxes (Not Started, On Track, Late, Completed, Blocked).
- **Priority** — Multi-select checkboxes (Low, Medium, High, Critical).
- **Assignee** — Free-text search to filter by assignee name.
- **Date Range** — "Start After" and "Start Before" date pickers to narrow tasks by their start date.
- **Progress Range** — Min and Max percentage sliders/inputs to filter by completion percentage.

All active filters are combined with **AND** logic — a task must satisfy every filter to appear. Parent rows remain visible when any descendant matches, maintaining the hierarchy. An **active filter count badge** appears on the Filter button showing how many filters are currently applied. A **"Clear All"** button inside the panel resets every filter at once.

### Saved Views

The existing **SavedViewsDropdown** component is wired into the Gantt toolbar. It allows users to save and load named view configurations that capture:

- **Visible columns** — which left-panel columns are shown or hidden.
- **Sort field and direction** — the active column sort (ascending, descending, or none).
- **Zoom level** — the selected timescale (Day, Week, Month, Quarter, Year).

Saved views are stored in **localStorage** with a `gantt:` prefix to keep them separate from Table view configurations. Select a saved view from the dropdown to instantly restore its settings; create new views or delete existing ones from the same dropdown.

---

## 33. Gantt Row Striping, Resource Avatars & Drag-to-Create

Three visual and interaction enhancements to the Gantt chart:

### Row Striping

Alternating row backgrounds (every other row) in both the left task panel and the timeline provide visual separation for improved readability. The stripe uses a subtle `bg-gray-50/60` with `dark:bg-gray-800/30` for dark mode support. Active task highlights, hover states, and row drag indicators all override the stripe color.

### Resource Avatars

Task bars display a small 18px circle at the right edge showing the assignee's initials. The background colour is deterministic — each name hashes to one of 10 palette colours, so the same person always gets the same colour across all tasks. Avatars appear on non-parent, non-milestone bars wider than 40px. The bar label text automatically adds right padding when an avatar is present to prevent overlap. Hover over the avatar to see the full assignee name in a tooltip.

### Drag-to-Create

Click and drag on an empty area of the Gantt timeline to create a new task with pre-filled dates. While dragging, a dashed blue preview rectangle shows the selected date range. On mouse-up, the Add Task form opens with start/end dates computed from the drag span. Parent task detection is automatic:

- Dragging on a **parent task row** creates a child of that parent.
- Dragging on a **child task row** creates a sibling (same parent).
- Dragging on a **top-level task row** creates a new top-level task.

A minimum drag width of half a day (`0.5 × dayPx`) prevents accidental task creation. The crosshair cursor indicates that drag-to-create is available. Bar cursors (grab/grabbing) override the crosshair on hover.

---

## 34. Gantt Resource Overallocation Warnings

**Warning while allocating (Sep 2026).** `POST /resources/load-check { resourceId, startDate, endDate, allocationPct, excludeTaskId? }` → the Monday weeks where the person's effective bookings (minus `excludeTaskId`) plus this one (`allocationPct` × weekly capacity) exceed that week's capacity, with the other tasks that week (named only on readable projects). `ResourceLoadWarning` shows it under Assigned To and each Resource Assignments row in the task form (debounced, re-checks on person/%/dates); the schedule shows it as a pop-up after an inline Assigned To change. Warning only — saving is never blocked. The Resource Assignments rows now pick from the Resources list instead of free text.

A toggle button labelled **"Overbooked people"** (with a warning triangle icon; *Conflicts*, Gantt only, until 21 Oct 2026 — U65) in the Gantt, Table and Kanban toolbars highlights tasks that book someone over 100% in a week. One hook (`hooks/useResourceConflicts`) and one button (`components/schedule/OverbookedToggle`) serve all three; Table names get an amber edge and "· Priya 140% (week of 3 Nov)", Kanban cards the same line. With no task assigned to anyone it says there is nothing to check. When enabled (rewired September 2026):

- It fetches the cross-project workload (`GET /resources/workload`, the Workload Heatmap's data) and flags each task — not headings or milestones — whose assigned people (task resources + Assigned to) are over 100% in a week the task touches (`utils/resourceConflicts.ts`). Hovering the "!" dot names the person, their worst week and how many more over-100% weeks the task touches. A **See Workload Heatmap** link opens `/resources?tab=workload` on All Projects.
- Workload now counts every booking (`ResourceRepository.findEffectiveAssignments`): `resource_assignments` hours, `task_assignments` % × weekly capacity, and `tasks.assigned_to` when it is a resource id (100%) — one per task+person, archived/sample projects excluded. Used by the Heatmap, utilisation history, resource profile, capacity by role, the optimizer's forecast/skill match and new-booking conflict warnings. The Resource Histogram and resource levelling (`ResourceLevelingService`) use the same bookings by working day (hoursPerWeek ÷ 5, Mon–Fri), with other live projects as fixed background load and per-person day capacity (weekly ÷ 5, availability-adjusted); histogram entries carry `resourceId`, `capacityPerDay` and per-day `capacity`. Levelling picks, per non-critical task with float, the smallest delay that minimises over-capacity person-days; reassignment suggestions require the candidate to have room on every working day of the task (Sep 2026).
- Overallocated task bars receive an **amber highlight** — a 2px amber border with a glow effect — plus a small amber **"!" warning dot** on the bar.
- A **badge with count** appears on the toolbar button showing how many bars are currently flagged.
- The Gantt **legend** includes an entry showing an amber-bordered box labelled "Overallocated".
- The legend also includes a **priority section** (separated by a divider) showing coloured dots for Urgent (red), High (orange), Medium (yellow), and Low (green) — matching the inline priority dots on task rows.

Detection is entirely client-side (no server API required). Toggle the button off to hide all overallocation highlights.

---

## 35. Gantt Timeline strip

The **Timeline** button in the schedule toolbar shows the whole project on one line above the Gantt (`gantt/GanttTimelineStrip.tsx`, layout in `gantt/timelineStrip.ts`), in the style of Microsoft Project's Timeline. It replaced the Gantt minimap on 2026-10-01.

- **Phases:** the top-level summary tasks as coloured bars; overlapping phases stack on up to 3 lanes. A plan with no summary tasks shows one bar for the whole project.
- **Milestones:** tasks flagged as milestones (or type milestone) as diamonds with name and date; close milestones alternate label rows.
- **Today** line and month labels; a shaded box marks the dates the Gantt is showing.
- **Click** a phase or milestone (or press Enter on it) to centre the Gantt on it; **drag** across the strip to scroll.
- **Export → Timeline as image** (PNG) — shown only while the strip is on.
- **Clean-up (2026-10-01):** no title line (start and end dates sit at the ends of the axis); the visible range is a bracket under the months, not a shaded box; milestones on the same day share one diamond (names in the tooltip); milestone labels are placed left to right on two rows and any label that would overlap is left for hover (`placeLabels`); a first-row label never runs through another milestone's diamond — it takes the second row (2026-10-02); phase bars show "name · start – end" when it fits.

### Project page: summary line (2026-10-01)

The Progress / Budget / Timeline / Risks cards show on **Overview** only. Other tabs show `ProjectSummaryLine` — one line ("9% done | $0K of $25K | 148 days left | 11 risks open · 1 critical"; agile: velocity and sprints) — whose figures open Overview; **Show details** restores the cards on all tabs (`localStorage project-show-details`), **Hide details** folds them. Schedule tab: the quick-filter pills and the task counts share one row; the filter bar gets its own row only when open.
- Off by default; the choice is remembered per browser (`localStorage gantt-show-timeline`).
---

## 36. MS Project XML Export (MSPDI)

PM Assistant can export a project as an **MSPDI XML file** compatible with Microsoft Project and ProjectLibre.

**Server endpoint:** `GET /api/v1/exports/projects/:id/export?format=xml`

The generated XML includes:

- **Project metadata** — project name, start date, and a standard calendar definition (weekdays Mon–Fri).
- **Tasks** — each task includes UID, Name, WBS, OutlineLevel, Start, Finish, Duration (formatted as `PT{days×8}H0M0S`), Milestone flag, Summary flag, PercentComplete, and PredecessorLink elements for each dependency.
- **Resources** — extracted from the `assignedTo` field of all tasks, deduplicated.
- **Assignments** — task-to-resource mappings linking each task to its assigned resource.

**Dependency mapping (Microsoft's schema):** FF = type 0, FS = type 1, SF = type 2, SS = type 3 (`utils/mspdiLinks.ts`, shared with the import's reading by a round-trip test). Until 2026-10-12 the export wrote SS as 2 and SF as 3, so start-to-start links opened in MS Project as start-to-finish and the other way round; files exported before then should be exported again. Lag is expressed in tenths-of-minutes.

**Client access:** The API client exposes `exportProjectXML(projectId)`. On the **Project Detail** page, an **"Export XML"** button appears in the same action row as Export CSV and Export PDF.

**Trial User Experience (October 2026):** Exports (CSV via `GET /api/v1/exports/projects/:id/export?format=csv`, XML via `?format=xml`, JSON/PDF via `?format=json`) return the trial user's real project, the same as on paid plans. The old sample export is removed.

---

## 37. Goals / OKR Tracking

The Goals module provides Objectives and Key Results (OKR) tracking alongside traditional project scheduling.

- **Objectives** — High-level goals with a title, description, owner, and time period.
- **Key Results** — Measurable outcomes nested under an objective, each with a numeric target, current value, and unit.
- **Progress** — A key result's progress is current / target (0–100%, `GoalService.measuredProgress`, set when it is created or its figures change); an objective's is the average of its key results. Until Sep 2026 key results stayed at 0% whatever their figures; T064 corrected existing goals.
- **Owners** — The goals list adds each owner's name (`ownerName`, one lookup for all owners); the page shows "You" for your own goals.
- **Project linking** — OKRs can be associated with a project using a searchable project dropdown in the goal modal (replaces the previous free-text Project ID field), preventing invalid IDs and improving discoverability.

**API endpoints:** `GET/POST /api/v1/goals`, `GET/PUT/DELETE /api/v1/goals/:id`.

---

## 38. Time Zone Support

Each user can set a preferred timezone in **Settings → Preferences** (stored via `PUT /api/v1/users/me/preferences`). All date and time values rendered in the UI are converted to the user's timezone using the stored IANA timezone string (e.g., `America/Toronto`). Server timestamps remain in UTC; conversion happens client-side. When no preference is set the browser's local timezone is used as a fallback.

---

## 39. Multi-Language (i18n)

The frontend supports **English (en)**, **French (fr)**, and **Spanish (es)**. The active locale is managed by `localeStore` (Zustand, persisted in localStorage) and consumed via the `useTranslation()` hook. All user-facing strings are keyed through the translation map; switching locale applies immediately without a page reload. The locale can be changed from **Settings → Language**.

---

## 40. Accessibility + Adaptive UI

### Accessibility Preferences
Users can configure accessibility settings from **Settings → Accessibility**:
- **High Contrast**: Increases border widths and color contrast for improved readability. Works correctly in both light and dark mode — compound CSS selectors ensure the four states (light, dark, light+HC, dark+HC) all produce valid contrast.
- **Font Size** (12–32px, 75%–200%): Adjusts the base font size as a **percentage multiplier** of the browser's configured default (not a fixed pixel override). A user with their browser set to 20px who selects 125% in the app gets 25px. The slider extends to 200% to satisfy WCAG 1.4.4. Labels show both px and percentage.
- **Reduced Motion**: Disables all CSS animations and transitions. Applied both via the user toggle and automatically via `@media (prefers-reduced-motion: reduce)`.
- **Text Simplification** (off/mild/strong): Preference is stored and settable but the AI simplification consumer is not yet implemented (known tech debt).
- **AI Narration**: Toggle dashboard narrative summaries on/off. The narrative container has `aria-live="polite"` so screen readers announce updates.
- **Keyboard Shortcuts**: Toggle single-key shortcuts (? for help, g+d for dashboard, etc.) on/off. When disabled, all document-level keyboard shortcuts are suppressed. This satisfies WCAG 2.1.4 (Character Key Shortcuts).

Preferences are stored server-side in the `accessibility_preferences` JSON column (migration 034) and cached in localStorage. The `AccessibilityProvider` React context applies CSS classes (`high-contrast`, `reduce-motion`) to the document root. All toggle switches have proper `aria-labelledby` linkage to their visible labels.

### WCAG 2.2 AA Compliance

The application targets WCAG 2.2 Level AA. A comprehensive 20-finding audit (Series W) was conducted and all findings have been addressed:

**Structural semantics:**
- Data grids use `role="grid"`, `scope="col"`, `aria-sort`, and `<caption>` (TableView, ProjectTable, PortfolioPage, TimesheetGrid)
- Gantt task table uses `role="grid"` on the container, `role="row"` on header and data rows, and `role="columnheader"` on header cells
- Settings page tabs use a proper ARIA tablist pattern (`role="tablist"/"tab"`, `aria-selected`, `aria-controls`, roving tabindex)
- Login page has correct heading hierarchy (`<h1>`), `<main>` wrapper, `autoComplete` attributes, `aria-invalid` on error, and focus management on state transitions
- Project detail page maintains proper heading hierarchy: `<h1>` for the project name, a visually-hidden `<h2>` for the active tab name, and `<h3>` for section headings within each tab

**Focus management:**
- Global `:focus-visible` ring (2px primary-500) on all interactive elements
- Inline editors (Gantt, TableView) use `focus:ring-2 focus:ring-primary-400` instead of suppressing focus indication — all 10 Gantt cell editor types (name, dependency, start/end dates, duration, estimated days/hours, progress, priority select, status select) have visible focus rings
- Focus-ring suppression CSS narrowed to only match elements with explicit ring widths (`ring-2`/`ring-4`)
- Modal focus trapping via `useModal` hook with expanded `FOCUSABLE` selector (includes `summary`, `[contenteditable]`, `iframe`, `audio/video[controls]`) and filtering of hidden/disabled elements
- Focus restoration on modal close; unmount-while-open cleanup prevents focus landing on `<body>`

**Screen reader support:**
- Skip-to-content link (first in DOM, targets `#main-content`)
- Landmarks: `role="banner"`, `<main id="main-content">`, `<aside aria-label="AI Assistant panel">`
- Live region `#sr-announcements` with `announce()` utility wired to 23 user actions (task CRUD, RAID saves, file uploads, sprint actions, timesheet operations, AI responses, query results)
- Color-only status indicators (severity dots, health dots, connection status) paired with `sr-only` text labels
- Icon-only buttons labelled with `aria-label` throughout schedule toolbar and page chrome
- `.sr-only` class uses both `clip` and `clip-path: inset(50%)` for broad browser support

**Modal accessibility:**
- `AccessibleModal` renders via `createPortal(document.body)` so `inert` on `#main-content` doesn't affect the modal itself
- App content marked `inert` + `aria-hidden="true"` while a portaled modal is open (prevents virtual cursor browsing behind dialogs)
- `useModal` skips the `inert` marking when the dialog is rendered inline inside `#main-content` (e.g. TemplatePicker, TaskFormModal) — otherwise the dialog itself would be frozen and unclickable
- Document-level Escape listener as defense-in-depth alongside the dialog's own `onKeyDown`
- `ariaLabel` is a required prop on `AccessibleModal`

**Keyboard alternatives:**
- Dashboard widget reorder has Move Up/Down buttons (keyboard alternative to drag)
- Column reorder has Move Left/Right buttons in the column picker
- Gantt bar dates are editable via inline table cells (keyboard alternative to drag-to-resize)
- Gantt row reorder via **Alt+ArrowUp/Down** — moves the active task up or down in the list without requiring mouse drag
- Keyboard shortcuts can be disabled via the Accessibility settings toggle

**Toast and notification accessibility:**
- RAID import toasts (MeetingMinutesPage) and undo toasts (ScheduleTab) use `role="alert"` for screen reader announcement
- Service worker update toast uses `role="status"` and `aria-live="polite"`
- Notification dismiss buttons meet the 24×24px minimum target size (WCAG 2.5.8)

**Form error association:**
- Login, Register, Forgot Password, and Reset Password forms use `aria-describedby` to programmatically link error messages to the relevant form inputs
- Error containers have unique `id` attributes and `role="alert"` for immediate screen reader announcement

**Toolbar labelling:**
- Schedule tab view controls use `role="toolbar"` with `aria-label="Schedule view controls"` and `role="group"` with `aria-label="View mode"` on the mode switcher

### System-Level High-Contrast Mode

Two independent high-contrast mechanisms ensure coverage for all users:

1. **User preference toggle** (`.high-contrast` class): Applied via the Accessibility settings toggle, stored server-side.
2. **OS-level media query** (`@media (prefers-contrast: more)`): Activates automatically when the browser or OS requests higher contrast — no toggle needed.

Both paths apply identical overrides:
- Body text/background forced to pure black/white (or white/black in dark mode)
- Cards and rounded containers get 2px borders
- Focus outlines thickened to 3px solid
- Muted text colors (`gray-400`/`gray-500`) boosted to `gray-700` (light) / `gray-300` (dark) for WCAG AA contrast
- Border colors (`gray-200`/`gray-300`) boosted to `gray-500` (light); (`gray-600`/`gray-700`) to `gray-400` (dark)
- Placeholder text boosted to match muted-text levels

### Reduced Motion Hook

A `useReducedMotion()` React hook reads the `prefers-reduced-motion: reduce` media query and returns a boolean. All six SVG mockup components on the landing page accept a `static` prop; when `static={true}` (set automatically when `useReducedMotion()` returns true), all SMIL `<animate>` and `<animateTransform>` elements are suppressed, delivering a fully static illustration to users who have requested reduced motion.

### API Endpoints
- `GET /api/v1/users/me/accessibility` — get current preferences
- `PUT /api/v1/users/me/accessibility` — update preferences
- `POST /api/v1/accessibility/simplify` — simplify text (body: `{ text, level }`)
- `POST /api/v1/accessibility/reading-level` — analyze reading level (returns Flesch-Kincaid score, grade, and level)

### Reading Level Analysis
Pure algorithmic Flesch-Kincaid readability scoring (no LLM required). Returns:
- **score** (0–100): Higher = easier to read
- **grade**: Estimated US school grade level
- **level**: easy (60+), moderate (30–59), advanced (<30)

The **ReadingLevelBadge** is displayed next to the "Project Brief" heading in the project overview. It computes readability client-side (no API call) from the saved description text (minimum 20 characters). The badge shows the reading level (Easy/Moderate/Advanced) with a tooltip showing the Flesch score and grade.

---

## 41. Dashboard

All user roles now see the same customizable dashboard. The previous role-based dashboards have been replaced.

The `DashboardRouter` component renders `DashboardPM` for all roles. Users who own fewer projects than the full portfolio see a **scope toggle** (My Projects / All Projects). Widget visibility, order, and scope are controlled via the **Customize** dropdown and **drag-and-drop reordering**, persisted server-side (migration 072: `dashboard_preferences` JSON column on `users`) with localStorage as an instant cache. The `useDashboardPreferences` hook handles localStorage-first loading with debounced server sync (500ms).

See [Section 23](#23-dashboard) for full widget and endpoint details.

---

## 42. Multi-Agent Collaboration

### Inter-Agent Query Service
Agents can query other agents' conclusions via `InterAgentQueryService`:
- `getLatestInsight(agentId, projectId)` — specific agent's latest finding
- `getInsightsByProject(projectId)` — all agents' findings for a project

### Scan Result Storage
The scan orchestrator stores each project's aggregate scan results in `agent_memory` (type='project', key='latest_scan', TTL=24h) after processing. Portfolio-level agents can then access per-project findings.

### Insight Assembly
`InsightAssemblyService` combines multiple agents' outputs into a unified health assessment:
- Overall health classification (healthy/warning/critical)
- Per-agent findings with severity levels
- Summary text for narratives

---

## 43. Intelligent Dashboard Narratives

### NarrativeService
Generates plain-language summaries tailored to the user's role:
- **finance_officer** focus: budget utilization, cost variances, financial risks
- **scrum_master** focus: sprint progress, velocity trends, blockers
- **executive** focus: high-level status, strategic risks, portfolio health
- **project_manager** focus: schedule adherence, task completion, immediate risks

### API Endpoints
- `GET /api/v1/narratives/project/:projectId` — project-level narrative (role from auth context)
- `GET /api/v1/narratives/portfolio` — portfolio-level summary

### Dashboard Integration
The `AISummaryBanner` component shows a narrative section (when enabled via accessibility preferences) with a refresh button. Falls back to static text when AI is unavailable.

---

## 44. Dashboard & Projects

The Dashboard and Projects pages provide a lean, action-oriented project management experience.

### Dashboard (`/dashboard`)

A monitoring cockpit with read-only scope toggle:

- **4 KPI cards** — Portfolio Health, Overdue Tasks, Open Risks (at-risk projects in its subtitle) and Budget. Each card has a coloured bar across the top and its number in the same colour (teal fine, amber watch, coral only for a problem — Oct 2026 look), hover lift animation, and click-through to drill-in pages (`/kpi/:type`). Health and Overdue tiles display 7-day trend arrows (green up = improving, red down = declining, gray dash = stable).
- **KPI Drill-In Pages** (`/kpi/:type`) — Clicking any KPI tile opens an enriched drill-in page with:
  - **Summary Cards** — 2–4 stat cards above the table (e.g., Avg Health / Healthy / At Risk / Critical for health; Total Overdue / Avg Days / Most Affected Project / Critical Priority for overdue; Total Elevated / Critical / High / Medium for risks; Over Budget / Avg Overrun / Worst Overrun for budget types).
  - **Trend Badge** — Health and Overdue pages show an "Improving", "Declining", or "Stable" badge next to the title, derived from `trendIndicators`.
  - **Distribution Bar** — Health page shows a horizontal stacked bar (green/amber/red by score bands); Risks page shows critical/high/medium breakdown with color legend.
  - **Health Table Enrichment** — The health drill-in adds Schedule, Budget, and Risk sub-score columns plus a 30-day trend sparkline (SVG polyline, color-coded by last score) for each project.
  - **Sortable Table** — All types retain the existing sortable table with click-through to project detail.
- **Portfolio Intelligence** — `AISummaryBanner` with circular health ring, risk summary chips, budget status, key insights, and AI narrative (when enabled). Full dark mode support.
- **Projects Table** — Sortable by 10 columns (name, health, status, priority, type, progress, budget, spent%, end date, days left). Rows navigate to `/project/:id`.
- **AI Suggestions** *(removed Sep 2026 — agent proposals are listed under their project in the Morning Briefing)*
- **Issues Created vs Resolved** — Weekly trend chart with scope awareness.
- **3-Column Footer** — Milestones widget, Budget Watch widget, Activity Feed with filter pills (All/Agent/Risk/Budget/Meeting/System), date grouping (Today/Yesterday/Earlier), clickable rows, mark-as-read, and navigation.
- **Customize Dropdown** — Toggle any widget section on/off. "Reset to Default Layout" button restores defaults. Includes opt-in placeholders for Sprint Snapshot, Goals Progress, and Team Workload (disabled by default).
- **Drag-and-Drop Reordering** — Hover over any widget to reveal a grip handle; drag to reorder. The `WidgetGrid` component groups consecutive `third`-size widgets (Milestones, Budget Watch, Activity Feed) into 3-column rows. Order is persisted to the server.
- **Server Persistence** — `GET/PUT /api/v1/users/me/dashboard-preferences` stores `enabledWidgets`, `widgetOrder`, and `scope` as JSON. On load, localStorage is used instantly, then overwritten by server data if available.

### Projects (`/projects`)

- **Filter Bar** — Search by name, filter by health band (Healthy/Warning/Critical) and status (Active/Planning/On Hold/Completed).
- **Project Cards** — Grid layout with left border colored by health band, health pill, status/priority chips, progress meter, and "View Project" button. Clicking a card navigates to `/project/:id`.
- **New Project** — Unified project creation flow with three options: **Blank Project** (empty project), **From File** (import Excel/CSV with smart column mapping), and **From Template** (category-based template selection). The "From File" flow guides users through file upload, column mapping (with fuzzy matching and AI-assisted suggestions), and project details before creating the project with an imported schedule in one action.

### Propose fixes: problems counted as the review counts them, and a safe Undo (U53/U54, 2026-10-20)

**Undo selected (U80, mock approved 2026-10-24):** `POST …/review/proposals/:id/undo` takes an optional `{ fixIds }`. The Apply log now ends with an `applied_fixes` note (which fixes it really made, and the names typed for renames; undo skips it). `ScheduleFixProposerService.undoSelected` puts EVERYTHING back with the proven undo (`revert`: reversal log, then dates and lengths from the Pre-review baseline), marks the History entry undone, then applies the fixes that stay again (`apply`, which records the new History entry); a kept fix that cannot be applied again without a put-back one is skipped by Apply's own rules and reported as `alsoPutBack`; if the second step fails everything stays put back and the message says so. Same newest-change rule as before (`assertLatestByRef`); an Apply from before 2026-10-24 has no note, so only the whole of it can go back. Client: `UndoSelectedFixes` (tick list, question with focus on Keep them, Escape closes only the question, result with Still applied / Undo more…). Not built yet: the tick list on the newest Schedule History entry (mock question a).

**Undo also restores a phase's length (2026-10-24):** `ScheduleFixProposerService.undo` put every task's dates back from the Pre-review baseline but not a rolled-up phase's `estimated_days` (staging QA: a phase showed 44 days after Undo with its dates back to 15). It now writes the baseline length back in the same batched date write (`taskRepository.updateDatesMany` takes an optional `estimatedDays`; one statement per 100 tasks). Checked by running Propose → Apply all → Undo on a QA plan and comparing every task's dates, length and links before and after.

Approved mock https://claude.ai/artifact/K29pNmB79C4wjwEM2WELbi. **U53:** `withSeverity` (`services/scheduleReview/fixProposer.ts`) now also gives each fix the key of the ONE finding that set its level (`problemKey` = rule + its tasks — a rule such as R04 gives one finding per task, and each counts, as in the review); the proposal stores each problem once (`proposalData.problems`, `problemsOf`), not a copy per fix. `ScheduleFixProposalPanel` heads each level with "N problem(s) · M fixes offered" and lists the problems; `FixList` shows every row of a list that has a ticked fix (`max-h-80` scroll); the links heading says "N ticked"; `applyLabel` says "Apply 20 fixes — fixes 1 critical problem" (older proposals without problems keep "Apply 4 fixes (1 critical, 3 low)"). **U54:** the footer no longer swaps Apply for Undo — after Apply it shows **Done** (closes); Undo is `components/ui/UndoWithConfirm.tsx` inside the green result ("Undo these N fixes" → "Remove the N fixes you just applied?" → Yes, undo / Keep them); after Undo an amber "Undone — the N fixes you applied were removed … (score X)". While applying: "Applying N fixes… this takes a few seconds", the list in a disabled `fieldset` (no mouse or keyboard ticking, `aria-busy`). Opening the Undo question focuses "Keep them"; "Keep them" returns focus to Undo. Same Undo/Done change in RAID Review fixes (`RaidFixPanel`). The AI inbox was checked: its Undo is on the opposite side from Accept, so it is unchanged.

### Department on the Team and Enterprise plans (U50, 2026-10-20)

`hooks/useClientWord.ts` (`clientWordFor(tier)`): `sme`/`enterprise` → Department/Departments, otherwise Client/Clients. Used by the side menu (`Sidebar` navLabel for `/clients`), breadcrumbs (`buildBreadcrumbs` `names.word`), Clients page (heading, intro, Manage, empty state, "Department report"), client RAID/report pages, `ProjectGroupManager`, Projects page (grouping "No department", filter), Project Details card, Edit project / New project boxes (`useClientChoice` now returns `word`; `ClientNameField` `lower` → "+ Create department …", "No department"), Get started hint, the report's title "DEPARTMENT STATUS REPORT" (page, email and Word, `renderClientReportHtml`/`buildClientReportDocx` take the word), the Word file name and the email subject "(department report)" — server `utils/clientWord.ts` (`clientWordOf`, the company's tier). Also the Projects filter/search, archived list column, "no departments yet", and the side-menu label (`nav.departments` in en/fr/es). Data, routes and the server's error messages are unchanged.

### First login — the Get started card (U42/U47/U48, 2026-10-19)

Approved mock (2026-10-19) with the user's "yes" to removing the setup pages (`OnboardingPage`: profile + role, team invites, first project, done) and the welcome pop-up (`WelcomeModal`, which in fact never showed: it waited for an `isFirstLogin` field no route sent). Sign-up, Google sign-up and paid checkout now return to `/dashboard`; `/onboarding` redirects there; the route guard no longer sends anyone to setup (`utils/needsSetup` removed).

**Card** (`components/getStarted/GetStartedCard.tsx`, on `DashboardPM` above the weekly reviews): shown while `user.onboardingCompleted === false` (`users.onboarding_completed_at`, migration 137), never to viewers or guests; invited people have it set when invited (`org.ts`). Steps, in the user's order (U48), from `GET /api/v1/users/me/get-started` (`services/getStartedState.ts` — five indexed lookups: the caller's company, its other users, the caller's oldest non-sample, non-archived project by `created_by`, that project's other members, whether its schedule has a task):

| Step | Shown to | Done when | Button |
|------|----------|-----------|--------|
| 1 Invite your people | company owner on a per-seat (Team) plan | anyone else is in the company | **Invite** → `InvitePeopleDialog` |
| 2 Create your first project | everyone | a project exists | **Create** → New Project |
| 3 Choose who's on it | after step 2 | the project has someone besides you | **Choose** → project page, `ChooseTeamDialog` |
| 4 Build the plan | after step 2 | the plan has a task | **Open plan** → `?tab=schedule` |

The next undone step is highlighted. **Hide this card** (or **Close** once all are done) sends `PUT /users/me/profile { completeOnboarding: true }` — no phone needed any more (the user made phone optional on 2026-10-19, reversing U5). No client step and no team step on the Team plan: one company, one list of people (`project_team` / client pools stay consultant-only).

**Finish your profile** (`ProfileChecklist.tsx`): name and company (**Change**; only the owner renames the company — a Google sign-up's company starts as the person's name, and this is now the only place to rename it), phone (optional; Settings › Profile can now remove a saved one — `''` → NULL), your role (Project manager / Team member / Executive / Scrum master; saved only while setup isn't finished, as before — `maySetOwnRole`), time zone (link to Settings → Display). No photo: the app has no profile pictures.

**Invite dialog** (`InvitePeopleDialog.tsx`): rows of Email, Name, Access (`constants/companyRoles.ts`, shared with Settings → Team) with a **Paid seat** / **Free** badge, and the bill line from `GET /seats` ("You have N seats and use M. These invites fit in your seats…" / "…add K seats: $X more a month"). One `POST /org/invite` per row (the server adds seats on per-seat plans); the invite now takes an optional `fullName`, used for the new account and its resource instead of the email prefix. Failed rows stay in the form with their reason.

**Who's on it** (`ChooseTeamDialog.tsx`): opened from the card, or by itself after creating a project while still setting up (`location.state.showReadiness`), only for the project's managers, and — when it opened by itself — only if the company has anyone else. Lists active company members except you; company Viewers start unticked as Viewer, everyone else ticked as Manager; roles Owner / Manager / Viewer; one `POST /projects/:id/members` per person. **Skip for now**; the Team tab does the same later.

**Invited person** (`ChangePasswordPage` + `ConfirmYourName.tsx`): after choosing their own password, **You've joined [company] — Is this your name?** (**Yes, that's me** / **Change it** → `PUT /users/me/profile { fullName }`), then their one project (if on exactly one, the sample excluded) or the dashboard.

**Two tabs after confirming the email (U45):** `utils/emailConfirmedSignal.ts` — the confirm page (`VerifyEmailPage`) posts `{type:'email-confirmed'}` on BroadcastChannel `kovarti-auth` and, when signed in, goes straight to the dashboard; the waiting page (`VerifyEmailPendingPage`) on that message shows **You're confirmed — Kovarti is open in the other tab** with **Continue here instead**, and its 5-second check no longer moves it on. A link opened in another browser sends nothing, so the waiting tab moves on as before.

The sample project is no longer offered at first login; it can be added any time from **Settings → Sample project**.

**Paid sign-up (October 2026, UAT 2026-10-17):** (U41, 2026-10-18: the browser goes straight to Stripe — `utils/leaveForCheckout.ts` raises a flag before the new user reaches the store, so the sign-up route doesn't bounce to `/verify-email-pending` on the way out; on that page an unpaid plan (`subscriptionStatus: 'incomplete'` + `pendingTier`) shows **Checking your payment…** while it asks Stripe (`/stripe/reconcile`), then **Finish your payment** with **Choose your plan and pay** → `/pricing` and no Resend button — it never says a link was sent before payment. `POST /auth/change-pending-email` on such an account changes the address (and the Stripe customer's) but sends no link and doesn't mark one sent: "Changed to … We'll send your confirm link there once you've paid." `leaveForCheckout` also reloads a page the browser restores from its back/forward memory, and the checking state gives up after 10 s.) `/register?tier=…` asks **Your name** (required), **Company name** (required for `sme` / `enterprise`, optional for the consultant tiers), email and password, and sends `fullName` + `organizationName` — the company used to be named after the email prefix. `POST /auth/register` returns a `checkoutUrl` and does **not** send the confirm-your-email link; `StripeService.sendVerificationAfterPayment` sends it on `checkout.session.completed` (flat: `metadata.userId`; per seat: the org owner) and from the pending-payment sweep when it rescues a payment the webhook missed. It reuses a still-valid stored token (else a new 24-hour one), skips verified users (upgrades), and marks the send in Redis (`verify-after-payment:<userId>`, 24 h) so a repeated webhook doesn't send twice. **Verify page** (`VerifyEmailPendingPage.tsx`): refreshes the user from `/auth/me` every 5 s; when the plan is paid and `active`/`trialing` it shows **Payment received · <plan>** / **One last step: confirm your email**, otherwise the old wording. While awaiting payment it calls `POST /stripe/reconcile` once on arrival (which also sends the link if the webhook is late). **Wrong address? Change it** (replaced *Register again*, which made a second account) asks the new address **and the current password**, calls `POST /auth/change-pending-email` (see SECURITY_GUIDE.md), shows **Sent to <new email>** in an always-mounted status line, returns focus to "Change it", and updates the Stripe customer's email best-effort. On an unpaid plan it sends nothing and shows **Changed to <new email>. We'll send your confirm link there once you've paid.** (U41). **Never paid:** the pending-payment reminder (day 2) stores a fresh 24-hour link and its button is **Confirm email and continue** (`/verify-email?token=…`); once confirmed the account is still awaiting payment and finishes checkout as before. A confirmed one gets the old **Complete Checkout** button. **Sign-in:** a refusal for an unconfirmed email (403 `Email not verified`) shows **Send me a new confirmation link** (`useResendVerification`, shared with `CheckYourEmail`). Fresh links come from one helper, `utils/verificationToken.ts`.

### Project Detail Tabs

The project detail page shows a few **primary tabs** plus a single **More** menu at the end of the tab bar (`utils/methodology.ts` → `getPrimaryTabs` / `getOverflowTabs`). When the open tab lives in More, the More button shows its name.

| Methodology | Primary tabs (left → right) | Extra items in **More** |
|-------------|----------------------------|-------------------------|
| **Waterfall** | Overview, Schedule, Team, Risks & Issues, Financials | Changes, Sprints, Backlog, What-If |
| **Agile** | Overview, Sprints, Backlog, Schedule, Risks & Issues, Team | Financials, Changes, What-If |
| **Hybrid** | Overview, Schedule, Sprints, Backlog, Risks & Issues, Team | Financials, Changes, What-If |

**More (all methodologies), in order:** Hours, Files, Forecast, Resources, Agent Activity, Automations, Doc Intelligence — then the methodology's extra items above (October 2026, U19/U23: *Time* → **Hours**, *Insights* → **Forecast**; tab ids unchanged, `time` / `insights`, so old links work). **Forecast** has two sub-tabs: **Performance** (EVM and cost forecast; its AI analysis is requested only when this view opens) and **AI Predictions** (task prioritisation, task slip, scope creep, risk assessment, budget forecast; **weather only for construction / infrastructure / roads projects** — `OUTDOOR_PROJECT_TYPES`, its query isn't even made otherwise; the S-curve was removed here and is linked to the Schedule's S-curve view). The Hours tab heads itself "Hours on this project" with a link to My timesheet; its "Burndown" sub-view is now **Hours forecast**.

**Setup row (U14).** `ProjectReadinessBar` is a titled section — "Set up this project: N of M done" — with step pills (✓ done / ○ not yet, each with an accessible label); the dependencies step is called **Link tasks** (`utils/methodology.getReadinessSteps`). Since 2026-10-15 (user OK) it is the only setup list: Team (this project's team list + members besides the creator — it used to count the company's whole people list), Budget (opens Edit project) and Risks (risks + issues logged) were added, the separate `SetupChecklist` "Get Started" card was removed (its risks step read a stats field that doesn't exist, so it never ticked), and the row shows only to the project's PM (`canEditStatus`, not the sample). **RAID sections (U20):** the Type dropdown is replaced by section pills with counts (from `/risks/stats` totals; Needs attention from the unfiltered list, same cache key) — `utils/raidAttention.attentionReason`: triggered risk, high/critical risk with no mitigation and no response strategy, open high/critical issue, overdue action, decision `pending_decision`, assumption `unverified` or confirm-by within 7 days, dependency `at_risk` or past needed-by; finished statuses never count. The reason shows as a pill beside the title. **Templates (U10/U11, Batch E1):** every built-in template carries 4–6 starter RAID items (`services/templates/starterRaid.ts`, attached in `TemplateService`'s list; the 4 consulting engagements keep their own); the create form shows them as **Starter RAID: review** (`StarterRaidReview`, all ticked) and `POST /templates/apply` takes `selectedRaidIndexes` (positions kept; left out = all). The picker has a **Consulting** category (`category=engagement`, no longer repeated under IT/General) and hides **Marketplace** while it is empty; `POST /templates/:id/publish` answers 409 "Sharing templates with other companies isn't open yet" (`TEMPLATE_SHARING_OPEN`, until Kovarti reviews shared templates). **15 IT templates (U10, Batch E2):** `services/templates/itTemplates.ts` — mobile app (app_development, hybrid), website redesign (web_design), software selection (RFP), BI reporting, security / compliance readiness, training rollout, Dynamics to the cloud, server install, Microsoft 365 migration, backup & DR (restore and DR tests), device rollout, network / Wi-Fi, new office IT, CRM / SaaS rollout, AI / chatbot pilot (hybrid); each 4–6 phases, sign-off milestones, 6 starter RAID items (`starterRaid.ts`), each scoring 94 in the Schedule Review (floor locked in `builtInTemplatesReview.test.ts`). The picker's IT & Software group lists projectTypes it, web_design, web_application and app_development. **AI inbox + Weekly review agent (Phase 2 step 1, 2026-10-16):** tenant T093 `ai_suggestions` (payload = the exact change, evidence, status waiting/working/accepted/rejected/undone/stale, undo_ref; UNIQUE(project, review, item)) and `agent_settings` (company default `''` + project override; on by default). `WeeklyReviewService.run` awaits `aiInboxService.fromReview` (manual and Friday runs; a failure never fails the review) → `services/aiInbox/weeklyAgent.ts` builders, rules only: finish_at_risk/task_late → `AutoRescheduleService.generateProposal(..., 'agent', { useAi: false })`; overloaded → same-role, same-pool (`outsidePool`) person whose `TeamPlannerService.preview` shows no overload; plan_quality → the plan's pending `ScheduleFixProposerService` proposal if there is one (never replacing a PM's own), else `propose`, its add_dependency fixes; risks_unhandled (not already covered by an open action linking the risk) → linked action due in 5 working days on the project calendar; raid_overdue → reminder to the owner (resource/user email; placeholder/staging addresses skipped; never the PM); cr_waiting → reminder to the people who can approve it here (the step's role among the project's owners/managers, or the company PMO; the step read by position as ApprovalWorkflowService does). Max 3 per kind (2 overloaded people, 1 task × 4 least-busy same-role candidates). Builders run one after another. A new review marks older waiting ones stale and closes their saved reschedule plans; an empty reschedule plan is closed at once; decided/stale rows are purged after 90 days. Accept claims the row ('working') then runs the feature's own change after checking the plan is still as shown (reschedule: every task's dates still the proposal's current dates; reassign: a fresh preview still has no overload — otherwise the suggestion goes stale with a 409): acceptProposal (History ai_reschedule), planner apply (planner_move), schedule-fix apply (review_fix), riskService.create + the risk's empty mitigation plan set to name the action, `emailService.sendMessageEmail` (from Kovarti, reply-to and signed by the sender, `checkBackgroundSend` allowance, partial sends reported, RAID activity comment). Once applied a row is never set back to waiting; one stuck in 'working' over 10 minutes shows under Decided as Interrupted. The features' own refusals (ResourceValidationError, StaleProposalError, ScheduleFix*, EmailRejectedError, NotLatestChangeError) reach the PM as 409 with their words. Undo: History undo (latest change only), schedule-fix undo with `assertLatestByRef` + `markUndoneByRef` (as the panel does), riskService.cancel + the mitigation plan cleared; emails none. Reject → `dismissReviewItem` for the review keys (28-day "no worse" rule) and the saved reschedule plan rejected. Routes `/api/v1/ai-inbox` (GET ?view=waiting|done, /count, /projects/:id/count, POST /:id/accept|reject|undo); a suggestion is visible and decidable only by its project's manager (`checkProjectRoleFor` 'manager'). Kill switch agent id `weekly_review`. Client: `pages/AiInboxPage.tsx`, side-menu entry with count (`NavItem.count`), review card "N fixes ready". **Saved templates in the company's database (2026-10-16):** custom templates (Save as template, create, marketplace import) moved from server memory to tenant table `custom_templates` (T092: id, name, body JSON, usage_count) via `CustomTemplateRepository`; built-ins stay in code. They no longer vanish on restart/deploy. **New look on the rest of the app + Settings + archive list (U2/U9/U1, Batch F):** shared `components/ui/SectionCard` (striped card: `card-stripe stripe-<tone>`, title/subtitle/actions, `flush` for tables) with `TH`/`TD` cell classes; `MetaPill` for statuses. **Projects:** labelled Cards / List switch (`aria-pressed`); with Show archived, archived projects leave the active list for `components/pm/ArchivedProjectsList` (folded, newest archived first, 25 per page, Open + Restore via `/projects/:id/unarchive`, Restore only with `canChange`). **Settings:** grouped left list (`nav` "Settings sections", You / Company / Advanced / Danger, `aria-current`), renames AI Context → AI assistant, API Keys → Connections & API keys; temperature → "Answers: Precise ↔ Creative" (with `aria-valuetext`); key rights `Can read` / `Can change`; webhook events in words (`webhookEventLabel`, code name beside). **Resources:** people table in a striped card (name + email, `roleLabel` words, one-line line manager with "Default — check", MetaPill statuses); generic roles as a table with tasks and cost source (`cardRateOn` from the pool's rate card; "No rate for this role yet"). `utils/roleLabel` also used in every people list (Planner move, pick lists, heatmap, usage, portfolio, rate card). Change Requests, Lessons, Portfolio, Clients and client RAID pages use the same cards, table headings and soft labels. **Placeholder roles (U13, Batch E3):** `services/templates/placeholderRoles.ts` maps every template task skill to a role (`SKILL_ROLE`, ~45 roles, the six T069 generic roles keep their names so they are reused); templates are served with each work task's `placeholderRole` (null for summaries and milestones); the create form lists the roles of the ticked tasks. `POST /templates/apply` (and onboarding, which uses it) then runs `staffWithPlaceholders` (`templates/staffPlaceholders.ts`; new generics via `resourceService.addGenericRolesOn` → `ResourceRepository.createGenericRolesOn`, the only resource insert path besides `create`): in one transaction under a per-tenant `GET_LOCK` (so simultaneous applies can't both add a role) finds generic resources by role (`FOR UPDATE`; the project's client pool first, then My resources; a role whose only generic is switched off is `skipped` and its tasks left unassigned), inserts the missing ones once as `Generic <Role>` in My resources with `use_rate_card = 1`, assigns each work task (one multi-row `task_assignments` insert, `role_on_task` = the role, `tasks.assigned_to` set) and calls `planChanged`. Best-effort: a failure is logged and the project is still made. The response carries `placeholderRoles: { added, reused, skipped }`. Guard: `builtInTemplatesReview.test.ts` fails if a built-in template uses a skill with no role or has a work task with none. **Critical path view (U17):** schedule view `critical` (`CriticalPathView`, `criticalPathRows`): summary line, What to watch (critical tasks late or unassigned), critical chain by early start, near-critical (0 < float ≤ 5 working days); same `['criticalPath', id]` cache; "Link your tasks first" when nothing is linked. **Progress charts (U18):** Agile = Burndown, Waterfall = S-curve, **Hybrid = both**; an empty burndown or S-curve says what it needs (S-curve links to the Team tab). **Critical path (U17):** the Gantt toolbar button is red-outlined (solid red when on); `GET /schedules/:id/critical-path` now also returns `hasLinks` and `finishDate`, so with no links the strip says "Link your tasks first", otherwise it shows working days, critical tasks and end date; the Overview has a **Critical path** card (`CriticalPathCard`, same query cache). The Overview's cards use the project's plan, never a What-If copy (`plansOnly`). **Project Details (U15):** `components/project/ProjectDetailsCard` — four labelled groups Who (client from `project-groups`, sponsor from `GET /projects/:id/sponsor`, PM with email) / When (start, end, weeks + working days on the project calendar via `/non-working-dates`, "starts in N days" / "N working days left" / "ended N days ago", the client's holiday calendar name) / Money (budget, spent + % of budget, red over 100%, currency) / What (type label, methodology, priority pill, category and location in words). Edit pencil only where the page's Edit button shows (`canEditStatus`, not the sample). **Brief outline (U16):** an empty brief offers the PM *Start from an outline* (Purpose, Objectives and success criteria, In/Out of scope, Key stakeholders, Key constraints) or *Write my own*; others read "No project brief yet". Template-specific starter objectives come with Batch E (U10). The **Weekly review** tab has no entry in the bar: it opens from the Weekly PM review card on Overview (project PM only).

**Agent Activity tab.** Lists each run of the three rule-based checks for this project (`GET /api/v1/agent-log`): time, check, result (Alert Created / Skipped / Error) and summary. People who can edit the project see **Run AI Analysis** (`POST /api/v1/agent/trigger` with the projectId) — it runs the same three checks (delays, budget CPI/VAC, Monte Carlo) straight away and **makes no AI call**, despite the label. The nightly run of these checks (`pm-cron@agent-scan`, 02:00 UTC) is on for staging (since 2026-10-07) and off for production. The filter list offers All Agents / Auto-Reschedule / Budget / Monte Carlo. History kept (nightly clean-up, since 2026-10-08): agent activity 180 days, workflow and automation runs 90 days (automation Insights cover the same 90 days; the Total Runs counter is lifetime), integration sync log 30 days, AI usage 400 days — see ADMIN_MANUAL "Automatic clean-up of history tables".

The RAID log tab is labelled **Risks & Issues** in the tab bar. Its badge shows the **critical-item count only** (not total open items).

### Project Readiness Bar

A methodology-aware progress bar displayed above the tabs on the project detail page. It guides new project setup with data-driven steps that vary by methodology:

| Waterfall | Agile | Hybrid |
|-----------|-------|--------|
| Tasks | Backlog | Tasks |
| Predecessors | Sprint | Sprint |
| Resources | Team | Resources |
| | | Predecessors |

All steps are data-driven and auto-detect completion (tasks exist, predecessor links exist, resources assigned, sprints created). The bar can be dismissed per project.

Component: `src/client/src/components/onboarding/ProjectReadinessBar.tsx`
Step configurations: `src/client/src/utils/methodology.ts`

### Empty-State CTA

When a user has **zero projects**, the Projects Table on the dashboard renders a "New Project" button in place of the empty table body. Clicking it links to `/projects`, where the project creation flow can be started. This replaces the blank table that previously appeared for new accounts.

When a project has **zero schedules**, the Schedule tab shows two options: a primary **Create Schedule** button (creates a blank schedule named "{Project} Schedule" with a 1-year date range, ready for manual task entry) and a secondary **Upload Schedule** button (import from .xlsx or .csv file). The create button uses the project's start date if available, otherwise defaults to today.

### Navigation

Accessible via the "Work" section in the sidebar:
- Dashboard → `/dashboard`
- Projects → `/projects`

Old routes (`/dashboard-pm`, `/projects-pm`) redirect to the new paths for backwards compatibility.

### Design System

- **Font**: Plus Jakarta Sans (imported via Google Fonts)
- **Primary palette**: Teal (50–900)
- **Health bands**: ≥75 green, 50–74 amber, <50 red
- **Card radius**: `rounded-xl` (12px)
- **Hover lift**: `hover:-translate-y-0.5 hover:shadow-md`
- **KPI values**: 27px / font-weight 800
- **Dark mode**: Full coverage across all PM components

---

## 45. RAID Management

**Owner required (Oct 2026, UAT).** A risk, issue or action created from the app must name an owner — `ownerId`, `ownerResourceId` or a typed `ownerName`; otherwise `POST /projects/:id/risks` answers 400 `{ error: 'Owner required', field: 'ownerId' }` with a plain message. Calls by API key / Claude (actor source `mcp`) and every path that creates items without the form (CSV/Excel import, template starter RAID, AI risk-scan sync, meeting minutes, standups, automation actions, the AI inbox) are given an owner in `RiskService.create`: the login `alertRecipient` picks — the project's PM, else its creator, else the company owner (projects.project_manager_id is usually empty) — cached a minute per project, with no "assigned to you" notification. Decisions, assumptions and dependencies keep owner optional. Editing an existing item doesn't force an owner.

RAID (Risks, Actions, Issues, Decisions) is a structured project control framework that gives project managers a single, auditable register for every threat, action item, live problem, key decision, assumption, and dependency on a project. The implementation is inspired by enterprise ITSM tooling (BMC Remedy / Helix) and enforces no-delete semantics, global sequential record IDs, and a full activity timeline on every record.

### Framework Overview

Each project has one RAID log containing records of six types:

| Type | Purpose |
|------|---------|
| **Risk** | A potential future problem that may or may not materialise |
| **Action** | A task or follow-up that must be completed by a specific owner and due date |
| **Issue** | A problem that has already materialised and is actively impacting the project |
| **Decision** | A formal project decision with rationale, decision maker, and alternatives considered |
| **Assumption** | A fact treated as true for planning purposes that has not yet been verified |
| **Dependency** | An external deliverable, system, or team that the project relies on |

### Global Sequential Record IDs

Every RAID record is assigned a globally unique, type-prefixed sequential identifier at creation time:

- Risks: `R-001`, `R-002`, …
- Issues: `I-001`, `I-002`, …
- Actions: `A-001`, `A-002`, …
- Decisions: `D-001`, `D-002`, …
- Assumptions: `AS-001`, `AS-002`, …
- Dependencies: `DP-001`, `DP-002`, …

IDs are assigned atomically from a per-project counter and never recycled. A cancelled or reversed record retains its original ID permanently.

### Type-Specific Fields and Status Workflows

#### Risk

Fields: title, description, severity (low / medium / high / critical), probability (low / medium / high), impact, owner, mitigation plan, source (manual / ai_scan / agent / import).

Status workflow:
```
proposed → open → monitoring → mitigating → mitigated → closed
                                                       ↘ cancelled (requires reason)
```

#### Issue

Fields: title, description, severity, category, owner, root cause, impact assessment, workaround, resolution plan, target resolution date, source.

Issues are differentiated from risks — they represent problems that have already materialized. The form shows issue-specific fields only: root cause, impact assessment, workaround, resolution plan, and target resolution date. **Trigger Condition, Mitigation Plan, and Response Plan are risk-only fields** and do not appear on the issue form. Probability is not shown since the issue has already occurred.

Status workflow:
```
proposed → open → in_progress → resolved → closed
                                          ↘ cancelled (requires reason)
```

#### Action

Fields: title, description, owner, due_date, action_type (follow_up / decision_required / information_only / escalation / financial / functional / technical / operational / legal), source.

Status workflow:
```
proposed → open → in_progress → completed → closed
                                           ↘ cancelled (requires reason)
                                           ↘ deferred
```

#### Decision

Fields: title, description, owner, rationale, decided_by, decision_date, alternatives_considered, forum, source_meeting, source.

- **Forum** — the governance body or meeting where the decision was made (e.g., "Steering Committee", "Sprint Review").
- **Source Meeting** — reference to the specific meeting record (linked from the Meetings module) where the decision originated.

Status workflow:
```
proposed → pending_decision → decided → deferred
                                      ↘ reversed (project Manager/Owner or PMO — requires reason)
```

#### Assumption

Fields: title, description, severity, category, owner, owner_name (free-text fallback when no matched project member), validation_plan, source.

- **Validation Plan** — describes how and when the assumption will be confirmed or refuted (e.g., "Confirm with legal team by end of Phase 1").

Status workflow:
```
proposed → open → unverified → validated → closed
                             ↘ cancelled (requires reason)
```

- `unverified` — assumption has been reviewed but cannot yet be confirmed.
- `validated` — assumption has been confirmed as true; record is retained for audit purposes.

#### Dependency

Fields: title, description, severity, category, owner, owner_name (free-text fallback), dependent_entity, due_date, source.

- **Dependent Entity** — the external team, system, vendor, or project that must deliver for this dependency to be met (e.g., "Infrastructure Team", "Third-party API vendor").

Status workflow:
```
proposed → open → at_risk → complete → closed
                           ↘ pending
                           ↘ cancelled (requires reason)
```

- `at_risk` — the dependency is in jeopardy; the dependent entity has flagged a delay or blocker.
- `pending` — waiting on the dependent entity with no confirmed risk yet.
- `complete` — the dependent deliverable has been received.

### Categories

The `category` field classifies items by domain and is available on Risk, Issue, Assumption, and Dependency records. Supported values:

| Category | Covers |
|----------|--------|
| `financial` | Budget overruns, cost variances, funding risks |
| `functional` | Feature gaps, requirements issues, scope concerns |
| `operational` | Process, staffing, vendor, or delivery-capacity issues |
| `technical` | Architecture, infrastructure, integration, or quality issues |
| `legal` | Regulatory, compliance, contractual, or IP concerns |

### Triage Workflow

RAID items follow a triage workflow aligned with PMI/PRINCE2 governance best practice. **Any team member** can raise a risk, issue, action, decision, assumption, or dependency — open identification is encouraged.

- **Non-PM roles** (team_member, viewer, and legacy roles like qa, tester, devops, ba): items are created with status `proposed` and require PM review before becoming active.
- **PM/admin roles** (admin, project_manager, and legacy roles like scrum_master, risk_manager, pmo): items bypass triage and are created directly as `open`.

When a `proposed` item is created, all project managers and owners receive a notification: *"New [Type] requires triage: [Title]"*. The PM reviews the item and either promotes it to `open` (or the appropriate starting status) or cancels it with a reason.

This ensures broad visibility of project threats while keeping the active register curated by accountable roles.

### Cancel and Reverse Semantics

RAID records are never deleted. This preserves the audit trail and prevents gap-filling in the sequential ID sequence.

- **Cancel**: Available on any record in any status except `closed`. Requires a mandatory cancellation reason. Sets status to `cancelled`. Available to all roles that can edit the record type.
- **Reverse**: Available on Decision records that aren't cancelled or reversed. Requires a mandatory reason. Sets status to `reversed`. The project's Manager or Owner and PMOs (route gate `requireProjectAccess('manager')`); it was admin-only until 2026-10-10, which since admin became Kovarti staff left no customer able to reverse. The Cancel and Reverse buttons are hidden for everyone else.

### RAID Views

The RAID tab supports three view modes, toggled from the toolbar:

- **Table view** (default) — sortable grid with columns: checkbox, ID, Title, Type, Severity, Status, Owner, Score, Date. Click any column header to sort ascending/descending. Click a status badge to change status inline (dropdown appears). Checkboxes enable multi-select for bulk status and severity changes via a sticky bulk action bar. Due date warnings appear as overdue/due-soon badges next to action/issue titles. On mobile, the table automatically renders as a responsive card layout with compact task cards.
- **Board view** — Kanban-style columns grouped by status. Drag cards between columns to change status. Each card shows record ID, type indicator, severity badge, title, owner, and due warning. Only columns with items are shown.
- **Risk Matrix view** — 5×5 probability × impact heatmap grid. Cells are colour-coded from green (low) through amber (medium) to red (critical). Each cell shows the count of risks in that cell; click to view details. Only risk-type items with probability and impact values appear.

### Filter Bar

A collapsible filter panel with:

- **Search** — real-time text search by title.
- **Dropdowns** — Type, Status, Severity, Source filters. A badge on the Filter button shows how many filters are active.
- **Clear all** — resets all filters. Item count displayed.

### CSV/Excel Import

The **Import** button in the RAID toolbar opens a file-based import modal for bulk-loading RAID items from CSV or Excel files (e.g., exported from other PM tools or PMO templates).

**Supported formats:** `.xlsx`, `.xls`, `.xlsb` (file up to 25 MB), `.csv`, `.txt` (up to 10 MB). Since October 2026 (UAT U39) the import is judged by what is sent — one sheet as CSV text — not by the file, as a workbook with formatting, pictures or extra tabs is big while its rows are small.

**Single-sheet workflow:**
1. Drag-and-drop or browse for a file, or paste CSV text directly.
2. The column mapper auto-maps source columns to RAID fields using exact alias matching, fuzzy matching, and AI suggestions.
3. Preview the first 10 rows with mapped column labels.
4. Click **Import** to create the RAID items.
5. A result summary shows how many items succeeded and any row-level errors.

**Multi-sheet "Import All Sheets" workflow:**

For Excel workbooks that follow a standard PMO layout with one RAID type per tab, the **Import All Sheets** button processes all recognised sheets in a single operation:

1. Upload a `.xlsx` or `.xls` file with multiple sheets.
2. The importer detects sheets whose names match RAID type keywords: **Risks**, **Issues**, **Actions**, **Decisions**, **Assumptions**, **Dependencies** (case-insensitive, partial match — e.g., "Project Risks" is recognised as a Risks sheet).
3. For each detected sheet, the importer auto-maps columns and infers the RAID type from the sheet name, so a "Risks" tab does not need a Type column.
4. Click **Import All Sheets** to create items from every detected sheet simultaneously.
5. A per-sheet result summary shows success counts and row-level errors for each tab. Sheets that are not recognised as RAID-type sheets are silently skipped.

**Column mapping:** The mapper recognises common column names and aliases (e.g., "Risk Title" → Title, "Risk Description" → Title, "Likelihood" → Probability, "Assigned To" → Owner). If no Title column exists but a description column is present (e.g., "Risk Description", "Issue Description"), the description is automatically used as the title. Unmapped columns can be manually assigned from the dropdown.

**Date parsing:** Dates in any common format are automatically parsed: DD-Mon-YYYY (e.g., "15-Aug-2026"), MM/DD/YYYY, YYYY-MM-DD, and other formats recognised by JavaScript's `Date` constructor. Invalid dates are silently skipped rather than causing row failures.

**Value normalisation:** The server normalises incoming values to valid RAID field values:

| Field | Example normalisation |
|-------|----------------------|
| Type | "R", "risk" → risk; "I", "issue" → issue; "A" → action; "D" → decision; "AS", "assumption" → assumption; "DP", "dependency" → dependency |
| Severity | "High", "H", "3" → high; "Critical", "Crit" → critical |
| Status | "Open", "Active" → open; "In Progress", "WIP" → in_progress; "Closed", "Done" → closed; "Validated" → validated; "At Risk" → at_risk |
| Category | "Budget", "Cost", "Financial" → financial; "Technical", "Tech" → technical; "Functional", "Func" → functional; "Operational", "Ops" → operational; "Legal", "Compliance" → legal |

**Owner matching:** If an Owner column is mapped, the server attempts to match the name against project members (case-insensitive display name or email). Unmatched owner values are stored verbatim in the `owner_name` free-text field so no data is lost.

**Limits:** the sent CSV text is at most 2,000,000 characters and 1,000 rows per request (each sheet is its own request in Import All Sheets). The route has its own `bodyLimit` of 8 MB (room for JSON escaping and non-English text; under nginx's 12 MB and the app's 10 MB request cap). Too much text: *"This register is too big to import at once — split it or import one sheet at a time"* (checked in the browser before sending; the server's 400 carries the same sentence; a 413 shows the same sentence). Too many rows: the server's 400 names the row count and the 1,000 limit. Rows are created one at a time (each takes the next record number), which is why the row cap stays at 1,000. Rows are created quietly (`riskService.create(…, { quiet: true })`) and `riskService.notifyImported` then sends one notice to each other PM/owner ("N RAID items imported into <project>") and one to each project member named as owner ("N RAID items assigned to you") — never the importer. Until 2026-10-18 every row notified every other PM (and emailed them for each high/critical one) and its owner. Duplicate titles within the same batch are rejected.

**API endpoint:** `POST /api/v1/projects/:projectId/risks/import` — accepts `{ csv: string, columnMap: Record<string, string> }`. All imported records are tagged with `source: 'imported'`.

### Severity Distribution

A horizontal stacked bar chart in the stats row showing the breakdown of critical/high/medium/low items across all RAID records, with colour-coded legend.

### Tab Badge

The **Risks & Issues** tab header (formerly labelled RAID) shows a count badge with the number of **critical-severity open items** only — not the total count of all open items. Surfacing only the critical count keeps the badge meaningful and avoids alert fatigue when a project has many low-severity items open.

### Slide-Out Detail Panel

Clicking any row in the RAID log opens a slide-out panel from the right side of the screen. The panel shows:

- Full record header (ID, type badge, status pill, severity chip)
- All type-specific fields (editable inline for permitted roles)
- **Updates** — a dedicated section for team communication. The project's Manager or Owner, and the item's assigned owner (a viewer too), can post updates and delete their own updates. Each update shows the author name, relative timestamp, and text.
- **Activity** — a pure audit trail showing every state change, with actor name, timestamp, and change description. Comments are no longer mixed with audit entries.

### Updates vs Activity

RAID records have two distinct sections:

**Updates** (`raid_updates` table) — User narratives and team communication. Posted via the input box at the bottom of the detail panel. Each update is attributed to its author and can be deleted by the author. Adding or deleting an update creates an audit entry (`update_added` / `update_deleted`) in the activity log.

**Activity** (audit trail) — A read-only chronological log of every system-generated event:

- Status transitions (e.g., `open → in_progress`, `decided → reversed`)
- Field edits (title, description, owner, due date, rationale, etc.)
- Cancel and reverse actions (with the mandatory reason recorded)
- Update added / Update deleted audit entries
- AI Scan findings imported as new records

Legacy comments (created before the Updates feature) remain in the activity log for backward compatibility but are hidden from the activity display.

### AI Agent Partnership

The RAID log integrates with the platform's AI agent layer in two ways:

**AI Scan** — A project-scoped scan that reads the current schedule, task statuses, overdue items, and budget data to surface new risks and issues. Results are presented as a preview; the user selects which findings to import. Imported records are tagged with `source: ai_scan`.

**Agent writes** — No background check writes to the RAID log today. The Risk Agent is retired, and its import (`RiskService.importFromAgent`, records tagged `source: agent`) was removed in October 2026; older records with that source still show as before.

**Suggest with AI** — When editing a risk, the form offers "Suggest with AI" buttons on three fields:
- **Mitigation Plan** — AI suggests preventive strategies based on historical lessons learned and RAG-based similarity search
- **Trigger Condition** — AI suggests early warning signs and leading indicators to monitor
- **Response Plan** — AI suggests contingency actions, escalation paths, and recovery steps

Separately, past-lesson mitigation ideas appear only when you click **Suggest mitigations from past lessons**; it asks once, with no retries, and nothing is asked while you type (bd90d191).

All three use the same `POST /:projectId/risks/:riskId/suggest-mitigation?field=mitigation|trigger|response` endpoint, which queries the lessons-learned knowledge base via RAG (or deterministic fallback) and generates suggestions using Claude. The `suggest-mitigation` MCP tool also uses this pathway.

### RAID Notifications

RAID items generate in-app notifications to keep the team informed without requiring manual follow-up:

| Event | Recipients |
|-------|-----------|
| Owner assigned/reassigned | New owner |
| Status changed | Owner + project managers (excluding changer) |
| Update posted | Owner + project managers (excluding poster) |
| Severity escalated to high/critical | Project managers |
| New item created (triage) | Project managers |

All notifications link directly to the RAID item. The poster/changer is excluded from their own notifications to avoid noise.

### RAID Report

A data-driven (no AI) RAID report that provides a comprehensive snapshot of all open RAID items with filtering, preview, download, email delivery, and recurring schedule support. The report follows the same preview/download/email/schedule pattern as the AI Status Report but does not consume AI tokens — all content is generated directly from project data.

**How to access:** Navigate to the **RAID** tab on any project, then click the **RAID Report** button in the toolbar.

**Report Filters:**
- **Type** — Checkboxes for Risk, Issue, Action, Decision, Assumption, and Dependency. Select one or more to include in the report.
- **Severity** — Filter by critical, high, medium, and/or low severity levels.
- **Owner** — Dropdown to filter items by a specific owner.

Click **Generate Report** to produce the report with the selected filters applied.

**Report Sections:**
1. **Summary Dashboard** — Six cards showing the count of open items by type (Risks, Issues, Actions, Decisions, Assumptions, Dependencies), each with a severity breakdown (critical / high / medium / low counts).
2. **All Items Table** — A full table of all RAID items matching the current filters, with columns for ID, Title, Type, Severity, Status, Owner, and Date.
3. **Overdue Actions** — A highlighted section listing all Action and Issue items past their due date or target resolution date, sorted by how overdue they are.
4. **Key Mitigations** — A section showing active mitigation plans for open risks, so stakeholders can see what preventive measures are in place.

**Actions:**
- **Download HTML** — Download the rendered report as a standalone `.html` file for offline viewing or attachment to emails and governance documents.
- **Email to recipients** — Enter comma-separated email addresses and send the report directly to stakeholders. The report is delivered as branded HTML email.
- **Schedule recurring** — Set up automatic RAID report delivery on a daily, weekly, or monthly cadence with configurable day/time and recipient list. Schedules are stored with a `raid-report::` prefix to distinguish them from status report schedules. View and delete existing schedules from this tab.

**API Endpoint:** `POST /api/v1/raid-reports/generate` — Generates the RAID report for a project with optional filters (types, severities, ownerId) and optional email recipients.

**Trial User Experience (October 2026):** Trial users get the report built from their real RAID data. Only when the project has no RAID items yet does the endpoint return an example report with `sample: true`: an amber "Example — not your project's data" note appears above it and Email, Schedule and Download are locked because it is not their data. Paid users with no RAID items get the normal empty report.

**Feature Gating:** Full report generation requires a paid tier (consultant/sme/enterprise). Email delivery requires `RESEND_API_KEY`. Scheduling requires a paid tier.

### Role-Based Permissions

| Role | Create Risk | Create Issue | Create Action | Create Decision | Create Assumption | Create Dependency | Cancel | Reverse |
|------|-------------|--------------|---------------|-----------------|-------------------|-------------------|--------|---------|
| `admin` (platform; read-only inside a company) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | — |
| `project_manager` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Manager/Owner |
| `scrum_master` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Manager/Owner |
| `pmo` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ba` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Manager/Owner |
| `risk_manager` | Yes | Yes | No | No | Yes | Yes | Yes | Manager/Owner |
| `team_member` | No | Yes | Yes | No | Yes | No | Own only | No |
| `finance_officer` | No | No | No | No | No | No | No | No |
| `executive` | No | No | No | No | No | No | No | No |
| `qa` / `tester` / `devops` / `claude_sme` | No | No | No | No | No | No | No | No |
| `viewer` | No | No | No | No | No | No | No | No |

`viewer` note: Viewers cannot create, cancel, or reverse RAID items. However, viewers who are listed as the **assigned owner** of a RAID item can update its status, edit inline fields, post updates, and edit/delete their own updates on that item.

Reverse (decision reversal) needs the project's Manager or Owner role, or PMO (since 2026-10-10; it was `admin` only).

---

## Technical Architecture

### Backend

- **Runtime**: Node.js 22 with TypeScript
- **Framework**: Fastify (high-performance HTTP server)
- **Database**: MySQL (MariaDB compatible) with connection pool timeouts (`connectTimeout: 5s`, `idleTimeout: 30s`, `queueLimit: 50` — env-configurable via `DB_CONNECT_TIMEOUT`, `DB_IDLE_TIMEOUT`, `DB_QUEUE_LIMIT`)
- **Transaction safety**: Multi-table writes use `databaseService.transaction()` with a `queryOn()` helper for ACID guarantees. Fire-and-forget side effects (audit logs, workflow triggers) run after commit.
- **Validation**: Zod schemas on all API inputs (shared `paginationSchema` for list endpoints)
- **AI**: Anthropic Claude SDK (gated by `AI_ENABLED` env var)
- **Real-time**: WebSocket service for live notifications
- **Email**: Configurable email service for password reset and notifications
- **Repository layer**: `BaseRepository` + entity-specific repositories (`ProjectRepository`, `UserRepository`, `ScheduleRepository`) centralize SQL queries and row mapping. Services delegate data access to repositories and keep business logic (audit logging, policy checks, workflow triggers).
- **Service layer**: Stateless services use module-level singletons to avoid redundant instantiation and preserve in-memory caches (e.g., EmbeddingService). Internal queries include safety `LIMIT 1000` on unbounded SELECTs; public list endpoints use proper pagination with `PaginatedResponse<T>`.
- **Structured metrics**: `MetricsService` collects in-memory request counts, latency percentiles (p50/p95/p99), error rates, AI token usage, and DB query counts. Admin endpoint: `GET /api/v1/metrics`.
- **Request context**: `AsyncLocalStorage`-based request ID propagation through all async operations. Winston logger automatically includes `requestId` in every log entry.
- **AI Budget**: Per-user monthly token budget enforcement via `AIBudgetService`

### Frontend

- **Framework**: React 18
- **Build tool**: Vite
- **State management**: Zustand
- **Server state**: React Query (TanStack Query)
- **Styling**: Tailwind CSS
- **PWA**: Service worker with offline caching, install prompts, push notifications. Auto-refresh on deploy: `skipWaiting` + `clientsClaim` activate the new service worker immediately; `onNeedRefresh` auto-reloads the page. Update checks run every 60 seconds, so users see new deployments within a minute without needing a hard refresh.
- **SEO**: Static `<noscript>` prerender fallback in `index.html` with feature list, heading, and navigation links for search engine crawlers; Open Graph and Twitter Card meta tags

### API Structure

All API routes are prefixed with `/api/v1/` and organized by domain:

```
/api/v1/auth              Authentication (login, register, reset password)
/api/v1/projects          Project CRUD
/api/v1/schedules         Schedule and task management
/api/v1/resources         Resource pool management (paginated)
/api/v1/sprints           Sprint lifecycle
/api/v1/time-entries      Time logging
/api/v1/custom-fields     Custom field definitions and values
/api/v1/attachments       File upload and management
/api/v1/notifications     In-app notifications
/api/v1/portal            Stakeholder portal (public + admin)
/api/v1/intake            Form builder and submissions
/api/v1/templates         Project templates
/api/v1/integrations      Third-party integration management
/api/v1/webhooks          Outbound webhook configuration
/api/v1/workflows         DAG workflow definitions and execution
/api/v1/approvals         Change request approval chains
/api/v1/report-builder    Custom report templates and generation
/api/v1/report-schedules  Scheduled report delivery CRUD
/api/v1/ai-reports        AI-generated narrative reports
/api/v1/stripe            Billing and subscription management
/api/v1/api-keys          API key management
/api/v1/audit             Audit ledger queries
/api/v1/policies          Policy engine rules
/api/v1/search            Full-text search (9 types, type/project/status filters)
/api/v1/bulk              Bulk operations
/api/v1/portfolio         Portfolio overview
/api/v1/analytics         Portfolio analytics summary
/api/v1/alerts            Proactive alert feed
/api/v1/predictions       AI health, risk, and budget predictions
/api/v1/intelligence      Cross-project intelligence and anomaly detection
/api/v1/evm-forecast      Earned value forecasting
/api/v1/monte-carlo       Monte Carlo simulation
/api/v1/network-diagram   Precedence diagram layout
/api/v1/burndown          Sprint burndown data
/api/v1/resource-leveling Resource histogram and leveling
/api/v1/resource-optimizer AI resource optimization
/api/v1/auto-reschedule   Auto-reschedule proposals
/api/v1/nl-query          Natural language queries
/api/v1/ai-scheduling     AI task breakdown and scheduling
/api/v1/ai-chat           Mjuzi conversational AI (persistent)
/api/v1/task-prioritization  Task ranking (AI refinement on request)
/api/v1/meeting-intelligence Meeting transcript analysis
/api/v1/meetings             Meeting agenda & minutes management
/api/v1/meeting-action-items Past meeting action items (read-only history; meeting actions live in RAID)
/api/v1/lessons-learned   Retrospective knowledge base
/api/v1/learning          AI learning feedback
/api/v1/exports           Data export
/api/v1/agent             Agent scheduler (14 agents, parallel execution with concurrency 3)
/api/v1/agent-log         Agent activity log
/api/v1/agent/proposals   Agent proposal management
/api/v1/agent/autonomy    Tier 3 autonomy configuration
/api/v1/users             User management
/api/v1/project-members   Project membership
/api/v1/ai/budget         AI token budget usage (per-user)
/api/v1/rag               Semantic search (RAG)
/api/v1/metrics           Application metrics (admin-only)
/api/v1/ws                WebSocket connections
/mcp                      MCP HTTP transport proxy
```

### Environment Variables

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | production / development |
| `DATABASE_URL` | MySQL connection string |
| `JWT_SECRET` | Token signing secret |
| `COOKIE_SECRET` | Cookie signing secret |
| `CORS_ORIGIN` | Allowed origin for CORS |
| `AI_ENABLED` | Enable/disable AI features (true/false) |
| `ANTHROPIC_API_KEY` | Claude API key (required if AI_ENABLED) |
| `STRIPE_SECRET_KEY` | Stripe secret key (optional) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `APP_URL` | Public application URL |
| `PM_API_KEY` | API key for MCP server |
| `PM_BASE_URL` | Base URL for MCP server API calls |
| `DB_CONNECT_TIMEOUT` | DB connection establishment timeout in ms (default: 5000) |
| `DB_IDLE_TIMEOUT` | Idle connection cleanup timeout in ms (default: 30000) |
| `DB_QUEUE_LIMIT` | Max queued connection requests (default: 50) |

---

## Legal Pages

### Terms of Service

The Terms of Service (`/terms`) has been updated to include the following provisions:

- **Trial conversion clause** — describes how the 7-day free trial converts to a paid subscription at the end of the trial period if a payment method is on file.
- **Refund policy** — monthly plan fees are non-refundable. Annual plan fees are pro-rated and refundable within 30 days of the billing date. Token top-ups are non-refundable.
- **AI Usage Limits (Section 5A)** — highlighted section covering per-tier monthly token allowances (Trial: 50K, Consultant Basic: none, Consultant Pro: 500K, Team: 500K per seat, pooled across the team, Enterprise: 5M), budget exhaustion behavior (AI features blocked, non-AI features unaffected), token top-up terms (non-refundable, no expiry), no carry-over of unused monthly tokens, per-user overrides, and fair use policy.
- **Governing law** — disputes are governed by the laws of British Columbia, Canada.
- **Dispute resolution** — parties agree to attempt informal resolution before pursuing formal legal proceedings.

### Privacy Policy

The Privacy Policy (`/privacy`) has been updated to include:

- **Cookie consent banner** — Google Analytics 4 (GA4) is only loaded after the user explicitly consents via a cookie consent banner shown on first visit. If the user declines, no analytics cookies are set and no usage data is collected. Consent preference is stored in localStorage (`kovarti_analytics_consent`; `kovarti_analytics_consent_v2` since 2026-10-24, when the banner began naming Microsoft Clarity session recordings of the public pages — earlier accepters are asked again). Clarity never runs for a signed-in user or inside the app.
- **Google Analytics GA4 disclosure** — when consented, GA4 sets `_ga` (2-year expiry, identifies unique visitors) and `_ga_*` (session tracking). Users can revoke consent by clearing localStorage.
- **Waitlist data collection** — pre-launch waitlist collects email addresses only, stored securely, used solely for launch notification, and deleted within 30 days of launch. Removal by emailing the privacy officer.
- **International data transfer** — user data may be processed outside Canada by third-party service providers (e.g., Anthropic, Stripe, Resend, Google). Transfers are subject to standard contractual clauses or equivalent safeguards.
- **PIPEDA compliance** — the policy affirms compliance with Canada's Personal Information Protection and Electronic Documents Act (PIPEDA).
- **Google as a third-party processor** — Google is identified as a data processor for analytics purposes, governed by Google's own privacy and data processing terms.

The Terms of Service (`/terms`) governing law and jurisdiction is set to the Province of Ontario, Canada.

---

## Public Roadmap Page

The product roadmap is available at `/roadmap` — a public page accessible without login. It shows planned features organized by quarter in a visual timeline layout with status badges (Shipped, In Progress, Planned). The page uses the same `PublicNavbar` and `PublicFooter` as the Terms, Privacy, and Guide pages. A "Roadmap" link appears in both the public navbar and footer. The internal roadmap document is maintained in `ROADMAP.md` at the repository root.

---

## Getting Started

### Prerequisites

- Node.js 22+
- MySQL 8.0+ (or MariaDB 10.5+)
- npm

### Installation

```bash
git clone <repository-url>
cd pm-assistant-generic
npm install

# Copy and configure environment
cp env.example .env
# Edit .env with your database credentials and secrets

# Start development servers
npm run dev
```

### Access Points

| Endpoint | URL |
|----------|-----|
| Application | http://localhost:3000 |
| API | http://localhost:3001 |
| API Documentation | http://localhost:3001/documentation |
| Health Check | http://localhost:3001/health (returns DB status, memory usage, overall health — 200 OK or 503 DEGRADED) |

### Production Build

```bash
npm run build
```

The build produces a `dist/` directory with compiled server and optimized client assets. In production, static files are served by Nginx and API requests are proxied to the Fastify process.

---

## 47. User Support & Admin Troubleshooting

### Support Contact Links

Contextual "Need help?" and "Report this issue" mailto links appear on pages where users are most likely to be stuck:

| Page | Link Text | Pre-filled Context |
|------|-----------|-------------------|
| **Login page** | "Need help? Contact support" | Subject: "Login Help", body includes page URL and timestamp |
| **404 page** | "Need help? Contact support" | Subject: "Help - Page Not Found", body includes attempted URL and timestamp |
| **ErrorBoundary** (full-page crash) | "Report this issue" | Subject includes error message, body includes error details, URL, and timestamp |
| **RouteErrorBoundary** (section crash) | "Report this issue" | Same as ErrorBoundary |

All links use `mailto:support@kpbc.ca`. No backend or database changes required — purely client-side mailto links.

### Admin Users Table

The **Admin > Users** page provides a comprehensive user management table with 12 columns, all sortable by clicking the column header (ascending/descending toggle with arrow indicators):

| Column | Description |
|--------|-------------|
| **User** | Full name, email, and username |
| **Role** | Color-coded role badge (admin, project_manager, executive, pmo, etc.) |
| **Tier** | Subscription tier badge: Trial (gray), Consultant Basic (blue), Consultant Pro (indigo), SME (green), Enterprise (amber) |
| **Organization** | Organization name (multi-tenant), or "none" if unassigned |
| **Signed up** | Account creation date |
| **Login status** | Email/login state badge — Verified (green), Unverified (gray), Pending login (yellow), Expired token (red). Sortable by urgency (expired first). |
| **Last login** | Most recent login timestamp |
| **Projects** | Number of projects created by the user |
| **AI Usage** | Color-coded progress bar showing current month's token consumption vs budget (green <70%, amber 70-90%, red >90%), with used/total token counts |
| **AI Budget** | Per-user budget override (inline-editable) or "tier default" |
| **Subscription** | Subscription status badge (active, trialing, past_due, canceled, none) and current period end date |
| **Status** | Active/Inactive toggle. Sortable. |
| **Actions** | Reset PW button; Unlock button (shown when login token is pending/expired); subscription event history button |

**Filters:** Search by name/email/username/organization. Dropdown filters for Role, Tier, Status (active/inactive), and Subscription Status. Showing count updates in real time.

**User search bar:** A live search input at the top of the Users tab filters the visible rows by name, email, or role as you type. The search is client-side (no extra API calls) and combines with the existing Role/Tier/Status/Subscription dropdown filters.

**AI Usage column:** The backend query JOINs `ai_usage_log` (current month) and computes `ai_tokens_used` per user. The frontend calculates usage percentage against the effective budget (per-user override or tier default) and renders a mini progress bar. The **Calls**, **Tokens**, and **Cost** columns in the AI Usage tab are sortable — click a column header to toggle ascending/descending order; an arrow indicator shows the active sort direction.

**Organization column:** The backend query LEFT JOINs `organizations` on `users.organization_id` to display the org name.

**Subscription column:** Joined from the `subscriptions` control-plane table. Status badge is color-coded: active (green), trialing (blue), past_due (amber), canceled (red), none (gray).

**API endpoints:**
- `POST /api/v1/admin/users/:id/clear-login-token` — clears stuck login verification tokens
- `PATCH /api/v1/admin/users/:id/budget` — sets or clears per-user AI token budget override
- `PATCH /api/v1/admin/users/:id/status` — activates or deactivates a user account
- `POST /api/v1/admin/users/:id/reset-password` — generates a password reset token
- `GET /api/v1/admin/users/:id/subscription-events` — returns the subscription event history for a user (admin only)

---

## 48. WebSocket Reconnection with Exponential Backoff

The WebSocket connection in `useWebSocket.ts` uses exponential backoff with jitter for automatic reconnection. When the connection drops, it retries with increasing delays (1s base, doubling each attempt, max 30s, +/-30% jitter) up to 20 attempts. A `ConnectionStatus` indicator in the TopBar shows the current state:

- **Connected:** Tiny green dot, auto-fades after 3 seconds
- **Connecting:** Amber pulsing dot with "Reconnecting..." tooltip
- **Disconnected:** Red dot with a clickable "Reconnect" link that resets attempts and triggers immediate reconnection

Exported hooks: `useConnectionState()` returns the current `WsConnectionState` (`'connected' | 'connecting' | 'disconnected'`). `reconnectNow()` forces an immediate reconnect attempt.

**Server-side connection limits:** The WebSocket server enforces a global cap of 2,000 concurrent connections and a per-user limit of 5 connections. When a user exceeds their per-user limit, the oldest connection is closed automatically. Keepalive ping/pong heartbeats (30s interval, 10s timeout) detect and terminate stale connections.

---

## 49. Favourite / Pinned Projects

Users can favourite (star) projects for quick access. Favourited projects appear at the top of the Projects page and in a "Pinned" section in the sidebar (up to 5).

### Database

`user_favourite_projects` table with composite PK `(user_id, project_id)` and FK cascade on project delete (migration 058).

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/projects/favourites` | Get user's favourite projects (full objects) |
| `POST` | `/api/v1/projects/:id/favourite` | Add project to favourites |
| `DELETE` | `/api/v1/projects/:id/favourite` | Remove project from favourites |

The `GET /api/v1/projects` response now includes an `isFavourite` boolean flag per project.

### UI

- **Project cards** show a star icon in the header — filled amber when favourited, outline when not. Click toggles the state.
- **Projects page** sorts favourited projects to the top of the grid.
- **Sidebar** shows a "Pinned" section below the main navigation (PM view only) with up to 5 favourite projects as direct links.

### AI Token Usage Indicator

The sidebar displays a real-time **AI Token Usage Indicator** above the user section:

- **Expanded sidebar**: Shows "AI Tokens" label, percentage used, a progress bar, and "{remaining} of {budget} remaining" text.
- **Collapsed sidebar**: Shows a compact SVG ring chart with a lightning bolt icon.
- **Color-coded**: Green (<70% used), amber (70-90%), red (>90%).
- Data is fetched from `GET /api/v1/ai/budget` with a 5-minute stale time (React Query). Only shown to authenticated users.

## 51. Resource Management Enhancements

Nine enhancements to the resource management system, shipping together as a cohesive upgrade to workforce planning. Two foundational features (Cost Rollup and Assignment Conflict Detection) are documented in Section 4; the remaining seven are detailed below.

### Skill Proficiency Levels

Skills on resources now carry a numeric proficiency level from 1 to 5:

| Level | Label |
|-------|-------|
| 1 | Junior |
| 2 | Intermediate |
| 3 | Mid |
| 4 | Senior |
| 5 | Expert |

Backward compatible: existing plain-string skill tags are treated as level 3 (Mid). Skills are stored as `{ name: string, level: number }` objects. The skill-match finder (`find-skill-match`) uses proficiency levels when ranking candidates.

### Cross-Project Workload

A new org-wide workload endpoint aggregates task assignments across **all** projects rather than a single project:

```
GET /api/v1/resources/workload
```

No `projectId` parameter is required. The response follows the same shape as the per-project workload endpoint, grouped by resource, with weekly demand, capacity, utilization, and over-allocation flags calculated across every project the resource is assigned to. Useful for staffing decisions and preventing hidden cross-project over-allocation.

### Departments

Resources can be assigned to a department:

- Engineering, Design, QA, Management, Operations, Marketing, Sales, Support, and custom departments.
- Department is stored on the resource record (`resource_group` column).
- The Team tab on the Resource Management page (`/resources`) includes a **Department** filter dropdown so managers can view a single department at a time.
- The `GET /api/v1/resources` endpoint supports a `?group=` query parameter for server-side filtering.

### Utilization Dashboard

A historical utilization trends panel on the Resource Management page displays a 12-week SVG line chart with three series:

| Series | Description |
|--------|-------------|
| **Planned** | Hours assigned to tasks (scheduled) |
| **Actual** | Hours logged via time entries |
| **Capacity** | Resource capacity hours per week |

The chart allows managers to spot trends — e.g., consistently high actual vs. planned — and adjust upcoming allocations before over-runs occur.

### Gantt Quick-Assign

A toggleable **Resource** column in the Gantt chart table allows inline resource assignment without leaving the schedule view:

- Each task row shows resource chips (initials) for currently assigned resources.
- Hovering a chip reveals an "×" button to remove the assignment.
- A "+" button opens a searchable dropdown listing all available resources (filtered to exclude already-assigned ones).
- Selecting a resource creates a `task_assignment` record via the existing `onTaskUpdate` flow — no page reload required.

**Backend endpoint** (also used by MCP tools):

```
POST /api/v1/resources/quick-assign
Body: { taskId, resourceId, scheduleId }
```

The server derives assignment dates from the task's `startDate` and `endDate`, and defaults `hoursPerWeek` to the resource's `capacityHoursPerWeek`. An over-allocation warning is returned (advisory, non-blocking) if the new assignment exceeds capacity.

The Resource column and its quick-assign were removed in Nov 2026: Assigned To is now one column (main person first, "+N" for the others) and extra people are added in the task form.

### Calendar Templates

Customizable working schedules allow resources to follow non-standard work weeks. CRUD API:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/resources/calendar-templates` | List all templates |
| `POST` | `/api/v1/resources/calendar-templates` | Create a template |
| `PUT` | `/api/v1/resources/calendar-templates/:id` | Update a template |
| `DELETE` | `/api/v1/resources/calendar-templates/:id` | Delete a template |

Built-in presets include standard 5×8, compressed 4×10, and 6×6. Templates define working days and hours per day. When a resource is assigned a calendar template, all capacity and workload calculations use the template's effective weekly hours rather than the flat `capacityHoursPerWeek` default.

Calendar templates are managed from the **Calendar Templates** tab on the Resource Management page (`/resources`). The `CalendarTemplateManager` component provides full CRUD: create, edit (name, working days, hours/day, default flag), and delete with confirmation.

### Timesheet Integration

Resources can be linked to a user account via a `userId` field on the resource record. When linked:

- The workload heatmap and cross-project workload views display **actual hours** from that user's time entries alongside planned hours.
- The utilization dashboard's "Actual" series is populated from real time-log data rather than estimates.
- Actual vs. planned variance is surfaced per week, color-coded: green when actual ≤ planned, amber when 10–25% over, red when >25% over.

**API:** `PUT /api/v1/resources/:id` accepts `{ userId }` to link a resource to a user. The `GET /api/v1/resources/workload` and `GET /api/v1/resources/workload/:projectId` responses include `actualHours` per weekly entry when a userId link exists.

---

## 52. Resource Management Enhancements (Phase 2)

Six additional resource management features closing gaps identified in an audit against MS Project, Primavera, Smartsheet, and Monday.com.

### Actual vs Planned Overlay

Workload heatmap cells now display **actual/allocated hours** (e.g., "28/40h") with utilization percentage below. Hover tooltip shows full breakdown: allocated, actual, capacity, utilization %, and cost. Both the project-level heatmap (ResourcesTab) and the standalone WorkloadHeatmap component show this overlay. Legend updated to explain the cell format.

### Bulk Resource Import (CSV)

Import resources in bulk via a CSV file:

- **Endpoint:** `POST /api/v1/resources/import` — accepts `{ csv: string }` (raw CSV text, max 5MB, max 200 rows)
- **Expected columns:** name, role, email, capacityHoursPerWeek, skills (semicolon-separated), costRateHourly, resourceGroup
- **Returns:** `{ created: number, errors: [{ row, error }], total: number }`
- **UI:** "Import CSV" button on the Team sub-tab opens a modal with drag-and-drop file upload, preview table, and import results with error details

### Resource Profile Modal

Click any resource name (in Team table or Workload heatmap) to open a profile modal showing:

- Resource details (name, role, email, department, skills with proficiency)
- Summary cards (capacity, active assignments, utilization %, cost rate)
- Current assignments table with task names, hours/week, and date range
- Embedded utilization trend chart (reuses `UtilizationTrendChart`)
- **Endpoint:** `GET /api/v1/resources/:id/profile` — returns resource + assignments + summary

### Rate Types (Overtime)

Resources can now have an **overtime rate** in addition to the standard cost rate:

- **New column:** `overtime_rate_hourly` on `resources` table (migration 080)
- **New column:** `rate_type` ENUM('standard','overtime') on `time_entries` table (migration 080)
- **Cost calculation:** When time entries have `rate_type='overtime'`, those hours are costed at the overtime rate. Falls back to `costRateHourly * 1.5` if no overtime rate is set.
- **UI:** "OT Rate ($/hr)" field in the resource form and column in the resource table

### Capacity Planning by Role

A new **Role Capacity** sub-tab on the Resources page shows capacity vs demand aggregated by role:

- **Endpoint:** `GET /api/v1/resources/capacity-by-role` — groups resources by role, sums capacity and allocated hours per role per week (12-week window)
- **Color coding:** Green (surplus >20%), Yellow (tight 0-20%), Red (over-committed)
- Each cell shows allocated/capacity hours and surplus/deficit
- Useful for identifying which roles are bottlenecks vs overstaffed

### Work (hours) follows Duration and the people (Nov 2026)

Replaces the old effort-driven scheduling (`work_hours` / `effort_driven`, `TaskAssignmentService.recalcEffortDriven`, the form's Work Hours box and Effort Driven checkbox: all removed; the two columns stay in the database, unused).

- **Rule** (`utils/taskWork.ts`, client mirror `src/client/src/utils/taskWork.ts`, pinned by tests on both sides): a person's hours = Duration (working days) × Units (`allocation_pct`) × the project calendar's `hours_per_day`; the task's Work (`estimatedDurationHours`) = the total over its people (`workPeople`: the assignment list, else the one main person at 100%, else nobody). Fixed Units, not effort-driven.
- **Worked out on read, never stored** for a task with people: `TaskRepository.deriveWork` (called from `attachDependencies`, the one funnel every task read goes through) sets each assignment's `hoursPlanned` and the task's `estimatedDurationHours`, so it cannot drift when dates re-flow, Units change or people are added. The project calendar comes from `calendarService.workCalendar` handed to the repository at startup (`setWorkCalendarProvider`, `domainListeners.ts`); no calendar (a script) = Monday–Friday, 8 h. A task with nobody, a heading and a milestone keep the stored value. `task_assignments.hours_planned` is no longer written.
- **Write**: `ScheduleService.updateTask`: Work sent for a task with people becomes a Duration (`daysForWork`, whole days, rounded up; `estimatedDays` set, so End moves to fit) and is not stored; sent together with a Duration or dates it is ignored; with nobody on the task it is stored as typed and Duration does not move.
- **Headings**: the screen sums the tasks under a heading (`components/schedule/shared/headingWork.ts`); the Work cell is locked on a heading.
- **Readers**: Resource Usage (`TaskAssignmentService.getResourceUsageForProject`), the project allocations on the Resource Management page (`getProjectAllocationsForAllResources`) and the Instant Reports (who does what when, over-budget people) read the derived hours (never `task_assignments.hours_planned`); a Work-weighted heading % (`recomputeParentRollup`) reads its children the same way, and a change of people re-rolls the heading. A heading's Work total exists only on the screen (`headingWork.ts`), not in the API; Schedule Review R12 skips the hours check for tasks with people and its hours-per-period rule uses the people's hours. `GET /api/v1/projects/:id/non-working-dates` also returns `hoursPerDay`.
- **Not unified**: the hours bookings of Resource planning (`resource_assignments.hours_per_week`, which price a task's budget and feed Team Planner) are a separate plan of the people's time and are unchanged.

### Task form is read-only for viewers (Nov 2026)

Approved with the mock 2026-11-29 (Group 4, change 2). `TaskFormModal` has no `onSave` for someone who cannot change the plan (`ScheduleWorkspace` passes it only when `canEdit`); that is now `readOnly` (edit mode and no `onSave`). The title reads "Task details", the shared `ViewOnlyNote` sits on top, the plan's own fields (name to recurrence) sit in one disabled `<fieldset>`, and the buttons that change them (+ Add person, + Add Predecessor, both × buttons, Mark done) are hidden, not greyed. The bottom button reads Close. A viewer's click on a task name in the Table or Gantt opens the form (`onTaskClick`; with `onTaskUpdate` present the click selects or edits as before). The same holds for Enter / F2 on the name in the Table and the Gantt (`editOrOpen` in each, 2026-12-11). The Gantt's keyboard grid used to be off without `onTaskUpdate`; `useGridKeyboard` now runs a read-only branch (arrows, Enter / F2, Escape through `handleGridNavKey`; any key with Ctrl / Alt / Cmd or an indent key is left alone, so no reorder, copy, paste, duplicate or indent), the Delete handler returns without `onTaskUpdate`, and `GanttLeftPanelRow` outlines only the focused cell. The portfolio timeline (a read-only Gantt) gets the same keys. `TaskChecklistPanel` takes `readOnly` and hides Initialize from Template. Custom fields and checklists get their own disabled fieldsets (the server only lets a Manager or Owner save them). Time logging and comments stay live; attachments already hide upload and delete for non-editors. Managers and Owners see the form as before. No server change.

### Column heading menu (Nov 2026)

Approved with the mock 2026-11-28 (Group 4, change 1). Every Table and Gantt column heading carries a small ▾ button, always visible; right-click or the context-menu key on the heading opens the same menu. Lines come from the pure `components/schedule/columnMenu.ts` (`columnMenuLines`): Sort both ways (worded by `sortKindOf`: text, date, number; the sort in use says "now"), Filter by this column and Group by this column (only for Status, Priority and Assigned To: they hand over to the toolbar's existing filter box and the Table's group-by, no new filtering logic; Group by is the Table's only), Fit width, Move left / Move right, Hide column (not for Task Name or #; the same as unticking it under Columns). One shared component `ColumnHeadingMenu.tsx` (portalled so a scrolling grid can't clip it; keyboard through `useMenuKeyboard`; Escape or a click away closes it) is used by `table/TableHeaderRow.tsx` and `gantt/GanttLeftPanelHeader.tsx`. It changes only the viewer's own view (sort, grouping, column set and order are per-viewer state), so every role has it. Removes: the hover-only move arrows on headings (Move left / right replaces them and works from the keyboard).

### Linked tasks follow both ways (Nov 2026)

Decided 2026-11-25 ("option 1 with message"), approved with the mock 2026-11-28. Replaces the rule "a re-flow only ever pushes later" (2026-10-09) for hand edits and new links.

- **Engine** (`ScheduleRecomputeService.planReflow`): new options `followBothWays`, `pushOnly` (tasks that may be pushed later only: the edited task when the same edit gave it a new predecessor) and `wasDates` (the edited task's dates before the edit). A task in scope with no actual dates and constraint ASAP (or none) moves to the first working day after its predecessors (FS/SS/FF/SF with lag, latest predecessor wins) even when that is earlier. A completed task, one with an actual start or finish, and one with a constraint (SNET/SNLT/FNET/FNLT/MSO/MFO/ALAP) is never pulled earlier; one with a "no later than" date is still pushed later, capped, as before. `RecomputeResult.held` lists, in plain words, the tasks that stayed although what their predecessors ask for changed (`reason` = "is completed", "has an actual start (6 Jul)", "starts no earlier than 28 Oct"...). A held task is reported only when the requirement changed (the edited task's `wasDates` against its new dates, or a task given a new link). No option = unchanged push-later-only behaviour, so whole-plan callers (Propose fixes, calendar change, days-off clean-up, Team Planner, Auto-reschedule, task create) never tighten a plan as a whole.
- **Callers that set it**: `followSuccessors.moveSuccessorsAfter` (task form, Gantt drag, Table cell, Claude, meeting action), a predecessor edit alone, `POST /schedules/:id/dependencies/bulk`, bulk edit with a predecessor, and Mjuzi's `set_dependency`. Replies carry `held` (`cascadedChanges.held`, `held` beside `rescheduled` / `moved`). History summaries: "Re-dated X; 2 tasks moved earlier, 1 moved later · 3 tasks not moved" (`utils/movedWords.ts`), with one detail line for each held task (`RecordInput.notes`). Undo is the existing `successors_moved` / `link` entry: it restores every moved task's old dates.
- **Screen**: the Undo message gets "Details" (`UndoToast`, `utils/followMessage.ts`): EARLIER / LATER / NOT MOVED lines with the fixed row numbers. A date edit that changed only Start/End (task form, cell, bar drag) now undoes through History when it moved other tasks, so the whole change goes back (Ctrl+Z); other edits undo as an ordinary edit back, as before.
- **Not changed**: baselines, constraints' own rules, the Propose-fixes forward pass.

---

## 50. Cross-Device View Preferences

UI layout preferences are persisted server-side so they follow the user across devices and browsers. The following preferences are synced:

- **Theme** (light/dark)
- **Sidebar collapsed** state
- **AI panel open** state
- **Schedule view mode** (gantt/kanban/table/calendar/network/burndown)
- **Projects view mode** (card/table)

### How It Works

- On login, the app fetches `GET /api/v1/users/me/view-preferences` and applies the saved state.
- When the user changes any of these settings, the change is applied immediately (localStorage for instant feedback) and debounce-written to the server via `PUT /api/v1/users/me/view-preferences` (1-second debounce).
- Partial updates are merged with existing preferences — changing one setting does not reset others.
- If the server has no saved preferences (new user), localStorage defaults are used.
- Stored in the `view_preferences` JSON column on the `users` table (migration 076).
- **Everyone saves their own settings** (99cee55e): every role, read-only roles included, can save its own view, notification, time zone/language, accessibility and dashboard settings — these routes need only sign-in and write only the caller's row. Only real changes are sent, and only the changed keys; nothing is sent before the first read. (AI Context user preferences are not yet among them: saving them needs the `write` scope, so team members, viewers and executives are refused.)

---

## 52. Table & Gantt UX Enhancements

### Arrow Key Navigation in Table View

The Table View supports spreadsheet-style keyboard navigation:

- **Arrow keys** move focus between cells. The focused cell is highlighted with a blue ring.
- **Enter** or **F2** enters edit mode on the focused cell. **Escape** clears the focus without editing.
- **Click-to-select then click-to-edit**: the first click on a row selects it; a second click on a cell of the already-selected row enters edit mode. This matches the Gantt chart behavior and allows selection-dependent actions (like Tab indent) before editing.
- **Grid keys act only inside the grid** (Table and Gantt, Oct 2026): Tab / Shift+Tab indent and outdent, and Delete, Ctrl+C / Ctrl+V / Ctrl+D, Alt+Up/Down, the arrows and Enter/F2 act on tasks only while the user is working in the task grid — from a click in it until **Escape**, a click elsewhere, or the focus moving outside it. Tab is taken only when a row is selected or a cell focused and the plan is editable. Everywhere else Tab moves the focus as usual and never changes the plan (WCAG 2.1.2 No Keyboard Trap, 3.2.2 On Input). The Gantt's **Delete** key follows the same rule since 2026-10-09: outside the grid, or with nothing to delete, it does nothing and isn't blocked, so it still deletes text in a field.
- **Keyboard way into the grid** (Table and Gantt, 2026-10-09, WCAG 2.1.1 Keyboard): the grid root (`role="grid"`) is one Tab stop (`tabIndex=0`) with an accessible name (Gantt "Task list", Table its caption "Project schedule tasks"), a visible focus ring, and `aria-describedby` pointing at short keyboard help (read-only plans get a read-only line). Tabbing onto it starts working in the grid with the focused cell on the active row (else the first row, which is then selected so Delete / Ctrl+C / Ctrl+D have a task). When an inline edit closes, a keyboard user's focus goes back on the grid root (not <body>), so the ring, the read-out and a screen reader's focus mode carry on. The in-row controls (checkbox, chevron, row buttons) stay in the Tab order after the root. Arrows, Enter/F2, Delete and Ctrl keys work as after a click. **Alt+Shift+Right / Left** indent / outdent (MS Project keys) after a click or tabbing in, with the same single / bulk, summary and read-only rules as Tab. **Tab after tabbing in is never taken** — Tab and Shift+Tab leave the grid — while click-then-Tab still indents. Escape leaves (any Escape, also one that cancels an inline edit after a click — a document capture listener, because the Gantt's grid listener is off while a cell is edited; only a keyboard user's Escape in an edit just cancels it and returns focus to the grid); an arrow key on the still-focused grid re-enters. Rows and cells stay unfocusable, so the cell reached by the arrows is read out through a polite live region ("Start date for Design review") rather than `aria-activedescendant`, which would need an id on every row and cell (the Gantt's rows are virtualised). Shared code: `useGridFocusScope`, `indentDirection`, `keyboardEntryCell` (`shared/hooks/useGridKeyboardPaste.ts`) and `shared/GridKeyboardHelp.tsx`.
- **Cell-level Ctrl+C / Ctrl+V**: when a cell is focused, Ctrl+C copies its value to the clipboard and Ctrl+V pastes from the clipboard into the focused cell. Paste only applies when the field types match. A green flash confirms the paste.

### Copy/Paste Rows (Table View and Gantt Chart)

When no cell is focused, Ctrl+C / Ctrl+V operate at the task level in both Table View and Gantt Chart:

- **Ctrl+C** copies the currently selected or active task(s).
- **Ctrl+V** pastes them as new duplicate tasks. Each duplicate has `" (copy)"` appended to its task name. Other fields (dates, status, priority) are preserved from the original.
- **Ctrl+D** duplicates the selected or active task(s) in a single shortcut (equivalent to Ctrl+C then Ctrl+V). Works in both Table View and Gantt Chart.
- Implemented via the `onDuplicateTasks` prop on both view components.

### Resource Column in Table View

(Removed Nov 2026: the Resource column and `ResourceQuickAssign` no longer exist; see Assigned To.) Earlier text:

- Each task row shows resource chips (initials) for assigned resources.
- Hover a chip to reveal a remove (×) button.
- Click **"+"** to open a searchable dropdown of available resources.
- Selecting a resource creates a `task_assignment` record instantly.

Toggle it on from the **Columns** picker in the Table View toolbar.

### Column Auto-Fit (Double-Click Resize Handle)

In both Table View and Gantt Chart, double-clicking a column's resize handle (the right border of any column header) auto-fits the column width to its content:

- Width is calculated by measuring the longest text value in the column using the HTML5 Canvas `measureText` API.
- The resulting width is capped at **400px** to prevent excessively wide columns.
- The auto-fit width is applied immediately and saved to localStorage alongside manually dragged widths.

### Gantt Task Name Visibility & Default Column Set

The Gantt left panel previously showed all 12 columns by default, which squeezed the flex-width Task Name column to near-zero pixels. This is fixed:

- **Default visible columns** are now 6 essentials: Duration, Start, End, Pred, Assigned, Status (plus # and Task Name which are always shown). All other columns (Succ, Est, Work, %, Priority, Notes) are hidden by default and can be toggled on via the column picker.
- **Task Name is now resizable** with a 250px default width (previously flex-only, so it was unresizable). Drag its right border to adjust; the width persists in localStorage per schedule.
- **Improved resize handles**: all column resize handles show a visible dot indicator for discoverability.
- **Horizontal scroll**: the left panel uses `overflow-x: auto` so toggling on additional columns does not crush the task name — columns extend horizontally and the panel scrolls.

### Successor Column (Succ)

A **Successor** column is available in both the Gantt left panel and the Table View:

- Displays which tasks depend on the current task (the inverse of Predecessor).
- Format matches the Predecessor column: row numbers with optional dependency type and lag (e.g. `5FS`, `3SS+2d`). Multiple successors are comma-separated.
- Hovering the cell shows a tooltip with the full successor task names.
- **Read-only** — derived automatically from the `task_dependencies` table; cannot be edited directly. Edit the successor task's Predecessor field to change the relationship.
- **Hidden by default** — toggle on via the Columns picker in the Gantt toolbar or Table View toolbar.
- Column visibility syncs between Gantt and Table views (both use the same per-schedule localStorage key).

---

## 54. Scrum Enhancements

A suite of agile/scrum features that bring task typing, acceptance criteria, epic grouping, expanded workflow statuses, burnup charting, and flow metrics to PM Assistant.

### Task Types

Every task can be assigned a type: **Story**, **Bug**, **Task**, or **Epic**. The type is selected via a dropdown in the Task Form modal. Color-coded type badges appear consistently across all views:

- **Gantt chart** — type badge next to the task name in the left panel
- **Sprint Board** — type badge on each card
- **Kanban Board** — type badge on each card
- **Backlog View** — type badge in each task row

Color coding: Story = blue, Bug = red, Task = grey, Epic = purple.

### Acceptance Criteria

Tasks support acceptance criteria using markdown checkbox syntax:

```
- [ ] User can log in with email and password
- [x] Error message shown for invalid credentials
- [ ] Session persists across page refresh
```

The Task Form modal includes a dedicated Acceptance Criteria text area. On Sprint Board cards, a completion count badge shows progress (e.g., "2/3" meaning 2 of 3 criteria met). Criteria are stored as part of the task record and rendered with the standard markdown parser.

### Epics

Epics group related stories and tasks into larger bodies of work. Any task with type **Epic** can serve as a parent grouping. Features:

- **Epic dropdown** in the Task Form modal — assign a task to an epic
- **Backlog View** — "Group by Epic" toggle organizes backlog tasks under their parent epic with collapsible headers showing epic name and progress rollup
- **Epic progress API** — `GET /api/v1/projects/:projectId/schedules/:scheduleId/epics` returns all epics with child task counts, completed counts, and percentage progress

Tasks not assigned to any epic appear under an "Unassigned" group when grouping is enabled.

### Custom Workflow Statuses

Tasks support 7 workflow statuses: **pending**, **in_progress**, **in_review**, **testing**, **completed**, **blocked**, and **cancelled**. Each status has a distinct color:

| Status | Color |
|--------|-------|
| pending | grey |
| in_progress | blue |
| in_review | amber |
| testing | purple |
| completed | green |
| blocked | red |
| cancelled | dark grey |

**Task statuses (Oct 2026).** Five choices everywhere a status is picked: Not Started (`pending`), On Track (`in_progress`), Late (`late`, T097), Completed (`completed`), Blocked (`blocked`). Only the labels changed; stored values, imports, reports and AI tools are unchanged. A task that is Not Started or On Track and past its end date is shown as Late automatically (shared helper `utils/taskStatus.ts`, calendar days in the viewer's day); a PM can also store Late. In Review, Testing and Cancelled are no longer offered; tasks that still have them show as On Track / Cancelled. The Sprint Board keeps its own columns.

**Sprint Board** renders 5 columns: Pending, In Progress, In Review, Testing, and Completed. Tasks with **blocked** or **cancelled** status appear in their current column with a status badge overlay rather than a dedicated column. **Kanban Board** renders the five statuses (Not Started, On Track, Late, Completed, Blocked) as columns, plus Cancelled while a task still has it. Status colors are consistent across Gantt, Table, Sprint Board, Kanban Board, and Backlog views.

### Burnup Chart

The Sprint Burnup Chart visualizes sprint progress as two lines plotted over the sprint timebox:

- **Scope line** (blue) — total story points in the sprint over time, showing scope changes
- **Completed line** (green) — cumulative completed story points over time
- The area between the two lines represents **remaining work**

Accessible via the **"burnup"** tab in the Sprint view switcher. Summary stats tiles show Total Scope, Completed, Remaining, and Days Left.

### Flow Metrics

Flow metrics provide insight into team throughput and delivery predictability:

- **Lead Time** — elapsed time from task creation to completion (created → done)
- **Cycle Time** — elapsed time from work started to completion (started → done)
- **Statistics** — average and median values for both lead time and cycle time
- **Distribution histogram** — visual distribution of lead/cycle times across configurable buckets

Accessible via the **"metrics"** tab in the Sprint view switcher. The API endpoint `GET /api/v1/projects/:projectId/schedules/:scheduleId/flow-metrics` returns lead time and cycle time arrays with avg/median summaries for the specified sprint or schedule.

### Standup Logging

Daily standup entries capture what each team member did yesterday, what they plan to do today, and any blockers — all scoped to a sprint.

- **Per-user, per-sprint, per-day** — Each user submits one standup entry per day per sprint. Entries include three fields: Yesterday (what was accomplished), Today (what is planned), and Blockers (impediments).
- **Date navigation** — A date picker with previous/next day buttons lets users review past standups or submit for the current day.
- **Blocker management** — Blockers entered during standup are automatically created as RAID issues with `source: 'standup'`. This ensures impediments surface in the project's risk/issue tracking without manual re-entry.
- **Team view** — Below the submit form, a read-only team view shows all standup entries for the selected day across all team members, giving scrum masters and PMs a consolidated daily view.
- **Notifications** — When a team member submits a standup, project managers receive a `standup_submitted` notification.
- **API** — `POST /api/v1/sprints/:sprintId/standups` (create), `GET /api/v1/sprints/:sprintId/standups?date=YYYY-MM-DD` (list for date), `PUT /api/v1/sprints/:sprintId/standups/:id` (update), `DELETE /api/v1/sprints/:sprintId/standups/:id` (delete own entry).

Accessible via the **"standup"** tab in the Sprint view switcher.

### Retrospective Board

A structured retrospective board for sprint reflection with three categories, voting, and AI seeding.

- **Three-column layout** — Items are organized into Went Well (green), To Improve (amber), and Action Items (red). Each column is color-coded for quick visual scanning.
- **Add items inline** — Click the add button in any column to create a new retrospective item. Items are attributed to the creating user.
- **Delete own items** — Users can delete items they created. Items created by other users are read-only.
- **Voting** — Each user can cast one vote per item. Vote counts are displayed on each card. Click to vote; click again to unvote. This surfaces the team's priorities without lengthy discussion.
- **AI Seed** — The "AI Seed" button generates retrospective items from sprint data (completed tasks, velocity, blockers) using Claude. AI-generated items are marked with an "AI" badge so the team can distinguish them from human-authored items.
- **Convert to task** — Action items can be converted directly into backlog tasks, ensuring follow-through on improvement actions. The converted task is linked back to the sprint.
- **API** — `GET /api/v1/sprints/:sprintId/retro` (list items), `POST /api/v1/sprints/:sprintId/retro` (create item), `DELETE /api/v1/sprints/:sprintId/retro/:id` (delete own item), `POST /api/v1/sprints/:sprintId/retro/:id/vote` (vote), `DELETE /api/v1/sprints/:sprintId/retro/:id/vote` (unvote), `POST /api/v1/sprints/:sprintId/retro/seed` (AI seed), `POST /api/v1/sprints/:sprintId/retro/:id/convert` (convert to task).

Accessible via the **"retro"** tab in the Sprint view switcher.

### Definition of Ready / Done (DoR/DoD)

Project-level quality gate templates that define when a task is ready to start (DoR) and when it is truly done (DoD).

- **Project-level templates** — Managers define ordered lists of criteria for both Definition of Ready and Definition of Done at the project level. These templates apply to all tasks within the project.
- **Template editor** — The Definitions tab provides an editor with add, remove, and reorder controls for each criterion. Suggested default criteria are available as a starting point (e.g., "Acceptance criteria defined" for DoR, "Code reviewed" for DoD).
- **Per-task checklists** — When a task is created or when templates are first applied, checklist items are initialized from the project templates. Each task gets its own independent copy that can be checked off as work progresses.
- **Checkbox UI** — Task checklists appear in both the Sprint Board task form and the Gantt/Schedule task form modal (between Attachments and Activity panels) with checkboxes for tracking completion of each criterion.
- **DoR badge (Backlog)** — In the Backlog view, each task displays a readiness badge: a green checkmark if all DoR criteria are met, or an amber warning icon if any remain unchecked. This helps scrum masters quickly identify which stories are truly ready for sprint planning.
- **DoD badge (Sprint Board)** — On Sprint Board cards, a progress fraction badge (e.g., "3/5") shows how many DoD criteria have been completed, giving the team visibility into remaining work before a task can be considered done.
- **Bulk readiness API** — `GET /api/v1/sprints/definitions/:projectId/readiness?taskIds=...` returns readiness status for multiple tasks in a single call, enabling efficient badge rendering in list views.
- **Role restriction** — Only project managers and above can edit DoR/DoD templates. All team members can view and check off items on their tasks.
- **API** — `GET /api/v1/sprints/definitions/:projectId` (get templates), `PUT /api/v1/sprints/definitions/:projectId` (update templates), plus checklist CRUD endpoints for per-task checklists.

Accessible via the **"definitions"** tab in the Sprint view switcher.

### Database — Scrum Ceremonies

Migration `T021_scrum_ceremonies.sql` creates five tables:

| Table | Purpose |
|-------|---------|
| `standup_entries` | Daily standup submissions (yesterday, today, blockers, per user per sprint per date) |
| `retrospective_items` | Retro board items with category (went_well, to_improve, action_item), text, author, AI flag |
| `retrospective_votes` | One vote per user per retro item (unique constraint) |
| `scrum_definitions` | Project-level DoR/DoD templates (JSON arrays of ordered criteria) |
| `task_checklists` | Per-task checklist items initialized from DoR/DoD templates (type, label, checked status) |

The migration also expands the RAID `source` enum to include `'standup'`.

---

## 55. Clients (was Project Grouping)

Since October 2026 project groups are shown as **Clients** — who a project is for (a consultant's customers). Clients never sign in; they receive reports. Storage is unchanged (`project_groups`, `projects.group_id`; API `/api/v1/project-groups`, projects carry `clientId`).

- **Who manages the client list:** the company owner, PMO and project managers (create — "Manage clients"). **Rename/recolour/reorder/delete a client:** the owner/PMO, or the project manager who added it (a reorder listing another PM's client is refused whole; the listed clients swap among the places they hold and every other client keeps its place — `mergeIntoFullOrder`) (`project_groups.created_by`; audit 2, 2026-10-11) — the controls are hidden for others and the server answers 403 "Only the company owner, a PMO or the project manager who added this client can rename or delete it." Others get 403 and don't see the button.
- **Putting a project under a client:** the **Client** box when creating a project (blank, from file, from template — the server sets it in the same step; an unknown client is a 400) and in **Edit project**; only the project's Manager/Owner (assign/unassign routes check it). Since 2026-10-18 (UAT U35) people who may add clients (owner/PMO, project managers) get the type-or-create box (`ClientNameField`) on every path, shown even before the company has a client; a new name is added (`POST /project-groups`) before the project is created or saved. One hook does it for setup, New Project and Edit project: `hooks/useClientChoice.ts` (loads the list, turns the text into none / existing / new, reuses a client added on a failed try). Everyone else keeps the plain select of existing clients.
- **Projects page:** grouped by client with collapsible headers; **Client** filter (All clients / No client / each client); the client's name under each project; each client header links to **Risks & issues** and **Client report**.
- **Clients page** (`/clients`): each client with its number of live projects and the two links.
- **Client risks & issues** (`GET /project-groups/:id/raid?show=open|all|high`, page `/clients/:id/raid`): open RAID items across the client's projects **that the viewer can open** (archived projects and the sample left out), worst first; tiles for open risks, open issues, high/critical, overdue actions. Read-only — items open in their project.
- **Client report** (`GET /project-groups/:id/report`, page `/clients/:id/report`): summary, projects at a glance (status from late tasks and budget, next milestone, spent of budget), a Timeline strip per project, items for the client's attention (high/critical risks & issues, overdue actions), open change requests. Rules only, no AI. PDF (in the browser), Word (`/report/docx`) and email (`POST /report/email`, owner/PMO/PM only; timelines go in as pictures).
- Not built (user, 2026-10-07): "my people vs the client's people" on Resources.

## 56. Resource Request/Approval Workflow

A formal workflow for requesting, approving, and fulfilling resource needs across projects.

### Creating a Resource Request

Resource requests capture:
- **Role** — the role being requested (e.g., Developer, QA Engineer)
- **Group** — optional resource group/department
- **Hours** — estimated hours needed
- **Dates** — requested start and end dates
- **Skills** — required skills for the resource
- **Priority** — low, medium, high, or urgent
- **Justification** — free text explaining why the resource is needed

### Status Lifecycle

`draft` → `pending` → `approved` | `rejected` → `fulfilled` | `cancelled`

- **Draft** — initial state, editable by the requester
- **Pending** — submitted for approval, awaiting manager review
- **Approved** — approved by a manager, ready to be fulfilled
- **Rejected** — rejected with a comment explaining the reason
- **Fulfilled** — an actual resource has been assigned to satisfy the request
- **Cancelled** — withdrawn by the requester or cancelled by a manager

### Approval Flow

- **Submit for approval** — moves the request from `draft` to `pending`
- **Approve** — manager approves with an optional comment
- **Reject** — manager rejects with a required comment
- **Fulfill** — assign a specific resource to satisfy an approved request

### Notifications

- **Email + in-app** notifications are sent to the requester when their request is approved or rejected
- Email includes the request details, action taken, and reviewer comment
- Notifications follow the fire-and-forget pattern and respect the user's email notification preferences

### UI

- **Requests tab** on the Resource Management page (`/resources`) — list of resource requests with status filters
- **Pending Approvals panel** for managers — shows requests awaiting their review with approve/reject actions
- Request form with fields for role, group, hours, dates, skills, priority, and justification

### Database

Migration `T023` adds the `resource_requests` table with columns for all request fields, status, requester, reviewer, fulfillment resource link, and timestamps.

## 57. User Feedback System

A closed-loop feedback system where users submit feedback and track responses from the team.

### Submitting Feedback

Users submit feedback via the **Share Your Feedback** modal (accessible from the sidebar). Each submission includes:
- **Overall rating** (1-5 stars, required)
- **Feature-specific ratings** — Schedule, RAID, AI, Reporting (optional)
- **Category** — General, Feature Request, or Bug Report
- **Comment** — free-text description (up to 5,000 characters)
- **Screenshot** — paste from clipboard or upload an image file (max 5MB)

Page context (URL, browser, OS) is auto-appended to the comment for diagnostic purposes.

### My Feedback Page

Users can view their submission history at `/my-feedback` (accessible from the sidebar under Personal). Each entry shows:
- Category icon, comment preview, star rating, and status badge
- **Status tracking**: Submitted → Under Review → Resolved
- **Team response** — highlighted reply box when the admin has responded
- Screenshot indicator if an image was attached
- Click to expand full details

### Admin Feedback Management

Admins manage feedback at `/admin/feedback`:
- **Status filters** — All, New, Reviewed, Resolved
- **Aggregate statistics** — average ratings per feature area
- **Internal notes** — private notes not visible to the user
- **Reply to user** — visible response that the user sees on their My Feedback page; sends an email notification
- **Screenshot viewer** — view user-attached screenshots inline
- **Status actions** — Mark Reviewed, Resolve

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/feedback` | Submit feedback (rate-limited: 3/hour) |
| GET | `/api/v1/feedback/mine` | User's own submissions |
| GET | `/api/v1/feedback/:id/screenshot` | Get screenshot data (owner or admin) |
| GET | `/api/v1/feedback` | List all feedback (admin only) |
| PATCH | `/api/v1/feedback/:id` | Update status, notes, or reply (admin only) |

### Database

Migration `106` adds `admin_reply`, `admin_reply_at`, `admin_reply_by`, and `screenshot_data` columns to the `feedback` table (control plane DB).

## 58. Automation Engine

An event-driven rules engine that lets users define automations at the project level: when a trigger event fires, conditions are evaluated, and if they pass, one or more actions execute automatically.

### Triggers

21 event types across 6 entities:

| Entity | Events |
|--------|--------|
| **task** | created, updated, deleted, status_changed, assigned, completed |
| **project** | created, updated, status_changed |
| **risk** | created, updated, status_changed |
| **sprint** | created, started, completed |
| **change_request** | created, approved, rejected, returned, withdrawn |
| **proposal** | created, accepted |

### Conditions

Rules support 14 condition operators with nested AND/OR logic:

- **Comparison:** `equals`, `not_equals`, `greater_than`, `less_than`, `greater_equal`, `less_equal`
- **String:** `contains`, `not_contains`
- **Set:** `in`, `not_in`
- **Date:** `before`, `after`
- **Null checks:** `is_empty`, `is_not_empty`

Conditions can be nested into AND/OR groups to express complex logic (e.g., "status equals 'at_risk' AND priority is 'high' OR budget exceeded 90%").

### Actions

12 action types are available:

| Action | Description |
|--------|-------------|
| `create_task` | Create a new task in the project with specified fields |
| `notify` | Send an in-app notification to specified users or roles |
| `send_email` | Send an email to specified recipients |
| `add_risk` | Add a RAID risk item with severity and category |
| `change_status` | Update the status of the triggering entity |
| `update_field` | Set a field value on the triggering entity |
| `add_comment` | Post a comment on the triggering entity |
| `escalate` | Escalate to a manager or owner with a message |
| `call_webhook` | POST a JSON payload to an external URL |
| `log_audit` | Write a structured entry to the audit trail |
| `auto_assign` | Automatically assign a task to a resource based on strategy |
| `ai_generate` | Call Claude AI to generate content; output stored and available to subsequent actions via template variables |

### Auto-Assign Strategies

The `auto_assign` action supports three strategies for automatic task assignment:

| Strategy | Description |
|----------|-------------|
| `role_match` (default) | Match task type to resource role (e.g., bugs → developers/QA, epics → PMs), then pick the least busy among matches |
| `least_busy` | Assign to the resource with the fewest active (non-completed) tasks in the project |
| `round_robin` | Distribute evenly by rotating through active resources |

If no suitable resource is found, falls back to an optional `fallbackUserId`. Only applies to tasks — skips if the task already has an assignee.

### Dynamic Recipient Resolution

Actions that send notifications or emails (`notify`, `send_email`, `escalate`) support dynamic recipient tokens that resolve at execution time:

| Token | Resolves To |
|-------|-------------|
| `assignee` | The user currently assigned to the triggering entity |
| `creator` | The user who created the triggering entity |
| `project_owner` | The user who owns the project |
| `trigger_user` | The user whose action triggered the automation |

You can also use raw email addresses or user UUIDs. Multiple recipients are supported.

### Safety Guards

- **Max runs/day** — configurable cap (default 50) prevents runaway automations from flooding the system
- **Cooldown** — minimum seconds between successive executions of the same rule
- **Recursion depth limit** — automations triggered by other automations are capped at depth 3 to prevent infinite loops

### Management

- **Enable/disable toggle** — rules can be turned on or off without deleting them
- **Dry-run / test** — execute a rule against sample data to verify conditions and preview actions before enabling
- **Execution history** — every run is logged with trigger event, condition evaluation result, actions taken, outcome, and timestamp

### Frontend UI

The Automations tab is available on the project detail page (in the overflow tabs menu). It provides:

- **Automation list** — table view with status badges (draft/active/disabled/error), enable/disable toggles, and delete with confirmation
- **Create/edit form** — guided form with:
  - Trigger event type selector grouped by entity (Task, Project, Risk, Sprint, Change Request, Proposal)
  - Condition builder with nested AND/OR groups, 14 operators, and max depth of 2
  - Action editor with per-action-type parameter fields, labels, placeholders, and help text
  - Template variable reference panel showing available `{{entity.*}}`, `{{project.*}}`, `{{event.*}}`, and `{{previous.*}}` variables
  - Dynamic recipient picker for notify/email/escalate actions with token options (assignee, creator, project_owner, trigger_user)
  - Safety limits configuration (max runs/day, cooldown seconds)
- **Automation detail** — summary cards (status, trigger, total runs, last triggered), dry-run testing, and execution history table

### Resource Picker

The schedule table view and Gantt chart now use a searchable dropdown for the Assigned To field instead of free-text input. This saves the user's ID (not name), enabling automations to resolve the assignee's email for notifications and emails.

### API Endpoints

All endpoints are scoped to a project: `/api/v1/projects/:projectId/automations/`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List all automations for the project |
| POST | `/` | Create a new automation rule |
| GET | `/:id` | Get a single automation rule |
| PUT | `/:id` | Update a rule (trigger, conditions, actions, settings) |
| DELETE | `/:id` | Delete a rule |
| POST | `/:id/enable` | Enable a rule |
| POST | `/:id/disable` | Disable a rule |
| GET | `/:id/executions` | List execution history for a rule |
| POST | `/:id/test` | Dry-run a rule with sample payload |
| GET | `/event-types` | List available trigger event types and field catalog |
| POST | `/trigger` | Manually fire a trigger event (for testing) |
| GET | `/stats` | Aggregated run counts and error rates across all rules |
| GET | `/:id/insights` | Per-automation analytics: run counts, success rate, error patterns, daily chart |
| POST | `/ai-builder` | Generate an automation definition from a plain-English description |
| GET | `/suggestions` | List AI-suggested automations for the project |
| POST | `/suggestions/:key/dismiss` | Dismiss a suggestion for 30 days |

### Phase 2: AI-Powered Automation Features

#### AI Action Type (`ai_generate`)

A new action type that calls Claude AI to generate text content during automation execution. The generated output is stored under a named key and is immediately available to any subsequent actions in the same run via template variables.

**Parameters:**

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| `prompt` | Yes | — | The prompt sent to Claude. Supports all standard template variables (e.g., `{{task.title}}`, `{{project.name}}`). |
| `outputKey` | No | `output` | The key under which the result is stored. |
| `maxTokens` | No | `500` | Token budget for the AI response (50–2000). |

**Referencing the output in subsequent actions:**

Use `{{ai.outputKey}}` in any action that follows. For example, if `outputKey` is `summary`, reference it as `{{ai.summary}}` in a `notify` or `send_email` action body.

When AI is disabled or unavailable, the action falls back gracefully to the literal string `[AI unavailable]` and marks the execution as a soft warning rather than a failure, so the remaining actions in the rule still execute.

---

#### Automation Debugger and Insights

Each automation rule has a dedicated insights dashboard showing execution analytics for the last 30 days.

**Summary metrics (top cards):**

- **Total runs** — total execution count across all statuses
- **Success rate** — percentage of runs that completed without errors
- **Average duration** — mean execution time in milliseconds
- **Failure count** — number of runs that ended in an error state

**Common error patterns:**

A ranked list of the top 10 error messages observed across failed executions, with occurrence counts. Useful for diagnosing misconfigured actions or unexpected data shapes.

**Daily run chart:**

A bar chart showing execution volume per day for the last 30 days, with success and failure counts stacked or distinguished by colour. Surfaces spikes and silent periods at a glance.

**Enhanced dry-run / condition trace:**

When a dry-run is executed, the result now includes a condition trace tree alongside the existing action preview. Each condition node in the tree reports:

- Pass or fail outcome
- The field that was evaluated
- The actual value found at execution time
- The expected value defined in the rule

Nested AND/OR groups show the aggregate result of their children. This makes it straightforward to confirm that conditions behave as intended before enabling a rule.

---

#### Natural Language Automation Builder

Users can describe an automation in plain English and have AI generate a valid, ready-to-use automation definition.

**How to use:**

1. Open the automation form and toggle **AI Builder** on.
2. Type a description of the desired automation (10–500 characters). Example: *"When a task is marked completed, send an email to the project owner with the task name and completion date."*
3. Click **Generate**. Claude analyzes the available triggers, conditions, and action types and returns a structured automation definition.
4. The generated definition pre-fills all form fields — trigger, conditions, actions, and settings — for review and editing before saving.

The builder is a starting point, not a black box. Every field it produces can be adjusted, and the rule is saved only when the user explicitly clicks **Save**. No automation is created automatically from a natural language prompt alone.

---

#### AI-Suggested Automations

The system analyzes the current project state and surfaces relevant automation suggestions in a collapsible **Suggested Automations** section at the top of the automations list.

**Available suggestion templates:**

| Template | Trigger | Action |
|----------|---------|--------|
| Overdue task escalation | `task.updated` where due date is in the past and status is not completed | Escalate to project owner |
| Critical risk notification | `risk.created` where severity is critical | Notify project owner and creator |
| Auto-assign new tasks | `task.created` where assignee is empty | Auto-assign using role match strategy |
| Sprint completion summary | `sprint.completed` | Send email summary to project owner |
| Task completion notification | `task.status_changed` where new status is completed | Notify the task creator |

**Confidence badges** indicate how well each suggestion matches the project's current activity and configuration.

**Applying a suggestion** creates a draft automation pre-populated with the suggested trigger, conditions, and actions. The draft is not active until the user reviews and enables it.

**Dismissing a suggestion** hides it for 30 days via a Redis-backed dismissal record keyed to the project and suggestion template. Dismissed suggestions reappear automatically after 30 days.

### Phase 3: Cross-Project Automations, Governance Packs, Marketplace & Lessons Integration

#### Cross-Project (Portfolio) Automations

Automations now support a `scope` field: `project` (default, existing behaviour) or `portfolio`. A portfolio-scoped automation belongs to one project but fires for matching trigger events across **any** project in the tenant.

- **Scope toggle** — the create/edit form includes a Scope selector. Choosing **Portfolio** turns the automation purple in the list and adds a "Portfolio" badge next to the rule name.
- **Scope card** — the automation detail view shows the scope prominently so it is always clear whether a rule is project-local or tenant-wide.
- **Use case:** a single "Escalate critical risks" rule can watch all projects for critical risk creation rather than requiring one copy per project.
- **Authorization:** only users with the `manager` role or above can create or edit portfolio-scoped automations.

#### Governance Packs

Pre-built automation bundles that encode common PM governance patterns. Applied from a collapsible **Governance Packs** section in the automations list. Applying a pack creates all automations in the pack as **drafts** (disabled) so the user can review and adjust before enabling.

Four packs are available:

| Pack | Automations included |
|------|---------------------|
| **Change Control** (3) | Notify on CR created; escalate CR rejected (portfolio); audit CR approved |
| **Risk Management** (3) | Notify on critical risk created; escalate high risks (portfolio); audit risk status changes |
| **Quality Assurance** (3) | Notify on milestone completion; escalate incomplete sprint; audit task completion |
| **Budget Oversight** (2) | Notify on time entries > 8 h; audit project status changes |

**Applying a pack** requires the `manager` role or above. Packs are idempotent — applying the same pack twice does not create duplicates.

#### Automation Marketplace

A tenant-to-tenant sharing layer that lets any user publish a well-crafted automation and import community automations into their own project.

- **Publishing** — from the automation detail view, click **Publish to Marketplace**. The automation definition (trigger, conditions, actions, name, description) is copied to the control-plane `automation_marketplace` table, attributed to the publishing tenant and user.
- **Browsing** — in the automations list, click **Browse Marketplace** to open the marketplace panel. Automations are listed with name, description, author, download count, and star rating.
- **Importing** — click **Import** on any marketplace listing. A draft automation is created in the current project pre-populated with the marketplace definition. The download count increments.
- **Download count** — tracked on the `automation_marketplace` table; displayed in the marketplace panel and in the publishing user's detail view.

**Pre-built Templates (18):** The marketplace ships with 18 system-published automation templates across 7 categories that users can browse and import:

| Category | Templates |
|----------|-----------|
| Deadline Management | Escalate Critical Path Tasks, Notify Assignee on Assignment, Auto-Close at 100% Progress |
| Status Workflow | Flag Backward Status Changes, Notify Project On Hold |
| Risk & Quality | Auto-Create Risk for Blocked Tasks, Escalate Risk Severity Increase |
| Team Communication | Welcome Comment on High-Priority Tasks, Email Sprint Kickoff, Notify CR Return |
| Resource Management | Round-Robin Task Assignment, Flag Excessive Daily Hours |
| AI-Powered | AI Sprint Retrospective, AI Risk Mitigation Advisor, AI Task Description Enrichment, Extract Lessons on Completion |
| Compliance & Audit | Task Deletion Audit Trail, Timesheet Submission Confirmation |

Each template is imported as a `draft` automation that the user can review, customize, and activate.

#### Lessons Learned Action Types

Two new action types extend the automation engine's integration with the Lessons Learned module:

| Action | Description |
|--------|-------------|
| `apply_lesson` | Finds lessons relevant to the trigger event context and sends a notification containing the lesson summaries to the specified recipients |
| `extract_lesson` | Triggers AI lesson extraction for the project based on the trigger event, creating a new lesson candidate for review |

**`apply_lesson` parameters:**

| Parameter | Required | Description |
|-----------|----------|-------------|
| `recipients` | Yes | Dynamic tokens or email addresses to receive the lesson notification |
| `maxLessons` | No (default 3) | Maximum number of relevant lessons to include |

**`extract_lesson` parameters:**

| Parameter | Required | Description |
|-----------|----------|-------------|
| `category` | No | Force the extracted lesson into a specific category (e.g., `risk`, `quality`) |

A sixth AI suggestion template is added: **Surface Lessons on New Risk** — when a risk is created, apply relevant lessons from the knowledge base to the risk owner.

### Updated Action Count

The engine now supports **14 action types**: the original 12 (create_task, notify, send_email, add_risk, change_status, update_field, add_comment, escalate, call_webhook, log_audit, auto_assign, ai_generate) plus `apply_lesson` and `extract_lesson`.

### Additional API Endpoints (Phase 3)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/governance-packs` | List available governance packs |
| POST | `/governance-packs/:packId/apply` | Apply a governance pack (creates draft automations) |
| POST | `/:id/publish` | Publish an automation to the marketplace |
| GET | `/marketplace` | Browse marketplace listings |
| POST | `/marketplace/:listingId/import` | Import a marketplace automation as a draft |

### Phase 4: Scheduled Triggers

Phases 1–3 built an event-driven automation engine that reacts to things that happen. Phase 4 adds **time-based (scheduled) triggers** so automations can run on a recurring schedule — for example, "send a weekly status summary every Monday at 9 AM" or "check for overdue tasks every 30 minutes."

#### Schedule Types

| Type | Description | Example |
|------|-------------|---------|
| Interval | Every N minutes (5–1440) | Every 30 minutes |
| Daily | Once per day at a specific time | Daily at 09:00 |
| Weekly | Once per week on a specific day/time | Mondays at 09:00 |
| Monthly | Once per month on a specific day/time | 1st of each month at 09:00 |
| Custom Cron | Standard 5-field cron expression | `0 9 * * 1-5` (weekdays at 9 AM) |

#### Timezone Support

Each scheduled automation can be configured with a timezone (e.g., `America/New_York`, `Europe/London`). Defaults to UTC.

#### Execution Model

A systemd timer (`pm-cron@scheduled-automations`) runs **every 5 minutes**, queries all active automations where `next_run_at <= NOW()`, and executes each through the existing pipeline (conditions, actions, cooldowns, execution logging). After execution, `next_run_at` is recomputed from the current time.

**Missed runs:** If the server was down, the automation fires once on restart — it does not fire once per missed interval.

#### Lifecycle

- **Create** — scheduled automations start in `draft` status with no `next_run_at`.
- **Enable** — `next_run_at` is computed from the current time and schedule config.
- **Disable** — `next_run_at` is cleared; the automation stops firing.
- **Edit** — if the schedule config or timezone changes on an active automation, `next_run_at` is recomputed automatically.

#### 5 New Trigger Event Types

| Event Type | Description |
|------------|-------------|
| `schedule.interval` | Fires at a recurring interval |
| `schedule.daily` | Fires once daily at a specific time |
| `schedule.weekly` | Fires once weekly on a specific day |
| `schedule.monthly` | Fires once monthly on a specific day |
| `schedule.cron` | Fires on a custom cron expression |

#### Frontend

- **Trigger dropdown** — event types are grouped into "Event-Driven" and "Scheduled (Time-Based)" optgroups.
- **Schedule configuration panel** — appears when a schedule trigger is selected. Provides inputs for interval, time, day, and cron expression, plus a timezone selector.
- **Automation list** — shows a clock icon with the schedule frequency and next run time for scheduled automations.
- **Automation detail** — displays a Schedule info card with type, timezone, next run, and last run.

#### Migration

`T039_automation_scheduled_triggers.sql` adds `schedule_config` (JSON), `timezone`, `next_run_at`, and `last_run_at` columns to the `automations` table, plus an index on `(status, next_run_at)`.

## 59. Document Intelligence

A document hub for each project. On request (a click — never on upload or sync, since October 2026), AI classifies, summarises and links a document, and its text becomes searchable by meaning.

### Upload & Processing

- **Upload area:** Drag-and-drop or file picker on the Doc Intelligence tab (accessible via the overflow/More menu on project detail)
- **Supported formats:** PDF, DOCX, DOC, TXT, CSV, MD (max 10MB per file). Old Word .doc files are stored and downloadable but cannot be analysed (the Word reader reads .docx only): the panel shows a note instead of **Analyse with AI**, and the server refuses the analysis with the same message (2026-12-12).
- **Multiple file upload:** Hold Ctrl/Cmd to select multiple files
- **Optional description:** Enter a short description before uploading to help identify the document later
- **Upload stores only.** No AI runs on upload (audit 2, M1, 2026-10-11: the rule is AI only when a person asks). The document shows "Not analysed yet" (clock icon).
- **Analyse with AI** (button in the detail panel; the project's Manager/Owner only — hidden for others; plan feature `ai_assistant`; counts against the AI allowance). It calls `POST …/reprocess`, which claims the document with one conditional UPDATE (`claimForAnalysis`), so of two clicks only one starts the AI; the other gets 409. The list and panel re-check every 5 s while it runs. An analysis still "processing" after 10 minutes (`updated_at`) reads as failed ("The analysis didn't finish…"), polling stops, and it can be claimed again. The button is hidden when the plan lacks `ai_assistant` (the list answers `canAnalyse`). The polled list leaves out the documents' extracted text. The analysis covers:
  - **Classification:** Document type (Requirements, Design, Meeting Minutes, Risk Log, etc.) and project phase (Initiation, Planning, Execution, etc.)
  - **Summary:** AI-generated executive summary
  - **Tags:** Auto-generated keyword tags
  - **Extracted insights:** Decisions, risks, issues, action items (with assignees/due dates), and key dates
  - **Entity linking:** AI matches document content to existing tasks, risks, and milestones in the project
  - **Confidence score:** How confident the AI is in its classification (0-100%)
- **Processing status:** Pending → Processing → Completed (green checkmark) or Failed (red warning)
- **Analyse again with AI:** the same button after a result or a failure runs it again
- **Embeddings:** after an analysis, the document text is chunked (~4,000 characters, ending at a paragraph or sentence break; each piece starts ~15% before the last one ended, so a sentence cut at a boundary is whole in one of them — `chunkText`) and each piece embedded as `<documentId>_chunk_<n>`. Search keeps each document's best piece. Deleting a document (or a re-analysis that makes fewer pieces) removes every old piece in one statement (`EmbeddingRepository.deleteChunks`). **Fixed 2026-10-19 (RAG-1/RAG-2):** until then the `embeddings.document_type` ENUM had no `project_document` value (migration 139 adds it), so no document was ever indexed and search found nothing; search also looked up piece ids as document ids, and delete guessed the number of pieces. No document text was ever stored for search on either server, so nothing needed cleaning up. Project documents are searched only through their project's document search (behind its access check): the general RAG search (`/rag/search`, Mjuzi context, agent `knowledge.search`) excludes them in SQL and refuses `documentType: project_document`. **Known limit:** the embeddings table has no project column, so the search takes the company's best `3 × topK` pieces (topK 1–50) and then keeps this project's — a company with many similar documents in other projects can crowd one project's results out (the text search then answers).

### Finding Documents

Four features for quickly finding documents:

1. **Search bar** — Prominent search at the top of the Doc Intelligence tab. Searches across filename, description, and AI summary.
2. **Folders** — Assign documents to custom folders (e.g., "Vendor Docs", "Contracts"). Folder filter dropdown appears when folders exist. Type a new folder name or pick an existing one from the autocomplete list.
3. **Pins (Favourites)** — Click the star icon to pin frequently-accessed documents. Pinned documents always appear at the top of the list.
4. **Description** — Add a short description (up to 500 chars) to any document. Descriptions are shown in the list view and are searchable.

### Filters

- **Document Type:** Filter by AI-classified type (Requirements, Design, Meeting Minutes, etc.)
- **Project Phase:** Filter by phase (Initiation, Planning, Execution, Monitoring, Closure)
- **Folder:** Filter by assigned folder
- **AI Semantic Search:** Type a natural language question (e.g., "budget constraints") to find documents by meaning, not just keywords. Requires EMBEDDING_ENABLED=true and OPENAI_API_KEY.

### Detail Panel

Click any document to open the detail side panel showing:
- Filename, file size, upload date
- Editable description and folder
- Pin/unpin button
- Document type and phase badges with confidence score
- AI summary
- Tags
- Extracted decisions, risks, issues, action items
- Key dates mentioned
- Linked entities (tasks, risks, milestones)
- Error message (if processing failed)
- **Analyse with AI** / **Analyse again with AI** (Manager/Owner) and delete buttons

### API Endpoints

All endpoints are scoped to a project: `/api/v1/projects/:projectId/documents/`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/upload` | Upload a document (multipart, optional description field) |
| GET | `/` | List documents with filters (documentType, projectPhase, folder, search) |
| GET | `/folders` | List distinct folder names in the project |
| GET | `/search?q=...` | Semantic search across document content |
| GET | `/:documentId` | Get document details with entity links |
| PATCH | `/:documentId` | Update description, folder, or pin status |
| DELETE | `/:documentId` | Delete document, embeddings, and entity links |
| POST | `/:documentId/reprocess` | "Analyse with AI" — the only way a document is analysed (project Manager/Owner, feature `ai_assistant`; 409 while already analysing; a connected-storage document is fetched from the provider for it) |

### Cloud Storage Connectors (BYOS)

Connect your cloud storage (OneDrive, SharePoint, Google Drive, or Dropbox) so Kovarti can index and analyze your documents without ever storing them. This is the **Bring Your Own Storage (BYOS)** model: your files stay in your provider, and Kovarti only keeps lightweight metadata, AI insights, and search embeddings (~10KB per document).

**Supported Providers:**

| Provider | Auth | Delta Sync | Notes |
|----------|------|------------|-------|
| OneDrive | OAuth 2.0 + PKCE | Microsoft Graph delta API | Personal & business accounts; supports shared folder links |
| SharePoint | OAuth 2.0 + PKCE | Microsoft Graph delta API | Requires site URL; uses same Microsoft app |
| Google Drive | OAuth 2.0 + PKCE | Changes API with pageToken | Exports Google Docs as DOCX, Sheets as CSV |
| Dropbox | OAuth 2.0 | list_folder/continue cursor | No PKCE support |

**Tier Requirements:**

| Tier | Access | Document Limit |
|------|--------|---------------|
| Basic | No | 0 |
| Trial (7 days, full Pro) | Yes | 100 per project |
| Pro | Yes | 100 per project |
| SME | Yes | 500 per project |
| Enterprise | Yes | Unlimited |

**How BYOS Works:**

- Sync downloads each new or changed file only to check its type and size; nothing is written to disk and **no AI runs**. "Analyse with AI" fetches the file from the provider again, in memory, for that analysis only
- Kovarti stores only: document name, AI classification, summary, tags, entity links, and search embeddings
- When you download a document, it is **streamed live from the provider** through Kovarti as a pass-through proxy
- Your cloud storage remains the single source of truth — Kovarti never holds your files

**Connecting a Provider:**

1. Go to the Doc Intelligence tab on any project (requires Pro tier or above)
2. Click the **Connect Storage** button in the upload area
3. Pick your provider from the grid (only providers configured by admin are available)
4. For SharePoint: enter the site URL first, then sign in
5. For OneDrive: choose **My OneDrive** (your own storage) or **Shared Folder Link** (paste a sharing URL from a coworker, e.g., `https://...sharepoint.com/:f:/g/personal/...`)
6. Sign in with your account in the popup (for shared links, you must have access to the shared folder)
7. Select which folders to sync — only those folders are indexed
8. Documents matching supported types (PDF, DOCX, DOC, TXT, CSV, MD, max 10MB) are listed as "Not analysed yet" — AI runs when someone clicks **Analyse with AI**

**Automatic Sync:**

- Connectors sync every 15 minutes by default (configurable from 15 to 1440 minutes)
- When specific folders are selected, sync lists those folders directly (fast)
- New files are listed (no AI, no file kept)
- Deleted files are automatically removed from Kovarti's index
- Modified files go back to "Not analysed yet": the earlier text, summary, insights, tags, entity links and search embeddings are removed (they describe the old version)
- Document limit is enforced per sync: once the limit is reached, new files are skipped (updates and deletes still process)

**Connector Status:**

Each connected source shows a status chip in the Doc Intelligence tab:
- **Active** (green): Syncing normally
- **Paused** (yellow): User paused sync, can be resumed
- **Error** (red): Sync failed 3+ consecutive times, shows error message
- **Disconnected**: Connector removed

**Actions:**
- **Sync now:** Trigger an immediate sync instead of waiting for the scheduled interval
- **Pause/Resume:** Temporarily halt or restart automatic syncing
- **Disconnect:** Remove the connector (synced documents remain in the project)

**Security:**
- OAuth 2.0 with PKCE (proof key for code exchange) — prevents authorization code interception
- Tokens encrypted at rest with AES-256-GCM
- Tokens never exposed in API responses
- OAuth state validated server-side (single-use, 10-minute TTL)
- Read-only permissions requested from each provider
- OneDrive/SharePoint: `Files.Read.All`, `User.Read`, `offline_access`
- Google Drive: `drive.readonly`, `userinfo.email`, `userinfo.profile`
- Dropbox: `files.metadata.read`, `files.content.read`, `account_info.read`

**Prerequisites (Admin):**
- **OneDrive/SharePoint:** Azure AD app registration with redirect URI `{APP_URL}/api/v1/storage-connectors/onedrive/callback`. Set `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET`.
- **Google Drive:** Google Cloud OAuth 2.0 credentials with redirect URI `{APP_URL}/api/v1/storage-connectors/google_drive/callback`. Set `GOOGLE_DRIVE_CLIENT_ID` and `GOOGLE_DRIVE_CLIENT_SECRET`.
- **Dropbox:** Dropbox app with redirect URI `{APP_URL}/api/v1/storage-connectors/dropbox/callback`. Set `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET`.
- **All providers:** `CONNECTOR_ENCRYPTION_KEY` (32+ chars) for token encryption at rest.

**Storage Connector API Endpoints:**

All endpoints scoped to a project: `/api/v1/projects/:projectId/storage-connectors/`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/providers` | List available providers with configured status |
| GET | `/` | List connectors for the project |
| POST | `/:provider/auth` | Initiate OAuth flow for provider (tier-gated: Pro+) |
| GET | `/:provider/callback` | OAuth redirect handler (creates connector) |
| GET | `/:id` | Get connector details |
| GET | `/:id/browse?folderId=` | Browse provider folders |
| PUT | `/:id/folders` | Set which folders to sync |
| POST | `/:id/sync` | Trigger manual sync |
| PUT | `/:id` | Update settings (displayName, status, syncIntervalMinutes) |
| DELETE | `/:id` | Disconnect and remove connector |

## 60. UI Consistency Standards

### Typography Scale

The application follows a standardized typography scale enforced across all pages and components:

| Semantic Level | Element | Classes |
|---|---|---|
| Page title | `h1` | `text-xl font-bold text-gray-900 dark:text-white` |
| Modal/panel title | `h2` | `text-lg font-semibold text-gray-900 dark:text-white` |
| Card/section heading | `h3` | `text-sm font-semibold text-gray-900 dark:text-gray-100` |
| Sub-section divider | `h4` | `text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide` |
| Widget title (dashboard) | `h3` | `text-sm font-semibold text-gray-900 dark:text-gray-100` |
| Table header | `th` | `text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider` |

All heading weights use `font-semibold` (not `font-bold`) for consistency. The only exception is stat/KPI values which use `font-bold` or `font-extrabold` for emphasis.

### React Query Cache Key Conventions

All React Query cache keys follow a standardized naming convention so that `invalidateQueries` calls correctly refresh data across all components that share the same data:

| Data | Standard Key |
|---|---|
| EVM forecast | `['evm', projectId]` |
| Meeting history | `['meetingHistory', projectId]` |
| Risk stats | `['project-risks-stats', projectId]` |
| Audit trail | `['audit-trail', projectId]` |
| Project members | `['project-members', projectId]` |
| Resource forecast | `['resource-forecast', projectId]` |
| Resource workload | `['workload', projectId]` |
| Resource histogram | `['histogram', scheduleId]` |
| Dashboard predictions | `['dashboard-predictions']` |
| Analytics summary | `['analytics-summary']` |
| Projects list | `['projects']` |
| Project risks | `['project-risks', projectId]` |

When adding new queries, follow the kebab-case convention for multi-word keys and always ensure the same key is used in both `useQuery` and `invalidateQueries` calls.

---

## 61. Pinned Project Links (Key Links)

A **Key Links** card on the project Overview tab lets PMs pin important URLs to a project for quick team access — SharePoint sites, Jira boards, Confluence spaces, Figma files, GitHub repos, Google Drive folders, Slack channels, Teams links, Notion pages, Miro boards, and any other URL.

### Database

Migration `T042_project_links.sql` (tenant DB). Table `project_links` with columns: `id`, `project_id`, `title`, `url`, `icon` (12 icon presets), `display_order`, `created_by`, `created_at`, `updated_at`.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/projects/:projectId/links` | List all links for a project |
| `POST` | `/api/v1/projects/:projectId/links` | Create a new link |
| `PUT` | `/api/v1/projects/:projectId/links/:linkId` | Update a link |
| `DELETE` | `/api/v1/projects/:projectId/links/:linkId` | Delete a link |
| `PUT` | `/api/v1/projects/:projectId/links/reorder` | Persist drag-reorder (array of `{id, display_order}`) |

### Permissions

- **Viewers** — read-only access: can see and open links, no edit controls shown.
- **Editors and above** — full CRUD: inline add form, edit/delete on hover.

### UI

- The **Key Links** card renders directly after the Project Brief card in the Overview card grid.
- **12 icon presets** with color-coded badges: Generic Link, SharePoint, Jira, Confluence, Figma, GitHub, Google Drive, Slack, Teams, Notion, Miro, Trello.
- **Inline add form** — the project's Manager or Owner clicks **+ Add Link** to reveal a title + URL + icon picker inline form. Save adds the link immediately; Cancel hides the form.
- **Hover controls** — hovering a link row reveals pencil (edit) and trash (delete) icon buttons. Edit switches the row to an inline form; delete shows a confirm prompt.
- **Drag to reorder** — links can be dragged to reposition; order is persisted via the reorder endpoint.

---

## 62. Resource Management Enhancements (Phase 3)

Three targeted improvements to resource visibility and the user invite flow.

### Project Allocation Column (Resource Management — Team Tab)

Each resource row in the Team tab now includes a **Project Allocation** column showing which projects the resource is currently assigned to. Each project appears as a compact chip with the project name and total hours allocated to that project. A summary line beneath the chips shows total allocated hours vs the resource's weekly capacity (e.g., "32h / 40h/wk"), color-coded green when within capacity and red when over-allocated.

- **Endpoint:** Uses existing `GET /api/v1/resources` response; allocation data is joined from `task_assignments` and `resource_assignments`.
- The column is visible in both the full Team table and the mobile-responsive scrollable table view.

### MPP-Style Resource Usage (Project Detail — Team Tab)

The Team tab on the Project Detail page now renders resource rows as **expandable**, mirroring the per-resource task breakdown found in Microsoft Project's Resource Usage view:

- Clicking a resource row expands it to show all tasks the resource is assigned to within that project.
- Each task sub-row displays: task name, allocated hours, allocation percentage, role, start/end dates, and task status badge.
- The collapsed row header summarizes total hours and overall utilization percentage across all assignments.
- Expansion state is maintained in local component state (not persisted).

### Auto-Create User on Invite

When an admin invites someone to the organization who does not yet have an account, the system now **automatically creates a user account** with a temporary password instead of sending a registration link:

- The invite email includes the temporary password and a prompt to change it on first login.
- On first login the user is redirected to a **Change Password** screen; they cannot access the app until the password is changed.
- If the invitee already has an account, the existing behavior applies (invite acceptance links to the existing account).
- Temporary passwords meet the application's standard complexity requirements and are generated server-side using a cryptographically secure random generator.
- Links open in a new tab.
