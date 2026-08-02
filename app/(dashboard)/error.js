'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';

// Catches errors thrown by any page inside the (dashboard) route group.
// The sidebar/navbar from layout.js stay mounted since this only replaces
// the page content, not the whole shell.
export default function DashboardError({ error, reset }) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 60,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 'var(--radius)',
          background: 'var(--color-danger-tint)',
          color: 'var(--color-danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AlertTriangle size={24} />
      </div>
      <h2 style={{ fontSize: 16, fontWeight: 700 }}>Something went wrong loading this page</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', maxWidth: 380 }}>
        {error?.message || 'An unexpected error occurred.'}
      </p>
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
