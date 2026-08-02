'use client';

import { useId } from 'react';
import styles from './Textarea.module.css';

export default function Textarea({ label, error, id, rows = 4, className = '', ...rest }) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={textareaId} className={styles.label}>
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`${styles.textarea} ${error ? styles.hasError : ''}`}
        {...rest}
      />
      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}
