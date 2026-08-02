'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import sharedStyles from '../auth-form.module.css';

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const { error: showError } = useToast();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) {
      setError('Enter your email address');
      return;
    }
    setError('');
    setLoading(true);
    const { error: reqError } = await sendPasswordReset(email);
    setLoading(false);

    if (reqError) {
      showError(reqError.message || 'Could not send the reset link.');
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={sharedStyles.successBox}
      >
        <div className={sharedStyles.successIcon}>
          <CheckCircle2 size={28} />
        </div>
        <h1 className={sharedStyles.title}>Reset link sent</h1>
        <p className={sharedStyles.subtitle}>
          If an account exists for <strong>{email}</strong>, you&apos;ll receive an email with
          instructions to reset your password shortly.
        </p>
        <Link href="/login">
          <Button variant="secondary">Back to sign in</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link href="/login" className={sharedStyles.link} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back
      </Link>
      <h1 className={sharedStyles.title}>Forgot your password?</h1>
      <p className={sharedStyles.subtitle}>
        Enter the email linked to your account and we&apos;ll send you a reset link.
      </p>

      <form onSubmit={handleSubmit} className={sharedStyles.form} noValidate>
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          autoComplete="email"
        />
        <Button type="submit" fullWidth loading={loading}>
          Send reset link
        </Button>
      </form>
    </motion.div>
  );
}
