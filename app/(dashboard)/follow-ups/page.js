'use client';

import { useCallback, useEffect, useState } from 'react';
import { Clock, Pencil, Trash2, Building2, CalendarClock } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import FollowUpFormModal from '@/components/followups/FollowUpFormModal';
import { useToast } from '@/hooks/useToast';
import {
  listFollowUps,
  createFollowUp,
  updateFollowUp,
  toggleFollowUpComplete,
  deleteFollowUp,
} from '@/services/followUps';
import styles from '../tasks/tasks.module.css';

const PAGE_SIZE = 15;
const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: "Today" },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'History' },
];

export default function FollowUpsPage() {
  const { success, error: showError } = useToast();

  const [followUps, setFollowUps] = useState(null);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingFollowUp, setEditingFollowUp] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchFollowUps = useCallback(async () => {
    try {
      const { data, count } = await listFollowUps({ filter, search: debouncedSearch, page, pageSize: PAGE_SIZE });
      setFollowUps(data);
      setTotal(count);
    } catch (err) {
      console.error('listFollowUps failed:', err);
      showError(err?.message || 'Could not load follow-ups.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, debouncedSearch, page]);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  function openAddModal() {
    setEditingFollowUp(null);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingFollowUp) {
        await updateFollowUp(editingFollowUp.id, payload);
        success('Follow-up updated');
      } else {
        await createFollowUp(payload);
        success('Follow-up scheduled');
      }
      setFormOpen(false);
      fetchFollowUps();
    } catch (err) {
      showError(err.message || 'Could not save this follow-up.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(followUp) {
    const previous = followUps;
    setFollowUps((current) =>
      current.map((f) => (f.id === followUp.id ? { ...f, completed: !f.completed } : f))
    );
    try {
      await toggleFollowUpComplete(followUp.id, !followUp.completed);
    } catch (err) {
      setFollowUps(previous);
      showError('Could not update this follow-up.');
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteFollowUp(deleteTarget.id);
      success('Follow-up deleted');
      setDeleteTarget(null);
      fetchFollowUps();
    } catch (err) {
      showError('Could not delete this follow-up.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Follow Ups"
        subtitle={total ? `${total} total follow-up${total === 1 ? '' : 's'}` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search follow-ups…"
        actionLabel="Add follow-up"
        onAction={openAddModal}
      />

      <div className={styles.filterTabs}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`${styles.filterTab} ${filter === f.key ? styles.filterTabActive : ''}`}
            onClick={() => {
              setFilter(f.key);
              setPage(1);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={`card ${styles.listCard}`}>
        {followUps === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : followUps.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No follow-ups found"
            description="Schedule a follow-up to stay on top of your customers."
            actionLabel="Add follow-up"
            onAction={openAddModal}
          />
        ) : (
          <div className={styles.list}>
            {followUps.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: i * 0.02 }}
                className={styles.row}
              >
                <button
                  className={`${styles.checkbox} ${f.completed ? styles.checked : ''}`}
                  onClick={() => handleToggle(f)}
                  aria-label={f.completed ? 'Mark as pending' : 'Mark as complete'}
                >
                  {f.completed && '✓'}
                </button>

                <div className={styles.rowInfo}>
                  <p className={`${styles.title} ${f.completed ? styles.titleDone : ''}`}>{f.title}</p>
                  {f.notes && <p className={styles.description}>{f.notes}</p>}
                  <div className={styles.metaRow}>
                    <span className={styles.metaItem}>
                      <CalendarClock size={12} />
                      {new Date(f.follow_up_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      {f.follow_up_time ? ` · ${f.follow_up_time.slice(0, 5)}` : ''}
                    </span>
                    {f.customer && (
                      <span className={styles.metaItem}>
                        <Building2 size={12} /> {f.customer.full_name}
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.rowActions}>
                  <button
                    className={styles.actionBtn}
                    onClick={() => {
                      setEditingFollowUp(f);
                      setFormOpen(true);
                    }}
                    aria-label="Edit follow-up"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className={`${styles.actionBtn} ${styles.danger}`}
                    onClick={() => setDeleteTarget(f)}
                    aria-label="Delete follow-up"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {followUps && followUps.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <FollowUpFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        followUp={editingFollowUp}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this follow-up?"
        description={`This will permanently remove "${deleteTarget?.title || 'this follow-up'}".`}
      />
    </div>
  );
}
