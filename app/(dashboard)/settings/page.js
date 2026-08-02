'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Building2, Shield, Bell, KeyRound, Mail, DatabaseBackup, User } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import CompanyInfoTab from './tabs/CompanyInfoTab';
import SecurityTab from './tabs/SecurityTab';
import ComingSoonTab from './tabs/ComingSoonTab';
import styles from './settings.module.css';

const TABS = [
  { key: 'company', label: 'Company Info', icon: Building2 },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'api', label: 'API Keys', icon: KeyRound },
  { key: 'email', label: 'Email Settings', icon: Mail },
  { key: 'backup', label: 'Backup', icon: DatabaseBackup },
];

export default function SettingsPage() {
  const [tab, setTab] = useState('company');

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your company, security and workspace preferences" />

      <div className={styles.layout}>
        <nav className={styles.sideNav}>
          <Link href="/settings/profile" className={styles.sideNavItem}>
            <User size={15} /> My Profile
          </Link>
          <div className={styles.sideNavDivider} />
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`${styles.sideNavItem} ${tab === t.key ? styles.sideNavItemActive : ''}`}
              onClick={() => setTab(t.key)}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </nav>

        <div className={`card ${styles.contentCard}`}>
          {tab === 'company' && <CompanyInfoTab />}
          {tab === 'security' && <SecurityTab />}
          {tab === 'notifications' && (
            <ComingSoonTab
              title="Notification preferences"
              description="Email/in-app notification toggles per event type (new lead, deal won, task due, etc). Needs a notification-preferences table and a dispatch mechanism (e.g. Supabase Edge Functions + a queue) — not wired up yet."
            />
          )}
          {tab === 'api' && (
            <ComingSoonTab
              title="API keys"
              description="Generate scoped API keys for integrations. Needs a secure key-generation and storage flow (hashed keys, scopes, rotation) on the backend — not wired up yet."
            />
          )}
          {tab === 'email' && (
            <ComingSoonTab
              title="Email sending settings"
              description="Connect an SMTP/email provider (Resend, SendGrid, Postmark) so Compose Email and Team invites actually deliver. Needs a Supabase Edge Function with provider credentials — not wired up yet."
            />
          )}
          {tab === 'backup' && (
            <ComingSoonTab
              title="Backup & export"
              description="Scheduled full-database backups/exports. Supabase projects already have point-in-time recovery on paid plans — a one-click manual export here would call a Postgres dump via an Edge Function, not wired up yet."
            />
          )}
        </div>
      </div>
    </div>
  );
}
