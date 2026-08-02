-- =============================================================================
-- MODULE 15 — SETTINGS follow-up migration
-- Run AFTER 01, 02, 03.
-- Single-row table holding company-wide settings (Settings > Company Info).
-- =============================================================================

create table if not exists public.company_settings (
  id int primary key default 1,
  company_name text not null default 'My Company',
  logo_url text,
  address text,
  phone text,
  website text,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

insert into public.company_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists set_company_settings_updated_at on public.company_settings;
create trigger set_company_settings_updated_at before update on public.company_settings
  for each row execute function public.handle_updated_at();

alter table public.company_settings enable row level security;

create policy "authenticated_all_company_settings"
  on public.company_settings for all
  to authenticated
  using (true)
  with check (true);
