'use client';

import { Building2, UserRoundCheck, Pencil, Trash2, CalendarDays } from 'lucide-react';
import styles from '../leads/LeadCard.module.css';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function DealCard({ deal, onEdit, onDelete }) {
  return (
    <div className={`card ${styles.card}`}>
      <div className={styles.header}>
        <p className={styles.name}>{deal.title}</p>
        <p className={styles.name} style={{ color: 'var(--color-primary)' }}>
          {currency.format(deal.amount || 0)}
        </p>
      </div>

      {deal.customer && (
        <p className={styles.meta}>
          <Building2 size={12} /> {deal.customer.full_name}
          {deal.customer.company ? ` · ${deal.customer.company}` : ''}
        </p>
      )}
      {deal.expected_closing && (
        <p className={styles.meta}>
          <CalendarDays size={12} /> {new Date(deal.expected_closing).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      )}
      {deal.owner_profile?.full_name && (
        <p className={styles.meta}>
          <UserRoundCheck size={12} /> {deal.owner_profile.full_name}
        </p>
      )}

      <div className={styles.probabilityBar}>
        <div className={styles.probabilityFill} style={{ width: `${deal.probability || 0}%` }} />
      </div>

      <div className={styles.footer}>
        <span className={styles.probabilityLabel}>{deal.probability || 0}% probability</span>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => onEdit(deal)} aria-label="Edit deal">
            <Pencil size={13} />
          </button>
          <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => onDelete(deal)} aria-label="Delete deal">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
