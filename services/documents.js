import { createClient } from '@/lib/supabase/client';

export async function listDocuments({ folder = 'all', search = '' } = {}) {
  const supabase = createClient();
  let query = supabase
    .from('documents')
    .select('id, name, file_path, file_type, size_bytes, folder, customer_id, created_at')
    .order('created_at', { ascending: false });

  if (folder !== 'all') query = query.eq('folder', folder);
  if (search) query = query.ilike('name', `%${search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function listDocumentFolders() {
  const supabase = createClient();
  const { data, error } = await supabase.from('documents').select('folder');
  if (error) throw error;
  return [...new Set((data || []).map((r) => r.folder).filter(Boolean))].sort();
}

export async function uploadDocument(file, folder = 'general') {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = `${folder}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase.storage.from('documents').upload(path, file);
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(path);

  const { data, error } = await supabase
    .from('documents')
    .insert({
      name: file.name,
      file_path: urlData.publicUrl,
      file_type: file.type,
      size_bytes: file.size,
      folder,
      uploaded_by: user?.id,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDocument(id) {
  const supabase = createClient();
  const { error } = await supabase.from('documents').delete().eq('id', id);
  if (error) throw error;
}
