'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listTeamMembers } from '@/services/team';
import { TASK_PRIORITIES } from '@/services/tasks';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = {
  title: '',
  description: '',
  due_date: '',
  priority: 'medium',
  assigned_to: '',
  is_recurring: false,
};

export default function TaskFormModal({ open, onClose, task, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    if (open) listTeamMembers().then(setTeamMembers).catch(() => setTeamMembers([]));
  }, [open]);

  useEffect(() => {
    if (task) {
      setForm({ ...EMPTY_FORM, ...task, assigned_to: task.assigned_to || '', due_date: task.due_date || '' });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [task, open]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = 'Task title is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title: form.title,
      description: form.description,
      due_date: form.due_date || null,
      priority: form.priority,
      assigned_to: form.assigned_to || null,
      is_recurring: !!form.is_recurring,
    };
    delete payload.assigned;
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Edit task' : 'Add task'} width={560}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input label="Task title" name="title" value={form.title} onChange={handleChange} error={errors.title} />
        <Textarea label="Description" name="description" value={form.description} onChange={handleChange} rows={3} />

        <div className={styles.grid2}>
          <Input label="Due date" name="due_date" type="date" value={form.due_date} onChange={handleChange} />
          <Select label="Priority" name="priority" value={form.priority} onChange={handleChange} options={TASK_PRIORITIES} />
          <Select
            label="Assign to"
            name="assigned_to"
            value={form.assigned_to}
            onChange={handleChange}
            options={[{ value: '', label: 'Unassigned' }, ...teamMembers.map((m) => ({ value: m.id, label: m.full_name || 'Unnamed' }))]}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 22, fontSize: 13.5, color: 'var(--color-text)' }}>
            <input type="checkbox" name="is_recurring" checked={form.is_recurring} onChange={handleChange} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
            Recurring task
          </label>
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {task ? 'Save changes' : 'Add task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
