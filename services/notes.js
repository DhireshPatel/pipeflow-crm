import { createClient } from '@/lib/supabase/client';

const NOTE_COLUMNS = 'id, title, content, customer_id, created_at, updated_at, customer:customers(id, full_name)';

export async function listNotes({ search = '', page = 1, pageSize = 12 } = {}) {
  const supabase = createClient();
  let query = supabase.from('notes').select(NOTE_COLUMNS, { count: 'exact' });

  if (search) query = query.ilike('content', `%${search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: data || [], count: count || 0 };
}

export async function createNote(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('notes')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateNote(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('notes').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteNote(id) {
  const supabase = createClient();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}
