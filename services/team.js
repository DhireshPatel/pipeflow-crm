// Reusable across every module that needs an "assign to" dropdown
// (Customers, Leads, Deals, Tasks, Follow Ups) and later Module 14 (Team).

import { createClient } from '@/lib/supabase/client';

export async function listTeamMembers() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, avatar_url, created_at')
    .order('full_name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function updateMemberRole(id, role) {
  const supabase = createClient();
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function listTeamInvites() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('team_invites')
    .select('id, email, role, status, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * Records a pending invite. Note: sending the actual invite email requires
 * a backend email integration (e.g. a Supabase Edge Function + Resend/
 * SendGrid) that isn't wired up in this project yet — this only stores the
 * invite as 'pending' so the flow and UI are ready to connect to one.
 */
export async function createTeamInvite(email, role) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('team_invites')
    .insert({ email, role, invited_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTeamInvite(id) {
  const supabase = createClient();
  const { error } = await supabase.from('team_invites').delete().eq('id', id);
  if (error) throw error;
}
