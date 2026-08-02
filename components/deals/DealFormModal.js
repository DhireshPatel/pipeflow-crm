'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listTeamMembers } from '@/services/team';
import { listCustomerOptions } from '@/services/customers';
import { DEAL_STAGES } from '@/services/deals';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = {
  title: '',
  customer_id: '',
  amount: '',
  stage: 'prospecting',
  expected_closing: '',
  probability: 20,
  owner: '',
  products: '',
  notes: '',
};

export default function DealFormModal({ open, onClose, deal, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [teamMembers, setTeamMembers] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    if (open) {
      listTeamMembers().then(setTeamMembers).catch(() => setTeamMembers([]));
      listCustomerOptions().then(setCustomers).catch(() => setCustomers([]));
    }
  }, [open]);

  useEffect(() => {
    if (deal) {
      setForm({
        ...EMPTY_FORM,
        ...deal,
        amount: deal.amount ?? '',
        customer_id: deal.customer_id || '',
        owner: deal.owner || '',
        expected_closing: deal.expected_closing || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [deal, open]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!form.title.trim()) next.title = 'Deal title is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title,
      customer_id: form.customer_id || null,
      amount: form.amount === '' ? 0 : Number(form.amount),
      stage: form.stage,
      expected_closing: form.expected_closing || null,
      probability: Number(form.probability) || 0,
      owner: form.owner || null,
      products: form.products,
      notes: form.notes,
    };
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={deal ? 'Edit deal' : 'Add deal'} width={620}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.grid2}>
          <Input label="Deal title" name="title" value={form.title} onChange={handleChange} error={errors.title} className={styles.spanFull} />
          <Select
            label="Customer"
            name="customer_id"
            value={form.customer_id}
            onChange={handleChange}
            options={[{ value: '', label: 'No customer linked' }, ...customers.map((c) => ({ value: c.id, label: c.company ? `${c.full_name} (${c.company})` : c.full_name }))]}
          />
          <Input label="Amount" name="amount" type="number" value={form.amount} onChange={handleChange} />
          <Select label="Stage" name="stage" value={form.stage} onChange={handleChange} options={DEAL_STAGES} />
          <Input
            label="Expected closing"
            name="expected_closing"
            type="date"
            value={form.expected_closing}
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
            label="Owner"
            name="owner"
            value={form.owner}
            onChange={handleChange}
            options={[{ value: '', label: 'Unassigned' }, ...teamMembers.map((m) => ({ value: m.id, label: m.full_name || 'Unnamed' }))]}
          />
          <Input label="Products" name="products" value={form.products} onChange={handleChange} placeholder="Comma-separated" className={styles.spanFull} />
        </div>

        <Textarea label="Notes" name="notes" value={form.notes} onChange={handleChange} rows={3} />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {deal ? 'Save changes' : 'Add deal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
