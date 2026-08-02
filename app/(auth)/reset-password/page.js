'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import sharedStyles from '../auth-form.module.css';

// Reached via the reset-password link Supabase emails to the user.
// Supabase automatically exchanges the URL token for a temporary session,
// which is why updatePassword() below works without re-entering the old one.
export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const { error: showError } = useToast();
  const router = useRouter();

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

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

    setLoading(true);
    const { error } = await updatePassword(form.password);
    setLoading(false);

    if (error) {
      showError(error.message || 'Could not update your password.');
      return;
    }
    setDone(true);
    setTimeout(() => router.push('/login'), 2000);
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={sharedStyles.successBox}
      >
        <div className={sharedStyles.successIcon}>
          <CheckCircle2 size={28} />
        </div>
        <h1 className={sharedStyles.title}>Password updated</h1>
        <p className={sharedStyles.subtitle}>Redirecting you to sign in…</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h1 className={sharedStyles.title}>Set a new password</h1>
      <p className={sharedStyles.subtitle}>Choose a strong password you haven&apos;t used before.</p>

      <form onSubmit={handleSubmit} className={sharedStyles.form} noValidate>
        <Input
          label="New password"
          name="password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="new-password"
        />
        <Input
          label="Confirm password"
          name="confirm"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={form.confirm}
          onChange={handleChange}
          error={errors.confirm}
          autoComplete="new-password"
        />
        <Button type="submit" fullWidth loading={loading}>
          Update password
        </Button>
      </form>
    </motion.div>
  );
}
