-- =============================================================================
-- MODULES 4–14 — CORE CRM TABLES
-- Run this AFTER 01_setup_and_auth.sql, in the Supabase SQL editor.
--
-- Simplification note: this schema models a single shared team/workspace
-- (every authenticated user can see and edit every record — like a small
-- sales team sharing one CRM). If you need multiple isolated companies
-- later, add an `org_id` column to each table and scope the RLS policies
-- to `org_id = auth.jwt() -> 'org_id'` instead of `to authenticated`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- CUSTOMERS
-- -----------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company text,
  email text,
  phone text,
  whatsapp text,
  website text,
  address text,
  city text,
  state text,
  country text,
  postal_code text,
  industry text,
  status text not null default 'active' check (status in ('active', 'inactive', 'lead')),
  source text,
  assigned_to uuid references public.profiles (id) on delete set null,
  tags text[] not null default '{}',
  birthday date,
  notes text,
  avatar_url text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- LEADS
-- -----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text,
  phone text,
  budget numeric,
  source text,
  interest text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'lost')),
  expected_closing_date date,
  probability int not null default 20 check (probability between 0 and 100),
  assigned_to uuid references public.profiles (id) on delete set null,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- DEALS
-- -----------------------------------------------------------------------------
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  customer_id uuid references public.customers (id) on delete set null,
  amount numeric not null default 0,
  stage text not null default 'prospecting'
    check (stage in ('prospecting', 'proposal', 'negotiation', 'won', 'lost')),
  pipeline text not null default 'default',
  expected_closing date,
  probability int not null default 20 check (probability between 0 and 100),
  owner uuid references public.profiles (id) on delete set null,
  products text,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- TASKS
-- -----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  due_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  assigned_to uuid references public.profiles (id) on delete set null,
  completed boolean not null default false,
  is_recurring boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- FOLLOW UPS
-- -----------------------------------------------------------------------------
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  notes text,
  follow_up_date date not null,
  follow_up_time time,
  completed boolean not null default false,
  customer_id uuid references public.customers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- ACTIVITIES (calls, emails, meetings, tasks, notes — unified timeline)
-- -----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('call', 'email', 'meeting', 'task', 'note')),
  description text not null,
  customer_id uuid references public.customers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- NOTES
-- -----------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text,
  content text not null,
  customer_id uuid references public.customers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- DOCUMENTS (metadata; actual bytes live in Supabase Storage bucket 'documents')
-- -----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  file_path text not null,
  file_type text,
  size_bytes bigint,
  folder text not null default 'general',
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- EMAIL TEMPLATES + SENT EMAILS
-- -----------------------------------------------------------------------------
create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text,
  body text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.emails (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  subject text,
  body text,
  status text not null default 'sent' check (status in ('sent', 'scheduled')),
  scheduled_at timestamptz,
  sent_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- TEAM INVITES (Module 14). Real invite emails need an email-sending
-- integration (e.g. a Supabase Edge Function + Resend/SendGrid); until
-- that's wired up, invites are recorded here as 'pending'.
-- -----------------------------------------------------------------------------
create table if not exists public.team_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role text not null default 'sales_executive' check (role in ('admin', 'manager', 'sales_executive')),
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- updated_at triggers (reuses handle_updated_at() from 01_setup_and_auth.sql)
-- -----------------------------------------------------------------------------
drop trigger if exists set_customers_updated_at on public.customers;
create trigger set_customers_updated_at before update on public.customers
  for each row execute function public.handle_updated_at();

drop trigger if exists set_leads_updated_at on public.leads;
create trigger set_leads_updated_at before update on public.leads
  for each row execute function public.handle_updated_at();

drop trigger if exists set_deals_updated_at on public.deals;
create trigger set_deals_updated_at before update on public.deals
  for each row execute function public.handle_updated_at();

drop trigger if exists set_notes_updated_at on public.notes;
create trigger set_notes_updated_at before update on public.notes
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY — every authenticated user can read/write every row
-- (shared-team model, see note at top of file).
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'customers', 'leads', 'deals', 'tasks', 'follow_ups', 'activities',
    'notes', 'documents', 'email_templates', 'emails', 'team_invites'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);
    execute format(
      'create policy "authenticated_all_%1$s" on public.%1$s for all to authenticated using (true) with check (true);',
      t
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- INDEXES
-- -----------------------------------------------------------------------------
create index if not exists idx_customers_status on public.customers (status);
create index if not exists idx_customers_assigned_to on public.customers (assigned_to);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_deals_stage on public.deals (stage);
create index if not exists idx_deals_customer_id on public.deals (customer_id);
create index if not exists idx_tasks_completed on public.tasks (completed);
create index if not exists idx_tasks_due_date on public.tasks (due_date);
create index if not exists idx_follow_ups_date on public.follow_ups (follow_up_date);
create index if not exists idx_activities_customer_id on public.activities (customer_id);
create index if not exists idx_notes_customer_id on public.notes (customer_id);

-- -----------------------------------------------------------------------------
-- STORAGE — documents bucket (Module 11)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

create policy "Documents are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'documents');

create policy "Authenticated users can upload documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents');

create policy "Authenticated users can delete documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documents');
