import styles from './auth-layout.module.css';
import { LayoutGrid, Users, TrendingUp, CheckCircle2 } from 'lucide-react';

// Shared shell for every auth screen: a form panel on the left and a
// branded showcase panel on the right (hidden on small screens).
export default function AuthLayout({ children }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.formPanel}>
        <div className={styles.formInner}>
          <div className={styles.logo}>
            <div className={styles.logoMark}>
              <LayoutGrid size={18} color="#fff" />
            </div>
            <span>Pipeflow CRM</span>
          </div>
          {children}
        </div>
      </div>

      <div className={styles.showcasePanel}>
        <div className={styles.showcaseContent}>
          <h2>Run your entire pipeline from one place.</h2>
          <p>Customers, leads, deals and follow-ups — organized, automated, and always in view.</p>

          <ul className={styles.featureList}>
            <li>
              <CheckCircle2 size={18} /> Visual deal pipelines with drag & drop
            </li>
            <li>
              <Users size={18} /> A single source of truth for every customer
            </li>
            <li>
              <TrendingUp size={18} /> Real-time revenue and conversion analytics
            </li>
          </ul>

          <div className={styles.statCard}>
            <div>
              <span className={styles.statValue}>+38%</span>
              <span className={styles.statLabel}>avg. win rate increase</span>
            </div>
            <div>
              <span className={styles.statValue}>12k+</span>
              <span className={styles.statLabel}>teams onboard</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
