'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import styles from './Navbar.module.css';

export default function Navbar({ onOpenMobileMenu }) {
  const { user, signOut } = useAuth();
  const { success } = useToast();
  const router = useRouter();

  const [theme, setTheme] = useState('light');
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns when clicking outside of them.
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  }

  async function handleLogout() {
    await signOut();
    success('Signed out successfully');
    router.push('/login');
    router.refresh();
  }

  const initials = (user?.user_metadata?.full_name || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const notifications = [
    { id: 1, text: 'New lead assigned: Acme Corp', time: '5m ago' },
    { id: 2, text: 'Follow-up due today with Priya Shah', time: '1h ago' },
    { id: 3, text: 'Deal "Website Revamp" moved to Won', time: '3h ago' },
  ];

  return (
    <header className={`${styles.navbar} glass`}>
      <button className={styles.menuBtn} onClick={onOpenMobileMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>

      <div className={styles.searchWrap}>
        <Search size={17} className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          placeholder="Search customers, leads, deals…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <kbd className={styles.kbd}>⌘K</kbd>
      </div>

      <div className={styles.actions}>
        <button className={styles.iconBtn} title="Quick add">
          <Plus size={19} />
        </button>

        <button className={styles.iconBtn} onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <div className={styles.dropdownWrap} ref={notifRef}>
          <button
            className={styles.iconBtn}
            onClick={() => setNotifOpen((v) => !v)}
            title="Notifications"
          >
            <Bell size={19} />
            <span className={styles.badge} />
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className={`${styles.dropdown} ${styles.notifDropdown}`}
              >
                <div className={styles.dropdownHeader}>Notifications</div>
                {notifications.map((n) => (
                  <div key={n.id} className={styles.notifItem}>
                    <p>{n.text}</p>
                    <span>{n.time}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className={styles.dropdownWrap} ref={profileRef}>
          <button className={styles.profileBtn} onClick={() => setProfileOpen((v) => !v)}>
            <span className={styles.avatar}>{initials}</span>
            <span className={styles.profileName}>
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Account'}
            </span>
            <ChevronDown size={15} />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className={`${styles.dropdown} ${styles.profileDropdown}`}
              >
                <button className={styles.dropdownItem} onClick={() => router.push('/settings/profile')}>
                  <User size={16} /> Profile
                </button>
                <button className={styles.dropdownItem} onClick={() => router.push('/settings')}>
                  <Settings size={16} /> Settings
                </button>
                <hr className={styles.divider} />
                <button className={`${styles.dropdownItem} ${styles.danger}`} onClick={handleLogout}>
                  <LogOut size={16} /> Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
