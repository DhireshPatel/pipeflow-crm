// Data-fetching layer for the Customers module. Pages stay focused on
// layout/state; every Supabase query for customers lives here.

import { createClient } from '@/lib/supabase/client';

export const CUSTOMER_STATUSES = ['active', 'inactive', 'lead'];

// Columns a "select *" would return, kept explicit so new columns added
// later don't silently balloon payload size.
const CUSTOMER_COLUMNS =
  'id, full_name, company, email, phone, whatsapp, website, address, city, state, ' +
  'country, postal_code, industry, status, source, assigned_to, tags, birthday, notes, ' +
  'avatar_url, created_at, updated_at, assigned:profiles!customers_assigned_to_fkey(id, full_name)';

/**
 * List customers with search, status/industry filters, sorting and
 * pagination. Returns { data, count } so the UI can render total pages.
 */
export async function listCustomers({
  search = '',
  status = 'all',
  industry = 'all',
  sortBy = 'created_at',
  sortDir = 'desc',
  page = 1,
  pageSize = 10,
} = {}) {
  const supabase = createClient();
  let query = supabase.from('customers').select(CUSTOMER_COLUMNS, { count: 'exact' });

  if (search) {
    // Match against name, company or email — covers the common "find a customer" cases.
    query = query.or(
      `full_name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`
    );
  }
  if (status !== 'all') query = query.eq('status', status);
  if (industry !== 'all') query = query.eq('industry', industry);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order(sortBy, { ascending: sortDir === 'asc' }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

/** Distinct industries currently in use, for the filter dropdown. */
export async function listCustomerIndustries() {
  const supabase = createClient();
  const { data, error } = await supabase.from('customers').select('industry').not('industry', 'is', null);
  if (error) throw error;
  return [...new Set((data || []).map((r) => r.industry).filter(Boolean))].sort();
}

export async function listCustomerOptions() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('customers')
    .select('id, full_name, company')
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getCustomer(id) {
  const supabase = createClient();
  const { data, error } = await supabase.from('customers').select(CUSTOMER_COLUMNS).eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createCustomer(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('customers')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCustomer(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('customers').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteCustomer(id) {
  const supabase = createClient();
  const { error } = await supabase.from('customers').delete().eq('id', id);
  if (error) throw error;
}

/** Bulk-insert customers parsed from an imported CSV file. */
export async function bulkImportCustomers(rows) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const payload = rows.map((row) => ({
    full_name: row.full_name || row['Full Name'] || 'Unnamed',
    company: row.company || row['Company'] || null,
    email: row.email || row['Email'] || null,
    phone: row.phone || row['Phone'] || null,
    city: row.city || row['City'] || null,
    country: row.country || row['Country'] || null,
    industry: row.industry || row['Industry'] || null,
    status: CUSTOMER_STATUSES.includes(row.status) ? row.status : 'active',
    source: row.source || row['Source'] || null,
    created_by: user?.id,
  }));

  const { data, error } = await supabase.from('customers').insert(payload).select();
  if (error) throw error;
  return data;
}

// -----------------------------------------------------------------------------
// Customer detail page: timeline (activities + notes + follow-ups merged)
// -----------------------------------------------------------------------------

export async function getCustomerTimeline(customerId) {
  const supabase = createClient();

  const [activities, notes, followUps] = await Promise.all([
    supabase
      .from('activities')
      .select('id, type, description, created_at')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('notes')
      .select('id, title, content, created_at')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
    supabase
      .from('follow_ups')
      .select('id, title, notes, follow_up_date, completed, created_at')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
  ]);

  const timeline = [
    ...(activities.data || []).map((a) => ({
      id: `activity-${a.id}`,
      kind: 'activity',
      type: a.type,
      text: a.description,
      date: a.created_at,
    })),
    ...(notes.data || []).map((n) => ({
      id: `note-${n.id}`,
      kind: 'note',
      type: 'note',
      text: n.title ? `${n.title}: ${n.content}` : n.content,
      date: n.created_at,
    })),
    ...(followUps.data || []).map((f) => ({
      id: `followup-${f.id}`,
      kind: 'follow_up',
      type: 'follow_up',
      text: `Follow-up: ${f.title}${f.completed ? ' (completed)' : ''}`,
      date: f.created_at,
    })),
  ];

  timeline.sort((a, b) => new Date(b.date) - new Date(a.date));
  return timeline;
}

export async function addCustomerActivity(customerId, type, description) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('activities')
    .insert({ customer_id: customerId, type, description, created_by: user?.id });
  if (error) throw error;
}

export async function getCustomerNotes(customerId) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('notes')
    .select('id, title, content, created_at')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addCustomerNote(customerId, content) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('notes')
    .insert({ customer_id: customerId, content, created_by: user?.id });
  if (error) throw error;
}

export async function deleteCustomerNote(id) {
  const supabase = createClient();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}

// -----------------------------------------------------------------------------
// Customer detail page: files (Supabase Storage 'documents' bucket)
// -----------------------------------------------------------------------------

export async function getCustomerFiles(customerId) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('documents')
    .select('id, name, file_path, file_type, size_bytes, created_at')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function uploadCustomerFile(customerId, file) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = `customers/${customerId}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase.storage.from('documents').upload(path, file);
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(path);

  const { error: insertError } = await supabase.from('documents').insert({
    name: file.name,
    file_path: urlData.publicUrl,
    file_type: file.type,
    size_bytes: file.size,
    customer_id: customerId,
    uploaded_by: user?.id,
  });
  if (insertError) throw insertError;
}

export async function deleteCustomerFile(id) {
  const supabase = createClient();
  const { error } = await supabase.from('documents').delete().eq('id', id);
  if (error) throw error;
}
