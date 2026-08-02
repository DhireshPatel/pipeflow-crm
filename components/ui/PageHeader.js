'use client';

import { Search, Plus } from 'lucide-react';
import Button from './Button';
import styles from './PageHeader.module.css';

export default function PageHeader({
  title,
  subtitle,
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  actionLabel,
  onAction,
  children,
}) {
  return (
    <div className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.controls}>
        {onSearchChange && (
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        )}
        {children}
        {actionLabel && onAction && (
          <Button icon={Plus} onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
