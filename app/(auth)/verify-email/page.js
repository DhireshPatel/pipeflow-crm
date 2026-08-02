'use client';

import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import sharedStyles from '../auth-form.module.css';

// Landing page after the user clicks the verification link in their email.
// Supabase confirms the email server-side via the link's token; this page
// just gives the user a clear confirmation and a way back into the app.
export default function VerifyEmailPage() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={sharedStyles.successBox}
    >
      <div className={sharedStyles.successIcon}>
        <MailCheck size={28} />
      </div>
      <h1 className={sharedStyles.title}>Email verified</h1>
      <p className={sharedStyles.subtitle}>
        Your email has been confirmed. You can now sign in to your workspace.
      </p>
      <Link href="/login">
        <Button>Continue to sign in</Button>
      </Link>
    </motion.div>
  );
}
