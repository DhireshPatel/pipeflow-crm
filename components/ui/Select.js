'use client';

import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './Select.module.css';

/**
 * Reusable <select> styled to match Input. `options` is an array of
 * { value, label } or plain strings.
 */
export default function Select({ label, error, options = [], id, className = '', ...rest }) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={`${styles.selectWrap} ${error ? styles.hasError : ''}`}>
        <select id={selectId} className={styles.select} {...rest}>
          {options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {optLabel}
              </option>
            );
          })}
        </select>
        <ChevronDown size={16} className={styles.chevron} />
      </div>
      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}
