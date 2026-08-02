// Data-fetching layer for the Dashboard module. Keeping every Supabase
// query here (instead of inline in the page) means the page component
// stays focused on layout, and these functions are reusable/testable.

import { createClient } from '@/lib/supabase/client';

function monthLabel(date) {
  return date.toLocaleDateString('en-US', { month: 'short' });
}

// Builds the last `count` months as { key: 'YYYY-MM', label: 'Jan' } tuples,
// oldest first, so chart buckets always show even for months with no data.
function lastMonths(count) {
  const months = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: monthLabel(d), date: d });
  }
  return months;
}

/**
 * Top stat cards: total/active customers, new/qualified leads, won/lost
 * deals, revenue, pending tasks, today's follow-ups, upcoming meetings.
 */
export async function getDashboardStats() {
  const supabase = createClient();
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const [
    totalCustomers,
    activeCustomers,
    newLeads,
    qualifiedLeads,
    wonDeals,
    lostDeals,
    wonDealsAmount,
    pendingTasks,
    todayFollowUps,
    upcomingFollowUps,
  ] = await Promise.all([
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'qualified'),
    supabase.from('deals').select('id', { count: 'exact', head: true }).eq('stage', 'won'),
    supabase.from('deals').select('id', { count: 'exact', head: true }).eq('stage', 'lost'),
    supabase.from('deals').select('amount').eq('stage', 'won'),
    supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('completed', false),
    supabase
      .from('follow_ups')
      .select('id', { count: 'exact', head: true })
      .eq('follow_up_date', today),
    supabase
      .from('follow_ups')
      .select('id', { count: 'exact', head: true })
      .gte('follow_up_date', today)
      .lte('follow_up_date', nextWeek),
  ]);

  const revenue = (wonDealsAmount.data || []).reduce((sum, d) => sum + Number(d.amount || 0), 0);

  return {
    totalCustomers: totalCustomers.count || 0,
    activeCustomers: activeCustomers.count || 0,
    newLeads: newLeads.count || 0,
    qualifiedLeads: qualifiedLeads.count || 0,
    wonDeals: wonDeals.count || 0,
    lostDeals: lostDeals.count || 0,
    revenue,
    pendingTasks: pendingTasks.count || 0,
    todayFollowUps: todayFollowUps.count || 0,
    upcomingMeetings: upcomingFollowUps.count || 0,
  };
}

/** Revenue Chart — won-deal revenue for each of the last 6 months. */
export async function getRevenueTrend() {
  const supabase = createClient();
  const months = lastMonths(6);
  const from = months[0].date.toISOString();

  const { data } = await supabase
    .from('deals')
    .select('amount, updated_at')
    .eq('stage', 'won')
    .gte('updated_at', from);

  const totals = Object.fromEntries(months.map((m) => [m.key, 0]));
  (data || []).forEach((row) => {
    const d = new Date(row.updated_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in totals) totals[key] += Number(row.amount || 0);
  });

  return {
    labels: months.map((m) => m.label),
    values: months.map((m) => totals[m.key]),
  };
}

/** Lead Conversion Chart — count of leads in each pipeline status. */
export async function getLeadConversion() {
  const supabase = createClient();
  const { data } = await supabase.from('leads').select('status');

  const counts = { new: 0, contacted: 0, qualified: 0, lost: 0 };
  (data || []).forEach((row) => {
    if (row.status in counts) counts[row.status] += 1;
  });

  return {
    labels: ['New', 'Contacted', 'Qualified', 'Lost'],
    values: [counts.new, counts.contacted, counts.qualified, counts.lost],
  };
}

/** Monthly Growth Chart — new customers added in each of the last 6 months. */
export async function getMonthlyGrowth() {
  const supabase = createClient();
  const months = lastMonths(6);
  const from = months[0].date.toISOString();

  const { data } = await supabase.from('customers').select('created_at').gte('created_at', from);

  const totals = Object.fromEntries(months.map((m) => [m.key, 0]));
  (data || []).forEach((row) => {
    const d = new Date(row.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key in totals) totals[key] += 1;
  });

  return {
    labels: months.map((m) => m.label),
    values: months.map((m) => totals[m.key]),
  };
}

/** Lead Source Chart — leads grouped by where they came from. */
export async function getLeadSources() {
  const supabase = createClient();
  const { data } = await supabase.from('leads').select('source');

  const counts = {};
  (data || []).forEach((row) => {
    const source = row.source || 'Unknown';
    counts[source] = (counts[source] || 0) + 1;
  });

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return {
    labels: entries.map(([label]) => label),
    values: entries.map(([, value]) => value),
  };
}

/** Customer Activity Timeline — activity volume for each of the last 7 days. */
export async function getActivityTimeline() {
  const supabase = createClient();
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
    });
  }
  const from = days[0].key;

  const { data } = await supabase.from('activities').select('created_at').gte('created_at', from);

  const totals = Object.fromEntries(days.map((d) => [d.key, 0]));
  (data || []).forEach((row) => {
    const key = row.created_at.slice(0, 10);
    if (key in totals) totals[key] += 1;
  });

  return {
    labels: days.map((d) => d.label),
    values: days.map((d) => totals[d.key]),
  };
}

/** Latest Customers list (5 most recently added). */
export async function getLatestCustomers() {
  const supabase = createClient();
  const { data } = await supabase
    .from('customers')
    .select('id, full_name, company, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5);
  return data || [];
}

/** Latest Deals list (5 most recently updated). */
export async function getLatestDeals() {
  const supabase = createClient();
  const { data } = await supabase
    .from('deals')
    .select('id, title, amount, stage, updated_at')
    .order('updated_at', { ascending: false })
    .limit(5);
  return data || [];
}

/** Recent Activities feed (6 most recent, any type). */
export async function getRecentActivities() {
  const supabase = createClient();
  const { data } = await supabase
    .from('activities')
    .select('id, type, description, created_at')
    .order('created_at', { ascending: false })
    .limit(6);
  return data || [];
}
