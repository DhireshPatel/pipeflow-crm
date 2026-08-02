'use client';

import { motion } from 'framer-motion';
import styles from './StatCard.module.css';

/**
 * KPI stat card. Pass `loading` while the value is being fetched to show
 * a skeleton instead of a flash of "0".
 */
export default function StatCard({ icon: Icon, label, value, tone = 'primary', loading, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`card ${styles.card}`}
    >
      <div className={`${styles.iconBox} ${styles[tone]}`}>
        <Icon size={19} />
      </div>
      <div className={styles.textCol}>
        <p className={styles.label}>{label}</p>
        {loading ? (
          <div className={`skeleton ${styles.valueSkeleton}`} />
        ) : (
          <p className={styles.value}>{value}</p>
        )}
      </div>
    </motion.div>
  );
}
