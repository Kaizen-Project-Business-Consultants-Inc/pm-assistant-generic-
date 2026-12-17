# PM Assistant -- User Guide

A comprehensive guide for using PM Assistant, an AI-powered enterprise project management platform. This guide covers every feature from initial login through advanced analytics and automation.

---

## Table of Contents

- [1. Getting Started](#1-getting-started)
- [2. Projects](#2-projects)
- [3. Schedules and Tasks](#3-schedules-and-tasks)
- [4. Views](#4-views)
- [5. Critical Path](#5-critical-path)
- [6. Baselines](#6-baselines)
- [7. Earned Value Management (EVM)](#7-earned-value-management-evm)
- [8. Resources](#8-resources)
- [9. Workflows](#9-workflows)
  - [Change Requests & Approval Workflows](#change-requests--approval-workflows)
- [10. Sprints](#10-sprints)
- [11. Time Tracking](#11-time-tracking)
- [12. Reports](#12-reports)
- [13. Monte Carlo Simulation](#13-monte-carlo-simulation)
- [14. AI Features](#14-ai-features)
- [15. Templates](#15-templates)
- [16. Integrations](#16-integrations)
- [17. Intake Forms](#17-intake-forms)
- [18. Portfolio](#18-portfolio)
- [19. Intelligence and Scenarios](#19-intelligence-and-scenarios)
- [20. Lessons Learned](#20-lessons-learned)
- [21. Agent Proposals](#21-agent-proposals)
- [22. Settings and Account](#22-settings-and-account)
- [23. Dark Mode, Language, and Time Zone](#23-dark-mode-language-and-time-zone)
- [24. Goals / OKR Tracking](#24-goals--okr-tracking)
- [25. Bulk CSV / Excel / XML Import](#25-bulk-csv--excel--xml-import)
- [26. Resource Management Page](#26-resource-management-page)
- [26b. Resource Management Enhancements](#26b-resource-management-enhancements)
- [27. EVM Dashboard Page](#27-evm-dashboard-page)
- [28. Notifications Center Page](#28-notifications-center-page)
- [29. Dashboard Widget Customization](#29-dashboard-widget-customization)
- [30. Dashboard & Projects](#30-dashboard--projects)
- [31. RAID Log](#31-raid-log)
- [33. Scrum Enhancements](#33-scrum-enhancements)
- [34. Project Grouping (Folders/Spaces)](#34-project-grouping-foldersspaces)
- [35. Resource Request/Approval Workflow](#35-resource-requestapproval-workflow)
- [36. Cookie Consent & Analytics](#36-cookie-consent--analytics)
- [37. Product Roadmap](#37-product-roadmap)
- [38. User Feedback](#38-user-feedback)
- [39. Automation Engine](#39-automation-engine)
- [40. Document Intelligence](#40-document-intelligence)

Also: [Tips](#tips) · [Need Help?](#need-help)

---

## 1. Getting Started

### Signing Up

1. Navigate to the PM Assistant URL in your browser.
2. On the landing page, click **Get Started** — this scrolls to the **Pricing** section.
3. Choose your plan:
   - Click **Start Free Trial** for a 7-day free trial (no credit card required).
   - Click **Subscribe** on a paid plan (Consultant Basic, Consultant Pro, or SME) to go straight to checkout.
4. Fill in the short sign-up form: **Your name**, **Work email** (you sign in with it — there is no separate username), **Company** (optional; leave it blank to use your name) and a **Password** of at least 8 characters. Use the eye button to check what you typed.
   - Check the **Terms of Service** checkbox — the **Start my free trial** button stays disabled until you accept.
   - If you were invited to join an organization, the form shows **"Join [organization name]"** and pre-fills the organization context automatically.
   - **Paid plans** (October 2026) use the same form with **Subscribe to [plan]** at the top: **Your name**, **Work email**, **Company name** — required for the Team (SME) and Enterprise plans, optional for the Consultant plans — and a **Password**. Team plans also choose their number of seats. **Continue to Payment** takes you to Stripe's payment page; the name and company you typed name your account and your company (they are not asked again during setup).
   - **Or click Sign up with Google** at the top of the form (when your company's Kovarti has it switched on). Pick your Google account; Google has already confirmed your email, so you go straight in — no form, no confirmation email. It follows the same rules as the form: the free trial, your chosen paid plan's checkout, or an invitation (which must be opened with the Google account of the invited address; if you already have a Kovarti account, Continue with Google from the invitation signs you in and adds you to the inviting company). You have no Kovarti password; to connect Claude, which needs one, set a password with **Forgot password?** on the sign-in page.
5. Verify your email address using the link sent to your inbox. **On a paid plan the link is sent once your payment goes through**, not while you are on the payment page. After paying you see **Payment received · [plan]** and **One last step: confirm your email** (for a moment it may say **Checking your payment…**) — click the link in the email and the page moves on by itself. If you leave the payment page without paying, the app shows **Finish your payment**: your account is ready but the plan isn't paid, and the confirm link comes once it is. **Choose your plan and pay** opens Pricing; **Change it** there corrects your address without sending anything yet. **Wrong address? Change it** (under the Resend button) lets you correct a mistyped email: type the right one and **your password**, then click **Save**; the link goes to the new address ("Sent to …") and the old link stops working. An address that already has a Kovarti account can't be used. Once your email is confirmed, change it in **Settings › Profile** instead. Left without paying? The reminder email two days later has a **Confirm email and continue** button: confirm, sign in, and finish checkout. Signing in before confirming shows **Send me a new confirmation link** under the message. The link lasts 24 hours; if you don't confirm, we email you a fresh link a day later and again three days after you signed up. Can't find it? In Gmail look in the **Updates** tab, then Spam or Promotions. Always use the **newest** email: an older link stops working once a newer one is sent. If a link doesn't work, the page tells you why and offers **Send me a new link** — type your email and a fresh one arrives.
6. **Get started.** You land straight on your **Dashboard** — no setup form. A **Get started** card there walks you through the first steps, and a **Finish your profile** box beside it asks for anything sign-up didn't (all optional). See **First Login — Get started** below.

> **Note:** Each email address is eligible for one free 7-day trial. If you previously had an account that was deleted, you can still register again with the same email, but you will need to select a paid plan — the free trial will not be available a second time.

> **Paid-plan features:** If your trial or plan doesn't include something you try to do (for example a company-wide workflow or a portal link), a **Part of a paid plan** window opens with **View Plans** — nothing you've set up is lost. Pages that merely load in the background never pop this window up.

> **Trial reminders:** You'll receive email reminders at 7 days, 3 days and 1 day before your trial ends, plus a final notice when it expires. These emails include a direct link to the pricing page so you can upgrade with one click. After your trial ends, your account becomes read-only — all your data is preserved and you can subscribe at any time to restore full access.

### Logging In

1. Go to the login page (`/login`) and enter your **email** and password. (There are no usernames any more; an older account that had one can still sign in with it.)
2. Click **Sign In**. You will be redirected to the **Dashboard**.
   - **If sign-in is refused, the message says why** (October 2026): **There's no Kovarti account for this email** — click **Create one** or check the spelling; or **That password isn't right** — click **Reset it** to get a reset link.
   - **Continue with Google** (when shown) signs you in with your Google account instead. The first time, if you already have a Kovarti account with that address, the **You already have a Kovarti account** page asks for your Kovarti password **once** (or click **Forgot your password? Email me a link to link Google instead** and use the button on the page the email opens). This proves the account is yours — Google is never linked to an existing account automatically. After that, Continue with Google signs you straight in.
   - If Google sign-in can't go ahead, the sign-in page says why and what to do (for example "You cancelled at Google. Nothing was changed."). A Google address with no Kovarti account is sent to the **Pricing** page with a note — choose the free trial or a plan there, then click **Sign up with Google** on the next page. (From an invitation, you stay on the invitation's sign-up page instead.)
   - An account made with Google has no password: typing one shows "This account signs in with Google…". Use Continue with Google, or set a password with **Forgot password?**.
   - Linking an account whose email was never confirmed confirms it and removes the password it was given (anyone could have chosen it); set a new one with Forgot password? if you want one.
3. If your account has been flagged for a password change (e.g., auto-created via invite, or set by an admin), you will be redirected to the **Change Password** page instead. Enter your temporary password and choose a new one (minimum 8 characters). You cannot access any other part of the app until the password is changed.
4. If your session expires, you will be returned to the login page automatically.
   - **"Verifying you are human" box:** after 3 failed sign-ins from your network (your home or office connection) within 15 minutes, a small Cloudflare box appears above **Sign In**. It usually ticks itself in a second or two; **Sign In** waits until it does. The same box appears on **Forgot password?** after 3 requests. If it says "Verification failed", reload the page and try again. If the page says **The security check could not load**, reload the page; if it keeps happening, turn off ad blockers for kovarti.com or contact support. Signing in correctly starts the count again.
5. Use **Forgot Password** if you need to reset your credentials. A reset link is emailed to you (expires after 24 hours). Clicking the link and setting a new password automatically verifies your email address, so you will not be prompted to verify it again after a reset. If the reset link has expired or is invalid, the page shows a **"Request a new reset link"** button so you can request a fresh one without navigating away.

### First Login — Get started

Since October 2026 your first sign-in opens the **Dashboard**, not a setup form. (The old "Welcome to Kovarti PM — Tell us about yourself" screens and the welcome pop-up are gone; an old link to `/onboarding` opens the Dashboard.)

**Confirming your email with two tabs open:** the confirm link opens in a new tab, which carries straight on into Kovarti. The "check your email" tab you left open then says **You're confirmed — Kovarti is open in the other tab. You can close this one** (or click **Continue here instead**). If you open the link in another browser or on your phone, the waiting tab moves on by itself.

#### The Get started card

The card shows up to four steps, in this order. The next step is highlighted; finished steps are ticked.

1. **Invite your people** — company owners on the **Team** plan only. **Invite** opens a window where you add several people at once: their **Email**, **Name** (what the team will see — without one, the start of their email is used) and **Access**: Project Manager, Team Member or Executive (each marked **Paid seat**) or Viewer (**Free**). Below the list, Kovarti says what the invites do to your bill before you send — for example "You have 3 seats and use 1. These invites fit in your seats, so your bill doesn't change", or "These invites add 1 seat: $19 more a month". Click **Send N invites**. Each person gets an email with a temporary password. Click **I'll invite later** to skip; you can invite any time from **Settings → Team**.
2. **Create your first project** — **Create** opens **New Project**. The **Client or department** box is optional (on the Team plan there is no client to set up first: one company, one list of people).
3. **Choose who's on it** — right after you create the project, a **Who's on [project]?** window lists the people in your company (not you — you're the Owner). Everyone is ticked as **Manager** except company Viewers (unticked, as Viewer); change any tick or role, then click **Add N people**, or **Skip for now**. People who haven't signed in yet can still be added. You can do the same later on the project's **Team** tab, or with the card's **Choose** button.
   - **Viewer** — can see the project. Can also update the RAID items assigned to them (status, progress updates, comments, attachments), log their own time, post their own sprint standups, retrospective notes and votes, and update the RAID actions they own — meeting actions included, since they live in the RAID log. Changing the sprint itself, adding to RAID, and anything Mjuzi does to a project stay with the Manager/Owner. You only ever see projects you're on — in dashboards, reports, exports and Mjuzi's answers (admins, PMO and executives see the whole portfolio). Lessons Learned stay shared across the organisation. On the Resources screens you still see how busy each person is across all projects, but work on projects you're not on shows as **"Work on another project" / "Other projects"**, without names or costs. Buttons for things you can't change are hidden, and a blue **View only** note at the top of the Sprints, Automations, What-if and Meeting Minutes screens says what you can still do. Clicking a task's name in the Table or Gantt (or its pencil) opens **Task details** (Nov 2026): the plan's fields are locked, with no Add person, Add Predecessor, remove or Mark done buttons and a Close button instead of Cancel; you can still log your own time and comment on the task, and see and download its files; custom fields and checklists are locked (no Initialize button).
   - **Manager** — can change the project: tasks, dates, links, RAID items, change requests, imports, AI changes. AI suggestions on project data (suggest a mitigation, AI task estimate, AI project analysis, optimise schedule, strategic risk scan) are for the Manager/Owner too — they're hidden from everyone else.
   - **Owner** — everything a Manager can do, plus make other people Owner, remove members and delete the project. A project always keeps at least one Owner.
   - The **Editor** role was removed in September 2026; anyone who had it is now a Viewer.
4. **Build the plan** — **Open plan** opens the project's Schedule: start from a template, import a schedule file, or add tasks.

On the free trial and the Consultant plans there is no invite step (those plans invite viewers only, from **Settings → Team**), so the card starts at **Create your first project**.

**Finish your profile** (beside the steps) — all optional:
- **Name and company** — from sign-up; **Change** fixes either (only the company owner can rename the company — useful after a Google sign-up, where the company starts as your own name).
- **Phone (optional)** — Kovarti uses it only to help you with your account, never shares it and never sends texts. Change or remove it later in **Settings › Profile**.
- **Your role** — Project manager until you pick another (Team member, Executive, Scrum master). Only while the card is showing.
- **Time zone** — **Set it** opens **Settings → Display**.

When every step is done the card says **You're all set** — click **Close**. **Hide this card** closes it any time. Either way it doesn't come back.

#### People you invite

An invited person signs in with the temporary password from their email and chooses their own password. Next they see **You've joined [company]** — **Is this your name? Your team will see it.** **Yes, that's me** carries on; **Change it** lets them type their name and **Save and continue**. Then they go straight to their project (if they're on exactly one) or the Dashboard. They don't see the Get started card — their company is already set up.

> **Abandoned checkout:** If you chose a paid plan but did not complete payment, your account is created but not activated, and a banner invites you to finish checking out. You are not placed on the free trial — the trial is for people who chose the free plan, and choosing a paid plan is a different decision. Nothing is charged until you complete payment. Finish checkout at any time from the **Pricing** page and your account opens immediately. If you never do, we send one reminder after two days and close the empty account after two weeks.
>
> If you did pay but the confirmation was delayed, the app re-checks with Stripe the moment you return, and again once a day, so a completed payment is always picked up.

> **Starter templates:** Every new account comes with 6 project templates pre-loaded in your library (Software Development, Construction Project, Marketing Campaign, Product Launch, IT Infrastructure, and Event Planning), so you can create a structured project immediately without building from scratch.

### Dashboard Overview

All users see a single **Unified Dashboard** with customizable widgets:

- **KPI Tiles** -- 4 cards: Portfolio Health, Overdue Tasks, Open Risks (with how many projects are at risk) and Budget. Each has a coloured bar across the top and its number in the same colour — teal when things are fine, amber to watch, coral (red) only when something is wrong. Click a card to see the detail. The dashboard's other cards carry a coloured bar too, and labels (status, priority) are soft coloured tags.
- **Portfolio Intelligence** -- AI-generated health score, risk summary, budget status, and key insights.
- **Projects Table** -- Sortable table with health score, status, priority, progress, budget, and end date. Click any row to open the project. If you have no projects yet, the table shows a **New Project** button in place of the empty list — click it to create your first project.
- **Issues Trend** -- Chart showing issues created vs resolved per week.
- **Milestones** -- Upcoming milestones with days-until badges.
- **Budget Watch** -- Portfolio summary row (total allocated/spent, utilization %, over-budget count), top 5 projects by spend % with burn-rate-vs-progress indicators and progress markers.
- **Recent Activity** -- Latest notifications. Click any notification to navigate to the linked page and mark it as read. Includes a "View All" link to the full notifications page.
- **Health Trends** -- Sparkline health history per project.
- **Sprint Velocity** -- Per-project velocity sparklines with average, trend arrow, sprint-over-sprint delta %, and commitment ratio (delivered vs committed). Portfolio aggregate row when multiple agile projects exist.
- **Sprint Snapshot** -- Active sprints across projects with day progress, task completion bar, and velocity trend (off by default).
- **Goals** -- Objectives sorted by urgency with progress bars, status badges, and due dates (off by default).
- **Team Workload** -- Summary stats (active/overallocated count), per-resource task counts with horizontal bars, overload warnings (15+ tasks), multi-project overallocation alerts (3+ projects), and capacity display (off by default).

**Scope toggle**: If you have fewer projects than the full portfolio, a **My Projects / All Projects** toggle appears. Switching scope updates all widgets.

Click **Customize** next to the dashboard title to toggle widget sections on/off. Your selections are saved automatically and persist across sessions. The opt-in widgets (Sprint Snapshot, Goals, Team Workload, Change Requests) are off by default — enable them via Customize.

**Widget sizes**: Each widget can be resized independently. Hover over a widget to reveal the resize handle and click it to cycle through **Full width** (default), **Half width** (2-column), and **Third width** (3-column). You can also use the **F / H / T** buttons shown next to each widget checkbox in the Customize dropdown. Click **Reset Layout** in the Customize dropdown to restore all widgets to their default sizes and order.

### Sidebar Navigation

The left sidebar is grouped into sections. Some items only show for certain roles: team members and viewers see only the pages they can use (the others are left out of their menu, and typing their address opens the Dashboard).

| Section | Menu item | What it's for | Who |
|---------|-----------|---------------|-----|
| **Work** | Dashboard | Portfolio overview with KPI tiles, daily briefing, and widgets (default landing page) | Everyone |
| | Projects | Create and manage projects | Everyone |
| | Clients | Projects grouped by client; each client's risks & issues and client report | PMs, PMO, executives |
| | Portfolio | Cross-project Gantt and portfolio view | PMO, executives |
| **Manage** | Resources | People list, Team Planner, workload heatmap, histogram, capacity forecast | PMs, PMO, executives |
| | Meeting Intelligence | Meeting transcript analysis, RAID import, and history | PMs, PMO, executives |
| | Lessons | Lessons learned knowledge base | Everyone |
| | Change Requests | Change requests across your projects | PMs, PMO, executives |
| | Workflows | DAG-based automation workflows | PMs, PMO, executives |
| | Intake | Project intake forms and submissions | PMs, PMO, executives |
| | Integrations | Jira, GitHub, Slack, Trello and calendar connections | PMs, PMO |
| **Insights** | Analytics | Summary analytics and dashboards | PMs, PMO, executives |
| | EVM Dashboard | Earned value KPIs, trend charts, forecasts, and AI predictions | PMs, PMO, executives |
| | Simulation | Monte Carlo schedule simulation | PMs, PMO, executives |
| | Scenario Modeling | What-if scenarios and cross-project analysis | PMs, PMO, executives |
| | Reports | Pre-built report templates | Everyone |
| | Report Builder | Custom report designer | PMs, PMO, executives |
| **Mjuzi AI** | AI Query | Natural language questions about your data | Everyone |
| | AI Proposals | Proposals waiting for a PM's decision | PMs, PMO |
| **Personal** | Notifications | All your alerts | Everyone |
| | Timesheets | Your weekly timesheet, and approvals if you're a line manager | Everyone |
| | Goals | Objectives and key results | Everyone |
| | My Feedback | Feedback you've sent us | Everyone |
| | Settings | Your profile and preferences; team, rate card and company settings for those who manage them | Everyone |

The company owner works as PMO, so sees the PMO items. **Help** is in the menu under your name (top right) → **Help & Support**. **Account** (plan and billing) opens from the command palette (Ctrl+K → **Go to Account & Billing**), or from **View usage details →** under the AI usage bar when that bar is showing.

**Pages your role can't open (October 2026).** The "Who" column is also what you can open by typing an address. If your role can't use a page — for a team member, viewer or any other role that isn't Admin, Executive, Project Manager or PMO: Clients, Portfolio, Resources, Meeting Intelligence, Change Requests, Workflows, Intake, Integrations, Analytics, EVM Dashboard, Simulation, Scenario Modeling, Report Builder and AI Proposals — typing its address (or a deeper one such as `/workflows/…`) takes you to the Dashboard, and Back returns you to where you were. Links to those pages are hidden for you too: in the command palette (Ctrl+K), dashboard widgets, notifications, breadcrumbs and the Workload Heatmap links. Everything you reach from inside your projects still works — the project pages, a client's **Risks & issues** and **Client report** from the Projects page, Help, Settings, Timesheets, Goals and Account. Guests (invited outside collaborators) also don't get Resources, Workflows, Intake, Integrations or Change Requests.

**Account page.** Everyone sees the company's plan and AI usage. **Manage Billing**, **Buy More Tokens**, the seat buttons and **View Plans & Subscribe** are shown only to the company owner, because billing is the owner's; others see "Your company's owner manages the plan, payment and AI top-ups." The trial banner, the "Part of a paid plan" window and the public **Pricing** page work the same way.

The sidebar can be collapsed using the toggle at the bottom. On mobile devices, it slides in as an overlay.

Your UI layout preferences — theme (light/dark), sidebar collapsed state, AI panel open state, schedule view mode, and projects view mode — are automatically synced to the server. When you log in from a different device or browser, your layout preferences are restored automatically.

When you've used 70% or more of the month's AI allowance, an **AI usage** bar appears near the bottom of the sidebar (a ring when the sidebar is collapsed): amber ("AI usage high"), turning red ("AI usage critical") at 90%. Below 70% it isn't shown. **View usage details →** under the bar opens **Account**, where the full usage meter is.

### Command Palette

Press **Ctrl+K** (or **Cmd+K** on Mac) to open the Command Palette. Type to quickly search and navigate to any page, project, or action. Use the **up and down arrows** to choose an item and **Enter** to open it — Enter always opens the highlighted item, and screen readers announce each item as you move and say how many results were found (or that none were). The global search covers 9 entity types — **projects, tasks, RAID items (risks/issues), goals, lessons learned, resources, change requests, sprints, and task comments** — with all queries running in parallel. Results appear grouped by category with contextual badges: severity (color-coded) for RAID items, priority for tasks, progress bars for goals, and record IDs (e.g., "R-001") for RAID items. Search matches whole words and word beginnings (since October 2026): every word you type must appear, so "sched rev" finds "Schedule review", but a word fragment from the middle of a word ("edule") no longer matches; very short searches (one or two letters) and common words like "the" still match anywhere. Clicking a result navigates to the relevant page. If one entity type is temporarily unavailable it is silently omitted rather than blocking the whole search. The Command Palette fully supports dark mode — modal background, search input, ESC badge, badge colors, quick action items, results, and empty state all adapt to the active theme.

### Notifications

**Daily deadline email (October 2026).** One email a day per plan at 08:00 in your own time zone, not one per task: e.g. **"DBJ-LMS: 2 overdue, 3 due this week"**, listing what's overdue (going back 60 days) and what's due today or in the next six days; a project with more than one plan names the plan too (up to 8 of each, then "…and N more"). You get your own tasks; a project's Managers and Owners get the whole plan, and if you're both you get one email. **Open these 5 in the schedule** opens the plan with those tasks marked and a note at the top, **From your email: 2 overdue, 3 due this week — marked below**, with **Show only these**, **Show all** and **Close**. The in-app notification opens the same view. Turn the email off under Settings › Notifications › **Deadlines & Overdue**.

The bell icon in the top bar shows unread notifications. Click it to view alerts about task changes, workflow approvals, schedule delays, and other events. You can mark individual notifications as read or clear all at once.

---

## 2. Projects

### Creating a Project

Click **Create New Project** from the Dashboard or Projects page. You'll see three options:

> **Project code and name (October 2026):** every project gets a code automatically — **PRJ-001**, **PRJ-002**, … — that never changes. It shows next to the project's name (project header, Projects page, status reports) and you can search the Projects page by it. Two live projects can't share a name: if you pick a name another live project already uses, Kovarti says so ("A project called … already exists") and, if you can see that project, offers **Open it**. Archived projects free their name for reuse.

**Blank Project** -- Start with an empty project. Fill in the project name, start date, methodology, and optional budget/location, then click Create.

**Client (every way of making a project, October 2026)** -- the project details step (Blank Project, From File and From Template) has the same optional **Client** box as setup — **Client or department** on SME and Enterprise plans. Start typing to pick one of your clients; if you have none yet (or it's a new one), type the name and choose **+ Create client "…"** — the client is added and the project goes under it in one go. Leave it blank for no client. Only the company owner, PMOs and project managers can add clients, so only they get this box; anyone else picks from the list of existing clients (shown once there is one).

**From File** -- Import tasks from an existing Excel (.xlsx/.xls) or CSV file:
1. Upload your file (drag-and-drop or browse). For multi-sheet Excel files, select the sheet to import.
2. **Column Mapping** -- The system automatically maps your spreadsheet columns to task fields using three layers:
   - *Exact aliases* -- Recognizes Microsoft Project (MPP) column names: "Task Name", "Finish", "Resource Names", "% Complete", "Duration", "Notes", plus common alternatives like "Activity", "Responsibility", "Planned Start Date", "Actual Start", "Actual Finish", "Baseline Start", "Baseline Finish", "Baseline Duration", and "Baseline Cost".
   - *Fuzzy matching* -- Catches misspellings and abbreviations (e.g., "Stat Date" maps to Start Date).
   - *AI suggestions (when you ask)* -- If columns are still unmapped, press **Suggest the unmapped columns with AI**: Claude looks at them and a few of their values and suggests mappings (shown with a sparkle icon). Mappings you chose yourself, even while waiting, are kept. If the AI can't answer, a message says so and you can press the button again. It only suggests **Notes** for a column whose heading means notes. Falls back gracefully if AI is unavailable.
   - *Phase / Group* -- Map a column to **Phase / Group** and each different value in it becomes a phase, with its tasks underneath. Columns named Phase, Group, Category, Section, Stage or Workstream are picked automatically, and so is a column named **Task** when another column (such as "Activity") already holds the task names -- e.g. a sheet whose Task column says T1, T2… gets phases T1, T2… (rename them after import if you like).
   - *Status and progress* -- A row with an Actual Finish date comes in as Completed (even if it says "Delayed" because it finished late), and Completed rows come in at 100% unless your file has a % Complete column. One-day rows named like a milestone ("Gate 3 – UAT Sign-off") come in as milestones; multi-day gates stay as tasks.
   - You can manually override any mapping using the dropdown selectors.
   - *Skip* -- Set any column to "-- skip --" to exclude it from import. All unmapped columns default to skip.
3. Review the data preview, then click **Next: Project Details**.
4. Fill in project name, start date, methodology, and budget. Click **Create Project** -- the project, schedule, and all imported tasks are created in one action.

**From Template** -- Choose from pre-built project templates organized by category (Consulting, IT & Software, Construction, Infrastructure, Roads & Bridges, Marketing, Operations, General; Marketplace appears once it has templates). Consulting holds the engagement templates (system implementation, discovery and assessment, process improvement, PMO support).

**Starter RAID: review.** Every built-in template brings 4–6 typical risks, assumptions, dependencies and actions for that kind of project (for example, on a cloud migration: "Hidden dependencies between systems", "Write and test the rollback plan"). On the create form they are listed under **Starter RAID: review**, all ticked — untick any that don't apply, and only the ticked ones go into the new project's Risks & Issues log.

**Placeholder roles.** Each built-in template knows the roles its work needs — a commercial building needs a *Structural Engineer*, *Surveyor* and *Construction Trades*; a cloud migration a *Cloud Engineer* and *Network Engineer*. The create form lists them under **Placeholder roles**. When the project is made, every work task is assigned to the generic role for its kind of work: a generic role your company already has is reused (your client's own first, when the project is for a client), and any it doesn't have yet is added once to **My resources** (e.g. *Generic Structural Engineer*), costed from your rate card for that role. Swap in real people later with **Replace…** on the Resources page. If you switched a generic role off, it isn't added back — its tasks are left for you to staff. The list on the form follows the tasks you keep ticked.

### Editing a Project

Open a project from the Dashboard or Projects page. Edit any field (name, description, status, priority, methodology, budget, dates, assigned PM) and save your changes. Changing the methodology immediately updates the tab ordering, readiness bar, and context cards.

### Archiving a Project (instead of deleting)

When a project is finished or stopped, **archive** it: in the **Projects** list, press the **Archive project** button on its card (the project's Manager or Owner can do this). An archived project leaves your active lists and totals, and every record is kept. You can **Unarchive** it at any time.

**Finding archived projects (October 2026).** Press **Show archived** on the Projects page. Your active projects stay where they are, and the archived ones appear below them in their own **Archived (N)** section, folded until you open it: one compact row each (project, client, type, the day it was archived, end date), newest first, 25 to a page. **Open** shows the project read-only; **Restore** (for people who can change data) brings it back to the active list. The **Cards / List** switch at the top chooses how active projects are shown and is remembered for you.

**Deleting** is only possible on single-user plans (trial and consultant), and only for the project's Owner: **Edit project → Delete Project**, then type the project's name to confirm. This removes the project and all its schedules, tasks and data for good. On team plans (SME and Enterprise) projects can't be deleted — archive them instead. The sample project can't be deleted.

### Clients (October 2026)

On the **Team** and **Enterprise** plans this page, the side-menu item, the project's Details card, the New Project box and the reports say **Department** instead of Client (October 2026): those companies run their own projects. Same data and pages — only the word changes. Consultant plans and the free trial keep **Client**.

A **client** is who a project is for — a customer, or an internal department you deliver to. Clients never sign in to Kovarti; they get reports. (Clients used to be called *project groups*.)

- **Who manages clients:** the company owner, PMOs and project managers. Open **Clients** in the sidebar (or the **Clients** button on the Projects page) and press **Manage clients** to add one. **Renaming, recolouring, moving in the list or removing a client** is for the company owner, a PMO, or the project manager who added that client (a project manager moves their own clients among their places; everyone else's stay put) — other project managers see its name without those controls (October 2026). Removing a client doesn't touch its projects — they just show under *No client*.
- **Giving a project its client:** when you create a project (blank, from a file or from a template), pick it in the **Client** box on the project details step — or type a new name to add the client there and then, even before your company has any. To change it later, open the project and use **Edit project** → **Client**: pick another client, type a new name (the client is added, then the project goes under it), or clear the box for no client (only people who can edit the project see this). People who can't add clients pick from the existing list instead.
- **Projects page:** projects are grouped under their client (with a *No client* section for the rest), and the **Filter by client** box shows just one client's projects. Each client heading has links to its **Risks & issues** and its **Client report**. The client's name also shows next to the project code on each card.
- **Risks & issues for a client** (*Clients → Risks & issues*): every risk, issue, action and decision across the client's projects in one list, with totals for open risks, open issues, high / critical items and overdue actions. Use **Show** to switch between open risks & issues, all RAID items, or high & critical only. The list is **read-only** — each project keeps its own register; click an item's title to open that project's RAID tab and change it there. Only projects you can open are included.
- **Client report** (*Clients → Client report*): one report across all the client's projects — status, late tasks, next milestones, budget and a timeline for each project, plus what needs attention and what changed. Save it as **PDF** or **Word**. The company owner, PMOs and project managers can also press **Email to client**, type one or more email addresses (separated by commas) and **Send**.

### Project Detail View

#### Methodology-Aware Layout

The project detail page adapts its layout based on the project's **methodology** setting:

| Aspect | Waterfall (default) | Agile | Hybrid |
|--------|-------------------|-------|--------|
| **Default view** | Gantt | Kanban | Gantt |
| **Primary tabs** | Overview, Schedule, Team, Risks & Issues, Financials | Overview, Sprints, Backlog, Schedule, Risks & Issues, Team | Overview, Schedule, Sprints, Backlog, Risks & Issues, Team |
| **Context card 1** | Progress % | Velocity (avg pts/sprint) | Progress % |
| **Context card 5** | Status | Sprint count | Velocity (avg pts/sprint) |

#### Context Cards

The project detail page shows 5 context cards at the top: the first and last cards adapt to methodology (see above), while cards 2-4 are always **Budget**, **Timeline**, and **Risks** (open risk count with critical alert).

#### Readiness Bar

Below the context cards, a **readiness bar** guides new project setup. The steps change per methodology:

- **Waterfall:** Tasks, Predecessors, Resources
- **Agile:** Backlog, Sprint, Team
- **Hybrid:** Tasks, Sprint, Resources, Predecessors

Each step turns green when complete. All steps are data-driven and auto-detect completion (tasks exist, predecessor links exist, resources assigned, sprints created). Dismiss the bar with the X button.

#### Tabs

The project detail page shows a few **primary tabs** plus a single **More** menu at the end of the tab bar (when you open a tab from More, the More button shows that tab's name). Which tabs appear as primary depends on the project methodology:

| Methodology | Primary tabs (left → right) | Also in **More** |
|-------------|----------------------------|------------------|
| **Waterfall** | Overview, Schedule, Team, Risks & Issues, Financials | Changes, Sprints, Backlog, What-If |
| **Agile** | Overview, Sprints, Backlog, Schedule, Risks & Issues, Team | Financials, Changes, What-If |
| **Hybrid** | Overview, Schedule, Sprints, Backlog, Risks & Issues, Team | Financials, Changes, What-If |

**More menu (all methodologies):** Hours, Files, Forecast, Resources, Agent Activity, Automations, Doc Intelligence — followed by the methodology's extra tabs above. (Until October 2026 Hours was called *Time* and Forecast *Insights*.)

**Set up this project.** The project's PM sees one short checklist above the tabs — *Set up this project: 1 of 5 done* — with its steps: **Tasks**, **Link tasks** (tasks that wait for others; this builds the critical path), **Team** (people on this project), **Budget** (opens Edit project) and **Risks** (the first risks or issues). Agile projects start with Backlog and Sprint instead of Tasks and Link tasks; Hybrid adds Sprint. Click a step to go and do it. It hides itself once every step is done, or with its ✕. (Until October 2026 there was also a separate "Get Started" card on Overview; the two are now one list.)

**Forecast** has two parts: **Performance** (earned value and cost forecast) and **AI Predictions** (what is likely to happen: task priorities, tasks likely to slip, scope creep, risk outlook, budget forecast — and weather impact on construction, infrastructure and roads projects only). The S-curve is on the Schedule tab, not repeated here. The **Weekly review** opens from its card on the Overview tab (project's PM only).

Opening Forecast doesn't ask the AI anything. Performance shows the figures, with an **Ask AI** box for the AI's forecast; AI Predictions shows risk and budget (and weather, on outdoor projects) worked out from your plan, with an **Ask AI** button at the top for the AI's view. An AI answer someone asked for in the last 30 minutes shows straight away, and the banner says which source each part shows — for example "Risk: AI answer from 14:32. Weather and Budget: worked out by rules."

> **Note:** The RAID log is labelled **Risks & Issues** in the tab bar. The tab badge shows the **critical-item count only** (not the total of all open items) to surface the most urgent items at a glance.

The **Overview** tab presents 15 information cards in a responsive grid layout. Cards can be **drag-and-drop reordered** (grip handle on hover) and **shown/hidden** via a Customize dropdown. Card order persists in localStorage.

Available cards:

- **Task Summary** -- Total, completed, overdue, and in-progress task counts with a donut-style breakdown.
- **Timeline Progress** -- Elapsed vs complete percentage with on-track/behind/overdue indicator and progress bar.
- **Key Milestones** -- Up to 5 milestones sorted by date with status icons and dates. Click to navigate to the Schedule tab.
- **Health Score** -- Current project health score with a 30-day **sparkline trend chart** (SVG) showing health history. Trend arrow (up/down/stable) with colour coding.
- **EVM Metrics** -- CPI and SPI gauges with earned value, planned value, and cost/schedule variance. Click to open **Forecast → Performance**.
- **Budget** -- Budget allocated vs spent with utilization percentage bar, currency formatting, and over-budget warning.
- **Due Soon** -- Tasks due within the next 7 days, sorted by urgency.
- **RAID Summary** -- Grid showing open risks, open issues, open actions, pending decisions, open assumptions, and open dependencies with critical/triggered badges. Click to navigate to the RAID tab.
- **Current Sprint** -- Active sprint name, day progress (Day X of Y), task completion bar, and sprint goal.
- **Recent Activity** -- Last 6 audit trail entries with user, action, and timestamp.
- **Blocked Tasks** -- Tasks with "blocked" status, showing blockers and assignees.
- **Comments** -- Recent task comments across the project.
- **Goals** -- Project-linked OKR progress with completion percentages.
- **Attachments** -- Recent file uploads with version info.
- **Latest Meeting** -- Most recent meeting analysis summary with action items and decisions.

#### Project Details

The **Project Details** card on Overview is grouped so it reads at a glance (October 2026):

- **Who** — the client, the sponsor and the project manager with their email.
- **When** — start and end, the length in weeks and working days, how long until it starts or how many working days are left, and which holiday calendar the project follows.
- **Money** — the budget, what has been spent (with the % of budget) and the currency.
- **What** — project type, methodology, priority (a coloured label), category and location, in plain words.

The project's PM sees an **Edit** pencil on the card; it opens the same form as the Edit button at the top of the page.

#### Project Brief

The **Project Brief** card is part of the reorderable overview card grid — drag it to reposition alongside KPI, milestones, and other cards (it always spans full width). The brief displays the project description with full markdown rendering (headings, bold, italic, lists, links, and inline code) powered by the `marked` GFM parser.

- **Editing** -- The project's Manager or Owner sees a pencil icon (always visible on mobile; appears on hover on desktop). Click the card (or the pencil) to enter edit mode with a monospace textarea. Clicking a **link** in the rendered brief opens it in a new tab without entering edit mode. The card shows a focus ring while editing. The textarea is capped at 50vh height with scrolling to prevent it from consuming the entire viewport on mobile. You can also **Tab** to the brief and press **Enter** or **Space** to start editing (keyboard accessible).
- **Markdown toolbar** -- In edit mode, a formatting toolbar appears above the textarea with 6 buttons: **Bold**, **Italic**, **Heading**, **Bullet list**, **Link**, and **Inline code**. Each button wraps the current text selection with the appropriate markdown syntax (or inserts a placeholder if nothing is selected). Keyboard shortcuts **Ctrl+B** (bold) and **Ctrl+I** (italic) also work. The toolbar wraps to a second row on narrow screens.
- **Save on blur** -- Changes save when you click outside the editor or tab away. A "Saving..." / "Saved" indicator appears next to the header. If a save fails, a red "Save failed" message with a **Retry** link appears. If you navigate away mid-edit, the draft is persisted to sessionStorage and an API save is attempted; if the save fails, the draft is recovered on your next visit. Closing the browser tab while editing with unsaved changes triggers a confirmation warning.
- **Escape to cancel** -- Pressing **Escape** while editing discards your changes and reverts the draft to the pre-edit description. Because nothing is saved while you type, Escape is always a clean cancel — no partial saves to worry about.
- **Conflict detection** -- If another user saves the brief while you are editing, your next save will detect the conflict and show an amber "Someone else saved" message with a **Refresh** link. Click Refresh to load their changes. This prevents silently overwriting another user's work.
- **Collaborative editing** -- When another user is editing the brief at the same time, an amber indicator with a pulsing dot shows their username (e.g., "jsmith editing"), truncated on narrow screens. The indicator is screen-reader accessible (`role="status"`, `aria-live="polite"`) and respects reduced-motion preferences.
- **Empty state** -- When no description exists, the project's PM sees two buttons: **Start from an outline** fills in the usual headings — *Purpose*, *Objectives and success criteria*, *In scope*, *Out of scope*, *Key stakeholders*, *Key constraints* — for you to complete, and **Write my own** opens a blank page. (Press Escape to back out; nothing is saved until you change it.) Everyone else sees "No project brief yet."
- **Markdown support** -- `# Headings`, `**bold**`, `*italic*`, `- lists`, `[links](url)`, and `` `inline code` `` are all rendered.
- **Reading level badge** -- Next to the "Project Brief" heading, a color-coded badge displays the Flesch-Kincaid readability score (e.g., "Grade 8 · Score 65"). The badge color indicates difficulty: green for easy reading (score ≥ 60), amber for moderate (30–59), red for difficult (< 30). The score is computed client-side — no API call required. Descriptions shorter than 20 characters do not show a badge.

#### Key Links

The **Key Links** card appears directly after the Project Brief card on the Overview tab. Use it to pin important URLs — SharePoint sites, Jira boards, Confluence spaces, Figma files, GitHub repos, Google Drive folders, Slack channels, Teams links, Notion pages, Miro boards, and any other URL your team needs quick access to.

- **Viewing links** -- All project members see the Key Links card. Click any link to open it in a new tab.
- **Adding a link** -- Editors and above see a **+ Add Link** button. Click it to reveal an inline form: enter a title, paste the URL, and choose one of 12 icon presets. Click Save to add it immediately.
- **Editing or deleting** -- Hover over any link row to reveal the pencil (edit) and trash (delete) buttons. Edit switches the row to an inline form; delete asks for confirmation.
- **Reordering** -- Drag links up or down to reposition them. The new order is saved automatically.
- Viewers can see and open links but cannot add, edit, delete, or reorder them.

Additional sections below the card grid:
- **Custom Fields** -- User-defined metadata fields.
- **Custom Field Manager** -- Editors see a field definition section below custom field values. Add new custom fields (text, number, date, dropdown, checkbox), configure options, and manage field schemas directly from the project overview — no need to navigate to Settings.
- **Portal Links** -- External portal link management. Each link generates a unique token URL (`/portal/:token`) that stakeholders can access without logging in. The portal shows project progress, task statistics, budget summary, milestone timeline, recent activity, and a comment form. Visibility of each section is controlled by the link's permissions (`canViewBudget`, `canViewGantt`, `canViewReports`, `canComment`).
- **Export XML** -- Click the **Export XML** button (same row as Export CSV and Export PDF) to download the project as an MSPDI XML file (people appear by name, not by ID; two people with the same name stay two separate resources). This format is compatible with Microsoft Project and ProjectLibre and includes tasks, resources, assignments, and dependency links.

> **Trial accounts:** Exports work the same on the free trial — every export button (CSV, XML, or JSON/PDF) downloads your real project.

#### Real-Time Presence

When other users are viewing the same project, their avatar circles appear in the project header next to the action buttons. Each circle shows the person's initials with a tooltip showing their full name. This helps teams coordinate and avoid conflicting edits.

Presence automatically re-joins after a WebSocket reconnect (e.g., if your connection drops briefly), so you don't need to refresh the page to reappear in the viewer list.

---

## 3. Schedules and Tasks

### Creating a Schedule

1. Open a project and navigate to the **Schedule** tab.
2. If no schedules exist, you'll see two options:
   - **Create Schedule** -- creates a blank schedule ready for adding tasks manually.
   - **Upload Schedule (.xlsx / .csv)** -- import tasks from a spreadsheet file.
3. **A project has one schedule** (since October 2026). Separate streams of work, such as a cutover, are phases (summary tasks) inside it, and imports add to it. Kovarti never asks which schedule to use — Meeting Intelligence, Log Time, Monte Carlo and the timesheet comparison use the project's schedule. Trying to create a second one says the project already has its schedule.

### Switching Between Schedules

This shows for the plan and its What-If copies (see What-If), and for older projects created with more than one schedule. When a project has more than one schedule, a **pill/tab strip** appears at the top of the Schedule tab, letting you switch between them without leaving the page. Only the selected schedule is rendered — there are no duplicate toolbars or overlapping views. On mobile, the strip is replaced by a **dropdown (`<select>`)** for touch-friendly switching.

### Schedule Toolbar

The schedule toolbar is a compact single row of controls:

```
[Search] [Filters] | [Columns] [Critical Path] | [Review] [Working calendar] | [⋯]
```

The indigo **Working calendar** button opens the project's working days and days off — see [Working Calendar and Company Holidays](#working-calendar-and-company-holidays).

The **⋯ overflow menu** (the "More actions" button at the right of the toolbar, in the Gantt, Table, Kanban and Task calendar views; on narrower screens the toolbar wraps onto a second line so it is always visible) groups less-frequent actions. (December 2026: **AI Reschedule**, **History**, **Working calendar** and **Overbooked people** moved out of the toolbar row into the **Plan tools** menu beside it, so the row keeps only what you use all day; **AI Reschedule** is in Plan tools for anyone who can change the plan, and the **More actions** menu no longer repeats it. When the toolbar is narrow the same menu is called **More tools** and also holds Timeline and the exports):

| Group | Items |
|-------|-------|
| **Baseline** | Save baseline, Select baseline, Show variance |
| **Scenarios** | Create scenario, Select scenario, Compare |
| **Data** | Import (CSV / Excel / XML), Export CSV, Export Excel |
| **Automation** | Level Resources, % Mode (**AI Reschedule** is in **Plan tools**, December 2026) |
| **Help** | Keyboard shortcuts |
| **Danger** | Delete schedule (shown in red) |

### Adding Tasks

1. Within a schedule, click **Add Task**.
2. Fill in the task form:
   - **Name** (required) -- Task description.
   - **Status** -- Not Started, On Track, Late, Completed, or Blocked.
   - **Priority** -- Low, Medium, High, or Urgent.
   - **Start Date / End Date** -- Task timeline. If a date falls on a day off in the project's working calendar (a weekend or holiday), an amber note says so, e.g. "Saturday 10 Oct isn't a working day in this project's calendar". You can still save it — sometimes weekend work is real.
   - **Estimated Days** -- Duration estimate. A new task with a start but no end finishes after this many **working days**, counting the start day: 1 day finishes the day it starts, 2 days from a Friday finishes on Monday. A task added without a start date starts on the plan's first working day.
   - **Work Effort (hours)** -- Total labor hours needed to complete the task.
   - **Progress Percentage** -- Current completion (0-100%).
   - **Assigned To** -- Team member responsible.
   - **Description** -- Detailed task notes.
   - **Story Points** -- Agile estimation value.
   - **Recurrence** -- Set a recurring schedule (Daily, Weekly, Biweekly, or Monthly). For Weekly/Biweekly, select specific days. When you save a recurring template, task instances are automatically expanded up to 90 days ahead (capped at 100 instances). Daily repeats skip weekends and holidays (the project's working calendar); a weekly, fortnightly or monthly repeat that falls on a day off moves to the next working day. **Biweekly** means every other week: the chosen days in the template's own week, then every second week after it (until October 2026 a Biweekly repeat with chosen days came every week). **Monthly** keeps the template's day of the month: a task that starts on the 31st repeats on the last day of shorter months (28 Feb, 30 Apr) and goes back to the 31st when the month has one. The template task displays a blue repeat icon on its Gantt bar. Generated instances also show a repeat icon and link back to their parent template. To regenerate instances after editing a template, delete existing children and re-save.
3. Click **Save** to add the task.

### Task Hierarchy

Tasks can be organized hierarchically:

- Create **parent tasks** (phases or work packages) as top-level items.
- Add **subtasks** under parent tasks to break down work.
- Expand or collapse task groups using the chevron icon.
- **Summary tasks**: Parent tasks with children become summary tasks. Their dates, progress, status, and budget are automatically computed from children. Rollup fields (Start, Finish, Duration, % complete, Status, budget) are read-only in the Gantt grid, the table and the task form (shown as greyed/disabled) -- clicking one does not open it for typing, and pasting into one does nothing. The Gantt chart renders summary tasks with diamond markers at each end of the bar.

### Task Budget

Each task shows its cost. Both figures are **worked out by the app, not typed in**:

- **Planned cost** (the task's budget) -- the hours booked on the task (each person's hours a week spread over the task's working days) × that person's rate, kept up to date when dates, bookings or rates change.
- **Actual cost** -- approved timesheet hours × the person's rate on the day worked. Non-labour costs (licences, vendors) go in the project's **Financials → Expenses**.
- **Cost Variance** -- Planned cost minus Actual cost. Shown colour-coded: green (under budget), red (over budget).

The task form shows both figures read-only (see *What approval does to the plan and the budget* under Time Tracking).

Enable cost columns via the **Columns** picker > **Cost** group. In the Table, **Budget** and **Actual Cost** are read-only (greyed): clicking one doesn't open it for typing and pasting into one does nothing. Hover over a figure to see where it comes from -- *Calculated: booked hours × rate* or *Calculated: approved timesheet hours × rate* (screen readers announce the same text). To change a budget, change the task's bookings or the person's rate; to change an actual cost, change the approved hours.

### Task Constraints

Constraints control when tasks can be scheduled in the Critical Path calculation:

- **ASAP** -- As Soon As Possible (default, no constraint)
- **ALAP** -- As Late As Possible (scheduled at latest possible time)
- **SNET/SNLT** -- Start No Earlier/Later Than a specific date
- **FNET/FNLT** -- Finish No Earlier/Later Than a specific date
- **MSO/MFO** -- Must Start/Finish On a specific date

Set constraints in the Task Form modal or inline via the **Constraint** and **Constraint Date** columns (enable in Columns picker > Scheduling group).

### Multi-Resource Assignment

Tasks can have multiple resources assigned:

- In the Task Form modal, the **Assigned To** list holds everyone on the task (up to 10). The first person is the main one; **+ Add person** adds more. (Nov 2026: this replaces the separate Assigned To field and Resource Assignments section; the Resource column is gone.)
- Each assignment has: a Resource (picked from your Resources list), Allocation % (1-100), and optional Role.
- The Assigned To column in the Gantt and Table shows the main person first and **+N** for the others (hover for everyone with their %). Click the cell to change the main person; add or remove other people in the task form. One person alone counts at 100%. **Assigned To always shows a person's name, never a code (Nov 2026):** in the Table, Gantt, Calendar, Critical Path and the CSV and Excel exports. People added by an import appear straight away, without reloading the page, and a company with more than 50 people shows every name. If the person was removed, or isn't on your list, it reads **Unknown person**.
- **Over-100% warning (Sep 2026):** as you pick a person in the Assigned To list, change their %, or change the task's dates, an amber note appears under that line if this task would take them over 100% in any week — e.g. "Michael would be at 150% in the week of Oct 12 (also on: Kick-off workshops, Weekly status report) +2 more weeks over 100%." It uses the Workload Heatmap's numbers (all live projects, holidays counted) and doesn't count the task you're editing twice. It never blocks saving. Tasks on projects you can't see show as "Work on another project". Assigned To counts as 100% unless the same person has a % in the list. Changing **Assigned To** directly in the Table or Gantt cell shows the same warning as a pop-up after it saves. Headings and milestones are never checked.

### Working Calendar and Company Holidays

Durations and every automatic date move count **working days**. A day is worked or not according to the project's working calendar (September 2026). Open it from **Plan tools → Working calendar** in the schedule toolbar (it is the same idea as *Change Working Time* in Microsoft Project; the menu item explains it in a sentence and **About the working calendar** below it opens this section; while the calendar panel is open its menu item is marked as current). The **Task calendar** view is different: it only shows tasks on their dates, and its top line links here.

- **Working weekdays** -- Monday to Friday unless you change them.
- **Company holidays** -- one list for the whole company, set in **Settings → Company holidays**. Every project picks them up.
- **This project only** -- extra days off for this project (e.g. "Client office closed"), or extra **working days**: a Saturday for a cutover weekend, or a company holiday this project works through.

A project's own day off always wins; its extra working day beats a company holiday; then company holidays; then the working weekdays.

**To change it:** open **Plan tools → Working calendar** in the schedule toolbar. Click a weekday to switch it on or off, or pick a date, give it a name and click **+ Day off** or **+ Working day**. Before anything is saved you see **Before you apply**: how many tasks move, the latest finish before and after (e.g. "moves 9 tasks; the latest finish moves from Fri 20 Mar 2027 to Mon 23 Mar 2027") and the first few moves. Click **Apply** to save it, or **Cancel**. Only the project's Manager or Owner can change it; everyone else sees it read-only.

**What moves when you apply:** every plan in the project is fitted to the new calendar. A task keeps its length in working days, so a new day off inside a task makes it finish a day later; a task starting on a day off moves to the next working day; tasks that wait on a moved task move after it. Finished tasks and tasks with an actual start or finish never move. Links that already overlapped (a task that starts before its predecessor allows) are left as they are. Each plan gets a line in **Schedule History**, whose **Undo** puts the dates back (the calendar change itself stays).

**Company holidays** (Settings → Company holidays) work the same way across **all** active projects: the preview says how many tasks move in how many projects. Only the company owner or a PMO can change the list; everyone can see it.

**When working calendars were switched on**, every task that started or finished on a weekend or holiday was moved once onto working days, keeping its working-day length (e.g. a task running Saturday to Tuesday now runs Monday to Tuesday; one ending on a Sunday now ends on the Friday before). Each plan that changed has a "Moved tasks off days off" line in Schedule History with Undo. If a task really does happen at a weekend (a go-live or a disaster-recovery test), add those days as **working days** in the project's calendar and set its dates again.

The Gantt shades days off (day and week zoom), and the **Duration** column counts working days.

**Numbers and charts use working days too:** critical path and float (and the Early/Late Start/Finish columns), Monte Carlo finish dates (never on a weekend or holiday), Schedule Review checks (since rules v1.6; the current rules are v1.8 — e.g. a duration that matches the working-day span is no longer flagged just because the task crosses a weekend; "month-long" reporting tasks means 20 working days), baseline variance ("+3d" means 3 working days late; a finish that only moved over a weekend is not a slip), earned value and the S-curve (planned value grows only on working days), the sprint burndown's ideal line (flat on weekends; "Days left" counts working days), and the what-if model.

### Dependencies

Each task supports up to **20 predecessors**. Set dependencies to define execution order:

- **Adding predecessors** -- In the task form modal, use the multi-predecessor panel: click **Add Predecessor** to add a row, then choose the predecessor task, dependency type, and optional lag days. Use the remove button on any row to delete it.
- **Dependency Type** -- Each predecessor has its own type: Finish-to-Start (FS), Start-to-Start (SS), Finish-to-Finish (FF), or Start-to-Finish (SF). FS is the default.
- **Lag** -- Optional number of days on each individual dependency (e.g., a 2-day lag on FS means the successor starts 2 days after the predecessor finishes). Negative lag represents lead time.
- **In Table view** -- Click the Predecessor cell and type one or more entries separated by commas (e.g. `3`, `5SS`, `7FS+2d`, `3FS+2d,5SS,7`). Press Enter to save.
- Dependencies are displayed as a comma-separated list in compact MS Project row-number format. Each predecessor shows a health dot: green (done), yellow (in progress), red (overdue).
- Gantt dependency arrows are drawn for each predecessor and colour-coded by predecessor health. All predecessors are used in critical path and Monte Carlo analysis.
- **Validation** -- The server enforces dependency rules for each predecessor: no self-references, no circular dependencies (A→B→C→A), dependencies must exist and be in the same schedule, and the 20-predecessor limit is enforced. Invalid dependencies return an error message explaining the issue.
- **Orphan cleanup** -- Deleting a task automatically removes all dependency records that referenced it (via `ON DELETE CASCADE`), so no other tasks are left with broken predecessors.
- **Removing dependencies** -- To remove a single predecessor, edit the task and delete the predecessor row, or clear it from the inline Predecessor cell. To remove **all** dependencies in a schedule at once, ask the AI assistant (e.g. "remove all dependencies from this schedule") — it will use the `clear-all-dependencies` tool to bulk-remove them.

### Task Activity Panel

Click on any task to view its activity history, including status changes, reassignments, date modifications, and comments.

**@Mentions in comments** -- When writing a comment, type `@` to open a list of the people on this project who have a login (its members and its creator). Pick a name and the mention is added; the comment shows it as **@Their Name**. The person gets an in-app notification ("Jane Doe mentioned you…") linking to the task. Only people on the project can be mentioned.

### Delay Detection

Tasks that are behind schedule are flagged with a delay indicator showing the number of days overdue. The system automatically detects schedule slippage.

### Bulk Operations

Select multiple tasks to perform bulk operations:

- **Bulk Status Update** -- Change the status of many tasks at once.
- **Bulk Update** -- Modify priority, assignee, or dates in batch.
- **Group selected tasks** -- With two or more tasks selected, the selection bar also has a **Group** box (Gantt and Table views). Type a heading name (e.g. "Design") and click **Group under heading**: a new summary task is added where the first selected task was, and the selected tasks go under it. Its dates, progress and status roll up from them. The tasks must all be at the same level (all at the top, or all under the same heading) -- otherwise nothing changes and you're told why. There's no minimum rule in the standards, but a heading over a single task adds nothing, so you need at least two. **Undo** (or Schedule History) puts the tasks back and removes the heading.
- **Link selected tasks** -- With two or more tasks selected, the selection bar has a **Link** group (Gantt and Table views):
  - **Link in order** -- chains the selected tasks by row number: each one waits for the one above it (Finish-to-Start). Selecting rows 4, 5 and 6 makes 5 wait on 4 and 6 wait on 5. The order you clicked them in doesn't matter. While the links are being saved the Link tasks bar shows a spinner and **Linking…** and its buttons are switched off; when it finishes, what was linked and how many tasks moved later is shown in the Undo message, the selection is cleared and the keyboard focus goes back to the task list.
  - **All wait on it** -- type a row in the **Row #** box (e.g. `3`, or `3SS`, `3FS+2d` for a type and lag) and every selected task waits for that row, e.g. "all of Task 2 waits on Gate 1".
  - **It waits on all** -- the row you typed waits for every selected task, e.g. "Gate 2 can't happen until these six tasks finish".
  - Links are **added**: existing links are kept, and a link that already exists isn't duplicated. If the new links would create a loop (e.g. row 6 already leads to row 9), **nothing is linked** and you're told which rows form the loop. A task can have at most 20 predecessors. **Undo** removes the whole batch in one step and puts any moved dates back.
  - **Linked tasks follow, earlier or later (November 2026).** When you change a task's dates (in its form, by dragging its bar, or when Claude or a meeting action re-dates it) or give a task a new predecessor (from these buttons or by typing in its Predecessor cell), the tasks that follow move to the first working day after it ends, **earlier or later**, and so does everything after them. A task keeps its length in working days and its lag. This is how MS Project behaves, and it includes a gap you left between two linked tasks: the next task is pulled up to its predecessor. To keep a gap, give the task a date of its own ("start no earlier than") or a lag on the link. Only the tasks that follow the task you changed (or the tasks you linked) can move. **These are never moved:** a completed task, a task with an Actual Start or Actual Finish, and a task with a date of its own (a "start/finish no earlier / no later than", "must start on", "must finish on" or "as late as possible" rule). When the change would have moved one of them, the message says so and why. Days are **working days** from the project's working calendar: a task never starts or finishes on a weekend or holiday, and lag counts working days. The Undo message tells you what happened, for example "Edit Design review (startDate, endDate) · 2 tasks moved earlier, 3 not moved", with a **Details** button that lists every task: which moved earlier or later (with its old and new start) and which were not moved and why ("Sign-off is completed"). The change (your new dates and every task that moved) is one line in **Schedule History** with the same details, so Undo (the message, Ctrl+Z, or History) puts all of them back. Schedule Review's fixes, a calendar change and the Team Planner still only push tasks later, so they never tighten a whole plan at once. Removing a link never moves dates. Every moved task is recorded in the project's audit trail (old dates, new dates, who, and why).

---

## 4. Views

The schedule page offers multiple visualization modes: Gantt, Kanban, Table, Calendar, Network, and a progress chart that depends on the project's methodology — **Burndown** for Agile projects, **S-curve** for Waterfall projects, and both for Hybrid projects. An empty chart says what it needs (tasks for the burndown; people on tasks, for planned costs, for the S-curve). Burndown tracks a fixed sprint scope towards zero, which doesn't fit a months-long waterfall plan; the S-curve shows planned value, earned value and actual cost added up over time (it needs task budgets). A view you last used on another kind of project switches to the right one automatically.

### Gantt Chart

The default schedule view. Displays tasks as horizontal bars on a timeline:

- **Timescale zoom**: Use the **D | W | M | Q | Y** buttons in the toolbar to switch between Day, Week, Month (default), Quarter, and Year zoom levels. A **two-tier header** shows coarser units on top (e.g. months) and finer units below (e.g. weeks). Your zoom choice is remembered per schedule.
- **Bar length** represents task duration (start to end date).
- **Bar color** indicates status: gray for not started, green for on track, amber for late, blue for completed, red for blocked (the key under the chart shows them). Bars are solid so they stand out on the chart; the darker part of a bar is the work done so far.
- **Column lines**: faint lines separate the columns in the Gantt's task list and in the Table view, so a value is easy to follow down a long plan.
- **Progress fill** shows completion percentage within each bar.
- **Resizable panel splitter**: Drag the vertical bar between the task table and the Gantt timeline to resize the panels. The default split is 45% table / 55% timeline, adapting to your screen width. Your chosen width is remembered per schedule. Drag right to reveal more columns, drag left to give more room to the timeline.
- **Left panel columns**: #, Task Name, Pred, Succ, Start, End, Duration, Work, %, Priority, Assigned, Status. By default only 6 essentials are visible (Pred, Start, End, Duration, %, Status) plus the always-shown # and Task Name. Toggle additional columns on via the Columns picker.
- **Resizable columns**: Drag the right border of any column header to resize it. This includes the **Task Name** column, which has a 250px default width. All resize handles show a small dot indicator. Widths are saved per schedule in localStorage. Double-click a resize handle to auto-fit the column to its content (capped at 400px). The left panel scrolls horizontally when more columns are enabled, so the Task Name is never squeezed to zero.
- **Column show/hide**: Click the **Columns** button in the toolbar to open a dropdown. Toggle any column on/off (except Row # and Task Name which are always visible). Click **Reset to default** to restore the default 6-column set. Visibility persists per schedule in localStorage. On a project's schedule the Gantt and the Table share one column picker: showing, hiding or reordering a column in either view (including **Resource** and **Notes**) changes it in both. **Est Days** and **Work** are in the Table too (since October 2026), so they can be switched on in the project schedule's Gantt as well; they are hidden until you switch them on. Since November 2026 the Gantt can show **every** Table column: tick any of Actual Start / Finish, Early / Late Start and Finish, Free slack, Critical, Constraint and its date, the Baseline columns, Start / End variance, Budget, Actual / Baseline / Cost variance and WBS in the Columns menu and it appears in the Gantt's left grid (and in the Table). They are off by default; columns you had already ticked in the Table now also show in the Gantt, because the two views share one list. The values and colours are the Table's (a dash where the Table shows one; completed tasks have no slack). The grid scrolls sideways when the columns are wider than the panel; the headers sort (except WBS). The money columns (Budget, Actual Cost, Baseline Cost, Cost Variance) are not offered, in the Gantt or the Table, to roles that cannot see pay rates (team members, viewers, executives and guests).
- **Row expand/collapse**: Parent tasks show a chevron (▶) to the left of their name. Click it to collapse or expand their children. Collapsed parents hide all descendants. Collapsed state persists per schedule in localStorage. Use the **Collapse All** (▶) and **Expand All** (▼) buttons in the toolbar to collapse or expand all parent tasks at once.
- **Click-to-select, click-to-edit**: The first click on a task row **selects** it (highlighted with a ring). Clicking a cell on the already-selected row enters **inline edit mode**. This two-step behavior matches MS Project and lets you perform selection-dependent actions (like Tab to indent) before editing.
- **Inline grid editing**: On a selected row, click any cell in the left panel to edit it directly — no modal required. Editable fields: Task Name, Predecessor, Start Date, End Date, Duration, Work, %, Priority, Assigned To, and Status. Press **Enter** to save, **Escape** to cancel, or just click away (blur saves automatically). **Assigned To** opens a searchable list of people just below the cell: type to narrow it, click a name to assign, or press **Escape** to close it. A green flash confirms the save. Use **Tab** to advance to the next field and **Shift+Tab** to go back; tabbing past the last field jumps to the first field of the next row. The **Duration** column shows working days, counting both the start and finish day (a Thursday-to-Friday task is **2d**; weekends and the project's days off are not counted). Typing a duration (e.g. `10`) sets the End Date to the 10th working day, counting the start day. The row number (#) column is not editable. Double-click a row or click the pencil icon to open the full edit modal instead.
- **Row drag reorder (cross-parent)**: Hover over the # column to reveal a drag grip icon (⠿). Drag rows up or down to reorder tasks — you can move tasks across parent levels, just like MS Project. Dropping a task on a summary task makes it the first child; dropping between tasks makes it a sibling of the drop target. Summary tasks move with all their children. Cycle prevention stops you from dropping a parent onto its own descendant. A blue border highlights the drop target. Sort order and parent assignment are persisted automatically and can be undone with Ctrl+Z.
- **Multi-select bulk edit**: **Ctrl+click** (Cmd+click on Mac) any task row to add or remove it from the selection — no need to use checkboxes first. A row you highlighted first (by clicking it or moving to it with the arrow keys) is part of the selection too, so click one row and Ctrl+click another to select both; a row the list highlighted by itself (for example after you close the History panel), or one the search or a collapsed heading has hidden, is not added (Dec 2026: it used to be, giving three selected rows for two clicks). **Shift+click** for range selection. Every row also has its own checkbox beside the row number (Oct 2026: it used to appear only after you had ticked one row), so you can tick rows one by one, **Shift+click** a second box to tick everything between, or click the checkbox in the # header to select all rows. People who cannot change the plan do not see the boxes. In the Table, rows now look like the Gantt rows: one line each, a long name cut with an ellipsis (hover it to read the whole name), and short dates (the year shows only when it is not this year). When tasks are selected, a sticky toolbar appears with dropdowns to bulk-update Status, Priority, or Assignee, plus a Delete button. Press the **Delete** key to bulk-delete selected tasks — a confirmation modal shows the exact count ("Delete N tasks?") before anything is removed. Right-clicking a task when multiple tasks are selected shows "Delete N Tasks" in the context menu and the confirmation modal covers all selected tasks plus the right-clicked one. Both the Delete key and right-click context menu use the same confirmation modal (not the browser's native dialog). Deleting a heading (summary task) that has tasks under it asks first, and the tasks under it go with it (like Microsoft Project): the question says how many, and **Delete heading and N tasks** removes them all. It can be undone from History or with Ctrl+Z. To keep the tasks, drag or outdent them out from under the heading before deleting it. Click **Clear** to deselect all. When a bulk change or bulk delete works, one message at the bottom says what changed, with **Undo** (e.g. *Status changed on 3 tasks · Undo*). It stays 10 seconds, and does not go while you point at it or Tab to it, so you have time to reach Undo.
- **If a change doesn't save** (Oct 2026): when you edit a cell, drag a bar, or move a task in the Calendar, the new value shows straight away. If the save then fails (for example the server refuses the change), the task goes back to its last saved version and a red message at the bottom of the screen says what was not saved and why, e.g. *Your change to "Build" was not saved. The last saved version is shown again — please try again.* (when the server refused the change, its reason follows "was not saved:") Close it with **✕**. The change is not added to Undo, the cell does not show the green "saved" tick, and no over-100% warning is shown for an assignment that didn't save. If you made another change straight after, that one is kept. The same message appears when adding, deleting, reordering, duplicating or bulk-changing tasks fails; nothing is removed from the screen until the server has agreed. If you lose your connection, your change is held and sent when you are back online — it is not a failed save.
- **Undo/Redo**: Press **Ctrl+Z** to undo and **Ctrl+Y** (or **Ctrl+Shift+Z**) to redo inline edits, bar drag operations, row reorders, bulk updates, and delete operations (single or bulk). Undoing a delete uses the Schedule History undo, so the tasks come back as they were (same tasks, with their links, booked hours and comments). Undo/redo buttons also appear in the Gantt toolbar with tooltips showing the action description. After a bulk change or delete, one message at the bottom says what changed, with an **Undo** button; it stays 10 seconds, and stays while your pointer or keyboard focus is on it, and screen readers hear it once ("… Press Ctrl+Z to undo"). The undo stack holds up to 50 actions per session and resets on navigation or page refresh. Creating new tasks is not undoable.
- **Keyboard navigation**: Use **Arrow keys** to move between cells in the grid like a spreadsheet. Press **Enter** or **F2** to start editing the focused cell. If you can view the plan but not change it, the arrow keys still move (in the Table and the Gantt) and **Enter** or **F2** on a task's name opens the task to read; no key changes anything. In the Table you also see no row tick boxes and no Delete button, and right-clicking a row offers only **Open Task** (the tick boxes are for changing or deleting several tasks at once). Press **Escape** to clear the focus. Arrow Up/Down also selects the row. Focus is indicated by a blue ring around the cell.
- **Predecessor column (Pred)** shows all predecessors as a comma-separated list in compact row-number format (e.g. "3FS+2d,5SS,7") with a colour-coded health dot: green (done), yellow (in progress), red (overdue). Click to edit inline using the same MS Project notation.
- **Successor column (Succ)** shows which tasks depend on the current task — the inverse of the Predecessor column. Format is the same compact row-number notation with dependency type and lag (e.g. `5FS`, `3SS+2d`), so lag shows both ways. Hover the cell to see a tooltip with the full successor task names. This column is **read-only** — to change a dependency, edit the successor task's Predecessor field. Shown by default since 21 October 2026 (hide it in Columns).
- **Slack column** (Table: **Total slack**) shows how many working days the task can slip before the project's finish moves (Microsoft Project calls it *Total Slack*; some call it float). **0 d** is in red: the task is on the critical path. Slack follows the dates you set: a task dated later than its links need is not counted as free to start on day one, so a chain that finishes a week before the project ends shows about a week of slack, not months. A **completed** task has no slack and shows a dash (—); it is never critical. Shown by default since 21 October 2026, also on schedules whose columns you had already set (once; if you hide it, it stays hidden).
- **Dependency arrows** are drawn for each predecessor individually, colour-coded by that predecessor's health: green for completed, yellow for in-progress, red for overdue. Hover over any arrow to see a tooltip showing the predecessor name, successor name, dependency type, and lag days.
- **Drag-and-drop rescheduling**: Drag a bar to move the task to new dates. It lands on working days: dropped on a Saturday it starts on Monday, and it keeps its length in working days (a 3-day task moved to a Thursday runs Thursday, Friday, Monday). Drag the right edge to resize (change end date only); a finish dropped on a day off goes back to the last working day before it. Drawing a new bar on the timeline also snaps to working days. The same applies when you drag a task to another day in the Calendar view. Tasks that wait on it follow, earlier or later (see *Linked tasks follow, earlier or later* above); the Undo message says what moved and what was not moved. The timeline **auto-scrolls** when you drag near the left or right edge of the viewport. Changed your mind mid-drag? Press **Escape** before letting go: the bar goes back where it was and nothing is saved.
- **Interactive dependency drawing**: Hover over a task bar to see connector dots at the left (start) and right (finish) edges. Drag from a dot to another task bar to create a dependency link. The dependency type (FS/SS/FF/SF) is determined by which edges you drag from and to. A dashed blue preview line and target row highlight guide you during the drag. Press **Escape** before letting go to cancel — no link is made.
- **Recurring task indicator**: Template tasks display a repeat icon on their bar.
- **Milestones**: Tasks marked as milestones appear as diamonds instead of bars.
- **Export**: Click the **Export** dropdown in the toolbar to access four options: **PDF** (A3 landscape, auto-scaled; it shows the chart exactly as on screen), **PNG** (high-quality 2x image via html-to-image), **Print** (browser print dialog), **CSV** (task data download, with the assigned person's name) and **Excel** (a real .xlsx workbook of the task list, see Export to Excel below). All export modes temporarily expand the Gantt to capture the full schedule before reverting to the normal view.
- Hover over a bar to see task details including all predecessors (row number, task name, dependency type, lag, and health status per predecessor). Click to edit.
- **Column header sort**: Click any column header in the left panel (or Tab to it and press Enter) to sort rows ascending, then descending, then back to default (none). A ▲ or ▼ indicator appears in the header to show the active sort direction. Sort preserves task hierarchy — children are sorted within their own sibling group, not mixed across levels. Row drag reorder is disabled while a sort is active. Every column except # sorts: **Pred** and **Succ** by the row number of the first task listed, **Resource** by the first person's name, **Notes** by their text, and **Assigned** by the name you see. Tasks with no predecessor, successor, resource, notes, Est or Work always go to the bottom, whichever direction you sort (a 0 counts as a value).
- **Copy/Paste cells**: Press **Ctrl+C** to copy the focused cell's value to the clipboard. Press **Ctrl+V** to paste the clipboard value into the focused cell (paste only applies when the field types match). A green flash confirms the paste. A pasted **Predecessors** value is read exactly like a typed one ("3", "3SS+2d", "4, 7FF") and makes the same links as typing it would; if it can't be used (for example a row that doesn't exist, or the task itself), nothing changes. A summary task's Start, Finish, Duration, % complete and Status can't be pasted into.
- **Copy/Paste rows**: When no cell is focused, **Ctrl+C** copies the selected or active task(s) and **Ctrl+V** pastes them as new duplicate tasks with `" (copy)"` appended to each name. Useful for quickly creating similar tasks without re-entering data.
- **Duplicate shortcut (Ctrl+D)**: Duplicates the selected or active task(s) in one step — equivalent to Ctrl+C then Ctrl+V. Works in both Gantt Chart and Table View.
- **Column auto-fit**: **Double-click** the right border of any column header (the resize handle) to auto-fit the column width to its longest content value. Width is capped at 400px.
- **Column heading menu (Table and Gantt, November 2026)**: every column heading has a small **▾** button, always visible (you can also right-click the heading, or press the context-menu key on it). It opens a menu: **Sort** both ways (worded for the column: A to Z, earliest to latest, smallest to largest, highest or lowest priority first; the one in use says *now*), **Filter by this column** and **Group by this column** (only for Status, Priority and Assigned To; Group by is the Table's), **Fit width**, **Move left** / **Move right** (the keyboard way to reorder; dragging a heading still works) and **Hide column** (**Columns** in the toolbar brings it back). Clicking the heading name still sorts as before. The menu only changes how *you* see the plan: it never edits a task, so it is the same for every role. The small move arrows that used to appear when you hovered a heading are gone: use **Move left / right**.
- **Baseline bar refinement**: When a baseline is active, ghost bars are shown only for tasks whose baseline dates differ from their current dates. Tasks that are exactly on schedule show no ghost bar, keeping the chart uncluttered.
- **Indent/Outdent**: Click a task to select it, then press **Tab** to indent it (makes it a child of the task immediately above it). Press **Shift+Tab** to outdent (promotes the task up one level to its parent's parent — or to the top level when it sits directly under a top-level summary). Also works when a cell is focused via arrow keys. **Alt+Shift+Right Arrow** indents and **Alt+Shift+Left Arrow** outdents the same way (the MS Project keys — and the ones keyboard-only users need, see below). **Multi-select indent**: select multiple tasks via checkboxes (click the # header for all, or individual rows), then press **Tab** to indent them all under the task above the first selected task, or **Shift+Tab** to outdent them all. Selected tasks won't indent under each other, and a task can't go under one of its own sub-tasks — you're told "A task can't be moved under one of its own sub-tasks." and nothing changes. Summary tasks follow at once: the new summary takes its dates, % and status from the tasks now under it, and the one a task left works its dates out again (it becomes an ordinary task when nothing is left under it). **Right-click works too (Gantt and Table, since Oct 2026)**: right-click a row and choose **Outdent** or **Indent**. Outdent shows only on a task that sits under a heading; Indent only when there is a row above that is not already its heading. With several rows selected (and the right-clicked row among them) they apply to all of them. **Every indent or outdent says what it did** in the message at the bottom, with **Undo**: "Outdented \"Build\" to the top level.", "Indented \"Test\" under \"Phase 2\".", "Outdented 3 tasks." (Ctrl+Z does the same). **When nothing can move you are told why** (a yellow line under the toolbar): "Nothing to outdent: \"Build\" is already at the top level." or "Nothing above to indent under.". **The keys act on the selected rows first, else the focused row**: while any row is selected in the Gantt a line above the grid says which ("1 task selected: \"Build\". Tab / Shift+Tab indent or outdent. Esc clears."), and **Escape** clears the selection (Gantt). Indent and outdent follow the outline rules: a milestone can't hold tasks, a task can't go under a heading it is linked to, and nesting stops at 10 levels (you are told why, and nothing moves); if a task and the tasks under it are selected together, only the top one moves and the rest go with it. **Indent is not offered while the list is sorted, grouped or filtered/searched** (clear the sort, grouping or filter first), because "the row above" is then not the plan's. A task that stops being the last child of its heading keeps its place in the order: outdenting a middle child leaves it where it was in the plan, now at the heading's level. Undo (the message, Ctrl+Z, or Schedule History) puts every task back as it was, a task that became a heading included. The right-click menu is a real menu: arrow keys move between items, Home/End jump, Escape or Tab closes it.
- **Tab only indents inside the task list**: Tab and Shift+Tab indent / outdent only while you are working in the task list — after you click a row, a cell or a row checkbox in it. Anywhere else (the toolbar, search and filters, side panels, dialogs) Tab moves to the next control as usual and never changes the plan. Press **Escape** to leave the task list — also when that Escape cancels a cell you were editing: the next Tab moves on normally, and clicking in the list again picks up where you were. Buttons inside the list (column headers, the expand/collapse arrow, a row's Edit or Delete button) keep their usual Tab and Enter. The other task-list shortcuts (arrow keys, Enter/F2, **Delete**, Ctrl+C / Ctrl+V / Ctrl+D, Alt+Up/Down, Alt+Shift+Right/Left) follow the same rule — so **Delete** in a search box or any other field just deletes text, and Delete outside the list never asks to delete a task.
- **Using the task list with the keyboard only**: the task list itself is a stop on the Tab order — press **Tab** until the list gets a coloured outline. You are now working in the list, on the selected task (or the first task, which is then selected, if none was), and a screen reader reads the list's name and a short keyboard help. Use the **arrow keys** to move between tasks and cells (a screen reader reads each cell, e.g. "Start date for Design review"), **Enter** or **F2** to edit a cell (when you finish, you are back on the list), **Delete** to delete the selected task (you are asked first), **Alt+Shift+Right Arrow** to indent and **Alt+Shift+Left Arrow** to outdent (the MS Project keys). When you arrived with the keyboard, **Tab** and **Shift+Tab** never indent: they move on as usual — forward through the buttons in the rows (tick boxes, expand arrows, Edit / Insert / Delete) and out of the list, or back out of it — so you can never get stuck in the list. **Escape** leaves the list too; pressing an arrow key while the list still has the outline takes you back in.
- **The rule in one line**: after a **mouse click** in the list, Tab / Shift+Tab indent and outdent (as before); after **tabbing** into the list, Tab moves on and Alt+Shift+Right / Left indent and outdent. Alt+Shift+Right / Left work after a click too.
- **Bar progress drag**: Hover over the right edge of a task bar's progress fill to reveal a drag handle. Drag left or right to adjust the task's completion percentage directly on the timeline. This works on every bar, including bars wide enough to show the task name (the name no longer gets in the way of the handle). The change is applied via the standard update path and is automatically undoable with Ctrl+Z. Press **Escape** before letting go to leave the % as it was.
- **Quick Search (Ctrl+F)**: A search bar in the Gantt toolbar lets you filter tasks by name with type-ahead. Press **Ctrl+F** to focus the search input. Matching is case-insensitive substring. Parent rows stay visible when children match, preserving hierarchy. A **"X / total tasks"** counter shows how many tasks match. Press **Escape** to clear the search.
- **Filter Panel**: Click the **Filter** button (funnel icon) to open a filter panel with multi-select checkboxes for **Status** and **Priority**, a text input for **Assignee**, date pickers for **Start After / Start Before**, and min/max inputs for **Progress %**. All filters combine with AND logic. Parent rows remain visible when descendants match. An active filter count badge appears on the button. Click **"Clear All"** to reset all filters.
- **Saved Views**: The **Saved Views** dropdown in the toolbar lets you save and load named view configurations including visible columns, sort field/direction, and zoom level. Views are stored in localStorage with a `gantt:` prefix (separate from Table views). Select a view to restore its settings instantly, or create/delete views from the dropdown.
- **Row striping**: Alternating row backgrounds (every other row) in both the left task panel and the timeline for improved readability. Stripes are subtle and support dark mode. Active task and hover highlights override the stripe.
- **Resource avatars**: Task bars show a small circle with the assignee's initials at the right edge. Colors are deterministic — the same person always gets the same color. Avatars appear on non-parent, non-milestone bars wider than 40px. Hover over the circle to see the full assignee name.
- **MPP-style inline task entry**: Below existing tasks in the left panel, 3-6 persistent empty rows appear (MS Project style) with continuation row numbers. Click into the Task Name cell of any empty row and start typing. Press **Enter** to create the task — the input clears and empty rows remain for the next entry. Press **Escape** to cancel. The first empty row shows a "Type a task name…" placeholder. When a schedule has no tasks, the inline rows are the primary entry point for adding tasks.
- **Drag-to-create**: Click and drag on an empty area of the timeline to create a new task. A dashed blue preview rectangle appears while dragging. On release, the Add Task form opens with the start and end dates pre-filled from the drag range. The parent task is auto-detected: dragging on a parent row creates a child task, dragging on a child row creates a sibling. A minimum drag width of half a day prevents accidental creation. Press **Escape** before letting go to cancel — no task is created.
- **Non-working day shading**: At Day and Week zoom levels, non-working days (weekends, holidays, and custom calendar exceptions) are shaded with a subtle grey overlay on the timeline. This makes it easy to see at a glance which days are off-limits for scheduling. Shading data is fetched from the project's calendar automatically.
- **Quick Level Resources**: Click the **Level Resources** button (orange) in the Gantt toolbar to run automatic resource leveling on the current schedule. A modal appears showing the proposed task adjustments — each row lists the task name, original dates, new dates, and the reason for the shift. Click **Apply All** to accept the changes, or **Cancel** to discard. Applied changes are added to the undo stack, so you can revert with Ctrl+Z.
- **Progress Mode (Duration vs Work)**: Use the **% Mode** dropdown in the toolbar to switch between **Duration** and **Work** modes. In **Duration** mode (default), parent task progress is calculated as the simple average of child progress percentages. In **Work** mode, parent progress is weighted by each child's estimated duration in hours — a 40-hour task contributes more to the parent's progress than an 8-hour task. The setting is saved per schedule.
- **Progress: Percent or Done / not done (Nov 2026)**: the Plan menu (the **...** menu on the schedule) has a **Progress** choice. **Percent** (default) is today's behaviour. **Done / not done** is for plans you report weekly: each task is either Done or Not done, there is no 30% or 40%. The % column then shows **Done** / **Not done**; click it and pick one. Typing or importing a value between 1 and 99 is saved as Not done. Phases still roll up from their tasks (a phase can show 60%). Switching a plan to Done / not done turns tasks that were part-way into Not done; switching back keeps the numbers as they are.
- **Actual dates follow the status (Nov 2026)**: marking ONE task **Completed** (or **In progress**) asks **Finished on** (or **Started on**): today by default, pick an earlier day if it happened earlier; a date in the future is not allowed. In a Done / not done plan, ticking **Done** asks the same and marks the task Completed. Changing many tasks at once does not ask: it uses today (since December 2026; before that a status changed for several tasks at once set no actual dates), and Undo in Schedule History puts the old dates back with the old status. Importing does not ask. **Reopening** a completed task clears its Actual Finish (it is not finished any more; it stays where it is when dates re-flow because it has started); sending a task back to **Not started** clears Actual Start too, so it moves with the plan again. A task cannot finish before it started. Planned Start / End never change because of a status change. "Today" is your organisation's day (its time zone), not the server's.
- **What-If Scenarios**: Click **Create Scenario** (indigo button) in the toolbar to clone the current schedule into an independent what-if scenario. The clone copies all tasks, dependencies, and assignments. Edit the scenario freely without affecting the base schedule. Use the scenario dropdown to switch between the base schedule and its scenarios. Click **Compare** to see a side-by-side diff: summary cards show counts of modified, added, and removed tasks plus total duration change, while a detail table highlights date and duration changes per task. Click **Promote to Base** to replace the base schedule's task dates with the scenario's values, then delete the scenario. *Since 9 October 2026:* the copy also keeps summary tasks, hours bookings, people on tasks, costs, actual dates and baseline figures (so its task budgets aren't emptied); Promote is all-or-nothing, leaves a task's % alone when it comes from approved hours, updates the summary tasks, and is one entry in **Schedule History** that you can undo. Only a scenario of the plan you are on can be promoted.
- **Overbooked people** (switch it on in **Plan tools** in the Gantt, Table and Kanban toolbars; while it is on, a button with its count stays on the toolbar to switch it off; called *Conflicts* and on the Gantt only until 21 October 2026): highlights tasks that book someone who is **over 100% that week**, counting all their projects. In the Table the task's name gets an amber edge and "· Priya 140% (week of 3 Nov)"; on Kanban the card does. If nobody is assigned to any task yet, it says so ("No one is assigned to tasks yet, so there's nothing to check") instead of "No one over 100%". It uses the Workload Heatmap's own numbers, so the two always agree. Flagged bars get an amber border and a "!" dot — hover the dot to see who and when, e.g. "Anna Lee 140% (week of 12 Oct) +1 more week". Headings and milestones are never flagged. The button shows how many bars are flagged, and a **See Workload Heatmap** link opens the Heatmap on all projects. Toggle the button off to hide the highlights.
- **Timeline**: Click **Timeline** beside the zoom buttons (in **More tools** when the toolbar is narrow) to show the whole project on one line above the Gantt, like the Timeline in Microsoft Project: top-level phases as coloured bars (with their dates when there is room), milestones as diamonds, and a red line for today. Milestones on the same day share one diamond ("3 milestones · 25 Feb"); hover over a diamond to see every name. Labels that would overlap are left for hover. A bracket under the month labels marks the part of the plan the Gantt is showing. Click a phase or milestone to jump the Gantt there, or drag across the strip to scroll. **Export → Timeline as image** saves it as a picture for slides and emails. It is off by default and Kovarti remembers your choice in this browser.
- **Buttons that switch something on** (October 2026): a button that is on is solid teal with a tick, and goes back to a plain outline when off. This covers Timeline (Gantt), and Review, Filter and Overbooked people on the Gantt, Table and Kanban toolbars (the Table's is called Filters), Swimlane on the sprint board, Show archived on the Projects page, Filter on the Notifications page, and Edit first in the AI Inbox. The Filter buttons are on while the filter panel is open; the number beside them shows how many filters are set.
- **Touch gestures (mobile/tablet)**: All Gantt drag interactions support touch input for tablets and touch-enabled laptops. Touch-drag a task bar to move or resize it, touch-drag the progress handle to adjust completion percentage, and touch-drag on empty timeline space to create a new task. Single-finger gestures only; page scrolling is suppressed during drag operations.
- **Row action icons**: Each row shows three action icons on hover — **Edit** (pencil, opens the task editor), **Insert Below** (+ icon, inserts a blank inline row below where you type a task name and press Enter to create it in place), and **Delete** (trash, opens a confirmation modal before deleting; if multiple tasks are selected, the trash icon deletes the entire selection). Icons fade in on row hover.
- **Inline task insert**: Clicking the **+** button or using right-click → **Insert After** opens an inline input row (green-tinted) directly below the target task — no modal. Type a task name and press **Enter** to create the task at the correct position. Press **Tab** to create and immediately start another (continuous entry, like MS Project). Press **Escape** or blur with empty input to cancel. The new task inherits the parent of the target row (subtask-aware). **Insert Before** still opens the full task form modal.

#### Schedule Filter Bar & CSV Export

A cross-view **filter bar** appears above all schedule views (Gantt, Kanban, Calendar, Table):

- **Search** — real-time text filtering by task name.
- **Filter dropdowns** — Status, Priority, and Assignee dropdowns populated from the current task list. A badge on the Filter toggle button shows how many filters are active.
- **Clear all** — resets all filters in one click.
- **Task count** — "X of Y tasks" indicator.
- **CSV Export** — downloads the currently filtered tasks as a CSV file named after the schedule.
- **Excel Export** — the **Excel** button beside **CSV** (in the Table toolbar, the schedule toolbar and the Gantt **Export** menu) downloads an .xlsx workbook named `<schedule name>_<date>.xlsx`.

#### Export to Excel

The **Excel** button (Table toolbar, schedule toolbar, the **More actions** menu, and **Export > Excel (.xlsx)** in the Gantt) saves the tasks you are looking at as a formatted workbook:

- **Table:** the same columns, in the same order, for the same rows in the order on screen (your filters, sorting, grouping and collapsed phases carry over). In the Table, only its own **Excel** button is shown. The Gantt and the schedule toolbar export the same seven columns as CSV (name, status, priority, assigned to, start, end, progress).
- **Looks:** a bold white header on a dark teal band, frozen at the top, with filter arrows on; phases are bold on a light fill; tasks are indented by outline level; milestones start with a diamond; Status cells use the same colours as on screen.
- **Real values:** dates are real Excel dates (sort and filter work), durations, percentages and money are numbers, and Assigned To shows the person's name.
- **Money columns** (Budget, Actual Cost, Baseline Cost, Cost Variance) are included only if your role can see pay rates.

#### Quick Filter Pills & At-Risk Highlighting

A row of **quick filter pills** above the schedule views lets you narrow tasks with one click. Each pill is a toggle button (Tab reaches each one; screen readers say whether it's on) and shows a live count badge:

- **All** — show every task (default).
- **Due This Week** — tasks ending within the current calendar week.
- **Due 2 Weeks** — tasks due within the next 14 days.
- **Late** — tasks past their end date and not yet completed. Days are counted in your own time zone: a task due today is not late until tomorrow.
- **Behind plan** — tasks where actual progress is trailing where the dates say it should be, by more than the threshold. This is a progress check, not a task status (the statuses are Not Started, On Track, Late, Completed, Blocked). The **Late** pill lists tasks that are Late: past their finish date, or marked Late by a PM.
- **My Tasks** — tasks assigned to you.
- **Unassigned** — tasks with no assignee.

**Visual highlighting** — Late/critical tasks show a red border (left border in Table view, bar border in Gantt, card border in Kanban). At-risk tasks show an orange border. Highlighting is always on — it is independent of the active filter pill.

**Adjust thresholds** — Click the **gear icon** beside the pill bar to set the Behind plan gap % (default 20) and Critical gap % (default 50). These are saved in your browser.

**Persistence** — Your selected pill is remembered across page refreshes and encoded in the URL as `?qf=late` (or the relevant filter name), so you can share or bookmark a filtered view.

#### Mobile Schedule View

On mobile, the Schedule tab switches to a dedicated mobile experience with a **view switcher** (List / Kanban / Calendar). The mobile view initializes from the desktop view mode — if you were on Kanban or Calendar on desktop, the mobile view starts with that same mode selected:

- **List view** — `TaskCardMobile` cards with swipe-to-complete (swipe right past 80px to mark complete) and tap-to-cycle status badges.
- **Kanban view** — mobile-friendly columns with horizontal scrolling.
- **Task calendar** view — responsive Month/Week/Day calendar of tasks (called *Calendar* until 21 October 2026).

### Kanban Board

Drag-and-drop card view organized by status columns:

- **Not Started** -- Tasks not yet started.
- **On Track** -- Work under way and going to plan.
- **Late** -- Open tasks past their planned finish (they move here by themselves), or tasks you marked Late.
- **Completed** -- Finished tasks.
- **Blocked** -- Tasks that cannot move until something is cleared.
- A **Cancelled** column appears only while a task on the board still has that status.

Drag a card between columns to update its status. The card moves to its new column once the change has saved; if it can't be saved, it stays where it was and a red message says so. Each card shows the task name, priority badge, assignee, due date, **subtask count badge**, and **dependency count badge**.

**WIP Limits** -- Each column supports a configurable Work-In-Progress limit set from the Kanban toolbar. When a column reaches its limit, the column header turns amber to signal congestion. Limits are stored in localStorage per schedule.

**Inline Quick-Add** -- Click the "+" button at the bottom of any column to reveal an inline text input. Type a task name and click Add to create a task directly in that status without opening a modal.

**Swimlane Mode** -- Use the dropdown in the Kanban header to group cards by **Assignee** or **Priority** in addition to the default flat layout. Each swimlane row shows a label and mini status columns. Swimlane selection persists in localStorage.

### Task Calendar View

Tasks plotted on a calendar with three display modes (the view was called *Calendar* until 21 October 2026; it shows tasks, not working time — the line at its top links to the **Working calendar**, where working days and holidays are set):

- **Month view** (default) -- Monthly grid with task indicators per day. Supports **drag-to-reschedule**: drag a task from one day to another and the task's duration is preserved (start and end dates shift together).
- **Week view** -- 7-column layout with large day headers and full task lists showing priority, assignee, and date range.
- **Day view** -- Single-day detail view with rich task cards including priority badge, assignee, date range, and progress bar.

Toggle between Month / Week / Day using buttons in the calendar header. Navigation arrows and a Today button move through time periods in any mode.

### Table View

A spreadsheet-like view of all tasks with inline editing. Click the **Columns** button (gear icon) to open the column picker. Choose from 36 columns in five groups:

- **Standard** -- # (row number, always visible), Name, then the **default view: Duration, Start Date, End Date, Predecessor, Assigned To, Status** (in that order, in both the Gantt and Table views). **Successors** and **Total slack** are also shown by default (since 21 October 2026). Priority, Progress, **Est Days**, **Work**, Actual Start, Actual Finish, Resource and Notes are available but hidden by default. A schedule you have already customised keeps your columns: open **Columns** and click **Reset visibility** and **Reset order** to switch it to the default view.
- **Scheduling (CPM)** -- Early Start, Early Finish, Late Start, Late Finish, Total slack (shown by default), Free slack, Critical (read-only; enabling any of these triggers CPM computation automatically), plus Constraint and Constraint Date (editable)
- **Baseline** -- Baseline Start, Baseline End, Start Variance, End Variance (read-only; populated when a baseline comparison is active). Baseline Start and Baseline End columns use task-level baseline fields (`baseline_start_date` / `baseline_finish_date`) when available, falling back to the active baseline snapshot. Additional toggleable columns: **Baseline Duration** (days planned at baseline) and **Baseline Cost** (cost planned at baseline), shown in the Baseline/Cost column groups.
- **Cost** -- Budget, Actual Cost, Cost Variance and Baseline Cost (read-only)
- **Other** -- WBS (read-only; auto-computed from task hierarchy). Predecessor (inline-editable) and Successor (read-only; shows which tasks depend on this one) are in the Standard group.

The **# column** always appears as the first column and cannot be toggled off. It shows **fixed row numbers**, like the ID column in MS Project: a task's number is its position in the plan (top to bottom, phases expanded). Sorting, filtering, searching or collapsing a phase changes what you see, not the numbers — sorted by Start you might see 1, 2, 3, 4, 5, 9, 10, 6, 7, and a filter leaves gaps. Adding, moving or dragging a task changes the plan, so numbers below it shift (existing predecessor links are kept — they are stored against the task, not the number). Moving a task's dates (by hand or because a new link pushed it) never changes its number. The Gantt and Table views and the Morning Briefing always show the same number for the same task, and a typed predecessor like `8FS` always means row 8 of the plan, whatever sort or filter is on.

The **Predecessor column** displays all predecessors as a comma-separated list in MS Project-style row-number format:
- `3` — Finish-to-Start on row 3 (FS is default, omitted)
- `7SS` — Start-to-Start on row 7
- `3FS+2d` — Finish-to-Start on row 3 with 2-day lag
- `3FS+2d,5SS,7` — three predecessors: rows 3, 5, and 7

Each predecessor in the list shows a **health dot**: green (completed), yellow (in progress), red (overdue). Hover to see the full predecessor task name, type, and lag.

**Inline predecessor editing**: Click the Predecessor cell and type one or more comma-separated entries (e.g. `3`, `5SS`, `7FS+2d`, `3FS+2d,5SS,7`). Press Enter to save. Invalid inputs (bad row number, self-reference, more than 20 predecessors) show a red error. Clear the field to remove all dependencies.

**Duration and Work (Nov 2026):** Duration is the one length of a task: the working days between its Start and End. Type a Duration and End moves; change Start or End and Duration follows, so they can never disagree. (The separate **Est Days** column was removed: it was a second, stored length that changing the dates did not update.) **Work** is the effort in hours; switch it on in the Columns picker (it shows in both views).

**What Work changes** (Work typed in the Gantt or the Table is saved since October 2026 -- before that it only looked saved):
- Work does **not** change money. A task's budget is priced from its bookings (people's hours × rate), not from Work.
- Work **does** change a summary task's % complete when the schedule's progress is measured by work (progress mode **Work**): each task's % counts in proportion to its Work. In the default mode (duration) it doesn't.
- Schedule Review reads Work: if a task's Work equals its number of days (hours that probably hold days), the *estimates disagree with dates* check flags it.

**Successor column (Succ)**: Shown by default (hide it via the Columns picker). Shows which tasks depend on the current task (the reverse of Predecessor). Uses the same compact row-number format with type and lag (e.g. `5FS`, `3SS+2d`). Hover to see a tooltip with successor task names. Read-only — edit the dependent task's Predecessor field to change relationships.

Column selections are saved per schedule and persist across page reloads. Click a column header (or Tab to it and press Enter) to sort (again to reverse, a third time to go back to plan order); every column except # and WBS sorts. **Predecessor** and **Successor** sort by the row number of the first task listed, **Resource** by the first person's name, **Notes** by their text and **Assigned To** by the name you see; **Est Days** and **Work** by their numbers; tasks with none of these (and tasks with no budget or constraint date when sorting those columns) go to the bottom either way. Bulk select, status/priority/assignee changes, and inline cell editing continue to work on the standard columns.

**Group-By** -- Use the dropdown in the table header to group rows by **Status**, **Priority**, or **Assignee**. Each group has a collapsible header row showing the group name and task count. Collapsed/expanded state persists in localStorage. Each group heading is a button: Tab to it and press Enter or Space to open or close the group. Large grouped tables stay quick (only the rows on screen are drawn).

**MPP-Style Empty Rows** -- The bottom of the table shows 5-8 persistent empty rows (MS Project style) with continuation row numbers. Click into the Task Name cell of any empty row and start typing. Press **Enter** to create the task — the input clears and empty rows remain for the next entry. Press **Escape** to cancel.

**Right-Click Context Menu** -- Right-click any task row to open a context menu with: Insert Before, Insert After, Edit Task, Indent, Outdent, and Delete. **Insert After** uses inline insert (a blank row appears below for quick name entry). When multiple tasks are selected, Delete shows the total count and removes all selected tasks plus the right-clicked task.

**Inline Task Insert** -- Each Table row shows a **+** icon on hover (next to Edit and Delete). Clicking it inserts a blank input row below. Type a name, press **Enter** to create, **Tab** for continuous entry, **Escape** to cancel. Same behavior as the Gantt view.

**Row Drag Reorder** -- Drag a row by its grip (⠿, shown on hover) to move it. Press **Escape** before letting go to cancel — the row stays where it was. Not available while the table is sorted or grouped (rows next to each other in a group aren't next to each other in the plan, so a drop there has no plan position).

**Tab Indent / Shift+Tab Outdent** -- Select a task (or multi-select several) and press **Tab** to indent under the task above, or **Shift+Tab** to outdent to the grandparent level (or to the top level). **Alt+Shift+Right Arrow** / **Alt+Shift+Left Arrow** do the same and are the keys to use when you reached the table with the keyboard: the table is one Tab stop, and after tabbing onto it Tab moves on to the next control (see *Using the task list with the keyboard only* in the Gantt section). Right-click **Outdent** / **Indent** do the same, and every indent or outdent shows a message with Undo (or tells you why nothing moved), as in the Gantt. Summary tasks' dates update straight away. Works identically to the Gantt chart. As in the Gantt, Tab only indents while you are working in the task list (after a click in it, until you press **Escape** or click elsewhere), and only when a row is selected or a cell is focused; otherwise Tab moves to the next control. The same goes for **Delete**, Ctrl+C / Ctrl+V / Ctrl+D and the arrow keys.

**Delete Key** -- Press **Delete** to remove the active task or all selected tasks. A confirmation modal appears showing how many tasks will be deleted. Deletions can be undone with **Ctrl+Z**, or from **Schedule History** while the delete is the latest change: the tasks come back as they were, with their links, booked hours and comments.

**If a change doesn't save** -- The Table works like the Gantt: the task goes back to its last saved version and a red message says what was not saved (close it with **✕**, then try again). See *If a change doesn't save* under the Gantt Chart.

**Bulk changes** -- As in the Gantt, one message at the bottom says what a bulk change or delete did, with **Undo** (e.g. *Status changed on 3 tasks · Undo*); it stays 10 seconds, longer while you point at it or Tab to it.

**Undo / Redo** -- The table toolbar includes Undo and Redo buttons (also accessible via **Ctrl+Z** / **Ctrl+Y**). All edits, bulk updates, and deletions are tracked in the undo history. Hover over the buttons to see what action will be undone or redone.

**Bulk Operations with Undo** -- Multi-select tasks using checkboxes, then use the bulk toolbar to change status, priority, or assignee. All bulk operations are tracked in the undo history, so you can reverse them with Ctrl+Z.

**Arrow Key Navigation** -- Use the **Arrow keys** to move between cells. The focused cell is highlighted with a blue ring. Press **Enter** or **F2** to enter edit mode; press **Escape** to clear the focus. The first click on a row selects it; a second click on a cell of the already-selected row enters edit mode (matching the Gantt chart behavior).

**Cell Copy/Paste** -- When a cell is focused, press **Ctrl+C** to copy its value to the clipboard and **Ctrl+V** to paste from the clipboard into the focused cell (same field type only). A green flash confirms. Pasted Predecessors are read like typed ones; a value that can't be used (a row that doesn't exist, or the task itself) changes nothing. Summary rows refuse a paste into their rolled-up cells.

**Copy/Paste Rows** -- When no cell is focused, press **Ctrl+C** to copy the selected or active task(s) and **Ctrl+V** to paste them as duplicates. Each copy has `" (copy)"` appended to its name. Other fields (dates, status, priority) are carried over from the original. Press **Ctrl+D** to duplicate in one step (no separate copy needed).

**Resource Column** -- Enable the **Resource** column from the Columns picker to add and remove resource assignments inline — the same quick-assign chips available in the Gantt chart. Click **"+"** to open a searchable resource dropdown; hover a chip and click **"×"** to remove.

**Column Auto-Fit** -- **Double-click** the right border of any column header (the resize handle) to auto-fit that column's width to its content. Width is capped at 400px.

#### Notes Column

Toggle the **Notes** column on via the Columns picker. It maps to the task's description field. Click any Notes cell (in either Table view or Gantt chart) to open a floating popup editor with:

- A full-size textarea (6 rows, resizable)
- **Save** and **Cancel** buttons
- Auto-saves when you click outside the popup
- Press **Escape** to dismiss without saving

#### Saved Views

Click the **Views** button next to the Columns picker to save and load named view configurations. Each saved view stores the current column selection and sort order. You can:

- **Save** a new view by entering a name and clicking Save
- **Load** a saved view by clicking its name in the dropdown
- **Update** the active view if you've changed columns or sorting since loading it
- **Delete** a view by clicking the trash icon

Saved views are stored per schedule in your browser's localStorage.

### Network Diagram

A node-and-edge graph showing task dependencies. Each task appears as a node, with arrows representing dependency relationships. The critical path is highlighted.

---

## 5. Critical Path

The critical path identifies the longest chain of dependent tasks that determines the minimum project duration.

### Viewing the Critical Path

**Critical path view.** On the Schedule tab, the **Critical path** view (beside Network) shows it on one page: a summary line (*Ends … · N working days · N critical · N near-critical*), **What to watch** (critical tasks that are late or have nobody on them), the **critical tasks in order** with their dates, owner and status, and the **near-critical** tasks — 5 working days of slack or less — in amber, least slack first.

On the Gantt:

1. Open a project schedule.
2. Press the red-outlined **Critical path** button in the Gantt toolbar (it turns solid red while on).
3. Tasks on the critical path are highlighted with red borders on the Gantt chart, and a strip above the chart shows its length in working days, how many tasks are critical and when it ends.

If no tasks are linked yet, the strip says **Link your tasks first** — the critical path is the chain of linked tasks, so there is none until tasks wait for each other.

The project's **Overview** also has a **Critical path** card with the same three figures and a link to the Gantt, so you can see it without opening the schedule.

### Key Information

- **Critical tasks** -- Any delay to these tasks directly delays the project end date.
- **Float/Slack** -- Non-critical tasks show their available float (how much they can slip without affecting the project end date), worked out from the links and the dates you set. Completed tasks show a dash.
- **Total duration** -- The calculated minimum project duration based on the critical path.

Use critical path analysis to focus management attention on the tasks that matter most to the timeline.

---

## 6. Baselines

Baselines capture a snapshot of the schedule at a point in time, enabling comparison against the current plan. Baselines are permanently saved to the database, so they persist across sessions and server restarts.

### Actual Dates (Auto-Populated)

Two fields track when work actually happened:

- **Actual Start** — automatically set to today's date when you change a task's status to **In Progress**. You can also edit it directly in the Gantt table or Table view (enable the column via the Columns picker > Standard group).
- **Actual Finish** — automatically set to today's date when you change a task's status to **Completed**. Also directly editable.

These fields can be imported from Excel/CSV — the column mapper recognizes headers such as "Actual Start" and "Actual Finish".

### Creating a Baseline

1. Open a schedule with defined tasks.
2. Click **Save Baseline** (or use the baselines panel).
3. Enter a baseline name (e.g., "Original Plan", "Rev 2").
4. The system captures a copy of all task dates, durations, progress, and cost at that moment and stores it permanently. The planned start, finish, duration, and cost are also stamped directly on each task as **baseline fields**, so the data is retained even if the baseline snapshot is later deleted.

### Comparing Baselines

- View baseline bars alongside current task bars on the Gantt chart.
- Compare planned vs. actual dates to identify schedule drift.
- Use baseline data in EVM calculations (planned value is derived from the baseline).

### Managing Baselines

- List all baselines for a schedule.
- Delete baselines that are no longer needed.
- Multiple baselines can exist per schedule for tracking progressive changes.

---

## 7. Earned Value Management (EVM)

EVM provides objective cost and schedule performance measurement.

### EVM Dashboard

Navigate to the EVM section of a project to see:

- **Planned Value (PV)** -- The budgeted cost of work scheduled.
- **Earned Value (EV)** -- The budgeted cost of work actually performed.
- **Actual Cost (AC)** -- What was really spent by each date: approved hours (at each person's rate on the day worked), expenses on their own date, and any older costs typed in before timesheets (counted from the start). Nothing after the project's status date is counted. *(October 2026: AC used to leave out expenses, so cost efficiency (CPI) looked better than it was.)*

### Key Metrics

| Metric | Formula | Meaning |
|--------|---------|---------|
| SPI (Schedule Performance Index) | EV / PV | > 1.0 = ahead of schedule |
| CPI (Cost Performance Index) | EV / AC | > 1.0 = under budget |
| SV (Schedule Variance) | EV - PV | Positive = ahead |
| CV (Cost Variance) | EV - AC | Positive = under budget |
| EAC (Estimate at Completion) | BAC / CPI | Forecasted total cost |
| ETC (Estimate to Complete) | EAC - AC | Remaining cost forecast |
| TCPI (To-Complete Performance Index) | Remaining work / remaining budget | Required efficiency |

### S-Curve Chart

*How the numbers are worked out (since 9 October 2026):* only real work counts — a summary task (phase) is never counted on top of its own tasks, on the S-curve or in the cost-variance (Pareto) list. Each task's share of the project budget is its own budget (booked hours × rate); a task without one is weighted like the plan's average per working day. Planned value in the variance list is read at the project's status date, like the S-curve. Actual cost includes approved hours on tasks that were later deleted (the money was spent), and the project's "spent" figure on the dashboard agrees with it.

A summary task's status ignores cancelled tasks under it: a phase whose tasks are all done or cancelled is **Done** (all cancelled → **Cancelled**), and its duration is counted in working days, like any other task.

A visual plot of PV, EV, and AC over time. The S-curve shows:

- Whether the project is ahead or behind schedule (EV vs. PV gap).
- Whether the project is over or under budget (EV vs. AC gap).
- Trend lines for forecasting completion.

> **Where the AC line comes from:** the actual-cost line uses the same real spend as the Actual Cost figure above — approved hours at each person's rate on the day worked, plus expenses on their own date. Costs are not typed into tasks.

### Agile EVM

For projects using the **Agile** methodology, EVM automatically switches to a story-point-based calculation:

- **PV** is computed from cumulative committed story points per sprint, converted to dollars.
- **EV** is computed from cumulative completed story points, also converted to dollars.
- **BAC** remains the project budget in dollars. The conversion rate is `budgetPerPoint = BAC / totalBacklogPoints`.
- All downstream metrics (CPI, SPI, EAC, warnings, AI forecasts) work identically.
- If a project has no sprints or story points, it falls back to the standard duration-based calculation.

The EVM Dashboard shows an additional **Agile EVM** section for Agile projects with:
- **Sprint context stats**: average velocity, total backlog points, completed points, sprint count.
- **Velocity Trend chart**: story points completed per sprint with average velocity line.
- **Sprint Burndown chart**: remaining points vs. ideal line for the active sprint.

### Metric Hover Tooltips

Hover over any EVM metric card — on both the standalone EVM Dashboard (`/evm`) and the EVM panel within a project — to see a rich tooltip explaining the metric in context:

- **What it measures** -- A plain-English description of the indicator.
- **Formula** -- The formula used, with the actual calculated values from your project filled in.
- **Health bands** -- Color-coded thresholds showing what constitutes a green (healthy), amber (warning), or red (critical) value.
- **What to look at** -- Dynamic guidance that changes depending on whether the metric is currently healthy, at risk, or critical.

This is available for all 10 metrics on the EVM Dashboard (CPI, SPI, EV, PV, AC, BAC, EAC, ETC, VAC, TCPI) and for the CPI, SPI, and TCPI cards on the Project Detail EVM panel.

### EVM Forecast

The EVM Forecast Dashboard shows:

- **Completion date predictions** based on current SPI.
- **Cost at completion forecasts** based on current CPI.
- **Forecast comparison charts** showing optimistic, most likely, and pessimistic scenarios.
- **AI-generated alerts** when metrics indicate critical or warning thresholds.
- **When the AI part loads:** the AI analysis of a project's cost forecast is asked for only when you open that project's **Forecast → Performance** view — opening the project or another tab doesn't use AI credit. If the AI can't be reached, the panel says "AI analysis is unavailable right now" and the numbers still show.
- **Management Reserve (MR) tracking** -- Enter a Management Reserve amount in the Forecast Comparison section header. A purple "BAC+MR" dashed reference line appears on the forecast bar chart, showing the total authorized budget ceiling. A summary row in the forecast table shows the MR amount and whether the worst-case forecast stays within the reserve. The value is remembered per project in your browser.

### EVM Trend Chart

Track how SPI and CPI change over time to identify whether performance is improving or degrading. The trend chart includes:

- **Dark mode support** -- SVG grid lines and axis labels adapt to dark mode using class-based fills.
- **Interactive tooltips** -- Hover data points to see CPI, SPI values and date.
- **AI prediction line** -- Dashed purple extension showing predicted future CPI trend.
- **Crossover annotations** -- Small triangle markers appear wherever CPI or SPI crosses the 1.0 baseline. A green triangle means the metric crossed above 1.0 (performance improving); a red triangle means it crossed below 1.0 (performance deteriorating). Hover a marker to see the metric name and date.
- **Period | Cumulative toggle** -- A toggle in the chart header switches between "Period" (weekly CPI/SPI values) and "Cumulative" (running CPI = EV/AC and SPI = EV/PV computed from S-curve data). Use Cumulative to see the overall project-to-date trend without weekly noise.
- **Configurable threshold lines** -- Click the ⚙ gear icon in the chart header to open a threshold config panel. Set your own CPI and SPI amber and red warning levels (defaults: 0.95 amber, 0.85 red). The thresholds appear as dashed horizontal reference lines on the chart and are remembered in your browser across sessions.

### Financials Tab (Budget)

The **Financials** tab within each project provides comprehensive expense tracking and budget visualization.

#### Overview

- **Summary cards** -- Budget Allocated, Total Spent, Remaining (green when positive, red when over budget).
- **Budget health gauge** -- Semi-circle SVG gauge showing budget consumption percentage with color zones (green < 80%, amber 80-100%, red > 100%).
- **Category donut chart** -- SVG donut chart showing cost breakdown across 10 categories (labor, materials, software, hardware, travel, contractors, training, consulting, licenses, other) with a color legend.
- **Monthly spend trend** -- Bar chart showing monthly spending with an amber cumulative line overlay. Legend identifies monthly bars vs cumulative trend.

#### Expenses

- **Search bar** -- Filter expenses by vendor name, description, or category.
- **Category filter** -- Dropdown to show only expenses in a specific category.
- **Sortable columns** -- Click the Date, Category, Amount, or Vendor column headers to sort ascending or descending. Active sort shows an arrow indicator.
- **CSV export** -- Click the CSV button to download all filtered expenses as a CSV file.
- **Add expense** -- Inline form with date, amount, category, vendor, and description fields.
- **Delete** -- Remove individual expenses with the trash icon.
- **Mobile cards** -- On small screens, expenses display as compact cards instead of a table.

---

## 8. Resources

**The people list (October 2026).** Each person is one line: name with their email under it, role in words (*Team Member*, not *team_member*) with the department under it, line manager — with a **Default — check** label when it was set to the company owner automatically (click it to confirm or change) —, status, hours per week, rate, what they're booked on and skills. **Generic roles** are listed below it in their own table: how many tasks each is on and, for people who see pay, what it costs from — a role priced from the rate card that has no rate there yet says **No rate for this role yet**.

### Client resource pools (consultant plans and the free trial, October 2026)

A consultant works for several clients, and each client has its own people. Kovarti keeps them apart:

- **Every client has its own pool** of people, its own **rate card** and its own **holiday calendar**. Your own people (you, your subcontractors) are in **My resources**, usable on every client's projects.
- **Manage › Resources** has a **Pool** switcher at the top (each client, then My resources) and, for the pool shown, the tabs **People**, **Rates**, **Holidays** and the workload views. A person you add joins the pool being shown. On **Clients**, each client's **People, rates & holidays** link opens its pool.
- **Can sign in?** — each person shows whether they have a login. **Invite to log in** gives one (the invitation links their existing record — no duplicate person).
- **A project's team** (the project's **Team** tab) is picked from its client's pool and My resources only — another client's people never appear, and the same goes for every *Assigned to* and *Resources* list on the project's tasks and the Team Planner. Someone on the team who can sign in sees **that project only** (and any other project whose team they're on). They can view it and update **their own RAID items** (status, notes, comments) — nothing else. Removing them from the team removes the access the team gave them (a role you gave them separately on the project stays).
- **Rates:** a person is costed on their own pool's rate card — a Developer can cost $95 at one client and $120 at another. A placeholder role (e.g. *Developer — to be hired*) is costed on the project's client card, or on My resources' card if that client has no rate for the role. When pools started, every existing client got a copy of your rate card, so no costs changed.
- **Holidays:** each client uses a named holiday calendar (e.g. *Ontario 2027*; create one on the Holidays tab). Its projects' dates follow it; switching a client's calendar, or moving a project to another client, shows / re-fits the task dates (undo in Schedule History). Your old company holidays became the first calendar, *Company holidays*, used by every client at the start — no dates moved. Personal days off reduce a person's available hours. (Tasks following each assignee's own calendar is planned for later.)
- **Settings** no longer shows Company holidays or Rate card on these plans — they live per client in Resources. **Settings → Team** stays: that is where you remove a login or a guest. Team and Enterprise plans keep holidays and the rate card in Settings.
- A client whose pool still has people can't be deleted — move or remove them first.

### Managing Team Members

1. Navigate to the project's **Resources** section.
2. Add team members by assigning them to the project.
3. Set each resource's role, availability, and hourly rate.

The **Team Members** card on the project's Overview, the Team tab and the owner lists show each person by their **current full name** (from their account), with their email on a smaller line below (Oct 2026). Someone who hasn't signed up yet shows the name you typed when you invited them, or their email.

### One Owner, cover while the PM is away, and handing a project over (October 2026)

Every project has **one Owner**, the PM who is accountable for it. Managers and Viewers can be added as before, but a second Owner can't (projects that already had several keep them).

**When the PM is on leave or sick**, start **cover** on the project's **Team** tab (the **Cover while the PM is away** card): choose any person from your company, a start date and an end date (up to 90 days) and click **Start cover**. The Owner, the company owner, or the Owner's line manager can do this, so someone can set it up for a PM who is off sick.
- The person covering can **edit that project only**, from the start date to the end date. Their access to other projects does not change.
- If their account normally can't change data (a Viewer or Team member, for example), the form tells you in plain words that they will be able to edit this project, and until when.
- They **can't make or remove Owners**, hand the project over, or delete it.
- The project shows **Covered by ...** under its title to everyone, and **You are covering this project** to the person covering.
- The Owner and the person covering get an email when cover starts and again when it ends. Everything the person covering changes is recorded as made **while covering for the Owner**.
- Access **ends by itself** after the end date. Use **End cover now** if the PM returns early.

**Handing a project to a new PM.** The Owner or the company owner picks **New Owner** on the Team tab's cover card and clicks **Make Owner**. The old Owner becomes a Manager.

### Line managers (October 2026)

Every person on the Resources list has a **line manager** — the one person who approves their weekly timesheet. Anyone with a login can be a line manager, a PM included. Choose it in **Add person** / **Edit person** (it's required). People who were on the list before got the company owner as their line manager, shown with an orange **Set by default — check** tag; open the person and save to confirm, or pick someone else. Nobody can be their own line manager (except the company owner, who has no one above them). Generic roles have none.

**Who can change what on the people list (October 2026).** Project managers add and edit people — skills, rates, hours, roles, people without a login such as subcontractors — and import lists. Only the **company owner** or a **PMO** can: choose or change someone's **line manager**; change the **email of someone who signs in** (or add a person whose email already has a login); **delete someone who signs in**; and tick **Also remove their login** when deleting (they leave the company and can no longer sign in). A project manager doesn't see those controls; a new person they add gets the owner as line manager, and the owner or a PMO can change it. Linking a person to someone's login, or unlinking it, is also the owner's or a PMO's, and only a login in your own company can be linked. Nobody can do these to the company owner's own record. (Before, any project manager could set themselves as a coworker's line manager and approve that person's timesheets.)

### People and generic roles (October 2026)

Every resource is either a **person** or a **generic role**.

- **People** always have an email. Click **Add person** on the Resources page; the email is required. Saving does **not** email them — when you want them to log in, click **Invite** next to their name (Resources page, or the project's **Team** tab). The email says who it's from and who it's for: the subject reads *"[your name] invited you to join [company] on Kovarti"*, it opens *"Hi [their name],"* and its button sets up their login. The invitation page then says **This invitation is for [their name] ([their email])** and fills in **Your name** for them (they can change it). If someone else is already signed in on that browser, the page says **This browser is signed in as [that person]. Sign out to accept it as [their name].** — **Sign out** keeps them on the invitation.
- **Generic roles** are stand-ins for work you haven't staffed yet: *Generic Developer, Generic Business Analyst, Generic QA / Tester, Generic Designer, Generic Architect, Generic Project Manager* are there from the start. Click **Add generic role** to make your own (e.g. *Generic Mobile Developer*). Creating a project from a template adds the generic roles it needs (see *Placeholder roles* under Templates). A generic role has no email and no login, never appears on a Team list, and is never shown as over-booked.
- **Importing a plan with a Responsibility column (Nov 2026).** Each different name becomes a person on the Resources page, and the **Import finished** box lists who was added (Undo removes them again). A cell holding only a status or placeholder word — *Completed*, *Done*, *In progress*, *Pending*, *TBD*, *N/A*, *Unassigned* and the like — is left blank instead of becoming a person, and the box tells you how many tasks it happened in. A joint entry such as *DBJ & JV* is still one person; split it later on the Resources page if you need to.
- **Placeholder emails.** People whose real email isn't known yet (for example names that came in with an imported plan) have an email like `firstname.lastname@example.com`, shown with an orange **Placeholder email** tag. Nothing is ever sent to these addresses. Click **Add real email** to fix one; then you can invite them.

**On a project's Team tab:**

- **Assigned to tasks · no login yet** lists everyone doing work on the project who isn't a team member with a login — with **Add real email** or **Invite**.
- **Unfilled demand** shows the work still on generic roles, week by week, as the number of people it needs ("week of 17 Aug: 3 people"). Click **Replace…** to hand a generic role's tasks to a real person: pick the person, tick the tasks (open ones are ticked for you), and you'll be warned first if it would take them over 100% in some week. The change is recorded in **Schedule History** and can be undone there like any other change.
- **Schedule Review** warns (*Work starting soon with no one named*) when a task that starts within two weeks — or has already started — is still on a generic role.
- **Schedule Review** also points out (October 2026) a **bottleneck task** — one that 4 or more unfinished tasks wait on directly, so a slip there slips them all (shown for information, it doesn't lower the score) — and a **sprint left open** more than 5 working days after its end date (complete it on the Sprints tab).
- In the task form, if you pick someone with a placeholder email, a note reminds you they won't be notified until you add their real email.

**Resource Histogram and Level Resources (Sep 2026)** use the same bookings as the Workload Heatmap, by working day: each person's hours per day (a % on the task, Assigned To at 100%, hours bookings — weekly hours ÷ 5, Monday–Friday), including their other live projects, against their own day (weekly capacity ÷ 5, lower in a week with time off). People are shown by name. **Level Resources** delays non-critical tasks within their float, choosing the smallest delay that clears the most over-capacity days; work on other projects never moves. Tasks that still overload someone get a suggested replacement with matching skills **and room on those days**.

**Booked hours move with their task (October 2026).** Hours booked for someone on a task (e.g. "Alex, 20 hours a week") now move whenever the task moves — dragging it on the Gantt, changing its dates, linked tasks following it, Undo, a Schedule Review fix or a what-if scenario. A booking for the whole task keeps covering the whole task; a booking for part of it moves by the same number of **working** days and stays inside the task. Before, the hours stayed in the old weeks, so the workload showed the person busy at the wrong time.

*Since 9 October 2026:* a partial booking never lands on a weekend or holiday (a Friday booking on a task moved one working day later goes to Monday, not Saturday), and it keeps its length — when the task gets shorter it slides back inside it, and is only cut when the task itself is now shorter than the booking. **Undo** (Schedule History or Ctrl+Z) puts every booking back on exactly the days it had, even one that had been cut to fit.

**Time off counts working days only (October 2026).** Time off that runs over a weekend takes only the person's working days out of their week: off Friday to Monday is one day out of each week (32 h of 40 left in both), not four. A "reduced hours" block over a weekend no longer adds weekend hours. This feeds the Workload Heatmap, Team Planner, levelling and utilisation.

### Team Planner (October 2026)

**Resources → Team Planner** (marked *New*) shows your company's people down the side — those with work on the projects you manage first, then everyone else who can take work — and the weeks across — like Microsoft Project's Team Planner. Each person's row adds up **all** their work, on every project, at their real weekly hours (working days only), so you see straight away who is over in which week (a red "48h · over by 8h").

- **Blocks** are the tasks each person is on, coloured by project. Work on projects that aren't yours is grey and can't be moved; you only see its name if you can open that project.
- **No one assigned** (top lane) lists open tasks on your projects with nobody on them. **Generic roles** show their work as dashed blocks — work that still needs a person.
- **Drag a block up or down** onto another person to give it to them. **Drag it left or right** to move it to another week. Dropping a task with no one on a person gives it to them.
- **Nothing changes until you confirm.** A check shows both people's weeks before → after, the new dates (same number of working days), which tasks linked after it move too, whether the project finishes later, the planned cost at the new person's rate, and that hours already logged stay with the person who did them. If someone would go over their hours you're warned, but you can still make the move.
- A task that has started can be given to someone else, but its dates stay. A task can't move earlier than the task it waits for allows.
- Every move is saved in the schedule's **History** with **Undo** (the Undo button also appears right after the move).
- **Keyboard:** Tab to a block and press Enter — the same check opens, and you pick the person and the week there. Use ‹ › to see earlier or later weeks, and *Projects* to look at one project.
- Only people who manage projects see the Team Planner; team members and viewers don't.

### Workload Heatmap

The workload heatmap shows resource utilization across time. It counts every way a person is booked (September 2026): a person and % on a task (50% of a 40-hour week is 20 hours), the task's **Assigned to** person (100%), and hours-per-week bookings made here. One booking per task and person — an hours booking wins over a %, a % over Assigned to. Headings, milestones, undated tasks, archived projects and the sample project don't count.

**Only the days a task covers count (October 2026).** A week counts a fifth of the weekly hours for each working day the task covers that week, on the project's calendar — a task that ends on a Monday adds one day to that week, not a whole week. **Finished and cancelled tasks no longer count** towards anyone's load (the person's past weeks in Trends still show what was planned). The same rule is used everywhere load is shown: Workload Heatmap, Overbooked people (Gantt, Table, Kanban), the warning while you assign someone, Capacity Forecast, capacity by role and the person's profile (which now shows *Utilization this week*).

**A person's load counts all their projects (October 2026).** On a project's Team and Resources tabs, the heatmap shows each person's whole week — this project plus their other live projects (hover a cell for the split). Costs stay this project's only. The **Overallocated Resources** report lists people who are over 100% *in a week they work on this project*, with columns **Total**, **This project** and **Other projects**, and a week-by-week list: this project's tasks by name, and other work named only if you're on that project (otherwise "Work on another project" with the hours). (Before this, only the hours-per-week bookings counted, so the Heatmap was usually empty.)

On a project's **Team** tab the cells are coloured:

| Color | Utilization Range |
|-------|-------------------|
| Grey, outlined | 0% (no work booked) |
| Light green | Below 50% |
| Green | 50%–80% |
| Yellow | 80%–100% |
| Red   | Above 100% |

All cell text meets the WCAG AA contrast level (4.5:1) in light and dark mode (October 2026). Empty cells — here and in the Time Tracking Utilization Heatmap — have a thin grey outline so they don't disappear into the page. The company-wide Resources page uses a different scale (see [Resource Management Page](#26-resource-management-page)).

Each cell displays **actual/allocated hours** (e.g., "28/40h") with the utilization percentage below. Hover over a cell for a detailed tooltip showing allocated, actual, capacity, utilization %, and cost. Click a resource name to open their **Resource Profile** modal.

### Bulk Resource Import

Click **Import CSV** on the Team sub-tab to import resources in bulk:

1. Drop a CSV file or click to browse (max 5MB, 200 resources).
2. Expected columns: `name, role, email, capacityHoursPerWeek, skills, costRateHourly, resourceGroup`.
3. Skills should be semicolon-separated (e.g., `React;TypeScript;Node.js`).
4. Preview the first 5 rows before importing.
5. Results show success count and any per-row errors.

### Resource Profile

Click any resource name (in Team table or Workload Heatmap) to open the Resource Profile modal:

- **Summary cards:** Capacity/week, active assignments, utilization %, cost rate.
- **Skills:** Listed with proficiency levels.
- **Assignments table:** Current task assignments with hours/week and date range.
- **Utilization trend:** Embedded 12-week chart showing planned vs actual vs capacity.

### Overtime Rates

Resources can have an **overtime rate** separate from the standard cost rate:

- Set the "OT Rate ($/hr)" when creating or editing a resource.
- Time entries with `rate_type = 'overtime'` are costed at the overtime rate.
- If no overtime rate is set, the system defaults to 1.5× the standard rate.

### Rate Card

**Settings → Rate card** holds hourly cost rates by role (e.g. Developer $95/h), each with the date it starts. When a rate changes, add a new line with its start date — work before that date keeps the old rate, so a raise from 1 October doesn't change September's cost.

- Each line has a role, an hourly rate, an optional overtime rate (empty = 1.5 × the hourly rate) and a **From** date. The rate in force today is marked **Current**; later ones **Upcoming**.
- On a resource's form, under **Cost rate**, choose **Use rate card** (the role's rate, shown with its start date and any upcoming change) or **Own rate** (that person's own hourly and overtime rates). Everyone starts on **Own rate**, so nothing changes until you switch someone.
- A resource on the rate card whose role has no rate yet is costed at its own rate until one is added.
- Costs are worked out week by week at that week's rate (Workload Heatmap, cost reports, portfolio).
- Rates are pay information: only PMOs and project managers (and the company owner — including a consultant, who is the PM and owner of their own company) see and change the rate card. Finance officers see it, without the change buttons. Team members and viewers don't see it. Each company's rate card is its own; no other company can see it.

### Role Capacity Planning

The **Role Capacity** sub-tab shows a 12-week capacity vs demand view grouped by role:

- Each row is a role (e.g., Developer, Designer) showing resource count and total weekly capacity.
- Cells are color-coded: **Green** (surplus >20%), **Yellow** (tight 0-20%), **Red** (over-committed).
- Each cell shows allocated/capacity and surplus/deficit hours.

### Work (hours) follows Duration and the people (Nov 2026)

A task's **Work** is worked out, not typed twice: each person's hours = the task's **Duration** (working days) × their **%** × the project calendar's **hours per day** (8 unless the calendar says otherwise), and the task's Work is the total of its people.

- **Task form**: next to each person in **Assigned To** you see their **%** and their **hours**; under the list, **Work: 60 h** is the total. Typing a person's hours changes the task's **Duration** to fit (their % stays, and the other people's hours follow). A heading is never typed: its Work is the total of its tasks.
- **Table and Gantt Work column**: shows the same total. Typing a Work there changes the **Duration** (and the End date) to fit, in whole working days (rounded up, so 41 h for one person at 8 h a day gives 6 days = 48 h).
- **Change the dates or Duration**: everyone's hours follow. **Change a person's %**: their hours follow and Duration stays. **Add or remove a person**: Work goes up or down and Duration stays (the task is not effort-driven).
- **A task with nobody on it**: Work can still be typed as a note of effort; it does not change Duration.
- The old **Work Hours** box and **Effort Driven** checkbox in the task form are gone (nothing used them).

### Resource Histogram

A bar chart showing resource demand by time period. Helps identify peaks and valleys in resource requirements.

### Resource Leveling

The resource leveling panel suggests schedule adjustments to resolve over-allocation:

- Review suggested task delay shifts.
- Accept or reject leveling recommendations.
- Apply changes to smooth resource demand.
- **Reassignment suggestions** appear below the delay table for tasks that remain over-allocated. Each row shows the current resource, a suggested alternative (with skill match score), and a "Reassign" button to immediately reassign the task.

### Capacity Chart

Shows planned capacity vs. actual demand for each resource, helping identify where additional resources may be needed.

### Resource Forecast

A bottleneck forecast for up to 8 weeks ahead, worked out from current task assignments and capacity. It uses no AI. For AI ideas, the project's PM presses **Suggest how to rebalance** on the Team tab (below).

### Rebalance Suggestions

When someone on the project is over-booked, the project's PM sees **Suggest how to rebalance** on the Team tab. Pressing it asks the AI for task reassignments that even out the load (October 2026: it used to run by itself every time the tab opened).

### Resource Availability Calendar

Each resource has an availability calendar in the Team tab. Use it to define when a resource is unavailable or has reduced hours:

1. Select a resource from the dropdown in the Team tab.
2. Click **Add Block** to define an availability entry.
3. Set the date range, type (Vacation, Holiday, Unavailable, or Reduced Hours), and optional note.
4. For Reduced Hours, specify the hours per day available.

The calendar displays a color-coded month view: red for vacation, blue for holiday, gray for unavailable, amber for reduced hours. Navigate months with the arrow buttons. Existing blocks appear in a list below the calendar and can be deleted.

Workload calculations automatically account for availability — if a resource has vacation during a week, their effective capacity is reduced proportionally.

---

## 9. Workflows

PM Assistant includes a DAG (Directed Acyclic Graph) workflow engine for automating project processes.

**A project's workflow only runs on that project (October 2026).** A workflow saved for a project reacts only to that project's task changes, project changes and AI suggestions, and its steps (notify, run an agent, approve a suggestion) only act on that project. Company-wide workflows — made by the company owner or a PMO, with no project — still run on every project.

### Creating a Workflow

There are two ways to create a workflow:

**Option A: Generate with AI**

1. Navigate to **Workflows** in the sidebar.
2. In the **Generate with AI** panel, describe your workflow in plain English (e.g., "When a task is marked complete, notify the project manager and log the activity").
3. Click **Generate** — the AI creates a complete workflow definition.
4. Review and edit the generated nodes and edges in the form below.
5. Click **Create Workflow** to save.

**Option B: Manual creation**

1. Navigate to **Workflows** in the sidebar.
2. Click **New Workflow**.
3. Define the workflow:
   - **Name** -- Descriptive workflow name.
   - **Description** -- What this workflow automates.
   - **Project** (optional) -- Scope to a specific project, or leave global.

### Workflow Nodes

Build your workflow by adding nodes of these types:

| Node Type   | Purpose |
|-------------|---------|
| **Trigger** | Starts the workflow (e.g., task status change, priority escalation, task creation, overdue detection). |
| **Condition** | Evaluates a rule and branches the flow (if/else logic). |
| **Action** | Performs an automated step (e.g., update task status, send notification, invoke agent). |
| **Approval** | Pauses execution until a designated approver accepts or rejects. |
| **Delay** | Waits for a specified duration before continuing. |
| **Agent** | Invokes an AI agent capability (e.g., auto-reschedule) with retry logic. |

### Connecting Nodes

- Draw edges between nodes to define the execution flow.
- Edges can have condition expressions that determine which path to follow.
- Edges can be labeled and sorted for readability.
- The graph must be acyclic (no circular loops).

### Positioning

Each node has optional X/Y position coordinates for visual layout in the workflow editor.

### Triggering a Workflow

Workflows can be triggered:

- **Manually** -- By providing an entity type (e.g., "task") and entity ID.
- **Automatically on task events** -- Creating or updating a task fires matching triggers (status_change, task_created, priority_change, assignment_change, dependency_change).
- **Automatically on project events** -- Budget or status changes on projects fire budget_threshold and project_status_change triggers.
- **Automatically by overdue scanner** -- A 15-minute cron scans for newly-overdue tasks and fires date_passed triggers.

- **Progress threshold** fires once, when a task's progress *reaches* the threshold — not again on later edits while it stays there. **Date passed** fires from the overdue scanner, or when an edit moves a late task's end date — not on every edit of a late task (October 2026).
- A workflow's own change to a task can start other workflows, but at most three in a row, and a workflow never re-sets a value the task already has. This stops a workflow from triggering itself over and over.

All automatic triggers are non-blocking and will not slow down the originating operation.

### Execution History

Each workflow run creates an execution record. The **Executions** tab on the Workflows page lists the 50 newest runs on your projects, each naming the task or project it was about (or "a task that no longer exists") — runs of your projects' workflows, and runs of company-wide workflows on tasks in your projects (a PMO — including the company owner — or an executive sees every run). For each run you can:

- View the status of each node in the run (pending, running, completed, failed, waiting_approval).
- See timestamps for when each node started and completed.
- Review input/output data for each step.

### Resuming Approvals

When a workflow reaches an **Approval** node:

1. The workflow pauses and a notification is sent to the approver.
2. The approver reviews the context and either approves or rejects.
3. Use the **Resume** action on the paused node, providing the approval result.
4. The workflow continues along the appropriate branch.

---

## Change Requests & Approval Workflows

Change requests capture proposed modifications to project scope, schedule, budget, or resources, and route them through a configurable multi-step approval process.

### Creating a Change Request

1. Navigate to a project's **Change Requests** tab.
2. Click **New Change Request**.
3. Fill in the form:
   - **Title** — Brief summary of the proposed change
   - **Description** — Detailed explanation
   - **Category** — Scope, Schedule, Budget, Resource, or Other
   - **Priority** — Low, Medium, High, or Urgent
   - **Impact Summary** — Expected impact on the project
4. Click **Save**. The change request is created in **Draft** status.

### Editing and Deleting

- **Draft** and **Rejected** change requests can be edited. Click the pencil icon on the detail view.
- Only **Draft** change requests can be deleted. Click the trash icon.

### Setting Up Approval Workflows

Before submitting change requests, project editors/managers can define approval workflows:

1. In the project's **Changes** tab (in the **More** menu), click **Manage Workflows** (shown to the project's Manager or Owner).
2. Click **Create Workflow** and define:
   - **Name** and **Description**
   - **Entity Type** (e.g., "release", "scope change")
   - **Steps** — Ordered list of approval stages, each specifying a step name and required approver role (e.g., "Manager Review" → `project_manager`, "Director Sign-off" → `pmo` or `executive`). Use a company role (Project Manager, PMO, Executive …): there is no Admin role in a company, so a step that asks for `admin` would never be approved
3. Workflows cannot be deleted while active change requests reference them.

### Submitting for Approval

1. Open a **Draft** or **Rejected** change request.
2. Click **Submit for Approval**.
3. Select the approval workflow to use from the dropdown.
4. The change request moves to **Pending** status at Step 1.

### Reviewing and Acting on Change Requests

When a change request is pending or in review, authorized reviewers can:

- **Approve** — Advances to the next step. If it was the final step, the CR status becomes **Approved**.
- **Reject** — CR status becomes **Rejected**. The requester is notified and can edit and re-submit.
- **Return** — Sends the CR back to **Draft** status for revisions. The step counter resets.

Each action can include an optional comment. The requester receives an in-app notification when their CR is approved, rejected, or returned.

Role enforcement: Each workflow step specifies a required approver role. Only people with the matching role can act on that step.

### Withdrawing

The requester can **Withdraw** a pending or in-review change request. This sets the status to **Withdrawn** and creates an audit trail entry.

### Approval Timeline

The detail view shows a visual timeline of all approval actions:
- Who acted (displayed by name, not ID)
- What action they took
- Which workflow step and approver role
- Any comment provided
- Timestamp

### Current Step Indicator

For pending/in-review CRs, the detail view displays the current approval step with its name and required approver role.

### Filtering and Sorting

The change request list supports:
- **Status filter** — All, Draft, Pending, In Review, Approved, Rejected, Withdrawn
- **Priority filter** — All, Low, Medium, High, Urgent
- **Sort direction** — Toggle between newest-first and oldest-first

### Email Notifications for Approval Actions

When a change request is approved, rejected, or returned, the requester automatically receives an **email notification** in addition to the in-app notification. The email includes:

- The change request title
- The action taken (approved, rejected, or returned)
- The workflow step name
- The reviewer's comment (if any)
- A direct link to view the change request

Email notifications are only sent if you have email notifications enabled in your **Settings**. They are sent in the background and do not delay the approval action.

### Status Report Integration

Active change requests (non-withdrawn, last 90 days) automatically appear in the **Change Control** section of generated status reports, showing title, status, priority, and impact.

### Security

- All change request endpoints enforce project membership. Users must be members of the project to view, create, or act on change requests.
- Detail, action, submit, and withdraw endpoints verify project access.
- Global roles (admin, PMO) bypass project membership checks.

---

## 10. Sprints

For teams using agile methodology, PM Assistant supports sprint-based work management.

### Sprint Tab Header

The Sprint tab header provides at-a-glance status:

- **Active sprint progress bar** -- Colored bar showing task completion percentage for the active sprint (amber < 50%, blue 50-99%, green at 100%).
- **Day progress** -- "Day X of Y" label with a mini bar showing elapsed time in the sprint timebox.
- **View switcher** -- When a sprint is selected, toggle between List, Planning, Board, Burndown, Burnup, Flow, Metrics, Capacity, Standup, Retro, and Definitions views.

### Sprint List

All sprints are displayed as clickable cards. Click a sprint to open it in the Planning view.

- **Status badges** -- Color-coded badges (Planning, Active, Completed, Cancelled).
- **Active sprint highlight** -- Active sprints have a blue left border and tinted background.
- **Progress bars** -- Each sprint card shows task completion progress with point totals.
- **Sorting** -- Click the sort toggle to cycle between Status (active first), Date (newest first), and Name (alphabetical) order.
- **Velocity sparkline** -- A mini SVG chart in the list header shows velocity trend across the last 6 completed sprints, oldest on the left.
- **Points vs commitment** -- Sprints with a velocity commitment show "done / committed pts" on the right. For a running sprint that is the points done so far; for a completed sprint it is the sprint's **actual velocity** (see below).
- **AI Retrospective** -- Completed sprints show a book icon. Click it to generate an AI-powered retrospective summary.

### Creating a Sprint

1. Open a project and navigate to the Sprints tab.
2. Click **New Sprint**.
3. Fill in:
   - **Name** -- e.g., "Sprint 14".
   - **Goal** -- What the team aims to achieve.
   - **Start Date / End Date** -- Sprint timebox.
   - **Velocity Commitment** -- Target story points.
4. Click **Create Sprint**.

### Sprint Planning

The Sprint Planning Panel shows a two-column layout:

- **Backlog** (left column) -- Tasks not yet assigned to a sprint.
  - **Search bar** -- Type to filter backlog tasks by name or assignee.
  - **Priority filter** -- Dropdown to show only urgent, high, medium, or low priority tasks.
  - The backlog count in the header always shows total unfiltered count.
- **Sprint backlog** (right column) -- Tasks added to the current sprint with running point total.

Click the **+** button on a backlog task to add it to the sprint, or the trash icon on a sprint task to remove it. Each task card shows name, status badge, priority badge, and story points.

### Starting a Sprint

Once planning is complete, click **Start Sprint** to begin. The sprint status changes from "planning" to "active".

### Sprint Board

During an active sprint, the sprint board provides a Kanban-style view with three columns (Todo, In Progress, Done):

- **Drag-and-drop** -- Drag cards between columns to update task status. The card moves straight away while the change saves in the background. If it can't be saved, the card goes back to its column and a red message at the top of the board says so (e.g. *The move of "Login page" was not saved. Please try again.*); close it with **✕**. The same happens if story points can't be saved.
- **Move without a mouse (October 2026)** -- Each card has a **Move** button (for the project Manager/Owner). Tab to it, press **Enter**, choose the column with the **arrow keys** and press **Enter** again; **Escape** closes the list without moving anything. The card moves exactly as if you had dragged it, focus stays on the card in its new column, and screen readers hear e.g. *"Login page" moved to In Review*.
- **Story points by keyboard** -- The points chip (**3 pts** / **+ pts**) is a button: Tab to it and press **Enter**, type the number and press **Enter** to save (or **Escape** to cancel).
- **WIP limits** -- Click the gear icon on any column header to set a work-in-progress limit. The column highlights amber when at or over the limit.
- **Swimlanes** -- Click the **Swimlane** toggle to group tasks by assignee. Each group shows an avatar header with task count. The toggle (and the sprint view buttons above the board) tell screen readers which one is on.
- **Assignee avatars** -- Each card shows the assignee with a colored avatar circle. Colors are deterministic (same person always gets the same color from an 8-color palette).
- **Story points** -- Column headers show per-column point totals. The board header shows total points across all tasks.

### Sprint Burndown Chart

Track sprint progress with the interactive burndown chart:

- **Ideal burndown** -- A dashed gray line from total points to zero.
- **Actual burndown** -- Solid indigo line showing real remaining story points over time.
- **Today marker** -- A vertical dashed amber line at the current date.
- **Hover tooltips** -- Hover any data point to see the date, remaining points, and ideal comparison.
- **Summary tiles** -- Four metric tiles above the chart: Total, Completed, Remaining (points), and Days Left.
- If the actual line is above the ideal line, the team is behind pace.

### Velocity Chart

View historical velocity across completed sprints. The chart shows story points completed per sprint, helping calibrate future commitments. The sprint list header also includes a velocity sparkline for quick trend visibility.

**Actual velocity** is the story points of the sprint's tasks that were Completed at the moment you clicked **Complete sprint**. It is saved then, so it does not change afterwards: reopening one of those tasks, or finishing a leftover task later, leaves the sprint's velocity as it was. Tasks without story points count as 0. If you restart a completed sprint, its saved figure is cleared and saved again when you complete it the next time. The sprint list, velocity chart, dashboard Sprint Velocity widget, capacity card (average velocity), Agile EVM, the AI retrospective and the Kovarti MCP tools all use this same figure.

### Completing a Sprint

When the sprint period ends:

1. Click **Complete Sprint**.
2. Review completed vs. incomplete tasks.
3. Incomplete tasks can be moved to the next sprint or back to the backlog.

### Dark Mode & Mobile

All sprint views fully support dark mode with appropriate contrast for cards, badges, charts, and SVG elements. On mobile devices, layouts use flex-wrap with condensed button labels and adjusted column widths for comfortable use on small screens.

### Mobile Responsiveness (UI Improvement Sprint)

Additional responsive improvements were made across several pages:

- **Notifications & Agent Proposals** — Summary stat cards reflow into a 2-column grid on mobile (4 columns on wider screens).
- **Goals** — The create/edit modal form stacks its fields into a single column on mobile.
- **Resource Management** — The tab bar scrolls horizontally on mobile; the resource table also scrolls horizontally rather than clipping content.
- **Project Detail** — Action buttons are condensed on small screens (some labels hidden); the tab bar scrolls horizontally instead of wrapping onto a second line.
- **Portfolio** — Wide data tables (Project Comparison, CPI/SPI, Resource Utilization) have a minimum width so they scroll horizontally rather than collapsing columns.

---

## 11. Time Tracking

Two places show hours: a project's **Hours** tab (More menu) is *everyone's hours on that project*; **Timesheets** in the sidebar is *your own hours across all your projects*. The Hours tab says so at the top, with a link to your timesheet.

### My Timesheet (one week, all your projects)

1. Navigate to **Timesheets** in the sidebar. **My Timesheet** shows one week — Monday to Sunday — with a line for every task you're planned on that week or have logged time on, grouped by project.
2. Each line shows **Planned this week** (your share of the task's plan for this week, spread over its working days — a 40-hour task over two weeks shows 20 h a week), a box for each day, your **Actual** total, and **Task so far**:
   - "24h of 40h left · 40%" — worked out from your *approved* hours; you never enter time left.
   - "0h left · 99% until marked done" — you've used the plan, but the PM hasn't marked the task done.
   - **Over plan by 2h** (red) — you've gone past the hours planned for you.
3. Type your hours straight into the day boxes; they save when you leave the box (empty or 0 removes the hours).
4. Use **Log Time** for a task that isn't listed.

### Logging Time from the Timesheet Page

Click the **"Log Time"** button at the top of the Timesheet page to open an inline form without leaving the page:

1. Select a **Project** from the dropdown.
2. Select a **Schedule** (filtered to the chosen project).
3. Select a **Task** (filtered to the chosen schedule).
4. Set the **Date** and enter the number of **Hours**.
5. Add an optional **Description**.
6. Click **Save** to create the time entry. The weekly grid refreshes automatically.

### Project Summary

Switch to the **Project Summary** tab to see:

- **Actual vs. Estimated Chart** -- A comparison of logged hours against original estimates for each task.
- Identifies tasks that are consuming more effort than planned.
- Helps improve future estimation accuracy.

### Time Entries

Each time log entry records:

- The task and schedule.
- Hours worked.
- Date of work.
- Optional description/notes.

### Submitting your week

1. When the week is done, click **Submit week to <your line manager>**. The whole week — every project — goes to one person: your **line manager** (set on your Resources entry).
2. The week shows **Waiting for approval** and can't be changed. To change it, click **Recall to change** (only while it hasn't been decided).
3. If it's **Sent back**, a red note gives the reason. Fix the hours and submit the week again.
4. A week that's waiting or approved takes no new hours.
5. **Months lock automatically on the 5th of the next month** — September's hours can't be added, changed or removed from 5 October. Closed days are greyed out with a note. (Hours already entered can still be submitted and approved.)

### Approving timesheets (line managers)

1. Open **Timesheets → To approve**. You see the weekly timesheets of the people you're line manager for, oldest first, with any **flags from a PM**.
2. Pick one: each line shows the project, task, planned and worked hours; lines over plan are red, flagged lines amber with the PM's note.
3. Click **Approve week**, or type a reason and click **Send back to <name>**. The person is notified either way.
4. You can't approve your own timesheet (only the company owner, who has no one above them).

### What approval does to the plan and the budget

When a line manager approves a week, every task it touched is updated straight away:

- **Actual cost** = the approved hours, each at the person's rate on the day it was worked (their own rate or the rate card; overtime at the overtime rate). A task's cost is **work effort × rate** — it's never typed.
- **Planned cost** (the task's budget) = its planned hours × each person's rate, worked out by the app and kept up to date when dates, people or rates change. Work still on a generic role is priced at the rate card for its role.
- **Non-labour costs** (licences, vendors, materials) go in the project's **Financials → Expenses**. Costs that used to be typed on tasks were moved there automatically, each labelled "Moved from task …", so no money disappeared.
- **% complete** = approved hours ÷ planned hours, stopping at **99%** until the task is marked done. On those tasks the % **can't be typed** — the task form shows it with a **Mark done** button (100%), and the Gantt/table % cells don't open. Reopening a done task puts the % back to what the approved hours say. Tasks with no planned hours (milestones, unassigned work) keep the % you type.
- A task that hadn't started moves to **In progress**, and its **actual start** is the first day worked.
- The project's **Total Spent** = labour (approved hours × rate) + other costs + expenses, with the split shown under the figure on Financials. It's the same figure everywhere — dashboard, Budget Watch, analytics, portfolio, client portal and EVM (October 2026: before, only Financials included expenses). It updates as soon as hours are approved or an expense is added, changed or removed.

Only approved hours count — hours still waiting for approval aren't in any cost, budget or workload "actual".

### Hours waiting for approval (PMs)

On a project's **Hours** tab, its PM sees **Waiting for approval**: who has hours on this project waiting, by week, against the hours planned. Only this project's hours are shown — never the person's other projects. Hours waiting aren't in the project's costs until approved. Click **Flag this line** to send the line manager a note (e.g. "these 2 h belong to Data cleanup") before they decide.

### Time Anomalies (Managers/Owners)

Project managers and owners see a **Time Anomalies** panel at the top of the Hours tab on the project page. This panel flags suspicious time entry patterns automatically:

- **Excessive Hours** (red) — someone logged more than 10 hours in a single day or 50 hours in a week.
- **Duplicate Entries** (amber) — the same user has multiple entries for the same task on the same date.
- **Weekend Work** (blue) — time was logged on a Saturday or Sunday.
- **Over Estimate** (red) — a task has consumed more than 150% of its estimated hours.
- **Missing Hours** (blue) — less than 6 hours logged on a weekday.

Click **Dismiss** on any anomaly to hide it for the current session. Anomalies refresh automatically when the date range or entries change.

**AI Anomaly Explanations:** Managers/owners see an **Explain** button (with Sparkles icon) on each anomaly. Click it to get an AI-generated root cause analysis and suggested corrective actions displayed inline. The explanation includes a risk level badge (low/medium/high). Click "Explain" again to toggle the explanation. Works without AI enabled (static fallback explanations).

### Weekly Review (Managers/Owners)

Below the anomalies panel, a **Weekly Review** card summarizes the current week:

- **AI Narrative** — When expanded, a blue callout at the top shows a 2-3 sentence AI-generated summary of the week's time activity, highlighting key insights. It is written only when you open the panel, and never for a week with no hours (October 2026). Falls back to a template-based summary when AI is disabled.
- **Total hours** by team member (bar chart).
- **Anomaly count** and **compliance percentage**.
- **Top tasks** by hours consumed.
- **Over-budget tasks** with actual vs estimated comparison.

Use the date picker to view reviews for previous weeks. The review is generated on-demand from existing time data.

### Hours forecast

The **Hours forecast** sub-tab on the Hours tab (called *Burndown* until October 2026 — renamed so it isn't confused with the sprint Burndown on the Schedule) shows a visual projection of project hours consumption:

- **SVG line chart** with three lines: ideal burn (dashed gray), actual cumulative (green/red), and projected extension (dashed).
- **Summary cards** show budget hours, actual hours, daily burn rate, and projected finish date.
- If the project is over budget, a red alert banner appears with the overage amount.

### Trend Analysis

The **Trends** sub-tab shows weekly time logging patterns over the last 12 weeks:

- **Bar chart** with one bar per week showing total hours logged.
- **Rolling 4-week average** displayed as an orange line overlay.
- **Delta badges** on each bar show week-over-week percentage change.
- **Summary cards** show velocity trend (increasing/decreasing/stable), average weekly hours, and peak week.

### Team Utilization Heatmap

The **Heatmap** sub-tab visualizes team utilization across time:

- **CSS grid** with rows = team members, columns = dates.
- **Color coding:** red (<25%), amber (25-74%), green (75-100%), dark red (>100%); days with no time are grey with a thin outline.
- **Tooltips** show exact hours and utilization percentage on hover.
- **Date range picker** lets you adjust the window (default: last 4 weeks).
- **Per-user summary cards** show average daily hours and utilization %.

### Auto-Categorization

Time entries are automatically categorized based on task name and description:

- **Meeting** (purple pill) — tasks containing "meeting", "standup", "review", "sync", "call", "demo", "retro".
- **Admin** (amber pill) — tasks containing "admin", "planning", "setup", "onboard", "document", "report".
- **Productive** (green pill) — everything else.

A **Category filter** dropdown at the top of the entries table lets you filter by category.

### Smart Time Suggestions

When you open the **Log Time** form, it fills in the task you log most often on this project and your usual hours for it, from your last 10 entries:

- Fields are pre-filled only if you haven't already typed something (never overwrites your input).
- A **"From your recent entries"** pill appears next to the form title when the form was pre-filled.
- No AI is used for this — opening the form never uses your AI allowance.

### Compliance Reminders

The system automatically checks for missing time entries on weekdays at 4:00 PM:

- If you haven't logged any time for the day, you'll receive a **Time entry reminder** notification.
- On Thursday and Friday, the system also checks earlier weekdays.
- If you miss 3 or more consecutive weekdays, your project manager receives an escalation alert.

### Utilization Coaching

Every Monday at 9:00 AM, the system analyzes team members' time utilization over the past 2 weeks:

- Members with **<60% utilization** (under-utilized) or **>110% utilization** (over-utilized) receive a short coaching tip with their average daily hours (written by Kovarti, no AI).
- Tips are delivered as notifications and suggest actionable steps.
- Each user receives at most one coaching notification per week (Redis dedup with 7-day TTL).

---

## 12. Reports

Navigate to **Reports** in the sidebar to access the report catalog. The page is organized into a persistent **project selector** at the top and **5 collapsible category sections** with clickable report tiles.

### Selecting a Project

Use the project dropdown at the top of the Reports page to choose which project to report on. All reports (both AI and instant) are generated for the selected project. A project must be selected before generating any report.

### Report Categories

Reports are organized into 5 categories. Click a category header to expand or collapse it:

1. **Project Status** — Status Report (AI), RAID Report (data-driven)
2. **Schedule & Risk** — Strategic Risk Scan (AI), Milestone Report, Critical Tasks, Late & Slipping Tasks
3. **Resources** — Resource Utilization (AI), Resource Overview, Who Does What, Resource Availability, Resource Status, Who Does What When
4. **Budget & Cost** — Budget Forecast (AI), Risk Assessment (AI), Resource Cost Overview, Cost Overview, Earned Value Summary, Overbudget Resources
5. **AI Analysis** — all AI-powered report types grouped together

Each tile shows the report name, a brief description, and a badge indicating whether it is an **AI** report or an **Instant** report.

### Generating Instant Reports

Click any tile marked **Instant** to generate it immediately:

1. Select a project in the project selector.
2. Click the report tile (e.g., Milestone Report, Critical Tasks, Resource Overview).
3. The report is generated instantly from live project data and displayed in a modal.
4. Use the **PDF** or **HTML** export buttons in the modal to download the report.

Instant reports do not use AI and return results immediately — no waiting for background processing.

**Available instant reports include:**

- **Resource Status** — Dashboard overview showing resource counts by role and group, utilization distribution across five buckets (0%, 1–50%, 51–80%, 81–100%, >100%), average utilization percentage, overallocated resource count, and total capacity hours.
- **Who Does What When** — Time-phased weekly breakdown of each resource's task assignments. Shows hours per task per week, total hours across the reporting window, and available capacity per week. Useful for sharing individual workload plans with stakeholders.
- **Overbudget Resources** — Lists only resources where actual cost exceeds planned cost. Shows planned vs. actual hours and costs, variance amount, and variance percentage for each resource. Resources within budget are not shown.

### Generating AI Reports

Click any tile marked **AI** to start an AI-powered report:

1. Select a project in the project selector.
2. Click the report tile (e.g., Budget Forecast, Risk Assessment, Resource Utilization).
3. The report generates in the background. You will see a "generating" confirmation, and when it's ready it opens on the Reports page. If you've moved to another page, a message tells you it's ready under **Reports › Report History**.
4. The report also appears in the Report History table below and can be viewed, downloaded, or emailed.

For **Status Reports** and **RAID Reports**, a modal opens with additional options (editing, email delivery, scheduling, and multi-format export). For **Strategic Risk Scan**, the scan runs in the background and the finished report is delivered via WebSocket.

#### Emailing a report to your client

You can type any email address into the recipient list, so reports are meant to go
to people outside your account — your client, their sponsor, a steering committee.
Those people have no login, and the email is written for them accordingly:

- **No sign-in prompt.** They are never sent to a login page for a product they
  don't have an account for.
- **Your firm is named** as the sender, so the report reads as coming from you
  rather than from a tool.
- **If the project has a client portal link**, the email carries a "View Project
  Details" button pointing at it — the one link a client can open without an
  account. Expired or disabled links are left out rather than sent as dead ends.
  Create one under the project's **Portal** section first if you want this.

### See Also

The Reports page includes links to the **EVM Dashboard** and **Monte Carlo Simulation** pages for deeper analytical views beyond standard reports.

### Report Builder

**Describe the report you want (October 2026).** At the top of the Report Builder, type what the report should show in plain words, for example "Overdue tasks by owner for Customer Portal, plus budget spent vs allocated as a chart", and click **Build draft**. Kovarti builds a draft from your own project data and shows it with real figures. Under each section a grey line says how it was built (for example "Table · Tasks · Customer Portal · overdue only · grouped by person"). Nothing is saved yet:

- **Remove** drops a section; **Edit** opens the whole draft in the designer to change by hand (close the designer without saving and you're back at the draft).
- **Change it by typing**: write what to change ("make the chart a pie and add open risks by severity") and click **Update draft**.
- **Not in this draft** lists anything you asked for that the Report Builder can't show, and why — each section reads one kind of data, so "risks per owner next to budget" becomes two sections.
- **Save report** asks for a name and saves it with your other templates; **Discard** throws the draft away. After saving it works like any template: open, share, export, schedule.

Building or updating a draft uses AI (about 1–2 cents each); the box only shows on a plan with AI. It only ever reads the projects you can open. **Start from blank** opens the designer as before.

New in the designer at the same time: **Overdue only** (tasks past their due date — or their finish date when they have no due date — and not done, summary rows left out; RAID actions past their due date and not closed, resolved, cancelled or mitigated), tasks and time grouped by person show people's **names**, time grouped by anything adds up **hours** (it used to count entries), a **table with Group By** shows a count (or hours) per group, for an overdue list also "Most late (days)", and the **Start/End Date** filters now apply, the whole end day included — before, the designer's dates were saved but not used, so saved reports with dates may show different numbers now.

For custom reports, use the **Report Builder**:

1. Navigate to **Report Builder** in the sidebar.
2. Click **New Report** to open the report designer.
3. Configure report sections:
   - Choose from **8 data sources**: Projects, Tasks, Time Entries, Budgets, Resources, RAID Items, Meetings, and Actions (RAID). **Actions (RAID)** lists the RAID log's actions (meeting actions included) — saved reports that used the old "Action Items" source keep working and now show RAID actions (Title, Owner, Due Date, Priority = severity, Status, Source, Meeting).
   - Add filters (by project, date range, status).
   - Select visualization types (KPI cards, tables, bar charts, line charts, pie charts).
   - For **table sections**, click **Select Columns** to pick which columns appear in the table (e.g., Name, Status, Priority). If no columns are selected, all columns are shown.
   - Choose **Group By** options including temporal groupings like Week and Month for trend charts.
   - Arrange sections in the desired order using the up/down arrows.
4. Save the report template with a name and description.
5. Mark as **Shared** to make it available to other team members.
6. Click **Generate** to preview the report, then export as **CSV**, **Excel**, or **PDF**.

### Report History

All generated reports appear in the **Report History** table below the report catalog. Use the filter bar to find reports quickly:

- **Filter by type** — use the dropdown to select a report category. AI Reports expand into sub-types (Weekly Status, Risk Assessment, Budget Forecast, Resource Utilization). You can also filter by Status Reports, RAID Reports, or Instant Reports.
- **Date range** — set **From** and **To** dates to narrow results to a specific period.
- **Search** — type a keyword and press Enter to search by report title.
- **Sort** — click the **Title** or **Date** column headers to sort ascending or descending.
- **Clear** — click the **Clear** button to reset all filters at once.
- **View** — click any row to open a full preview with proper formatting. Report content is fetched on demand when you click a row, keeping the history list fast to load.
- **Download** — click the download icon in the viewer to save as HTML.
- **Delete** — click the trash icon to remove a report from history.
- **Pagination** — reports are shown 20 per page. Use the page controls to navigate.
- **Content storage** — **Status reports** are kept permanently for your records. **AI reports** (weekly status, risk, budget, resource) keep their content for your 10 most recent reports. Older ones keep only their title — they can always be regenerated from current project data, which gives you a fresher result anyway. Reports without stored content show an **EXPIRED** badge; click to see a **Regenerate** button.

> **Note:** Regular users can delete report templates they created. Deleting another user's template still requires an admin role. When updating a template in the Report Designer, all configured sections are saved correctly.

> **Trial accounts:** The Report Builder works fully on the free trial — you create, edit, run and delete your own templates. Until you make one, the list is empty.

### Scheduled Reports

The **Scheduled Reports** section appears on the Reports page between the Favorites row and the Report Categories. It shows all recurring report schedules you have created.

#### Viewing Your Schedules

The section displays a table with the following columns:

| Column | Description |
|--------|-------------|
| **Report** | The report template name |
| **Project** | The project the report runs against |
| **Frequency** | Daily, Weekly (day of week), or Monthly (day of month) |
| **Next Run** | Date and time of the next scheduled delivery |
| **Status** | Active, Paused, or Error |
| **Actions** | Edit, Pause/Resume, Run Now, Delete |

#### Creating a Schedule

1. Click **Schedule Report** (top-right of the Scheduled Reports section).
2. In the modal, select a **project** from the dropdown.
3. Choose the report template, frequency, delivery time, and recipient email addresses.
4. Click **Save** to activate the schedule.

#### Managing Schedules

- **Edit** — click the edit icon to reopen the schedule modal with all fields pre-filled. Change any setting and save.
- **Pause / Resume** — click to toggle the schedule on or off without deleting it. Paused schedules are skipped by the delivery cron job.
- **Run Now** — click to deliver the report immediately, regardless of when the next scheduled run is. Useful for sending a one-off delivery on demand.
- **Delete** — removes the schedule permanently after a confirmation prompt.

> **Note:** If you opened the schedule modal from a specific report tile, the project and report type are pre-filled from the page context. If you click **Schedule Report** from the section header, you must select both the project and the report template manually.

### Analytics Dashboard

The **Analytics** page provides a summary dashboard with key metrics across all projects, including task completion rates, budget utilization, and schedule adherence.

---

## 13. Monte Carlo Simulation

Monte Carlo simulation uses random sampling to model schedule uncertainty and produce probabilistic forecasts.

### Running a Simulation

1. Navigate to **Simulation** in the sidebar.
2. Select a **Project** and **Schedule**.
3. Configure simulation parameters:
   - **Iterations** -- Number of simulation runs (e.g., 1,000 or 10,000). More iterations produce smoother results.
   - **Uncertainty Model** -- The probability distribution for task duration variability (e.g., triangular, PERT, normal).
4. Click **Run Simulation**.

> **Trial accounts:** On the free trial the simulation runs on your real schedule. Only if the schedule has no tasks yet do you see an example result, marked with an amber note "Example — not your project's data". Add tasks and run it again to see your own forecast.

### Interpreting Results

The simulation produces several outputs:

#### Histogram

A frequency distribution of possible project completion dates. The X-axis shows duration in days; the Y-axis shows the number of iterations that resulted in that duration. The cumulative percentage line shows the probability of finishing by a given date.

#### Confidence Levels

A table of key percentiles:

| Percentile | Meaning |
|------------|---------|
| P50 | 50% chance of completing by this date |
| P80 | 80% chance -- a common planning target |
| P90 | 90% chance -- conservative estimate |

#### Tornado Diagram (Sensitivity Analysis)

Ranks tasks by their impact on overall schedule variance. Tasks at the top of the tornado have the highest correlation with project duration -- they are your biggest sources of risk.

#### Criticality Index

Shows how often each task appeared on the critical path across all iterations (as a percentage). Tasks with high criticality are frequently critical even when durations vary.

#### Cost Forecast

If cost data is available, the simulation also produces probabilistic cost forecasts (P50, P80, P90, mean, and standard deviation).

#### Statistics

- **Mean duration** -- The average project duration across all iterations.
- **Standard deviation** -- The spread of possible outcomes.
- **Min/Max** -- The best-case and worst-case durations observed.

---

## 14. AI Features

PM Assistant integrates AI capabilities throughout the platform (requires AI to be enabled in your environment).

### Natural Language Queries (AI Query)

All AI surfaces are grouped under the **Mjuzi AI** section in the sidebar. "Ask AI" has been renamed to **AI Query** and the Agent Proposals page is now **AI Proposals**.

1. Navigate to **AI Query** in the sidebar under Mjuzi AI.
2. Type a question in plain English, such as:
   - "Which tasks are overdue across all projects?"
   - "What is the budget utilization for Project Alpha?"
   - "Show me a breakdown of task status by assignee."
3. The AI returns a written answer, often accompanied by auto-generated SVG charts (bar, line, pie, or horizontal bar) rendered by the shared `DynamicChart` component.
4. **Suggested follow-ups** appear below the answer for deeper exploration.

> **Trial accounts:** On the free trial your questions are answered from your real project data, and each one uses some of the trial's 50K AI tokens.

### Mjuzi AI Chat Panel

**Mjuzi** is your AI project assistant, available as a persistent slide-out **Mjuzi AI Chat** panel from any page:

- Click the AI chat icon to open the side panel.
- Ask questions about the current context (project, schedule, task).
- Mjuzi is aware of the page you are on and can provide contextual answers.
- Includes **Quick Actions** for common operations.

**Conversation history**

- Your conversations are saved and persist across sessions (even after server restarts).
- Click the **History** button (clock icon) in the chat header to browse past conversations.
- Click any conversation to reload it and continue where you left off.
- Click the **+** button to start a new conversation.
- Mjuzi remembers past interactions about a project for richer, more informed responses. (It can also use the nightly checks' findings; those checks are switched off on the live service, so there are none to use there.)

**Self-learning**

- **Preferences**: Tell Mjuzi how you like your responses and it will remember across sessions. Examples: "keep it brief", "always include budget numbers", "I prefer bullet points over tables". Mjuzi stores these and applies them to all future conversations.
- **Corrections**: If Mjuzi gets a fact wrong, correct it and it will remember. Example: "No, the budget is $50K not $30K." Mjuzi stores the correction and won't repeat the mistake. A correction about a project is used for everyone who asks Mjuzi about it, so only the project's Manager or Owner can set one; anyone else's correction is kept just for them.

**Big projects**

- On a large project Mjuzi sees the project's summary and up to 100 open tasks at first, and looks up the rest when it needs them. A list it fetches shows up to 200 rows and says how many there are (for example "Showing 200 of 5000"); Mjuzi can search a plan's tasks by name, status or person, so asking about a task by name still finds it.
- A question that would need more than your AI tokens left this month gets a plain message saying how many it needs, before anything is used.

**Voice input and spoken replies**

- **Speak your message:** If your browser supports it, a **Speak** button sits above the message box. Click it, speak your question (e.g. “What projects are in trouble?” or “What’s my portfolio spend to date?”), and your words are sent as a normal chat message. While it listens it turns red and says **Listening… tap to stop**. If voice doesn't work, it says why: the microphone is blocked (allow it from the padlock in the address bar), no microphone was found, nothing was heard, or the browser's voice service isn't working (often in Edge — try Chrome, or type). In a browser with no voice support the button isn't shown.
- **Speak replies:** Tick **Speak replies** (next to Speak) to have Mjuzi’s answers read aloud when each reply is complete. **Clear chat** is at the right of the same row, away from the message box. The welcome message is never spoken.
- **What Mjuzi did:** after a change, the reply lists the result, e.g. **Marked complete (4)** with each task's name linking to it in the schedule. Look-ups and steps that failed and then worked on a retry aren't shown, and neither are ids. A change that really failed says so, e.g. "Not changed: Only the project's Manager or Owner can change it."
- **Indenting and outdenting:** ask Mjuzi to nest tasks ("put tasks 5 to 8 under task 3", "indent Design and Build", "move the testing tasks up a level"). She moves the tasks you already have, so their links, history and comments stay; nothing is deleted or rebuilt. Indent means under the row above the first task you name (like the Tab key); outdent moves each task up one level. If more than 3 tasks would move, she lists them (task row → new heading) and waits for your yes. Every request is one line in Schedule History, so **Undo** puts the tasks back (and a task that became a heading goes back to what it was); if you ask for several separate moves, only the newest line can be undone. She refuses to nest a task under a heading it is linked to (remove the link first), under a milestone, or more than 10 levels deep. Only the project's Manager or Owner can ask for this.
- **Typed commands (no AI credit):** a message that is exactly one of these is done by the app at once, with no wait and no AI credit. Numbers are the row numbers of the plan open on the Schedule tab: `delete task 5`, `rename 5 to "Design"`, `link 5 to 7` (5 must finish before 7 starts), `unlink 5 from 7`, `task 5 status in progress` (not started, in progress, completed, cancelled, blocked), `task 5 priority high` (low, medium, high, urgent), `task 5 progress 60`, `task 5 start 2026-11-03`, `task 5 end 2026-11-14`, `add task "Training" 3 days`. Type `help` for the list. **Delete** always asks first (Confirm delete / Cancel); every other command happens at once and shows an **Undo** link that uses Schedule History, so it can undo only the latest change. Each reply says whether the app did it (**Done by the app · no AI cost**) or Claude did (**Asked Claude · uses credits**). If a project has several plans, open the one you mean first. Only the project's Manager or Owner can change things this way. Anything that is not exactly a command ("get rid of the testing task") goes to Claude as before. Typed commands also work when your AI allowance is used up.
- **Spoken questions turn the mic on:** when Mjuzi’s spoken reply ends with a question, the microphone opens by itself once Mjuzi stops talking, so you can just answer. It does not open if you are typing, a reply is already on its way, or Speak replies is off.
- **Old conversations stay quiet:** opening a past conversation from History never reads it out or opens the mic; only a reply that arrives while you are chatting is spoken. When the mic opens by itself, screen readers are told.
- **What Mjuzi remembers within a chat:** the last 12 messages (older long ones are shortened; your latest message and Mjuzi's latest answer are kept whole). Mjuzi looks up tasks and dates again with its tools when it needs them, so a long chat no longer gets slower and costlier with every message.
- **Interrupting Mjuzi:** click **Stop talking** (it appears while Mjuzi speaks). Mjuzi also goes quiet as soon as you click Speak, start typing, or send a message. Symbols such as asterisks are never read out.
- Voice uses the same AI chat as typing: you can say anything you could type and get the same smart, contextual answer.

**PM methodology expertise**

Mjuzi has built-in knowledge of major PM methodologies. Ask how-to questions and get practical guidance — no need to look things up elsewhere:

- **PMBOK** — knowledge areas (scope, schedule, cost, quality, risk, stakeholders, etc.) and process groups (initiating, planning, executing, monitoring & controlling, closing)
- **PRINCE2** — themes, principles, and tailoring for your environment
- **Agile** — Scrum ceremonies and roles, Kanban WIP limits and flow, SAFe PI planning, XP practices
- **Lean** — value stream mapping, waste elimination, Kaizen
- **Critical Chain** — buffer management and resource constraints
- **Hybrid** — blending waterfall and agile for regulated or complex projects
- **Core techniques** — earned value management, risk registers, WBS decomposition, stakeholder analysis, critical path method, resource leveling

Just ask naturally — "how do I run an EVM calculation?", "what goes in a risk register?", "explain PRINCE2 themes to me" — and Mjuzi adjusts the depth of its answer to match your question.

**Knowledge Base search**

- When you ask Mjuzi how-to questions about PM Assistant (e.g. "how do I make a subtask?", "where is the Gantt chart?", "what does resource leveling do?"), Mjuzi automatically searches the product documentation to give you accurate answers instead of guessing.
- This covers all documented features: scheduling, task management, budgets, reports, meetings, resources, and more.
- You don't need to do anything special — just ask your question naturally and Mjuzi will find the right documentation.

**Editing the plan with Mjuzi (October 2026)**

- **Task numbers are the row numbers on your schedule screen.** Say "task 5" and Mjuzi looks up row 5 first. Rows move when a task is added, deleted or split, so Mjuzi checks again each time instead of trusting an earlier message. If a number you said does not match a row (voice can run numbers together, for example "333435"), Mjuzi reads back what it heard and asks.
- **Splitting a task:** ask "split task 5 into review, revisions and acceptance". The first part is the original task (renamed and shortened, so it keeps its start date and assignee and finishes sooner); the other parts are added right after it in the same phase, each following the one before, and whatever came after the original now follows the last part. Dates are re-flowed. Only a task that has not started, and is not a milestone or a phase, can be split. If a step fails, everything is put back.
- **Asking about links:** "what depends on Build?" is answered with the tasks directly linked to it; Mjuzi looks the links up each time and says when it means the whole chain, not just the direct links.
- **Links move dates, like linking in the app:** when Mjuzi links a task after another, the task and whatever follows it move later if they would otherwise start too soon, and Mjuzi says how many moved.
- **Links:** Mjuzi will not link a task to a phase row (link to a task inside the phase). If a link points to a task further down the plan, Mjuzi tells you the plan now reads out of order and offers to reorder. More than 3 link changes in one message are never made without your OK: Mjuzi lists the links it proposes and asks first.

**Live UI sync**

- When Mjuzi creates, updates, or deletes tasks (or modifies projects/dependencies), the schedule views (Gantt, Table, Kanban) automatically refresh — no manual page reload needed.
- When Mjuzi creates a task, the new task is automatically selected, scrolled into view, and highlighted with a brief yellow flash so you can see exactly where it was placed.
- If Mjuzi deletes a task that you had selected, the selection is automatically cleared.

### AI Task Breakdown

1. Open a project schedule.
2. Click **AI Task Breakdown** in the action bar.
3. Provide a brief project description.
4. The AI generates a structured set of tasks with suggested durations, dependencies, and assignments.
5. Review, adjust, and save the generated tasks.

### AI Task Prioritization

The Task Prioritization Panel analyzes your backlog and suggests an optimal task ordering based on dependencies, deadlines, resource availability, and priority.

### Meeting Intelligence

Navigate to **Meeting Intelligence** in the sidebar (under Manage, Brain icon) to reach the Meeting Intelligence Hub at `/meetings`. This is a single-page flow — there are no tabs.

#### Providing Transcript Input

Choose one of three input modes at the top of the page:

- **Paste** -- Type or paste a transcript directly into the text area. Click the microphone icon to use voice recording (browser Speech Recognition) and dictate into the field.
- **Upload** -- Drag and drop a transcript file, or click to browse. Supported formats: `.txt` (Otter.ai), `.vtt` (Teams/Zoom), `.srt`, up to 2 MB. The system auto-detects the format, extracts speaker names and timestamps, and prepares the text for analysis.
- **From Teams** -- Bring in the transcript Teams made of one of your meetings, with who said what. See below.

Choose the **project** and its **schedule** first — the schedule is picked for you when the project has only one. **Analyze** stays greyed out, with a note saying what's missing, until the project, schedule and transcript are all there. If something goes wrong, the message says what happened (for example a file that is too big) rather than "try again". Meeting Intelligence is part of plans with AI; each analysis counts as an AI request (at most 10 a minute).

#### From Teams: meeting transcripts with speaker names

Kovarti reads the transcript Teams made of a meeting. It never joins or records a meeting. Only the project's PM sees this tab.

1. **Connect once.** Open **From Teams** and click **Connect Teams**, then sign in with your Microsoft work account. Most companies need their IT admin to approve Kovarti one time: if Microsoft says you need approval, click **Copy link for your IT admin** and send them the link. After they approve, click Connect Teams again.
2. **Pick the meeting.** The tab lists your Teams meetings from the last 30 days. **Ready** means Teams has a transcript; **No transcript** means nobody switched on transcription during the meeting (in Teams: **More → Record and transcribe → Start transcription**); **Not allowed** usually means only the meeting organizer can share it. **Already analysed** meetings can be analysed again.
3. **Check who's who.** Kovarti matches each speaker to a project member by name, or by the email on the meeting invite. Choose for anyone it couldn't match (an outside guest or a meeting room is "Not a project member"). Kovarti remembers your choices for the next meeting.
4. **Choose the schedule and click Analyze meeting.** You get the usual results, and each action item, decision and risk shows who said it and when (for example "Dev Patel at 0:12:41"), so owners are filled in for you. Nothing changes in the project until you click Send to RAID or Apply.

Limits: Teams only (not Zoom or Google Meet yet); a room with one shared microphone appears as one speaker; **Disconnect Teams** at the top of the list removes your connection.

#### Meeting Coach: call items out in the meeting

Meetings produce better records when people say out loud what something is. Click **Chair's card** (top right of Meeting Intelligence) for a one-page prompt you can keep beside Teams or print:

- Call items out in plain words: "That's an action for Tom", "Let's log that as a risk", "That's an issue", "Decision: we go live on 9 November", "Dependency: we need the API keys first". Any natural wording works ("Tom, can you take that?").
- For every action ask "Who owns it?" and "By when?"; for a risk, "Who's watching it?". In the last two minutes, read the actions back.

After you analyze the meeting (Paste, Upload or From Teams), the results open with two lists:

- **Called out in the meeting:** items someone labelled out loud, ticked for you. The owner and due date come from what was said: "Friday" becomes that Friday, moved to the next working day if it's a day off. If no owner or date was said, or a name fits two people ("Tom"), it's flagged and you choose.
- **AI spotted:** items the AI noticed but nobody labelled. They're not ticked; you decide.

Only the project's PM sees the **Add N called-out items to RAID** and **Add selected** buttons. Items already in the RAID log are skipped, and each item keeps its owner. Nothing is added until you click.

Below the lists, the **Meeting scorecard** shows how many items were called out vs. spotted, how many actions had an owner and a date, how many risks had an owner, and tips for next time. After a few meetings it also shows the trend. It coaches the meeting; it never names who did badly.

#### Importing from External Platforms (Read.ai, Otter.ai, etc.)

Click the **Import Meeting** button (top-right of the input tabs area) to open the import modal. This lets you bring in meeting data from Read.ai, Otter.ai, or any other meeting platform:

1. Enter the **Meeting Title** (required) and **Date**.
2. Optionally set **Duration**, **Location/Platform**, and **Source** (e.g., "Read.ai").
3. Add **Attendees** (comma-separated).
4. Paste the **Meeting Summary** from your external platform.
5. Add **Actions** — one per line. Use the format `Name: Description` to name the owner (e.g., "John: Finalize the budget proposal"). Lines without a colon are added with no owner.
6. Click **Import Meeting**. A completed meeting record is created and **each action is added to the project's RAID log** as an action (source: meeting, with the meeting's title), so you track and close it there like any other action. The message says how many were added, e.g. "Meeting imported. 2 actions added to RAID."

Only the project's Manager or Owner can import a meeting (it adds to RAID); others don't see the button.

> **Meeting actions live in the RAID log (October 2026).** The old separate meeting action-item list no longer takes new items and can't be changed; items already on it stay as read-only history. They were not copied into RAID — only a project manager adds to RAID. **Send to RAID** on an analysis also records which meeting each item came from.

The imported meeting appears in the Analysis History and is accessible from the Meetings page.

Optionally enter a **Meeting Title** to label the analysis for easier retrieval later.

#### Running an Analysis

1. Select the associated **Project** and **Schedule** from the dropdowns.
2. Click **Process**. The AI extracts:
   - **Summary** -- Concise meeting recap.
   - **Action Items** -- Tasks identified from discussion, with suggested assignees and due dates.
   - **Decisions** -- Key decisions recorded.
   - **Risks** -- Potential issues mentioned.
   - **Issues** -- Live problems or blockers raised in the meeting.
   - **Dependencies** -- Inter-task or inter-team dependencies identified.
3. Click **Apply Changes** to convert action items directly into schedule tasks.

#### Sending Extracted Items to the RAID Log

After analysis, the result panel shows a **Send to RAID** button. Click it to open the review modal.

1. The modal groups all extracted items by RAID type (Risks, Issues, Actions, Decisions, Dependencies).
2. For each item:
   - **Check** the checkbox to include it, or uncheck to skip it.
   - **Edit the title** inline if the AI's phrasing needs adjustment.
   - **Set Severity** using the dropdown (Critical, High, Medium, Low).
   - **Set Category** using the category dropdown.
   - Items flagged with a duplicate warning match an existing open RAID record — review them carefully before importing.
3. Click **Import Selected** to create the checked items in the RAID log.
4. Imported records appear in the **RAID** tab tagged as **source: Meeting**.

> **Tip:** Use the duplicate warning indicators to avoid creating redundant RAID entries. You can still import a flagged item if it represents a distinct concern from the existing record.

#### Sending Meeting Minutes via Email

In the result panel, click **Send Minutes**.

1. Enter recipient email addresses (comma or newline separated).
2. Click **Send**. Recipients receive a formatted HTML email with the meeting summary, action items table (with assignees, due dates, and priority), and decisions list.

#### Analysis History

A searchable, filterable table at the bottom of the page lists all past analyses for the project.

- Click any row to expand it and view the full analysis results.
- Each row has its own **Send to RAID** button to re-import findings from a historical analysis into the RAID log.
- Use the search box to find analyses by title or keyword, and the filter controls to narrow by date or project.

> **Trial accounts:** Meeting analysis works fully on the free trial — **Process** analyses your real transcript (using the trial's AI tokens), and **Apply Changes** and **History** work as normal.

> **Trial accounts — Stakeholder Portal:** Works fully on the free trial — you create and share real portal links. Until you make one, the page says there are no links yet.

> **Trial accounts — Workflow Automation:** Works fully on the free trial, including **New Workflow** and AI Generate (which uses the trial's AI tokens). Until you build one, the page says there are no workflows yet.

> **Trial accounts — Resource Management:** Works fully on the free trial — **Add person** and **Add generic role** add your real team. Until you add someone, the list is empty.

> **Trial accounts — Auto-Reschedule:** Works on your real schedule on the free trial. **Generate Proposal** is available and uses the trial's AI tokens. If nothing is running late, the panel says so.

> **What a key or a Claude connection can do (October 2026):** never more than your own role. Project managers, PMOs and the company owner can create keys with **read** or **read + write** rights, and a key changes only projects you manage. Team members, viewers and executives can't create keys or webhooks; connecting Claude gives them read-only access. The "admin" right is for the Kovarti platform team only. Connecting Claude gives it exactly your rights. You can **Revoke** any of your own keys at any time. Revoking a Claude connection ("OAuth: Claude") ends it for good: Claude can't renew it, and you connect Claude again if you want it back. A Claude connection also ends if your account is switched off, you're asked to change your password, or you move to another company. A key or Claude connection can never change your password or delete your account (sign in to do that), and a read-only key can't invite, change or remove company members or guests. When you connect Claude, its sign-in page works like Kovarti's: after 5 wrong passwords that name is locked for 15 minutes, and if you have to change your password or verify your email, do that in Kovarti first.

> **Trial accounts — API Keys:** Works fully on the free trial — the Connections & API keys section lists your own keys (empty until you create one), and **Create Key** is there for the roles described below.

### AI Summary Banner

On the dashboard, the **Portfolio Intelligence** banner shows your portfolio health, risk breakdown, budget status and key insights. These numbers are worked out without AI and stay up to date. On plans with AI, click **Get AI highlights** (later **Refresh AI highlights**) to have the AI write highlights; it never does so by itself. If your projects change afterwards, the banner tells you, and you can refresh them again (at most every 10 minutes). An optional AI narrative section (toggleable via accessibility settings) provides a plain-language summary tailored to your context.

### Auto-Reschedule

When delays are detected, the AI can suggest schedule adjustments that minimize overall project impact. Review and accept or reject proposed changes. Delays and proposed moves are counted in **working days** from the project's working calendar (the AI is told the project's days off, and any proposed date that lands on one is moved to the next working day). Delay severity: 5+ working days behind is medium, 10+ high, 15+ critical. Accepting a proposal also moves the tasks that follow the ones it changed; they are included in its Schedule History line and its Undo. *Since 9 October 2026:* if a task in the proposal (or the plan) has been deleted since it was made, **nothing** is changed and you are told to ask for a new proposal (it used to save the tasks before the deleted one, with nothing in History to undo them). If it stops part-way, the message says some changes were saved — they are in History and can be undone.

**October 2026 — picking tasks and changes.** The AI Reschedule panel no longer dims the schedule: it sits at the right edge and the schedule stays visible.

- **Late tasks:** each shows its status (Not started, In progress…), how much is done and when it was due. **Click a task** and its row lights up in the schedule (the schedule scrolls to it).
- **Finished but never marked complete?** A task can show as late only because nobody closed it. Click **Mark complete** on the task (choose the date it finished, today by default). It is set to Completed, 100%, and leaves the list. If a proposal was already on screen, it is cleared and you generate a new one, because it was based on the old list. Mark complete is a normal task change, so it appears in the task's activity.
- **Proposed changes:** every change has a tick box, all ticked to start. Click a change to light it up in the schedule. **Accept 3 of 4 changes** applies only the ticked ones; the others stay as they are and the proposal is used up (generate a new one for the rest). If you untick a change that a ticked task waits for, a note says so; nothing is forced. Accepting is still one entry in **History**, so Undo puts back everything it moved. With nothing ticked, Accept is off. **Reject** and **Modify** work as before.

### Task Slip Predictions

In **More → Insights → AI Predictions** on any project, the Task Slip Predictions section shows which tasks are most likely to slip. Each task is scored (0-100%) based on:

- Whether it's already overdue
- Progress gap (actual vs expected)
- Incomplete predecessor tasks
- Task duration (longer = higher risk)

Tasks are shown sorted by slip probability with color-coded bars and suggested actions.

### Scope Creep Detector

Also in **Insights → AI Predictions**, the Scope Creep Detector compares the current project state against its baseline. It shows:

- New tasks added since the baseline
- Estimate growth (total days added)
- Open change requests
- Schedule health percentage

A severity badge (Low/Medium/High/Critical) flags the degree of scope drift. Create a baseline first to enable this feature.

### Status Report Generator (DBJ Template Standard)

Navigate to the **Reports** page, select a project, and click the **Status Report** tile in the Project Status category to generate an AI-powered executive status report following the DBJ Template Standard. The report contains 8 structured sections and is rendered as styled HTML. The modal has three tabs:

- **Report** — View the generated report with 8 sections:
  1. **Header Metadata** — Report number (SR-001, SR-002, … auto-incrementing per project), reporting period (last 14 days with start and end dates), prepared-by name, and generation date
  2. **Executive Summary** — AI-generated paragraph on overall project health and outlook for the period
  3. **Overall Status (RAG Traffic Light Dashboard)** — Table with 7 dimensions. Each row shows previous status, current RAG status (🟢🟡🔴), trend arrow (↑→↓), and comments:
     - **Overall Status** — Automatically shows the worst RAG across all other dimensions
     - Schedule, Budget, Resources, Risks, Scope / Change Control, **Governance & Stakeholders**, Quality
  4. **Milestone Status** — Table of project milestones (tasks marked as milestones) with baseline date, forecast/actual date, and RAG status
     - **Schedule Timeline** (October 2026) — right after the milestones, the same **Timeline strip** you see above the Gantt: the project's phases as coloured bars, milestones as diamonds, today as a red line. It's drawn when the report is generated, so it shows the plan as it was that day. It appears on screen, in the PDF and HTML downloads, in Word and in emailed reports (as a picture). Reports made before October 2026 don't have it.
  5. **Achievements This Period** — Tasks completed in the last 14 days, automatically gathered from your project data
  6. **Planned Activities Next Period** — Tasks due in the next 14 days, sourced from your project schedule
  7. **For Management Attention** — Critical and high-severity RAID items needing leadership action, each with an impact-if-delayed consequence statement
  8. **Change Control** — Active change requests showing title, status, priority, and impact (data-driven, no AI)

#### Editing the Report

  Click the **Edit** button to modify any section before sending or exporting. In edit mode you can:
  - Rewrite the executive summary
  - Change RAG statuses (green/amber/red) for each dimension and update commentary
  - Edit milestone comments
  - Add, remove, or modify achievement and planned activity bullet items
  - Update management attention items and change control rows

  Click **Save** to apply your edits and re-render the report. Click **Cancel** to discard changes. Edits are reflected in the email, PDF, and Word exports — what you see is what gets sent.

#### Exporting the Report

  Three export formats are available via the toolbar buttons:
  - **HTML** — Download the styled report as a `.html` file
  - **PDF** — Generates a PDF directly in your browser (A4 format, high resolution)
  - **Word (.docx)** — Downloads a professionally formatted Word document with proper styling: navy header rows, RAG cells with background colors (green/amber/red), Calibri font, and full-width tables. Section headings stay with their content across page breaks, and table headers repeat on multi-page tables.

- **Email Report** — Enter comma-separated email addresses and send the displayed report (including any edits) directly to stakeholders in branded HTML format with all 8 sections. The project's Manager or Owner sends it, to at most 20 people at a time; each person can send up to 20 report emails an hour (client reports and meeting minutes too).
- **Schedule Recurring** — Set up automatic report delivery on a daily, weekly, or monthly cadence. Choose the day of week/month, time, and recipients. View and delete existing schedules from this tab.

The report tracks trends by comparing against the previous report — if Schedule was Green last week and is now Amber, the trend arrow shows ↓ (declining). The Overall Status row always reflects the worst individual dimension: if any dimension is Red, Overall Status is Red. Report numbers increment automatically so you can reference specific reports (e.g., "as noted in SR-003"). Scheduled reports run automatically via the report scheduler cron and email the report to all configured recipients (at most 20). Available on every plan, including the free trial. **On the free trial** you can email up to 5 people at a time and send up to 5 emails a day for your whole company (report emails, scheduled reports, client reports, meeting minutes and automation emails together), so a free account can't be used to send bulk mail. A scheduled report that would go over the allowance is skipped that time and tries again at its next run. If the plan of the person who set up a schedule ends, the schedule is paused.

**Trial users:** The report is built from your real project. Only if the project has no tasks yet do you see an example report, marked with an amber note "Example — not your project's data". Because it isn't your data, Email, Schedule and Download are unavailable for the example. Add tasks and generate it again to get your own report.

### Strategic Risk Analysis (Risk Scan)

The Risk Scan analyzes your project's structure to identify risks that are not visible from individual tasks — schedule compression, resource bottlenecks, dependency chains, milestone clustering, and budget trajectory issues.

#### Running a Risk Scan

1. Navigate to the **Reports** page.
2. Select a project from the project selector at the top.
3. Click the **Strategic Risk Scan** tile in the Schedule & Risk category.
4. A progress indicator appears while the analysis runs in the background.
5. When complete, a modal opens displaying the risk findings organized by category.

#### Understanding the Results

The scan produces findings across five categories:

- **Schedule Risk** — Tasks that are overdue or at risk of slipping, compressed timelines, and critical path vulnerabilities.
- **Resource Risk** — Over-allocated team members, single points of failure (one person on too many critical tasks), and skill coverage gaps.
- **Dependency Risk** — Long dependency chains where a single slip cascades through many tasks, and tasks with excessive predecessors.
- **Milestone Risk** — Milestones clustered too closely together, milestones without supporting tasks, and milestones on the critical path with insufficient float.
- **Budget Risk** — Burn rate outpacing progress, cost overrun trajectories, and unfunded remaining work.

Each finding has a severity level (Critical, High, or Medium) based on configurable thresholds. When AI is enabled on a paid plan, the findings are enhanced with refined descriptions and cross-category insights — for example, flagging when a resource bottleneck coincides with a critical-path milestone.

#### Exporting the Results

Two export formats are available via toolbar buttons:

- **PDF** — Download the risk analysis as a PDF document.
- **HTML** — Download the styled report as an `.html` file.

Results are generated on demand and not stored — run the scan again at any time for a fresh analysis based on current project data.

**Trial users:** The scan runs on your real project. Only if the project has no tasks yet do you see an example scan, marked with an amber note "Example — not your project's data". Add tasks and run it again to see your own risks.

---

## 15. Templates

Templates let you save and reuse project structures.

### Saving a Template

1. Open a project with a well-defined schedule.
2. Click the **Actions** dropdown (top-right of the project header) and select **Save as Template**.
3. Enter a template name and description.
4. The template captures the full task hierarchy, dependencies, durations, and structure (but not specific dates or assignments). Durations and each task's position are stored in **working days** (Sep 2026). A task that waits on several others keeps **all** its links, and each link keeps its gap ("starts 3 days after Design starts") (Oct 2026; before, only the first link was saved and gaps were lost).

### Using a Template

1. When creating a new project or schedule, click **Use Template** or open the **Template Picker**.
2. Browse available templates. Each shows a preview card with the template name, description, and task count.
3. Click **Preview** to see the full task structure before applying.
4. Click **Apply** to populate your schedule with the template's tasks. Tasks are laid out in working days from the start date you pick, on the new project's working calendar: nothing starts or finishes on a weekend or holiday, and a start date on a Saturday means the first tasks start on Monday. Templates saved before September 2026 stored calendar days; they are now read as working days, so a plan built from one comes out a little longer than before.

### Customizing a Template

After selecting a template, the **Template Customize Form** lets you:

- Adjust task names and durations.
- Remove tasks you do not need.
- Set a project start date (all task dates shift accordingly).

### Built-In Templates

PM Assistant ships with **33 built-in templates** (29 project templates and 4 consulting engagements) across 8 categories. Templates used during onboarding, by Claude or through the API bring all their starter RAID items (there is no review step there; delete any you don't need from Risks & Issues). Four templates were added in August 2026:

| Template | Category | Duration |
|----------|----------|----------|
| Agile/Scrum Sprint Project | IT | 90 working days (4 sprints) |
| Marketing Campaign | Marketing | 60 working days |
| Product Launch | Marketing | 120 working days |
| Office Relocation | Operations | 90 working days |

Fifteen everyday IT templates were added in October 2026, each with sign-off milestones and 6 starter RAID items (find them under **IT & Software**):

| Template | Category | Duration |
|----------|----------|----------|
| Mobile App Development | IT (app development) | 100 working days |
| Website Design / Redesign | IT (web design) | 64 working days |
| Software Selection (RFP) | IT | 77 working days |
| Data & BI Reporting | IT | 59 working days |
| Cybersecurity / Compliance Readiness (SOC 2 / ISO 27001) — reaches a SOC 2 Type 1 report or an ISO 27001 Stage 2 audit; Type 2 needs 3–12 months of operating controls first | IT | 99 working days |
| Training & Change Rollout | IT | 77 working days |
| Microsoft Dynamics Migration to the Cloud | IT | 106 working days |
| Server Installation | IT | 48 working days |
| Microsoft 365 / Email Migration | IT | 51 working days |
| Backup & Disaster Recovery Setup (with a real restore test) | IT | 52 working days |
| Laptop / Desktop Rollout | IT | 64 working days |
| Network or Wi-Fi Upgrade | IT | 56 working days |
| New Office IT Setup | IT | 42 working days |
| CRM / SaaS Rollout | IT | 56 working days |
| AI / Chatbot Pilot | IT | 65 working days |

### Template Marketplace

**Not open yet (October 2026).** Sharing templates between companies is switched off until Kovarti reviews what is shared — a company's template can carry its clients' details. The Marketplace category is hidden while it has no templates, and publishing is refused with a plain message. (Your saved templates are only ever visible to your own company.)

When it opens, the **New Project** wizard's **Marketplace** lets you browse templates (name, description, category, downloads) and **Import** one as an independent copy in your company's library.

---

## 16. Integrations

Connect PM Assistant to external tools for bidirectional synchronization.

### Supported Providers

| Provider | Capability |
|----------|-----------|
| **Jira** | Sync tasks with Jira issues. Import/export task status, priority, and assignments. |
| **GitHub** | Link GitHub issues and pull requests to project tasks. Track development progress. |
| **Slack** | Event notifications, `/kovarti status` slash command, proposal alerts with a link to review them in Kovarti. |
| **Trello** | Sync cards with project tasks. |
| **Google Calendar** | Bi-directional sync between task deadlines and calendar events. OAuth connect flow. |

### Setting Up an Integration

1. Navigate to **Integrations** in the sidebar.
2. Click **Configure** on the desired provider.
3. In the configuration modal, enter the required credentials:
   - **Jira** -- Server URL, API token, project key.
   - **GitHub** -- Repository, personal access token.
   - **Slack** -- See [Slack Setup](#slack-setup) below.
   - **Trello** -- API key, board ID.
4. Click **Save** to create the integration.

### Syncing

- Click **Sync Now** to manually trigger a synchronization.
- View the **Sync Log** panel to see a history of sync operations, including timestamps, status, and any errors.
- Integrations can be enabled/disabled with a toggle without deleting the configuration.

### Slack Setup

#### Connecting your Slack workspace

1. Navigate to **Integrations** in the sidebar.
2. Click **Connect Slack** on the Slack card. Start here — installing from Slack's
   own app page does not tell us which Kovarti account to link the workspace to.
3. Authorize Kovarti in the Slack window that opens. If nothing appears, your
   browser has blocked pop-ups for this site; allow them and try again.
4. The window closes and the Slack card updates on its own. No API keys, tokens or
   webhook URLs to copy.

If a workspace is already connected, the button reads **Connect Another Workspace**.
That starts a fresh authorization for a *different* Slack workspace — it is not how
you change channel. To change channel, use **Configure** below.

#### Choosing the channel, project and events

1. On the Slack card, click **Configure**.
2. In the modal:
   - **Channel** — Pick from the channels in your workspace. Private channels show a
     padlock; type `/invite @Kovarti` in the channel first so Kovarti can post there.
     Public channels are joined automatically.
   - **Project** — Select the project this connection covers, or leave **All Projects**.
     This can be changed at any time; you do not have to disconnect and start again.
   - **Event Filters** — Check the event types you want posted to Slack. Leave every
     box unchecked to receive all of them. Available events:
     - Task Assigned
     - Task Completed
     - Deadline Approaching
     - Budget Alert
     - Meeting Followup
     - Member Added
     - Risk Created
     - Sprint Started
     - Sprint Completed
     - Project Status Changed
     - Agent Proposal Created
3. Click **Save**.
4. Click **Test Connection** to post a test message. It goes out exactly the way
   real notifications do, so a green result means the channel genuinely works.

The card shows the channel each connection posts to and when it last sent a
message. **Disconnect** removes the connection; Kovarti stops posting immediately.

#### Notification Preferences

In **Settings → Notifications**, the notification category table now has a **Slack** column alongside In-App and Email. Toggle Slack on or off per category to control which event types are forwarded to your connected Slack channels. Turning off a category's Slack toggle does not affect in-app or email delivery.

#### What Slack Messages Look Like

Notifications arrive as formatted Slack Block Kit messages. Key event types have dedicated layouts:

- **Task Assigned** — shows task name, assignee, due date, and a link to the task.
- **Deadline Approaching** — shows task name, days remaining, and priority badge.
- **Budget Alert** — shows amount spent vs. budget, burn rate, and cost variance.
- **Meeting Followup** — shows meeting summary, action items, and decisions.
- **Member Added** — shows the new member's name and project role.
- All other events use a standard notification card with title, body, and a direct link button.

#### Slash Command

Type `/kovarti status My Project` in any Slack channel to get a formatted project status card. This requires the slash command to be registered in your Slack App and pointing to `https://your-domain/api/v1/slack/commands`.

#### Interactive Proposal Buttons

When the AI agent creates a proposal, a Slack message tells you about it with a **Review in Kovarti** link. Suggestions are approved or rejected in Kovarti by the project's PM (October 2026: Slack's Approve/Reject buttons were removed — anyone in the channel could press them). Older messages that still show the buttons reply with the link.

#### Sending Messages from Agents or Workflows

Agents and workflow actions can push ad-hoc messages to a project's Slack channels using the `send-slack-message` MCP tool or the internal `POST /api/v1/slack/send` endpoint. This is also available as `test-slack-connection` (sends a ping to verify the webhook is live) and `list-slack-channels` (lists all configured channels for a project) via MCP.

---

### Microsoft Teams Setup

Notification-only, the same as Slack above — no two-way task sync.

**Before you start:** connecting Microsoft Teams needs a Microsoft 365 admin to
grant consent, the first time anyone at your organization connects it. If you
are not an admin, the connect step will fail or prompt for one — ask your IT
admin to click Connect once, or to grant admin consent for the app in the
Azure portal.

#### Connecting your Microsoft Teams

1. Navigate to **Integrations** in the sidebar.
2. Click **Connect Microsoft Teams** on the Microsoft Teams card.
3. Sign in and approve the requested permissions (posting messages, and reading
   your teams/channels so you can pick one). This is where an admin's consent
   is required the first time.
4. The window closes and the Microsoft Teams card updates on its own.

If a team is already connected, the button reads **Connect Another Account**.

#### Choosing the team, channel, project and events

1. On the Microsoft Teams card, click **Configure**.
2. In the modal:
   - **Team** — pick which Microsoft Team to post into.
   - **Channel** — pick the channel within that team.
   - **Project** — same as Slack: scope this connection to one project, or leave
     **All Projects**.
   - **Event Filters** — same event list as Slack.
3. Click **Save**, then **Test Connection** to confirm a message actually posts.

#### What Teams Messages Look Like

Notifications arrive as Adaptive Cards, Microsoft Teams' equivalent of Slack's
Block Kit messages — a title, key details, and (where relevant) a link back to
the item in Kovarti. There are no interactive Approve/Reject buttons on agent
proposals in Microsoft Teams (Slack doesn't have them either) — approve or reject from
inside Kovarti, where the project's PM decides.

---

### Google Calendar

#### Connecting Google Calendar

1. Navigate to **Integrations** in the sidebar and click **Connect** on the Google Calendar card.
2. Sign in with your Google account and authorize calendar access.
3. Select which calendar to sync with (defaults to your primary calendar).
4. Choose a sync direction:
   - **Push** — Task deadlines appear as Google Calendar events.
   - **Pull** — Moving events in Google Calendar updates task dates.
   - **Both** — Full bi-directional sync (recommended).

#### Syncing Tasks

- Tasks with due dates are automatically synced as calendar events.
- To manually link a specific task, use the task's context menu and select "Link to Calendar".
- Click **Sync Now** on the integration card to trigger an immediate sync.
- Background sync runs automatically every 15 minutes.

#### Disconnecting

Click **Disconnect** on the Google Calendar card in Integrations to remove the connection. This does not delete events already created in Google Calendar.

---

## 17. Intake Forms

Intake forms provide a structured way to collect and process new project requests.

### Designing a Form

1. Navigate to **Intake** in the sidebar.
2. On the **Forms** tab, click **New Form**.
3. Use the **Intake Form Designer** to:
   - Add fields (text, number, date, dropdown, etc.).
   - Set required/optional flags.
   - Configure validation rules.
   - Arrange field order.
4. Save the form.

### Submitting a Request

1. On the **Submissions** tab (or via a shared link), open a form.
2. Fill in all required fields.
3. Click **Submit**. The submission enters the review pipeline.

### Reviewing Submissions

Submissions flow through a status pipeline:

- **Submitted** -- Awaiting review.
- **Under Review** -- Being evaluated.
- **Approved** -- Accepted for project creation.
- **Rejected** -- Declined with reason.
- **Converted** -- Turned into an active project.

Reviewers can filter by status, open the Review Panel for each submission, and take action.

---

## 18. Portfolio

The **Portfolio** page provides a cross-project view of all active work with two modes selectable via a toggle in the toolbar.

**What counts (October 2026):** the portfolio's totals, its people view and its analytics cover your **live** projects only — archived projects and the read-only sample project are left out. Claude's portfolio summaries use the same rule. Archived projects are still listed on the Projects page (Archived filter).

### Portfolio Dashboard (default view)

The dashboard mode shows:

- **6 KPI cards** at the top of the page: Total Projects, Active, On Track, At Risk, Budget Allocated, and Budget Spent. These update as you apply status filters.
- **Status filter pills** — click All, Active, On Hold, Planning, or Completed to narrow which projects appear in the card grid below.
- **Portfolio budget progress bar** — a single bar showing aggregate budget spent vs. allocated across all currently visible projects, with a percentage label.
- **CPI/SPI Comparison Table** — side-by-side CPI and SPI values for each active project, color-coded (green ≥1.0, amber 0.85–0.99, red <0.85) with SVG sparkline trend lines showing the last 8 weeks. Click column headers to sort by CPI or SPI.
- **Burndown Trends** — mini burndown sparklines per project showing ideal (gray dashed) vs. actual (blue solid) remaining work, completion percentage, and a schedule variance badge (e.g. "+2%" green or "−5%" red).
- **Project Comparison Matrix** — sortable table comparing all projects across Health (colored dot + score), CPI, SPI, Budget %, Progress (with mini progress bar), Tasks (completed/total), and Status. Click any column header to sort ascending/descending. Click any row to navigate to the project detail page.
- **Project cards** — one card per project displaying: project name, status badge, a color-coded health indicator, an overall progress bar with percentage, a task completion ratio (e.g. "12 / 20 tasks"), and a budget utilization bar showing spend against the allocated budget. Click the project name or the arrow link on a card to navigate to the project detail page.

### Portfolio Timeline (Gantt view)

Click the **Timeline** toggle to switch to the multi-project Gantt chart:

- Each project appears as a parent row with its tasks as children.
- Aggregated progress and date ranges per project.
- Color-coded status indicators.
- Click a project row to navigate to its detail page.

Click **Dashboard** in the toggle to return to the KPI card view.

### Portfolio Resources View

Click the **Resources** toggle to see cross-project resource utilization:

- **4 KPI cards**: Total Resources, Over-Allocated, Avg Utilization, Weekly Cost.
- **Cross-project contention table** (red border): lists resources on 2+ projects with combined utilization > 100%, showing each project and its share.
- **Resource utilization table**: all resources sorted by utilization, showing role, cost rate, project count, combined utilization percentage, and assigned projects.

---

## 19. Intelligence and Scenarios

### Scenario Modeling

Navigate to **Scenario Modeling** in the sidebar (under Insights) to access:

- **Portfolio Risk Heatmap** -- A matrix showing each project's health score, risk level, budget utilization, and progress. Color-coded for quick identification of problem areas.
- **Budget Reallocation** -- Identifies projects with surplus budget and those in deficit, with recommendations for reallocation.
- **Resource Conflicts** -- Flags resources assigned to overlapping tasks across projects.
- **Anomaly Detection** -- AI identifies unusual patterns (sudden cost spikes, schedule anomalies, performance outliers) with severity ratings and recommendations.

> **Trial accounts:** On the free trial all three panels (Portfolio Intelligence, Anomaly Detection, and What-If Scenarios) use your real projects. You see an example, marked with an amber note "Example — not your project's data", only when there is nothing to work on yet: no projects for Portfolio Intelligence and Anomaly Detection, or a project with no tasks for What-If Scenarios.

### What-If Scenario Modeling

The What-If Scenario Modeling panel on the Intelligence & Scenarios page lets you model hypothetical changes and see their projected impact on schedule, budget, resources, and risk — without touching live project data.

**To explore a scenario:**

1. Select a **project** from the dropdown.
2. Either click a **quick preset** (e.g., "Lose 2 team members") to populate a standard description, or type your own **scenario description** in the text field.
3. Use the **interactive sliders** (Budget %, Days +/-, **Resources +/-**, Scope %) to adjust parameters. Each has an **ⓘ** saying what it changes. Resources +/- (called *Workers* until 21 October 2026) changes the team size and the risk score only — not dates or cost yet. With no budget on the project the Budget slider is off and says *No budget set*. As you drag, the **Live Impact Preview** updates in real-time showing:
   - **Risk Gauge** — a semi-circle meter with green/amber/red zones showing current vs projected risk.
   - **Timeline Bar** — original vs projected days side by side.
   - **Budget Bar** — original vs projected budget with percentage delta.
   - **Resource Dots** — visual team representation (blue = retained, green = gained, red = lost).
   - **Sensitivity Chart** — a line chart showing how risk score changes across the full range of one parameter. Switch between Budget, Days, Resources, and Scope tabs.
4. Click **Enhance with AI** to get the full AI-powered analysis.

**Reading the AI results:**

- **Confidence score** — how certain the analysis is of the projected outcome.
- **AI-Enhanced badge** — shown when Claude AI contributed to the analysis.
- **4 impact cards** — Schedule, Budget, Resources, and Risk score, each showing the before value, after value, and % change. Red indicates a negative impact; green indicates a positive one. A project with no budget shows *No budget set* instead of $0 → $0.
- **Estimate** — when the AI step didn't run, each card is marked *Estimate* and says in one line how it was worked out (e.g. the schedule is the plan's working days changed by your settings — not a re-plan of the Gantt).

A project's own **More → What-If** tab works the same way: the same line at the top (*Nothing in your plan changes*), the same sliders with ⓘ help, and the same result cards (until 21 October 2026 that tab printed the results as raw code).
- **New risks identified** — risks that emerge as a consequence of the scenario.
- **Affected tasks** — the most impacted tasks scored by critical path membership, float, overdue status, and budget relevance. Each is tagged High, Medium, or Low severity.
- **AI recommendations** — suggested mitigations or next steps.

**Comparing scenarios:**

After running a scenario, click **Pin for comparison** to save the result. Pin up to 3 scenarios, and a comparison table appears showing schedule, budget, resources, risk score, and confidence side by side. Remove individual pins or click "Clear comparison" to reset.

**Scenario history:**

Every scenario you run is automatically saved. Click **Scenario History** below the results to see all past scenarios for the selected project. Each entry shows a mini impact summary. You can pin history entries for comparison or delete them.

**Cross-links:**

After running a scenario, action buttons appear to:
- **Run Monte Carlo** — navigate to Monte Carlo simulation for probabilistic analysis on the project's schedule.
- **Create Schedule Scenario** — navigate to the schedule's scenario clone feature to build a full what-if schedule copy.

---

## 20. Lessons Learned

### Recording Lessons

1. Navigate to **Lessons** in the sidebar.
2. Click **New Lesson**.
3. Fill in:
   - **Title** -- Brief description.
   - **Description** -- What happened.
   - **Category** -- e.g., Planning, Execution, Communication, Risk.
   - **Impact** -- Positive, Negative, or Neutral.
   - **Recommendation** -- What to do differently.
   - **Root Cause** (optional) -- The underlying cause of the event, separate from the description.
   - **Severity** -- How significantly the event affected the project: Low, Medium, High, or Critical.
   - **Tags** (optional) -- Comma-separated keywords for cross-project categorization (e.g., `vendor`, `estimation`).
   - **Project** (optional) -- Associate with a specific project.
4. Save the lesson. New lessons start in **Draft** status.

### Lesson Status and the Review Workflow

Every lesson has a status that tracks its maturity. Managers can advance lessons through the workflow using the buttons on each lesson card.

| Status | Color | Meaning |
|---|---|---|
| Draft | Grey | Newly created or AI-extracted; not yet reviewed |
| Reviewed | Blue | Reviewed by a team member; awaiting formal sign-off |
| Approved | Green | Endorsed for reuse; used in risk mitigation suggestions |
| Archived | Amber | Superseded or no longer relevant; hidden from default views |

**To approve a lesson:** click the **Approve** button on the lesson card. The status changes to Approved and the lesson becomes eligible to appear in risk mitigation suggestions. In the risk/issue form, press **Suggest mitigations from past lessons** to see them — the AI is asked only when you press it (October 2026; it used to be asked on every keystroke).

**To archive a lesson:** click the **Archive** button on the lesson card. Archived lessons are hidden from the default view but remain in the database.

**Draft review banner:** if there are unreviewed draft lessons, a banner appears at the top of the Lessons page prompting you to review them.

**Status filter:** use the status filter dropdown on the Lessons page to view lessons by lifecycle stage.

### Severity Badges

Each lesson card displays a color-coded **Severity** badge:

| Severity | Color |
|---|---|
| Low | Grey |
| Medium | Yellow |
| High | Orange |
| Critical | Red |

Severity is set in the Add/Edit modal and is also populated automatically when lessons are AI-extracted at project closeout.

### Root Cause

The **Root Cause** field captures the underlying reason the event occurred, shown on the lesson card beneath the description. It is separate from the lesson description and recommendation. You can add or edit it via the Edit modal. When AI extraction runs at project closeout it populates the root cause automatically where causality can be inferred.

### Elevating Lessons

High-impact lessons can be **elevated** to prioritize them across the knowledge base. Click the **Elevate** button on a lesson card to toggle elevation on or off. Elevated lessons:

- Appear first in the similar lessons panels shown during risk creation, sprint planning, and retrospectives.
- Are included in the PMO Report for portfolio-level review.

### PMO Report

The **PMO Report** section on the Lessons Learned page (collapsible) gathers all elevated lessons and lessons rated High or Critical severity across your projects into a single view. Use it to brief leadership or conduct a portfolio retrospective without manually filtering individual cards.

### Source Icons

Each lesson card shows an icon indicating how the lesson was created:

- **Sparkle icon** -- AI-extracted (generated by AI analysis at project closeout)
- **Bot icon** -- Created by an autonomous agent
- **Database icon** -- Pre-loaded reference content (seeded)
- **User icon** -- Entered manually by a team member

### Effectiveness Tracking

After applying a lesson, you can rate how effective it was:

- **Applied count** -- Automatically incremented when you apply a lesson as a mitigation suggestion. Reflects adoption across your organization.
- **Effectiveness rating** -- A score from 0 to 100 you can set on a lesson card to record whether it produced measurable improvement. Use this to surface the lessons that actually make a difference.

### Editing a Lesson

Click the **Edit** (pencil) icon on any lesson card. The lesson modal opens pre-filled with the existing values. Make your changes and click **Save** to update the record.

### Deleting a Lesson

Click the **Delete** (trash) icon on any lesson card. A confirmation modal appears asking you to confirm the deletion. Click **Delete** to remove the lesson permanently, or **Cancel** to dismiss without making changes.

### Browsing Lessons

The Lessons Learned page loads an initial set of lessons. Click **"Load More"** at the bottom of the list to fetch additional records incrementally.

### Pattern Detection

The AI analyzes your lessons learned database and identifies recurring patterns. Patterns are stored persistently so they are available immediately on page load without re-running analysis.

- **Pattern cards** show the title, description, frequency, related project types, and recommendations.
- Use patterns to proactively apply learned improvements to new projects.

### Lessons in Context — Integration Points

Lessons surface automatically at key moments so you benefit from past experience without having to search manually:

- **Dashboard Widget** — Add the "Lessons & Insights" widget from the AI group via **Customize Dashboard**. It displays trending patterns and your most recent lessons at a glance.
- **Project Closeout** — When you change a project's status to **Completed** and the change has saved, a prompt appears offering to run an AI analysis and extract lessons learned from that project automatically. The AI analysis includes the project's risk and issue log for richer, more operationally grounded lessons. If a status change can't be saved, the project's previous status is shown again with a red message above the project name saying what was not saved (close it with **✕**); when cancelling, the dialog stays open with your reason so you can try again.
- **Risk & Issue Creation** — When entering a new risk or issue in the Risk form, type a title of 10 or more characters and a collapsible **Similar Lessons** panel will appear below the title field, showing relevant lessons from past projects. Expand it to review before continuing. Additionally, a **Suggested Mitigations** section (Shield icon) shows historical mitigation strategies from approved lessons ranked by relevance — expand it to see source project attribution and apply relevant strategies to your current risk.
- **Project Kickoff** — On the **Overview** tab of any project in **Planning** status, one box called **Lessons from your past projects** shows up to five lessons from your own company's projects of the same type. Each shows the advice, whether the impact was Positive, Negative or Neutral, and the project it came from. Dismiss it with the X once you've reviewed it. If your company has no matching lessons yet, there is no box. (Before December 2026 a second lessons box also appeared at the top of a newly created project; it has been removed.)
- **The sample project's lessons are never offered as advice.** The lessons that come with "Sample Web App Development" are examples, not your company's experience, so they do not appear in the Overview box, the Sprint Planning and Retrospective panels, the Risk form's Similar Lessons panel and Suggested Mitigations, an automation's "apply lesson" message, or the similar-lessons search the Claude connector uses. You can still read them on the Lessons Learned page.
- **Sprint Planning** — A collapsible amber **Lessons** panel appears in the Sprint Planning panel showing schedule-related lessons from past projects. Expand it before committing sprint scope to account for known planning patterns.
- **Retrospective Board** — The same collapsible amber **Lessons** panel appears on the Retrospective Board, filtered to quality-related lessons, to ground your retrospective discussion in the team's accumulated experience.

---

## 21. Agent Proposals

A **proposal** is a recommended set of changes that waits for the project's PM to review it. Nothing is changed until the PM approves and executes it.

**Nightly checks are switched off on the live service.** The automatic nightly checks don't run on Kovarti's live service, so no new proposals or alerts arrive by themselves there. (On the test (staging) service they are switched on, and findings arrive overnight.) (The earlier promise that "AI agents continuously monitor your projects" no longer applies: those agents were retired in October 2026.) A PM can still run the checks for one project on demand from the project's **Agent Activity** tab (see below).

**October 2026:** the checks are now three, with no AI: **slipping tasks** (counted in working days — open the schedule and use AI Reschedule for proposed dates), **budget** (cost performance from the real spend, labour + expenses) and **schedule risk** (Monte Carlo finish later than the plan's end). You get one alert per plan or project until you've read it, not one every night. The other agents were removed — Schedule Review, the Team Planner, EVM, status reports and Lessons already do their jobs better.

Access the proposals page from **AI Proposals** in the sidebar (under **Mjuzi AI**; project managers and PMOs).

### Agent Activity tab (on each project)

**More → Agent Activity** on a project lists every check that ran for it: when, which check (Auto-Reschedule, Budget or Monte Carlo), and the result (**Alert Created**, **Skipped** — nothing wrong — or **Error**). Filter by check with the **All Agents** list. The list keeps the last **180 days** (older entries are cleared each night, since October 2026).

People who can edit the project see **Run AI Analysis**. Despite the name it **uses no AI** and costs no AI credit: it runs the same three rule-based checks for this project straight away, even where the nightly run is switched off.

### Viewing Proposals

The proposals page shows:

- **Health banner** -- Current agent system status, scan scope, daily cost, and pending proposal count.
- **Status tabs** -- Filter by All, Pending, Approved, Executed, Rejected, or Expired.
- **Proposals table** -- Each row shows the agent name, title, status badge, risk level, confidence score, and age.
- **Load More** -- Click "Load More" at the bottom of the table to fetch additional proposals. The page loads in batches to remain responsive for teams with large proposal histories.

Click any proposal row to open the detail modal.

### Proposal Detail

The detail modal displays:

- **Summary** -- A brief description of what the agent found and recommends.
- **Reasoning** -- The agent's full chain-of-thought explaining why it made this recommendation.
- **Confidence breakdown** -- Scores for data quality, historical accuracy, and model certainty.
- **Proposed actions** -- The specific changes the agent wants to make (e.g., move task dates, create change requests, send notifications). Each action shows its type, target entity, and proposed values.

### Reviewing Proposals

For **pending** proposals:

1. Read the reasoning and proposed actions carefully.
2. Optionally add a comment.
3. Click **Approve** to advance the proposal, or **Reject** to dismiss it.

### Executing Proposals

After approval, the project's Manager or Owner clicks **Execute** to apply all proposed actions to the project. Each action is executed in order with rollback support if any step fails.

### Rollback

If an executed proposal caused unintended effects, the project's Manager or Owner can click **Rollback** to reverse all changes to their original state.

### Providing Feedback

After a proposal has been executed, you can submit feedback on whether it was effective. Choose from:

- **Effective** -- The changes solved the problem.
- **Partially effective** -- Helped but didn't fully resolve the issue.
- **Ineffective** -- No meaningful impact.
- **Made worse** -- The changes had a negative effect.

Feedback improves future agent confidence scoring and proposal quality.

### Risk Levels

Each proposal has a risk level that determines its approval requirements:

| Risk Level | Meaning | Examples |
|------------|---------|----------|
| **Low** | Read-only analysis, notifications | Pattern detection, risk aggregation |
| **Medium** | Modifying task dates, updating progress | Moving a due date, adjusting estimates |
| **High** | Resource changes, dependency modifications | Reassigning team members, adding dependencies |
| **Critical** | Budget or scope changes | Reallocating budget, removing milestones |

---

## 22. Settings and Account

### Account and Billing

Open **Account** (command palette, Ctrl+K → **Go to Account & Billing**; or **View usage details →** under the sidebar's AI usage bar, which shows from 70% use) to see:

- **Subscription plan**: The billing page displays your current plan name based on your actual subscription tier (e.g., "Trial", "Consultant Basic Plan", "Consultant Pro Plan", "Team Plan", or "Enterprise Plan"). Paid plans: Consultant Basic ($19/mo or $190/yr, core PM + resources + reports + workflows, no AI), Consultant Pro ($29/mo or $290/yr, core PM + all AI features), **Team** ($19 per seat per month, minimum 3 seats, with 500K AI tokens per seat pooled across the team — called SME in some older places), and Enterprise ($79/mo or $790/yr, not shown on the Pricing page). Annual billing saves ~17%. Visit the **Pricing** page to see a full feature comparison matrix across all tiers, with practical usage equivalents explaining what each token budget means (e.g., "~100 AI chats, 50 risk scans").
- **Payment method**: Managed via Stripe's secure billing portal (company owner only).
- **AI usage meter**: A progress bar shows your current-month token consumption vs your effective budget (tier allowance plus any purchased top-up balance), color-coded green (<70%), amber (70–90%), or red (>90%).
- **Top-up balance**: Your remaining purchased token balance is displayed below the usage meter. Click **Buy More** to purchase additional packs instantly.
- **Who can buy**: only the company's owner can change the plan, buy AI credits or open the billing portal (since October 2026). Everyone else sees the plan and usage, and asks the owner for changes.
- **Token top-ups**: If you exhaust your monthly AI tokens, purchase additional packs (500K tokens for $10). Top-up tokens are added instantly and do not expire. When your monthly budget is exhausted, AI features are temporarily unavailable but all other features (scheduling, tasks, reports, collaboration) continue working normally. Your budget resets on the first of each month.
- **Moving to the Team plan**: to move to the per-seat **Team** plan (minimum 3 seats at $19/seat/month, unlimited viewer invites, 5GB storage and AI tokens pooled for the whole team), the company owner opens the **Pricing** page. There is no upgrade card on the Account page.

### Launch Offer

#### Early Bird Discount
During the launch period, new subscribers to the annual Consultant Pro plan receive a **20% discount** on their first year — paying $232 USD instead of $290 USD. The discount is applied automatically at checkout.

#### Founders Badge
Early Pro annual subscribers receive a **Founders badge** — a gold star displayed next to your avatar throughout the app. This badge is a permanent mark of being an early supporter, visible to you on your profile and billing page.

> **Note:** The Founders badge is revoked if you request a refund.

#### Refund Guarantee
Annual plan subscribers can request a **prorated refund within 30 days** of purchase. Contact support@kpbc.ca to request a refund. The refund amount is calculated based on the unused portion of your subscription.

#### Pricing
All prices are displayed in **USD (US Dollars)**:
- **Free Trial:** $0 for 7 days (no credit card required) — every Consultant Pro feature on your own data, 50K AI tokens, up to 3 projects and 100MB of storage
- **Consultant Basic:** $19 USD/mo or $190 USD/yr
- **Consultant Pro:** $29 USD/mo or $290 USD/yr (20% off annual during launch)

Signed in but not the company's owner? The **Pricing** page still shows every plan and which one your company is on, but not the Subscribe / Switch Plan, billing or **Buy Token Pack** buttons; it says "Your company's owner manages the plan, payment and AI top-ups." instead. If billing or a top-up is ever refused, the page now says why instead of doing nothing.

### Settings

Open **Settings** from the sidebar or from your name (top right). Its sections are listed down the left in three groups — **You** (Profile, Notifications, Display, Accessibility, AI assistant), **Company** (Team, Company holidays, Rate card, Sample project, Support visits) and **Advanced** (Connections & API keys, Webhooks) — with **Danger zone** on its own at the bottom; you see only the ones for your role (up to 13). Everyone has Profile, Company holidays (read-only unless you're the owner or a PMO), Notifications, Display, Accessibility, AI assistant, Connections & API keys and Danger zone; Webhooks is hidden for team members, viewers and executives. In Connections & API keys, team members, viewers and executives see and revoke their own keys (such as a Claude connection) but have no Create Key button. Team and Rate card are for the company owner, PMOs and project managers (finance officers also see Rate card, read-only) — on Team, only the owner sees Invite, the role boxes and Remove; project managers also invite guests; Support visits and Sample project for the owner and PMOs.

- **Team** (company owner, PMOs and project managers) -- **Invite Member**: type an email, pick a role (Project Manager, Team Member, Viewer or Executive) and click **Invite**. Change a member's role from the list, or **Remove member** to take someone out of the company (they lose access to every project); there is no "deactivate". There is no "Admin" role for company members — admin is reserved for the Kovarti platform team. The company owner's own role can't be changed by anyone else. On Consultant plans the role is fixed to **Viewer**; on the Team and Enterprise plans, inviting anyone other than a viewer uses a paid seat (added to your subscription if needed). The same tab has **Guest Collaborators** and **Viewer Invites** (see [Viewer Invites](#viewer-invites) below).
- **Connections & API keys** -- Create and revoke keys for programmatic access (such as a Claude connection). Each key **Can read**, or **Can read** and **Can change**. A key never does more than your own role allows. Project managers, PMOs, the company owner and other roles that may change data see **Create Key**; team members, viewers and executives don't (connecting Claude gives them read-only access instead), but they still see and can revoke their own keys. The "admin" right is offered only to the Kovarti platform team. Revoking a key shows a styled confirmation modal before the key is deleted.
- **Webhooks** -- Register outbound webhook URLs (project managers, PMOs, the owner and other roles that may change data; hidden for team members, viewers and executives). You can tick any of the 18 events the app sends: tasks, projects, proposals, sprints, risks, change requests (created, approved, rejected, returned, withdrawn) and the nightly check. Deleting a webhook shows a styled confirmation modal.
- Custom fields are not a Settings tab: they're set up per project, on the project's **Overview** tab.
- **Notifications** -- Configure notification preferences per category (Agent & Proposals, Risks & Issues, Budget & Finance, Meetings, System Alerts, Deadlines) with independent in-app and email toggles. Includes email master toggle, digest frequency, and the following digest customization options:
  - **Send time** -- the hour (0–23) your digest arrives, **in your own time zone** (Settings → Display → Time Zone). The default is 7 AM.
  - **Digest section toggles** -- Enable or disable each section of the digest independently: Overdue Tasks, Upcoming Deadlines, Overdue actions (RAID) — the RAID actions you own that are past due, with their project —, Upcoming Meetings, Sprint Status, Recent Changes, Unread Notifications.
  The digest email uses color-coded sections (red for overdue, amber for deadlines, purple for overdue RAID actions, blue for upcoming meetings, green for sprint status, cyan for recent activity). System alerts are always delivered to admin users.
- **Language** -- Select your preferred display language (English, French, or Spanish). The change applies instantly without a page reload.
- **Time Zone** -- Set your IANA timezone (e.g., `America/Toronto`). All dates in the application are displayed in this timezone.
- **Company holidays** -- The company's holiday list, grouped by year. Every project treats these as days off. The company owner (who works as PMO) or a PMO adds one (date + name, **+ Add holiday**) or removes one; the preview shows how many tasks move in how many projects before anything is saved. See [Working Calendar and Company Holidays](#working-calendar-and-company-holidays).
- **Sample project** (company owner or PMO) -- Shows whether the read-only example "Sample Web App Development" is loaded. **Remove…** asks you to confirm, then deletes the sample project and its example people, sprints, meetings, timesheets and costs; your own projects are not touched. If your own work uses one of the example people (for example a task assigned to them), that person is kept and the page tells you who. **Load** adds it back. While it is loaded it is left out of every total, report and workload. Other people never see this tab.
- **Rate card** -- Hourly cost rates by role, each with its start date (the company owner, PMOs and project managers; finance officers see it read-only). See [Rate Card](#rate-card).
- **Support visits** (company owner and PMO) -- Every time Kovarti support looked at your workspace to help with a problem: when, how long and the reason given. Support visits are **read-only** — support can see your projects but can never change anything — and last at most 30 minutes. A visit happening right now is marked **Happening now**.

### AI assistant settings

Open **Settings > AI assistant** (called *AI Context* before October 2026) to customize how Mjuzi AI responds to you:

- **AI Preferences** -- Set custom instructions (up to 5,000 characters), response style (tone, length, format), forbidden topics, project methodology, and **Answers: Precise ↔ Creative** (Precise sticks to your plan's facts; Creative suggests more ideas). Your user-level settings override project and org defaults unless a setting has been locked (only Kovarti platform staff can lock one). Everyone saves their own AI Preferences, whatever their role (October 2026; team members, viewers and executives used to be refused). Only you change yours.
- **Memory Browser** (Kovarti support only since October 2026 — hidden for everyone else) -- View, search, edit, and delete all AI memories. Each memory shows its version number, permission scope (org/project/user), and source. Edit with optimistic locking (if another user changed the memory, you'll see a conflict dialog). Roll back to previous versions from the version history panel.
- **Dreaming** -- *Switched off (September 2026).* It read users' AI conversations across the platform to suggest memory improvements. The platform doesn't read customers' conversations, so the tab has been removed.
- **Context Preview** -- See exactly what custom context the AI receives for your current session. Each config entry shows which layer it comes from (org, project, or user) and whether it's locked. The raw prompt injection preview shows the exact text added to the AI system prompt.

**Changing your email (October 2026).** On **Settings → Profile**, when you change your email a **Current Password** box appears; enter your password to save the new email. Changing only your name needs no password. Only the company owner can rename the company.

All thirteen Settings sections (Profile, Team, Company holidays, Sample project, Rate card, Support visits, Notifications, Display, Accessibility, AI assistant, Connections & API keys, Webhooks, Danger zone) fully support dark mode — toggle tracks, form panels, badges, code blocks, and the danger zone section all switch correctly when dark theme is active. The list of sections is a labelled navigation list; the open section is marked as the current page for screen readers.

### Admin AI Usage (Admin Only)

For the Kovarti platform admin: **Admin > AI Usage** shows AI use across all companies. The page has three tabs:

- **AI Costs** — Per-user AI cost breakdown with summary cards (Total Calls, Total Tokens, Total Cost), a daily cost trend chart, and a sortable table of users by calls, tokens, cost, and last usage date.
- **Agent Costs** — Per-agent token cost breakdown showing each background agent's invocations, input tokens, output tokens, total tokens, cost, and average tokens per call. Sorted by cost descending.
- **Usage Analytics** — Agent run patterns, feature usage counts, sequential agent patterns, and Mjuzi Chat statistics.

All tabs support period filtering (Last 7 days, 30 days, 90 days, or All time).

### Accessibility Settings

Open **Settings → Accessibility** to configure:

- **High Contrast** -- Increases border widths and color contrast. Works in both light and dark mode.
- **Reduced Motion** -- Disables all CSS animations and transitions. Also respects the OS-level `prefers-reduced-motion` media query automatically.
- **Font Size** (75%–200%) -- Adjusts font size as a percentage of your browser's default. Unlike a fixed pixel value, this multiplies your browser setting — if your browser is set to 20px and you choose 125%, you get 25px. The range extends to 200% per WCAG guidelines.
- **Keyboard Shortcuts** -- Toggle single-key shortcuts (? for help, g+d for dashboard) on or off. Useful for users with motor disabilities or voice input software that may accidentally trigger single-key bindings.
- **Text Simplification** (Off / Mild / Strong) -- Setting is stored but the AI simplification feature is not yet active.
- **AI Narration** -- Toggle dashboard narrative summaries on or off (off by default). When enabled, an AI-written summary appears on the dashboard and is announced to screen readers; it uses AI each time the dashboard opens, counted towards your AI allowance.

### Screen Reader Support

The application is designed for WCAG 2.2 Level AA compliance:

- **Skip to content** -- A hidden "Skip to main content" link appears when you press Tab on any page, letting you bypass the sidebar navigation.
- **Live announcements** -- When you save a task, upload a file, start a sprint, submit a timesheet, or perform other key actions, the result is announced to your screen reader (e.g., "Task updated", "File uploaded successfully").
- **Data tables** -- Schedule grids, portfolio tables, and timesheet grids announce column headers and sort state so you can navigate them with a screen reader's table commands. The Gantt task table uses proper ARIA grid roles (`role="grid"`, `role="row"`, `role="columnheader"`).
- **Modals** -- Dialogs trap both keyboard focus and virtual cursor. Background content (the page, the sidebar and the top bar) is marked `inert` while a dialog is open. Press Escape to close any dialog — except while it is saving, or while you are editing a status report, so nothing you typed is thrown away. When a dialog closes, focus goes back to the button that opened it. Since October 2026 every dialog uses this same behaviour (Feedback, Manage clients, Cancel project, Project completed, Goals, Status report, Upgrade, Change request, Resource leveling, report viewers and more).
- **Phone-width menu** -- The menu (☰) drawer is out of the Tab order while it is closed. When it opens, focus moves into it; **Escape** closes it and puts focus back on the menu button. The user menu (top right) also closes with **Escape**.
- **Project status** -- In the project header, the status pill is a list you can browse with the arrow keys without saving anything. Press **Enter** (or move on with Tab) to save the status you chose; **Escape** puts the saved one back. Picking with the mouse saves straight away.
- **Risks & Issues** -- Each item's title is a button: Tab to it and press **Enter** to open the item.
- **Colour contrast** -- The brand teal on buttons, tabs and links is one shade darker (white text on it now reads at 4.9:1), coloured badges, avatar initials and the active menu item keep their own colours in dark mode, the Resources Workload Heatmap figures are dark text on the coloured tiles, and the client report stays a light, readable document in dark mode with real headings.
- **Status indicators** -- Color-coded dots (severity, health, connection status) are paired with hidden text labels so screen readers announce the meaning, not just the color.
- **Keyboard navigation** -- All drag-and-drop interactions (widget reorder, column reorder, Gantt bar dates, Gantt row reorder) have keyboard alternatives. Use **Alt+ArrowUp/Down** to reorder Gantt rows, Move Up/Down buttons for widgets, Move Left/Right for columns, or inline date editing for Gantt bars.
- **Focus visibility** -- All Gantt inline editors (name, dates, duration, progress, priority, status) show a visible focus ring when active. No focus indicator is suppressed.
- **Toast announcements** -- Error toasts use `role="alert"` so screen readers announce them immediately. The schedule's Undo message after a bulk change or delete is announced once, politely, and says Ctrl+Z undoes it.
- **Task grids (Oct 2026)** -- The Gantt and Table task lists are tree grids: each row says its position ("row 312 of 5,000"), level and whether it's open; the cell you move to with the arrow keys is announced; row buttons (Edit, Delete, …) appear when you Tab to them, and are named after the task; column sort buttons are reachable by keyboard; the zoom, layout and view buttons say which one is selected. Read-only cells are labelled read-only and are readable in dark mode.
- **Hidden-until-hover buttons** -- Buttons that appear when you hover (delete a client, widget resize, attachment and custom-field actions, the pinned project's Open schedule) also appear when you Tab to them.
- **Form errors** -- Error messages on login, registration, forgot password, and reset password forms are programmatically linked to the relevant input fields via `aria-describedby`.
- **High contrast** -- The app responds to your OS high-contrast preference (`prefers-contrast: more`) automatically, boosting text and border contrast without needing to toggle the in-app setting.
- **Target sizes** -- Interactive elements (buttons, dismiss icons) meet the WCAG 2.5.8 minimum 24×24px target size.

**Deep linking:** You can link directly to any Settings tab using a `?tab=` query parameter, e.g., `/settings?tab=notifications` or `/settings?tab=danger`. The default tab (Profile) omits the parameter for a clean URL.

### Viewer Invites

Paid plan users (Consultant Basic, Consultant Pro, Team, and Enterprise) can invite external client stakeholders as **viewer accounts** at no extra charge, up to their plan's limit:

| Plan | Viewer Invite Limit |
|------|---------------------|
| Trial | 5 |
| Consultant Basic | 5 viewers |
| Consultant Pro | 15 viewers |
| Team | Unlimited |
| Enterprise | Unlimited |

**Inviting a viewer:**

1. Go to **Settings → Team** and scroll to **Viewer Invites**.
2. Type the invitee's email address.
3. Click **Invite**. The invitee receives an email with a link to create their free viewer account (link expires in 7 days).
4. Add the viewer to each project they should see, from that project's **Team** tab (**Add Member**). The invite itself doesn't choose projects.

**Resending an invite:** If an invite expires or the recipient missed the email, go to the **Resources** page. Resources with a **Pending** or **Expired** status badge will show a **Resend** link. Clicking it generates a new 7-day token and sends a fresh invite email. Accepted and revoked invites cannot be resent.

**Auto-created accounts:** If the invitee does not yet have an account, the system automatically creates one with a temporary password, which is included in the invite email. The new user must change their password on first login before they can access the app. If the invitee already has an account, the standard invite-acceptance flow applies.

**Existing users:** If the invitee already has an account, clicking the invite link redirects them to the login page (not the registration page). After signing in, the invite is automatically accepted — no separate confirmation step is needed.

**What viewers can do:**

- View any project they have been explicitly invited to (read-only).
- Update RAID items (risks, actions, issues, decisions, assumptions, dependencies) that are assigned to them as owner — including changing status, editing fields, posting updates, and editing or deleting their own updates.

**What viewers cannot do:**

- Create, cancel, or reverse RAID items.
- Create or edit projects, tasks, schedules, or resources.
- Access projects they have not been invited to.
- Invite other users.

Viewer accounts do not count against your paid seat count and cannot be upgraded to full seats from the viewer invitation flow. Viewers never consume a seat regardless of how many RAID items they manage.

### Guest Collaborators

Invite external stakeholders (clients, contractors, auditors) to access specific projects without consuming a paid seat.

#### Inviting a Guest

1. Go to **Settings > Team**.
2. Scroll down to the **Guests** section.
3. Enter the guest's email address.
4. Select which project they should access.
5. Click **Invite Guest**.

The guest receives an email invitation and can log in with their own credentials.

#### Managing Guest Permissions

Each guest has configurable per-project permissions:

- **Can comment** — Post comments on tasks and RAID items (default: on).
- **Can update assigned** — Edit tasks assigned to them (default: on).
- **Can view budget** — See project budget information (default: off).
- **Can view risks** — Access RAID items (default: off).
- **Can upload files** — Upload file attachments (default: off).

To update permissions, find the guest in the Guests table and click **Edit**.

#### Guest Restrictions

Guests can only see the project(s) they were invited to. They cannot:
- Create new projects
- Access organization settings or billing
- Invite other users
- View other projects

#### Revoking Access

Click **Revoke** next to any guest in the Guests table to immediately remove their access. Guests can also have an expiry date — access is automatically revoked when the date passes. From that date the guest can't sign in (they're told their guest access has expired), anyone already signed in is signed out, and any Claude connection or API key they made stops working too.

Destructive actions throughout the application (deleting integrations, change requests, intake forms, report templates, goals, lessons, API keys, and webhooks) use a consistent styled confirmation modal instead of the browser's native dialog, providing a cleaner experience that respects the application's design and dark mode.

### User Roles

Buttons that change company-wide things — New Project, Start, Add person, New Change Request, New Workflow, portal links, availability blocks and the project's setup steps — are shown only to roles that can make changes (Admin, PMO, Project Manager, Scrum Master, Risk Manager, BA, QA, DevOps) and, inside a project, to its Owner or Manager. Read-only people simply don't see them, rather than seeing buttons that fail.

| Role | Permissions |
|------|-------------|
| **Admin** | The Kovarti platform team only (October 2026) — not part of any company. Runs the admin pages and can look into a company only through the read-only, recorded Support view. A company owner can't give anyone this role. |
| **Company owner** | The person who set up the company (October 2026): whatever their role says, they can do everything a **PMO** can inside the company — every project, company-wide workflows and AI settings, resource requests, the people list, holidays, the rate card. Their own role is still what's shown as "your role". |
| **PMO** | Every project in the company, to read and change; company-wide settings (holidays, rate card, sample project, support visits), company-wide workflows, the people list and line managers, and every menu item including Portfolio. |
| **Project Manager** | Full project lifecycle — projects, AI, reports, scheduling, team management — on the projects they manage. Every menu item except Portfolio. |
| **Team Member** | Update assigned tasks/RAID items, timesheets, and comments. Write access is granted through assignment-based bypass (same as Viewer). Opens the same pages as a Viewer (see **Sidebar Navigation** for the list); the company-wide pages are hidden. |
| **Viewer** | Read-only access to assigned projects. Schedules (Gantt, Table, Kanban, Calendar) are fully read-only — no task editing, dragging, or adding. Assignment-based write permissions: log time on assigned tasks, comment on assigned tasks, update RAID actions they own (meeting actions included), upload file attachments to assigned tasks and owned RAID items, update/comment on RAID items they own. Opens only Dashboard, Projects, Lessons, Reports, AI Query and the personal pages; the other menu items are left out of their menu, and typing their address goes to the Dashboard. Free — no seat consumption. |
| **Executive** | Reads every project in the company and opens the same company pages as a PM — Clients, Portfolio, Resources, Meeting Intelligence, Change Requests, Workflows, Intake, Analytics, EVM, Simulation, Scenario Modeling and Report Builder (not Integrations or AI Proposals) — but changes nothing. No edits, no comments. |
| **Scrum Master, Risk Manager, BA, QA, DevOps** | Can change project data where they are the project's Manager or Owner; otherwise they work like a team member, with a team member's menu. (Tester, Finance Officer and Claude SME are read-only, with the same menu.) |
| **Guest** | An invited outside collaborator on chosen projects (see [Guest Collaborators](#guest-collaborators)). The same pages as a team member, minus Resources, Workflows, Intake, Integrations, Change Requests and the Settings menu item. |

**My Assignments Widget** *(removed September 2026)*: its tasks and RAID items now appear under **Yours to do** in each project of the Morning Briefing (it also showed archived projects and the old meeting action-item list).

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+K / Cmd+K | Open Command Palette |
| Arrow keys | Navigate between cells in Gantt or Table View |
| Enter / F2 | Enter edit mode on the focused cell (Gantt/Table) |
| Escape | Clear cell focus / cancel edit (Gantt/Table) |
| Escape (mouse button still held) | Cancel the drag: a bar move or resize, a link being drawn, the progress handle, a new bar being drawn, or a Table row being moved — nothing is saved |
| Ctrl+C (cell focused) | Copy focused cell value to clipboard (Gantt/Table) |
| Ctrl+V (cell focused) | Paste clipboard value into focused cell (Gantt/Table) |
| Ctrl+C (no cell focused) | Copy selected/active task(s) as row copy (Gantt/Table) |
| Ctrl+V (no cell focused) | Paste copied tasks as duplicates with "(copy)" suffix (Gantt/Table) |
| Ctrl+D | Duplicate selected/active task(s) in one step (Gantt/Table) |
| Tab (onto the task list) | Start working in the task list on the selected or first task; Tab / Shift+Tab again leave it (Gantt/Table) |
| Tab / Shift+Tab (after a click in the task list) | Indent / outdent the selected task(s) (Gantt/Table); in the Gantt, Esc also clears the selection |
| Alt+Shift+Right Arrow / Alt+Shift+Left Arrow | Indent / outdent the selected task(s) while working in the task list, by mouse or keyboard (Gantt/Table) |
| Delete | Delete the selected task(s), after a confirmation — only while working in the task list (Gantt/Table) |
| Double-click column resize handle | Auto-fit column width to content (Gantt/Table) |

---

## 23. Dark Mode, Language, and Time Zone

### Dark Mode

Click the **dark mode toggle** (sun/moon icon) in the TopBar to switch between light and dark themes. The choice is saved and applied automatically on your next visit. Every page in the application supports dark mode — including auth pages, public pages, dashboards, tools, and admin areas. This includes all 8 Settings tabs, the Admin page (role badges, stat icons, tier badges, search bar, AI usage table), and the Command Palette (modal, input, badges, results, empty state).

All status, severity, and category badges are fully styled for dark mode. Pages with comprehensive badge coverage include: Project Detail (context icons, progress bars, avatar rings), Notifications (severity badges, filter card), Portfolio (project status colors), Workflow (node types, execution status), Lessons Learned (impact badges, recommendation box), Reports (report type badges), Intake Forms (submission status badges), AI Insights (risk/impact/severity badges), and Account Billing (subscription status badges). Badges use translucent dark backgrounds (`dark:bg-*-900/30`) with appropriately lightened text so they remain readable without being garish.

Auth pages (Login, Register, Onboarding, ForgotPassword, ResetPassword) have dark-mode-styled error banners and success icons. The AgentProposals page has full dark mode coverage across its triage section, modal, table, tabs, filter pills, and autonomy cards. The TimesheetPage active tab and AgentActivityTab badges/rows are also dark-mode correct. A non-standard `gray-750` class (not valid in Tailwind v3) was replaced with `gray-700` across 13 files.

Additional component-level dark mode coverage includes: WorkloadHeatmap (heat colors, legend, resource pool badges), QuickActions (button variants), TaskPrioritizationPanel (priority/impact colors, AI badge, summary cards, score bars, banners), QueryInput (input styling, search icon), ChangeRequestDetail (status/category/priority colors, approval timeline, workflow selector), ChangeRequestList (hover state), ChangeRequestForm (modal, inputs, buttons), CustomizeDropdown (panel, labels, items, dividers), ErrorBoundary (full page error state), CustomFieldEditorModal (option button hover), IntakeFormDesigner (field type badge colors, form metadata card, labels, inputs, back button), IntegrationConfigModal (modal background, header, field labels, close button), SyncLogPanel (success/partial/failed status badges, panel background, header, sync button, log entries), ReportScheduleModal (inactive toggle track), ResourceLevelingPanel (header card, before/after toggle, adjustment and reassignment tables, error/success banners), IntakeReviewPanel (status badges, submission info, review actions, convert-to-project flow), MeetingResultPanel (priority/severity/type badges, tab bar, tables, decision/risk cards), ResourceForecastPanel (KPI summary cards, bottleneck callouts, burnout risk badges, empty state), AvailabilityCalendar (type color badges, calendar grid, form inputs, entries list, legend), WorkflowNodeEditor (labels, selects, inputs across all node types), WorkflowEditor (modal, form fields, approval steps, action buttons), IntakeSubmissionForm (header, form container, dynamic inputs, labels, buttons), CapacityChart (container, header, legend, empty state), ExecutionDetail (status color maps, timeline, node badges, error/output data), RebalanceSuggestions (type badges, confidence bar, cards, empty state), NetworkDiagramView (zoom controls, legend, diagram container), MonteCarloHistogram (legend, empty state), ResourceHistogram (container, header, dropdown, legend, empty states), SCurveChart (legend, empty state), CriticalityIndex (legend, empty state), PieChart (legend, empty state), BurndownChart (legend, empty state), TornadoDiagram (legend, empty state), VelocityChart (legend, hover tooltip, empty state), WidgetGrid (empty state card, grip icon), LineChart (empty state), DynamicChart (container card, heading, empty state), AIChatContext (context badge colors), BarChart (empty state), PortalLinkManager (full component dark mode), TaskActivityPanel (border, badge, input, text), TaskCardMobile (status/priority color maps), TemplatePicker (category colors, drop zone), ColumnPickerDropdown (trigger button, checkboxes), TemplateCustomizeForm (task list border, hover, checkbox), TimeTrackingTab (inactive tabs, checkbox), TaskFormModal (checkbox), ViewerInvitePanel (status badges), TimeLogForm (checkbox), CustomFieldsSection (checkbox), ResourcesTab (inactive tab), RAIDDetailPanel (fallback badge), and SaveAsTemplateModal (tag input).

**Dark mode & accessibility polish (July 2026):** ReportScheduleModal form inputs now render correctly in dark mode. The schedule toggle has proper screen reader support (`role="switch"`, `aria-checked`). Ten chart tooltip overlays are now visible in dark mode. Close buttons on IntegrationConfigModal and SyncLogPanel have `aria-label="Close"` for accessibility. A broken hover pattern (`hover:bg-gray-50 dark:bg-gray-900`) that caused table rows and buttons to appear permanently dark was fixed across 16 files. The dead "Apply" button on AI rebalance suggestions was removed. PrelaunchLandingPage is now lazy-loaded to reduce bundle size for non-kovarti.com users.

**UI polish batch 2 (July 2026):** Fixed unconditional `dark:bg-gray-800` and `dark:bg-primary-900/*` hover patterns that applied permanent dark backgrounds instead of hover-only styling across 14 files. Added missing `dark:border-gray-700` to light-only borders on Terms, Privacy, User Guide, Analytics, and saved views. Admin action buttons (retry, migrate, save) now have dark mode styling. Tables in backlog, EVM performance, revenue, and settings gained horizontal scroll (`overflow-x-auto`) for small screens. Responsive grid breakpoints were fixed in admin stats, intake review, and risk form panels. Z-index layering corrected so the AI chat panel sits below the TopBar. RAID detail panel no longer overflows on mobile. KanbanBoard swimlane headers scroll horizontally. Icon-only buttons across notifications, approvals, reports, standup, and narrative refresh gained `aria-label` attributes for screen reader accessibility.

**UI Audit Sprint 1 (July 2026):** Nine features that previously had no sidebar navigation entry (Monte Carlo, Scenario Modeling, Workflows, Report Builder, Intake Forms, Integrations, Agent Proposals) are now accessible from the sidebar under their respective sections (Manage and Insights). The breadcrumb system has a complete label map for all routes — short segments like "goals" and "query" are no longer incorrectly uppercased. KPI tiles on the dashboard are now proper links (keyboard-navigable with focus ring). The dashboard defaults to 4 widgets (KPI tiles, Projects table, Morning Briefing, AI Suggestions) instead of 13 — additional widgets are available via the Customize dropdown. The "Last refreshed" timestamp now shows actual data age ("updated 4 min ago") instead of the render time. The PWA theme color matches the app's teal brand. A global keyboard focus ring is now visible across the entire application when tabbing. Dark mode links show an underline on hover for discoverability.

**Visual system unification (July 2026):** The application now uses a single warm neutral color temperature throughout — the Tailwind `gray` ramp is aliased to stone, eliminating the visible difference between sidebar and app chrome surfaces in dark mode. All hardcoded teal classes were replaced with the `primary` token so the brand color can be changed in one place. The landing page uses the same teal-to-cyan palette as the app. The onboarding page matches the login screen's stone-900 background and shows the Kovarti "K" mark. Trust line and footer text on the landing page meet WCAG AA contrast requirements.

**Copy, performance & navigation polish (July 2026):** The AI usage indicator in the sidebar now only appears when token consumption reaches 70% or higher — below that threshold it is hidden to reduce clutter. At ≥70% it shows "AI usage high" in amber; at ≥90% it shows "AI usage critical" in red, and clicking it opens the Account page. All loading and empty-state messages now use the typographic ellipsis character (…) for consistent, polished microcopy. The Projects page search is debounced (200ms) and the filtered list is memoised for snappier results on large project sets. You can now deep-link to any project tab using `?tab=schedule` (or `?tab=raid`, `?tab=budget`, etc.) in the URL. Pinned projects in the sidebar show a small calendar icon on hover — click it to jump straight to that project's schedule.

**Dashboard & projects density improvements (July 2026):** The dashboard KPI tiles were consolidated from six to four — "Budget Variance" and "Budget Utilization" merged into a single "Budget" tile, and "At-Risk Projects" folded into the "Open Risks" subtitle. The Projects page now has a table/card toggle in the header (your preference is remembered). Table mode shows sortable columns — click any header to sort by name, status, health, progress, methodology, or end date. The AI assistant panel defaults to closed so it doesn't consume screen space until you need it; click the floating button to open it. The My/All Projects scope toggle on the dashboard is always visible; when counts are the same the "All Projects" option is disabled rather than hidden.

**Command palette & keyboard shortcuts (July 2026):** The command palette (Ctrl+K / Cmd+K) is now a full command center. When opened, it shows your recent commands, quick actions (New Project, Log Time, Ask AI, Build Report), and "Go to..." navigation for every page. Typing a single character filters the command list; typing two or more characters searches projects, tasks, risks, and other entities. Press `?` anywhere in the app to open a keyboard shortcut cheat sheet. Chord shortcuts are available: press `g` then `d` for Dashboard, `g` then `p` for Projects, `g` then `n` for Notifications, or `g` then `s` for Settings. The Settings page is now accessible to all user roles (previously limited to admin, project manager, and PMO).

### Language

Open **Settings → Language** and choose from **English**, **French (Français)**, or **Spanish (Español)**. The interface updates immediately; no page reload is required.

### Time Zone

Open **Settings → Preferences** and enter your IANA timezone string (e.g., `America/New_York`, `Europe/Paris`). All task dates, due dates, and timestamps across the application will display in that timezone. Saved via `PUT /api/v1/users/me/preferences`.

---

## 24. Goals / OKR Tracking

The **Goals** page (sidebar link) lets teams track strategic Objectives and the Key Results that measure them, alongside project work.

### Creating an objective

1. Click **New Goal**.
2. Enter a name, and leave **Type** as **Objective**. Add a description, status, start and due dates, and a project if you like — anything you leave empty is simply left out.
3. Click **Save**. The objective appears in the list with **Owner: You** under its name.

### Adding key results

1. Click **New Goal** and set **Type** to **Key result**.
2. Pick the **Parent objective** it measures.
3. Enter the **target value**, **current value** and **unit** (e.g. target 10, current 3, unit "proposals").
4. Save. The key result appears under its objective as "3 / 10 proposals · *owner*".

### Progress

- A key result's progress is worked out from its figures: **current ÷ target** (3 of 10 = **30%**), capped at 100%.
- An objective's progress is the **average of its key results**. Edit a key result's current value and both update straight away.
- Key results without a target keep whatever progress was set on them.

### Owners

Every goal shows who owns it — **You** for your own goals, otherwise the person's name.

### Linking to projects

In the goal form, use the **Project** dropdown to link the goal to a project, so teams can see how their work maps to strategic goals.

If a save is refused (for example a required field is missing), the reason appears at the bottom of the goal form.

---

## 25. Bulk CSV / Excel / XML Import

You can import tasks into any schedule from a CSV, Excel, or Microsoft Project XML file without entering them one by one.

1. Open a schedule and click **Import** in the toolbar.
2. Either **drag-and-drop** a `.csv`, `.xlsx`, `.xls`, or `.xml` file into the upload area or **paste CSV text** directly. Maximum file size is **5 MB**. You can also drop a **PDF, Word or text** document: AI reads it and suggests tasks, shown as a list with tick boxes. Untick any you don't want and change a name or length before you click Import; nothing is added until you do.
3. For **multi-sheet Excel files**, a sheet selector dropdown appears — choose which sheet to import.
4. For **CSV/Excel files**, the **Column Mapping** step lets you match each column to a task field (name, start date, end date, estimated days, status, priority, assignee). Required: name. The **Preview** table shows parsed rows with validation warnings highlighted.
5. For **Microsoft Project XML (.xml)** files (MSPDI format): a `.mpp` file can't be uploaded, so in Project choose **File → Save As**, pick **XML Format (*.xml)**, and import that file. Tasks are parsed automatically — no column mapping needed. The importer extracts task names, dates, durations, outline levels (hierarchy), percent complete, and predecessor links (FS/SS/FF/SF with lag). Tasks are created with their hierarchy preserved, and dependencies are wired up automatically. Maximum 500 tasks per import. An old Word file (**.doc**) can't be read either: in Word choose **File → Save As**, pick **Word Document (*.docx)**, and import that.
6. Click **Import** to create all valid tasks. A summary shows how many rows were imported and any rows skipped due to errors.

**Duplicate detection:** If a task with the same name and start date already exists in the schedule, the row is skipped and reported as a duplicate.

**Phase/Group as summary tasks:** If your spreadsheet has a Phase, Group, Category, or WBS column, the import creates summary (parent) tasks for each unique phase and nests the corresponding tasks underneath them.

**Names that end in letters and a number (Nov 2026):** "Sam K9" or "Team A1" stay as written. The import cuts a trailing cell reference off a name only when it is clearly a leftover: joined with + or & ("DBJ+D9") or a range ("D9:D27").

**Resource auto-creation:** Any assignee names found in the imported data are automatically added to the Resources table if they don't already exist (matching ignores case and surrounding spaces). New resources are created with default settings (40 hrs/week capacity, no role or department), and every imported task is linked to its resource, so the Assigned To dropdown in the task editor shows the right person straight away. The import summary shows how many resources were added (e.g. "15 tasks imported successfully. 4 resources added.").

> **Tip:** Check the Resources page after an import. Spreadsheet quirks such as a stray cell reference (e.g. "DBJ & JV+D9:D27") become resource names, and you can rename or remove them there.

**Encoding:** Files exported from Excel in Windows-1252 encoding (common on Windows machines) are automatically corrected. Characters like em dashes, smart quotes, and bullets that appear garbled in other tools will import correctly.

Accepted date formats: `YYYY-MM-DD` and `MM/DD/YYYY`. Unrecognised status or priority values default to `pending` and `medium` respectively.

**Schedule Review:** As soon as an import finishes, Kovarti checks the schedule the way a PMO would and shows a **Schedule Health Score** from 0 to 100 with the top findings, for example "None of the 28 tasks are linked" or "Gate 1 spans 10 days. A milestone is a decision on a single day." Click **Review and fix** to see the full list. You can also run it any time from the **Review** button in the schedule toolbar (next to Columns).

In the panel, findings are grouped by severity. Each one says what is wrong in plain English and has a **Show rows** button that filters the grid to exactly the tasks involved; use **Clear** in the orange bar above the grid to see everything again. Tasks with a Critical or High finding show a small orange dot beside their row number. The review also **re-runs by itself about 20 seconds after you stop editing** the schedule (adding, changing, deleting or linking tasks), so the panel and the Schedule Health card stay current — it's a set of rules, not AI, so it uses no AI tokens. **Re-run review** refreshes the score straight away and shows a green message saying what happened — for example "Review updated — score 44, up 25" or "score 19 (no change)" — and the small bar chart shows how the score has moved over the last eight runs.

**Checks for your kind of project** (rules v1.2, September 2026). Set the **Project Type** in **Edit** on the project page — *IT / Software*, *Web Design*, *Web Application* or *App Development* — and the review also checks:

- **Task length** — work longer than **15 working days** (IT) or **10 working days** (web and app) as a single task is flagged; other project types keep the general 44-day limit. Ongoing overhead such as status reporting, project management, meetings or hypercare is never flagged for length.
- **Standard phases** — whether the plan has the phases that kind of project normally needs. IT run as Waterfall: Requirements, Design, Build, Testing, Deployment. IT (or web/app) run as **Agile**: Backlog/discovery, Sprints (sprints set up on the project count), Testing, Release. Web Design: Discovery/brief, Wireframes/UX, Visual design, Content, Review and approval, Launch/handover. Web Application: Discovery/requirements, UX/UI design, Front end, Back end/API, Testing, Deployment. App Development: Requirements, UX/UI design, Development, Testing, Store release. Matching is on task names, and milestones don't count as the work itself.
- **Key milestones** — e.g. requirements/design sign-off, UAT sign-off and go-live for IT; design approved and site launch for web design; design approved, beta/TestFlight and store release for apps.
- **Summary tasks** — a summary task with its own predecessor or successor (the link belongs on the task inside it), and a summary whose dates don't cover the tasks under it.

A plan with no summary tasks at all ("Flat hierarchy") is now **High**, so it shows at the top of the review. All of these are fixed rules, not AI — same schedule, same result, no AI tokens. When the rules are updated, your score may change; the weekly check does not send a "score dropped" alert for a change caused only by new rules.

**AI suggestions** (plans with AI: Pro, SME, Enterprise). In **Propose fixes**, click the purple **AI suggestions: split tasks, add missing phases** button. One AI request per click — never automatic — and it only looks at task names, dates and the project type. It can suggest:

- **Split into separate steps** — for tasks that bundle independent actions. "Circulate and obtain approval for BRD" becomes *Circulate BRD* then *BRD approved* (a one-day milestone). Tasks whose verbs describe one activity are left alone: "Update and final review BRD", "Develop and unit test login module", "Go-Live Execution / Production Cutover". When applied, the original task becomes a summary with the steps under it, linked in order and sharing its dates; its links move onto the first and last step.
- **Add missing phase** — for each standard phase the review found missing (see *Checks for your kind of project*), one task with a suggested length, placed after the task it follows and linked to the task that should wait for it. Dates after it are pushed later if needed.
- **Group under phase** — for 6 or more loose top-level tasks, even when the plan already has some phases. A suggested group with the same name as an existing phase goes into that phase instead of creating a twin.

Tick what you want and **Apply**; **Undo** reverses everything, including dates. If nothing comes back, either nothing needs splitting or adding, or your plan doesn't include AI.

**Propose fixes:** The review does not just tell you what is wrong — it offers to fix it. In the review panel click **Propose fixes** and Kovarti lists concrete changes: link tasks in sequence, flag gates as milestones, and group loose tasks under a phase. When a task **feeds nothing** (nothing waits on it), Kovarti suggests linking the next step after it — the next task in the same phase that starts after it finishes, otherwise the next one in the plan (Oct 2026). Each suggestion has a plain-English reason and a confidence. Suggestions are **grouped by how serious the problem they fix is** — Critical, High, Medium, Low — and **nothing is ticked at the start**: you choose every change. Each level's heading says **how many problems** it fixes — the same count the review shows — and how many fixes are offered (e.g. "Critical · 1 problem · 27 fixes offered"), with the problem itself named underneath (e.g. "No logic at all — None of the 28 tasks are linked") (October 2026). Use **Select all in High** (for example) to tick a whole level, or **Select all** / **Select none** at the top; a long level shows five suggestions and a **Show more** button, but **a list with something ticked always shows every row** (scrolling inside its own box), so nothing is ticked out of sight; the links heading says how many are ticked. Headings named like spreadsheet codes ("T1", "PG") get a **Rename heading** suggestion built from their first task (e.g. "Task 1 – Kick-Off Meeting"); you can edit the new name in the box before applying. A rename only changes the name, never dates. **Click a suggestion** to see where it is: its rows turn amber in the schedule and the first one scrolls into view, and the suggestion shows the row numbers (e.g. "rows 12 → 14"). Clicking only shows the rows; it doesn't choose the fix. The **tick box** is what chooses it. With the keyboard, Tab from box to box moves the highlight and Space ticks. Closing the panel clears the highlight. Tick the ones you want and click **Apply** — the button says how many fixes and which problems they fix, e.g. "Apply 20 fixes — fixes 1 critical problem". While it saves, the panel says **Applying 20 fixes… this takes a few seconds** and the list can't be clicked. The result shows the score first ("22 → 48 / 100"), then the plan's finish before → after, then what is still left to fix by level, then any dates that moved; when the finish now passes the project's end date a red note says so. To put fixes back (October 2026), the result lists every fix that was made as a row with a tick box, and **nothing is ticked at first**: **Undo all (20)** puts everything back, **Undo selected (3)** puts back only the ticked ones (**Select all** / **Select none** are above the list). Both ask first — **Put back 3 fixes?** with the list of what goes back, **Yes, put back 3** or **Keep them** (Escape closes just the question) — and then say what happened: **Put back 3 of 20 fixes; project finish back to 12 Nov.** with the score, and **Still applied (17)** listing the rest, where **Undo more…** goes back to the list. The fixes that stay are applied again to the original plan, so the plan ends as if you had never ticked the ones you put back; if a kept fix cannot be applied again without one you put back, it is put back too and the result says so. If the kept fixes cannot be applied again at all, everything is put back and you are told. If everything is put back: **Undone — the 20 fixes you applied were removed** with the score you are back to. Undo is never where the Apply button was: that spot now says **Done**, which only closes the panel (October 2026 — before, a second click on Apply could land on Undo). After Apply or Undo the whole schedule updates straight away — the new links show in the Gantt and Table, and the critical path, network diagram, S-curve, History and the project's setup bar catch up too (Oct 2026; before, the critical path kept saying "Link your tasks first" until the page was reloaded). The same goes for a History undo, an import, Auto-reschedule, resource levelling, linking or deleting several tasks at once, promoting a scenario, a Team Planner move, applying meeting changes, a working-calendar or holiday change, and Mjuzi changing links or dates. Nothing is ever changed without you approving it.

**See the effect before you apply (Oct 2026).** Inside each level, links are split in two. **"N links that fit the dates of the tasks they join"**: the earlier task already finishes before the later one starts, so the link only records what the plan already says. (This line used to say "no dates move", which wasn't always true: see **Links your dates don't follow** below.) **"N links between tasks that run at the same time"** (amber box): in your plan these tasks overlap, so linking them puts one after the other and the later one moves. That box says what linking them all would do — e.g. "the finish moves from 15 Jan 2027 to 13 Sep 2027 (+34 weeks) — past the project end". These links are **not** taken by **Select all in <level>** or **Select all**; tick them one by one, or use **Link these N too**. As you tick, a box above the buttons — **If you apply what is ticked** — shows the score and the finish before → after and how many tasks move ("Working out…" while it thinks). The finish is amber when it moves later and red when it passes the project's end date. Nothing is saved until you click Apply, and the box never stops you applying.

**Links your dates don't follow (October 2026).** A plan, often an imported one, can already have links its own dates break: for example "Core LMS Configuration" waits for "SSD Part-1 Review & Sign-Off" but starts before it finishes. The review lists these as a **High** finding, **Dates don't follow a link**. Applying any fix makes the whole plan follow its links, so those tasks and everything after them move. The **If you apply what is ticked** box then warns, e.g. **"Applying these moves 21 tasks, up to 89 days. Your plan already has 6 links its dates don't follow (for example, 'Core LMS Configuration' starts before 'SSD Part-1 Review & Sign-Off' finishes)."**, **See the 21 tasks** lists each one with its finish before → after, and the button says **Apply 4 fixes — 21 tasks move**. Check those links or dates first if the moves aren't what you want; Undo puts everything back.

**Problems and changes.** The review counts **problems**: "1 critical problem". One problem can take several changes. For a problem that needs a link per task, the review says how many, e.g. **"One problem, 4 links to add: Propose fixes adds one for each task."**, and a level of only links says **"1 problem · 4 links to add"**.

**The button says what is left (October 2026).** After you have opened Propose fixes, the button in the Review panel changes with what that look found. **Propose fixes** (purple, filled): fixes can still be offered. **Decisions needed (11)** (purple outline): no fixes are left, only findings that need your decision; it opens the same panel with the line "No more fixes to propose. These need your decision." **Nothing to propose** (grey): no fixes and no decisions, even after trying the AI suggestions; hover it for why, and run Review again after you change the plan. A new review run makes the button say Propose fixes again.

**Pick the findings and tasks you want (October 2026).** In the Review panel, every finding has a tick box, and clicking a finding lights its rows up in the plan (amber, the same as AI Reschedule); click it again to put them out. **Select all in High** (or Medium, Low) ticks a whole level. When something is ticked, a bar appears under the list: **Show in plan** filters the plan to the ticked findings' tasks, and **Delete N tasks…** removes those tasks from the plan — after one question ("Delete 10 tasks? They are removed from the plan and recorded in Schedule History. Undo there puts them back."). Only people who can edit the plan see Delete. Propose fixes shows the same: at the top it says how the review turned into work, for example "32 findings → 0 fixes the app can make, 7 decisions for you. One decision can stand for many tasks", and each decision lists its tasks (row number, name, dates) with a tick box. Click a task to see its row, **Select all 21 tasks** to tick them all, then Show in plan or Delete. For "Dates outside project window" it also says which dates the tasks cover, so you know what to type in Edit project.

**Needs your decision.** Under the suggestions, Kovarti lists what the review found that no suggestion fixes — tasks past the project end, "In Progress" tasks that have ended at 0%, overdue tasks, tasks with no owner, very long tasks, no baseline, gates that can't get a buffer. Each comes with its level, one plain sentence, and buttons that open screens you already know: **Show the N in the plan** (highlights those rows), **Assign owners…** (highlights the tasks with no owner), **Edit project end date**, **Save a baseline now**, and — for tasks past the end date, while the most recent change in Schedule History is an Apply of suggestions — **Undo the last Apply** (the same Undo as in History; new suggestions are worked out afterwards).

**Tasks under a heading (rules v1.5, Sep 2026).** No standard sets a number, but a heading over a **single task** adds nothing (flagged, low — move the task up and remove the heading), and a heading with **more than 15 tasks directly under it** is hard to read (flagged, low — split it into sub-phases of about 3–10 tasks; select them and use **Group**).

**Ongoing tasks booked full-time (rules v1.4, Sep 2026).** A task that runs a month or more and sounds like reporting, meetings or oversight ("Weekly status report and RAID review", "Steering committee", "Project management and governance") is flagged (low) when its person has no % — or 100% — on it. With no %, the person counts as full-time in the Workload Heatmap and Overbooked people, so a PM with a 20-week status-report task shows 100%+ for 20 weeks. Fix: open the task, add the person under resources with a realistic % (often 10–20%).

**Milestones take zero days (rules v1.3, Sep 2026).** A milestone marks the point when something becomes true; the work leading to it is a task. Name tasks as **verb + object** ("Review Inception Report") and milestones as **object + past participle** ("Inception Report Approved"). When a line is named like a milestone but spans days — e.g. *"Gate 1 – Task 1 Inception Report Review & Acceptance (MILESTONE - 1)"*, 10 days — **Propose fixes** no longer suggests "flag as milestone" (that squeezed the work into one day). It suggests a split: **Review Inception Report** (task) → **Approve Inception Report** (task, the approval window) → **Inception Report Approved** (milestone) → **Gate 1 Approved: proceed to <next step>** (milestone), inside the line's original dates. The new lines **replace** the original line in the same place — it does not become a summary task (a gate is not a phase). The original line becomes the first new line, so its incoming links stay; lines that waited on it now wait on the last one. Undo puts the original line back. The next step is the next phase when the plan has phases; otherwise the work that waits on the gate; otherwise the next line. It is never guessed from the gate's own name — a gate marked "GO-LIVE" is usually the sign-off *after* go-live. A new low-severity finding lists milestones whose names don't say what becomes true ("Acceptance", "Gate 1"). **Go-live is an event, not an approval** (Oct 2026): a line like *"Go-Live & Monitoring"* (5 days) is split into **Go-Live Complete** (milestone) followed by **Hypercare & Monitoring** (the 5 days of work).

**Linked tasks start after their predecessor.** When you add a task and give it a predecessor (in the task form, or several tasks at once), it is placed after that predecessor straight away, and anything waiting on it moves too, on working days. **History** now shows what a Schedule Review fix did: each fix in words, the tasks it added, and every date it moved, before → after.

**Built-in templates.** Every built-in template passes Kovarti's own Schedule Review (Oct 2026): no links on phases, every task leads somewhere, real sign-off milestones, and overlapping work starts a set number of working days after the work it follows (at most 10). For example, the **Web Application Development** template (Waterfall): links sit on tasks, every task leads somewhere, and there are sign-off milestones — Requirements Signed Off, Design Approved, UAT Signed Off, Go-Live Complete. Assign owners after creating the project.

When you apply fixes that add links between tasks, Kovarti also **re-flows the dates** so each task starts after the tasks it now depends on. Anything already finished, or with real start/finish dates recorded, stays exactly where it is. The panel tells you how many tasks moved and how much the project finish shifted, and warns you if a lot of the plan moved a long way, so you can undo if it is not what you expected.

**What the import keeps from your file:** Kovarti now preserves the structure your spreadsheet or MS Project file already has, so the review reflects real gaps rather than things lost on the way in. It links tasks from a **predecessors** column (or from MS Project links), marks **milestones** (a milestone column or a zero-duration row), captures an **imported baseline** when the file has baseline or actual dates, reads a duration column as **days** when the numbers match the calendar span, and skips **legend or note rows** and stray spreadsheet cell references. The import summary tells you how many links it made, whether a baseline was captured, and which rows it skipped.

The score bands are: 0–39 *Tracking sheet* (the schedule can report but not predict), 40–69 *Needs work*, 70–89 *Controllable*, 90–100 *Fit for control*. Some rules, such as float and buffer checks, only apply once tasks have predecessors; they are listed under **Unlocks when dependencies exist**.

**Download it as a Word document.** Click **Download** at the top of the review panel to
get the assessment as a `.docx` file you can attach to an email or a proposal. The
recipient needs no account and never visits a website — it is an ordinary attachment.

The document is written for somebody who has never seen Kovarti, so it is not the panel
printed to paper:

- It explains **what the assessment is** before giving the score — 28 checks drawn from
  recognised practice including the DCMA 14-point assessment, applied mechanically, with
  no judgement about the project or the team. A number on its own is easy to dismiss;
  the basis for it is the argument.
- The band becomes a **verdict in plain words** — for example, *"This is a list of work
  rather than a schedule. It records what is intended, but it cannot tell you the effect
  of a delay."*
- Findings read as **consequences**, not rule names.
- It states **what could not be assessed** and why, so the score is not mistaken for a
  clean bill of health on points it never examined.
- **Your organisation is named** as the author.

Two ways consultants use it: run it over a **prospect's own plan** and attach the result
to a proposal — an hour's work in place of days spent proving you are worth hiring; or
run it over **your own plan** and send the score to a sponsor who thinks the schedule
looks long, which moves the conversation off opinion.

---

## 26. Resource Management Page

The Resource Management page (`/resources`) provides a centralized view of resource utilization and capacity, as well as team management. Open it from **Resources** in the sidebar, under **Manage** (project managers, PMOs and executives).

The page has eight tabs: **Team**, **Team Planner** (only for people who can change things), **Workload Heatmap**, **Resource Histogram**, **Capacity Forecast**, **Trends**, **Calendar Templates** and **Requests**. Team Planner, Trends, Calendar Templates and Requests are described in their own sections; the others are below.

On the Workload Heatmap, Resource Histogram and Capacity Forecast tabs, pick a project with the **project selector** first. Summary cards show Total Resources, Over-allocated count, Average Utilization, and Estimated Cost (when people have hourly cost rates).

### Team

A table listing everyone on your company's people list, with name, role, capacity, cost rate and the projects they're on. Cost rates are pay information: only admins, PMO, project managers, finance officers and the company owner see them (as with the rate card); everyone else sees `--`. Guests see names only, without email addresses. From this tab you can:

- Click **Add person** to add someone (name, role, email, line manager, hours per week, cost rate, department, skills). Saving doesn't send an invite.
- Click **Add generic role** for work you haven't staffed yet (e.g. "Generic Developer").
- Click the **edit** icon on any row to update a person's details.
- Click the **delete** icon to remove a person (with confirmation).

**Who can do what:** project managers add and edit ordinary people. Only the **company owner (who works as PMO) or a PMO** can choose or change someone's **line manager**, change the email of someone who signs in to Kovarti, or remove someone who signs in (or their login). If you can't, the form explains why.

### Workload Heatmap

A table showing all resources with weekly utilization percentages rendered as colored cells. The legend under the table reads:

| Color | Utilization Range |
|-------|-------------------|
| Green | 80% or less (Under) — a week with nothing booked is a very faint green |
| Blue | 80%–100% (Optimal) |
| Amber | 100%–120% (Warning) |
| Red   | Above 120% (Critical) |

This page uses its own scale. A project's **Team** tab heatmap uses a different one (grey for nothing booked, then light green, green, yellow and red above 100%) — see [Workload Heatmap](#workload-heatmap) in chapter 8.

Each row displays the resource name, role, average utilization, total cost (for resources with hourly rates), and per-week cells. Hover over a weekly cell to see the allocated hours, capacity, utilization percentage, and cost for that week.

### Resource Histogram

An SVG bar chart per resource showing daily demand hours alongside an 8-hour capacity line. Over-allocated days appear as red bars. Below the chart, an over-allocation summary lists the count and details of over-allocated days.

### Capacity Forecast

An 8-week bottleneck predictions table with columns for resource, week, demand, capacity, and severity. This tab uses no AI. For AI ideas on rebalancing a project's work, the project's PM presses **Suggest how to rebalance** on that project's **Team** tab — AI runs only then.

---

## 26b. Resource Management Enhancements

The following nine capabilities extend the Resource Management page and team planning tools.

### Cost Rollup

Resources with an hourly cost rate (`$/hour`) automatically have costs calculated in the workload views:

- The **Workload Heatmap** shows a **Cost** column per resource with the total cost across the displayed weeks.
- Weekly cell tooltips include the cost for that specific week (allocated hours × hourly rate).
- The **Estimated Cost** summary card at the top of the page shows the aggregate cost across all resources.

Set a resource's cost rate in the resource edit form under **Cost Rate ($/hr)**, or choose **Use rate card** to cost them at their role's dated rate (see [Rate Card](#rate-card)).

### Assignment Conflict Detection

When assigning a resource to a task (via the assignments panel or quick-assign), the system checks for over-allocation. If the resource's total allocated hours across all overlapping assignments would exceed their weekly capacity, an advisory warning is returned:

> "Resource 'Jane Smith' would be allocated 56h/week against 40h capacity (140% utilization) during 2026-01-06 to 2026-03-31"

The assignment is still created — warnings are informational, not blocking. This helps project managers make informed decisions about temporary over-allocation.

### Skill Proficiency Levels

When adding or editing a resource, each skill now has a **proficiency level** from 1 (Junior) to 5 (Expert). Set the level using the dropdown next to each skill tag. If no level is set, the skill defaults to Mid (3).

Proficiency levels are used by the AI skill-match tool when recommending resources for tasks — a Senior-level skill match ranks higher than a Junior-level one, even if both have the same skill name.

### Cross-Project Workload View

The Workload Heatmap tab on the Resource Management page (`/resources`) now includes an **All Projects** option in the project selector dropdown. Selecting it shows each resource's combined demand across every project they are assigned to, making it easy to spot hidden cross-project over-allocation that would not appear when viewing a single project.

The underlying API endpoint is:
```
GET /api/v1/resources/workload
```
(no projectId required)

### Departments

Resources can be organized into departments (e.g., Engineering, Design, QA, Management, Operations, Marketing, Sales, Support):

1. When creating or editing a resource, select a **Department** from the dropdown.
2. On the Team tab of the Resource Management page, use the **Department** filter to view only a specific department.

Departments help large organizations navigate their resource pool without scrolling through everyone.

### Utilization Dashboard

A 12-week trend chart is available in the Resource Management page. It plots three lines per resource:

| Line | What it shows |
|------|---------------|
| **Planned** | Hours scheduled in task assignments |
| **Actual** | Hours logged by the resource via time entries |
| **Capacity** | Available hours per week from the resource's working schedule |

Use this chart to identify recurring patterns — for example, a resource who consistently logs more hours than planned may be under-estimated, or one whose actual hours are far below capacity may be idle.

### Gantt Quick-Assign

The Gantt chart includes a toggleable **Resource** column that enables inline resource assignment:

1. **Enable the column:** Open the column picker in the Gantt toolbar and toggle **Resource** on.
2. **View assignments:** Each task row shows resource chips (initials) for currently assigned resources.
3. **Add a resource:** Click the **"+"** button in the Resource cell. A searchable dropdown appears listing all available resources (excluding already-assigned ones). Select a resource to assign it instantly.
4. **Remove a resource:** Hover over a resource chip and click the **"×"** that appears.

Assignments use the task's existing start and end dates. An over-allocation warning appears if the assignment would exceed the resource's weekly capacity, but the assignment is still created (advisory, not blocking).

### Calendar Templates

Standard 5-day/8-hour schedules do not fit every team. Calendar templates let you define custom working weeks:

- **Built-in templates:** Standard 5×8, Compressed 4×10, Rotating 6×6.
- **Custom templates:** Define which days are working days and how many hours per day.

To manage templates, go to the **Calendar Templates** tab on the Resource Management page (`/resources`). To assign a template to a resource, open the resource's edit form and select a template from the **Working Schedule** dropdown.

When a resource has a template assigned, all capacity and workload calculations use the template's effective weekly hours rather than the flat capacity value.

### Project Allocation Column

The Team tab on the Resource Management page now shows a **Project Allocation** column for each resource. Each project the resource is assigned to appears as a compact chip with the project name and total allocated hours. A summary line below the chips shows total hours vs weekly capacity (e.g., "32h / 40h/wk") — green when within capacity, red when over-allocated. Use this column to quickly spot which resources are spread across too many projects.

### MPP-Style Resource Usage (Project Detail — Team Tab)

Inside a project's **Team tab**, resource rows are now expandable. Click any resource to see a per-task breakdown: task name, allocated hours, allocation %, role, start/end dates, and status. The collapsed header shows total hours and overall utilization for that resource on the project — useful for reviewing workload without leaving the project detail page.

### Timesheet Integration (Actual vs. Planned)

If a resource's profile is linked to a user account (via the **Linked User** field in the resource edit form), the workload views automatically show actual hours from that user's time entries:

- The Workload Heatmap displays an **Actual** row beneath the Planned row for each week.
- Cell color indicates variance:
  - **Green** — Actual hours are at or below planned.
  - **Amber** — Actual hours are 10–25% above planned.
  - **Red** — Actual hours are more than 25% above planned.
- The Utilization Dashboard's **Actual** series is populated from real time-log data rather than estimates.

To link a resource to a user, open the resource edit form and select the user from the **Linked User** dropdown. Only users in your organization appear in the list.

---

## 27. EVM Dashboard Page

The EVM Dashboard (`/evm`) provides a comprehensive earned value management view. Access it from **EVM Dashboard** in the sidebar, under **Insights**.

> **Trial plan:** On the free trial the EVM Dashboard uses your real project budgets, costs and progress. Only if the chosen project has no tasks yet do you see example figures, marked with an amber note "Example — not your project's data".

1. Select a project from the **project selector** dropdown.
2. Read the **Narrative Summary** at the top of the page — a plain-English paragraph describing overall health: "The project is X% complete with Y% of budget spent. It is [schedule status] and [cost status]. [Forecast sentence]." An **On Track / Needs Attention / At Risk** badge appears alongside it, and a **% Complete vs % Spent comparison bar** gives a quick visual: the blue segment shows how much work is done, and the green (or red, if spend exceeds completion) segment shows how much budget has been used. The percentages and status labels in this narrative are guaranteed to match the KPI cards because they are pre-computed server-side from the same EVM data and passed to the AI as verified facts — the AI writes prose around those numbers rather than deriving them independently.
3. Review the **KPI cards** (8-card grid): CPI, SPI, CV, SV, EV, PV, AC, and BAC. Values are color-coded green when healthy and red when critical.
   - **CV (Cost Variance)** shows EV − AC. Positive means under budget; negative means over budget.
   - **SV (Schedule Variance)** shows EV − PV. Positive means ahead of schedule; negative means behind.
   - **CPI and SPI cards** each display a **week-over-week delta** next to the main value (e.g., "+0.03" in green or "−0.05" in red) so you can see at a glance whether performance is trending better or worse than last week.
4. Hover over any KPI card to see a **tooltip** with the metric's plain-English meaning, the formula with your project's actual values filled in, health-band thresholds, and actionable guidance.
5. Review the **forecast cards**: EAC, ETC, VAC, and TCPI. Cards show red warning borders when thresholds are exceeded.
6. The **CPI/SPI Trend chart** plots CPI (blue line) and SPI (green line) over time with a 1.0 baseline reference and labeled axes.
7. The **Early Warnings** panel displays color-coded alerts:
   - **Red** — Critical issues requiring immediate attention.
   - **Amber** — Warnings to watch.
   - **Blue** — Informational notices.
8. The **Forecast Comparison** table shows multiple forecasting methods with their EAC values and variance from BAC.
9. When AI is enabled, the **AI Predictions** section displays:
   - AI-adjusted EAC with confidence range (low/high).
   - Overrun probability percentage.
   - Trend direction (improving, stable, or deteriorating).
   - Narrative summary in plain language.
   - Corrective actions with priority badges. The AI analyzes your actual tasks — identifying the worst cost overruns, behind-schedule work, high burn-rate tasks, and blocked tasks — and produces specific actions that name the tasks and figures involved, rather than generic advice.

   > **Note:** AI Predictions are included in the free trial (they use its AI tokens). They aren't shown with the example figures for a project that has no tasks.

10. The **CPI and SPI cards** include **semicircular gauge dials** with a needle indicating the current value on a 0–2.0 scale. The gauge bands are color-coded: red (0–0.9), amber (0.9–1.0), and green (1.0+), giving you an instant visual read on cost and schedule health.
11. Above the Forecast Comparison table, a **Forecast Comparison Bar Chart** displays each EAC forecasting method as a horizontal bar. A dashed vertical line marks the BAC reference. Bars that extend past BAC appear in red; bars under BAC appear in green.
12. The **S-Curve Chart** (cumulative PV, EV, and AC over time) is now displayed on the EVM Dashboard in addition to the Project Detail page, so you can review the full earned value curve without leaving the dashboard.
13. Click the **Export PDF** button in the dashboard header to download the entire EVM dashboard — including narrative, KPIs with gauges, S-curve, trend chart, warnings, forecast comparison, and AI predictions — as an A3 landscape PDF. The PDF is always in the light look, ready to send or print: if you work in dark mode the screen turns light for a moment while the PDF is made, then goes back.
14. Use the **What-If Scenario Simulator** (collapsible section) to explore budget and performance scenarios. Drag the **Target CPI** slider (0.5–1.5) and **Budget Adjustment** slider (±30–50% of BAC) to see EAC, ETC, VAC, and TCPI recalculated in real-time. Current and simulated values are shown side by side with color-coded deltas. Click **Reset to actuals** to restore original values. No data is saved — this is purely exploratory.
15. The **Variance Breakdown (Pareto)** section shows which tasks contribute most to cost variance. A horizontal bar chart displays the top 10 tasks by absolute cost variance — green bars for tasks under budget, red for over budget, centered on zero. Below the chart, a compact table lists each task's name, budget, actual cost, CV (cost variance), SV (schedule variance), and progress %.
16. The **Earned Schedule (ES) Metrics** panel displays time-based schedule performance computed from the S-curve data: ES (earned schedule in weeks), AT (actual time elapsed), SV(t) = ES − AT (schedule variance in time units), and SPI(t) = ES / AT (schedule performance index in time). A plain-English interpretation explains what the numbers mean. Unlike dollar-based SV which converges to zero near project end, SV(t) remains meaningful throughout the project lifecycle.
17. The **TCPI Dual Target Analysis** compares the TCPI needed to finish on the original budget (BAC) vs the current forecast (EAC), displayed side by side. Values are color-coded: green (<1.05 — achievable), amber (1.05–1.2 — challenging), red (>1.2 — very difficult). When the BAC-based TCPI is unrealistic but the EAC-based TCPI is achievable, an amber callout suggests considering a rebaseline.

---

## 28. Notifications Center Page

### Who is told when a RAID item changes

Following PMI practice (the PM is accountable for the RAID log; each item's owner keeps it current; escalations follow agreed thresholds; the wider team gets a regular digest rather than a ping per edit):
- **The project's Manager/Owner** is notified of every meaningful change — status, severity (up or down), due date, owner, mitigation or response plan, probability, impact, title, description, trigger. One notification per change, saying exactly what changed ("due date 3 Oct → 10 Oct").
- **The item's owner** is notified when someone else changes their item, and when an item is assigned to them.
- **The whole team** sees RAID items escalated to High/Critical or closed in the last 24 hours in each project's block of the **Morning Briefing**.
- **Owners without a login** (a subcontractor recorded as a resource) are emailed when an item is assigned to them or escalated, if the resource has an email address.
- Nobody is notified about their own change. Escalations to High/Critical are also emailed to people who have email notifications on.

### Escalating to the project sponsor (October 2026)

Each project can name its **sponsor** — the person who signs off budget and scope. The project's Manager/Owner sets it in **Edit project → Sponsor**: anyone in your company with a login, or a person from your Resources list who has no login but has an email address. A sponsor with a login is added to the project as a **Viewer**, so they can read what you escalate; they never change anything.

**Nothing reaches the sponsor by itself — the PM is in total control:**
- When a risk or issue is logged as **Critical**, or raised to Critical, the item shows the PM a prompt: *"This is now Critical. Does the sponsor need to know or decide?"* with **Escalate to sponsor…** and **Not now**. *Not now* hides the prompt for that item.
- **Escalate to sponsor…** asks for a short note (what you need from them), then **Send to sponsor**. A sponsor with a login gets a notification and an email with a link to the item; one without a login gets the email. Your note is added to the item's updates.
- The PM can escalate any RAID item, at any severity, from the item's details. Escalated items show an **Escalated to sponsor** tag (with the date) to everyone on the project.
- No sponsor set? The button says where to set one. Team members and viewers never see the prompt or the button.

### More room on the project page

The four summary cards (Progress, Budget, Timeline, Risks) always show on a project's **Overview** tab. On every other tab (Schedule, Team, Risks & Issues and so on) they shrink to one line under the project name, for example **9% done | $0K of $25K | 148 days left | 11 risks open · 1 critical**, so the work area starts higher. Click a figure to open Overview. Click **Show details** to bring the cards back on those tabs too, and **Hide details** to fold them away again; Kovarti remembers your choice in this browser. On the Schedule tab the quick filters (Due, Late, Behind plan…) and the task counts now share one row.

**AI Reschedule limit.** Each reschedule proposal is a paid AI call, so you can ask for 10 an hour. If you reach it the panel says so and tells you to try again later; the proposals you already have stay open.

**What the AI looks at.** The AI is given the late tasks and every task that follows them, plus the dates of the tasks those wait for. Tasks that are not late and do not follow a late task are left alone, and phases are never moved by hand (they follow their tasks). This keeps the answer quick on larger plans.

**If the AI cannot answer.** When the AI runs out of room, is unavailable, or you have used your AI allowance, Generate proposal still gives you a proposal: the standard calculation (late tasks and the tasks that follow them move out by the delay), and the explanation at the top says why the AI was not used. The same happens, without the wait, when more than 200 tasks would have to move: that is too many for the AI to work through in one go.

### Schedule History and Undo

**History** (in the **Plan tools** menu on the schedule toolbar, with Working calendar and AI Reschedule) is a **record** of every change made to **many tasks at once** in the last 30 days, newest first: linking several tasks (and any dates that pushed), editing or changing the status of several tasks, creating several tasks, **deleting tasks** with the Delete key or the selection bar in Table or Gantt (one or many — with the Delete key, the selection bar, the Gantt right-click menu, the **Delete** button in a task's own edit form, or by Claude), **importing a plan** (CSV, Excel, MS Project XML or a document), applying Schedule Review fixes, accepting an AI Reschedule, working-calendar changes that moved tasks, and **re-dating a task that pushed the tasks after it** (one line with the task's new dates and every task pushed). A bulk edit that sets a predecessor (for example through Claude) makes a real link — it **replaces** the task's existing predecessors — pushes what follows if needed, and its Undo puts the old links and dates back. A bulk edit of only the **link type** (for example Finish-to-Start → Start-to-Start) changes the type of **all** the task's predecessor links, and its Undo puts the old types back. Each entry says who — **You**, a colleague, or **Claude (for you)** — when, and **what it did, before → after**, for example "Build Sprint 1: start 12 Oct → 19 Oct". (Changes made before October 2026 show only their one-line summary.)

**Undo — the most recent change only.** The newest change has an **Undo** button until anything else in the plan changes; then it becomes part of the record like the rest. Older changes cannot be undone: a plan is connected, and rewinding an old change while later work built on it stays would leave a plan nobody can explain. To reverse an older change, make the change again by hand — History shows exactly what it was. For a big rewind, compare against a baseline. The same rule applies to the Undo in the Schedule Review panel. Undone changes stay in the list, crossed out, with who undid them. Viewers can read History but not undo.

**Ctrl+Z goes through History too (9 October 2026).** Undoing a new predecessor that pushed tasks, or a **Link selected tasks**, with Ctrl+Z or the toolbar Undo now uses the same History entry — so it follows the same rule (newest change only, nothing changed since) and puts back the old links, the old dates and the booked hours together. It used to send the old dates straight back, which could overwrite a colleague's later edits and left the History entry as if nothing had been undone. Undo also puts **hours bookings** back on exactly the days they had. Saving a **baseline** or approving a **timesheet** (hours and cost only — on the tasks and on the summary tasks above them) is not a plan edit and no longer stops the newest change from being undone; a timesheet that changes a task's % or status still does. If History refuses an undo (the plan changed since), Ctrl+Z now says why instead of doing nothing; an edit that changed predecessors **and** other fields is undone as an ordinary edit back. After an undo the task's predecessor column shows the restored links (a removed first predecessor no longer lingers).

**Undoing a delete** (October 2026) puts the tasks back exactly as they were — same tasks, not copies — so everything that pointed at them reconnects: their links, booked hours, people, comments and activity, and also logged time, checklists, attachments and baseline rows. A link comes back only if the task at its other end still exists; booked hours and people only if that person is still in the company. The History line lists each deleted task with its dates and what went with it ("3 links, 2 bookings removed with them"). **Ctrl+Z** right after a delete uses the same Undo. A delete so large that its copy would be over 5 MB is still recorded but says it can't be undone. Deleting a **summary task** (a heading) removes only the heading: its tasks stay in the plan and move up a level; Undo puts the heading back over them.

**Undoing an import** (October 2026) takes out everything the import added: its tasks (with their links and booked hours), the "Imported baseline" if it saved one, and any people it created for names it didn't recognise — unless someone has since put them on other work or edited them, in which case they stay. The line says "Imported 42 tasks from plan.xlsx" and lists what was added. As always, only while the import is the newest change and nothing in the plan has changed since — deleting a task counts as a change.

**Clicking a notification takes you to what it is about** (September 2026) — in the bell, on the Notifications page, in the dashboard feeds, and from the **View Details** button in notification emails: a task notification opens its schedule on that row, highlighted; a RAID item opens the project's Risks & Issues tab; a change request its Changes tab; a Schedule Review alert the schedule; a budget (EVM) alert Insights → Performance; time alerts the Time tab or your Timesheet; meeting items the Meetings page; agent proposals the AI Proposals page; resource requests the Resources page. (Before this, only agent proposals could be clicked, and email buttons led to "page not found".)

The full-page Notifications Center is available at `/notifications`. Access it from the sidebar ("Notifications" under Personal) or by clicking "View all alerts" in the notification bell dropdown.

### Severity Summary Cards

At the top of the page, four clickable cards show counts for **Critical**, **High**, **Medium**, and **Low** notifications. Click any card to filter the list to only that severity level.

### Filtering

Use the filter panel to narrow the notification list:

- **Type** -- Filter by notification type: Risk, Budget, Schedule, Resource, and others.
- **Severity** -- Filter by severity level (or click a summary card above).

### Notification List

Each notification entry displays:

- A **severity color bar** on the left edge (red for critical, orange for high, yellow for medium, blue for low).
- A **type icon** matching the notification category.
- The **title** and **message** body.
- **Time ago** (e.g., "2 hours ago").
- **Type label** and **project name**.

### Managing Notifications

- Click the **mark read** button on any individual notification to dismiss it. The read state is saved to the server so it persists across page refreshes and sessions.
- Click **"Mark all read"** at the top of the list to mark all notifications as read at once.
- Click **"Load More"** at the bottom of the list to fetch additional notifications. The list loads in pages so the initial view stays fast even on accounts with many notifications.

### Browser Push Notifications

Receive native browser notifications even when the PM Assistant tab is closed.

#### Enabling Push Notifications

1. Go to **Settings > Notifications**.
2. Under **Browser Notifications**, toggle "Enable push notifications" on.
3. Accept the browser permission prompt when it appears.

#### How It Works

- Notifications appear as native browser popups with the Kovarti icon.
- Click a notification to open the app and navigate directly to the relevant item (task, project, etc.).
- Push notifications are sent alongside in-app and email notifications — they follow the same category preferences.
- Each device has its own subscription. Enable push on each browser/device you use.

#### Troubleshooting

- If the toggle is grayed out, your browser may have blocked notifications. Check your browser's site settings to allow notifications for this site.
- Push notifications require a service worker, which is registered automatically when you first visit the app.

---

## 29. Dashboard Widget Customization

The unified dashboard supports toggling widget sections on/off and drag-and-drop reordering:

1. Click **Customize** in the dashboard header to toggle widgets on/off.
2. **Drag to reorder** — hover over any widget to reveal a grip handle on the left, then drag it to a new position.
3. Click **"Reset to Default Layout"** at the bottom of the Customize dropdown to restore the default widget order, visibility, and scope.
4. Your preferences (enabled widgets, order, and scope) are saved to the server automatically and sync across devices. Changes appear instantly via localStorage cache.

Available sections: Morning Briefing, KPI Tiles, Portfolio Intelligence, Projects Table, Issues Trend, Sprint Velocity, Milestones, Budget Watch, Activity Feed, Standup Summary.

**Morning Briefing** is the top widget. It is organised **by project**, so each client's work is shown separately instead of mixed together (September 2026).

A switch at the top chooses the view:
- **All projects** (the default) — every project on one page. Projects that need you come first, each in its own block with its late, blocked, risk, approval and due-this-week items. Projects with nothing waiting are listed at the bottom, one line each, with their next milestone.
- **One project at a time** — a list of your projects on the left (a row of tabs on a phone) and one project's detail on the right, so there is nothing to scroll. The list never hides a project: each shows a coloured dot (red = needs you today, amber = something waiting, green = on track) and its counts, e.g. "3 late · 3 blocked". Each morning it opens on the project that needs you most. Use the arrow keys to move through the list.

The app remembers which view you chose. Your unread notification count sits in the bar next to the switch.

**Two parts per project (September 2026).** Each project is split so you can tell at a glance what to *chase* from what to *do*:
- **Team — needs follow-up** (only on projects where you are Manager or Owner): late, blocked, **stalled** (in progress for over a week with nothing recorded), risks and issues, **waiting for your approval** (change requests and the agents' proposals), and due this week — whoever owns them, with the **owner's name** on each task. **"No owner"** is shown in amber: nobody can be held to it.
- **Yours to do** (everyone): your own tasks that are late, blocked or due in the **next 2 weeks**, and the RAID items you own. When nothing is due soon it shows your **next** task and a link to all of your tasks in that project (the schedule's "My tasks" filter). Something that is yours appears only here, never in both parts.

A team member (or a Manager on some other project) only sees "Yours to do". The project list shows both counts, e.g. "3 late · 2 yours".

Each team part has up to six sections, each with a count — **Late**, **Blocked** (with what the task is waiting on), **Risks, issues & actions** (new high/critical risks, open issues, overdue RAID actions — meeting actions included; each opens the project's RAID log), **Waiting for your approval** (change requests; hidden for viewers) and **Due this week** (tasks and milestones, with the real date). An empty section says "None". Counts are true totals: when a section has more than fits, **See all N →** opens the full list (late and due-soon open the schedule already filtered).

**Clicking a task opens its schedule scrolled to that row, highlighted in amber.** It opens the right schedule when the project has several, switches to the Gantt if you were on a view without rows (Kanban, Calendar…), expands a collapsed phase that hides the task, and clears any filter or search that hides it (a note says so). The highlight fades after a few seconds. If the task has since been deleted, a note says so instead.

Every item shows the full name with a coloured tag ("12 days late", "Blocked", "Due Tue, Sep 29"), then the row number and — for admins, PMs and executives — the owner. The widget flashes amber on your first daily visit (24h cooldown) and is collapsible.

Opt-in sections (disabled by default): Sprint Snapshot, Goals Progress, Team Workload, Change Requests.

### Change Requests Widget

The **Change Requests** widget (opt-in via Customize) provides an at-a-glance summary of change request activity across your projects:

- **Status summary** — Colored badges showing pending, approved, and rejected counts
- **Top 5 pending CRs** — Lists the most urgent pending change requests with project name and how many days each has been waiting
- **Drill-down link** — Click to navigate to the full change request view for details and actions

---

## 30. Dashboard & Projects

The Dashboard and Projects pages provide a lean, action-oriented project management experience.

### Dashboard (`/dashboard`)

Access via the sidebar under **Work → Dashboard**.

- **Scope Toggle** — Switch between "My Projects" and "All Projects" to control which data is displayed.
- **KPI Tiles** — 6 tiles showing Portfolio Health, Overdue Tasks, Open Risks, At-Risk Projects, Budget Variance, and Budget Utilization. Each has a colored status dot and click-through to drill-in pages. Health and Overdue tiles show 7-day trend arrows: green up arrow (improving), red down arrow (declining), or gray dash (stable).

#### Understanding Portfolio Health

Portfolio Health is a score from 0 to 100 that tells you how well your projects are going overall. It looks at three things for each active project:

  1. **Schedule progress (40% of the score)** — Are tasks getting done? A project at 60% complete scores better than one at 10%.
  2. **Budget (30% of the score)** — Are you spending within budget? High budget usage pulls the score down.
  3. **Overall status (30% of the score)** — Is the project active and moving, on hold, or cancelled? Active projects score highest.

Each project gets its own score, then they are averaged together to produce the portfolio-wide number. The result tells you:

  - **75--100 = Good** — Projects are on track.
  - **50--74 = Fair** — Some things need attention.
  - **Below 50 = At Risk** — Significant problems that need action.

Projects still in **planning** status are excluded. Until a project is active with real work happening, there is nothing meaningful to measure.

The **Open Risks** tile next to Portfolio Health counts how many active projects scored below 75. If you see "2 Open Risks," it means two projects are showing signs of trouble — either behind schedule, over budget, or both.

- **KPI Drill-In Pages** — Click any KPI tile to open a detailed drill-in page. Each page includes summary stat cards at the top (e.g., average health, total overdue, critical count), a sortable data table, and type-specific enrichments: Health and Overdue pages show a trend badge (improving/declining/stable); Health and Risks pages show a color-coded distribution bar; the Health table adds Schedule, Budget, and Risk sub-score columns with 30-day sparkline trends.
- **Portfolio Intelligence** — AI-generated health ring, risk chips, budget status, and key insights. Supports dark mode.
- **AI Suggestions** *(removed September 2026)* — it repeated other parts of the dashboard. Agent proposals now appear under their project in the Morning Briefing ("Waiting for your approval"), urgent notifications are on the bell, and project health is the red/amber/green dot on each project.
- **Projects Table** — Sortable table; clicking a row navigates to the project detail view (`/project/:id`).
- **Customize** — Toggle widgets on/off, drag-and-drop to reorder, and "Reset to Default Layout" to restore defaults. Preferences sync across devices. Opt-in widgets (Sprint Snapshot, Goals Progress, Team Workload) are available but disabled by default.

### Projects (`/projects`)

Access via the sidebar under **Work → Projects**.

- **Filter Bar** — Search by name, filter by health band and status.
- **AI Portfolio Insights** — 3 insight tiles pulled from analytics summary, enriched with 7-day trend context (e.g., "Up from last week", "Completion rate is trending up").
- **Project Cards** — Grid of cards with health-based left borders, status/priority chips, and progress meters. Clicking a card navigates to `/project/:id` with full Gantt/Kanban/Calendar/EVM detail.
- **New Project** — Create from template via the template picker.

- **Left Panel** — Tabbed view: Tasks, Risks, Issues, Milestones, RAID, Documents. Each tab shows a filterable list with inline Add buttons.
- **Right Rail** — Sticky panel with Project Health ring (schedule/budget/risk sub-scores), AI Assistant card, and Activity Feed.

---

## 31. RAID Log

The RAID Log is a project-level register for Risks, Actions, Issues, Decisions, Assumptions, and Dependencies. Access it from the **RAID** tab on any project detail page (or via the RAID tab in the PM Project Detail view).

### Creating Records

The RAID log header contains six **Add** buttons, one per type:

- **+ Risk** — Opens the Risk form. Fill in title, description, severity (low / medium / high / critical), probability, impact, owner, and optional mitigation plan. Click **Save** to create. The record is assigned the next `R-NNN` ID automatically. When editing an existing risk, three fields offer a **"Suggest with AI"** button: **Mitigation Plan** (preventive strategies), **Trigger Condition** (early warning signs), and **Response Plan** (contingency actions). Click the button to have AI generate suggestions based on your organisation's lessons-learned knowledge base.
- **+ Issue** — Opens the Issue form. Issues have their own fields distinct from risks: title, description, severity, category, owner, root cause ("Why did this happen?"), impact assessment, workaround ("Temporary fix"), resolution plan ("Permanent fix"), and target resolution date. Trigger Condition, Mitigation Plan, and Response Plan are **risk-only** fields and do not appear on the issue form. Probability is not shown since the issue has already occurred. Assigned an `I-NNN` ID.
- **+ Action** — Opens the Action form. Fill in title, description, owner, due date, and action type (Follow-Up / Decision Required / Information Only / Escalation / Financial / Functional / Technical / Operational / Legal). Assigned an `A-NNN` ID.
- **+ Decision** — Opens the Decision form. Fill in title, description, decided by, rationale, decision date, alternatives considered, **Forum** (the meeting or governance body where the decision was made), and **Source Meeting** (link to a specific meeting record). Assigned a `D-NNN` ID.
- **+ Assumption** — Opens the Assumption form (teal accent, `AS-NNN` IDs). Fill in title, description, severity, owner, and assumption-specific fields: **Validation Plan** (how and when the assumption will be verified), **Target Validation Date**, and **Severity if Invalid** (consequence severity if the assumption proves false). Assigned an `AS-NNN` ID.
- **+ Dependency** — Opens the Dependency form (cyan accent, `DP-NNN` IDs). Fill in title, description, severity, owner, and dependency-specific fields: **Dependent Entity** (the team, system, or external party this project depends on) and **Required By Date** (the latest date the dependency must be resolved). Assigned a `DP-NNN` ID.

All forms include a **Source** field (Manual / AI Scan / Agent / Import) that is set automatically when records are created by the AI Scan or an agent.

**Owner is required for risks, issues and actions (October 2026).** A new one can't be saved without an owner — pick a project member or type a name; the form says "Choose an owner. Every risk, issue and action needs someone responsible for it." Items made without the form — an import, a template's starter items, the AI risk scan, meeting minutes sent to RAID, standup blockers, automations, or Claude through a connection — are owned by the project's PM (or, when none is set, whoever created the project) until they hand them on (no "assigned to you" note; the PM is told about new items anyway). Decisions, assumptions and dependencies keep owner optional.

**Owner field:** The Owner field accepts any project member. If a name is typed that does not match an existing project member, it is saved as a free-text fallback so external contacts or names not yet in the system can still be recorded.

### Importing from CSV/Excel

Click the **Import** button in the RAID toolbar to bulk-load items from a CSV or Excel file.

1. **Upload a file** — click **Choose file**, or drag an Excel (`.xlsx`, `.xls`, `.xlsb`) or comma-separated text (`.csv`, `.txt`) file onto the box. Excel files (`.xlsx`, `.xls`, `.xlsb`) can be up to **25 MB** and text files (`.csv`, `.txt`) up to **10 MB** (October 2026 — a workbook with formatting, pictures or extra tabs is big while its RAID rows are small). You can also paste CSV text directly. If the file can't be used (wrong type, too big, unreadable), the reason shows right under the box; you can pick the same file again after fixing it.
2. **Map columns** — the column mapper automatically matches source columns to RAID fields (Type, Title, Description, Severity, Status, Owner, etc.) using alias matching, fuzzy matching, and AI suggestions. Adjust any mappings manually if needed.
3. **Preview** — check the first 10 rows to verify the mapping looks correct.
4. **Import** — click the Import button. The server normalises values (e.g., "High" → high, "R" → risk, "In Progress" → in_progress) and matches Owner names to project members. If an owner name does not match a project member it is saved as a free-text fallback. Dates in any common format (DD-Mon-YYYY, MM/DD/YYYY, YYYY-MM-DD, etc.) are automatically parsed. If the spreadsheet has no "Title" column but has a description column (e.g., "Risk Description"), the description is used as the title.
5. **Review results** — a summary shows how many items were created and any rows that failed with reasons.

**Multi-tab Excel import:** If the uploaded `.xlsx` or `.xls` file contains multiple sheets, the importer automatically detects any sheet whose name matches a RAID type keyword (Risks, Issues, Actions, Decisions, Assumptions, Dependencies) and processes each one. The type is set automatically from the sheet name, so a column mapping for Type is not required. A per-sheet result summary is shown after import so you can see how many items were created from each tab.

Imported items are tagged with **source: Import** and appear in the RAID log immediately. Up to **1,000 rows** go in one import (each sheet counts on its own in Import All Sheets). What counts is the sheet being imported, not the file: if one sheet is too big to send (about 2 million characters of text), the importer says *"This register is too big to import at once — split it or import one sheet at a time"*; over 1,000 rows it says how many rows the sheet has. Either way nothing is created. The project's other managers get **one** notice for the whole import ("120 RAID items imported into …"), and each project member named as an owner gets one ("5 RAID items assigned to you") — not one per row.

**All team members** can raise RAID items — open identification of risks, issues, actions, assumptions, dependencies, and decisions is encouraged per PMI/PRINCE2 governance best practice.

> **Viewer accounts:** Viewers cannot create, cancel, or reverse RAID items. However, if a viewer is listed as the **assigned owner** of a RAID item, they can update its status, edit its fields, post updates, and edit or delete their own updates on that item. This lets external stakeholders (e.g., a vendor who owns a risk) manage their assigned items without needing a paid seat.

### Triage Workflow

Items raised by non-PM roles (team members, QA, testers, DevOps, BAs) are created with status **Proposed** and require PM review before becoming active. Items raised by PMs, admins, scrum masters, risk managers, or PMO bypass triage and go straight to **Open**.

When a Proposed item is created, all project managers and owners receive a notification: *"New [Type] requires triage: [Title]"*. The PM reviews the item and either:

- **Promotes** it to `open` (or the appropriate starting status for its type)
- **Cancels** it with a reason if it is not valid

This keeps the active register curated while ensuring that threats identified by any team member are captured and reviewed.

### Views

The RAID tab supports three view modes, toggled from the toolbar:

- **Table view** (default) — Sortable grid with columns for checkbox, ID, Title, Type, Severity, Status, Owner, Score, and Date. Click any column header to sort ascending or descending. Click a **status badge** directly in the table to change it inline — a dropdown appears with the valid statuses for that record type, without needing to open the detail panel. Due date warnings appear as overdue/due-soon badges next to action and issue titles. On mobile, the table automatically renders as responsive cards.
- **Board view** — Kanban-style columns grouped by status. Drag cards between columns to change status. Each card shows the record ID, type indicator, severity badge, title, owner, and due warning. Only columns with items are shown.
- **Risk Matrix** — A 5×5 probability × impact heatmap for risk-type items. Cells are colour-coded from green (low risk score) to red (critical). Each cell shows the count of risks; click a cell to view details.

### Bulk Actions

Use checkboxes to select multiple RAID items, then use the sticky bulk action bar to:

- **Set Status** — Change the status of all selected items at once.
- **Set Severity** — Change the severity of all selected items at once.
- Click **Clear** to deselect all.

### Sections

Above the list, the log is split into sections, each with its count: **Needs attention · Risks · Issues · Actions · Decisions · Assumptions · Dependencies · All** (Dependencies shows once the project has one).

**Needs attention** gathers, across every type, what to look at now — each item says why:
- a risk that has been **triggered**, or a high/critical risk with **no response plan** (no mitigation and no response strategy);
- an open **high or critical issue**;
- an **overdue** action;
- a decision **waiting** to be made;
- an assumption **not confirmed yet**, or due to be confirmed within a week;
- a dependency **at risk** or past its needed-by date.

Finished items (closed, mitigated, resolved, completed, decided, validated, deferred…) never appear there. The tab opens on Needs attention when something needs it, otherwise on All.

### Searching and Filtering

A collapsible filter panel in the toolbar provides:

- **Search box** — Filters records by title or description as you type.
- **Filter toggle** — Click the Filter button to reveal/hide filter dropdowns. A badge shows how many filters are active.
- **Status** dropdown — Filter by a specific status.
- **Severity** dropdown — Filter to a specific severity level.
- **Source** dropdown — Filter by how the record was created (manual, ai_scan, agent, import).
- **Clear all** — Resets all filters at once. Item count displayed.

Filters combine — you can, for example, show only open critical Risks created by AI Scan.

### Stats Row

At the top of the RAID log, a stats bar shows at-a-glance counts:

- **Open Risks** — Risks in `open` or `monitoring` status.
- **Open Issues** — Issues in `open` or `in_progress` status.
- **Open Actions** — Actions in `open`, `in_progress`, or `deferred` status.
- **Pending Decisions** — Decisions in `pending_decision` status.
- **Open Assumptions** — Assumptions in `open` or `unvalidated` status.
- **Open Dependencies** — Dependencies in `open` or `at_risk` status.
- **Critical** — All items with critical severity.
- **Severity distribution** — A horizontal stacked bar chart showing the breakdown of critical/high/medium/low items with colour legend.

These counts update immediately whenever a record is created, updated, or cancelled.

### Tab Badge

The RAID tab header shows a count badge with the total number of open items (open risks + open issues + open actions + pending decisions + open assumptions + open dependencies), providing at-a-glance visibility without clicking into the tab.

### Slide-Out Detail Panel

Click any row in the RAID table to open the detail panel on the right side of the screen without leaving the page. The panel shows:

- The record's full header: sequential ID (e.g., `R-007`), type badge, current status pill, and severity chip.
- All fields for that record type, editable inline for users with the appropriate role.
- An **Updates** section — for team communication. Each update shows the author name, relative timestamp, and text. You can delete your own updates.
- An **Activity** section — a read-only audit trail showing every status change, field edit, cancel/reverse action, and update added/deleted event. Each entry shows the actor name, relative timestamp, and a description of what changed.

Close the panel by clicking outside it or pressing **Escape**.

### Providing Updates

At the bottom of the detail panel, type your update in the input box and press **Enter** or click the send button. The update appears immediately in the Updates section with your name and the current timestamp. An "Update added" entry is also logged in the Activity section for audit purposes.

To delete an update you posted, click the trash icon next to it. An "Update deleted" audit entry is logged automatically.

### Notifications

RAID items generate notifications to keep the team informed:

| Event | Who is notified |
|-------|-----------------|
| Owner assigned or reassigned | The new owner |
| Status changed | Owner + project managers (excluding the person who made the change) |
| Update posted | Owner + project managers (excluding the poster) |
| Severity escalated to high/critical | Project managers |
| New item created (triage) | Project managers |

Notifications appear in the bell icon at the top of the page and link directly to the RAID item.

### Cancelling a Record

To cancel a record (instead of deleting it — RAID records are never deleted):

1. Open the detail panel for the record.
2. Click **Cancel Record**.
3. Enter a mandatory cancellation reason in the prompt.
4. Confirm. The record status changes to `cancelled` and the reason is logged in the activity timeline.

Cancelled records remain visible in the log and can be found by filtering Status = cancelled. The sequential ID is not reused.

### Reversing a Decision (project Manager or Owner, and PMO)

If a Decision needs to be formally reversed:

1. Open the detail panel for the Decision record.
2. Click **Reverse** (shown to the project's Manager or Owner and to PMOs; others don't see the Cancel and Reverse buttons).
3. Enter a mandatory reason for the reversal.
4. Confirm. Status changes to `reversed` and the reason is logged in the timeline.

Reversal is a formal governance action and cannot be undone through the UI.

### AI Scan

The **AI Scan** button in the RAID toolbar triggers a project-scoped analysis:

1. Click **AI Scan**.
2. The AI reads the current schedule, task statuses, overdue items, budget data, and existing RAID entries.
3. A preview panel shows suggested new Risks and Issues with titles, descriptions, and severity assessments.
4. Check the records you want to import and click **Import Selected**.
5. Selected records are created in the RAID log tagged as `source: ai_scan`.

AI Scan does not overwrite or modify existing records — it only proposes new ones.

### One reporting period per task (Oct 2026)

**For the project's Manager and Owner only.** A task should not need more working time than you report on. In **Edit -> Reporting period** choose **1 week** (default), **2 weeks** or **1 month**, and tick **Warn about tasks longer than one reporting period**. The **Limit used for this project** (for example "5 working days / 37.5 hours") is worked out from the project calendar and working hours, at the project's status date; holidays shorten it, and you cannot type a number. New projects start with the warning on; older projects have it off until you turn it on. It only warns: nothing is blocked or changed.

When it is on, **Review** shows **Tasks longer than one reporting period** (a Medium finding, so open the Medium group). A task is listed when its working days are over the limit, or its planned effort (Work Hours, or the hours planned on its people) shared between the people booked is over the hours limit per person; the finding says which, and suggests splitting by deliverable. Phases, milestones, zero-length rows, finished tasks and recurring or standing work (status reports, meetings) are never listed. **Go to task** lights the task in the plan. **Cannot be split** asks for a short reason, then takes the task out of the count and lists it under **Accepted exceptions** with the reason, who and when; **Remove** there puts it back into the count.

### Weekly PM review (Oct 2026)

**For the project's Manager and Owner only** (and admins/PMO). Team members, viewers and executives don't see it.

Every Friday at about 7 am (your company's time zone) Kovarti does the PM's weekly check of each live project — the plan, people, hours, money and risks — and lists **at most 5 decisions**, most important first. You get **one notification** for all your projects ("DBJ-Loans: 2 decisions · NSWMA: all fine"), and the dashboard shows **This week's reviews**. You can also run it any day: **Overview → Weekly PM review → Run my weekly review**.

What it looks for:
- **Finish date at risk** — a task on the critical path behind where it should be by now (working days)
- **Not finished this period** (a list under the decisions, not one of the 5) — tasks planned to finish on or before the status date that are not Completed: task, planned finish, status, owner. Read-only; tasks finished on time are not listed
- **Task slipping** — a task more than 5 working days behind that still has slack
- **Someone is overloaded** — a person over their hours in the next two weeks, all projects counted
- **Cost running over** — cost efficiency (CPI) below 0.90 (only when the project has a budget)
- **Plan quality dropped** — the Schedule Review score fell 10 or more in a week, or the plan has critical problems
- **Risks not handled** — high or critical risks with no owner or no response
- **RAID items overdue**, **change requests waiting** a week or more, **hours waiting for approval**

Each decision says what's wrong and what a good PM would do. **Why?** shows the facts behind it (from your own numbers — nothing is guessed). The main button opens the tab where you fix it. **Nothing changes until you act.**

**Dismiss** asks why (Not a problem / Already handled / The facts are wrong). A dismissed problem stays quiet for four weeks **unless it gets worse**.

Below the decisions: **Fine this week** (on track, on budget, plan quality and its change, risks under control, nobody overloaded, timesheets), **A little uncertain this week** (for example tasks not updated for two weeks, or no budget set), and the **status colour** the facts point to (red / amber / green). **Write the status report** opens the status report for you to edit and send — Kovarti never sends it.

The review uses no AI: the same facts always give the same result.

### AI inbox (October 2026)

**For the project's Manager and Owner only** (and the company's PMO) — open **AI inbox** at the top of the side menu; the number beside it is how many suggestions are waiting for you.

When the Weekly PM review runs (Friday morning, or when you press **Run my weekly review**), the **Weekly review agent** turns what it found into **ready-made fixes**. Each one shows exactly what would change and **Why?** — the facts it is based on. **Nothing changes and nothing is sent until you press Accept or Send.**

| What the review found | The fix it suggests |
|---|---|
| Finish date at risk / a task slipping | Move the late tasks and the ones linked after them (the AI Reschedule plan, worked out by rules), with the old and new dates and the new finish date |
| Someone is overloaded | Give one of their tasks that week to someone with the **same role, in the same client pool, who has room** — with how loaded both are afterwards; no dates change |
| Plan quality dropped | Link the tasks that have nothing before or after them (Schedule Review's own fixes) |
| A high risk has no response | Add an action "Decide the response… and who owns it", owned by you, due in 5 working days, **linked to the risk** |
| A RAID item is overdue | A short reminder email to its owner — you can **Edit first**, then **Send** |
| A change request waits a week or more | A reminder email to the people with the approver's role |

- **Accept / Send** runs the change. A moved plan, a reassigned task or new links are recorded in **Schedule History**; **Undo** on the suggestion (under **Decided**) puts it back. Undo works on the newest change to a plan — for an older one use Schedule History. An added action is cancelled by Undo (RAID items are never deleted). An email that was sent can't be unsent.
- Before a change is made, Kovarti checks the plan is still as the card shows. If you moved those tasks yourself in the meantime, or the colleague no longer has room, nothing is changed and the suggestion is marked out of date — run the review again for a fresh one.
- **Change it myself** opens the place to do it by hand instead.
- **Reject…** asks why (*Not a problem*, *I'll handle it myself*, *The facts are wrong*); like Dismiss in the review, it won't be suggested again for four weeks unless it gets worse.
- Reminder emails come from Kovarti, are signed with the name of whoever sends them, and **replies go to you**. A change-request reminder goes only to people who can approve it on this project (managers with the approver's role, or the PMO). They count toward the free trial's email allowance. People without a real email address are never emailed.
- A newer review replaces the older suggestions still waiting. The Weekly PM review card on Overview shows **N fixes ready in the AI inbox**.
- The agent uses no AI (no AI allowance is used) and can be stopped for a project or the whole company with the agent stop switch.

### RAID Review (quality check of the log)

**For the project's Manager and Owner only** (and admins/PMO): team members, viewers and executives don't see the Review button, the score or the flags — it's the PM's working tool, and the fixes are theirs to make. Sponsors get the RAID Report instead.

Click **Review** in the Risks & Issues tab toolbar. RAID Review checks the whole log against PMI / PRINCE2 practice and gives it a **RAID health** score out of 100 (shown next to the button once a review exists). The same log always gets the same result; there is no AI in the checks. It re-runs by itself about 20 seconds after any RAID change or import.

**What it checks** (grouped High / Medium / Low / Suggestion; each finding says what good practice expects and lists the items — click one to open it):

- High: open high or critical risks with no **response strategy** (avoid, mitigate, transfer, accept, escalate); open actions with no due date; items with no owner.
- Medium: overdue items not updated for 7 days; an owner that is a team, a company or several people ("DBJ", "Marsha Turner / Rashida Wynter") instead of one accountable person; items that look like the wrong type (a risk worded as a task, an issue titled "Action A-05: …"); open issues with no response plan, workaround or root cause; decisions missing who decided, when or why.
- Low: assumptions with no validation plan or target date; closed items with no closure date or reason; possible duplicates.
- Suggestion (doesn't lower the score): a risk not written as cause → event → effect — "Because of …, there is a risk that …, which would …".

Rows in the RAID list get a small flag for their most important high or medium finding (e.g. "Owner is a group"), visible to the Manager/Owner only. A check that doesn't fit a project — say, a client who insists on joint owners — can be **switched off for this project** from its finding (Managers/Owners); the review re-runs straight away.

**Propose fixes** (Managers/Owners) lists changes you tick and apply: move an item to Actions, name one owner (from the project's people, the organisation's resources, or the people already named in the log), give an action a due date (suggested), set a risk's response strategy (Mitigate suggested when it has a mitigation plan). Clicking a line doesn't tick it; only the box does. **Apply selected** makes the changes; **Undo this fix / Undo these N fixes** in the green result (it asks first; the button where Apply was says **Done**) puts every item back — for the most recent fixes only, and only until something else in the register changes (the same rule as Schedule History). To reverse older fixes, change the items again by hand.

Risks now have a **Response strategy** field, and closed items a **Closure reason**, in the item form; the register import fills both from matching columns.

### Importing a RAID Register (Excel or CSV)

In the **Risks & Issues** tab click **Import** and choose your register. For a workbook with Risks, Issues, Actions, Assumptions and Decisions tabs, **Import All Sheets** brings them all in; each tab's items get that type. Or pick one sheet and check the column matching first.

- **Nothing is thrown away.** Columns the app has a box for go there (title, category, likelihood, impact, status, owner, mitigation, response strategy, closure reason, due date, decision date, options considered, impacts…; a date closed also sets the item's closed date). Columns it has no box for — your register ID (R-01), date raised, raised by, updates / resolution, risk score, target score, linked IDs, superseded by, validation evidence, and anything else — are kept in the item's description under **From the register**, one "Column: value" per line. In the column matching they show as "(kept in notes)" or **Keep in notes**; choose **skip** to leave a column out on purpose.
- **Statuses** in your wording are understood per type: Pending action → Open, Complete → Completed, Approved decision → Decided, Superseded → Reversed, In Mitigation risk → Mitigating, Realised → Closed, Invalidated assumption → Closed. A status it can't place keeps the default status, is noted in the item, and is listed after the import — the row is never dropped for it.
- **Likelihood and impact** can be numbers (1–5) or words (Very low, Low, Medium, High, Very high). With no Severity column, severity comes from likelihood × impact.
- **Dates** like 21-Jul-2026, 3-Sep-26, 2026-08-15 and Excel dates are read; a cell that isn't a date ("TBD", "Post Action A-39") is kept as a note rather than guessed.
- **Decided by** links to a project member when the name matches one; otherwise the name is kept (as the owner when there's no Owner column, and in the notes).
- After the import each tab shows how many came in, and any row that failed or was adjusted, with the reason.

### RAID Report

Click the **RAID Report** button in the RAID tab toolbar to generate a comprehensive, data-driven report of all open RAID items. This report does not use AI — it is built directly from your project's RAID data.

#### Generating a Report

1. Click **RAID Report** in the toolbar.
2. A modal opens with filter controls:
   - **Type** — Check or uncheck Risk, Issue, Action, Decision, Assumption, and Dependency to include or exclude each type.
   - **Severity** — Select which severity levels to include (critical, high, medium, low).
   - **Owner** — Choose a specific owner from the dropdown, or leave blank for all owners.
3. Click **Generate Report**.

#### Report Sections

The generated report contains four sections:

1. **Summary Dashboard** — Six cards (one per RAID type) showing the count of open items with a severity breakdown (how many are critical, high, medium, or low).
2. **All Items Table** — A complete table of all RAID items matching your filters, with columns for ID, Title, Type, Severity, Status, Owner, and Date.
3. **Overdue Actions** — A highlighted list of Action and Issue items that are past their due date or target resolution date, sorted by how overdue they are. Use this to quickly identify items that need immediate attention.
4. **Key Mitigations** — A summary of active mitigation plans for open risks, so stakeholders can see what preventive measures are in place.

#### Download, Email, and Schedule

- **Download HTML** — Click the Download button to save the report as a standalone `.html` file. Share it as an email attachment, print it, or archive it for governance records.
- **Email Report** — Enter comma-separated email addresses and click Send. The report is delivered as a branded HTML email to all recipients. Only the project's Manager or Owner can email it, to at most 20 people at a time and up to 20 report emails an hour; on the free trial, up to 5 people and 5 emails a day.
- **Schedule Recurring** — Set up automatic RAID report delivery on a daily, weekly, or monthly cadence. Choose the day of week (or day of month), time, and recipients. View and delete existing schedules from this tab. Schedules use a `raid-report::` prefix to keep them separate from status report schedules.

**Trial users:** The report is built from your real RAID log. Only if the project has no RAID items yet do you see an example report, marked with an amber note "Example — not your project's data". Because it isn't your data, Download, Email and Schedule are unavailable for the example.


---

## 33. Scrum Enhancements

PM Assistant includes a suite of scrum/agile enhancements that add task typing, acceptance criteria, epic grouping, expanded workflow statuses, burnup charting, flow metrics, standup logging, retrospective boards, and definitions of ready/done.

### Task Types

You can assign a type to any task: **Story**, **Bug**, **Task**, or **Epic**.

1. Open the Task Form (click a task or create a new one).
2. Select a type from the **Type** dropdown.
3. A color-coded badge appears on the task across all views:
   - **Story** -- blue badge
   - **Bug** -- red badge
   - **Task** -- grey badge
   - **Epic** -- purple badge

Type badges are visible in the Gantt chart, Sprint Board, Kanban Board, and Backlog View.

### Acceptance Criteria

Define acceptance criteria on any task using markdown checkbox syntax.

1. Open the Task Form.
2. In the **Acceptance Criteria** text area, write criteria using checkbox syntax:
   ```
   - [ ] User can log in with email and password
   - [x] Error message shown for invalid credentials
   - [ ] Session persists across page refresh
   ```
3. Save the task. The Sprint Board card shows a completion count badge (e.g., "2/3") summarizing how many criteria are checked.

### Epics

Epics let you group related stories and tasks into larger bodies of work.

**Assigning a task to an epic:**
1. Open the Task Form for any story or task.
2. Select an epic from the **Epic** dropdown.
3. Save. The task is now grouped under that epic.

**Viewing epics in the Backlog:**
1. Navigate to the Backlog tab.
2. Toggle **Group by Epic** to organize tasks under their parent epic.
3. Each epic header shows the epic name and a progress summary (completed / total tasks).
4. Tasks not assigned to any epic appear under an "Unassigned" group.

**Epic progress API:**
- `GET /api/v1/projects/:projectId/schedules/:scheduleId/epics` returns all epics with child task counts and completion percentages.

### Task statuses (October 2026)

A task has one of five statuses, the same everywhere you pick one (Gantt, Table, Kanban, bulk change, task form):

| Status | Colour | Meaning |
|--------|--------|---------|
| Not Started | Grey | Planned, nobody has begun |
| On Track | Green | Started and going to plan |
| Late | Amber | Past its planned finish and not done, or running behind plan |
| Completed | Blue | Finished and accepted |
| Blocked | Red | Cannot move until something is cleared |

**Late is automatic and manual.** An open task (Not Started or On Track) whose end date is before today shows as **Late** on its own, so a late task can never sit on On Track. A project manager can also set **Late** by hand when they expect a task to slip. Completed and Blocked tasks never turn Late by themselves.

**Where Late shows by itself.** Automatic Late is worked out on your screen, from your own calendar day, in the schedule views (Gantt, Table, Kanban, Task calendar, mobile list and the status filter). Reports and summaries made on the server (the client portal, the daily digest, Mjuzi and Claude connections, instant reports, earned-value text) do not know about it: they count such a task as On Track or Not Started unless a PM marked it Late. Marking it Late by hand makes it Late everywhere.

**What changed.** *In Progress* is now called *On Track*. *In Review* and *Testing* are no longer offered (tasks that still have them show as On Track), and *Cancelled* can no longer be picked (a task that already has it still shows Cancelled). Nothing was converted in your data. Imports still understand "In Progress", "Done" and the older words. The Sprint Board for Scrum/Agile projects keeps its own columns, including In Review and Testing.

Drag cards between columns to change status. The color coding is consistent across Gantt, Table, Sprint Board, Kanban Board, and Backlog views.

### Burnup Chart

The Burnup Chart shows sprint progress as two trend lines:

1. Navigate to the Sprints tab and select a sprint.
2. Click the **"burnup"** tab in the view switcher.
3. The chart displays:
   - **Scope line** (blue) -- total story points in the sprint over time, including any scope changes.
   - **Completed line** (green) -- cumulative completed story points.
   - The area between the lines represents remaining work.
4. Summary tiles above the chart show Total Scope, Completed, Remaining, and Days Left.

The burnup chart is complementary to the burndown chart -- burndown shows remaining work decreasing, while burnup shows completed work increasing and makes scope changes visible.

### Flow Metrics

Flow metrics help you understand team throughput and delivery predictability.

1. Navigate to the Sprints tab and select a sprint.
2. Click the **"metrics"** tab in the view switcher.
3. View the following metrics:
   - **Lead Time** -- time from task creation to completion (created to done).
   - **Cycle Time** -- time from work started to completion (started to done).
   - **Average and median** values for both metrics.
   - **Distribution histogram** -- visual breakdown of how lead/cycle times are distributed.

Shorter and more consistent cycle times indicate a healthier, more predictable delivery flow. Use these metrics during retrospectives to identify bottlenecks.

### Standup Logging

Daily standups help the team stay aligned. PM Assistant provides a structured standup log within each sprint.

**Submitting your standup:**

1. Navigate to the Sprints tab and select a sprint.
2. Click the **"standup"** tab in the view switcher.
3. The form shows three fields:
   - **Yesterday** -- What you accomplished since the last standup.
   - **Today** -- What you plan to work on.
   - **Blockers** -- Any impediments preventing progress.
4. Click **Submit**. Your entry is saved for the current date.

**Navigating dates:**

Use the date picker or the previous/next arrows to view standups from other days. You can update or delete your own entry for any date.

**Blockers and RAID integration:**

When you report a blocker in your standup, PM Assistant automatically creates a RAID issue tagged with `source: standup`. This ensures blockers are tracked alongside other project risks and issues without manual re-entry.

**Team view:**

Below the submit form, the team view displays all standup entries for the selected day. Scrum masters and project managers can use this to get a consolidated view of the team's daily status.

**Notifications:**

Project managers are notified when a team member submits a standup entry.

### Retrospective Board

The retrospective board provides a structured way to reflect on a completed sprint.

**Accessing the retro board:**

1. Navigate to the Sprints tab and select a sprint.
2. Click the **"retro"** tab in the view switcher.

**Three columns:**

- **Went Well** (green) -- Things that worked during the sprint.
- **To Improve** (amber) -- Areas that need attention.
- **Action Items** (red) -- Concrete steps to take in the next sprint.

**Adding items:**

Click the **+** button in any column to add a new item. Type your observation and press Enter or click Save.

**Voting:**

Click the vote button on any item to upvote it. Each user gets one vote per item. Click again to remove your vote. Vote counts help the team prioritize discussion topics.

**AI Seed:**

Click the **AI Seed** button to have Claude analyze the sprint data (completed tasks, velocity, blockers) and generate suggested retrospective items. AI-generated items are marked with an "AI" badge so the team can distinguish them from human observations.

**Converting action items to tasks:**

Click the **Convert** button on any action item to create a backlog task from it. This ensures improvement actions are tracked and not forgotten.

**Deleting items:**

You can delete items you created by clicking the delete button. Items created by other team members are read-only.

### Definition of Ready / Done (DoR/DoD)

Definitions of Ready and Done establish quality gates for your team -- criteria that must be met before a task enters a sprint (DoR) and before it can be considered complete (DoD).

**Setting up templates (managers only):**

1. Navigate to the Sprints tab.
2. Click the **"definitions"** tab in the view switcher.
3. You will see two sections: **Definition of Ready** and **Definition of Done**.
4. Click **Add Criterion** to add a new item to either list.
5. Drag items to reorder them. Click the X to remove a criterion.
6. Use the **Suggested Defaults** button to populate common criteria (e.g., "Acceptance criteria defined" for DoR, "Code reviewed and merged" for DoD).
7. Click **Save** to apply the templates to the project.

**Per-task checklists:**

Once templates are defined, each task automatically receives a checklist based on the project templates. Open any task to see the DoR and DoD checklists with checkboxes — available in Sprint Board task cards, Backlog view, and the **Gantt/Schedule task form modal** (click the edit icon on any task row). Check items off as they are completed.

**Readiness badges in Backlog:**

In the Backlog view, each task shows a readiness badge:
- **Green checkmark** -- All Definition of Ready criteria are met. The task is ready for sprint planning.
- **Amber warning** -- One or more DoR criteria remain unchecked. The task may need more preparation before it enters a sprint.

**Progress badges on Sprint Board:**

On Sprint Board cards, a progress fraction (e.g., "3/5") shows how many Definition of Done criteria have been completed. This gives the team at-a-glance visibility into how close a task is to being truly done.

**Tips for effective DoR/DoD:**

- Keep criteria concise and actionable (e.g., "Unit tests written" rather than "Quality is good").
- Review and refine your definitions periodically -- retrospectives are a good time.
- Start with a small number of criteria (3-5 each) and add more as the team matures.

---

## 34. Project Grouping (Folders/Spaces)

Project groups are now called **Clients** (October 2026). Everything groups did — a name and colour, collapsible sections and a filter on the Projects page — works the same, under the new name, and each client now also has a cross-project **Risks & issues** view and a **Client report**. See [Clients (October 2026)](#clients-october-2026) in section 2.

---

## 35. Resource Request/Approval Workflow

Request resources formally, get manager approval, and track fulfillment -- all from the Resource Management page.

### Creating a Resource Request

1. Navigate to the **Resource Management** page (`/resources`).
2. Click the **Requests** tab.
3. Click **New Request** and fill in:
   - **Role** — the type of resource needed (e.g., Developer, QA Engineer)
   - **Group** — optional department or team
   - **Hours** — estimated hours required
   - **Start / End Date** — when the resource is needed
   - **Skills** — required skills or expertise
   - **Priority** — Low, Medium, High, or Urgent
   - **Justification** — explain why this resource is needed
4. Click **Save** to create the request in **Draft** status.

### Submitting for Approval

Once your request is ready, click **Submit** to move it from Draft to **Pending** status. The request is now visible to managers for review.

### Approving or Rejecting Requests (Managers)

Managers see pending requests in the **Pending Approvals** panel on the Requests tab:

- Click **Approve** to approve the request. Add an optional comment.
- Click **Reject** to reject the request. A comment explaining the reason is required.

### Fulfilling a Request

After a request is approved, it can be **fulfilled** by assigning a specific resource to satisfy it. Click **Fulfill** and select the resource to assign.

### Notifications

- When your resource request is **approved** or **rejected**, you receive both an **in-app notification** and an **email notification** (if email notifications are enabled in your Settings).
- The email includes the request details, the action taken, and the reviewer's comment.

### Status Flow

Draft → Pending → Approved or Rejected → Fulfilled or Cancelled

You can **cancel** a request at any time before it is fulfilled.

---

## 36. Cookie Consent & Analytics

On your first visit, a **cookie consent banner** appears at the bottom of the screen asking whether you accept analytics cookies.

- **Accept** — Google Analytics 4 (GA4) is loaded and begins collecting anonymized usage data (pages visited, session duration, device type). Two cookies are set: `_ga` and `_ga_*` (expire after 2 years). On our public pages only (home, pricing, features, about, roadmap, terms, privacy), Microsoft Clarity also records anonymous sessions (clicks and scrolling) and sets `_clck` and `_clsk`. Nothing inside the application is ever recorded, and nobody who is signed in is recorded.
- **Decline** — No analytics cookies are set and no usage data is collected. GA4 and Clarity are never loaded.

Your choice is stored in your browser's localStorage. To change your preference later, clear localStorage for this site (which resets the consent banner) or install the [Google Analytics Opt-out Browser Add-on](https://tools.google.com/dlpage/gaoptout).

Essential cookies (authentication, session management) are always active — they are required for the application to function. We do not use advertising cookies. See the [Privacy Policy](/privacy) for full details.

---

## 37. Product Roadmap

Visit `/roadmap` (or click **Roadmap** in the navigation bar or footer) to see what features are coming next. The roadmap is organized by quarter and shows each feature with a status badge:

- **Shipped** — already available in the product
- **In Progress** — actively being built
- **Planned** — on the schedule for that quarter

No login is required to view the roadmap. Have a feature request? Use the email link at the bottom of the roadmap page to let us know.

---

## 38. User Feedback

### Submitting Feedback

Click the **heart icon** labeled "My Feedback" in the sidebar (under the Personal section), or use the **Share Your Feedback** button at the bottom of the sidebar to open the feedback modal. You can:

1. **Rate your experience** (1-5 stars, required)
2. **Rate specific features** — Schedule, RAID, AI, Reporting (optional)
3. **Select a category** — General Feedback, Feature Request, or Bug Report
4. **Write a comment** describing what's working or what you'd like improved
5. **Attach a screenshot** — click "Attach screenshot" to upload an image, or paste one from your clipboard (Ctrl+V)

Your current page URL and browser info are automatically included to help our team diagnose issues.

### Tracking Your Submissions

Navigate to **My Feedback** (`/my-feedback`) from the sidebar to see all your past submissions. Each entry shows:

- **Category** and comment preview
- **Star rating** you gave
- **Status badge** — Submitted (new), Under Review (reviewed), or Resolved
- **Screenshot indicator** — camera icon if you attached an image
- **Response indicator** — blue dot if the team has replied

Click any entry to expand it and see:
- Your full comment
- Your screenshot (if attached)
- **Team Response** — a highlighted box with the admin's reply and when it was sent
- If no reply yet, you'll see "Awaiting response from our team"

You'll also receive an **email notification** when an admin responds to your feedback.

---

## 39. Automation Engine

The Automation Engine lets you define event-driven rules at the project level — no code required. A rule has three parts: a **trigger** (what happened), **conditions** (whether to proceed), and **actions** (what to do).

### Creating an Automation

1. Open a project and navigate to the **Automations** tab (or access it from project Settings).
2. Click **New Automation**.
3. Choose a **trigger event** — the moment that starts the rule. Triggers are grouped by entity:
   - **Task** — created, updated, deleted, status changed, assigned, completed
   - **Project** — created, updated, status changed
   - **Risk** — created, updated, status changed
   - **Sprint** — created, started, completed
   - **Change Request** — created, approved, rejected, returned, withdrawn
   - **Proposal** — created, accepted
4. Add **conditions** (optional) — filters that must all pass before actions run. You can nest conditions in AND/OR groups. Available operators include equals, not_equals, contains, not_contains, greater_than, less_than, greater_equal, less_equal, in, not_in, before, after, is_empty, and is_not_empty.
5. Add one or more **actions** to execute when conditions pass:

| Action | What it does |
|--------|--------------|
| Create Task | Creates a new task in the project |
| Notify | Sends an in-app notification to specified users or roles |
| Send Email | Sends an email to specified recipients |
| Add Risk | Creates a RAID risk item |
| Change Status | Updates the status of the triggering entity |
| Update Field | Sets a field value on the triggering entity |
| Add Comment | Posts a comment on the triggering entity |
| Escalate | Sends an escalation message to a manager or owner |
| Call Webhook | POSTs a JSON payload to an external URL |
| Log Audit | Writes a structured entry to the audit trail |
| Auto-Assign | Automatically assigns an unassigned task to a resource based on strategy |

6. Click **Save** to create the rule. It is enabled by default.

### Dynamic Recipients

Actions that send notifications or emails (Notify, Send Email, Escalate) support dynamic recipient tokens that resolve at execution time:

- **assignee** — the user currently assigned to the triggering task/entity
- **creator** — the user who created the triggering entity
- **project_owner** — the user who owns the project
- **trigger_user** — the user whose action triggered the automation

Select tokens from the dropdown when configuring recipient fields. You can also enter raw email addresses or combine multiple recipients.

### Auto-Assign

The Auto-Assign action automatically assigns newly created tasks to a team member. Three strategies are available:

- **Role Match** (default) — maps the task type to likely resource roles (e.g., bugs go to developers/QA, epics go to PMs) and picks the least busy match
- **Least Busy** — assigns to the resource with the fewest active tasks in the project
- **Round Robin** — distributes tasks evenly across all active resources

Auto-assign only applies to tasks and skips tasks that already have an assignee. You can set an optional fallback user if no suitable resource is found.

### Resource Picker

When assigning tasks in the schedule table view or Gantt chart, the Assigned To field uses a searchable dropdown showing all project resources by name and role. This saves the user's ID (not just a name), which enables automations to resolve the assignee's email for notifications.

### Testing Before Enabling

Use the **Test** (dry-run) button to execute the rule against sample data. The result shows which conditions passed or failed, and what actions would have fired — without making any actual changes.

### Execution History

Click **History** on any rule to see a log of every time it ran: the trigger event, condition outcome, actions taken, and whether the run succeeded or errored.

### Enable / Disable

Toggle the switch on any rule to pause it without deleting it. Disabled rules do not fire, even if their trigger event occurs.

### Safety Limits

The engine has built-in guards to prevent runaway automation:

- **Max 50 runs/day** per rule (configurable by admins) — the rule silently skips additional triggers once the daily cap is reached.
- **Cooldown period** — a minimum wait time between successive executions of the same rule.
- **Recursion depth limit of 3** — if an automation action triggers another automation, the chain is capped at three levels deep to prevent infinite loops.

### AI Generate Action

In addition to the standard action types, you can add an **AI Generate** action to have AI produce content as part of your automation — summaries, recommendations, draft messages, or any other text.

**How to set it up:**

1. Add a new action and choose **AI Generate** from the action type list.
2. Write a **prompt** describing what you want the AI to generate. You can reference trigger data using template variables (e.g., `{{task.name}}`, `{{task.status}}`).
3. Set an **output key** — a short identifier for the result (defaults to `output`). This is the key you use to reference the generated text in later actions.
4. In any subsequent action (e.g., Send Email or Add Comment), reference the AI output using `{{ai.output}}` — or `{{ai.your_key}}` if you chose a custom output key.

**Example:** An automation that fires when a risk is created could use AI Generate with the prompt "Summarise this risk and suggest one mitigation: {{risk.description}}" and then pass `{{ai.output}}` as the body of a notification.

If AI is unavailable or the request fails, a fallback message is used in place of the generated content so the rest of the automation continues uninterrupted.

> **Note:** AI Generate actions require the project owner to have an AI-enabled plan (the free trial, Consultant Pro, Team or Enterprise); each run uses AI tokens.

### Insights Dashboard

Each automation has an **Insights** tab that surfaces performance data at a glance, so you can understand how reliably your rules are firing and where problems occur. Insights cover the **last 90 days** — run history older than that is cleared each night (since October 2026). The **Total Runs** card at the top still counts every run ever.

**What you'll see:**

- **Total runs** — the cumulative number of times the rule has executed.
- **Success rate** — the percentage of runs that completed without error.
- **Average duration** — the typical time (in milliseconds) from trigger to completion.
- **Common errors** — a ranked list of the most frequently occurring error messages, to help you quickly diagnose misconfigured actions or recipient addresses.
- **Daily activity chart** — a bar chart showing run counts for each of the last 30 days, so you can spot unusual spikes or gaps in activity.

**Dry-run condition trace:** When you click **Test** to run a dry-run, the result now includes a **condition trace tree**. Each condition in your rule is shown as a node with a pass or fail indicator and the actual value that was evaluated — so you can see exactly why a condition passed or was skipped, without having to guess.

### AI Builder

If you prefer not to configure a trigger, conditions, and actions manually, use the **AI Builder** to describe your automation in plain English and let the AI generate the configuration for you.

**How to use it:**

1. Click **New Automation**, then toggle on **AI Builder** at the top of the form.
2. Type a plain-English description of what you want the automation to do. For example:
   - *"When a task becomes overdue, send an email to the project owner"*
   - *"If a risk is created with severity High, add a comment to the risk and notify the project manager"*
3. Click **Generate**. The AI produces a suggested trigger, conditions, and action list, and pre-fills the standard automation form with the result.
4. Review the generated configuration — adjust anything that doesn't look right — and click **Save** when you're happy.

The AI Builder is a starting point, not a black box. Everything it generates is fully editable before you save. If the suggestion misses the mark, clear the field, refine your description, and generate again.

> **Note:** The AI Builder requires an AI-enabled plan (the free trial, Consultant Pro, Team or Enterprise).

### Suggested Automations

On the **Automations** list page, a **Suggested Automations** section appears below your existing rules. Suggestions are generated by analysing your project's current state — open risks, task completion patterns, team size, and recent activity — and recommending automations that would be useful for a project like yours.

**Reading a suggestion:**

- Each card shows the automation name, a brief description of what it would do, and a **confidence level** (Low / Medium / High) reflecting how well it matches your project's situation.
- A short **reason** explains why the suggestion was generated (e.g., "You have 4 overdue tasks with no escalation rule").

**Acting on a suggestion:**

- **Apply** — creates a draft automation pre-filled with the suggested configuration. The automation is saved in a disabled state so you can review and edit it before enabling.
- **Dismiss** — hides the suggestion for 30 days. It may reappear later if the underlying conditions persist.

Suggestions refresh automatically when you load the page. They are specific to the project you are viewing and are not shared across projects.

### Portfolio-Scope Automations

By default, an automation watches only the project it belongs to. If you want a single rule to fire across **all projects in your organisation**, set the scope to **Portfolio** when creating or editing the automation.

- The scope toggle appears in the automation form below the rule name.
- Portfolio-scoped automations are shown with a purple **Portfolio** badge in the automation list.
- Requires manager role or above. Viewers and editors can see portfolio automations but cannot create or edit them.

### Governance Packs

Governance Packs are ready-made automation bundles for common PM processes. Instead of building rules from scratch, you can apply a pack and get several draft automations at once.

**To apply a pack:**

1. Open the **Automations** tab and expand the **Governance Packs** section.
2. Choose the pack that matches your workflow:
   - **Change Control** — notifications and audit trails for change requests.
   - **Risk Management** — alerts and escalations for critical and high risks.
   - **Quality Assurance** — milestone, sprint, and task completion tracking.
   - **Budget Oversight** — notifications for large time entries and project status changes.
3. Click **Apply Pack**. The automations are created as drafts.
4. Review each draft in the list, adjust settings if needed, then enable the ones you want.

Packs are idempotent — applying the same pack a second time will not create duplicates.

### Automation Marketplace

The Marketplace lets you share polished automations with other teams in your organisation and import automations that others have shared.

**Publishing an automation:**

1. Open the automation detail view and click **Publish to Marketplace**.
2. Confirm the name and description. The automation is listed in the Marketplace for all tenants to browse.

**Importing from the Marketplace:**

1. On the Automations tab, click **Browse Marketplace**.
2. Find an automation you want and click **Import**. A draft copy is added to your project.
3. Review the imported rule, customise it for your project, and enable it.

Download counts are shown on each listing so you can see which automations are popular.

### Lessons Learned Actions

Two action types connect automations to the Lessons Learned module:

- **Apply Lesson** — when the automation fires, the system finds relevant lessons from your organisation's knowledge base and sends them as a notification to the recipients you choose. Useful for surfacing past learnings at the moment a similar situation arises (e.g., a new risk is created).
- **Extract Lesson** — triggers an AI-powered lesson extraction for the project based on the event that fired. The extracted lesson is created as a candidate for review in the Lessons Learned section.

Both actions are configured the same way as other action types in the automation form.

### Scheduled (Time-Based) Automations

In addition to event-driven triggers (e.g., "when a task is completed"), you can create **scheduled automations** that run on a recurring time-based schedule.

**Creating a scheduled automation:**

1. Click **New Automation**.
2. In the **Event Type** dropdown, scroll to the **Scheduled (Time-Based)** group.
3. Choose a schedule type:
   - **Interval** — runs every N minutes (e.g., every 30 minutes; the shortest is 5 minutes). Scheduled automations are checked every 5 minutes, so a run can start up to 5 minutes after its time. (Until October 2026 scheduled automations never ran on the servers — fixed.)
   - **Daily** — runs once daily at a specific time
   - **Weekly** — runs once per week on a specific day and time
   - **Monthly** — runs once per month on a specific day and time
   - **Custom Cron** — for advanced users, enter a 5-field cron expression (e.g., `0 9 * * 1-5` for weekdays at 9 AM)
4. Configure the **Schedule** panel that appears — set the interval, time, day, and timezone.
5. Add your conditions and actions as usual.
6. Save and **Enable** the automation.

**How it works:**
- When you enable a scheduled automation, the system computes when it should next run.
- A background job checks every 5 minutes for automations that are due and executes them.
- After each run, the next run time is recalculated.
- If the server was restarted, missed automations fire once (not once per missed interval).

**Timezone:** Each scheduled automation uses its own timezone setting (defaults to UTC). Choose from common timezones like America/New_York, Europe/London, etc.

**Identifying scheduled automations:** In the automation list, scheduled automations show a clock icon with their frequency (e.g., "Every 30m", "Mon at 09:00") and when the next run is due. The detail view shows a dedicated Schedule card with full schedule information.

---

## 40. Document Intelligence

Upload and manage project documents. When you ask for it, AI classifies and summarises a document, pulls out decisions, risks and actions, and links it to your tasks and risks.

### Getting Started
1. Navigate to a project's detail page
2. Click the overflow menu (three dots / "More") and select **Documents**
3. You'll see the Document Hub with a search bar, upload area, and filters

### Uploading Documents
- **Drag & drop** files onto the upload area, or click **Choose files**
- If a file can't be uploaded, the message says why — for example "This is too big to send. Files can be up to 10 MB." Choosing the same file again after a failure works.
- Supported formats: PDF, DOCX, DOC, TXT, CSV, MD (max 10MB each). An old Word file (.doc) is stored and can be downloaded, but it can't be analysed: for that, open it in Word, choose **File → Save As**, pick **Word Document (*.docx)**, and upload that file.
- Optionally enter a **description** before uploading (e.g., "vendor response for LMS phase 2")
- Multiple files can be uploaded at once (hold Ctrl/Cmd)
- Uploading only stores the document. **AI does nothing until you ask** (since October 2026): open the document and click **Analyse with AI** (see below). Until then the list shows a clock icon ("Not analysed yet").

### Finding Documents Quickly
- **Search** — the search bar at the top of the tab searches across filenames, descriptions, and AI summaries
- **Pin favourites** — click the star icon on any document to pin it to the top of the list
- **Folders** — assign documents to custom folders (e.g., "Contracts", "Vendor Docs") via the detail panel. Use the folder dropdown filter to narrow the list.
- **Descriptions** — add a short description to any document for easy identification

### Analyse with AI
Open a document and click **Analyse with AI** in its panel (the project's Manager or Owner, on a plan with AI; it uses your AI allowance). It takes about 15–30 seconds: the button shows **Analysing…** and the results appear by themselves. Afterwards the button reads **Analyse again with AI**. If an analysis hasn't finished after 10 minutes it shows as failed and you can run it again. On a plan without AI the button isn't shown. For an old Word file (.doc) there is no button, only a note saying how to save it as .docx (since December 2026; the analysis used to start and fail). Team members and viewers don't see the button; they see the results once a PM has run it.

### Viewing Document Details
Click any document in the list to open the detail panel on the right:
- **Description** — editable inline (click the pencil icon)
- **Folder** — editable inline with autocomplete for existing folder names
- **Pin** — toggle the star to pin/unpin
- **Classification** — AI-assigned document type and project phase
- **Summary** — AI-generated executive summary
- **Tags** — keyword tags for quick scanning
- **Insights** — extracted decisions, risks, issues, action items, and key dates
- **Linked entities** — tasks, risks, and milestones referenced in the document

### AI Semantic Search
Type a natural language question in the AI search field (e.g., "budget constraints") to find documents by meaning. This uses vector embeddings for intelligent matching. A document is searchable once it has been analysed with AI. A deleted document never shows up in search.

### Analysing again & Deleting
- **Analyse again with AI** — runs the analysis again (useful after you replace the file or after AI improvements)
- **Delete** — click the trash icon and confirm to permanently remove the document

### Connecting Cloud Storage (BYOS)

Bring Your Own Storage: connect OneDrive, SharePoint, Google Drive, or Dropbox so Kovarti can list — and, when you ask, analyse — your documents without storing the files. Your files stay in your cloud provider — Kovarti only keeps AI-generated metadata and search indexes.

**Requirements:** the free trial, Pro, SME, or Enterprise. Basic users see an upgrade prompt instead of the connect button. Document limits per project: trial and Pro = 100, SME = 500, Enterprise = unlimited.

1. On the Doc Intelligence tab, click the **Connect Storage** button
2. Pick your provider from the grid (only admin-configured providers are available)
3. For **SharePoint**: enter the site URL first, then sign in
4. For **OneDrive**: choose **My OneDrive** (your own storage) or **Shared Folder Link** (paste a sharing URL from a coworker)
   - Shared folder links look like `https://...sharepoint.com/:f:/g/personal/...`
   - You must have access to the shared folder with your Microsoft account
5. A popup opens — sign in and authorize read-only access
6. A folder picker appears — select which folders to sync
7. Click **Save** — Kovarti indexes supported files (PDF, DOCX, DOC, TXT, CSV, MD under 10MB)

**How it works:**
- Sync lists the files and checks their type; it does **not** run AI. When you click **Analyse with AI** on one, Kovarti fetches it from your provider for that analysis only and keeps no copy of the file
- Kovarti stores only the document name, AI classification, summary, tags, and search embeddings
- When you click **Download**, the file is streamed live from your provider — Kovarti is just a pass-through
- Your cloud storage is the single source of truth

**After connecting:**
- Documents sync automatically every 15 minutes (configurable)
- New files appear as "Not analysed yet". When a file changes, its earlier summary, insights and links are removed (they were about the old version) and it shows "Not analysed yet" until you click **Analyse with AI**
- Deleted files are automatically removed from Kovarti's index
- The connector status chip shows sync status, last sync time, and any errors
- Use **Sync now** to trigger an immediate sync
- **Pause/Resume** to temporarily halt sync
- **Disconnect** to remove the connector (AI metadata stays in the project)

---

## Tips

- **Save often** -- Always click Save after modifying schedules or tasks. Unsaved changes are lost on page refresh.
- **Use the Command Palette** -- Ctrl+K is the fastest way to navigate anywhere in the application.
- **Check notifications** -- The bell icon alerts you to approvals, delays, and assignment changes.
- **Leverage AI** -- Use AI Query (under Mjuzi AI in the sidebar) for quick data lookups, and AI Task Breakdown when starting a new project.
- **Set baselines early** -- Create a baseline as soon as the initial plan is approved, before work begins.
- **Review EVM weekly** -- SPI and CPI trends provide early warning of schedule and cost problems.

---

## Need Help?

- **In-app help** -- Navigate to the **Help** page from the sidebar, or open the **TopBar user dropdown** (your avatar/name in the top-right corner) and click **Help & Support**. Both open the quick guide; click **Open the full user guide** at the top for this whole guide inside the app, by chapter, with search (it is the same guide, updated with each release).
- **Email support** -- Contact the support team directly at [support@kpbc.ca](mailto:support@kpbc.ca).
- **Contextual support links** -- "Need help? Contact support" links appear on the **login page**, **404 page**, and **error pages**. These mailto links pre-fill the subject and body with your current page URL and timestamp so the support team can diagnose faster.
- **Error reporting** -- If you encounter a crash (error boundary), a "Report this issue" link lets you email the error details directly to support.
- **Administrators** -- System configuration and deployment are covered in the Admin Manual (ask your administrator or support for a copy).
- **API access** -- Project managers, PMOs and the company owner can create an API key in Settings → Connections & API keys to integrate with external tools.

### Getting new versions

When a new version of Kovarti is released while you have it open, it loads by itself, with no message: the next time you move to another page, or when the tab has been in the background for a few minutes with nothing being edited. Nothing you are typing is lost, and you never need to press Ctrl+Shift+R.
