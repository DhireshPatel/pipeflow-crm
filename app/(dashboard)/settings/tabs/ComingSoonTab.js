'use client';

import styles from '../settings.module.css';

export default function ComingSoonTab({ title, description }) {
  return (
    <div className={styles.comingSoonInline}>
      <p className={styles.comingSoonTitle}>{title}</p>
      <p className={styles.comingSoonText}>{description}</p>
    </div>
  );
}
