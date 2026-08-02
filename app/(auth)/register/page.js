'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import sharedStyles from '../auth-form.module.css';

// Simple heuristic password strength scorer (0-4).
function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = ['#dc2626', '#dc2626', '#f59e0b', '#2563eb', '#16a34a'];

export default function RegisterPage() {
  const { signUp } = useAuth();
  const { error: showError } = useToast();
  const router = useRouter();

  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function validate() {
    const next = {};
    if (!form.fullName) next.fullName = 'Full name is required';
    if (!form.email) next.email = 'Email is required';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.fullName);
    setLoading(false);

    if (error) {
      showError(error.message || 'Unable to create your account.');
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={sharedStyles.successBox}
      >
        <div className={sharedStyles.successIcon}>
          <CheckCircle2 size={28} />
        </div>
        <h1 className={sharedStyles.title}>Check your inbox</h1>
        <p className={sharedStyles.subtitle}>
          We sent a verification link to <strong>{form.email}</strong>. Confirm your email to
          activate your account.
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
      <h1 className={sharedStyles.title}>Create your account</h1>
      <p className={sharedStyles.subtitle}>Start managing your pipeline in minutes.</p>

      <form onSubmit={handleSubmit} className={sharedStyles.form} noValidate>
        <Input
          label="Full name"
          name="fullName"
          placeholder="Jane Cooper"
          icon={User}
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
          autoComplete="name"
        />
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@company.com"
          icon={Mail}
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />
        <div>
          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            icon={Lock}
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
          />
          {form.password && (
            <>
              <div className={sharedStyles.strengthBar}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={sharedStyles.strengthSegment}
                    style={{
                      background: i < strength ? STRENGTH_COLORS[strength] : undefined,
                    }}
                  />
                ))}
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 6 }}>
                {STRENGTH_LABELS[strength]}
              </p>
            </>
          )}
        </div>

        <Button type="submit" fullWidth loading={loading}>
          Create account
        </Button>
      </form>

      <p className={sharedStyles.footerText}>
        Already have an account?{' '}
        <Link href="/login" className={sharedStyles.link}>
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
