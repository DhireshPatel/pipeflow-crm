import { createClient } from '@/lib/supabase/client';

const FOLLOW_UP_COLUMNS =
  'id, title, notes, follow_up_date, follow_up_time, completed, customer_id, created_at, ' +
  'customer:customers(id, full_name, company)';

/**
 * filter: 'all' | 'today' | 'upcoming' | 'completed'
 */
export async function listFollowUps({ filter = 'all', search = '', page = 1, pageSize = 15 } = {}) {
  const supabase = createClient();
  let query = supabase.from('follow_ups').select(FOLLOW_UP_COLUMNS, { count: 'exact' });

  if (search) query = query.ilike('title', `%${search}%`);

  const today = new Date().toISOString().slice(0, 10);
  if (filter === 'today') {
    query = query.eq('follow_up_date', today).eq('completed', false);
  } else if (filter === 'upcoming') {
    query = query.gt('follow_up_date', today).eq('completed', false);
  } else if (filter === 'completed') {
    query = query.eq('completed', true);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order('completed', { ascending: true }).order('follow_up_date', { ascending: true }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

export async function createFollowUp(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('follow_ups')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateFollowUp(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('follow_ups').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function toggleFollowUpComplete(id, completed) {
  return updateFollowUp(id, { completed });
}

export async function deleteFollowUp(id) {
  const supabase = createClient();
  const { error } = await supabase.from('follow_ups').delete().eq('id', id);
  if (error) throw error;
}
