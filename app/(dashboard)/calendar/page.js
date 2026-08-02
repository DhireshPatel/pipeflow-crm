'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckSquare, Clock, Handshake } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { useToast } from '@/hooks/useToast';
import { getCalendarEvents } from '@/services/calendar';
import styles from './calendar.module.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TYPE_META = {
  task: { icon: CheckSquare, tone: 'primary', label: 'Task' },
  follow_up: { icon: Clock, tone: 'warning', label: 'Follow-up' },
  deal: { icon: Handshake, tone: 'success', label: 'Deal closing' },
};

function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

/** Builds the full grid of dates (including leading/trailing days from adjacent months) for a month view. */
function buildMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 = Sunday
  const gridStart = new Date(year, month, 1 - startOffset);

  const days = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function CalendarPage() {
  const { error: showError } = useToast();
  const [monthDate, setMonthDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [events, setEvents] = useState(null);
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));

  const days = buildMonthGrid(monthDate);
  const today = toISODate(new Date());

  const fetchEvents = useCallback(async () => {
    try {
      const from = toISODate(days[0]);
      const to = toISODate(days[days.length - 1]);
      const data = await getCalendarEvents(from, to);
      setEvents(data);
    } catch (err) {
      console.error('getCalendarEvents failed:', err);
      showError(err?.message || 'Could not load calendar events.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthDate]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  function goToMonth(offset) {
    setMonthDate((d) => new Date(d.getFullYear(), d.getMonth() + offset, 1));
  }

  function eventsForDate(dateStr) {
    return (events || []).filter((e) => e.date === dateStr);
  }

  const selectedEvents = eventsForDate(selectedDate);

  return (
    <div>
      <PageHeader title="Calendar" subtitle="Tasks, follow-ups and deal closings in one view" />

      <div className={styles.layout}>
        <div className={`card ${styles.calendarCard}`}>
          <div className={styles.monthHeader}>
            <button className={styles.navBtn} onClick={() => goToMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={16} />
            </button>
            <h2 className={styles.monthTitle}>
              {monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button className={styles.navBtn} onClick={() => goToMonth(1)} aria-label="Next month">
              <ChevronRight size={16} />
            </button>
          </div>

          <div className={styles.weekdayRow}>
            {WEEKDAYS.map((day) => (
              <div key={day} className={styles.weekdayLabel}>
                {day}
              </div>
            ))}
          </div>

          <div className={styles.grid}>
            {days.map((day) => {
              const dateStr = toISODate(day);
              const isCurrentMonth = day.getMonth() === monthDate.getMonth();
              const isToday = dateStr === today;
              const isSelected = dateStr === selectedDate;
              const dayEvents = eventsForDate(dateStr);

              return (
                <button
                  key={dateStr}
                  className={`${styles.dayCell} ${!isCurrentMonth ? styles.otherMonth : ''} ${
                    isSelected ? styles.selected : ''
                  }`}
                  onClick={() => setSelectedDate(dateStr)}
                >
                  <span className={`${styles.dayNumber} ${isToday ? styles.today : ''}`}>{day.getDate()}</span>
                  <div className={styles.dots}>
                    {dayEvents.slice(0, 3).map((e) => (
                      <span key={e.id} className={`${styles.dot} ${styles[TYPE_META[e.type].tone]}`} />
                    ))}
                    {dayEvents.length > 3 && <span className={styles.moreDot}>+{dayEvents.length - 3}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`card ${styles.detailCard}`}>
          <h3 className={styles.detailTitle}>
            {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h3>

          {events === null ? (
            <div className={styles.skeletonList}>
              {[0, 1].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : selectedEvents.length === 0 ? (
            <EmptyState icon={Clock} title="Nothing scheduled" description="No tasks, follow-ups or deal closings on this day." />
          ) : (
            <div className={styles.eventList}>
              {selectedEvents.map((event) => {
                const meta = TYPE_META[event.type];
                const Icon = meta.icon;
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={styles.eventItem}
                  >
                    <span className={`${styles.eventIcon} ${styles[meta.tone]}`}>
                      <Icon size={14} />
                    </span>
                    <div>
                      <p className={`${styles.eventTitle} ${event.done ? styles.eventDone : ''}`}>{event.title}</p>
                      <p className={styles.eventType}>{meta.label}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
