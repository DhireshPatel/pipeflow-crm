'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, Phone, Mail, Users, CheckSquare, StickyNote, Trash2, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import { useToast } from '@/hooks/useToast';
import { listActivities, createActivity, deleteActivity, ACTIVITY_TYPES } from '@/services/activities';
import { listCustomerOptions } from '@/services/customers';
import styles from './activities.module.css';

const PAGE_SIZE = 15;

const TYPE_META = {
  call: { icon: Phone, tone: 'primary' },
  email: { icon: Mail, tone: 'warning' },
  meeting: { icon: Users, tone: 'success' },
  task: { icon: CheckSquare, tone: 'primary' },
  note: { icon: StickyNote, tone: 'neutral' },
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ActivitiesPage() {
  const { success, error: showError } = useToast();

  const [activities, setActivities] = useState(null);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [customers, setCustomers] = useState([]);

  const [form, setForm] = useState({ type: 'call', description: '', customer_id: '' });
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchActivities = useCallback(async () => {
    try {
      const { data, count } = await listActivities({ type: typeFilter, search: debouncedSearch, page, pageSize: PAGE_SIZE });
      setActivities(data);
      setTotal(count);
    } catch (err) {
      console.error('listActivities failed:', err);
      showError(err?.message || 'Could not load activities.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, debouncedSearch, page]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  useEffect(() => {
    listCustomerOptions().then(setCustomers).catch(() => setCustomers([]));
  }, []);

  async function handleLogActivity(e) {
    e.preventDefault();
    if (!form.description.trim()) return;
    setLogging(true);
    try {
      await createActivity({
        type: form.type,
        description: form.description.trim(),
        customer_id: form.customer_id || null,
      });
      setForm({ type: form.type, description: '', customer_id: '' });
      success('Activity logged');
      fetchActivities();
    } catch (err) {
      showError(err.message || 'Could not log this activity.');
    } finally {
      setLogging(false);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteActivity(id);
      fetchActivities();
    } catch (err) {
      showError('Could not delete this activity.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Activities"
        subtitle={total ? `${total} logged` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search activities…"
      >
        <Select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          options={[{ value: 'all', label: 'All types' }, ...ACTIVITY_TYPES.map((t) => ({ value: t, label: t }))]}
          className={styles.filterSelect}
        />
      </PageHeader>

      <div className={`card ${styles.formCard}`}>
        <form onSubmit={handleLogActivity} className={styles.form}>
          <Select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            options={ACTIVITY_TYPES}
            className={styles.typeSelect}
          />
          <input
            className={styles.input}
            placeholder="What happened? e.g. Called about renewal…"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Select
            value={form.customer_id}
            onChange={(e) => setForm((f) => ({ ...f, customer_id: e.target.value }))}
            options={[{ value: '', label: 'No customer' }, ...customers.map((c) => ({ value: c.id, label: c.full_name }))]}
            className={styles.customerSelect}
          />
          <Button type="submit" loading={logging}>
            Log activity
          </Button>
        </form>
      </div>

      <div className={`card ${styles.feedCard}`}>
        {activities === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <EmptyState icon={Activity} title="No activity logged yet" description="Log a call, email, meeting or note above to get started." />
        ) : (
          <div className={styles.feed}>
            {activities.map((activity, i) => {
              const meta = TYPE_META[activity.type] || TYPE_META.note;
              const Icon = meta.icon;
              return (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: i * 0.02 }}
                  className={styles.feedItem}
                >
                  <span className={`${styles.iconAvatar} ${styles[meta.tone]}`}>
                    <Icon size={15} />
                  </span>
                  <div className={styles.feedInfo}>
                    <p className={styles.feedText}>{activity.description}</p>
                    <div className={styles.feedMeta}>
                      <span>{timeAgo(activity.created_at)}</span>
                      {activity.customer && (
                        <span className={styles.feedCustomer}>
                          <Building2 size={11} /> {activity.customer.full_name}
                        </span>
                      )}
                    </div>
                  </div>
                  <button className={styles.deleteBtn} onClick={() => handleDelete(activity.id)} aria-label="Delete activity">
                    <Trash2 size={13} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {activities && activities.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}
    </div>
  );
}
