'use client';

import Badge from '@/components/ui/Badge';
import styles from './rows.module.css';

const STAGE_TONE = {
  won: 'success',
  lost: 'danger',
  negotiation: 'warning',
  proposal: 'primary',
  prospecting: 'neutral',
};

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function DealRow({ deal }) {
  return (
    <div className={styles.row}>
      <div className={styles.info}>
        <p className={styles.primary}>{deal.title}</p>
        <p className={styles.secondary}>{currency.format(deal.amount || 0)}</p>
      </div>
      <Badge tone={STAGE_TONE[deal.stage] || 'neutral'}>{deal.stage}</Badge>
    </div>
  );
}
