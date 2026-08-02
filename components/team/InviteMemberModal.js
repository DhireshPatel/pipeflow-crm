'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import styles from '../leads/LeadFormModal.module.css';

const ROLES = ['admin', 'manager', 'sales_executive'];

export default function InviteMemberModal({ open, onClose, onSubmit, saving }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('sales_executive');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    onSubmit(email.trim(), role);
    setEmail('');
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite team member" width={440}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} placeholder="teammate@company.com" />
        <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)} options={ROLES} />

        <p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
          Note: no email provider is connected yet, so the invite is recorded as &quot;pending&quot; here but no email is actually sent.
        </p>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Send invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
