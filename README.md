# Pipeflow CRM

A premium SaaS CRM built with Next.js App Router (JavaScript only), plain CSS,
Framer Motion, Lucide icons, Chart.js and Supabase (Auth, Database, Storage).

Being built module by module, per the project brief. **All 16 modules are
now complete and functional.**

## Progress

- [x] **Module 1 — Project Setup**: Next.js App Router project, folder
      structure, design-system CSS variables, Supabase client/server/middleware
      helpers, reusable UI kit (Button, Input, Modal, Select, Textarea, Badge,
      Toast, EmptyState, ConfirmDialog, PageHeader).
- [x] **Module 2 — Authentication**: Login, Register, Forgot Password, Reset
      Password, Email Verification, Remember Me, protected routes via
      middleware, profile menu, logout, basic profile edit page.
- [x] **Module 3 — Dashboard**: 10 live stat cards (customers, leads, deals,
      revenue, tasks, follow-ups) and 5 Chart.js charts (Revenue, Lead
      Conversion, Monthly Growth, Lead Source, Activity Timeline), plus
      Latest Customers / Latest Deals / Recent Activities panels — all
      querying Supabase directly, with loading skeletons and empty states.
- [x] **Module 4 — Customers**: full data table with debounced search,
      status/industry filters, sortable columns, pagination, add/edit/delete
      modals, CSV import (papaparse) and CSV export, and a customer detail
      page with Timeline (activities + notes + follow-ups merged), Notes
      (add/delete) and Files (upload/download/delete via Supabase Storage)
      tabs.
- [x] **Module 5 — Leads**: drag-and-drop Kanban board (New → Contacted →
      Qualified → Lost) using native HTML5 DnD, add/edit/delete, search,
      priority badges, probability bar, assigned-employee display.
- [x] **Module 6 — Deals**: drag-and-drop Kanban board (Prospecting →
      Proposal → Negotiation → Won/Lost), linked to a customer, pipeline
      value + won-value summary in the header, add/edit/delete, search.
- [x] **Module 7 — Tasks**: checklist view with All/Pending/Overdue/Completed
      filters, search, one-click complete toggle, priority badges, due dates,
      recurring flag, add/edit/delete.
- [x] **Module 8 — Follow Ups**: All/Today/Upcoming/History filters, date +
      time, optional linked customer, complete toggle, add/edit/delete.
- [x] **Module 9 — Calendar**: month view with prev/next navigation, a dot
      per event type (task/follow-up/deal closing) on each day, and a detail
      panel listing everything scheduled for the selected day.
- [x] **Module 10 — Activities & Notes**: global Activities feed (quick-log
      call/email/meeting/note against any customer, type filter, search,
      delete) and a Notes card grid (add/edit/delete, optional customer
      link).
- [x] **Module 11 — Documents & Emails**: global Documents library
      (drag-and-drop upload, folders, download/delete, Supabase Storage) and
      Emails (templates CRUD + compose + send/schedule history — see note
      below on actual delivery).
- [x] **Module 12 — Reports**: Revenue / Customers / Leads / Team
      Performance report tabs, each with a live table and CSV export.
- [x] **Module 13 — Analytics**: Lead Conversion, Revenue, Customer Growth,
      Yearly Sales, and Lead Source charts (Chart.js).
- [x] **Module 14 — Team**: member list with inline role change
      (admin/manager/sales_executive), invite-member modal, pending invites
      list with cancel (see note below on actual invite delivery).
- [x] **Module 15 — Settings**: tabbed shell — Company Info (functional,
      saved to `company_settings`) and Security (real password change via
      Supabase Auth) are fully wired up; Notifications, API Keys, Email
      Settings and Backup are clearly-labeled "coming soon" panels since
      each needs its own backend integration (see notes below).
