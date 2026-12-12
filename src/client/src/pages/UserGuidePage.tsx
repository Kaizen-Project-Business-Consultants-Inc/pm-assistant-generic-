import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Rocket,
  Target,
  FolderKanban,
  TrendingUp,
  FileText,
  Layers,
  Brain,
  Dice5,
  Workflow,
  MessageSquare,
  BookOpen,
  Search,
  CreditCard,
  Activity,
  Paperclip,
  Clock,
  SlidersHorizontal,
  Network,
  BarChart3,
  GitPullRequest,
  Link,
  BarChart2,
  Plug,
  Kanban,
  FileBarChart,
  ClipboardList,
  Key,
  Webhook,
  Settings,
  Bot,
  Layers3,
  Moon,
  ClipboardCheck,
  History,
  CalendarRange,
  Sun,
  Users,
  Building2,
} from 'lucide-react';

interface Section {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  items: string[];
}

const sections: Section[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: Rocket,
    description:
      'Create your account, sign in, and get oriented with the dashboard.',
    items: [
      'Sign up with email and verify your account — or click "Sign up with Google" and go straight in (when it is switched on)',
      'Email link not working? Use the newest email — or click "Send me a new link" on the page that opens',
      'Paid plan? Your confirm-your-email link arrives once payment goes through. Typed the wrong address? Click "Wrong address? Change it" on the confirm page',
      'Sign in with your email — there are no usernames. If it is refused, the message says why: no account for this email (Create one) or the wrong password (Reset it)',
      'First sign-in opens the Dashboard: the Get started card lists the next steps — invite your people (Team plan: viewers free, everyone else a paid seat), create your first project, choose who is on it, build the plan. Finish your profile beside it is optional (phone too). Hide the card any time',
      "Confirmed your email in a new tab? Carry on there — the old tab says \"You're confirmed\" and can be closed",
      'After 3 wrong passwords a small "Verifying you are human" box appears above Sign in — it ticks itself; Sign in waits for it',
      'A project has one schedule: put separate streams of work in as phases',
      'Consultants: each client has its own people, rates and holidays — Resources › Pool; a project team comes from its client and My resources',
      'Continue with Google signs you in; the first time, an existing Kovarti account asks for its password once (or emails you a link) — it is never linked automatically',
      'No Kovarti account for your Google address yet? Continue with Google takes you to Pricing: choose the trial or a plan, then Sign up with Google',
      'Log in and explore the main dashboard',
      'View project summaries, upcoming deadlines, and key metrics at a glance',
      'Use the sidebar to navigate between features',
      'Ctrl+K opens the command palette: type, choose with the up/down arrows, Enter opens the highlighted item (screen readers hear each item)',
      'Keyboard: Escape closes any window and puts you back where you were; on a phone, Escape also closes the menu; in Risks & Issues, Tab to an item title and press Enter to open it',
      "Project status (in the project header): arrow keys only browse — press Enter, or Tab away, to save the status you chose",
      'Want to see every feature filled in? Load it in Settings → Sample project (company owner or PMO). It is read-only, never counts in your totals, and can be removed any time',
      'The person who set up the company (the owner) can do everything a PMO can — every project and the company-wide settings — whatever role they picked',
      "Clicking a task's name (or its pencil; by keyboard in the Table or Gantt: Tab onto the task list, arrow to a task, Enter or F2 on its name) as someone who can't change the plan opens Task details: a View only note, locked fields, and no Add person, Add Predecessor, remove or Mark done buttons",
      "In the Table, someone who can't change the plan sees no row tick boxes and no Delete button; right-clicking a row offers only Open Task",
      "Team members, viewers and the other non-manager roles open Dashboard, Projects, Lessons, Reports, AI Query, their personal pages, and everything inside their projects; typing the address of a company-wide page your role can't use takes you to the Dashboard",
      "Billing (plan, payment, AI top-ups, seats) is the company owner's: others see the plan and AI usage on Account, without the billing buttons",
      'Something not in your plan? A "Part of a paid plan" window shows the plans; nothing you have set up is lost',
    ],
  },
  {
    id: 'morning-briefing',
    title: 'Morning Briefing & Notifications',
    icon: Sun,
    description:
      'Start the day with what needs you, project by project.',
    items: [
      'The Morning Briefing on the dashboard groups everything by project',
      'Portfolio Intelligence on the dashboard: health, risks and budget always up to date; on AI plans, click Get AI highlights for an AI summary — it never runs by itself',
      '"Team follow-up": late and stalled work on projects you manage, with who owns it',
      '"Yours to do": your own tasks and RAID items for the next two weeks',
      'Overdue actions — meeting actions included — come from the RAID log and open it in one click',
      'Click any line to jump straight to that task, highlighted in the schedule',
      'The bell shows events (assignments, changes, approvals) — live warnings stay in the briefing',
      'Deadline email: one a day per project at 08:00 your time — what is overdue and due this week; Open these in the schedule marks them, with Show only these / Show all / Close',
      'Mjuzi (the chat panel): Speak above the message box (it says why if voice fails — try Chrome if Edge does nothing), Speak replies, Clear chat; after a change Mjuzi lists what it did, e.g. Marked complete (4), each name linking to the task; "task 5" means row 5 on your schedule; ask it to split a task and the parts take its place; ask it to indent or outdent tasks and it moves the tasks you already have (links and history stay; it asks first for more than 3; Undo is in Schedule History); it asks before making more than 3 link changes; ask what a task is linked to and it names the direct links; Stop talking silences it, and it opens the mic after a spoken question; it remembers the last 12 messages of a chat, and an old chat opened from History is never read out; type a short command and the app does it at once with no AI credit (delete task 5, rename 5 to "Design", link 5 to 7, unlink 5 from 7, task 5 status in progress, task 5 priority high, task 5 progress 60, task 5 start 2026-11-03, add task "Training" 3 days; type help for the list): numbers are the rows of the plan open on the Schedule tab, delete asks first, and every other change shows an Undo link',
    ],
  },
  {
    id: 'managing-projects',
    title: 'Managing Projects',
    icon: FolderKanban,
    description:
      'Create and manage projects with multiple visualization options.',
    items: [
      'Create new projects with name, dates, and budget',
      'Importing a spreadsheet maps its columns for you; any it can\'t place get a Suggest … with AI button — the AI is asked only if you press it',
      'Switch between Gantt, Kanban, Table, and Task calendar views (Task calendar shows tasks on dates; working days are set in the Working calendar)',
      'Successors and Total slack columns show by default: slack is how many working days a task can slip before the finish moves (0 d in red = critical); it follows the dates you set, and a completed task shows a dash',
      'Timeline: the whole project on one line (phases, milestones, today) — click to jump, export as an image for reports',
      'The summary cards show on Overview; other tabs show one line (Show details brings the cards back) so the work area starts higher',
      'Fewer tabs show in the bar; the rest (Hours, Files, Forecast, Resources, Agent Activity, Changes and more) are under More at the end of the tab bar',
      'The PM sees "Set up this project: 1 of 5 done" with its steps (Tasks, Link tasks, Team, Budget, Risks) — click a step to do it; it hides once all are done',
      'Each template assigns its tasks to placeholder roles (e.g. Generic Structural Engineer); any your company lacks are added to My resources — swap in real people later with Replace… on the Resources page',
      'Templates under IT & Software include mobile apps, website redesigns, software selection, BI reporting, security readiness, Dynamics and Microsoft 365 migrations, servers, backup & DR, laptop rollouts, networks, new office IT, CRM rollouts and AI pilots',
      'New project from a template: the template brings starter risks, assumptions and actions — review them on the create form (all ticked) and untick any that don\'t apply',
      'Risks & Issues opens on Needs attention (triggered or unplanned high risks, high issues, overdue actions, waiting decisions, assumptions to confirm, dependencies at risk), then a section per type, each with its count',
      'The Overview has a Critical path card (length in working days, critical tasks, end date); in the Gantt, the red Critical path button highlights them',
      'Project Details on the Overview is grouped: Who (client, sponsor, PM), When (dates, working days, time left, holiday calendar), Money (budget, spent, currency), What (type, methodology, priority, category, location)',
      'An empty Project Brief offers "Start from an outline" (purpose, objectives, scope, stakeholders, constraints) or "Write my own"',
      'Finished with a project? Archive it from its card in the Projects list — nothing is lost and you can unarchive it. Team plans cannot delete projects',
      'Add, edit, and delete tasks with dependencies',
      'Assign resources and track progress percentages',
      'Drag-and-drop tasks in Kanban and Gantt views',
      'Task status is one of five: Not Started, On Track, Late, Completed, Blocked. An open task past its end date shows as Late by itself; a project manager can also mark a task Late by hand',
      'Changed your mind while dragging a bar or drawing a link in the Gantt (or moving a Table row)? Press Escape before letting go — nothing is saved',
      'Indent or outdent a task in the Gantt or Table: right-click it and choose Indent or Outdent, or click in the list and press Tab / Shift+Tab (selected rows first). A message says what moved, with Undo, or why nothing could (for example "Nothing to outdent: ... is already at the top level"); a line above the Gantt names the selected rows the keys will move, and Escape clears them',
      'Table: switch on Work in Columns (saved, and shared with the Gantt); click any column header to sort — empty values always go last',
      'Every column heading in the Table and the Gantt has a ▾ menu (or right-click the heading): sort both ways, filter or group by that column (Status, Priority, Assigned To), fit width, move left or right, hide the column — only your own view changes',
      'Work (hours) follows Duration and the people: each person\'s hours = Duration × their % × the calendar\'s hours a day, and the task\'s Work is the total (shown next to each person in the task form). Typing Work, or a person\'s hours, changes the Duration to fit; a heading shows the total of its tasks; a task with nobody keeps a typed Work',
      'Plan menu, Progress = Done / not done: tasks are Done or Not done (no 30% or 40%); marking one task Completed or In progress asks the day it finished or started (today by default)',
      'Gantt: the Columns menu lists every Table column (critical-path dates, free slack, Critical, baseline, variances, cost, WBS and more); tick one and it shows in the Gantt grid and the Table. All are off until you tick them',
      'Tick several tasks to link them in one go (Link in order / All wait on it / It waits on all)',
      'Tick several tasks and use Group to put them under a new heading (summary task)',
      'Progress chart: Burndown for Agile, S-curve (planned vs earned vs actual cost) for Waterfall, both for Hybrid; an empty chart says what it needs',
      'Private by default: you only see projects you are a member of',
    ],
  },
  {
    id: 'clients',
    title: 'Clients (Departments on Team and Enterprise)',
    icon: Building2,
    description:
      'A client is who a project is for. Clients never sign in — they get reports.',
    items: [
      'On the Team and Enterprise plans everything here says Department instead of Client — same pages, only the word changes',
      'Pick the client when you create a project, or later in the project’s Edit (Client) — or type a new name there to add the client on the spot, even before you have any',
      'The Projects page groups projects by client and can filter by client',
      'Cards / List switch on the Projects page; Show archived lists archived projects as compact rows below the active ones, with Open and Restore',
      'Risks & issues for a client: every open risk and issue across its projects in one read-only list — open an item to change it in its project. Only projects you can open are included',
      'Client report: one report across the client’s projects — save it as PDF or Word, or email it to the client',
      'Clients are added by the company owner, PMOs and project managers (Clients page → Manage clients); they can also email the client report',
      'A client is renamed, moved in the list or deleted only by the company owner, a PMO, or the project manager who added it — others see the name without those controls',
    ],
  },
  {
    id: 'schedule-review',
    title: 'Schedule Review',
    icon: ClipboardCheck,
    description:
      'A quality check of your plan with a 0–100 score — the same plan always gets the same result.',
    items: [
      'Click Review in the schedule toolbar (it also re-runs by itself shortly after you edit)',
      'Edit project, Reporting period: pick 1 week, 2 weeks or 1 month and tick the warning (on for new projects). Review then lists Tasks longer than one reporting period, by working days or planned hours; Go to task, or Cannot be split (asks why, then listed as an accepted exception)',
      'Findings point to the rows involved: missing links, long tasks, milestones with a duration, overloaded people, and more',
      'A milestone takes zero days — name it as the outcome ("Design Approved"); name tasks verb + object ("Review Design")',
      'Propose fixes suggests changes you can tick and apply, e.g. splitting a "gate" that spans days into Review → Approve → Approved, or linking the next step after a task that feeds nothing',
      'The Propose fixes button tells you what is left: "Decisions needed (N)" when only your decisions remain, a grey "Nothing to propose" when there is nothing at all (run Review again after you change the plan)',
      'Tick findings (or the tasks inside a decision) and click one to see its rows in the plan; "Delete N tasks…" asks first and Undo is in Schedule History',
      'Suggestions are grouped Critical → Low and nothing is ticked at the start; "Select all in High" ticks a whole level. Headings named "T1" or "PG" get a new name you can edit before applying',
      'Click a suggestion to see its rows: they turn amber in the schedule. Only the tick box chooses the fix',
      'Links between tasks that run at the same time sit in their own amber box (not in "Select all"): it says how far linking them would move the finish',
      '"If you apply what is ticked" shows the score and the finish before → after before you apply — red when it passes the project end',
      '"Needs your decision" lists what no suggestion fixes (overdue, no owner, past the end date, no baseline…) with buttons to the right screen',
      'After Apply the score comes first ("22 → 48 / 100"), then the finish before → after, then what is still left to fix',
      'Each level says how many problems it fixes, as the review counts them, and names them; anything ticked is always shown',
      'Right after you apply, Undo all or Undo selected (under the green result, they ask first) puts back the whole batch or only the fixes you tick; where Apply was, the button says Done',
      'It also points out bottleneck tasks (4+ unfinished tasks wait on them — shown for information, no score change) and sprints left open after their end',
      'It counts problems: one problem can take several changes — e.g. "One problem, 4 links to add"',
      'Dates don’t follow a link: a task starts before what it waits for finishes. Fixing anything makes the plan follow those links, so before you apply the box warns how many tasks move and how far, and Apply says "— 21 tasks move"',
    ],
  },
  {
    id: 'working-calendar',
    title: 'Working Calendar & Holidays',
    icon: CalendarRange,
    description:
      'Durations and every automatic date move count working days — weekends and holidays are skipped.',
    items: [
      'Open Plan tools → Working calendar in the schedule toolbar to see the working weekdays and days off (like Change Working Time in MS Project)',
      'Add a day off, or an extra working day (e.g. a cutover Saturday), for this project only',
      'Company holidays are set once in Settings → Company holidays and every project picks them up',
      'Before anything is saved you see how many tasks move and how the finish changes — then Apply or Cancel',
      'The Duration column counts working days: a Thursday-to-Friday task is 2d',
      'A date on a weekend or holiday in the task form gets a warning, but you can still save it',
    ],
  },
  {
    id: 'weekly-pm-review',
    title: 'Weekly PM review',
    icon: ClipboardCheck,
    description:
      'Every Friday Kovarti checks each of your projects and lists at most 5 decisions that need you.',
    items: [
      'For the project Manager/Owner only: Overview → Weekly PM review → Run my weekly review (any day)',
      'Not finished this period: a read-only list of tasks planned to finish by the status date that are not Completed (task, planned finish, status, owner)',
      "Friday about 7 am you get one notification for all your projects; the dashboard shows This week's reviews",
      'Looks at the finish date, slipping tasks, overloaded people, cost, plan quality, risks, overdue RAID items, waiting change requests and timesheets',
      'Why? shows the facts behind each decision; the main button opens the tab where you fix it — nothing changes until you act',
      "Dismiss asks why; it won't come back for four weeks unless it gets worse",
      "Also shows what's fine, what's uncertain, and the status colour — then Write the status report to edit and send it yourself",
      'Status reports include the schedule Timeline strip (phases, milestones, today) after the milestone table — on screen, in PDF/Word and in email',
      'AI inbox (side menu): the Weekly review agent turns what the review found into ready-made fixes — move late tasks, give an overloaded person’s task to a colleague with room, link unlinked tasks, add an action for an unhandled risk, or a reminder email you can edit and send',
      'Nothing changes and nothing is sent until you press Accept or Send; Undo puts a change back; Reject asks why and it won’t come back for four weeks unless it gets worse',
    ],
  },
  {
    id: 'raid-review',
    title: 'RAID Review',
    icon: ClipboardCheck,
    description:
      'A quality check of the risks, issues, actions, assumptions and decisions log, with a RAID health score out of 100.',
    items: [
      'For the project Manager/Owner only: click Review in the Risks & Issues tab; it re-runs by itself after RAID changes',
      'Findings follow PMI / PRINCE2 practice: high risks with no response strategy, actions with no due date, owners that are a team or two people, items filed as the wrong type, and more',
      'Rows in the list are flagged with their most important problem',
      'Propose fixes: tick the changes you want (move to Actions, name one owner, set a due date or response strategy) and apply; Undo puts them back',
      'Switch a check off for one project if it doesn\'t fit (e.g. agreed joint owners)',
      'Name the project sponsor in Edit project → Sponsor. A Critical risk or issue prompts you "Escalate to sponsor?" — nothing is sent unless you press Send to sponsor, with your own note',
    ],
  },
  {
    id: 'schedule-history',
    title: 'Schedule History & Undo',
    icon: History,
    description:
      'A record of every group change to a schedule — what it did, who did it and when.',
    items: [
      'Open Plan tools → History in the schedule toolbar',
      'Each entry shows who, when, and what changed, before → after (e.g. "Build Sprint 1: start 12 Oct → 19 Oct")',
      'Only the most recent change can be undone, and only until something else in the plan changes',
      'Deleted tasks (one or many, from anywhere in the plan) come back exactly as they were — with their links, booked hours and comments',
      'An import can be undone too: its tasks, its baseline and any people it created for unknown names',
      'Changing a task\'s dates (or linking it) moves the tasks after it to just after it, earlier or later. Completed tasks, tasks with actual dates and tasks with a date of their own stay, and the message says which and why. Undo in History puts them all back',
      'Deleting a heading that has tasks under it asks first, and the tasks under it are deleted with it (the question says how many); History and Ctrl+Z undo it',
      'Ctrl+Z on a predecessor change or a "Link selected tasks" goes through History too, so it follows the same rule: newest change only, nothing edited since',
      'Undo puts hours bookings back on exactly the days they had, even one that had been cut to fit a shorter task',
      'Accepting an AI reschedule, promoting a what-if scenario and baselines or approved timesheets: the first two are History entries you can undo; the last two are not plan edits and no longer block Undo',
      'To reverse an older change, make it again by hand — History shows exactly what it was',
      'A bulk change or delete that worked shows one message at the bottom ("Status changed on 3 tasks") with Undo — it stays 10 seconds, longer while you point at it or Tab to it',
      'If a change can\'t be saved (e.g. the server refuses it), the task goes back to its last saved version and a red message says what was not saved — close it with ✕ and try again; it is not added to Undo',
    ],
  },
  {
    id: 'goals',
    title: 'Goals & OKRs',
    icon: Target,
    description:
      'Track objectives and the key results that measure them.',
    items: [
      'Click New Goal — choose Objective, or Key result with its parent objective',
      'A key result\'s progress is current ÷ target (3 of 10 = 30%); the objective averages its key results',
      'Each goal shows its owner — "You" for your own',
      'Link a goal to a project with the Project dropdown',
    ],
  },
  {
    id: 'earned-value',
    title: 'Earned Value & Forecasting',
    icon: TrendingUp,
    description:
      'Track project health with Earned Value Management metrics and automated forecasting.',
    items: [
      'Monitor CPI, SPI, EAC, and other EVM indicators',
      'View S-curve charts comparing planned vs. actual progress — planned value comes from each task\'s own budget (booked hours × rate), and summary rows are never counted twice',
      'Actual cost keeps approved hours on a task that was later deleted: the money was spent',
      'Use auto-reschedule to adjust timelines based on current performance',
      'AI Reschedule: click a late task to find it in the schedule, mark it complete if it is really done, and untick any proposed change you do not want before you Accept',
      'On a project, More → Forecast → Performance shows the cost forecast; its AI analysis is asked for only when you press Ask AI there',
      'Forecast → AI Predictions opens with risk and budget worked out from your plan (weather too on construction, infrastructure and roads projects); press Ask AI for the AI\'s view',
      'Identify cost and schedule variances early',
    ],
  },
  {
    id: 'reports',
    title: 'Reports',
    icon: FileText,
    description:
      'Generate comprehensive reports for stakeholders and decision-making.',
    items: [
      'Status reports with executive summaries',
      'Risk assessment reports with mitigation plans',
      'Budget tracking and variance analysis',
      'Resource utilization and allocation reports',
    ],
  },
  {
    id: 'portfolio',
    title: 'Portfolio View',
    icon: Layers,
    description:
      'Get a bird\u2019s-eye view across all your projects.',
    items: [
      'Who: PMOs (and the company owner) and executives; other roles don\'t have Portfolio in their menu',
      'Cross-project Gantt chart for timeline comparison',
      'Portfolio health dashboard with red/amber/green indicators',
      'Aggregate budget and resource utilization',
      'Filter and sort projects by status, priority, or health',
      'Totals cover live projects only — archived projects and the sample project are left out',
    ],
  },
  {
    id: 'intelligence',
    title: 'Scenario Modeling',
    icon: Brain,
    description:
      'Cross-project insights and what-if planning (Insights → Scenario Modeling).',
    items: [
      'Who: project managers, PMOs and executives (not team members or viewers)',
      'Portfolio Intelligence: patterns across your projects',
      'Anomaly Detection: flags unusual project patterns',
      'AI Accuracy: how close earlier AI forecasts came to what happened',
      'What-If Scenario Modeling: compare what-if plans before you change anything — each slider has an ⓘ, Resources +/- adds or removes people, and a result marked Estimate says how it was worked out',
    ],
  },
  {
    id: 'monte-carlo',
    title: 'Monte Carlo Simulation',
    icon: Dice5,
    description:
      'Run probabilistic simulations to forecast project outcomes.',
    items: [
      'Who: project managers, PMOs and executives (Insights → Simulation)',
      'Configure and run simulations with custom parameters',
      'View confidence levels for completion dates and budgets',
      'Sensitivity analysis to identify highest-impact variables',
      'Export simulation results for stakeholder presentations',
    ],
  },
  {
    id: 'workflows',
    title: 'Workflows',
    icon: Workflow,
    description:
      'Build multi-step workflows: a trigger, then conditions, actions and approvals.',
    items: [
      'Who: project managers, PMOs and executives open Workflows (Manage section); team members and viewers don\'t have it',
      'Build a workflow from steps (trigger → condition → action or approval), or describe it and click Generate with AI',
      'A project\'s workflow runs only on that project; company-wide workflows are made by the company owner or a PMO',
      'Executions lists the 50 newest runs on your projects, naming the task or project each run was about (or saying it no longer exists)',
      'Simple "when X, do Y" rules are under the project\'s Automations tab instead',
    ],
  },
  {
    id: 'meetings',
    title: 'Meeting Intelligence',
    icon: MessageSquare,
    description:
      'Upload meeting transcripts and let AI extract key information.',
    items: [
      'Who: project managers, PMOs and executives (Manage → Meeting Intelligence)',
      'Upload or paste meeting transcripts — or pick a Teams meeting under From Teams',
      'Choose the project and schedule first — Analyze stays greyed out until they and the transcript are there',
      'From Teams: connect your Microsoft account once (your IT admin approves Kovarti one time); Kovarti reads the Teams transcript and never joins the call',
      "Check who's who: speakers are matched to project members, and your choices are remembered",
      'AI extracts action items, decisions, and risks — showing who said each one and when',
      "Meeting Coach: open the Chair's card, call items out in the meeting (\"that's an action for Tom\"), and they come back ticked with owner and date",
      'Only the PM adds items to RAID; the scorecard shows gaps (no owner, no date) and tips for next time',
      'Meeting actions live in the RAID log — Send to RAID or Import Meeting adds them there, marked with the meeting they came from; the old action-item list is read-only history',
      'Link extracted items directly to project tasks',
      'Search and review past meeting notes',
    ],
  },
  {
    id: 'lessons-learned',
    title: 'Lessons Learned',
    icon: BookOpen,
    description:
      'Capture project insights and discover patterns across your portfolio.',
    items: [
      'Record lessons with category, impact, and recommendations',
      'AI pattern analysis to surface recurring themes',
      'Filter by project, category, or time period',
      'Share insights across teams to prevent repeated mistakes',
      'A project in Planning shows one box on its Overview, "Lessons from your past projects", with your own company\'s lessons only (never the sample project\'s); no box when there are none',
    ],
  },
  {
    id: 'ask-ai',
    title: 'Ask AI',
    icon: Search,
    description:
      'Query your project data using natural language.',
    items: [
      'Ask questions like "Which projects are over budget?"',
      'AI generates charts and tables from your data',
      'On a big project a list shows up to 200 rows and says how many there are — ask about one plan, a status or a person to narrow it',
      'Get contextual recommendations and insights',
      'Export AI-generated visualizations',
    ],
  },
  {
    id: 'agent-activity',
    title: 'Agent Activity',
    icon: Activity,
    description:
      'See what the project checks found and why. The checks follow simple rules and use no AI.',
    items: [
      'Open More → Agent Activity on any project',
      'Each check logs its result: alert created, skipped (nothing wrong), or error',
      'Filter by check (Auto-Reschedule, Budget, Monte Carlo)',
      'The nightly checks are switched off on the live service; people who can edit the project can press Run AI Analysis to run them now (despite the name, it uses no AI)',
      'Summaries explain why an alert was or wasn\'t created (e.g., thresholds, metrics)',
      'Paginated log with timestamps for full audit trail',
    ],
  },
  {
    id: 'file-attachments',
    title: 'File Attachments',
    icon: Paperclip,
    description:
      'Attach files to projects and tasks with drag-and-drop uploading and version history.',
    items: [
      'Drag and drop files onto the attachment panel or click to browse',
      'Attach files to projects (in the Overview tab) or individual tasks (in the task editor)',
      'Preview images and PDFs directly in the browser',
      'Upload new versions of a file and view version history',
      'Download or delete attachments at any time',
      'Project Documents (More → Documents): uploading only stores the file — AI does nothing until the project manager opens it and clicks Analyse with AI (summary, decisions, risks, actions, links to tasks and risks)',
    ],
  },
  {
    id: 'time-tracking',
    title: 'Time Tracking & Timesheets',
    icon: Clock,
    description:
      'Log time against tasks and review weekly timesheets with estimated-vs-actual comparisons.',
    items: [
      'Open any task and click "Log Time" to record hours, date, and description',
      'Mark entries as billable or non-billable',
      'Navigate to Timesheets from the sidebar: one week, all your projects, with the hours planned for you on each task',
      'Type hours into each day; "Task so far" (time left, %) is worked out for you from approved hours',
      'Click "Submit week" — it goes to your line manager, who approves or sends it back with a reason',
      'Line managers: Timesheets → To approve. PMs: the project Hours tab shows hours waiting, and "Flag this line"',
      "Months lock on the 5th of the next month: September's hours can't change from 5 October",
      'A task\'s cost is work effort × rate: planned cost = booked hours × rate, actual cost = approved hours × rate — never typed; in the Table, Budget and Actual Cost are read-only (hover one to see where it comes from)',
      'Licences, vendors and materials go in Financials → Expenses',
      'Total Spent = labour + other costs + expenses — the same figure on the dashboard, portfolio and EVM; EVM counts each cost on the day it happened',
      'Approving updates each task: actual cost, % complete (stops at 99% until done), actual start',
      'On tasks with planned hours the % is calculated, not typed — use Mark done to finish a task',
      'Use prev/next arrows to move between weeks',
      'Switch to "Project Summary" tab to see actual vs. estimated hours per task',
    ],
  },
  {
    id: 'custom-fields',
    title: 'Custom Fields',
    icon: SlidersHorizontal,
    description:
      'Define project-specific fields (text, number, date, dropdown, checkbox) for tasks and projects.',
    items: [
      'In the project Overview tab, use "Custom Fields (task)" to define fields',
      'Choose from Text, Number, Date, Dropdown, or Checkbox types',
      'For dropdowns, add option values in the field editor',
      'Mark fields as required to enforce data entry',
      'Custom field values auto-save on blur when editing tasks or projects',
    ],
  },
  {
    id: 'network-diagram',
    title: 'Network Diagram',
    icon: Network,
    description:
      'Visualize task dependencies as an interactive network (precedence) diagram with critical path highlighting.',
    items: [
      'On the project Schedule tab, the Critical path view lists the chain in order, near-critical tasks (≤ 5 days slack) and what to watch (late or unassigned critical tasks)',
      'On the project Schedule tab, switch to the Network view (works when tasks are linked)',
      'Critical path tasks and edges are highlighted in red',
      'Hover over any node to see ES, EF, LS, LF, and total float values',
      'Zoom with the mouse wheel and pan by dragging',
      'Click "Fit to Screen" to auto-size the diagram',
    ],
  },
  {
    id: 'burndown-charts',
    title: 'Burndown & Velocity Charts',
    icon: BarChart3,
    description:
      'Track project progress with burndown/burnup lines and team velocity trends.',
    items: [
      'On the project Schedule tab, switch to the Burndown view (Agile and Hybrid projects; Waterfall projects show an S-curve instead, Hybrid both)',
      'View KPI cards: total scope, % complete, velocity, and estimated completion',
      'Burndown chart shows ideal line (dashed), actual remaining (indigo), and completed (green)',
      'A "Today" marker shows current position in the timeline',
      'Velocity chart shows tasks completed per week with an average velocity line',
    ],
  },
  {
    id: 'approval-workflows',
    title: 'Approval Workflows & Change Requests',
    icon: GitPullRequest,
    description:
      'Define multi-step approval workflows and manage formal change requests with full audit trails.',
    items: [
      'Open the Changes tab on any project (in the More menu)',
      'Click "Manage Workflows" to define approval steps, each with the company role that approves it (Project Manager, PMO, Executive …); only the project\'s Manager or Owner, or a PMO, can save them',
      'Create a change request with title, description, category, priority, and impact summary',
      'Submit a CR for approval — it progresses through each workflow step',
      'Approvers can approve, reject, or return CRs with comments',
      'View the full approval timeline showing who acted at each step',
    ],
  },
  {
    id: 'client-portal',
    title: 'Client / Stakeholder Portal',
    icon: Link,
    description:
      'Share read-only project views with clients and stakeholders via secure portal links.',
    items: [
      'In the project Overview tab, use the Portal Links section to create a link',
      'Set permissions: Gantt view, budget visibility, commenting, and reports',
      'Optionally set an expiration date for the link',
      'Copy the link and share it — no login required for recipients',
      'Stakeholders see a branded dashboard with project status, tasks, and timeline',
      'If commenting is enabled, stakeholders can leave feedback with their name',
    ],
  },
  {
    id: 'resource-leveling',
    title: 'Resources, Workload & Leveling',
    icon: BarChart2,
    description:
      'See who is overloaded, across all projects, and fix it before it happens.',
    items: [
      'Who: the Resources page is for project managers, PMOs and executives; Team Planner only for people who can change the plan',
      'A person counts at their % on a task (50% of 40 h = 20 h a week); "Assigned To" alone counts as 100%',
      "A week counts only the days a task covers (a task ending on Monday adds one day, not a week); finished and cancelled tasks don't count",
      "A person's load counts all their projects; the Overallocated Resources report shows how much is this project and how much is elsewhere",
      'Resources → Team Planner: everyone on your projects by week, all their work counted — drag a task to another person or week; you see what it does (hours, dates, linked tasks, finish, cost) before it saves, and can Undo',
      'Team Planner without a mouse: Tab to a task and press Enter to pick the person and week',
      'Resources → Workload Heatmap: everyone\'s weekly load across all live projects',
      'While you assign someone in the task form, a warning appears if it takes them over 100% that week',
      'Overbooked people (switch it on in Plan tools, Gantt, Table and Kanban toolbars): marks tasks whose person is over 100% that week, with who and when',
      'Resources → Resource Histogram: hours per working day against each person\'s own day',
      'Level Resources (schedule ⋮ menu, or project → Resources → Leveling) proposes moving non-critical tasks within their spare time; nothing changes until you Apply',
      'Every person needs an email — "Placeholder email" (name@example.com) means the real one is still to add; nothing is ever sent there',
      'Every person has a line manager, who approves their timesheets (anyone with a login, a PM too). "Set by default — check" means it was given the company owner automatically',
      'Only the company owner or a PMO chooses line managers, changes the email of someone who signs in, links a person to a login or unlinks it, or removes someone who signs in (and their login); project managers manage everyone else',
      'Not sure who yet? Assign a generic role ("Generic Developer"). Resources → Add generic role makes your own',
      'Saving a person never emails them: click Invite when you want them to log in',
      'Project → Team → Unfilled demand shows how many people the generic roles need each week; Replace… hands their tasks to a real person (undo from History)',
    ],
  },
  {
    id: 'external-integrations',
    title: 'External Integrations',
    icon: Plug,
    description:
      'Connect with Jira, GitHub, Slack, and Trello to sync tasks and send notifications.',
    items: [
      'Who: project managers and PMOs (Manage → Integrations)',
      'Navigate to Integrations from the sidebar',
      'For Jira, GitHub and Trello: click "Connect" and enter your API credentials',
      'For Slack: click "Connect Slack" and approve access in the Slack window — no credentials to copy',
      'Then click "Configure" on Slack to choose the channel, the project it covers, and which events get posted',
      'Use "Test Connection" to post a real test message and confirm it arrives',
      'Trigger a sync to pull issues/cards into your project or push tasks out',
      'View sync history to monitor successful and failed syncs',
    ],
  },
  {
    id: 'sprint-planning',
    title: 'Sprint Planning / Agile Mode',
    icon: Kanban,
    description:
      'Plan sprints, manage backlogs, track velocity, and use Kanban boards for agile workflows.',
    items: [
      'Open the Sprints tab on any project (in the More menu on Waterfall projects)',
      'Create a sprint with name, goal, date range, and velocity commitment',
      'Use the planning view to drag tasks from the backlog into the sprint',
      'Assign story points to each sprint task for capacity tracking',
      'Start the sprint and use the Kanban board to track progress (Todo → In Progress → Done)',
      'No mouse? Each card has a Move button: Enter, pick the column with the arrow keys, Enter. The points chip is a button too',
      'View sprint burndown charts and velocity history across completed sprints',
      'Actual velocity = story points of tasks Completed when you click Complete sprint; it is saved then, so reopening a task later does not change it',
    ],
  },
  {
    id: 'report-builder',
    title: 'Custom Report Builder',
    icon: FileBarChart,
    description:
      'Design custom reports with KPI cards, tables, and charts, then export to CSV or PDF.',
    items: [
      'Who: project managers, PMOs and executives (Insights → Report Builder)',
      'Describe the report you want in plain words and click Build draft: you see a draft with real figures, change it (Edit, Remove, or Change it by typing), and nothing is saved until you click Save report. Uses AI, about 1–2 cents',
      "Not in this draft says what you asked for that the builder can't show, and why",
      'Or click Start from blank to build it by hand:',
      'Navigate to Report Builder from the sidebar',
      'Create a new report template with a name and description',
      'Add sections: KPI Card, Table, Bar Chart, Line Chart, or Pie Chart',
      'Configure each section with a data source (projects, tasks, time, budgets) and filters',
      'Set group-by options to aggregate data by project, resource, status, or time period; a table with a group-by counts per group, and tasks by person show names',
      'Tick Overdue only on a tasks or RAID actions section to see only what is past its due date and not done',
      'Generate the report to see a live preview, then export as CSV or print as PDF',
    ],
  },
  {
    id: 'project-intake',
    title: 'Project Intake Forms',
    icon: ClipboardList,
    description:
      'Create intake form templates, collect project requests, review submissions, and convert approved requests into projects.',
    items: [
      'Who: project managers, PMOs and executives (Manage → Intake)',
      'Navigate to Intake from the sidebar',
      'Create a form template with custom fields (text, number, date, dropdown, textarea, checkbox)',
      'Share the form — any team member can fill it out and submit a project request',
      'Review submissions in the Submissions tab with approve/reject/notes workflow',
      'Convert approved submissions directly into new projects with one click',
      'Track submission status: Submitted → Under Review → Approved → Converted',
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: Settings,
    description:
      'Manage your profile, notification preferences, display options, API keys, and webhooks.',
    items: [
      'Sections are listed down the left in groups: You, Company, Advanced, and Danger zone at the bottom; you see only the ones for your role (up to 13)',
      'Profile tab: update your display name, email, and password — a new email needs your current password',
      'Team tab: the company owner invites members, changes roles and removes members; the owner and project managers invite guests and viewers',
      'Company holidays tab: everyone sees the list; the owner or a PMO changes it',
      'Sample project tab (owner and PMOs): load or remove the read-only example project',
      'Rate card tab (owner, PMOs and PMs; finance officers see it read-only): hourly rates by role, each with a start date — when a rate changes, add a new line; on a resource form choose Use rate card. Only they see people’s cost rates in the people lists too',
      'Support visits tab (company owner and PMOs): every time Kovarti support looked at your workspace, read-only, with the reason they gave',
      'Notifications tab: which email and in-app notifications you get, and your digest; the digest send hour is in your own time zone',
      'Display tab: dark mode, language, time zone and interface preferences',
      'Accessibility tab: your own accessibility preferences',
      'AI assistant (was AI Context): how Mjuzi answers you, including Answers: Precise ↔ Creative; everyone saves their own',
      'Connections & API keys: PMs, PMOs and the owner create keys that Can read or also Can change; everyone sees and can revoke their own keys (e.g. a Claude connection)',
      'Webhooks (roles that may change data, e.g. PMs, PMOs and the owner): register a URL and tick when to send, in plain words ("A change request is approved")',
      'Danger zone: delete your account (irreversible)',
    ],
  },
  {
    id: 'api-keys',
    title: 'API Keys & External Agent Access',
    icon: Key,
    description:
      'Create API keys so external AI agents or scripts can authenticate and interact with the application programmatically.',
    items: [
      'Project managers, PMOs and the company owner (free trial and paid plans): Settings → Connections & API keys → create a key that Can read, or Can read and Can change',
      'A key can never do more than your own role, and changes only projects you manage; "admin" is for the Kovarti platform team only and is refused',
      'Team members, viewers and executives can\'t create keys or webhooks; connecting Claude gives them read-only access',
      'The full API key (kpm_...) is shown only once — copy it immediately',
      'Use the key as a Bearer token: Authorization: Bearer kpm_...',
      'Each key has its own rate limit (default 100 requests/minute)',
      'Rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset) are included in every API response',
      'Revoke a key at any time — it is immediately invalidated; a revoked Claude connection stays off until you connect Claude again',
      'A key never changes your password or deletes your account (sign in for that); a read-only key cannot change company members or guests',
      'View usage statistics per key including request counts and average response times',
    ],
  },
  {
    id: 'webhooks',
    title: 'Webhooks',
    icon: Webhook,
    description:
      'Register webhook endpoints to receive real-time HTTP POST notifications when events occur in your projects.',
    items: [
      'Roles that may change data (project managers, PMOs, the owner…): Settings → Webhooks tab to register a new webhook; hidden for team members, viewers and executives',
      'Provide a URL and select which events to subscribe to',
      'Events you can tick: task.created, task.updated, task.deleted, project.created, project.updated, proposal.created, proposal.accepted, sprint.created, sprint.started, sprint.completed, risk.created, risk.updated, change_request.created, change_request.approved, change_request.rejected, change_request.returned, change_request.withdrawn, agent.scan_completed (only when the nightly checks run, which they don\'t on the live service)',
      'Each delivery has an HMAC-SHA256 signature in the X-Webhook-Signature header for verification',
      'Use the "Test" button to send a test ping to your endpoint',
      'Webhooks auto-disable after 5 consecutive delivery failures',
      'View failure count and last status code for troubleshooting',
    ],
  },
  {
    id: 'bulk-operations',
    title: 'Bulk Operations',
    icon: Layers3,
    description:
      'Change many tasks at once — in the schedule, or through the API.',
    items: [
      'In the Table or Gantt, tick tasks to open the selection bar: status, priority, assign, link, group, delete',
      'Group changes appear in History and can be undone',
      'POST /api/v1/bulk/tasks — create up to 100 tasks in a single request',
      'PUT /api/v1/bulk/tasks — update multiple tasks with individual field changes',
      'PUT /api/v1/bulk/tasks/status — batch update the status of multiple tasks at once',
      'All bulk endpoints return { succeeded, failed } arrays with per-item error details',
      'Operations run within a database transaction for consistency',
    ],
  },
  {
    id: 'dark-mode',
    title: 'Dark Mode',
    icon: Moon,
    description:
      'Switch between light and dark themes for comfortable viewing in any environment.',
    items: [
      'Toggle dark mode from the top navigation bar (moon/sun icon)',
      'Or set your preference in Settings → Display tab',
      'Dark mode applies across all pages, charts, and dialogs',
      'Coloured badges, avatars and the active menu item keep readable colours in dark mode; the client report stays a light document',
      'Your preference is saved and persists across sessions',
    ],
  },
  {
    id: 'agent-api',
    title: 'Agent API Overview',
    icon: Bot,
    description:
      'A summary of the full REST API surface available for external AI agents and automation scripts.',
    items: [
      'All application features are accessible via REST API at /api/v1/*',
      'Authenticate with Bearer token (API key) or JWT cookie',
      'OpenAPI/Swagger documentation available at /documentation',
      'API endpoints cover: projects, tasks, schedules, AI chat, reports, sprints, approvals, integrations, search, and more',
      'Analytics summary endpoint: GET /api/v1/analytics/summary returns pre-computed KPIs, trends, and at-risk projects',
      'Rate limiting protects the server — monitor X-RateLimit-* headers in responses',
      'Webhook callbacks deliver real-time event notifications to your agent',
      'Bulk endpoints enable efficient batch operations (up to 100 items per request)',
    ],
  },
  {
    id: 'team-access',
    title: 'Team & Access',
    icon: Users,
    description:
      'Who can see and change a project.',
    items: [
      'Add people on the project\'s Team tab as Owner, Manager or Viewer',
      'A project has one Owner. When the PM is away, the Owner, the company owner or the PM\'s line manager can start Cover on the Team tab: someone you choose can edit that project until the end date, then loses access by itself',
      'To hand a project to a new PM, the Owner or company owner chooses New Owner on the Team tab; the old Owner becomes a Manager',
      'Only a project\'s Owner or Manager can change its plan; Viewers see it read-only (buttons they can\'t use are hidden)',
      'Workload shows hours on other projects, but not their names or costs, unless you are on those projects',
    ],
  },
  {
    id: 'account-billing',
    title: 'Account & Billing',
    icon: CreditCard,
    description:
      'Manage your subscription, billing, and account settings.',
    items: [
      'Everyone: see the current plan and AI usage on Account (Ctrl+K → Go to Account & Billing)',
      'The company owner only: upgrade, change or cancel the plan, buy AI top-ups and manage payment (Stripe portal)',
      'Start on the free Trial: 7 days with every Consultant Pro feature on your own projects, 50K AI tokens, up to 3 projects and 100MB of storage; a paid plan becomes active once payment is confirmed',
      'On the trial, an analysis with nothing to work on yet (for example a simulation on a schedule with no tasks) shows an example marked "Example — not your project\'s data"; add your own data and run it again',
    ],
  },
];

export const UserGuideContent: React.FC<{ showFullGuideLink?: boolean }> = ({ showFullGuideLink = false }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">User Guide</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Everything you need to know to get the most out of Kovarti PM.
      </p>

      {showFullGuideLink && (
        <RouterLink
          to="/help/guide"
          className="flex items-center gap-3 mb-8 rounded-xl border-2 border-primary-500 bg-primary-50 dark:bg-primary-900/30 dark:border-primary-400 px-5 py-4 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
        >
          <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-300 shrink-0" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-primary-800 dark:text-primary-200">Open the full user guide</span>
            <span className="block text-sm text-primary-700 dark:text-primary-300">Every feature in detail, with search — updated with each release. This page is the quick overview.</span>
          </span>
        </RouterLink>
      )}

      {/* Table of Contents */}
      <nav className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 mb-10 border border-gray-200 dark:border-gray-700">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Contents
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-800 hover:underline"
              >
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Sections */}
      <div className="space-y-10">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {s.title}
                </h2>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-3">{s.description}</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
                {s.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export const UserGuidePage: React.FC = () => {
  return (
    <div className="p-6 md:p-10">
      <UserGuideContent showFullGuideLink />
    </div>
  );
};
