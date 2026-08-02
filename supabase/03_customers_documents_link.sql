-- =============================================================================
-- MODULE 4 — CUSTOMERS follow-up migration
-- Run AFTER 01_setup_and_auth.sql and 02_crm_core.sql.
-- Links documents to a customer so the customer detail page can show a
-- "Files" tab (documents are still also browsable globally in Module 11).
-- =============================================================================

alter table public.documents
  add column if not exists customer_id uuid references public.customers (id) on delete cascade;

create index if not exists idx_documents_customer_id on public.documents (customer_id);
