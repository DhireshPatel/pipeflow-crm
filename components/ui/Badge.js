'use client';

import styles from './Badge.module.css';

/**
 * Small colored pill for status/priority labels.
 * tone: 'primary' | 'success' | 'danger' | 'warning' | 'neutral'
 */
export default function Badge({ children, tone = 'neutral' }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
