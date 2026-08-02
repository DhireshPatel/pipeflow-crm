'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listCustomerOptions } from '@/services/customers';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = { title: '', content: '', customer_id: '' };

export default function NoteFormModal({ open, onClose, note, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    if (open) listCustomerOptions().then(setCustomers).catch(() => setCustomers([]));
  }, [open]);

  useEffect(() => {
    if (note) {
      setForm({ ...EMPTY_FORM, ...note, customer_id: note.customer_id || '' });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [note, open]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!form.content.trim()) next.content = 'Note content is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title: form.title || null,
      content: form.content,
      customer_id: form.customer_id || null,
    };
    delete payload.customer;
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={note ? 'Edit note' : 'Add note'} width={520}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input label="Title (optional)" name="title" value={form.title} onChange={handleChange} />
        <Textarea label="Note" name="content" value={form.content} onChange={handleChange} error={errors.content} rows={5} />
        <Select
          label="Link to customer (optional)"
          name="customer_id"
          value={form.customer_id}
          onChange={handleChange}
          options={[{ value: '', label: 'None' }, ...customers.map((c) => ({ value: c.id, label: c.full_name }))]}
        />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {note ? 'Save changes' : 'Add note'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
