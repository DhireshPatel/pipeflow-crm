'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import styles from './ListCard.module.css';
import EmptyState from '@/components/ui/EmptyState';

export default function ListCard({ title, viewAllHref, icon: EmptyIcon, emptyText, loading, isEmpty, delay = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`card ${styles.card}`}
    >
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        {viewAllHref && (
          <Link href={viewAllHref} className={styles.viewAll}>
            View all
          </Link>
        )}
      </div>

      {loading ? (
        <div className={styles.skeletonList}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={`skeleton ${styles.skeletonRow}`} />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState icon={EmptyIcon} title={emptyText || 'Nothing here yet'} />
      ) : (
        <div className={styles.list}>{children}</div>
      )}
    </motion.div>
  );
}
