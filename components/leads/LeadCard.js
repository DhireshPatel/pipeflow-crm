'use client';

import { Building2, DollarSign, Pencil, Trash2, UserRoundCheck } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import styles from './LeadCard.module.css';

const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' };
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function LeadCard({ lead, onEdit, onDelete }) {
  return (
    <div className={`card ${styles.card}`}>
      <div className={styles.header}>
        <p className={styles.name}>{lead.name}</p>
        <Badge tone={PRIORITY_TONE[lead.priority] || 'neutral'}>{lead.priority}</Badge>
      </div>

      {lead.company && (
        <p className={styles.meta}>
          <Building2 size={12} /> {lead.company}
        </p>
      )}
      {lead.budget != null && (
        <p className={styles.meta}>
          <DollarSign size={12} /> {currency.format(lead.budget)}
        </p>
      )}
      {lead.assigned?.full_name && (
        <p className={styles.meta}>
          <UserRoundCheck size={12} /> {lead.assigned.full_name}
        </p>
      )}

      <div className={styles.probabilityBar}>
        <div className={styles.probabilityFill} style={{ width: `${lead.probability || 0}%` }} />
      </div>

      <div className={styles.footer}>
        <span className={styles.probabilityLabel}>{lead.probability || 0}% probability</span>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => onEdit(lead)} aria-label="Edit lead">
            <Pencil size={13} />
          </button>
          <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => onDelete(lead)} aria-label="Delete lead">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
