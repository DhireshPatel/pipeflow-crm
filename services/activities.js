import { createClient } from '@/lib/supabase/client';

export const ACTIVITY_TYPES = ['call', 'email', 'meeting', 'task', 'note'];

const ACTIVITY_COLUMNS =
  'id, type, description, customer_id, created_at, customer:customers(id, full_name, company)';

export async function listActivities({ type = 'all', search = '', page = 1, pageSize = 15 } = {}) {
  const supabase = createClient();
  let query = supabase.from('activities').select(ACTIVITY_COLUMNS, { count: 'exact' });

  if (type !== 'all') query = query.eq('type', type);
  if (search) query = query.ilike('description', `%${search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

export async function createActivity(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('activities')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteActivity(id) {
  const supabase = createClient();
  const { error } = await supabase.from('activities').delete().eq('id', id);
  if (error) throw error;
}
