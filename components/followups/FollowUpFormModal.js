'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listCustomerOptions } from '@/services/customers';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = {
  title: '',
  notes: '',
  follow_up_date: '',
  follow_up_time: '',
  customer_id: '',
};

export default function FollowUpFormModal({ open, onClose, followUp, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    if (open) listCustomerOptions().then(setCustomers).catch(() => setCustomers([]));
  }, [open]);

  useEffect(() => {
    if (followUp) {
      setForm({
        ...EMPTY_FORM,
        ...followUp,
        customer_id: followUp.customer_id || '',
        follow_up_time: followUp.follow_up_time || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [followUp, open]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.follow_up_date) next.follow_up_date = 'Date is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title: form.title,
      notes: form.notes,
      follow_up_date: form.follow_up_date,
      follow_up_time: form.follow_up_time || null,
      customer_id: form.customer_id || null,
    };
    delete payload.customer;
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={followUp ? 'Edit follow-up' : 'Add follow-up'} width={560}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input label="Title" name="title" value={form.title} onChange={handleChange} error={errors.title} />

        <div className={styles.grid2}>
          <Input label="Date" name="follow_up_date" type="date" value={form.follow_up_date} onChange={handleChange} error={errors.follow_up_date} />
          <Input label="Time" name="follow_up_time" type="time" value={form.follow_up_time} onChange={handleChange} />
          <Select
            label="Customer"
            name="customer_id"
            value={form.customer_id}
            onChange={handleChange}
            options={[{ value: '', label: 'No customer linked' }, ...customers.map((c) => ({ value: c.id, label: c.full_name }))]}
            className={styles.spanFull}
          />
        </div>

        <Textarea label="Notes" name="notes" value={form.notes} onChange={handleChange} rows={3} />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {followUp ? 'Save changes' : 'Add follow-up'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
