'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Users,
  Target,
  Handshake,
  CheckSquare,
  Clock,
  Calendar,
  Activity,
  StickyNote,
  FileText,
  Mail,
  BarChart3,
  PieChart,
  UsersRound,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import styles from './Sidebar.module.css';

// Full sidebar menu as specified in the project brief, grouped for scanability.
const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutGrid }],
  },
  {
    label: 'Sales',
    items: [
      { href: '/customers', label: 'Customers', icon: Users },
      { href: '/leads', label: 'Leads', icon: Target },
      { href: '/deals', label: 'Deals', icon: Handshake },
    ],
  },
  {
    label: 'Productivity',
    items: [
      { href: '/tasks', label: 'Tasks', icon: CheckSquare },
      { href: '/follow-ups', label: 'Follow Ups', icon: Clock },
      { href: '/calendar', label: 'Calendar', icon: Calendar },
      { href: '/activities', label: 'Activities', icon: Activity },
      { href: '/notes', label: 'Notes', icon: StickyNote },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/documents', label: 'Documents', icon: FileText },
      { href: '/emails', label: 'Emails', icon: Mail },
    ],
  },
  {
    label: 'Insights',
    items: [
      { href: '/reports', label: 'Reports', icon: BarChart3 },
      { href: '/analytics', label: 'Analytics', icon: PieChart },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { href: '/team', label: 'Team', icon: UsersRound },
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileOpen && <div className={styles.backdrop} onClick={onCloseMobile} />}

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${
          mobileOpen ? styles.mobileOpen : ''
        }`}
      >
        <div className={styles.brand}>
          <div className={styles.brandMark}>
            <LayoutGrid size={18} color="#fff" />
          </div>
          {!collapsed && <span className={styles.brandName}>Pipeflow</span>}
        </div>

        <nav className={styles.nav}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className={styles.group}>
              {!collapsed && <p className={styles.groupLabel}>{group.label}</p>}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                  >
                    {isActive && (
                      <motion.span layoutId="active-pill" className={styles.activePill} />
                    )}
                    <Icon size={18} className={styles.navIcon} />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <button className={styles.collapseBtn} onClick={onToggle}>
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </aside>
    </>
  );
}
