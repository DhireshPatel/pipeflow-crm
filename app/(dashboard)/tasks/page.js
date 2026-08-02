'use client';

import { useCallback, useEffect, useState } from 'react';
import { ListTodo, Pencil, Trash2, Repeat, CalendarDays } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import TaskFormModal from '@/components/tasks/TaskFormModal';
import { useToast } from '@/hooks/useToast';
import { listTasks, createTask, updateTask, toggleTaskComplete, deleteTask } from '@/services/tasks';
import styles from './tasks.module.css';

const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' };
const PAGE_SIZE = 15;
const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
];

function isOverdue(task) {
  if (task.completed || !task.due_date) return false;
  return task.due_date < new Date().toISOString().slice(0, 10);
}

export default function TasksPage() {
  const { success, error: showError } = useToast();

  const [tasks, setTasks] = useState(null);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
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

  const fetchTasks = useCallback(async () => {
    try {
      const { data, count } = await listTasks({ filter, search: debouncedSearch, page, pageSize: PAGE_SIZE });
      setTasks(data);
      setTotal(count);
    } catch (err) {
      console.error('listTasks failed:', err);
      showError(err?.message || 'Could not load tasks.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, debouncedSearch, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  function openAddModal() {
    setEditingTask(null);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        success('Task updated');
      } else {
        await createTask(payload);
        success('Task added');
      }
      setFormOpen(false);
      fetchTasks();
    } catch (err) {
      showError(err.message || 'Could not save this task.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(task) {
    const previous = tasks;
    setTasks((current) => current.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    try {
      await toggleTaskComplete(task.id, !task.completed);
    } catch (err) {
      setTasks(previous);
      showError('Could not update this task.');
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      success('Task deleted');
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      showError('Could not delete this task.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle={total ? `${total} total task${total === 1 ? '' : 's'}` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tasks…"
        actionLabel="Add task"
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
        {tasks === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks found"
            description="Add a task to start tracking your to-dos."
            actionLabel="Add task"
            onAction={openAddModal}
          />
        ) : (
          <div className={styles.list}>
            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: i * 0.02 }}
                className={styles.row}
              >
                <button
                  className={`${styles.checkbox} ${task.completed ? styles.checked : ''}`}
                  onClick={() => handleToggle(task)}
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as complete'}
                >
                  {task.completed && '✓'}
                </button>

                <div className={styles.rowInfo}>
                  <p className={`${styles.title} ${task.completed ? styles.titleDone : ''}`}>{task.title}</p>
                  {task.description && <p className={styles.description}>{task.description}</p>}
                  <div className={styles.metaRow}>
                    {task.due_date && (
                      <span className={`${styles.metaItem} ${isOverdue(task) ? styles.overdue : ''}`}>
                        <CalendarDays size={12} />
                        {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    {task.is_recurring && (
                      <span className={styles.metaItem}>
                        <Repeat size={12} /> Recurring
                      </span>
                    )}
                    {task.assigned?.full_name && <span className={styles.metaItem}>{task.assigned.full_name}</span>}
                  </div>
                </div>

                <Badge tone={PRIORITY_TONE[task.priority] || 'neutral'}>{task.priority}</Badge>

                <div className={styles.rowActions}>
                  <button
                    className={styles.actionBtn}
                    onClick={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}
                    aria-label="Edit task"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className={`${styles.actionBtn} ${styles.danger}`}
                    onClick={() => setDeleteTarget(task)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {tasks && tasks.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <TaskFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        task={editingTask}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this task?"
        description={`This will permanently remove "${deleteTarget?.title || 'this task'}".`}
      />
    </div>
  );
}
