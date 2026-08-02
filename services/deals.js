import { createClient } from '@/lib/supabase/client';

export const DEAL_STAGES = ['prospecting', 'proposal', 'negotiation', 'won', 'lost'];

const DEAL_COLUMNS =
  'id, title, customer_id, amount, stage, pipeline, expected_closing, probability, ' +
  'owner, products, notes, created_at, updated_at, ' +
  'customer:customers(id, full_name, company), ' +
  'owner_profile:profiles!deals_owner_fkey(id, full_name)';

export async function listDeals({ search = '' } = {}) {
  const supabase = createClient();
  let query = supabase.from('deals').select(DEAL_COLUMNS).order('created_at', { ascending: false });

  if (search) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createDeal(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('deals')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDeal(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('deals').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function updateDealStage(id, stage) {
  return updateDeal(id, { stage });
}

export async function deleteDeal(id) {
  const supabase = createClient();
  const { error } = await supabase.from('deals').delete().eq('id', id);
  if (error) throw error;
}
