'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, DollarSign, Users, Target, UsersRound } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { useToast } from '@/hooks/useToast';
import { getRevenueReport, getCustomerReport, getLeadReport, getTeamPerformanceReport } from '@/services/reports';
import { exportToCsv } from '@/utils/csv';
import styles from './reports.module.css';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const REPORTS = [
  { key: 'revenue', label: 'Revenue', icon: DollarSign },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'leads', label: 'Leads', icon: Target },
  { key: 'team', label: 'Team Performance', icon: UsersRound },
];

export default function ReportsPage() {
  const { error: showError } = useToast();
  const [activeReport, setActiveReport] = useState('revenue');
  const [data, setData] = useState({});

  const fetchReport = useCallback(async (key) => {
    try {
      let rows;
      if (key === 'revenue') rows = await getRevenueReport();
      else if (key === 'customers') rows = await getCustomerReport();
      else if (key === 'leads') rows = await getLeadReport();
      else rows = await getTeamPerformanceReport();
      setData((d) => ({ ...d, [key]: rows }));
    } catch (err) {
      console.error(`getReport(${key}) failed:`, err);
      showError(err?.message || `Could not load the ${key} report.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!data[activeReport]) fetchReport(activeReport);
  }, [activeReport, data, fetchReport]);

  const rows = data[activeReport];

  function handleExport() {
    if (!rows?.length) return;
    if (activeReport === 'revenue') {
      exportToCsv(
        'revenue-report.csv',
        rows.map((r) => ({ deal: r.title, customer: r.customer?.full_name || '', amount: r.amount, closed_on: r.updated_at }))
      );
    } else if (activeReport === 'customers') {
      exportToCsv(
        'customer-report.csv',
        rows.map((r) => ({ name: r.full_name, company: r.company, status: r.status, industry: r.industry, source: r.source, added: r.created_at }))
      );
    } else if (activeReport === 'leads') {
      exportToCsv(
        'lead-report.csv',
        rows.map((r) => ({ name: r.name, company: r.company, status: r.status, priority: r.priority, source: r.source, probability: r.probability }))
      );
    } else {
      exportToCsv(
        'team-performance-report.csv',
        rows.map((r) => ({ name: r.name, role: r.role, customers: r.customers, leads: r.leads, deals_won: r.dealsWon, revenue_won: r.revenueWon, tasks_completed: r.tasksCompleted }))
      );
    }
  }

  return (
    <div>
      <PageHeader title="Reports" subtitle="Revenue, customer, lead and team performance reports" />

      <div className={styles.tabs}>
        {REPORTS.map((r) => (
          <button
            key={r.key}
            className={`${styles.tab} ${activeReport === r.key ? styles.tabActive : ''}`}
            onClick={() => setActiveReport(r.key)}
          >
            <r.icon size={14} /> {r.label}
          </button>
        ))}
      </div>

      <div className={`card ${styles.reportCard}`}>
        <div className={styles.reportHeader}>
          <p className={styles.reportCount}>{rows ? `${rows.length} record${rows.length === 1 ? '' : 's'}` : 'Loading…'}</p>
          <Button variant="secondary" size="sm" icon={Download} onClick={handleExport} disabled={!rows?.length}>
            Export CSV
          </Button>
        </div>

        {rows === undefined ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState icon={BarChart3} title="No data yet" description="This report will populate as you add data." />
        ) : (
          <div className={styles.tableWrap}>
            {activeReport === 'revenue' && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Deal</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Closed on</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{r.title}</td>
                      <td>{r.customer?.full_name || '—'}</td>
                      <td className={styles.amount}>{currency.format(r.amount || 0)}</td>
                      <td>{new Date(r.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'customers' && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Industry</th>
                    <th>Source</th>
                    <th>Added</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{r.full_name}</td>
                      <td>{r.company || '—'}</td>
                      <td>
                        <Badge tone={r.status === 'active' ? 'success' : 'neutral'}>{r.status}</Badge>
                      </td>
                      <td>{r.industry || '—'}</td>
                      <td>{r.source || '—'}</td>
                      <td>{new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'leads' && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Source</th>
                    <th>Probability</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>{r.company || '—'}</td>
                      <td>
                        <Badge tone="primary">{r.status}</Badge>
                      </td>
                      <td>
                        <Badge tone={r.priority === 'high' ? 'danger' : r.priority === 'medium' ? 'warning' : 'neutral'}>{r.priority}</Badge>
                      </td>
                      <td>{r.source || '—'}</td>
                      <td>{r.probability}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === 'team' && (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Customers</th>
                    <th>Leads</th>
                    <th>Deals Won</th>
                    <th>Revenue Won</th>
                    <th>Tasks Done</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>
                        <Badge tone="primary">{r.role}</Badge>
                      </td>
                      <td>{r.customers}</td>
                      <td>{r.leads}</td>
                      <td>{r.dealsWon}</td>
                      <td className={styles.amount}>{currency.format(r.revenueWon)}</td>
                      <td>{r.tasksCompleted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