- [x] **Module 16 — Final Optimization**:
  - Added real pagination (`range()` + count) to Tasks, Follow Ups,
    Activities and Notes — previously these loaded every matching row.
  - Custom themed 404 page (`app/not-found.js`).
  - Global error boundary (`app/global-error.js`) and a dashboard-scoped
    error boundary (`app/(dashboard)/error.js`) that keeps the sidebar/navbar
    visible if a single page errors, both with a "Try again" action.
  - `app/(dashboard)/loading.js` skeleton shown automatically during route
    transitions inside the dashboard.
  - Baseline production security headers (`X-Frame-Options`,
    `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) added
    in `next.config.mjs`.
  - Dependency audit: Next.js pinned to the latest patched 14.2.x release.
    A few advisories (Server Actions/rewrites-related) are only fixed in
    Next 16, a breaking major version this project doesn't force — this app
    doesn't use Server Actions or rewrites, so exposure is minimal. Revisit
    when you're ready to test a Next 16 migration.

## Known limitations (by design, not bugs)

- **Emails aren't actually delivered.** Compose/Send and Team invites record
  history/pending-invite rows in the database, but no SMTP/email provider is
  connected. Wire up a Supabase Edge Function + Resend/SendGrid/Postmark to
  make sending real.
- **Custom Fields** (mentioned in the original Customers spec) were left out
  to keep the schema stable — the `customers` table has a fixed column set
  rather than a dynamic field builder.
- **Calendar** only has a month view; week/day views aren't built yet.
- **Settings**: Notifications, API Keys, Email Settings and Backup are
  intentionally left as labeled "coming soon" panels — each needs its own
  backend integration (a preferences table + dispatcher, secure key storage,
  an SMTP provider, and a Postgres-dump mechanism, respectively) that's
  outside the scope of a Supabase-only demo app.
- No automated test suite yet — worth adding before this goes to production
  with a real team.

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings > API**, copy the **Project URL** and **anon public key**.
3. In **Authentication > URL Configuration**, set the Site URL to your app URL
   (`http://localhost:3000` while developing) and add it to Redirect URLs.
4. In **Authentication > Providers**, make sure Email is enabled, and turn on
   **Confirm email** if you want email verification enforced.

## 2. Run the SQL migrations

Open **SQL Editor** in Supabase and run the files inside `/supabase` **in
order**:
1. `01_setup_and_auth.sql` — profiles table, avatars bucket
2. `02_crm_core.sql` — customers/leads/deals/tasks/follow_ups/activities/
   notes/documents/emails/team_invites tables, documents storage bucket
3. `03_customers_documents_link.sql` — links documents to a customer for
   the Customers detail page's Files tab
4. `04_company_settings.sql` — single-row company settings table for
   Settings > Company Info

Every future module adds one more numbered file here — run new ones as
they land.

## 3. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase project's
URL and anon key:

```bash
cp .env.local.example .env.local
```

## 4. Install & run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll land on `/login`. Create an account,
verify the email Supabase sends you (check spam if using a test project),
then sign in to reach the dashboard.

## Folder structure

```
app/
  (auth)/           # login, register, forgot/reset password, verify email
  (dashboard)/      # protected app shell: sidebar + navbar + all CRM pages
components/
  layout/           # Sidebar, Navbar
  ui/               # Button, Input, ToastViewport, and future shared UI
contexts/           # AuthContext, ToastContext
hooks/              # useAuth, useToast
lib/supabase/       # client.js (browser), server.js (RSC), middleware.js
supabase/           # numbered .sql migration files, run in order
middleware.js        # route protection (redirects unauthenticated users)
```

## Notes

- Styling uses plain CSS (CSS Modules per component + `app/globals.css` for
  the shared design-system tokens) — no Tailwind, per the brief.
- Dark mode toggle currently flips `data-theme` on `<html>` and is
  session-only; persisting the preference is part of Module 15 (Settings).
- The `role` column on `profiles` (`admin` / `manager` / `sales_executive`)
  is already in place so Module 14 (Team) can build permissions on top of it
  without a schema change.
