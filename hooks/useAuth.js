'use client';

import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

// Convenience hook so components can just do `const { user } = useAuth()`
// instead of importing useContext + AuthContext everywhere.
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
