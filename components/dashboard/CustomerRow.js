'use client';

import Badge from '@/components/ui/Badge';
import styles from './rows.module.css';

export default function CustomerRow({ customer }) {
  const initials = (customer.full_name || '?').slice(0, 2).toUpperCase();
  return (
    <div className={styles.row}>
      <span className={styles.avatar}>{initials}</span>
      <div className={styles.info}>
        <p className={styles.primary}>{customer.full_name}</p>
        <p className={styles.secondary}>{customer.company || '—'}</p>
      </div>
      <Badge tone={customer.status === 'active' ? 'success' : 'neutral'}>{customer.status}</Badge>
    </div>
  );
}
