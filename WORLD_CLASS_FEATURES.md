# World-Class Features Roadmap

## Vision
An agentic AI project management platform that combines the scheduling power of Primavera P6, the usability of Monday.com/Smartsheet, and AI assistance that runs only when a person asks. Rule-based reviews (Schedule Review, RAID Review, the Weekly PM review) find problems without AI; the PM approves every change, with full audit trails. (The 14 autonomous agents of earlier versions were retired in October 2026, and the remaining nightly checks are switched off.)

## Benchmarked Against
- Oracle Primavera P6 (enterprise scheduling, EVM, critical path)
- Microsoft Project (Gantt, resource leveling, baselines)
- Monday.com (UX, automation, collaboration)
- Wrike (AI features, resource management)
- Smartsheet (portfolio management, dashboards)
- Asana (workload management, goals)

---

## Priority 1: Table Stakes (Must-Have to Be Taken Seriously)

### 1.1 Critical Path Method (CPM)
- Auto-calculate forward/backward pass (ES, EF, LS, LF)
- Total float and free float per task
- Highlight critical path on Gantt chart (red bars)
- Recalculate on demand via API and UI toggle
- **Benchmark:** Primavera P6, MS Project

### 1.1b Task Constraints (CPM)
- 8 constraint types: ASAP, ALAP, SNET, SNLT, FNET, FNLT, MSO, MFO
- Constraints enforced in CPM forward/backward pass
- Inline editing in Table view (dropdown + date picker)
- Task Form modal constraint section with conditional date field
- **Benchmark:** MS Project, Primavera P6

### 1.1c Task-Level Budget
- Budget Allocated and Actual Cost per task (DECIMAL 12,2)
- Cost Variance = Budget - Actual (color-coded green/red)
- Inline editable in Table view Cost column group
- Budget fields in Task Form modal
- Summary task budget auto-rollup from children
- **Benchmark:** MS Project

### 1.1d Summary Task Auto-Rollup
- Parent tasks auto-compute dates, progress, status, budget from children
- Recompute-on-write pattern (create/update/delete triggers rollup up the chain)
- Rollup fields read-only in UI (greyed cells, disabled form fields)
- Gantt renders summary tasks with diamond endpoint markers
- Recursive rollup up to 10 levels deep
- **Benchmark:** MS Project, Primavera P6

### 1.1e Custom Calendars (Working Days)
- Per-project calendars with configurable working days (Mon-Sun checkboxes)
- Hours per day setting
- Holiday exceptions (specific dates as non-working)
- Working exceptions (override non-working days as working)
- CRUD API for calendars and exceptions
- Non-working dates API for Gantt shading
- **Support view (Sep 2026):** the platform admin troubleshoots a customer through a read-only, recorded, 30-minute visit into one company — server-enforced read-only, recorded in the company's own audit trail, and listed for the company owner (Settings → Support visits)
- **Goals with measured progress (Sep 2026):** key-result progress = current ÷ target, rolled up into the objective; every goal shows its owner
- **Rate card (Sep 2026):** hourly cost rates by role with start dates; resources opt in per person; costs use the rate for the week worked, so rate changes never rewrite past cost
- **Working calendar screen (Sep 2026):** weekday toggles, project days off and extra working days, company-wide holiday list (Settings), preview of every task that would move and the finish before/after, then Apply; one-step Undo in Schedule History
- **Working-day arithmetic everywhere it moves dates:** Duration column, new tasks, link re-flow, finish-date push-along; start day counted (MS Project convention); lag in working days
- Day-off warning in the task form (allowed, not blocked)
- **Benchmark:** MS Project, Primavera P6

### 1.1f Multi-Resource Assignment
- Multiple resources per task (up to 10)
- Allocation percentage (1-100%) per resource
- Role on task label
- Hours per assignment worked out from Duration × % × the calendar's hours a day (Work follows Duration and the people, Nov 2026)
- Primary assignee denormalized for backward compatibility
- Task Form modal multi-resource editor
- **Benchmark:** MS Project, Primavera P6

### 1.2 Baseline Management
- Save schedule baseline snapshots (planned start, planned end, progress)
- Database-persisted baselines survive server restarts (`schedule_baselines` + `baseline_tasks` tables)
- Compare baseline vs actual on Gantt (dual bars)
- Start, end, and duration variance analysis per task
- Multiple baseline support (Baseline 1, 2, 3...)
- Baseline comparison report
- **Task-level baseline fields** (`baseline_start_date`, `baseline_finish_date`, `baseline_duration_days`, `baseline_cost`) stamped on each task when a baseline is saved; Gantt/Table Baseline columns prefer these task-level fields over snapshot map data when available
- **Actual date tracking** (`actual_start_date`, `actual_end_date`) auto-populated on status transitions (`in_progress` → sets actual start; `completed` → sets actual end); both fields are inline-editable in the Gantt table and importable via Excel/CSV
- All 6 new fields importable via Excel/CSV column mapper (recognizes "Actual Start", "Actual Finish", "Baseline Start", "Baseline Finish", "Baseline Duration", "Baseline Cost")
- **Benchmark:** Primavera P6, MS Project

### 1.3 Full Earned Value Management (EVM)
- Planned Value (PV / BCWS)
- Earned Value (EV / BCWP)
- Actual Cost (AC / ACWP)
- Cost Performance Index (CPI = EV/AC)
- Schedule Performance Index (SPI = EV/PV)
- Estimate at Completion (EAC)
- Estimate to Complete (ETC)
- To-Complete Performance Index (TCPI)
- Variance at Completion (VAC)
- S-Curve visualization (PV vs EV vs AC over time)
- **Per-task AC:** when tasks have `actualCost` recorded, the AC series sums per-task costs distributed proportionally to elapsed time, making CPI and cost metrics reflect real spend data; falls back to linear distribution of project-level `budgetSpent` when no per-task costs exist
- **Benchmark:** Primavera P6

### 1.4 Gantt Timescale Zoom, Resizable Splitter & Inline Grid Editing
- Five zoom levels: Day (32px/day), Week (10px/day), Month (3.2px/day), Quarter (1.2px/day), Year (0.27px/day)
- Two-tier timescale header (upper tier: coarser unit, lower tier: finer unit)
- Segmented zoom control in toolbar (D | W | M | Q | Y)
- Draggable splitter between task table and timeline (defaults to 45% of container width, persists per schedule)
- 13 columns in left panel: #, Task Name, Pred, Succ (read-only successor), Start, End, Duration, Work, %, Priority, Assigned (main person +N others), Status, Notes
- **Progress style per plan**: Percent (default) or Done / not done (a task is 0 or 100; phases still roll up) — common practice for weekly reporting (0/100 earned-value rule).
- **Default visible columns**: 6 essentials (Pred, Start, End, Duration, %, Status) plus always-visible # and Task Name; all others (Succ, Work, Priority, Assigned) hidden by default to keep Task Name readable without horizontal scroll pressure
- **Task Name is resizable** at 250px default (previously flex-only); all column resize handles show a visible dot indicator; double-click any handle to auto-fit; left panel uses `overflow-x: auto` for horizontal scrolling when columns are added
- Zoom and splitter width persist per schedule via localStorage
- **Inline grid editing** — click any cell to edit directly in the left panel (11 editable fields: name, predecessor, start, end, duration, est days, work effort hours, %, priority, assigned, status). Tab/Shift+Tab navigates across cells and rows. Duration edits auto-compute end date. Enter saves, Escape cancels, blur auto-saves, green flash confirms success. Input types match field: text, date picker, number, select dropdown, MS Project predecessor notation.
- **Cross-parent row drag reorder** — drag any task to any row position; tasks re-parent automatically to match the drop target (MSP-style free drag). Dropping on a summary task inserts as first child; dropping between tasks makes a sibling. Summary tasks move with their entire subtree. Cycle prevention blocks invalid drops. Sort order and parent changes are undoable.
- **Benchmark:** MS Project, Primavera P6 — matches P6/MS Project zoom + dual header + resizable splitter + inline cell editing + cross-parent drag reorder

### 1.5 Kanban Board View
- Toggle between Gantt / Kanban / Table views
- Columns by status (Pending, In Progress, Completed, Cancelled)
- Drag-and-drop cards between columns
- Card shows: task name, assignee, priority, due date, progress, subtask count badge, dependency count badge
- **Inline quick-add** per column — create tasks without opening a modal
- **Swimlane mode** — group by Assignee or Priority; persists in localStorage
- **Benchmark:** Monday.com, Jira, Asana — **matches** with swimlanes and inline quick-add

### 1.6 Resource Pool & Workload View
- Resource pool: list all team members with roles and capacity
- Assign resources to tasks with effort hours
- Workload heatmap: visual capacity per person per week — counts every booking (task % of capacity, Assigned to, hours bookings) across projects; the Gantt's Conflicts button flags bars from the same numbers (Sep 2026)
- Over-allocation detection and warnings
- **Assignment conflict detection**: Pre-flight capacity check on `POST /resources/assignments` — sums overlapping assignment hours and warns when exceeding resource capacity (advisory, non-blocking)
- Resource utilization percentage
- **Cost rollup**: Workload endpoint computes per-resource and per-project costs from `costRateHourly × allocated hours`. Workload heatmap displays Cost column per resource; Estimated Cost summary card shown when cost data is available; weekly cell tooltips include cost
- Paginated list endpoints (`?limit=&offset=`, max 200, default 50) on resources, projects, schedule tasks, sprints, and templates — shared `paginationSchema` with `PaginatedResponse<T>` format (data, total, page, pageSize, totalPages)
- Dedicated Resource Management page (`/resources`) with project selector, summary cards (including Estimated Cost), and eight tabs: Team (people list — **Add person**, **Add generic role**, edit, delete), Team Planner, Workload Heatmap (color-coded weekly utilization grid with cost column), Resource Histogram (SVG bar charts with 8h capacity line), Capacity Forecast (8-week bottleneck predictions; no AI — AI rebalancing ideas are on request from a project's Team tab), Trends, Calendar Templates, Requests
- **People and generic roles** (Oct 2026): every person has an email (placeholder `name@example.com` until the real one is known — never mailed); generic roles ("Generic Developer", six built in, PM can add more) stand in for unstaffed work, are never over-booked, and show as **unfilled demand** (people needed per week) on the project Team tab; **Replace…** hands a generic role's tasks to a real person in one undoable step, warning first about over-booking; Schedule Review R37 flags work starting within two weeks still on a generic role; inviting is a separate **Invite** button, never a side effect of saving
- **Team Planner (Oct 2026)** — people × weeks board across all of each person's projects; drag a task to another person or week, with a check before saving (both people's hours before → after, new dates, linked tasks that follow, project finish shift, planned cost at the new rate); one undoable History change; keyboard path via Enter. Benchmark: MS Project Team Planner, Float schedule, Smartsheet Resource Management.
- **Benchmark:** MS Project, Wrike, Asana (generic resources / placeholders: MS Project generic resources, Smartsheet Resource Management placeholders, Float unassigned roles)

### 1.6a Gantt Overallocation Warnings & Timeline strip
- **Overallocation warnings**: Toggle "Overalloc" button in Gantt toolbar; client-side detection of overlapping assignments per resource; amber 2px border + glow + "!" dot on flagged bars; count badge on toolbar button; legend entry
- **Timeline strip** (Oct 2026, replaced the minimap): whole project on one line above the Gantt — top-level phases, milestones with names and dates, today, and a box for the visible dates; click to jump, drag to scroll; Export → Timeline as image; off by default, remembered per browser
- **Benchmark:** MS Project (overallocation indicators), Microsoft Project (Timeline view)

### 1.6b Comments & Activity Feed
- Comment thread on each task
- Activity feed: auto-log all changes (status, assignee, dates, etc.)
- Timestamp and user attribution
- **Benchmark:** All top tools

### 1.7 Export Capabilities
- Export project summary report to PDF (browser print)
- Export project data to CSV
- Export project as MSPDI XML (compatible with MS Project and ProjectLibre)
  - Tasks with UID, Name, WBS, OutlineLevel, Start, Finish, Duration, Milestone, Summary, PercentComplete, PredecessorLinks
  - Resources extracted from assignedTo, Assignments linking tasks to resources
  - Dependency types: FS=1, FF=0, SS=2, SF=3; lag in tenths-of-minutes
  - Duration format: PT{days×8}H0M0S
- **Benchmark:** All top tools; MSPDI export matches MS Project, Primavera P6

---

## Priority 2: Competitive Differentiators

### 2.1 Auto-Scheduling Engine
- Move one task -> cascade all dependent tasks automatically
- Respect all four dependency types (FS, SS, FF, SF) and lag days across multiple predecessors
- Up to 20 predecessors per task; cascades compute the correct early start by taking the maximum constraint from all predecessors
- Remove individual dependencies or bulk-clear all dependencies in a schedule via API, AI agent, and MCP tools
- **Benchmark:** MS Project, Primavera P6

### 2.2 Workflow Automation Builder (DAG Engine)
- Declarative DAG-based workflow engine with DB persistence
- **Natural Language Builder:** "Generate with AI" input — describe automation in plain English, AI returns a structured DAG definition (nodes + edges) for preview and editing before save (`POST /api/v1/workflows/generate`)
- Node types: trigger, condition, action, approval gate, delay, agent
- Triggers: status_change, progress_threshold, date_passed, task_created, priority_change, assignment_change, dependency_change, budget_threshold, project_status_change, manual
- Event-driven: task create/update and project budget/status changes automatically fire matching workflows
- Conditions: field-based evaluation with operators (equals, greater_than, contains, etc.)
- Actions: update_field, log_activity, send_notification (real notifications via NotificationService), invoke_agent
- Agent nodes: invoke registered AI agent capabilities inline with retry logic and backoff
- Approval gates: pause execution until resumed via API/UI
- Multi-step workflows with branching (yes/no edges on conditions)
- Persistent execution history with per-node status tracking
- 15-minute overdue-task scanner triggers date_passed workflows automatically
- Cycle protection, graceful degradation, audit integration
- 5 DB tables: workflow_definitions, workflow_nodes, workflow_edges, workflow_executions, workflow_node_executions
- **Benchmark:** Monday.com, Wrike, Smartsheet (exceeds with DAG support + approval gates + agent nodes + NL builder)

### 2.3 Custom Dashboards
- Role-based dashboards (PM project list, Executive analytics)
- Executive view: portfolio charts, KPI cards, status summaries
- **On Track percentage** uses actual schedule variance (SPI) and budget variance instead of a progress-threshold heuristic, accurately reflecting project health
- Widget drag-to-reorder: drag handle (grip icon) on hover, blue ring drop indicator, order persisted in localStorage (separate from visibility toggles)
- Auto-refresh via WebSocket cache invalidation
- **Widget sizes** — each widget independently resizable to Full (12-col), Half (6-col), or Third (4-col) width; hover resize handle cycles sizes; F/H/T buttons in Customize dropdown; persisted in dashboard-preferences API; Reset Layout restores defaults including sizes
- **Benchmark:** Monday.com, Smartsheet

**Dashboard & Projects**
- **Dashboard** (`/dashboard`) — 4 KPI cards with a coloured top bar and number, and enriched drill-in pages (summary cards, trend badges, distribution bars, health sparklines + sub-scores). Portfolio Intelligence banner with trend context, AI Suggestions (confidence/risk/health badges on actions), Projects Table, Issues Trend, Milestones, Budget Watch (portfolio summary + burn-rate indicators), Sprint Velocity (delta % + commitment ratio), Activity Feed with filter pills and date grouping. Customizable via widget dropdown (includes opt-in Sprint Snapshot, Goals Progress, Team Workload with overallocation warnings).
- **Projects** (`/projects`) — Filterable card grid with health-based borders. Cards link to `/project/:id` for full Gantt/Kanban/Calendar/EVM detail.

### 2.4 Real-Time Collaboration
- Real-time task updates (WebSocket) with project-scoped broadcast (task events only reach clients viewing that project)
- Real-time presence indicators via shared `PresenceIndicator` component (`avatars` and `chip` variants, `role="status"`, `aria-live="polite"`, `motion-reduce:animate-none`)
- Presence is ephemeral (server in-memory), auto-cleans on disconnect, auto-rejoins on reconnect
- WebSocket `presence:join` requires project membership (admin/executive/pmo bypass); unauthorized join returns `presence:error`
- Per-user connection limit (5 connections per user, 2,000 global cap); ping/pong keepalive (30s/10s)
- Project-scoped query invalidation: task create/update/delete only invalidates queries for the affected schedule, not all cached task data
- **Benchmark:** Monday.com, Smartsheet

