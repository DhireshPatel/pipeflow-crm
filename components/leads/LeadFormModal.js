'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listTeamMembers } from '@/services/team';
import { LEAD_STATUSES, LEAD_PRIORITIES } from '@/services/leads';
import styles from './LeadFormModal.module.css';

const EMPTY_FORM = {
  name: '',
  company: '',
  email: '',
  phone: '',
  budget: '',
  source: '',
  interest: '',
  priority: 'medium',
  status: 'new',
  expected_closing_date: '',
  probability: 20,
  assigned_to: '',
  notes: '',
};

export default function LeadFormModal({ open, onClose, lead, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    if (open) listTeamMembers().then(setTeamMembers).catch(() => setTeamMembers([]));
  }, [open]);

  useEffect(() => {
    if (lead) {
      setForm({
        ...EMPTY_FORM,
        ...lead,
        budget: lead.budget ?? '',
        assigned_to: lead.assigned_to || '',
        expected_closing_date: lead.expected_closing_date || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [lead, open]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Lead name is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      budget: form.budget === '' ? null : Number(form.budget),
      probability: Number(form.probability) || 0,
      assigned_to: form.assigned_to || null,
      expected_closing_date: form.expected_closing_date || null,
    };
    delete payload.assigned; // joined field, not a real column
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={lead ? 'Edit lead' : 'Add lead'} width={620}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.grid2}>
          <Input label="Lead name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
          <Input label="Company" name="company" value={form.company} onChange={handleChange} />
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <Input label="Budget" name="budget" type="number" value={form.budget} onChange={handleChange} />
          <Input label="Source" name="source" value={form.source} onChange={handleChange} placeholder="e.g. Website, Referral" />
          <Input label="Interest" name="interest" value={form.interest} onChange={handleChange} placeholder="Product / service interested in" />
          <Select
            label="Priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            options={LEAD_PRIORITIES}
          />
          <Select label="Status" name="status" value={form.status} onChange={handleChange} options={LEAD_STATUSES} />
          <Input
            label="Expected closing date"
            name="expected_closing_date"
            type="date"
            value={form.expected_closing_date}
            onChange={handleChange}
          />
          <Input
            label="Probability (%)"
            name="probability"
            type="number"
            min={0}
            max={100}
            value={form.probability}
            onChange={handleChange}
          />
          <Select
            label="Assigned employee"
            name="assigned_to"
            value={form.assigned_to}
            onChange={handleChange}
            options={[{ value: '', label: 'Unassigned' }, ...teamMembers.map((m) => ({ value: m.id, label: m.full_name || 'Unnamed' }))]}
          />
        </div>

        <Textarea label="Notes" name="notes" value={form.notes} onChange={handleChange} rows={3} />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {lead ? 'Save changes' : 'Add lead'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
