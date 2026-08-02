'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Users,
  UserCheck,
  Target,
  BadgeCheck,
  Trophy,
  XCircle,
  DollarSign,
  ListTodo,
  Clock,
  CalendarClock,
} from 'lucide-react';
import '@/lib/chartSetup';
import { useAuth } from '@/hooks/useAuth';
import StatCard from '@/components/dashboard/StatCard';
import ChartCard from '@/components/dashboard/ChartCard';
import ListCard from '@/components/dashboard/ListCard';
import CustomerRow from '@/components/dashboard/CustomerRow';
import DealRow from '@/components/dashboard/DealRow';
import ActivityRow from '@/components/dashboard/ActivityRow';
import {
  getDashboardStats,
  getRevenueTrend,
  getLeadConversion,
  getMonthlyGrowth,
  getLeadSources,
  getActivityTimeline,
  getLatestCustomers,
  getLatestDeals,
  getRecentActivities,
} from '@/services/dashboard';
import styles from './dashboard.module.css';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

// Shared Chart.js visual options, pulled from the app's CSS variables so
// charts stay on-theme without hardcoding colors in multiple places.
const CHART_COLORS = {
  primary: '#2563eb',
  primaryTint: 'rgba(37, 99, 235, 0.12)',
  success: '#16a34a',
  warning: '#f59e0b',
  danger: '#dc2626',
  grid: '#e5e7eb',
  text: '#6b7280',
};

const baseGridOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { color: CHART_COLORS.text, font: { size: 11 } } },
    y: {
      grid: { color: CHART_COLORS.grid },
      ticks: { color: CHART_COLORS.text, font: { size: 11 } },
      beginAtZero: true,
    },
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const name = user?.user_metadata?.full_name?.split(' ')[0] || 'there';

  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [leadConversion, setLeadConversion] = useState(null);
  const [growth, setGrowth] = useState(null);
  const [leadSources, setLeadSources] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [latestCustomers, setLatestCustomers] = useState(null);
  const [latestDeals, setLatestDeals] = useState(null);
  const [recentActivities, setRecentActivities] = useState(null);

  useEffect(() => {
    // Fire every dashboard query in parallel; each piece of UI renders its
    // own skeleton until its specific state resolves.
    getDashboardStats().then(setStats);
    getRevenueTrend().then(setRevenue);
    getLeadConversion().then(setLeadConversion);
    getMonthlyGrowth().then(setGrowth);
    getLeadSources().then(setLeadSources);
    getActivityTimeline().then(setTimeline);
    getLatestCustomers().then(setLatestCustomers);
    getLatestDeals().then(setLatestDeals);
    getRecentActivities().then(setRecentActivities);
  }, []);

  const statCards = stats && [
    { icon: Users, label: 'Total Customers', value: stats.totalCustomers, tone: 'primary' },
    { icon: UserCheck, label: 'Active Customers', value: stats.activeCustomers, tone: 'success' },
    { icon: Target, label: 'New Leads', value: stats.newLeads, tone: 'warning' },
    { icon: BadgeCheck, label: 'Qualified Leads', value: stats.qualifiedLeads, tone: 'primary' },
    { icon: Trophy, label: 'Won Deals', value: stats.wonDeals, tone: 'success' },
    { icon: XCircle, label: 'Lost Deals', value: stats.lostDeals, tone: 'danger' },
    { icon: DollarSign, label: 'Revenue', value: currency.format(stats.revenue), tone: 'success' },
    { icon: ListTodo, label: 'Pending Tasks', value: stats.pendingTasks, tone: 'warning' },
    { icon: Clock, label: "Today's Follow Ups", value: stats.todayFollowUps, tone: 'primary' },
    { icon: CalendarClock, label: 'Upcoming Meetings', value: stats.upcomingMeetings, tone: 'primary' },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className={styles.heading}>Welcome back, {name} 👋</h1>
        <p className={styles.subheading}>Here&apos;s what&apos;s happening across your pipeline today.</p>
      </motion.div>

      {/* ---- Stat cards ---- */}
      <div className={styles.statGrid}>
        {(statCards || Array.from({ length: 10 })).map((stat, i) =>
          stat ? (
            <StatCard key={stat.label} {...stat} delay={i * 0.03} />
          ) : (
            <StatCard key={i} icon={Users} label="" value="" loading delay={i * 0.03} />
          )
        )}
      </div>

      {/* ---- Charts ---- */}
      <div className={styles.chartGrid}>
        <ChartCard title="Revenue" subtitle="Won deals, last 6 months" height={260} delay={0.1}>
          {revenue && (
            <Line
              data={{
                labels: revenue.labels,
                datasets: [
                  {
                    data: revenue.values,
                    borderColor: CHART_COLORS.primary,
                    backgroundColor: CHART_COLORS.primaryTint,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                    pointBackgroundColor: CHART_COLORS.primary,
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Lead Conversion" subtitle="Leads by pipeline status" height={260} delay={0.13}>
          {leadConversion && (
            <Bar
              data={{
                labels: leadConversion.labels,
                datasets: [
                  {
                    data: leadConversion.values,
                    backgroundColor: [
                      CHART_COLORS.primary,
                      CHART_COLORS.warning,
                      CHART_COLORS.success,
                      CHART_COLORS.danger,
                    ],
                    borderRadius: 6,
                    maxBarThickness: 40,
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Monthly Growth" subtitle="New customers, last 6 months" height={260} delay={0.16}>
          {growth && (
            <Bar
              data={{
                labels: growth.labels,
                datasets: [
                  {
                    data: growth.values,
                    backgroundColor: CHART_COLORS.success,
                    borderRadius: 6,
                    maxBarThickness: 32,
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Lead Source" subtitle="Where your leads come from" height={260} delay={0.19}>
          {leadSources &&
            (leadSources.labels.length ? (
              <Doughnut
                data={{
                  labels: leadSources.labels,
                  datasets: [
                    {
                      data: leadSources.values,
                      backgroundColor: [
                        CHART_COLORS.primary,
                        CHART_COLORS.success,
                        CHART_COLORS.warning,
                        CHART_COLORS.danger,
                        '#8b5cf6',
                        '#0ea5e9',
                      ],
                      borderWidth: 0,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { color: CHART_COLORS.text, font: { size: 11 }, boxWidth: 10 },
                    },
                  },
                }}
              />
            ) : (
              <p className={styles.chartEmpty}>No lead sources recorded yet.</p>
            ))}
        </ChartCard>

        <ChartCard
          title="Customer Activity Timeline"
          subtitle="Activity logged per day, last 7 days"
          height={240}
          delay={0.22}
        >
          {timeline && (
            <Line
              data={{
                labels: timeline.labels,
                datasets: [
                  {
                    data: timeline.values,
                    borderColor: CHART_COLORS.warning,
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                    pointBackgroundColor: CHART_COLORS.warning,
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>
      </div>

      {/* ---- Latest lists ---- */}
      <div className={styles.listGrid}>
        <ListCard
          title="Latest Customers"
          viewAllHref="/customers"
          icon={Users}
          emptyText="No customers yet"
          loading={!latestCustomers}
          isEmpty={latestCustomers && latestCustomers.length === 0}
          delay={0.25}
        >
          {latestCustomers?.map((c) => (
            <CustomerRow key={c.id} customer={c} />
          ))}
        </ListCard>

        <ListCard
          title="Latest Deals"
          viewAllHref="/deals"
          icon={Trophy}
          emptyText="No deals yet"
          loading={!latestDeals}
          isEmpty={latestDeals && latestDeals.length === 0}
          delay={0.28}
        >
          {latestDeals?.map((d) => (
            <DealRow key={d.id} deal={d} />
          ))}
        </ListCard>

        <ListCard
          title="Recent Activities"
          viewAllHref="/activities"
          icon={Clock}
          emptyText="No activity logged yet"
          loading={!recentActivities}
          isEmpty={recentActivities && recentActivities.length === 0}
          delay={0.31}
        >
          {recentActivities?.map((a) => (
            <ActivityRow key={a.id} activity={a} />
          ))}
        </ListCard>
      </div>
    </div>
  );
}
