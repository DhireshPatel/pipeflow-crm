'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import sharedStyles from '../auth-form.module.css';

export default function LoginForm() {
  const { signInWithPassword } = useAuth();
  const { success, error: showError } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  function validate() {
    const next = {};
    if (!form.email) next.email = 'Email is required';
    if (!form.password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const { error } = await signInWithPassword(form.email, form.password);
    setLoading(false);

    if (error) {
      showError(error.message || 'Unable to sign in. Check your credentials.');
      return;
    }

    success('Welcome back!');
    const redirectTo = searchParams.get('redirectTo') || '/dashboard';
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h1 className={sharedStyles.title}>Welcome back</h1>
      <p className={sharedStyles.subtitle}>Sign in to continue to your workspace.</p>

      <form onSubmit={handleSubmit} className={sharedStyles.form} noValidate>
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
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <div className={sharedStyles.row}>
          <label className={sharedStyles.checkboxLabel}>
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            Remember me
          </label>
          <Link href="/forgot-password" className={sharedStyles.link}>
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={loading}>
          Sign in
        </Button>
      </form>

      <p className={sharedStyles.footerText}>
        Don&apos;t have an account?{' '}
        <Link href="/register" className={sharedStyles.link}>
          Create one
        </Link>
      </p>
    </motion.div>
  );
}
