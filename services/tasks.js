import { createClient } from '@/lib/supabase/client';

export const TASK_PRIORITIES = ['low', 'medium', 'high'];

const TASK_COLUMNS =
  'id, title, description, due_date, priority, assigned_to, completed, is_recurring, created_at, ' +
  'assigned:profiles!tasks_assigned_to_fkey(id, full_name)';

/**
 * filter: 'all' | 'pending' | 'completed' | 'overdue'
 */
export async function listTasks({ filter = 'all', search = '', page = 1, pageSize = 15 } = {}) {
  const supabase = createClient();
  let query = supabase.from('tasks').select(TASK_COLUMNS, { count: 'exact' });

  if (search) query = query.ilike('title', `%${search}%`);

  if (filter === 'pending') {
    query = query.eq('completed', false);
  } else if (filter === 'completed') {
    query = query.eq('completed', true);
  } else if (filter === 'overdue') {
    const today = new Date().toISOString().slice(0, 10);
    query = query.eq('completed', false).lt('due_date', today);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order('completed', { ascending: true }).order('due_date', { ascending: true }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

export async function createTask(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTask(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('tasks').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function toggleTaskComplete(id, completed) {
  return updateTask(id, { completed });
}

export async function deleteTask(id) {
  const supabase = createClient();
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}
