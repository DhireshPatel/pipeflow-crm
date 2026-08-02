import { createClient } from '@/lib/supabase/client';

/** Yearly Sales — won-deal revenue for each of the last 4 years. */
export async function getYearlySales() {
  const supabase = createClient();
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];
  const from = `${years[0]}-01-01`;

  const { data, error } = await supabase.from('deals').select('amount, updated_at').eq('stage', 'won').gte('updated_at', from);
  if (error) throw error;

  const totals = Object.fromEntries(years.map((y) => [y, 0]));
  (data || []).forEach((row) => {
    const year = new Date(row.updated_at).getFullYear();
    if (year in totals) totals[year] += Number(row.amount || 0);
  });

  return {
    labels: years.map(String),
    values: years.map((y) => totals[y]),
  };
}
