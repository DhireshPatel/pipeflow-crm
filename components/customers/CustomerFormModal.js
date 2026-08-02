'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { listTeamMembers } from '@/services/team';
import { CUSTOMER_STATUSES } from '@/services/customers';
import styles from './CustomerFormModal.module.css';

const EMPTY_FORM = {
  full_name: '',
  company: '',
  email: '',
  phone: '',
  whatsapp: '',
  website: '',
  address: '',
  city: '',
  state: '',
  country: '',
  postal_code: '',
  industry: '',
  status: 'active',
  source: '',
  assigned_to: '',
  tags: '',
  birthday: '',
  notes: '',
};

/**
 * Add/Edit customer form. Pass `customer` for edit mode (pre-fills the
 * form); omit it for add mode. `onSubmit` receives the cleaned payload.
 */
export default function CustomerFormModal({ open, onClose, customer, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    if (open) listTeamMembers().then(setTeamMembers).catch(() => setTeamMembers([]));
  }, [open]);

  useEffect(() => {
    if (customer) {
      setForm({
        ...EMPTY_FORM,
        ...customer,
        assigned_to: customer.assigned_to || '',
        tags: (customer.tags || []).join(', '),
        birthday: customer.birthday || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [customer, open]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!form.full_name.trim()) next.full_name = 'Full name is required';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      assigned_to: form.assigned_to || null,
      birthday: form.birthday || null,
      tags: form.tags
        ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
    };
    delete payload.assigned; // joined field from the list query, not a column
    onSubmit(payload);
  }

  return (
    <Modal open={open} onClose={onClose} title={customer ? 'Edit customer' : 'Add customer'} width={640}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.sectionTitle}>Basic information</div>
        <div className={styles.grid2}>
          <Input
            label="Full name"
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            error={errors.full_name}
          />
          <Input label="Company" name="company" value={form.company} onChange={handleChange} />
          <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
          <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
          <Input label="WhatsApp" name="whatsapp" value={form.whatsapp} onChange={handleChange} />
          <Input label="Website" name="website" value={form.website} onChange={handleChange} />
        </div>

        <div className={styles.sectionTitle}>Address</div>
        <div className={styles.grid2}>
          <Input label="Address" name="address" value={form.address} onChange={handleChange} className={styles.spanFull} />
          <Input label="City" name="city" value={form.city} onChange={handleChange} />
          <Input label="State" name="state" value={form.state} onChange={handleChange} />
          <Input label="Country" name="country" value={form.country} onChange={handleChange} />
          <Input label="Postal code" name="postal_code" value={form.postal_code} onChange={handleChange} />
        </div>

        <div className={styles.sectionTitle}>Classification</div>
        <div className={styles.grid2}>
          <Input label="Industry" name="industry" value={form.industry} onChange={handleChange} />
          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange}
            options={CUSTOMER_STATUSES}
          />
          <Input label="Source" name="source" value={form.source} onChange={handleChange} placeholder="e.g. Referral, Website" />
          <Select
            label="Assigned employee"
            name="assigned_to"
            value={form.assigned_to}
            onChange={handleChange}
            options={[{ value: '', label: 'Unassigned' }, ...teamMembers.map((m) => ({ value: m.id, label: m.full_name || 'Unnamed' }))]}
          />
          <Input label="Tags" name="tags" value={form.tags} onChange={handleChange} placeholder="vip, enterprise" />
          <Input label="Birthday" name="birthday" type="date" value={form.birthday} onChange={handleChange} />
        </div>

        <Textarea label="Notes" name="notes" value={form.notes} onChange={handleChange} rows={3} />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {customer ? 'Save changes' : 'Add customer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