### 2.5 Calendar & Table Views
- **Calendar view** with three display modes: Month (default with drag-to-reschedule), Week (7-column with full task cards), Day (single-day detail view). Toggle via header buttons. Navigation arrows and Today button in all modes. Drag-to-reschedule preserves task duration.
- **Table view** with inline editing (spreadsheet-like), full feature parity with Gantt: right-click context menu (Insert Before/After, Edit, Indent, Outdent, Delete), Tab/Shift+Tab indent/outdent, Delete key with confirmation modal, undo/redo buttons and Ctrl+Z/Y support, bulk operations routed through undo history
- MS Project-style column picker: 23 columns across 4 groups (Standard, Scheduling/CPM, Baseline, Other)
- **Notes column** — maps to task description field, available in both Table view and Gantt left panel. Click any Notes cell to open a floating popup editor with a full textarea, Save/Cancel buttons, and auto-save on click-away. Hidden by default; toggle via column picker.
- **Resource auto-creation and linking on import** — CSV/Excel import automatically creates resource entries for any new assignee names found in the data and links each imported task to its resource ID (case-insensitive name match). Import result shows "X resources added." Pickers fall back to name matching for schedules imported before linking.
- **Schedule Review (Phase 1)** — deterministic, DCMA-style schedule quality check with 28 rules (missing logic, milestones with duration, dates outside the project window, status/progress contradictions, placeholder dates, unowned tasks, duration-field mismatches, hard constraints, float, baselines, over-allocation, spreadsheet leftovers, hygiene). Produces a reproducible Schedule Health Score (0–100) with bands from *Tracking sheet* to *Fit for control*. Runs automatically after every import and on demand from the Review toolbar button; findings panel with per-finding "Show rows" grid filter, row indicators, eight-run trend, and stored history (`schedule_reviews`). No AI in this phase — rules find, the model will propose fixes in a later phase.
- **Import leak fixes (Schedule Review Phase 2)** — the import now preserves the structure the source file already holds instead of scoring it away: predecessors from a CSV column or MS Project links (parsed and resolved by UID, WBS code or task name in a second pass, cycles rejected, unresolved refs reported), milestone flags (milestone column or zero-duration rows), an automatic "Imported baseline" when the file carries baseline/actual dates, hours-vs-days detection from the working-day span, and removal of legend rows and spreadsheet cell references. The import summary reports links made, baseline captured, duration re-interpretation, skipped rows and warnings.
- **Structural fix proposals (Schedule Review Phase 3)** — the review drafts the repair, not just the diagnosis. **Propose fixes** offers concrete structural changes (add finish-to-start links — including the next step after a task that feeds nothing — flag milestones, group tasks under a phase), each with a confidence and a plain-English reason; AI drafts them when available, deterministic rules otherwise (so every paid tier works). The PM ticks what to apply, a "Pre-review baseline" is captured, the fixes apply and the score re-computes, and a single **Undo** reverses the batch. Stored per schedule (`schedule_fix_proposals`), never executed autonomously, and dismissed proposals are remembered as negative examples.
- **Row number (#) column** — always visible, sequential numbering, cannot be toggled off
- **Multi-predecessor support** — up to 20 predecessors per task, each with its own type (FS/SS/FF/SF) and lag days, stored in a `task_dependencies` junction table
- **MS Project-style predecessor display** — comma-separated compact row-number notation (e.g. "3FS+2d,5SS,7") instead of full task names; same format used in CSV export
- **Dependency health badges** — colour-coded dots (green/yellow/red) per predecessor showing completion status. No other PM tool shows dependency health inline.
- **Inline predecessor editing** — click and type comma-separated row numbers with optional type and lag; validated with error feedback
- **Task form multi-predecessor UI** — add/remove dependency rows in the task modal, each with predecessor selector, type dropdown, and lag field
- **Server-side dependency validation** — single `validateDependency()` method enforces self-reference, circular, cross-schedule, existence, and 20-predecessor limit checks across API, UI, and AI tools. Orphan cleanup via `ON DELETE CASCADE` on task deletion.
- Column visibility persisted per schedule in localStorage
- CPM columns (Early Start, Late Finish, Total Float, etc.) auto-trigger critical path computation
- Baseline variance columns populate when comparison is active
- WBS auto-computed from task hierarchy
- Column sorting on all numeric and date fields
- Saved Views: name and store column+sort configurations per schedule, load/update/delete from dropdown
- **Table group-by** — group rows by Status, Priority, or Assignee with collapsible group headers
- **Table MPP-style empty rows** — 5-8 persistent empty rows at bottom (MS Project style); click Task Name cell and type, Enter creates task; continuation row numbers
- **Gantt MPP-style inline entry** — 3-6 persistent empty rows in the Gantt left panel; type a task name and press Enter to create inline; also shows Add Task button when schedule is empty
- **Gantt click-to-select then edit** — first click selects a row, second click enters inline edit (matches MS Project); Ctrl+click / Shift+click multi-select (like Excel); Tab/Shift+Tab indent/outdent works on single or multi-selected rows, as does right-click Indent / Outdent (Gantt and Table share one decision and say what moved, with Undo, or why nothing did; a status line shows which selected rows the keys will move; Esc clears the selection); Delete key shows a confirmation modal with exact count ("Delete N tasks?"); right-click on a multi-selected row shows "Delete N Tasks" in context menu — both paths use ConfirmModal, not browser `window.confirm()`
- **Table View arrow key navigation** — Arrow keys navigate between cells (focused cell gets a blue ring); Enter/F2 to edit, Escape to unfocus; click-to-select then click-to-edit pattern matches Gantt; cell-level Ctrl+C/V copies and pastes values between cells of the same field type
- **Copy/Paste rows** — in both Table View and Gantt Chart, when no cell is focused Ctrl+C copies selected/active task(s) and Ctrl+V pastes them as duplicates with "(copy)" suffix; uses `onDuplicateTasks` prop
- **Resource column in Table View (removed Nov 2026, merged into one Assigned To)** — the `ResourceQuickAssign` column (inline chip assignment, "+" dropdown, hover-remove) is now available in Table View via column picker, previously Gantt-only
- **Column auto-fit** — double-click any column resize handle in Table View or Gantt Chart to auto-fit width to content; canvas `measureText` measurement, capped at 400px
- **Successor column (Succ)** — available in both Gantt left panel and Table View; shows which tasks depend on the current task (inverse of Predecessor); same row-number + type + lag format as Pred (e.g. `5FS`, `3SS+2d`); hover tooltip shows successor task names; read-only (derived from `task_dependencies`); hidden by default, toggle via column picker; visibility syncs between Gantt and Table views
- **Undo/redo for delete** — delete operations (single or bulk) are fully undoable via Ctrl+Z; task data is captured before deletion so undo recreates tasks via the API; redo (Ctrl+Y / Ctrl+Shift+Z) re-deletes; stack holds 50 actions per session, resets on navigation; creating new tasks is not undoable
- **Cross-view filter bar** — search by name, filter by status/priority/assignee, CSV export of filtered tasks. Applies to all views (Gantt, Kanban, Calendar, Table).
- **Inline task insert (Gantt + Table)** — clicking the "+" row icon or right-click → Insert After opens an inline input row (green-tinted) below the target task instead of a modal; Enter creates, Tab creates + continues, Escape cancels; subtask-aware (inherits parent); Insert Before still uses modal
- **Row action icons (Gantt + Table)** — edit, insert-below (+), and delete icons on each row (hover to reveal); delete icon respects multi-select — deletes the full selection when multiple tasks are selected
- **Mobile schedule view** — view switcher (List/Kanban/Calendar) with swipe-to-complete gesture and tap-to-cycle status on task cards
- **Benchmark:** MS Project, Smartsheet, Monday.com — **exceeds MS Project** with multi-predecessor support, health badges, inline predecessor editing, calendar drag-to-reschedule, and mobile swipe gestures

### 2.6 Portfolio Dashboard
- Full portfolio dashboard with 6 KPI cards: Total Projects, Active, On Track, At Risk, Budget Allocated, Budget Spent
- Status filter pills to narrow the project card grid (All / Active / On Hold / Planning / Completed)
- Aggregate portfolio budget progress bar (allocated vs. spent)
- Per-project cards with health indicator, progress bar, task completion ratio, and budget utilization bar
- Dashboard / Timeline toggle preserving the original multi-project Gantt view
- Server-side aggregation via `/api/v1/reporting/portfolio` returning `budgetAllocated`, `budgetSpent`, `progressPercentage`, `totalTasks`, `completedTasks` per project
- **Portfolio Analytics** via `/api/v1/reporting/portfolio/analytics`: cross-project CPI/SPI comparison table with SVG sparkline trends (last 8 weeks), burndown trend sparklines per project (ideal vs. actual), and sortable project comparison matrix (health, CPI, SPI, budget %, progress, tasks). Redis-cached (5 min), bounded concurrency (5 projects in parallel), graceful fallbacks for missing data.
- **Benchmark:** Primavera P6, Smartsheet, Monday.com — **exceeds** with EVM-based portfolio analytics (CPI/SPI sparklines, cross-project comparison matrix) alongside budget KPI cards and per-project health cards

### 2.7 Advanced Security
- Role-based access control (5 active roles: admin, project_manager, team_member, viewer, executive; 9 legacy roles retained for backward compatibility) with project member roles (owner, manager, editor, viewer)
- Two-layer authorization: `requireScope` (read/write/admin) gates action type; `requireProjectAccess` (owner/manager/editor/viewer) gates project membership. Delete operations on project entities require `write` scope (not admin), keeping admin scope reserved for system-level operations (kill switches, agent policies, feedback)
- MCP tool permission matrix: 83 tools filtered by user role at registration time (agents only see permitted tools)
- **Force change password** — admin-flaggable `must_change_password` gate that redirects users to a Change Password page on login and blocks all API calls (403) until the password is changed; auto-set for invite-created accounts
- Append-only chained audit ledger with API search, filter, and pagination
- Data encryption at rest and in transit
- Per-tier AI token budget enforcement (`AIBudgetService`) — tier-aware limits (Trial: 50K — ~10 AI questions to explore Mjuzi, Consultant Basic: 0 — no AI but includes resources/reports/workflows, Consultant Pro: 500K, SME: 1.5M, Enterprise: 5M), per-user admin overrides, purchasable token top-ups (500K/$10, FIFO consumption, no expiry), graceful degradation on exhaustion (HTTP 429 with reset date, non-AI features unaffected), `GET /api/v1/ai/budget` usage endpoint, automatic enforcement before every AI call, proactive 80% threshold warning notification (daily-deduped)
- **Admin AI Usage page** — 3-tab dashboard: AI Costs (per-user token/cost breakdown), Agent Costs (per-agent input/output token breakdown with cost and avg tokens/call from `agent_cost_ledger`), Usage Analytics (agent run patterns, feature usage, chat stats). All tabs support period filtering (7d/30d/90d/all).
- Zod validation on 24 route files covering all critical API inputs
- **Benchmark:** Enterprise tools

---

## Priority 3: AI Moat (What Nobody Else Has)

### 3.1 AI Auto-Rescheduling
- Detect delays automatically
- AI proposes new schedule minimizing total project impact
- One-click accept or modify AI suggestion

### 3.2 Predictive Resource Optimizer
- AI predicts resource bottlenecks up to 8 weeks ahead (configurable)
- Suggests team rebalancing before burnout occurs
- Skill-based matching for task assignment
- Capacity forecasting

### 3.3 Natural Language Queries with Charts
- "Which projects are at risk of missing Q3 deadline?" -> instant answer with chart
- "Show me resource utilization for last month" -> auto-generated visualization
- "Compare Project A vs Project B" -> side-by-side analysis
- Deep integration with all project data
- **SVG chart rendering** — Query results use the extracted `DynamicChart` component (bar, line, pie, horizontal-bar) with an adapter that converts the AI's Chart.js-style schema to the flat `ChartDatum[]` format, supporting multi-dataset grouping and automatic color assignment
- Charts rendered via extracted `DynamicChart` SVG component with automatic axis scaling and color coding

### 3.4 Meeting Intelligence Hub
- Single-page flow at `/meetings` (sidebar: **Intelligence**, Brain icon) — no tabs
- **Three input modes:** Paste (with voice recording toggle), Upload (drag-and-drop `.txt`/`.vtt`/`.srt`) and **From Teams** (Oct 2026): pick one of your Teams meetings, Kovarti reads Teams' own transcript, matches speakers to project members (remembered per company), and every action, decision and risk shows who said it and when. No bot joins the call.
- **Meeting Coach** (Oct 2026): a Chair's card teaches the team to call out actions, risks, issues, decisions and dependencies in the meeting; results separate **called out** (trusted, ticked, owner and working-day due date taken from what was said, gaps like "two Toms" or "no date said" flagged) from **AI spotted** (unticked); PM-only Add to RAID with duplicates skipped; a scorecard with tips and a called-out trend per project
- Auto-detects transcript format, extracts speaker attribution and timestamps
- Optional meeting title field for labeling analyses
- **Import Meeting** button — `SyncExternalMeetingModal` for importing meetings from Read.ai, Otter.ai, or any external platform (title, date, duration, location, attendees, summary, action items with auto-parsed "Name: Description" assignee format)
- AI extracts **5 categories**: Action Items (with assignees and due dates), Decisions, Risks, Issues, Dependencies
- Auto-creates/updates tasks in the schedule via **Apply Changes**
- **Send to RAID** — `MeetingToRaidModal` with per-item checkboxes, inline title editing, severity/category dropdowns, duplicate detection pre-check (`check-raid-duplicates`), and `source: 'meeting'` tagging on import
- **Send Minutes** — email formatted HTML minutes (summary, action items table, decisions list) to any recipients
- **Analysis History table** — searchable/filterable list of past analyses; expandable rows; per-row Send to RAID for re-import

### 3.4.3 Send to RAID (Meeting-to-RAID Bridge)
- AI analysis extracts **5 categories**: Risks, Issues, Action Items, Decisions, and Dependencies (Issues and Dependencies stored in dedicated columns on `meeting_analyses` via migration `101_meeting_analysis_raid.sql`)
- **Send to RAID** button in the result panel after any analysis
- `MeetingToRaidModal` groups items by RAID type with checkboxes for selective import
- Inline title editing, severity dropdown (critical/high/medium/low), category dropdown per item
- **Duplicate detection** — `POST /api/v1/meeting-intelligence/:analysisId/check-raid-duplicates` runs before the modal opens and highlights probable matches against existing open RAID records
- All imported records tagged `source: 'meeting'` (new enum value added to RAID source via migration `T025_raid_meeting_source.sql`)
- `meetingToRaidMapper.ts` utility handles type/severity/category defaults for each meeting item shape
- **Benchmark:** Jira (meeting-to-issue bridge), Confluence AI (action tracking) — exceeds both with per-item curation, duplicate awareness, full RAIDAD type coverage (all 6 types including Assumptions and Dependencies), and history re-import

### 3.4.4 Email Digest Enhancement
- **3 new digest sections** added to the daily/weekly digest email:
  - **Overdue actions (RAID)** — overdue RAID actions the recipient owns, with their project (meeting actions included; Oct 2026)
  - **Upcoming Meetings** — meetings within the next 3 days
  - **Active Sprint Summary** — current sprint name, task completion count and %, with a progress bar in the email
- **User-configurable send hour** (0–23 UTC) stored per user; the DigestService cron respects each user's preferred hour instead of sending all digests at a fixed 7 AM
- **7 section toggles** in Settings > Notifications: Overdue Tasks, Upcoming Deadlines, Overdue actions (RAID), Upcoming Meetings, Sprint Status, Recent Changes, Unread Notifications
- **Color-coded email template**: red (overdue), amber (deadlines), purple (action items), blue (meetings), green (sprints), cyan (activity)
- **Benchmark:** Asana, Monday.com (digest customization), Wrike (color-coded summaries)

### 3.5 AI Lessons Learned Engine
- Learns from every completed project
- Pattern recognition across project types; patterns persisted in `lesson_patterns` DB table (survive restarts)
- Auto-suggests risk mitigations from past projects — **approved lessons only**, preventing unvetted content from influencing guidance
- Knowledge base that grows smarter
- Full CRUD on the Lessons Learned page: edit opens the lesson modal pre-filled; delete presents a styled confirmation modal before removing the record
- "Load More" pagination on the Lessons Learned page for incremental loading of large knowledge bases
- **Dashboard Widget**: "Lessons & Insights" widget in the AI group (opt-in via Customize) — shows trending patterns and recent lessons at a glance
- **Project Closeout Prompt**: changing a project status to "completed" triggers a modal to extract lessons via AI analysis; extraction prompt enriched with project RAID log (risks + issues)
- **Risk Creation — Similar Lessons**: collapsible panel in RiskFormModal surfaces relevant historical lessons once the title reaches 10+ characters
- **Project Kickoff — Relevant Lessons**: dismissible banner on the Overview tab of "planning" projects shows lessons from similar project types/categories
- **Lifecycle workflow** (PMBOK 7 / PRINCE2 / ISO 21500 / OPM3 aligned): draft → reviewed → approved → archived; color-coded status badges in the UI
- **Contributor tracking**: `source_type` field distinguishes manual, ai_extracted, agent, and seeded lessons; source icons in the UI
- **Effectiveness tracking**: `applied_count` increments on adoption; `effectiveness_rating` (0–100) for team-rated impact measurement
- **Tags**: flexible JSON taxonomy for cross-project categorization and filtering
- **Approve/Archive actions**: one-click buttons on lesson cards for managers to advance the review workflow
- **Status filter**: filter the Lessons Learned page by draft / reviewed / approved / archived
- **Severity classification**: `low / medium / high / critical` field with color-coded badges; set manually or AI-extracted at closeout
- **Root cause field**: freeform TEXT field capturing underlying causality, displayed on lesson cards and AI-populated during extraction
- **Elevation workflow**: lessons can be elevated (flagged high-priority); elevated lessons rank first in `findRelevantLessons()` results; toggled via Elevate button on lesson cards
- **PMO Report**: collapsible section on the Lessons Learned page aggregating elevated and high/critical lessons across all projects for portfolio-level review
- **Sprint Planning surfacing**: LessonsPanel (collapsible amber panel) in Sprint Planning shows schedule-category lessons before sprint commitment
- **Retrospective Board surfacing**: LessonsPanel on Retrospective Board shows quality-category lessons to ground retrospective discussions in organizational history
- **New API endpoints**: `PATCH /lessons-learned/:id/elevate` (toggle elevation), `GET /lessons-learned/report` (PMO report)

### 3.6 Monte Carlo Simulation
- Probabilistic schedule modeling
- P50, P80, P90 completion date predictions
- Risk-adjusted cost forecasting
- Confidence intervals on all predictions
- Visual tornado diagrams for sensitivity analysis
- **Trial runs the real simulation** (October 2026): trial users simulate their own schedule; only when the schedule has no tasks yet is a labelled example returned (`sample: true`, amber "Example — not your project's data" note); paid users with no tasks get the normal "add tasks" answer

### 3.7 AI-Powered Earned Value Forecasting
- Predict future CPI/SPI trends
- Early warning for projects trending toward overrun
- AI suggests corrective actions with estimated impact; actions are schedule-aware — referencing specific task names, budget figures, and blockers (e.g., "Task 'Foundation Pour' is $12K over budget — negotiate fixed-price change order") via `buildScheduleAnalysis()` in `EVMForecastService`
- Compare AI forecast vs traditional EAC formulas
- Dedicated EVM Dashboard page (`/evm`) with 8 KPI cards, 4 forecast cards (with warning borders), CPI/SPI trend line chart, early warnings panel, forecast comparison table, and AI predictions section (confidence range, overrun probability, corrective actions with priority badges)
- **CV & SV variance cards**: Cost Variance (EV−AC) and Schedule Variance (EV−PV) added to the KPI row, color-coded green (favorable) or red (unfavorable), each with the same four-section hover tooltip (definition, formula with live values, health bands, dynamic guidance)
- **Narrative summary panel**: plain-English paragraph covering both cost and schedule performance — "The project is X% complete with Y% of budget spent. It is [schedule status] and [cost status]. [Forecast sentence including predicted outcome]." Covers % complete vs planned progress, budget performance (CPI), and projected project outcome. On Track / Needs Attention / At Risk badge and % Complete vs % Spent comparison bar (blue = complete, green/red = spent). AI prompt version 1.3.0. **Verified facts injection**: server pre-computes percentComplete (EV/BAC), percentPlanned (PV/BAC), scheduleStatus, budgetStatus, percentBudgetSpent (AC/BAC), schedule outlook, and forecast outcome; these are injected into the prompt as authoritative values that the AI writes prose around — guaranteeing narrative numbers and status labels match the actual dashboard metrics exactly.
- **Period-over-period deltas**: CPI and SPI cards display the week-over-week change inline (e.g., "+0.03" green / "−0.05" red) so performance trends are immediately visible without navigating to the trend chart
- **Contextual metric tooltips**: hover any of the 12 EVM metric cards (CPI, SPI, CV, SV, EV, PV, AC, BAC, EAC, ETC, VAC, TCPI) to see a four-part tooltip — plain-English definition, formula with live calculated values, green/amber/red health bands, and dynamic guidance that changes based on current metric health. Also applied to the CPI, SPI, and TCPI cards on the Project Detail EVM panel.
- Full dark mode across EVM trend chart (class-based SVG), forecast dashboard, and severity badges
- **Trial gets the real dashboard** (October 2026): trial users see EVM and AI predictions for their own projects; example figures (`sample: true`, amber "Example — not your project's data" note, no AI predictions) only when the project has no tasks yet
- **CPI/SPI gauge dials**: semicircular gauge visualization on CPI and SPI cards with needle and red/amber/green bands (0–0.9 red, 0.9–1.0 amber, 1.0+ green, scale 0–2.0)
- **Forecast comparison bar chart**: horizontal bars for each EAC method with a dashed BAC reference line; bars exceeding BAC are red, under BAC are green — displayed above the forecast comparison table
- **S-Curve on EVM Dashboard**: cumulative PV/EV/AC S-Curve chart (reuses existing `SCurveChart` component) now shown on the `/evm` dashboard alongside trend chart; `sCurveData` included in the EVM forecast API response
- **EVM PDF export**: "Export PDF" button captures the full dashboard (narrative, KPIs with gauges, S-curve, trend chart, warnings, forecast comparison, AI predictions) as A3 landscape PDF (the browser's own picture of the dashboard, laid on pages by `html2pdf.js`; Dec 2026: the old capture cut off percent labels and gauges). A dark screen gives a dark PDF
- **What-If Scenario Simulator**: collapsible section with Target CPI (0.5–1.5) and Budget Adjustment (±30–50% BAC) sliders; real-time EAC/ETC/VAC/TCPI recalculation with current-vs-simulated deltas; reset to actuals; no data persisted
- **What-If Scenario Modeling panel** (`/scenarios`): project selector dropdown; 5 quick-preset buttons (Cut budget 20%, Add 30 days, Lose 2 team members, Increase scope 25%, Compress timeline 2 weeks); free-text scenario description; **interactive slider panel** with 4 always-visible range sliders (Budget %, Days +/-, Workers +/-, Scope %) with synced number inputs, per-slider reset, and Reset All button; **live impact preview** (2×2 grid): risk gauge (semi-circle arc with green/amber/red zones + baseline needle), timeline bar, budget bar, resource dots (blue retained, green gained, red faded lost); **sensitivity chart** (SVG line chart showing risk score across full parameter range, tab-switchable between Budget/Days/Workers/Scope, current value marked with dashed line + dot); client-side deterministic calculation using server-provided coefficients via `GET /scenarios/baseline/:projectId` — zero network latency on slider drag; "Enhance with AI" button for full Claude analysis with affected tasks, risks, and recommendations; pin up to 3 results for side-by-side comparison table; scenario history panel with mini impact summaries, pin-to-compare, and delete; cross-link buttons to Monte Carlo and Schedule Scenarios; project-type-aware risk coefficients (construction/IT/consulting); actual worker counts from task_assignments; persistent storage (T027 migration); trial users run it on their real project (a labelled example only when the project has no tasks yet)
- **Variance Breakdown (Pareto)**: per-task CV/SV via `GET /evm-forecast/:projectId/task-variances`; horizontal bar chart of top 10 tasks by absolute cost variance (green under budget, red over budget); compact detail table with budget, actual, CV, SV, progress %
- **Earned Schedule (ES) Metrics**: client-side ES, AT, SV(t), SPI(t) computed from S-curve data; time-based schedule variance that remains meaningful near project end (unlike SV($)); plain-English interpretation
- **TCPI Dual Target Analysis**: side-by-side TCPI for BAC vs EAC targets; color-coded green (<1.05) / amber (1.05–1.2) / red (>1.2); rebaseline callout when BAC-based TCPI is unrealistic but EAC-based is achievable
- **Trend crossover annotations**: small triangle markers on the CPI/SPI trend chart at every point where a metric crosses the 1.0 baseline; green = crossed above, red = crossed below; browser tooltip shows metric and date
- **Period | Cumulative trend toggle**: header toggle switches the trend chart between weekly period CPI/SPI values and running cumulative CPI (EV/AC) / SPI (EV/PV) derived from S-curve data; separates short-term volatility from project-to-date trajectory
- **Configurable threshold lines**: ⚙ gear icon in trend chart header exposes four editable thresholds (CPI Amber/Red, SPI Amber/Red; defaults 0.95/0.85); rendered as dashed reference lines on the chart; persisted in localStorage
- **Management Reserve (MR) tracking**: MR input in the Forecast Comparison header adds a purple "BAC+MR" reference line to the forecast bar chart; summary row in the forecast table shows MR amount and worst-case headroom; persisted in localStorage per project
- **Agile EVM support**: projects with `methodology = 'agile'` compute PV/EV from sprint story points instead of task durations. `SCurveService.computeAgileScurve()` converts points to dollars via `budgetPerPoint = BAC / totalBacklogPoints`. PV steps by sprint end date (committed points), EV by completed points. All downstream metrics (CPI, SPI, EAC, warnings, AI) work identically. Dashboard shows an Agile EVM section with velocity trend chart, active sprint burndown, and sprint context stats (avg velocity, backlog completion %). Falls back to duration-based if no sprint data exists.
- **Budget Tab**: donut chart (SVG category breakdown), semi-circle health gauge, sortable expense table, search + category filter, cumulative spend line, CSV export, mobile card layout

### 3.8 Agent Activity Log
- Per-project log of the three rule-based checks (Auto-Reschedule delay detection, Budget, Monte Carlo) — no AI. The Meeting agent was retired in October 2026
- The nightly run is **switched off** (`AGENT_ENABLED` unset); **Run AI Analysis** on the tab runs the three checks for the project on demand — despite its name it makes no AI call
- Every run records its decision: alert created, skipped (with reason), or error
- Structured details include thresholds, metrics, and context for each decision
- Filterable by agent, paginated API and UI
- "Agent Activity" tab on project detail page
- Full transparency into why alerts were or weren't created

### 3.9 Document Intelligence
- Upload project documents (PDF, DOCX, DOC, TXT, CSV, MD) via drag-and-drop or file picker
- **AI only when asked:** upload and storage sync just store a document; **Analyse with AI** (project Manager/Owner) classifies document type and project phase
- Extracts decisions, risks, issues, action items, key dates
- Generates executive summary and keyword tags
- Links document content to existing project tasks, risks, and milestones
- Semantic search across all project documents using vector embeddings
- **Findability features:** Short description field, custom folders, pin/favourite, prominent search
- Pinned documents always sort to top; folder filter and search cover filename, description, and AI summary
- Detail panel with editable description and folder, all AI insights, and entity links
- **Analyse again with AI** re-runs the analysis on any document
- **Multi-provider BYOS connectors (OneDrive, SharePoint, Google Drive, Dropbox; on the free trial too, with Pro's limits):** true Bring Your Own Storage — files never stored in Kovarti, only metadata + AI insights + embeddings (~10KB/doc)
- Provider picker modal with per-provider OAuth flows, SharePoint site URL step, OneDrive shared folder link support, folder-specific sync
- **OneDrive shared folder links:** connect folders shared by coworkers via OneDrive sharing URLs — resolved via Microsoft Graph Shares API to browsable drive locations
- OAuth 2.0 + PKCE (where supported), tokens encrypted at rest (AES-256-GCM)
- Temp download → AI process → delete temp file; downloads proxied live from provider on demand
- Tier-gated: Pro (100 docs), SME (500 docs), Enterprise (unlimited). Trial/Basic cannot connect.
- Automatic sync every 15 min (configurable), adapter registry dispatches to correct provider API
- Sync status chips with pause/resume, manual sync, and disconnect controls

---

## Priority 4: Production Polish (Make It Shippable)

### 4.1 Notification System
- In-app notification center with unread badge
- Full-page Notifications Center (`/notifications`) with severity summary cards (Critical/High/Medium/Low), type and severity filters, full notification list with severity color bars, type icons, project names, and mark-read controls
- Individual mark-as-read persists to the server via API so read state survives page refreshes
- "Load More" pagination on the Notifications Center page for incremental loading of large notification lists
- Accessible from sidebar ("Notifications" under Workspace) and "View all alerts" in bell dropdown
- Email alerts for assignments, deadlines, status changes
- Configurable notification preferences per user
- **Web Push Notifications** — VAPID-based browser push via `web-push` library; delivers native OS notifications even when the app tab is closed; service worker push event handler with click-to-navigate; auto-cleanup of stale subscriptions; toggle in Settings > Notifications
- @mention notifications from comments
- **Actionable notifications** — notifications can carry `suggestedActions` (array of `{toolName, params, label}`), rendered as inline `AlertActionButton` components in the notification bell dropdown. One-click execution of suggested remediation actions (e.g., reschedule task, acknowledge risk) directly from the notification without navigating away
- **Benchmark:** All top tools

### 4.2 File Attachments & Documents
- Upload files to tasks and projects
- File preview (images, PDFs, documents)
- Version history on attachments
- Drag-and-drop upload
- **Benchmark:** Monday.com, Wrike, Asana

### 4.3 Time Tracking & Timesheets
- Log hours against tasks
- Weekly timesheet view per resource with inline **"Log Time"** form (project/schedule/task dropdowns, date, hours, description) — create entries without leaving the page
- Actual vs estimated hours comparison
- Time-based cost calculations
- **Timesheet Approval Workflow** — formal draft → submitted → approved/rejected lifecycle; submissions at week + project granularity; manager approval panel with Approve/Reject (reason required); rejection reverts entries to draft for correction and resubmission; recall before review; lock icon and status badges (gray/blue/green/red) on TimesheetGrid; mutation guard returns 409 on edits to non-draft entries; role-gated (managers/owners only); notifications for submitted/approved/rejected events; migration T019
- **AI Time Module** — Phase 1: anomaly detection (excessive hours, duplicates, weekend work, over-estimate, missing hours) with severity-coded alerts; daily compliance cron (16:00 weekdays) with escalation to managers after 3+ missed days; weekly review packs (Friday 17:00) with hours-by-user, anomaly counts, compliance %, over-budget tasks; automation events for time_entry CRUD and timesheet submission. Phase 2: burndown forecast (SVG chart with ideal/actual/projected lines, burn rate, projected finish date); trend analysis (weekly bar+line chart, rolling 4-week avg, velocity trend, delta badges); team utilization heatmap (CSS grid, color-coded cells, date range picker); auto-categorization (meeting/admin/productive pills + filter); AI smart time suggestions (pre-fill log form from patterns, Sparkles badge); AI anomaly explanations (root cause + suggested actions inline); AI weekly review narrative (2-3 sentence summary in blue callout); AI utilization coaching (Monday 09:00 cron, personalized tips for under/over-utilized members, Redis dedup, capped at 20/run). All AI features gracefully fall back when AI_ENABLED=false
- **Benchmark:** MS Project, Wrike, Smartsheet

### 4.4 Project Templates
- Save project structure as reusable template
- Template library with categories
- One-click project creation from template
- Include tasks, dependencies, roles, and milestones
- **AI inbox — agents do the legwork, you stay in control** (October 2026): every Friday the Weekly review agent turns each project's problems into ready-made fixes (move the late chain, rebalance an overloaded person to a same-role colleague with room, link unlinked tasks, add a mitigation action, draft reminder emails); the PM accepts, edits or rejects each one with a reason, and every accepted change has Undo. Nothing changes or is sent without the PM.
- **33 built-in templates** (October 2026): 14 project templates, 4 consulting engagements and 15 everyday IT templates (mobile app, website, software selection, BI, security readiness, training, Dynamics and Microsoft 365 migrations, server, backup & DR, devices, network, new office, CRM, AI pilot) — each with sign-off milestones and starter risks/assumptions/actions the PM reviews before creating, and placeholder roles per template (structural engineer, surveyor, cloud engineer…) that its tasks are assigned to, added to My resources when the company lacks them
- **Template Marketplace** — closed for now (October 2026): hidden while empty and publishing refused until Kovarti reviews shared templates; templates a company saves are visible only to that company
- **Benchmark:** Monday.com, Asana, Smartsheet

### 4.5 Custom Fields
- User-defined fields on tasks and projects (text, number, date, dropdown, checkbox)
- Custom field filtering and sorting
- Custom fields visible in all views (Gantt, Kanban, Table)
- **Benchmark:** Monday.com, Jira, Asana

### 4.6 Network Diagram View
- Dependency graph visualization (PERT/precedence diagram)
- Interactive node layout with zoom/pan
- Critical path highlighting on network view
- **Benchmark:** Primavera P6, MS Project

### 4.7 Burndown/Burnup Charts
- Sprint burndown chart (remaining work vs time)
- Burnup chart (completed work + scope changes)
- Velocity tracking across sprints
- **Benchmark:** Jira, Azure DevOps

### 4.8 Guided Onboarding & First-Run Experience
- **Get started card on the dashboard** (Oct 2026, replaced the setup wizards): first login goes to work, not a form — up to four steps in order (Invite your people on the Team plan, with Free / Paid seat and the bill shown before sending; Create your first project; Choose who's on it; Build the plan), each ticking itself from real data, beside an optional "Finish your profile" list (name/company, phone, role, time zone); invited people only confirm their name, then go to their project
- **Clear sign-in messages** (Oct 2026): "There's no Kovarti account for this email" → Create one; "That password isn't right" → Reset it — same rate limit and human check as before
- **One tab carries on after confirming the email** (Oct 2026): the other open tab says "You're confirmed" instead of duplicating the screen
- **Starter template seeding** — 6 project templates (Software Development, Construction Project, Marketing Campaign, Product Launch, IT Infrastructure, Event Planning) are automatically seeded into every new tenant's library during provisioning; idempotent and non-fatal
- **Abandoned Stripe checkout detection** — if a user starts a paid-tier checkout and returns without completing it, a dismissible recovery banner prompts them to resume where they left off
- **Dashboard as default landing page** — authenticated users land on the Dashboard with the Morning Briefing widget, a 4-quadrant collapsible panel: **On Fire** (overdue tasks, critical/high risks — each a clickable row linking to the project's schedule or RAID tab), **Pending Approvals** (CRs, agent proposals — hidden for viewers), **Due Soon** (tasks due today/this week, upcoming milestones), and **RAID Watch** (blocked tasks, overdue action items, open issues). All items display the project name and link directly to the relevant project tab. Flashes amber on first daily visit (24h cooldown). Laid out 2×2 (September 2026): each box heading shows a count, On Fire is split into separate Overdue tasks and Risks sections (4 each), and every item is two lines — full name plus a coloured status tag, then project code · name · row · owner (owner for manager roles). Max 6 items per box with "+N more" overflow
- **Registration form hardening** — submit button disabled until Terms of Service is accepted and both password fields match; invite-flow registration shows contextual "join this organisation" text instead of generic copy
- **Benchmark:** Notion, Linear, Asana (all ship opinionated first-run flows)

---

## Priority 5: Market Advantage (Win Enterprise Deals)

### 5.1 External Integrations
- **Slack integration** — COMPLETE
  - Event notifications via `SlackEventDispatcher` (fire-and-forget, project-scoped): 11 event types including task_assigned, deadline_approaching, budget_alert, meeting_followup, member_added, and more
  - Dedicated Block Kit builders for budget_alert, deadline_approaching, task_assigned, member_added, meeting_followup, and a generic notification fallback
  - `/kovarti status <project>` slash command for real-time project status
  - Interactive Approve/Reject buttons for agent proposals
  - `POST /api/v1/slack/send` — send ad-hoc messages to a project's Slack channels from agents or workflows
  - IntegrationConfigModal with project selector dropdown and 11-event-type filter checkboxes
  - Per-category Slack toggle in user notification preferences (alongside In-App and Email)
  - HMAC-SHA256 signature verification (Slack signing secret)
  - Bot token support for interactive messages
  - 3 MCP tools: `send-slack-message`, `test-slack-connection`, `list-slack-channels`
  - **OAuth Install Flow** — one-click "Install to Slack" button initiates Slack OAuth v2 flow; auto-stores bot token; channel picker for post-install configuration; `GET /slack/install`, `GET /slack/callback`, `GET /slack/channels` endpoints
- **Google Calendar integration** — COMPLETE
  - Bi-directional sync: task deadlines → calendar events, event moves → task date updates
  - OAuth2 connect flow with calendar selector and sync direction (push/pull/both)
  - Incremental sync via Google `syncToken` (delta updates only)
  - Automatic background sync every 15 minutes via cron
  - Manual sync trigger and per-task link/unlink
  - 8 API endpoints: connect, callback, calendars, sync, link-task, unlink-task, settings, disconnect
- **Guest Collaborator Role** — COMPLETE
  - Authenticated external access for clients/contractors/auditors without consuming a paid seat
  - Per-project granular permissions: comment, update assigned tasks, view budget, view risks, upload files
  - Optional expiry date with automatic rejection at auth time
  - Guest invite flow via Settings > Team with email + project + permissions
  - Sidebar and route restrictions: no org settings, billing, team management, or project creation
  - Guest management API: invite, list, update permissions, revoke
- Microsoft Teams integration
- Jira two-way sync
- GitHub/GitLab commit linking
- Email webhook triggers
- **Benchmark:** Monday.com, Asana, Wrike

### 5.2 Client/Stakeholder Portal
- Read-only external view for clients with computed progress percentage
- Branded portal with project status, budget summary, and timeline
- Milestone timeline — vertical timeline with color-coded status indicators
- Recent activity feed — last 10 completed tasks with relative timestamps
- Comment/feedback from external stakeholders with dark mode support
- Permission-controlled sections (budget, milestones, activity, comments)
- **Benchmark:** Wrike, Smartsheet

### 5.3 Approval Workflows & Change Requests
- Formal change request submission with validated category (scope/schedule/budget/resource/other) and priority (low/medium/high/urgent) enums
- Multi-level approval chains with role-based step authorization (step-level approverRole enforcement, admin bypass)
- Impact analysis before approval (impact summary field, category classification)
- Audit trail of all approvals/rejections/returns with user names, step metadata, and comments
- Status lifecycle: draft → pending → in_review → approved | rejected | withdrawn
- Rejected CRs can be edited and re-submitted without creating a new request
- In-app notifications to CR requester on approve/reject/return actions
- Email notifications to CR requester on approve/reject/return (fire-and-forget, respects user preference)
- CR Dashboard Widget: status summary (pending/approved/rejected counts), top 5 pending CRs with project name and days waiting (opt-in via Customize)
- Webhook events for all CR lifecycle events (created, approved, rejected, returned, withdrawn)
- Project-scoped authorization on all endpoints (detail, action, submit, withdraw)
- Orphan protection: workflows cannot be deleted while active CRs reference them
- Filtering by status and priority, sortable list (created_at, priority, status, title)
- Status report integration: active CRs (last 90 days, non-withdrawn) auto-populate the Change Control section
- User name enrichment via JOIN queries (requestedByName, actedByName)
- Action normalization: accepts both present-tense (approve) and past-tense (approved) values
- **Benchmark:** Primavera P6, enterprise tools

### 5.4 Resource Leveling
- Automatic over-allocation resolution
- Level within slack / extend project options
- Priority-based resource conflict resolution
- Before/after comparison view
- **Benchmark:** MS Project, Primavera P6

### 5.5 Sprint Planning / Agile Mode
- **Methodology-aware projects** -- Waterfall, Agile, or Hybrid methodology per project. Controls default view (Gantt vs Kanban), tab ordering (Sprints promoted for Agile/Hybrid), readiness bar steps, and context cards (velocity/sprint progress for Agile).
- Scrum board with sprint cycles, WIP limits per column, and assignee swimlane toggle
- Backlog grooming with inline search/filter (text + priority dropdown) in planning panel
- Story points and velocity tracking with sparkline trend visualization (last 6 sprints)
- Sprint list sorting (status-first, date, name) with velocity sparkline in header
- Sprint tab header: active sprint progress bar, "Day X of Y" indicator with mini progress bar
- Deterministic assignee avatars (8-color hash palette) on board cards
- Interactive burndown chart with today marker, hover tooltips, and summary stat tiles
- Full dark mode across all sprint views (list, planning, board, burndown, burnup, flow, metrics, capacity, standup, retro, definitions)
- Mobile-responsive layouts with flex-wrap, condensed labels, and touch-friendly card sizing
- Sprint retrospective summaries (AI-generated)
- **Task Types** — Story/Bug/Task/Epic type selector per task; color-coded badges (blue/red/grey/purple) across Gantt, Sprint Board, Kanban Board, and Backlog
- **Acceptance Criteria** — markdown checkbox syntax (`- [ ] criterion`) on tasks; completion count badge on Sprint Board cards and Task Form
- **Epics** — group stories/tasks under epics; Epic dropdown in Task Form; Backlog "Group by Epic" toggle; `GET /:scheduleId/epics` endpoint with progress rollup
- **Custom Workflow Statuses** — 7 statuses (pending/in_progress/in_review/testing/completed/blocked/cancelled); Sprint Board 5 columns + badge overlay for blocked/cancelled; Kanban Board 7 columns; color-coded across all views
- **Burnup Chart** — scope (blue) and completed (green) lines with remaining work area; "burnup" tab in Sprint view switcher; summary stat tiles
- **Flow Metrics** — Lead Time (created→done) and Cycle Time (started→done) with avg/median stats and distribution histogram; "metrics" tab; `GET /:scheduleId/flow-metrics` endpoint
- **Standup Logging** — Daily standup entries per user per sprint (yesterday/today/blockers); date picker with prev/next navigation; team view of all entries for the day; blockers auto-create RAID issues (source: 'standup'); PM notification on submission; full CRUD API on `/sprints/:id/standups`
- **Retrospective Board** — 3-column board (Went Well/To Improve/Action Items) with color coding; inline add/delete; one-vote-per-user voting system; AI Seed generates items from sprint data via Claude (marked with "AI" badge); convert action items to backlog tasks; full API on `/sprints/:id/retro` with vote/unvote/seed/convert endpoints
- **Definition of Ready/Done (DoR/DoD)** — Project-level ordered criteria templates (managers only); suggested defaults; per-task checklist initialization from templates; checkbox UI for tracking in Sprint Board, Backlog, and the **Gantt/Schedule task form modal** (`TaskFormModal`); DoR badge in Backlog (green check/amber warning); DoD progress fraction on Sprint Board cards; bulk readiness API for efficient rendering; API on `/sprints/definitions/:projectId`
- **Benchmark:** Jira, Azure DevOps, Monday.com

### 5.6 Reports & Report Builder
- **Category-based Reports page** with persistent project selector and 5 collapsible sections: Project Status, Schedule & Risk, Resources, Budget & Cost, AI Analysis
- **19 report types** — 6 AI-powered reports (Status Report, RAID Report, Strategic Risk Scan, Budget Forecast, Risk Assessment, Resource Utilization) + 13 instant data-driven reports (Milestone Report, Critical Tasks, Late & Slipping Tasks, Resource Overview, Who Does What, Resource Availability, Resource Cost Overview, Overallocated Resources, Cost Overview, Earned Value Summary, Resource Status, Who Does What When, Overbudget Resources)
- **Resource Status** (instant, Resources category) — dashboard overview of resource counts by role and group, utilization distribution buckets (0%, 1–50%, 51–80%, 81–100%, >100%), average utilization, overallocated count, and total capacity hours
- **Who Does What When** (instant, Resources category) — time-phased weekly breakdown of each resource's task assignments: hours per task per week, total hours, and capacity per week; designed for stakeholder workload communication
- **Overbudget Resources** (instant, Budget & Cost category) — filters to only resources where actual cost exceeds planned cost; shows planned vs. actual hours and costs, variance amount and percentage per resource
- **Instant reports** return immediately with styled HTML (navy #283480 theme, inline CSS) — no AI, no WebSocket wait. Results displayed in InstantReportModal with PDF/HTML export. API: `POST /api/v1/instant-reports/generate`
- **Report tiles** show name, description, and AI/Instant badge per report type
- **"See Also" links** to EVM Dashboard and Monte Carlo Simulation for deeper analytical views
- **Report Builder** — full custom report designer with section-based layout
  - **8 data sources**: Projects, Tasks, Time Entries, Budgets, Resources, RAID Items, Meetings, Action Items
  - **5 section types**: KPI cards, tables, bar charts, line charts, pie charts
  - **Column picker** for table sections — select specific columns or show all
  - **Computed groupBy** — week and month temporal groupings via SQL `DATE_FORMAT`, plus aliases (project → project_id, assignee → assigned_to)
  - **3 export formats**: CSV, Excel (.xls HTML table), PDF (browser print)
  - KPI queries tailored per data source (e.g., RAIDAD items show risk/issue/action/decision/assumption/dependency counts; resources show avg capacity and rate)
- `groupBy` parameter validated against an allowlist for SQL injection protection; table column selection also allowlisted
- Regular users can delete their own templates (no longer requires admin role)
- Report Designer correctly persists all sections when updating an existing template
- Scheduled report delivery via email (daily/weekly/monthly recurring schedules)
- **Scheduled Reports section on Reports page** — collapsible section between Favorites and Report Categories; table shows Report, Project, Frequency, Next Run, Status, and Actions (Edit, Pause/Resume, Run Now, Delete); "Schedule Report" button opens modal with project selector
- **Run Now** — `POST /api/v1/report-schedules/:id/run-now` triggers immediate delivery via `ReportScheduleService.executeOne(id)` without waiting for the next scheduled run
- **Admin Schedules page** (`/admin/schedules`) — cross-user view of all schedules with Creator, Report, Project, Frequency, Next Run, Last Run, Status columns; filter by status (All/Active/Paused/Error); Pause/Resume inline; backed by `GET /api/v1/report-schedules/admin/all`
- **ReportScheduleModal enhancements** — project selector dropdown when opened from Reports page; edit-by-ID mode pre-populates all fields
- AI-powered project status reports following DBJ Template Standard with 8 sections: Header Metadata (auto-incrementing SR-001/SR-002 report numbers, 7-day reporting period), Executive Summary, Overall Status RAG table (7 dimensions including Overall Status rollup row and Governance & Stakeholders), Milestone Status (from `is_milestone` tasks), Achievements This Period (completed tasks in last 14 days), Planned Activities Next Period (upcoming tasks in next 14 days), For Management Attention (critical/high RAID items with impact-if-delayed consequences), and Change Control (data-driven from `change_requests` table, no AI); email delivery and MCP tool (`generate-status-report`); a project must be selected to generate — no "All Projects" batch mode (use scheduling for multi-project recurring delivery)
- **Edit before sending**: inline editing of all report sections (executive summary, RAG statuses, commentary, milestones, achievements, planned activities, management attention, change control) with Save/Cancel; edits re-render via `POST /status-reports/render` and apply to email and exports
- **Multi-format export**: PDF (client-side `html2pdf.js`, A4/2x scale), Word (.docx) via native `docx` package with full styling (navy #283480 header rows, RAG cell background colors green/amber/red, Calibri font, percentage column widths, `keepNext` section headings, `tableHeader` repeat on page breaks), HTML download (client-side Blob)
- **Background AI report generation**: risk-assessment, budget-forecast, and resource-utilization reports generate asynchronously — the API returns a `jobId` immediately while the AI works in background, delivering the finished report via WebSocket (`ai_report_ready`). Prevents Nginx 502 timeouts on long-running AI calls (60-90s).
- **Styled HTML output**: AI report markdown is converted to themed HTML (navy #283480 headers, Calibri font, alternating-row tables with LABEL_BG #EAECF6) matching the status report visual style, via `renderAIReportHtml()` in `src/server/utils/aiReportRenderer.ts`.
- Report history list returns metadata only; full content is fetched on demand via `GET /api/v1/ai-reports/:id` when a report is opened, reducing bandwidth on the list view
- Trial users get the real status report (October 2026); a labelled example only when the project has no tasks yet, with Email/Schedule/Download locked for the example
- **Free trial = every Consultant Pro feature on real data** (October 2026): 7 days, 50K AI tokens, up to 3 projects and 100MB; migration 135 copies Pro's `tier_features` to the trial. Exports, Report Builder templates, AI Query, meeting analysis, Stakeholder Portal links, workflow automation, resource management, auto-reschedule and API keys are always real — the canned sample versions are removed and empty lists show the normal "nothing yet" message
- **Labelled examples only when there is nothing to analyse**: Monte Carlo, EVM, status report, RAID report, strategic risk scan, portfolio intelligence, anomaly detection and what-if/baseline scenarios return an example (`sample: true`, shared `ExampleDataNote` amber note) for a trial user whose project has no tasks / RAID items / projects; `src/server/utils/trialSample.ts` (one indexed lookup); `trialRealResults.test.ts` guards that no route swaps in canned data just for being on the trial
- **Trial cross-project intelligence on real projects**: Portfolio Intelligence, Anomaly Detection and What-If Scenarios run on the trial user's own work; an example only when there are no projects (or, for scenarios, no tasks)
- **Trial reminder emails**: dark-themed branded HTML templates (teal accent bar, logo, status badge, gradient CTA, 3 reassurance info points, responsive, dark-mode CSS, Outlook VML fallback); 3-day reminder, 1-day reminder, and expired notice; `buildTrialEmailHtml()` shared template builder in `EmailService.ts`
- **Trial abuse prevention**: `deleted_emails` table tracks emails of deleted accounts; re-registration with a previously-deleted email skips the 7-day trial (`subscriptionStatus: 'none'`), requiring a paid plan; case-insensitive lookup; migration `079_deleted_emails.sql`
- **Sign in / sign up with Google** (Oct 2026): one click on the sign-in and sign-up pages (shown when configured); same trial/plan/invitation rules as the form; an existing account is linked only after its password or an emailed link (never automatically); browser-bound one-time state against login tricks
- **Pricing-first signup flow**: All entry points (landing page hero, nav, login page "Sign up") route through plan selection before registration; landing page "Get Started" anchor-scrolls to inline `#pricing` section; login page links to `/pricing`; Trial card links to `/register`, paid cards link to `/register?tier=<tier>&billing=<billing>` for direct Stripe checkout; tiers: Consultant Basic ($19/mo, core PM + resources + reports + workflows, no AI), Consultant Pro ($29/mo, all features + AI), Team ($19/seat/mo, min 3 seats; stored as SME), Enterprise ($79/mo, not shown on the Pricing page)
- **Team (SME) access paths** (shown on the public pricing page as Team): (1) Registration URL `/register?tier=sme&billing=monthly` with seat count picker (min 3), (2) Admin tier change via clickable tier badge in Admin > Users, (3) the owner picks Team on the Pricing page (an "Upgrade to SME" card on Account & Billing is built but hidden)
- **Admin tier change** — Admin > Users page: click any user's tier badge to change it via dropdown; SME selection auto-configures org for per-seat billing; logs tier_changed subscription event with admin source
- **Login error UX** — error banner includes "New to Kovarti? Create an account" link to pricing page (no user enumeration — generic error message preserved)
- Shareable report links
- **Benchmark:** Smartsheet, Monday.com

### 5.7 Project Intake Forms
- Customizable request submission forms
- Triage pipeline with scoring
- Auto-routing to approvers
- Conversion from request to active project
- **Benchmark:** Wrike, Smartsheet, Monday.com

---

### 5.8 RAIDAD Management (BMC Remedy/Helix ITSM-Inspired)

A structured project control register expanded from 4 types (RAID) to 6 types (RAIDAD): Risk, Action, Issue, Decision, Assumption, and Dependency — modelled on enterprise ITSM practices from BMC Remedy/Helix and adapted for project management. Aligned with DBJ spreadsheet conventions.

**Capabilities:**
- Six record types in a single unified register: Risk, Action, Issue, Decision, Assumption, Dependency
- Global sequential type-prefixed IDs (R-001, I-001, A-001, D-001, AS-001, DP-001) assigned atomically and never recycled
- Type-specific status workflows with triage entry point: Risk (proposed → open → monitoring → mitigating → mitigated → closed), Issue (proposed → open → in_progress → resolved → closed), Action (proposed → open → in_progress → completed → closed / deferred), Decision (proposed → pending_decision → decided → deferred / reversed), Assumption (open → validated | unverified → closed), Dependency (open → pending → complete | at_risk → closed)
- **Triage workflow**: any team member can raise RAIDAD items (PMI/PRINCE2 open identification); non-PM roles create items as `proposed` requiring PM review; PM/admin roles bypass triage to `open`; PMs/owners receive notification when items need triage
- Action records carry due_date and action_type (follow_up, decision_required, information_only, escalation, review, approval, communication, monitoring — 8 total)
- Decision records carry rationale, decided_by, decision_date, and alternatives_considered
- Assumption records carry a **Validation Plan** field (how and when the assumption will be verified)
- Dependency records carry a **Dependent Entity** field (the system, team, or deliverable depended upon)
- All record types support **Forum** (where the item will be discussed/resolved) and **Source Meeting** (meeting where the item originated) fields
- **Owner Name** free-text field on all types (supplements owner dropdown for external or unlisted parties)
- Expanded to **13 categories**: technical, financial, resource, schedule, scope, external, quality, compliance, stakeholder, vendor, security, infrastructure, process
- No-delete semantics: records are cancelled (with mandatory reason) rather than deleted; cancelled IDs are never reused; decision reversal (admin-only) creates a `reversed` terminal state
- Slide-out detail panel with inline field editing, dedicated Updates section for team communication, and a pure audit Activity trail
- Updates section: team narratives stored in `raid_updates` table, separate from audit log; users can post and delete their own updates
- Activity auto-logged on every status transition, field edit, cancel, reverse, update added, or update deleted; legacy comments hidden from display
- Role-based permission matrix: all roles can create RAIDAD items (triage-gated for non-PM roles); admin=all operations including reverse; project_manager/scrum_master/pmo/ba=create + triage + cancel; reverse restricted to admin; **viewer** (assignment-based) — cannot create/cancel/reverse, but can update status, edit fields, post updates, and edit/delete own updates on items they are assigned as owner. Viewer assignment-based permissions also extend to: **tasks** (update status and comment on tasks assigned via resource linkage), **meeting actions** (now RAID actions they own — the old meeting action-item list is read-only since Oct 2026), **file attachments** (upload to assigned tasks and owned RAID items)
- **CSV/Excel Import**: bulk-load from `.csv`, `.xlsx`, `.xls` files; **multi-tab Excel support** — sheets named RAID, Risks, Issues, Actions, Decisions, Assumptions, Dependencies are auto-detected and imported by type; smart column mapper with exact alias, fuzzy, and AI-powered matching; value normalisation for type/severity/status/category; owner matching against project members; **smart date parsing** (DD-Mon-YYYY, MM/DD/YYYY, YYYY-MM-DD, and other common formats auto-converted); **title fallback** — if no Title column exists, the Description column (e.g., "Risk Description") is used as the title; files up to 25 MB (Excel) / 10 MB (CSV), judged by the sheet sent — up to 1,000 rows and 2 million characters per import, with a plain "too big — split it or import one sheet at a time" message; dedup by title; all records tagged `source: 'imported'`; aligned with DBJ spreadsheet column layout
- **AI Scan**: project-scoped AI analysis surfaces new Risks and Issues from schedule/task/budget data; user selects which findings to import; imported records tagged `source: ai_scan`
- **Agent partnership**: AI scan findings are imported on the PM's choice (`importFromAIScan`, `source: ai_scan`); older agent-written records keep `source: agent` (the background agent import was removed in October 2026); `suggest-mitigation` MCP tool surfaces historical lessons-learned for open risks
- **AI-assisted authoring**: "Suggest with AI" buttons on Mitigation Plan, Trigger Condition, and Response Plan fields (**risk-only** — these fields are not shown on the issue form); uses RAG-based lesson retrieval + Claude to generate field-specific suggestions (early warning signs for triggers, contingency actions for response plans, preventive strategies for mitigations)
- **Mitigation Suggestions in Risk Form**: When creating or editing a risk, the `RiskFormModal` shows a collapsible **Suggested Mitigations** section (Shield icon) powered by `MitigationSuggestions` — historical mitigation strategies from past projects, ranked by relevance, with source project attribution
- **RAID notifications**: owner assignment, status changes, updates posted, severity escalation — all notify the right people (owner + PMs) while excluding the actor to prevent noise
- Stats bar with live counts (Open Risks, Open Issues, Open Actions, Pending Decisions, Open Assumptions, Open Dependencies) + severity distribution bar
- Search + collapsible multi-filter toolbar (type, status, severity, source) with active filter count badge
- **Three view modes**: Table (sortable columns, inline status change, bulk select), Board (Kanban drag-and-drop by status), Risk Matrix (5×5 heatmap)
- **Sortable columns** — click any column header (ID, Title, Type, Severity, Status, Owner, Score, Date) to sort asc/desc
- **Inline status change** — click a status badge to pick a new status without opening the detail panel
- **Bulk actions** — checkbox selection with bulk status and severity change
- **Due date warnings** — overdue/due-soon badges on actions and issues with unresolved statuses
- **RAID tab badge** — total open item count shown on the tab header
- **Mobile card layout** — responsive cards on small screens with compact severity/status badges
- **Benchmark:** BMC Remedy/Helix ITSM (no-delete audit semantics, sequential IDs, mandatory cancel reason); exceeds traditional PM tools with 6 record types (RAIDAD), AI Scan, risk matrix heatmap, Kanban board, multi-tab Excel import, and inline status changes
- **RAIDAD Report**: data-driven (no AI) comprehensive report with filter controls (type checkboxes, severity, owner dropdown); report sections include Summary Dashboard (6 type cards with severity breakdown), All Items Table, Overdue Actions, Open Assumptions, At-Risk Dependencies, and Key Mitigations; Download as HTML, email to stakeholders, schedule recurring delivery (daily/weekly/monthly with `raid-report::` prefix); trial users get the real report, and a labelled example (email/schedule/download locked) only when the project has no RAID items yet; same preview/download/email/schedule UX pattern as the AI Status Report; `POST /api/v1/raid-reports/generate` endpoint

### 5.9 Strategic Risk Analysis (Risk Scan)

Hybrid algorithmic + AI structural risk analysis that examines a project's plan holistically to identify risks invisible from individual task views.

**Capabilities:**
- Amber "Risk Scan" button (ShieldAlert icon) on Project Detail page
- Background generation via WebSocket (`risk_scan_ready`) — same async pattern as Status Report
- 5 algorithmic detectors run first; AI enhancement polishes findings and adds cross-category insights (optional; plans with AI — the free trial, Consultant Pro, Team, Enterprise)
- No content stored — generated on demand from current project data
- Export: PDF (client-side, A4) and HTML download
- Trial users get the real scan (October 2026); a labelled example only when the project has no tasks yet

**Five Detectors with Severity Thresholds:**

| Detector | What It Checks | Critical | High | Medium |
|----------|---------------|----------|------|--------|
| Schedule | Overdue tasks, schedule compression, critical path vulnerability | >20% tasks overdue | >10% | >5% |
| Resource | Over-allocation, single points of failure, skill gaps | 3+ over-allocated | 2 | 1 |
| Dependency | Long chains (cascade risk), circular patterns, excessive predecessors | Chain depth >8 | >5 | >3 |
| Milestone | Clustering, unsupported milestones, critical path milestones with low float | 3+ at risk | 2 | 1 |
| Budget | Burn rate vs. progress, cost overrun trajectory, unfunded remaining work | >120% CPI deviation | >110% | >100% |

**AI Enhancement (paid tiers):** Claude refines algorithmic risk descriptions, identifies cross-category compound risks (e.g., resource bottleneck on a critical-path milestone), and prioritizes findings by overall project impact.

- **Benchmark:** Primavera Risk Analysis, Safran Risk; algorithmic-first approach with optional AI enhancement is unique to PM Assistant

### 5.10 Clients (was Project Grouping)
- **October 2026: groups are Clients** — who a project is for. Client picker on create and Edit project; Projects page grouped and filtered by client; Clients page; a client's risks & issues together (read-only, only projects you can open); one **client report** across its projects (PDF / Word / email, timelines as pictures). Managing clients: owner, PMO, PMs; assigning: the project's manager.
- Flat project groups with name, color, and display order (no nesting)
- Create, edit, delete, and reorder via "Manage clients"
- Projects assignable to a group; unassigned projects shown separately
- Projects page renders collapsible group headers with color dots when groups exist
- Group filter dropdown in header for single-group filtering
- Migration T022: `project_groups` table + `group_id` on `projects`
- **October 2026 (U8), consultant plans: each client has its own resource pool.** Its own people, rate card and holiday calendar (e.g. "Ontario 2027"), managed under Resources with a pool switcher. The consultant's own people are "My resources", usable on every client's projects. A project's team is picked from its client's pool and My resources, never another client's. A client's staff member who signs in sees only the projects whose team they are on. Switching a client's calendar shows which tasks move before anything changes, and each move can be undone in Schedule History.
- **Benchmark:** ClickUp Spaces/Folders, Monday.com Workspaces, Asana Teams

### 5.11 Resource Request/Approval Workflow
- Formal resource request creation with role, group, hours, dates, skills, priority, and justification
- Status lifecycle: draft → pending → approved/rejected → fulfilled/cancelled
- Submit for approval, approve/reject with comments, fulfill with an assigned resource
- Email + in-app notifications on approve/reject (fire-and-forget, respects user preference)
- Requests tab on Resource Management page with status filters
- Pending Approvals panel for managers
- Migration T023: `resource_requests` table
- **Benchmark:** Smartsheet Resource Management, Planview resource request workflows

### 5.12 User Feedback System (Closed-Loop)
- Feedback modal with 1-5 star rating, feature-specific ratings, category (bug/feature_request/general), comment, and screenshot attachment
- Screenshot capture via file upload or clipboard paste (max 5MB, base64-encoded)
- **My Feedback page** (`/my-feedback`) — users see their submission history with status tracking (Submitted → Under Review → Resolved)
- Admin reply visible to user — highlighted "Team Response" box with timestamp
- Email notification sent to user when admin replies (fire-and-forget)
- Admin internal notes (private) separate from user-visible replies
- Admin screenshot viewer inline on feedback detail
- Rate-limited submissions (3/hour)
- Auto-appended page context (URL, browser, OS) for diagnostics
- Migration 106: `admin_reply`, `admin_reply_at`, `admin_reply_by`, `screenshot_data` columns on `feedback` table (control plane DB)
- **Benchmark:** Canny, UserVoice — most PM tools have no built-in feedback loop; users submit into a black hole

### 5.13 Automation Engine — AI Layer (Phase 2)

Four AI capabilities layered on top of the Phase 1 rules engine, all gracefully degraded when `AI_ENABLED=false`.

#### AI Action Type (`ai_generate`)
- New action type that invokes Claude during automation execution to generate content (summaries, draft messages, risk descriptions, task instructions, etc.)
- `prompt` param supports full template variable syntax (`{{task.name}}`, `{{project.status}}`, etc.) — resolved at execution time from the trigger event payload
- Output stored in `{{ai.outputKey}}` (default key `output`) and available to all subsequent actions in the same execution chain
- `maxTokens` param: 50–2000 (default 500); capped server-side regardless of input
- Graceful fallback: if AI is unavailable or the call fails, the action logs a warning and the execution continues with an empty string for the output variable rather than aborting the chain
- **Benchmark:** No major PM tool exposes an AI generation step as a first-class automation action; Zapier AI Actions is the closest analog

#### Automation Debugger & Insights
- Per-automation analytics panel accessible from the automation detail view
- Summary stats: total runs, success rate (%), average duration (ms), failure count, last run timestamp
- **Error pattern analysis:** top 10 recurring error messages with occurrence counts — surfaces systemic issues (e.g., "recipient not found" appearing on 40% of runs) without requiring log access
- **Daily run chart:** 30-day bar chart of execution volume, color-coded green (success) / red (failure) per day
- **Condition trace on dry-run:** each condition node in the evaluation tree shows pass/fail status with the actual value compared against the expected value (e.g., `task.status = "completed" — actual: "in_progress" — FAIL`); nested AND/OR groups rendered as an indented tree
- **Benchmark:** Zapier's execution history; exceeds it with condition-level trace detail and error pattern aggregation

#### Natural Language Automation Builder
- "Build with AI" toggle in the automation create/edit form — collapses the manual form and shows a plain-English input field
- Describe the automation in natural language (e.g., "When a high-priority task is overdue by more than 3 days, notify the project owner and create a follow-up task") — AI returns a structured automation JSON (trigger + conditions + actions) conforming to the engine schema
- Result pre-fills the manual form fields for review and editing before save; nothing is persisted until the user explicitly saves
- Input validated client-side (10-character minimum) before sending; server validates and sanitizes the AI-returned JSON against the full automation schema before returning it
- Disabled (toggle hidden) when `AI_ENABLED=false`; form falls back to manual entry with no degradation
- **Benchmark:** Monday.com AI automation builder; equivalent capability, native to the PM workflow context

#### AI-Suggested Automations
- Collapsible "Suggested Automations" section on the project Automations tab, rendered above the existing automation list
- 5 static suggestion templates selected based on project state analysis (overdue task count, risk severity, sprint activity, team size, completion status):
  1. **Overdue Escalation** — notify project owner when a task is 3+ days overdue
  2. **Critical Risk Notify** — send email to risk manager when a new high/critical risk is added
  3. **Auto-Assign by Role** — assign new tasks to the least-busy matching resource using `role_match` strategy
  4. **Sprint Summary** — post a Slack message summarizing completed/remaining tasks when a sprint completes
  5. **Completion Notify** — send email to stakeholders when project status changes to `completed`
- Each suggestion card shows: title, description, confidence badge (High/Medium), trigger summary, and Apply / Dismiss buttons
- **Apply** — creates the automation as a draft (disabled) and scrolls to it in the list; user can review and enable
- **Dismiss** — hides the suggestion for 30 days via a Redis TTL key (`automation:dismissed:{projectId}:{templateId}`); reappears after TTL expires in case project conditions have changed
- Section hidden when AI is unavailable or all suggestions for the project have been dismissed
- **Benchmark:** No competing PM tool proactively suggests automation rules based on project state; novel capability

---

### 5.14 Automation Engine — Phase 3 (Cross-Project, Governance, Marketplace, Lessons)

#### Cross-Project (Portfolio) Automations
- New `scope` field on automations: `'project'` (default) | `'portfolio'`
- Portfolio-scoped automations fire for matching trigger events in **any** project within the tenant — one rule covers the entire portfolio
- UI: scope toggle in create/edit form; purple "Portfolio" badge in automation list; scope summary card in detail view
- Authorization gated to `manager` role and above for portfolio scope
- **Benchmark:** No major PM tool offers tenant-wide event-driven automation scope; Zapier Tables comes closest but requires cross-workspace configuration

#### Governance Packs
- 4 pre-built automation bundles encoding standard PM governance patterns, applied in one click
- **Change Control** (3 automations): notify on CR created, escalate CR rejected (portfolio-scoped), audit CR approved
- **Risk Management** (3 automations): notify on critical risk, escalate high risks (portfolio-scoped), audit risk status changes
- **Quality Assurance** (3 automations): notify on milestone completion, escalate incomplete sprint, audit task completion
- **Budget Oversight** (2 automations): notify on large time entries (> 8 h), audit project status changes
- Applied as **drafts** — manager reviews and enables; idempotent (no duplicate creation on re-apply)
- UI: collapsible "Governance Packs" section in the automations list
- **Benchmark:** Monday.com has no governance bundles; this is a novel capability for SME/Enterprise PM

#### Automation Marketplace
- Tenant-to-tenant automation sharing via control-plane `automation_marketplace` table
- **Publish** from detail view — copies trigger/conditions/actions + metadata (name, description, author)
- **Browse** from list view — shows download count, author attribution, and star rating
- **Import** creates a local draft pre-populated from marketplace definition; download count increments atomically
- **Benchmark:** Zapier has a template library; this is the PM-native equivalent with native project context

#### Lessons Learned Action Types
- Two new action types: `apply_lesson` (finds relevant lessons and notifies recipients) and `extract_lesson` (triggers AI lesson extraction for the project)
- `apply_lesson`: `recipients` (dynamic tokens or emails) + `maxLessons` (default 3)
- `extract_lesson`: optional `category` to force classification of the extracted lesson
- Sixth AI suggestion template: **Surface Lessons on New Risk** — auto-surfaces relevant past lessons when a new risk is created
- Total action types: **14** (up from 12)
- **Benchmark:** No PM automation platform integrates lessons-learned surfacing as a first-class action type; novel capability

### 5.15 Automation Engine — Phase 4 (Scheduled Triggers)
- **5 schedule types:** Interval (1–1440 min), Daily, Weekly, Monthly, Custom Cron (5-field expression)
- **Timezone support:** Per-automation timezone config (15 common zones + UTC default)
- **Every-minute cron runner:** Queries `automations WHERE next_run_at <= NOW()`, executes through full pipeline (conditions, actions, cooldowns, logging)
- **Missed-run recovery:** Fires once on restart, not once per missed interval — `next_run_at` recomputed from "now"
- **Lifecycle:** Enable computes `next_run_at`, disable clears it, edit recomputes on active automations
- **Frontend:** Optgroup trigger dropdown (Event-Driven / Scheduled), schedule config panel, clock+frequency badges in list, schedule info card in detail
- **Migration:** `T039` adds `schedule_config` JSON, `timezone`, `next_run_at`, `last_run_at` + index
- **Benchmark:** Monday.com has scheduled automations; this implementation matches with native cron support, timezone awareness, and full integration with conditions/actions/cooldowns/execution logging — no separate "scheduled workflow" system

---

## Launch Offer & Founders Program

### Specs
- **Discount mechanism:** Stripe Coupon (`duration: once`, percentage-based, optional `redeem_by` and `max_redemptions`)
- **Discount amount:** 20% off annual Consultant Pro ($290 → $232 first year)
- **Founders badge:** `is_founder` boolean + `founder_at` timestamp on users table
- **Badge display:** Gold star overlay on TopBar avatar, amber badge on Account & Billing page
- **Badge grant trigger:** New Pro annual subscription created while `LAUNCH_OFFER_ENABLED=true`
- **Badge revoke trigger:** `charge.refunded` Stripe webhook
- **Refund tracking:** `refund_count` column on users, incremented per refund event
- **Abuse prevention:** Audit ledger flag when `refund_count > 1`
- **Kill switch:** `LAUNCH_OFFER_ENABLED` env var (independent of Stripe coupon expiry)
- **Pricing display:** Strikethrough original price, "20% OFF" badge, savings callout, shield icon guarantee
- **Currency:** All prices displayed in USD with explicit "USD" label
- **Guarantee text:** "30-day prorated refund guarantee on annual plans" on all pricing pages
- **Trial clarification:** "Try free for 7 days. Upgrade anytime." replaces ambiguous "Start free" messaging

### Files
- `src/server/config.ts` — STRIPE_LAUNCH_COUPON_ID, LAUNCH_OFFER_ENABLED
- `src/server/services/StripeService.ts` — coupon application, founder grant, refund handler
- `src/server/database/migrations/103_launch_offer.sql` — schema changes
- `src/client/src/components/pricing/PricingCards.tsx` — discount display, forceDark styling
- `src/client/src/pages/PrelaunchLandingPage.tsx` — launch messaging
- `src/client/src/constants/branding.ts` — FOUNDER_BADGE_CLASS
- `src/client/src/components/layout/TopBar.tsx` — founder star icon

---

## Implementation Status

| Feature | Status | Priority |
|---------|--------|----------|
| Critical Path Method | Done | P1 |
| Baseline Management | Done | P1 |
| Full EVM Metrics | Done | P1 |
| Kanban Board View | Done | P1 |
| Resource Pool & Workload | Done | P1 |
| Comments & Activity Feed | Done | P1 |
| Export Capabilities | Done | P1 |
| Auto-Scheduling Engine | Done | P2 |
| Workflow Automation | Done | P2 |
| Custom Dashboards | Done | P2 |
| Real-Time Collaboration | Done | P2 |
| Calendar & Table Views | Done | P2 |
| Portfolio-Level Gantt | Done | P2 |
| Advanced Security | Done | P2 |
| AI Auto-Rescheduling | Done | P3 |
| Predictive Resource Optimizer | Done | P3 |
| NL Queries with Charts | Done | P3 |
| AI Meeting -> Auto-Update | Done | P3 |
| AI Lessons Learned | Done | P3 |
| Monte Carlo Simulation | Done | P3 |
| AI EVM Forecasting | Done | P3 |
| Agent Activity Log | Done | P3 |
| Notification System | Done | P4 |
| File Attachments & Documents | Done | P4 |
| Time Tracking & Timesheets | Done | P4 |
| Project Templates | Done | P4 |
| Custom Fields | Done | P4 |
| Network Diagram View | Done | P4 |
| Burndown/Burnup Charts | Done | P4 |
| External Integrations | Partial | P5 |
| Client/Stakeholder Portal | Done | P5 |
| Approval Workflows & Change Requests | Done | P5 |
| Resource Leveling | Done | P5 |
| Sprint Planning / Agile Mode | Done | P5 |
| Custom Report Builder | Done | P5 |
| Project Intake Forms | Done | P5 |
| Gantt Drag-and-Drop Rescheduling | Done | Enhancement |
| Recurring Tasks | Done | Enhancement |
| Resource Availability Calendar | Done | Enhancement |
| Customizable Dashboard Widgets | Done | Enhancement |
| AI Task Slip Predictor | Done | Enhancement |
| AI Status Report Generator (DBJ Template Standard — 8 sections, report numbers, milestone/achievement/change control tracking) + Email & Scheduling + Edit Before Send + PDF/Word/HTML Export | Done | Enhancement |
| AI Scope Creep Detector | Done | Enhancement |
| Strategic Risk Analysis (Risk Scan — 5 algorithmic detectors + optional AI enhancement, background generation, PDF/HTML export) | Done | Enhancement |
| Mobile-Optimized Views | Done | Enhancement |
| Email Notifications & Digests | Done | Enhancement |
| Scheduled Report Delivery | Done | Enhancement |
| Dark Mode (full coverage — all 41 pages + shared components, Settings all 8 tabs, Admin page, Command Palette; badge/status polish across 9 pages: ProjectDetail, Notifications, Portfolio, Workflow, LessonsLearned, Reports, IntakeForms, AIInsights, AccountBilling) | Done | Enhancement |
| Project Milestones (Gantt diamonds) | Done | Enhancement |
| Dependency Types (FS/FF/SS/SF + lag) | Done | Enhancement |
| Multi-Dependency Support (up to 20 predecessors, junction table) | Done | Enhancement |
| Row Numbers & MS Project-style Predecessors | Done | Enhancement |
| Dependency Health Badges (green/yellow/red) | Done | Innovation |
| Inline Predecessor Editing (multi-predecessor comma syntax) | Done | Enhancement |
| Health-Colored Gantt Dependency Arrows (one per predecessor; hover tooltip shows predecessor→successor name, type, lag) | Done | Innovation |
| Kanban WIP Limits | Done | Enhancement |
| Comment @Mentions | Done | Enhancement |
| Bulk CSV/Excel Task Import (with guardrails + Windows-1252 mojibake normalization) | Done | Enhancement |
| Gantt PDF/Image Export (Export dropdown with 4 options: PDF A3 landscape, the browser's own picture (html-to-image) laid on pages by html2pdf.js, since Dec 2026; PNG via html-to-image 2x pixel ratio; Print window.print(); CSV task export; all modes expand Gantt to full content before capture) | Done | Enhancement |
| Goals / OKR Tracking | Done | Enhancement |
| Time Zone Support | Done | Enhancement |
| Multi-Language / i18n (EN/FR/ES) | Done | Enhancement |
| Gantt Row Striping (alternating backgrounds, dark mode) | Done | Enhancement |
| Gantt Resource Avatars (initials circles on bars) | Done | Enhancement |
| Gantt Drag-to-Create (click-drag timeline to create task) | Done | Innovation |
| Gantt Resource Overallocation Warnings (amber highlights on overlapping assignments) | Done | Innovation |
| Gantt Timeline strip (phases, milestones, today; click to jump; export as image) — replaced the minimap Oct 2026 | Done | Enhancement |
| MS Project XML Export (MSPDI format with tasks, resources, assignments) | Done | Enhancement |
| Resource Management Page (workload heatmap, histogram, capacity forecast) | Done | Enhancement |
| EVM Dashboard Page (KPI cards, trend chart, forecasts, AI predictions) | Done | Enhancement |
| Notifications Center Page (severity cards, filters, full list) | Done | Enhancement |
| Dashboard Widget Drag-to-Reorder (grip handle, localStorage persistence) | Done | Enhancement |
| Mobile-Responsive Gantt Touch Gestures (bar drag, progress drag, drag-to-create) | Done | Enhancement |
| Resource Management Team Tab (create/edit/delete resources from /resources page) | Done | Enhancement |
| Timesheet Inline Log Time Form (project/schedule/task dropdowns, date, hours, description) | Done | Enhancement |
| Notification Mark-as-Read Persistence (individual read state saved to server API) | Done | Bug Fix |
| Executive Dashboard On Track Metric (uses schedule/budget variance, not progress heuristic) | Done | Bug Fix |
| Goals Project Dropdown (replaces free-text Project ID input with searchable dropdown) | Done | Bug Fix |
| Lessons Learned Edit/Delete (pre-filled modal for edit, ConfirmModal for delete) | Done | Enhancement |
| Styled ConfirmModal (replaces window.confirm() across Integrations, Change Requests, Intake, Settings, Report Builder, Goals) | Done | Enhancement |
| Expanded Global Search (9 entity types incl. RAID items, sprints, comments; enriched results with severity/priority/progress badges; type/project/status filters) | Done | Enhancement |
| Portfolio Dashboard (6 KPI cards, status filter pills, budget progress bar, project health cards, Dashboard/Timeline toggle) | Done | Enhancement |
| Portfolio API Enhancement (budgetAllocated, budgetSpent, progressPercentage, totalTasks, completedTasks per project) | Done | Enhancement |
| Portfolio Analytics (CPI/SPI comparison with sparklines, burndown trends, sortable project comparison matrix) | Done | Enhancement |
| Load More Pagination (Notifications Center, Lessons Learned, Agent Proposals pages) | Done | Enhancement |
| Report Builder Data Shape Fixes (KPI/chart/table sections, groupBy SQL injection guard, user-owned template delete, designer section persistence) | Done | Bug Fix |
| Shared Pagination Schema (paginationSchema.ts + PaginatedResponse on projects, schedule tasks, sprints, templates) | Done | Enhancement |
| Per-Tier AI Token Budget (tier-aware budgets, Consultant Basic/Pro split, token top-ups, graceful degradation, admin override, Stripe multi-tier checkout) | Done | Enhancement |
| Zod Validation Expansion (9 additional route files: users, bulk, sprints, timeEntries, aiChat, apiKeys, webhooks, intakeForms, goals) | Done | Enhancement |
| Repository Layer (BaseRepository + ProjectRepository, UserRepository, ScheduleRepository — centralized SQL/row mapping, services keep business logic) | Done | Architecture |
| Structured Metrics (MetricsService with request counts, latency p50/p95/p99, AI token usage, DB query counts; GET /api/v1/metrics admin endpoint) | Done | Observability |
| Request Context Propagation (AsyncLocalStorage request ID through all async operations, Winston logger auto-includes requestId) | Done | Observability |
| Transaction Boundaries (queryOn() helper + transaction() wraps 7 multi-table service methods for ACID guarantees) | Done | Reliability |
| DB Pool Timeouts (connectTimeout: 5s, idleTimeout: 30s, queueLimit: 50 — env-configurable) | Done | Reliability |
| AI Budget 80% Threshold Warning (proactive daily-deduped notification before hard block at 100%) | Done | Enhancement |
| AI Circuit Breaker (trips after 5 transient failures, 60s cooldown, returns 503 instantly, auto-recovers) | Done | Reliability |
| Parallel Agent Scheduler (projects processed concurrently with bounded parallelism of 3, ~3x scan speedup) | Done | Performance |
| Structured Log Export (daily-rotated JSON logs with 14d retention, admin query/download endpoints) | Done | Observability |
| Next Best Actions (integrated into AI Suggestions widget) | Done | Enhancement |
| Health Trends Sparklines (daily cron + migration 038) | Done | Enhancement |
| Dashboard & Projects consolidation (PM pages promoted to primary) | Done | Enhancement |
| PM Dashboard Design Gap Fixes (dark mode, KPI dots, linkPrefix) | Done | Enhancement |
| RAID Management (Risk/Action/Issue/Decision register, sequential IDs, no-delete, AI Scan, agent writes) | Done | Enhancement |
| RAIDAD Expansion (Assumption + Dependency types; AS-001/DP-001 prefixes; per-type status workflows; Validation Plan, Dependent Entity, Forum, Source Meeting, Owner Name fields; 13 categories; 8 action types; multi-tab Excel import with auto-detection; DBJ spreadsheet alignment) | Done | Enhancement |
| RAID Report (data-driven report with filters, summary dashboard, overdue actions, key mitigations, download/email/schedule) | Done | Enhancement |
| Report History Organization (sortable paginated table, tiered type dropdown with sub-types, date range picker, search, delete, download, server-side filtering/pagination) | Done | Enhancement |
| NL Workflow Builder (AI generates DAG workflows from plain English descriptions) | Done | Enhancement |
| PWA Support (real service worker, app-shell caching, installable, offline banner, auto-update) | Done | Enhancement |
| KPI Drill-In Enrichment (summary cards, trend badges, distribution bars, health sparklines + sub-scores) | Done | Enhancement |
| Dashboard Widget Enrichment (BudgetWatch burn-rate indicators, TeamWorkload overallocation warnings, VelocitySparkline sprint comparison) | Done | Enhancement |
| Mobile UX Improvements (Notifications/Proposals stat cards 2-col on mobile, Goals modal stacks, Resource tab bar horizontal scroll, Project Detail action condensing + tab scroll, Portfolio tables min-width scroll) | Done | Enhancement |
| Auth & Remaining Dark Mode (auth error/success banners, gray-750→gray-700 fix across 13 files, AgentProposals comprehensive dark mode, TimesheetPage tab contrast fix, AgentActivityTab dark mode) | Done | Enhancement |
| Components Dark Mode (WorkloadHeatmap, QuickActions, TaskPrioritizationPanel, QueryInput, ChangeRequestDetail/List/Form, CustomizeDropdown, ErrorBoundary, CustomFieldEditorModal, IntakeFormDesigner, IntegrationConfigModal, SyncLogPanel, ReportScheduleModal, ResourceLevelingPanel, IntakeReviewPanel, MeetingResultPanel, ResourceForecastPanel, AvailabilityCalendar, WorkflowNodeEditor, WorkflowEditor, IntakeSubmissionForm, CapacityChart, ExecutionDetail, RebalanceSuggestions, NetworkDiagramView, MonteCarloHistogram, ResourceHistogram, SCurveChart, CriticalityIndex, PieChart, BurndownChart, TornadoDiagram, VelocityChart, WidgetGrid, LineChart, DynamicChart, AIChatContext, BarChart, PortalLinkManager, TaskActivityPanel, TaskCardMobile, TemplatePicker, ColumnPickerDropdown, TemplateCustomizeForm, TimeTrackingTab, TaskFormModal, ViewerInvitePanel, TimeLogForm, CustomFieldsSection, ResourcesTab, RAIDDetailPanel, SaveAsTemplateModal — 56 components) | Done | Enhancement |
| Dark Mode & Accessibility Polish (ReportScheduleModal form inputs + toggle a11y, ChangeRequestsPage button visibility, 10 chart tooltip dark overlays, close button aria-labels, invalid Tailwind class fix, dead button removal, lazy-load PrelaunchLandingPage, dark:bg-gray-900 always-dark row fix across 16 files, duplicate import consolidation — 11 items, 37 files) | Done | Bug Fix |
| UI Polish Batch 2 (unconditional dark:bg-gray-800/primary hover fixes, dark border variants, admin button dark mode, overflow-x-auto tables, responsive grid breakpoints, z-index layering, RAID panel mobile width, KanbanBoard swimlane overflow, aria-labels on icon buttons, VerifyEmailPage dark containers — 40 files) | Done | Bug Fix |
| UI Audit Sprint 1 (9 missing sidebar nav entries, breadcrumb label map for 44 routes, KPI tiles div→Link a11y, remove "Read-only" chip, dataUpdatedAt footer, "Kovarti PM" branding, theme-color teal, dashboard 13→4 default widgets, global :focus-visible ring, dark link hover underline, bottom nav 10px→12px — 10 findings, 7 files) | Done | UX/A11y |
| UI Audit Sprint 2 (gray→stone neutral alias, teal-*→primary-* across 12 files, landing gradients blue→teal, WCAG AA contrast on trust line/footer, onboarding purple→stone-900 + K mark — 6 findings, 12 files) | Done | Visual System |
| UI Audit Sprint 3 (command palette rewrite with route/verb/recent commands + useModal focus trap, keyboard shortcut cheat sheet via ?, g+key chord navigation, settings accessible to all roles — 4 findings, 4 files) | Done | Navigation/A11y |
| UI Audit Sprint 4 (KPI tiles 6→4 with subtitle dedup, projects table/card toggle with sortable columns, AI panel default closed, scope toggle always visible — 4 findings, 4 files) | Done | Density/Disclosure |
| UI Audit Sprint 5 (token meter hidden below 70% with warning/critical labels, microcopy `…` standardisation across 67 files, debounced+memoised project search, `?tab=` deep-link on project detail + sidebar schedule shortcut — 4 findings, 70 files) | Done | Copy/Performance/Nav |
| UI Audit Sprint 6 (landing page feature cards keyboard/tap/focus support + aria-expanded; hero mockup visible on mobile; `useReducedMotion()` hook + `static` prop on all 6 SVG mockups; system high-contrast CSS overrides in index.css; AI surfaces unified under "Mjuzi AI" sidebar section with renamed nav items and panel header; "See it in action" section on landing page with 3 alternating mockup rows + hero CTA to #see-it-work + refund policy accordion + tier descriptor parentheticals; onboarding rewritten as 3-step wizard with role/methodology step, optional template project step, and done step — 5 findings, D5/D6/E2/E4/E5) | Done | A11y/Branding/Onboarding |
| Project Brief Card (inline-editable markdown description on Overview tab; click-to-edit with save-on-blur; markdown toolbar with bold/italic/heading/list/link/code buttons + Ctrl+B/I shortcuts + flex-wrap on mobile; collaborative editing indicators via WebSocket presence with amber pulsing badge + truncated usernames on mobile; headings/bold/italic/lists/links/inline code rendering; empty-state placeholder; DOMPurify client-only sanitization on render; 50K char description limit; error toast with Retry on failed saves; edit button always visible on touch devices; textarea max-height 50vh on mobile; shared `renderMarkdown` utility extracted from QueryPage; sessionStorage draft recovery on unmount; beforeunload warning; editing presence re-sent on reconnect) | Done | Enhancement/Security |
| Realtime Audit Fixes Batch 1 (8 findings: N1 flush autosave on unmount; N3 keyboard/touch edit access with tabIndex+role+onKeyDown; N4 Escape cancels and reverts draft; P1 WebSocket presence:join membership check + scoped broadcast by projectId; P2 optimistic locking via expectedUpdatedAt with 409 Conflict response; P3 auto re-join presence on reconnect via connectionState dependency; P4 scoped task query invalidation by scheduleId; N6 DOMPurify sanitization of AI-generated status report HTML — 9 files) | Done | Security/UX/Performance |
| Realtime Audit Fixes Batch 2 (7 findings: N5 `marked` GFM parser replacing regex renderMarkdown + prose CSS; N7 link clicks in brief don't enter edit mode; N8 brief card in reorderable overview grid with col-span-full; P5 a11y on editing indicator role=status/aria-live/motion-reduce; P6 shared PresenceIndicator component with avatars/chip variants; R1 SEO noscript prerender fallback in index.html; R3 per-user WebSocket connection limit 5/user + 2000 global cap with ping/pong keepalive — 7 files) | Done | UX/A11y/SEO/Infra |
| Fix Verification Audit (6 findings: F1 scoped notification broadcasts via sendToUser; F2 save-on-blur replacing autosave-while-typing for honest Escape cancel; F3 removed server-side stripDangerousHtml from storage path (DOMPurify at render is the boundary); F4 sessionStorage draft recovery on unmount + beforeunload warning; F5 editing presence re-sent on WebSocket reconnect; F6 debounced portfolio query invalidation 500ms — 6 files) | Done | Security/UX/Performance |
| Cross-Device View Preferences (theme, sidebar, AI panel, schedule view mode, projects view mode synced server-side via `view_preferences` JSON column; debounced 1s write-back; merge-on-update partial updates; localStorage fallback for instant apply — migration 076, 8 files) | Done | UX/Persistence |
| Mjuzi Self-Learning (user preference memory via `remember_user_preference` tool — stores response style, detail level, focus area prefs per user; correction memory via `remember_correction` tool — stores factual corrections scoped to user or project; both recalled and injected into system prompt on every conversation; ~200-600 tokens overhead per request; uses existing `AgentMemoryService` with `role` and `project` memory types — 4 files) | Done | AI/UX |
| Mjuzi Knowledge Base (RAG-powered product documentation search via `search_knowledge_base` tool; 5 doc files chunked by ### heading with breadcrumb context; max 800 words per chunk to stay within OpenAI's 8192-token embedding limit; embedded via OpenAI text-embedding-3-small; vector search via MariaDB VEC_DISTANCE_COSINE; `knowledge_base_chunks` table stores chunk text; admin reindex endpoint rebuilds after doc changes; Claude decides when to search docs vs use project data — migration 105, 8 files) | Done | AI/UX |
| Non-Working Day Shading (grey overlay on weekends/holidays/calendar exceptions in Gantt at Day/Week zoom; fetched from non-working-dates API; 5min cache — 3 files) | Done | Enhancement |
| Resource Leveling Quick Button (one-click Level Resources in Gantt toolbar; calls leveling API; modal shows proposed date adjustments with reasons; Apply All commits changes — 1 file + modal) | Done | Enhancement |
| Progress Mode Duration/Work (schedule-level `progress_mode` enum; parent rollup weights by estimatedDays or estimatedDurationHours; toolbar toggle — migration T015, 4 files) | Done | Enhancement |
| Recurring Task On-Demand Expansion (POST expand-recurrence endpoint expands templates up to 90 days; auto-called after template creation; DELETE recurrence-children endpoint; visual indicators in Gantt — 5 files) | Done | Enhancement |
| MSPDI XML Import (client-side DOMParser extracts tasks/hierarchy/dependencies/durations from MS Project XML; POST import-structured server endpoint creates tasks with outline-level hierarchy and predecessor links — 4 files) | Done | Enhancement |
| What-If Scenarios (clone schedule as scenario with task ID mapping; independent editing; compare endpoint shows task-by-task date/duration diffs; Promote to Base replaces original; UI with Create Scenario button, scenario dropdown, Compare panel — migration T016, 6 files) | Done | Enhancement |
| Resource Cost Rollup (costRateHourly on resources; workload computation multiplies allocated hours × rate per week; per-resource totalCost, per-week cost, costSummary.totalProjectCost in API response; Cost column in Workload Heatmap; Estimated Cost summary card) | Done | Enhancement |
| Assignment Conflict Detection (over-allocation check on POST /resources/assignments; sums overlapping assignments against capacity; advisory warnings returned with 140%+ utilization detail; non-blocking — assignment still created) | Done | Enhancement |
| Skill Proficiency Levels (1–5 scale: Junior/Intermediate/Mid/Senior/Expert on resource skills; backward-compatible with plain string tags treated as level 3; skill-match ranking uses proficiency) | Done | Enhancement |
| Cross-Project Workload (GET /resources/workload with no projectId; org-wide demand aggregation across all projects per resource; same response shape as per-project endpoint with over-allocation flags) | Done | Enhancement |
| Resource Groups/Teams (group assignment on resources: Engineering/Design/QA/Management/Operations; ?group= filter on GET /resources; Group filter dropdown in Team tab of /resources page) | Done | Enhancement |
| Utilization Dashboard (12-week SVG line chart on Resource Management page; three series: Planned/Actual/Capacity; spot over/under-run trends before they occur) | Done | Enhancement |
| (Removed Nov 2026: merged into one Assigned To) Gantt Quick-Assign (toggleable Resource column in Gantt table; resource chips with hover-remove; "+" button opens searchable dropdown; inline task_assignment creation via onTaskUpdate; POST /resources/quick-assign backend for MCP; advisory over-allocation warning) | Done | Enhancement |
| Table View Arrow Key Navigation (Arrow keys navigate cells; blue ring focus indicator; Enter/F2 to edit; Escape to unfocus; click-to-select-then-click-to-edit pattern; cell-level Ctrl+C/V copy-paste between same-field-type cells) | Done | Enhancement |
| Copy/Paste Rows — Table View & Gantt (Ctrl+C copies selected/active tasks when no cell focused; Ctrl+V pastes as duplicates with "(copy)" suffix; Ctrl+D duplicates in one step; onDuplicateTasks prop on both view components) | Done | Enhancement |
| (Removed Nov 2026: merged into one Assigned To) Resource Column in Table View (ResourceQuickAssign chip dropdown now available in Table View column picker, matching Gantt Quick-Assign behavior) | Done | Enhancement |
| Column Auto-Fit Double-Click (double-click column resize handle in Table View or Gantt to auto-fit width to content via canvas measureText; capped at 400px) | Done | Enhancement |
| Gantt Task Name Visibility Fix (default columns reduced from 12 to 6 essentials; Task Name now resizable at 250px default; left panel uses overflow-x:auto; resize handles show dot indicator) | Done | Fix |
| Successor Column — Gantt & Table (Succ column shows dependent tasks; row-number + type + lag format; hover tooltip with task names; read-only; hidden by default; visibility syncs between Gantt and Table views) | Done | Enhancement |
| EVM AI Narrative — Cost + Schedule (narrative summary now covers both cost and schedule performance: % complete vs planned, budget CPI, and projected outcome; prompt v1.2.0; predictedCPI/predictedSPI/correctiveActions made optional in Zod schema) | Done | Enhancement |
| EVM Per-Task AC + Verified Facts (S-curve AC now sums per-task actualCost distributed by elapsed time, falling back to linear budgetSpent; AI narrative uses server-pre-computed verified facts — percentComplete, percentPlanned, scheduleStatus, budgetStatus, percentBudgetSpent, outlook, forecast outcome — injected as authoritative prompt values; prompt v1.3.0) | Done | Enhancement |
| Calendar Templates (customizable working schedules: 5×8/4×10/6×6 presets + custom; CRUD at /resources/calendar-templates; affects capacity and workload calculations when assigned to a resource) | Done | Enhancement |
| Timesheet Integration (userId link on resource record; workload views show actualHours from time entries alongside planned; utilization dashboard Actual series from real logs; per-week variance color-coding green/amber/red) | Done | Enhancement |
| Actual vs Planned Overlay (heatmap cells show actual/allocated hours + utilization %; rich tooltip with allocated/actual/capacity/utilization/cost breakdown; legend updated) | Done | Enhancement |
| Bulk Resource Import CSV (POST /resources/import; drag-drop modal with preview table; validates name/role/email; semicolon-separated skills; error/success counts; max 200 rows, 5MB limit) | Done | Enhancement |
| Resource Profile Modal (GET /resources/:id/profile; click resource name to open; shows details/skills/summary cards/assignments table/utilization trend chart) | Done | Enhancement |
| Rate Types — Overtime (overtime_rate_hourly on resources; rate_type ENUM on time_entries; cost calculation uses overtime rate for OT hours; fallback 1.5× standard; OT Rate field in form+table; migration 080) | Done | Enhancement |
| Capacity Planning by Role (GET /resources/capacity-by-role; Role Capacity sub-tab; groups resources by role; 12-week capacity vs demand table; green surplus/yellow tight/red over-committed color coding) | Done | Enhancement |
| Linked tasks follow their predecessor both ways (earlier or later, like MS Project) with a message that lists what moved and what was held in place and why (completed, actual dates, a date of their own); one Undo (Nov 2026) | Done | Enhancement |
| Work (hours) = Duration × Units × calendar hours per day, per person and in total (MS Project's Fixed Units; replaced the old effort-driven scheduling in Nov 2026: typing Work or a person's hours changes Duration; nothing is typed twice) | Done | Enhancement |
| Timesheet Approval Workflow (draft→submitted→approved/rejected status flow; week+project submission granularity; manager Approvals tab with TimesheetApprovalPanel; Approve/Reject with required reason; recall before review; status badges + lock icon on TimesheetGrid; 409 guard on edits to non-draft entries; notifications: timesheet_submitted/approved/rejected; role-gated to managers/owners; migration T019_timesheet_approval.sql) | Done | Enhancement |
| Gantt/Schedule Performance Sprint (memoized dependency arrow paths + minimap bars via useMemo; optimistic single-task cache patching via setQueryData; lazy-loaded scenario/baseline queries with enabled guards; Ctrl+D duplicate shortcut in Gantt+Table; dependency arrow hover tooltips with predecessor→successor/type/lag) | Done | Performance |
| Schedule UI Audit — Group 1: Schedule Selector (UI-1b) — pill/tab strip for multi-schedule projects; only selected schedule rendered; mobile collapses to `<select>` dropdown | Done | UX |
| Schedule UI Audit — Group 1: Toolbar Collapse (UI-1) — 14+ controls collapsed to compact single row `[Search] [Filters] | [Columns] [Critical Path] | [CPM info] | [⋯]`; overflow menu groups: Baseline (save/select/variance), Scenarios (create/select/compare), Data (import/export), Automation (AI reschedule/level resources/% mode), Help (keyboard shortcuts), Danger (delete schedule, red) | Done | UX |
| Schedule UI Audit — Group 1: Tab Consolidation (UI-2) — project detail page reduced from 12 tab items to 6 primary + single More overflow; Waterfall primary: Overview/Schedule/Team/Risks & Issues/Financials/Changes; Agile primary: Overview/Sprints/Backlog/Schedule/Risks & Issues/Team; Hybrid primary: Overview/Schedule/Sprints/Backlog/Risks & Issues/Team; overflow: Time/Files/Performance/AI Insights/Resources/Agent Activity + methodology extras; RAID tab renamed to "Risks & Issues"; tab badge shows critical count only | Done | UX |
| Morning Briefing: Team follow-up vs Yours to do (Sep 2026) — each project split into what to chase (late, blocked, stalled, risks, approvals incl. agent proposals, due; owner on every item, "No owner" flagged; Manager/Owner only) and what to do yourself (your tasks for the next 2 weeks + your RAID items, next task and "all my tasks" link); My Assignments and AI Suggestions widgets retired; notifications are events only (no live alerts, real read state, one unread count, grouped repeats, project named, no sample/archived) | Done | UX |
| Morning Briefing by project (Sep 2026) — "All projects" (default: busy projects in full, quiet ones one line with next milestone) or "One project at a time" (list with red/amber/green dot + counts, detail panel, opens on the most urgent project); true per-project counts from the server; every task links to its schedule row, scrolled into view and highlighted (right schedule, Gantt/Table, collapsed phases expanded, hiding filters cleared, works with the virtualised Gantt) | Done | UX |
| Schedule History with Undo (Sep 2026) — every group change (bulk link incl. re-flow, bulk edit/status/create — also via Claude/MCP, Schedule Review fixes, AI Reschedule) listed for 30 days with who/when and what it did (before → after); Undo for the newest change only, while the plan is untouched since (Oct 2026); audit actor fix | Done | Feature |
| Dashboard as default landing page — Morning Briefing widget with 4 quadrants: On Fire (overdue tasks + critical risks), Pending Approvals (CRs + proposals, hidden for viewers), Due Soon (tasks + milestones), RAID Watch (blocked tasks, overdue action items, open issues). All items clickable with project name, linking to schedule/RAID tabs. 24h amber flash on first daily visit. Replaces former My Work page | Done | UX |
| New Surfaces Audit (Settings/Reports/Resources/Timesheets/Import) — replaced all remaining native confirm()/alert() with ConfirmModal across 10 files; added missing delete confirmation on ResourceManagementPage; fixed raw UUID display in TimesheetGrid (project/task names via enriched API); fixed raw UUIDs in TimesheetApprovalPanel expanded detail; fixed Log Time wrong query key invalidation; fixed setState-during-render in ResourceManagementPage auto-select; added FileReader.onerror to ResourceImportModal; made CSV drop zone keyboard-accessible with focus ring; added delete confirmation to TimesheetGrid entries | Done | UX/A11y |
| Scrum Enhancements — Task Types (Story/Bug/Task/Epic type selector; color-coded badges across Gantt, Sprint Board, Kanban Board, Backlog) | Done | Enhancement |
| Scrum Enhancements — Acceptance Criteria (markdown checkbox syntax on tasks; completion count on Sprint Board cards and Task Form) | Done | Enhancement |
| Scrum Enhancements — Epics (group tasks under epics; Epic dropdown in Task Form; Backlog "Group by Epic" toggle; epics endpoint with progress rollup) | Done | Enhancement |
| Scrum Enhancements — Custom Workflow Statuses (7 statuses: pending/in_progress/in_review/testing/completed/blocked/cancelled; Sprint Board 5 columns + badge overlay; Kanban Board 7 columns; color-coded across all views) | Done | Enhancement |
| Scrum Enhancements — Burnup Chart (scope + completed lines with remaining work area; "burnup" tab in Sprint view switcher; summary stat tiles) | Done | Enhancement |
| Scrum Enhancements — Flow Metrics (Lead Time created→done, Cycle Time started→done; avg/median stats; distribution histogram; "metrics" tab; flow-metrics API endpoint) | Done | Enhancement |
| Scrum Ceremonies — Standup Logging (daily standup entries per user/sprint/day with yesterday/today/blockers; date navigation; team view; blockers auto-create RAID issues source:'standup'; PM notification on submission; CRUD API on /sprints/:id/standups) | Done | Enhancement |
| Scrum Ceremonies — Retrospective Board (3-column board: Went Well/To Improve/Action Items; inline add/delete own items; one-vote-per-user system; AI Seed from sprint data via Claude with "AI" badge; convert action items to backlog tasks; API with vote/unvote/seed/convert endpoints) | Done | Enhancement |
| Scrum Ceremonies — Definition of Ready/Done (project-level DoR/DoD template editor for managers; ordered criteria with add/remove/reorder; suggested defaults; per-task checklist initialization; checkbox UI; DoR badge in Backlog green/amber; DoD progress fraction on Sprint Board cards; bulk readiness API; migration T021_scrum_ceremonies.sql with 5 tables) | Done | Enhancement |
| CR Email Notifications (email to requester on approve/reject/return with CR title, action, step name, reviewer comment, CTA link; fire-and-forget; respects user email preference) | Done | Enhancement |
| CR Dashboard Widget (status summary with pending/approved/rejected counts and colored badges; top 5 pending CRs with project name and days waiting; drill-down link; opt-in via Customize) | Done | Enhancement |
| Clients (was Project Grouping: flat groups with name, color, display order; Projects page grouped + client filter; Clients page; client RAID roll-up; client report PDF/Word/email; migration T022 project_groups + group_id) | Done (Clients Oct 2026) | P5 |
| Resource Request/Approval Workflow (role/group/hours/dates/skills/priority/justification; draft→pending→approved/rejected→fulfilled/cancelled lifecycle; approve/reject with comments; fulfill with resource; email+in-app notifications; Requests tab + Pending Approvals panel on /resources; migration T023 resource_requests table) | Done | P5 |
| Meeting Agenda & Minutes (full meeting CRUD with 7 types: standup/sprint_review/sprint_retro/planning/steering/kickoff/ad_hoc; scheduled→in_progress→completed/cancelled lifecycle; agenda items, attendees, notes, location, duration; link AI transcript analyses; import AI-extracted action items; 3-tab Meetings page: Meetings/Transcript Analysis/Action Items; migration T024 meetings table + meeting_id on meeting_analyses) | Done | Enhancement |
| Meeting Action Item Tracker — *retired Oct 2026: meeting actions are RAID actions (source `meeting`); the old list is read-only history* (first-class action items linked to meetings; open→in_progress→completed/cancelled status flow; low/medium/high/critical priority; assignee tracking with user ID linkage; due date with overdue highlighting; manual + ai_extracted source tracking; inline checkbox complete/reopen; expand-to-edit inline; filter by status/assignee/overdue; assignment + completion notifications; summary endpoint with status counts; migration T024 meeting_action_items table) | Done | Enhancement |
| Email Digest Enhancement (3 new digest sections: Meeting Action Items overdue, Upcoming Meetings 3-day lookahead, Active Sprint Summary with progress bars; user-configurable send hour 0–23 UTC replacing hardcoded 7 AM; 7-section toggle checkboxes in Settings > Notifications; color-coded email template: red/amber/purple/blue/green/cyan per section) | Done | Enhancement |
| Dashboard Widget Sizes (3 sizes per widget: Full/Half/Third width; hover resize handle cycles Full→Half→Third; F/H/T size buttons in Customize dropdown; size persisted in dashboard-preferences API alongside enabled/order; Reset Layout resets sizes to defaults) | Done | Enhancement |
| Project Template Marketplace (Marketplace tab in New Project wizard; community-shared templates with download counts; Import clones template into org; Publish endpoint shares org templates; 3 new API endpoints: GET /templates/marketplace, POST /templates/:id/publish, POST /templates/marketplace/:id/import) | Done | Enhancement |
| Built-In Template Expansion (4 new templates: Agile/Scrum Sprint 90d IT, Marketing Campaign 60d, Product Launch 120d, Office Relocation 90d; 2 new categories: Marketing, Operations; total built-in templates now 14) | Done | Enhancement |
| Gantt PDF/Image Export (Export dropdown replaces Print/CSV buttons; PDF A3 landscape, the browser's own picture (html-to-image) laid on pages by html2pdf.js, since Dec 2026; PNG via html-to-image 2x pixel ratio; Print and CSV retained; all modes temporarily expand Gantt to capture full content) | Done | Enhancement |
| Meeting-to-RAID Bridge (Send to RAID button on linked analyses; MeetingToRaidModal groups Risks/Issues/Actions/Decisions/Dependencies with checkboxes + inline title editing + severity/category dropdowns; duplicate detection pre-check via check-raid-duplicates endpoint; imported records tagged source:'meeting'; meetingToRaidMapper.ts utility; migrations 101_meeting_analysis_raid.sql + T025_raid_meeting_source.sql) | Done | Enhancement |
| Guided Onboarding Wizard (3-step post-verification flow: Profile & Role picker → Methodology + optional template project → confirmation; methodology sorts template suggestions; role changeable in Settings; shown once to new accounts) | Done | UX |
| Registration UX Hardening (submit disabled until ToS accepted + passwords match; invite-flow shows "join this organisation" contextual text) | Done | UX |
| Resend Invite (Resend button on Resources page for Pending/Expired invites; generates new token + 7-day expiry; rate-limited 20/min; existing-user detection redirects to login page with auto-accept after login via ?invite=TOKEN; POST /invites/:id/resend + POST /invites/accept (authenticated) endpoints) | Done | Enhancement |
| Viewer RAID Permissions — Assignment-Based (viewers who are the assigned owner of a RAID item can update status, edit fields, post updates, and edit/delete their own updates; viewers still cannot create, cancel, or reverse items; no seat consumption — external stakeholders manage their assigned risks/issues without a paid account) | Done | Enhancement |
| Viewer Assignment-Based Permissions Phase 2 (extends viewer bypass to 5 areas: task comment for assigned tasks via resource linkage, meeting action item update/complete/reopen/cancel for assigned items, file attachment upload to assigned tasks/RAID items, My Assignments dashboard endpoint, My Assignments widget with collapsible Tasks/RAID/Action Items sections) | Done | Enhancement |
| Viewer Read-Only Schedules + Sidebar Scoping (schedules fully read-only for viewers — all editing UI hidden; 10 sidebar items hidden from viewer/team_member roles: Resources, Meetings, CRs, Workflows, Intake, Analytics, EVM, Monte Carlo, Scenarios, Report Builder) | Done | Security |
| Password Reset UX Fixes (successful password reset auto-sets email_verified=true so users are not stranded by email-verification gate; ResetPassword page shows "Request a new reset link" on expired/invalid token instead of a dead-end error) | Done | Fix |
| Abandoned Checkout Recovery (detection banner for users who started paid-tier Stripe checkout but returned without completing; dismissible; prompts to resume) | Done | UX |
| Cookie Consent Banner (GDPR/PIPEDA-compliant consent banner; GA4 loaded dynamically only after user accepts; Accept/Decline buttons; consent stored in localStorage; Microsoft Clarity session replay on public pages only, same consent, never for signed-in users; GA4 script tags removed from index.html; Privacy Policy updated with consent-based analytics section) | Done | Compliance |
| Reading Level Badge (Flesch-Kincaid readability score computed client-side on project brief descriptions; color-coded badge next to "Project Brief" heading showing grade level and score) | Done | UX |
| Custom Field Manager in Project Overview (CustomFieldManager component mounted on Overview tab for editors; define field schemas directly from project page without navigating to Settings) | Done | UX |
| Mitigation Suggestions in Risk Form (MitigationSuggestions component in RiskFormModal; collapsible section with Shield icon showing historical mitigation strategies from past projects ranked by relevance) | Done | Enhancement |
| Actionable Notifications (notifications carry suggestedActions array; AlertActionButton renders one-click remediation actions in the notification bell dropdown) | Done | Enhancement |
| NL Query Chart Upgrade (QueryPage uses extracted DynamicChart SVG component with Chart.js-to-ChartDatum adapter for bar/line/pie/horizontal-bar rendering) | Done | Enhancement |
| Public Roadmap Page (`/roadmap` — quarterly timeline with status badges, PublicNavbar/Footer, responsive cards; internal `ROADMAP.md` document; navbar + footer links) | Done | Marketing |
| Unified Project Creation Flow (3-option start screen: Blank/From File/From Template; "From File" flow: file upload → smart column mapping with 3-layer auto-map (exact alias, fuzzy Levenshtein, AI-assisted suggestions via Claude) → project details → one-click create project + schedule + import; shared ColumnMapper component used in both project creation and schedule ImportModal; suggest-columns API endpoint) | Done | UX |
| Import Column Mapper — MPP Labels & Skip Fix (dropdown labels match Microsoft Project conventions: Task Name, Start, Finish, Resource Names, % Complete, Duration, Notes; MPP aliases added server+client; skip now works reliably — all unmapped columns default to `_skip`; server returns null for `_skip` fields) | Done | Fix |
| Import Column Mapper — Phase / Group & smarter AI (new **Phase / Group** target: Phase/Group/Category/Section/Stage/Workstream headers, and a "Task" column beside a separate name column, become phases with their tasks nested; AI suggestions now see up to 5 sample values per column; AI may only map to Notes when the header means notes; From File flow now sends skipped columns as `_skip` so skip really skips) | Done | Fix |
| Import status/progress/milestones + summary duration fix (Actual Finish ⇒ Completed; Completed without % ⇒ 100%; one-day milestone-named rows ⇒ milestones; summary Estimated Days = span not sum of children) | Done | Fix |
| Schedule Review — re-run confirmation (green "Review updated — score N, up/down X / no change" message + Last run highlight) | Done | UX |
| Mjuzi Live UI Sync (React Query cache invalidation for tasks/schedule/gantt/projects after Mjuzi mutating actions; task highlight on creation with yellow flash + scroll-to-view; delete cleanup clears activeTaskId; sortOrder included in create_task action result for accurate position reporting) | Done | Enhancement |
| Automation Engine (event-driven rules engine: 21 trigger event types across 6 entities (task/project/risk/sprint/change_request/proposal); 14 condition operators with nested AND/OR groups; 11 action types (create_task, notify, send_email, add_risk, change_status, update_field, add_comment, escalate, call_webhook, log_audit, auto_assign); safety guards: 50 runs/day cap, cooldown seconds, recursion depth limit of 3; enable/disable toggle; dry-run/test capability; execution history log; 10 API endpoints under /api/v1/projects/:projectId/automations/) | Done | Enhancement |
| Automation Engine Frontend UI (full CRUD frontend: Automations tab on project detail; list view with status badges + enable/disable toggles; create/edit form with trigger selector, nested condition builder, per-action-type param fields with labels/placeholders/help text, template variable reference panel; detail view with summary cards, dry-run testing, execution history table) | Done | Enhancement |
| Dynamic Recipient Resolution (automation actions notify/send_email/escalate resolve recipients at execution time via tokens: assignee, creator, project_owner, trigger_user; also supports raw emails and user UUIDs) | Done | Enhancement |
| Auto-Assign Action (automation action type with 3 strategies: role_match maps task type to resource roles + picks least busy, least_busy picks fewest active tasks, round_robin distributes evenly; fallback user support; skips pre-assigned tasks) | Done | Enhancement |
| Automation AI Action — ai_generate (new action type: calls Claude at execution time; prompt supports full template variable resolution; output stored in {{ai.outputKey}} for downstream actions; maxTokens 50–2000; graceful fallback on AI unavailability — chain continues with empty string, no abort) | Done | Enhancement |
| Automation Debugger & Insights (per-automation analytics: total runs, success rate, avg duration, failure count; top-10 error pattern analysis with occurrence counts; 30-day daily run bar chart (green=success/red=failure); condition trace tree on dry-run — per-node pass/fail with actual vs expected values; nested AND/OR groups rendered as indented tree) | Done | Enhancement |
| Natural Language Automation Builder (plain-English input in create/edit form; AI returns structured trigger+conditions+actions JSON conforming to engine schema; pre-fills manual form for review before save; nothing persisted until explicit save; disabled when AI_ENABLED=false with no UI degradation) | Done | Enhancement |
| AI-Suggested Automations (5 static suggestion templates scored against project state: overdue escalation, critical risk notify, auto-assign by role, sprint summary, completion notify; confidence badges; Apply creates disabled draft + scrolls to it; Dismiss stores 30-day Redis TTL per project+template; section hidden when AI unavailable or all suggestions dismissed) | Done | Enhancement |
| Resource Picker Dropdown (searchable dropdown replacing free-text assignedTo input in table view and Gantt chart; saves userId enabling automation email resolution; shows resource name + role + initials avatar) | Done | Enhancement |
| Summary Task Highlighting (summary/parent tasks get subtle gray background in both table view and Gantt left panel for visual distinction) | Done | Enhancement |
| Mjuzi Chat Tenant Isolation (ChatRepository moved from controlPlane to tenant DB routing; conversations now stored per-tenant for proper multi-tenant data isolation) | Done | Security |
| Mjuzi indent / outdent (`indent_tasks`: moves existing tasks under a heading with the Gantt's Tab meaning; one Schedule History line with Undo that also restores a task that became a heading; refuses loops, milestone parents, links to the new heading and too-deep outlines; more than 3 moves wait for the user's yes in the NEXT message, checked by the server) | Done | AI |
| Schedule Quick Filter Pills & At-Risk Visual Highlighting (7 one-click filter pills with live badge counts: All/Due This Week/Due 2 Weeks/Late/At Risk/My Tasks/Unassigned; red left border/bar border/card border for late tasks, orange for at-risk; risk assessment compares expected progress from elapsed time vs actual progress_percentage; configurable thresholds via gear icon (At Risk % gap default 20, Critical % gap default 50); filter persists to localStorage and URL param ?qf=<filter>) | Done | Enhancement |
| Doc Intelligence Tab Rename (renamed "Documents" tab to "Doc Intelligence" in project detail overflow tabs to disambiguate from the Files/Attachments tab; updated tab label in methodology.ts, search placeholder, upload helper text, and empty state messaging) | Done | UX |
| React Query Cache Key Standardization (comprehensive audit and fix of 18 mismatched queryKey strings across 16 files; aligned fetch keys with invalidation keys so mutations correctly refresh all related components; 12 key families standardized: evm, meetingHistory, project-risks-stats, audit-trail, project-members, resource-forecast, workload, histogram, dashboard-predictions, analytics-summary, projects, project-risks) | Done | Fix |
| UI Typography Consistency Audit (full-app font audit and standardization across 28 files; page titles unified to text-xl; tab section headings to text-base; card headings to text-sm font-semibold; modal titles to text-lg font-semibold; widget titles standardized to text-sm font-semibold text-gray-900 dark:text-gray-100; inline form headings aligned from font-bold to font-semibold; semantic heading elements — span→h3 for widget titles, p→h4 for column headers; table header tracking standardized to tracking-wider) | Done | UX |
| WCAG 2.2 AA Full Audit (20-finding W-series audit — all addressed; W1 high-contrast dark mode compound selectors + cascade fix; W2 focus-visible rings on 4 inline editors; W3 table semantics scope/aria-sort/role="grid"/captions on 8 tables; W4 keyboard shortcuts disable toggle in Accessibility settings; W5 modal inert+aria-hidden on #main-content + createPortal + document Escape; W6 aria-label on ScheduleTab icon buttons; W7 aria-labelledby on 3 accessibility switches; W8 announce() live region utility + 23 call sites; W9 focus-ring suppression narrowed to ring-2/ring-4 only; W10 Settings tablist with aria-selected/aria-controls/roving tabindex; W11 LoginPage autoComplete + aria-invalid + focus on state change + h1 + main wrapper; W12 font-size as % multiplier to 200%; W13 SW toast role="status" + aria-live + aria-label; W14 keyboard Move Up/Down for dashboard widget reorder; W15 AI narration aria-live="polite"; W16 simplificationLevel confirmed no consumer; W17 FOCUSABLE selector expanded + hidden/disabled filter; W18 focus restoration on unmount; W19 no-op rule deleted; W20 sr-only clip-path:inset(50%) — 45+ files) | Done | A11y |
| WCAG 2.2 AA Final Pass (remaining 8 findings from re-audit — W1 @media prefers-contrast:more OS-level rules; W2 focus:ring-2 on all 10 Gantt cell editors; W3 role=grid/row/columnheader on Gantt task table; W6 role=toolbar+aria-label on ScheduleTab; W11a role=alert on 5 toast notifications; W12 Alt+ArrowUp/Down keyboard reorder for Gantt rows; W14 aria-describedby on Register/ForgotPassword/ResetPassword forms; W18 sr-only h2 for tab heading hierarchy; W20 notification dismiss button 24px+ target — 12 files) | Done | A11y |
| UI Audit Phase 1+2 Design System (ai.* tokens retuned from teal to violet; status.* token group added with 5 semantic colors; tier badge colors neutralized to gray; shared severityColor utility deduplicated from 7 inline copies to 1 shared import — 5 files) | Done | Visual System |
| Mjuzi PM Methodology Expertise (explicit PM methodology knowledge in Mjuzi system prompt; covers PMBOK 10 knowledge areas + 5 process groups, PRINCE2, Agile: Scrum/Kanban/SAFe/XP, Lean, Critical Chain, hybrid approaches; core techniques: EVM, risk registers, WBS decomposition, stakeholder analysis, CPM, resource leveling; responds at beginner-to-advanced depth based on question framing) | Done | AI/UX |
| Pinned Project Links — Key Links card (project Overview tab; CRUD with inline add/edit form; 12 icon presets with color-coded badges: SharePoint/Jira/Confluence/Figma/GitHub/Google Drive/Slack/Teams/Notion/Miro/Trello/Generic; drag reorder via PUT /links/reorder; viewer read-only, editor+ manage; renders after Project Brief card; migration T042_project_links.sql; 5 API endpoints) | Done | Enhancement |
| Project Allocation Column — Resource Management Team tab (each resource row shows assigned projects as compact chips with project name + hours; summary shows total allocated vs weekly capacity with green/red color-coding; data joined from task_assignments + resource_assignments) | Done | Enhancement |
| MPP-Style Resource Usage — Project Detail Team tab (expandable resource rows showing per-task breakdown: hours, allocation %, role, dates, status badge; collapsed header shows total hours + utilization; mirrors MS Project Resource Usage view) | Done | Enhancement |
| Auto-Create User on Invite (admins inviting unregistered users trigger automatic account creation with a cryptographically secure temporary password; password included in invite email; forced Change Password screen on first login before app access; existing accounts follow standard acceptance flow) | Done | Enhancement |
| Invite Role Restrictions by Tier (Consultant tiers limited to viewer-only invites — UI hides role dropdown and backend rejects non-viewer with 403; SME/Enterprise non-viewer invites auto-add a paid seat via Stripe if needed; role changes on existing members follow same rules; amber UI note for seat consumption; shared `isConsultantTier()` utility) | Done | Enhancement |
| Automation Marketplace Templates (18 pre-built automation recipes seeded into marketplace: 3 Deadline Management, 2 Status Workflow, 2 Risk & Quality, 3 Team Communication, 2 Resource Management, 4 AI-Powered incl. sprint retro/risk mitigation/task enrichment/lesson extraction, 2 Compliance & Audit; migration 112; users browse and import into projects on demand) | Done | Enhancement |
| Duplicate Index Cleanup (21 duplicate indexes removed across control plane + tenant DBs via migrations 113 + T043; reduces write I/O overhead; identified via production slow query audit) | Done | Performance |
| Context Engineering (4 pillars: hierarchical AI context config org→project→user with locked keys; dreaming/batch memory refinement (switched off Sep 2026 — it read users' conversations platform-wide); versioned permissioned memory with SHA-256 hash-based optimistic locking, audit trail, and rollback; progressive skill disclosure with front-matter summaries in agent context + on-demand detailed procedures; Settings > AI Context tab with Preferences/Memory Browser/Dreaming/Context Preview sub-tabs; nightly dreaming cron at 02:30; 6 new tables + ALTER agent_memory + 1 tenant table — migrations 108 + T041, 4 services, 4 routes, 3 frontend components, 49 tests) | Done | AI/Context |

- **Group selected tasks** (Sep 2026): select tasks, name a heading, and they go under a new summary task in one step (MS Project's "Insert Summary Task"), with undo in Schedule History. AI phase grouping in Propose fixes handles partly organised plans and joins existing phases.
- **Bulk dependency linking** (Sep 2026): select tasks and **Link in order** (MS Project's Link Tasks), **All wait on it** (fan-out from a gate), or **It waits on all** (fan-in to a milestone). All-or-nothing with whole-batch loop detection that names the rows; one-step undo. Default schedule columns set to Duration, Start, End, Predecessor, Assigned To, Status.

- **Project-type aware Schedule Review** (Sep 2026, rules v1.2): IT (SDLC and Agile), Web Design, Web Application and App Development profiles set task-length limits and check for the standard phases and key milestones of that kind of project, plus summary-task link and span checks. Fully deterministic — the score stays reproducible and costs no AI tokens.

- **AI split-task and missing-phase suggestions** (Sep 2026): Propose fixes asks the AI once to split tasks that bundle independent actions (approvals become milestones; single activities are left alone) and to place a task for each missing standard phase — all tick-to-apply with one-step undo; the review score itself stays rule-based.

### Weekly PM review (Oct 2026)
- Kovarti does the PM's Friday check of every live project: plan, people, hours, money, risks — at most 5 decisions, most important first
- Each decision: what's wrong, what a good PM would do, the facts behind it, and a button to where it's fixed
- "Fine this week", "a little uncertain" and a facts-based red/amber/green status; opens the status report editor (never sent automatically)
- Dismiss with a reason; it stays quiet unless it gets worse
- One notification per PM, Friday 7 am company time; dashboard list; runnable any day; PM-only; no AI, so repeatable and free to run

### RAID Review (Sep 2026)
- Deterministic RAID log quality score (12 PMI/PRINCE2-based checks), findings by severity with the standard each one applies
- Row flags in the RAID list; per-project switch-off of a check
- Propose fixes with approval and one-step undo (move to Actions, one named owner, due date, response strategy)
- Response strategy and closure reason fields; the register import fills them
- **Benchmark:** PMI Risk Management practice, PRINCE2 RAID logs; not offered by MS Project / Smartsheet out of the box

### Optional Sample Project (Oct 2026)
- New companies start clean; "Explore a sample project first" in setup, or Settings → Sample project, loads a read-only example with people, timesheets and costs
- One-click removal with an in-page confirmation; removes only the sample's rows and what points at them, in one transaction
- Owner/admin only (others never see it); excluded from every company-wide total while loaded
- **Benchmark:** Asana/monday.com ship sample projects that must be deleted by hand and count in workload; Kovarti keeps it out of totals and removes it in one step

### Project Sponsor & PM-Controlled Escalation (Oct 2026)
- Each project names its sponsor — with a login (read-only Viewer) or without (emailed)
- Critical risks and issues prompt the PM "Escalate to sponsor?"; nothing is sent automatically
- The PM escalates any RAID item with their own note; recorded on the item, tagged for everyone
- **Benchmark:** PMI/PRINCE2 escalation to the sponsor/project board when tolerances are threatened; most tools either auto-notify executives (noise) or leave escalation to email outside the log

### One reporting period per task (Oct 2026)

Warn-only business rule that no task should need more working time (or planned hours per person) than one reporting period (1 week, 2 weeks or 1 month), per project. The limit is worked out from the project calendar and hours, never typed; Schedule Review lists the offenders with Go to task and Cannot be split (reason, who, when, and Remove), and the weekly review lists what was not finished. Nothing is blocked or edited automatically.
