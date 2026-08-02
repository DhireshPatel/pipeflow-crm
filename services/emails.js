import { createClient } from '@/lib/supabase/client';

// -----------------------------------------------------------------------------
// Email templates
// -----------------------------------------------------------------------------

export async function listEmailTemplates() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('email_templates')
    .select('id, name, subject, body, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createEmailTemplate(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('email_templates')
    .insert({ ...payload, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEmailTemplate(id, payload) {
  const supabase = createClient();
  const { data, error } = await supabase.from('email_templates').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteEmailTemplate(id) {
  const supabase = createClient();
  const { error } = await supabase.from('email_templates').delete().eq('id', id);
  if (error) throw error;
}

// -----------------------------------------------------------------------------
// Sent / scheduled emails
// -----------------------------------------------------------------------------

export async function listEmails() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('emails')
    .select('id, to_email, subject, body, status, scheduled_at, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * Records an email as sent/scheduled. Note: this app has no SMTP/email
 * provider wired up, so this only records history — no email is actually
 * delivered. Hook up a Supabase Edge Function + provider (Resend, SendGrid,
 * Postmark, etc.) to make this send for real.
 */
export async function composeEmail(payload) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('emails')
    .insert({ ...payload, sent_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}
