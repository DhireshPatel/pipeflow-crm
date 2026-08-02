'use client';

import { motion } from 'framer-motion';
import styles from './ChartCard.module.css';

export default function ChartCard({ title, subtitle, height = 260, delay = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={`card ${styles.card}`}
    >
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.chartArea} style={{ height }}>
        {children}
      </div>
    </motion.div>
  );
}
