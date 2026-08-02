'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './KanbanBoard.module.css';

/**
 * Generic drag-and-drop Kanban board (native HTML5 DnD — no extra library).
 *
 * props:
 *  - columns: [{ key, label, tone }]
 *  - items: array of records, each must have a `groupField` value matching a column key
 *  - groupField: name of the field on each item that holds its column key (e.g. "status")
 *  - getId: (item) => unique id
 *  - onMove: (item, newColumnKey) => void — called on drop
 *  - renderCard: (item) => ReactNode
 */
export default function KanbanBoard({ columns, items, groupField, getId, onMove, renderCard }) {
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [draggingId, setDraggingId] = useState(null);

  function handleDragStart(item) {
    setDraggingId(getId(item));
  }

  function handleDrop(columnKey) {
    setDragOverColumn(null);
    const item = items.find((i) => getId(i) === draggingId);
    if (item && item[groupField] !== columnKey) {
      onMove(item, columnKey);
    }
    setDraggingId(null);
  }

  return (
    <div className={styles.board}>
      {columns.map((col) => {
        const colItems = items.filter((item) => item[groupField] === col.key);
        return (
          <div
            key={col.key}
            className={`${styles.column} ${dragOverColumn === col.key ? styles.dragOver : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverColumn(col.key);
            }}
            onDragLeave={() => setDragOverColumn((c) => (c === col.key ? null : c))}
            onDrop={() => handleDrop(col.key)}
          >
            <div className={styles.columnHeader}>
              <span className={`${styles.columnDot} ${styles[col.tone] || ''}`} />
              <span className={styles.columnTitle}>{col.label}</span>
              <span className={styles.columnCount}>{colItems.length}</span>
            </div>

            <div className={styles.columnBody}>
              {colItems.map((item) => (
                <motion.div
                  key={getId(item)}
                  layout
                  draggable
                  onDragStart={() => handleDragStart(item)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                  className={styles.cardWrap}
                >
                  {renderCard(item)}
                </motion.div>
              ))}
              {colItems.length === 0 && <div className={styles.emptyColumn}>Drop items here</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
