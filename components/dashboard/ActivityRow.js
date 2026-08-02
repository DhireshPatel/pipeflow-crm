'use client';

import { Phone, Mail, Users, CheckSquare, StickyNote } from 'lucide-react';
import styles from './rows.module.css';

const TYPE_META = {
  call: { icon: Phone, tone: 'primary' },
  email: { icon: Mail, tone: 'warning' },
  meeting: { icon: Users, tone: 'success' },
  task: { icon: CheckSquare, tone: 'primary' },
  note: { icon: StickyNote, tone: 'neutral' },
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ActivityRow({ activity }) {
  const meta = TYPE_META[activity.type] || TYPE_META.note;
  const Icon = meta.icon;

  return (
    <div className={styles.row}>
      <span className={`${styles.iconAvatar} ${styles[meta.tone]}`}>
        <Icon size={15} />
      </span>
      <div className={styles.info}>
        <p className={styles.primary}>{activity.description}</p>
        <p className={styles.secondary}>{timeAgo(activity.created_at)}</p>
      </div>
    </div>
  );
}
