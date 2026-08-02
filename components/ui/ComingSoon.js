'use client';

import { motion } from 'framer-motion';
import styles from './ComingSoon.module.css';

/**
 * Shown for any sidebar route whose full module hasn't been built yet.
 * Keeps every nav link working (no 404s) while modules are delivered
 * one at a time, per the project plan.
 *
 * props:
 *  - icon: lucide-react icon component
 *  - title: page title (e.g. "Customers")
 *  - description: one-line summary of what the finished module will include
 *  - moduleLabel: e.g. "Module 4"
 */
export default function ComingSoon({ icon: Icon, title, description, moduleLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`card ${styles.wrap}`}
    >
      <div className={styles.iconBox}>
        <Icon size={26} />
      </div>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      {moduleLabel && <span className={styles.badge}>{moduleLabel} — coming soon</span>}
    </motion.div>
  );
}
