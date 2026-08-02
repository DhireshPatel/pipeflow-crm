'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import styles from '../settings.module.css';

export default function SecurityTab() {
  const { updatePassword } = useAuth();
  const { success, error: showError } = useToast();

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!form.password || form.password.length < 8) next.password = 'Use at least 8 characters';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const { error } = await updatePassword(form.password);
    setSaving(false);

    if (error) {
      showError(error.message || 'Could not update your password.');
      return;
    }
    success('Password updated');
    setForm({ password: '', confirm: '' });
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className={styles.form} style={{ maxWidth: 380 }}>
        <Input label="New password" name="password" type="password" icon={Lock} value={form.password} onChange={handleChange} error={errors.password} />
        <Input label="Confirm password" name="confirm" type="password" icon={Lock} value={form.confirm} onChange={handleChange} error={errors.confirm} />
        <div className={styles.formActions}>
          <Button type="submit" loading={saving}>
            Update password
          </Button>
        </div>
      </form>

      <div className={styles.divider} />

      <div className={styles.comingSoonInline}>
        <p className={styles.comingSoonTitle}>Two-step verification</p>
        <p className={styles.comingSoonText}>
          Add an extra layer of security with an authenticator app. Not wired up yet — hook this up to Supabase Auth&apos;s MFA
          enrollment when you&apos;re ready.
        </p>
        <Button variant="secondary" size="sm" disabled>
          Enable 2FA (coming soon)
        </Button>
      </div>
    </div>
  );
}
