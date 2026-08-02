import { createClient } from '@/lib/supabase/client';

export async function getCompanySettings() {
  const supabase = createClient();
  const { data, error } = await supabase.from('company_settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return data;
}

export async function updateCompanySettings(payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('company_settings').update(payload).eq('id', 1).select().single();
  if (error) throw error;
  return data;
}
