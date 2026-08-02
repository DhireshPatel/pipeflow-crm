import { createClient } from '@/lib/supabase/client';
import { listTeamMembers } from './team';

/** Revenue Report — every won deal, most recent first. */
export async function getRevenueReport() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('deals')
    .select('id, title, amount, updated_at, customer:customers(full_name, company)')
    .eq('stage', 'won')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Customer Report — every customer with key classification fields. */
export async function getCustomerReport() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('customers')
    .select('id, full_name, company, status, industry, source, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Lead Report — every lead with pipeline classification fields. */
export async function getLeadReport() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('leads')
    .select('id, name, company, status, priority, source, probability, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * Employee/Team Performance Report — for each team member: customers
 * assigned, leads assigned, deals won (count + value), tasks completed.
 */
export async function getTeamPerformanceReport() {
  const supabase = createClient();
  const members = await listTeamMembers();

  const rows = await Promise.all(
    members.map(async (member) => {
      const [customers, leads, wonDeals, tasksCompleted] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true }).eq('assigned_to', member.id),
        supabase.from('leads').select('id', { count: 'exact', head: true }).eq('assigned_to', member.id),
        supabase.from('deals').select('amount').eq('owner', member.id).eq('stage', 'won'),
        supabase
          .from('tasks')
          .select('id', { count: 'exact', head: true })
          .eq('assigned_to', member.id)
          .eq('completed', true),
      ]);

      const wonValue = (wonDeals.data || []).reduce((sum, d) => sum + Number(d.amount || 0), 0);

      return {
        id: member.id,
        name: member.full_name || 'Unnamed',
        role: member.role,
        customers: customers.count || 0,
        leads: leads.count || 0,
        dealsWon: wonDeals.data?.length || 0,
        revenueWon: wonValue,
        tasksCompleted: tasksCompleted.count || 0,
      };
    })
  );

  return rows;
}
