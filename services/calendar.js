import { createClient } from '@/lib/supabase/client';

/**
 * Returns all calendar-relevant events (tasks with a due date, follow-ups,
 * and deals with an expected closing date) that fall within [from, to]
 * (inclusive, 'YYYY-MM-DD' strings), normalized to a common shape:
 * { id, date, title, type: 'task' | 'follow_up' | 'deal' }
 */
export async function getCalendarEvents(from, to) {
  const supabase = createClient();

  const [tasks, followUps, deals] = await Promise.all([
    supabase.from('tasks').select('id, title, due_date, completed').gte('due_date', from).lte('due_date', to),
    supabase
      .from('follow_ups')
      .select('id, title, follow_up_date, follow_up_time, completed')
      .gte('follow_up_date', from)
      .lte('follow_up_date', to),
    supabase
      .from('deals')
      .select('id, title, expected_closing, stage')
      .gte('expected_closing', from)
      .lte('expected_closing', to),
  ]);

  const events = [
    ...(tasks.data || []).map((t) => ({
      id: `task-${t.id}`,
      recordId: t.id,
      date: t.due_date,
      title: t.title,
      type: 'task',
      done: t.completed,
    })),
    ...(followUps.data || []).map((f) => ({
      id: `followup-${f.id}`,
      recordId: f.id,
      date: f.follow_up_date,
      title: f.title,
      type: 'follow_up',
      done: f.completed,
    })),
    ...(deals.data || []).map((d) => ({
      id: `deal-${d.id}`,
      recordId: d.id,
      date: d.expected_closing,
      title: d.title,
      type: 'deal',
      done: d.stage === 'won' || d.stage === 'lost',
    })),
  ];

  return events;
}
