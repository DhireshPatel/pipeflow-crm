import { createClient } from '@/lib/supabase/client';

export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'lost'];
export const LEAD_PRIORITIES = ['low', 'medium', 'high'];

const LEAD_COLUMNS =
  'id, name, company, email, phone, budget, source, interest, priority, status, ' +
  'expected_closing_date, probability, assigned_to, notes, created_at, ' +
  'assigned:profiles!leads_assigned_to_fkey(id, full_name)';

export async function listLeads({ search = '' } = {}) {
  const supabase = createClient();
  let query = supabase.from('leads').select(LEAD_COLUMNS).order('created_at', { ascending: false });

  if (search) {
    query = query.or(`name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createLead(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('leads')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateLead(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('leads').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function updateLeadStatus(id, status) {
  return updateLead(id, { status });
}

export async function deleteLead(id) {
  const supabase = createClient();
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
}

/** Convert a qualified lead into a real customer + deal in one step. */
export async function convertLeadToCustomer(lead) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: customer, error } = await supabase
    .from('customers')
    .insert({
      full_name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      status: 'active',
      assigned_to: lead.assigned_to,
      notes: lead.notes,
      created_by: user?.id,
    })
    .select()
    .single();
  if (error) throw error;
  return customer;
}
