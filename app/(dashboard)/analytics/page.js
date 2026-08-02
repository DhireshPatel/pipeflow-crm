'use client';

import { useEffect, useState } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import '@/lib/chartSetup';
import PageHeader from '@/components/ui/PageHeader';
import ChartCard from '@/components/dashboard/ChartCard';
import {
  getRevenueTrend,
  getLeadConversion,
  getMonthlyGrowth,
  getLeadSources,
} from '@/services/dashboard';
import { getYearlySales } from '@/services/analytics';
import styles from './analytics.module.css';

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
    y: { grid: { color: CHART_COLORS.grid }, ticks: { color: CHART_COLORS.text, font: { size: 11 } }, beginAtZero: true },
  },
};

export default function AnalyticsPage() {
  const [leadConversion, setLeadConversion] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [growth, setGrowth] = useState(null);
  const [leadSources, setLeadSources] = useState(null);
  const [yearlySales, setYearlySales] = useState(null);

  useEffect(() => {
    getLeadConversion().then(setLeadConversion);
    getRevenueTrend().then(setRevenue);
    getMonthlyGrowth().then(setGrowth);
    getLeadSources().then(setLeadSources);
    getYearlySales().then(setYearlySales);
  }, []);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Lead conversion, revenue, growth and sales trends" />

      <div className={styles.grid}>
        <ChartCard title="Lead Conversion" subtitle="Leads by pipeline status" height={280}>
          {leadConversion && (
            <Bar
              data={{
                labels: leadConversion.labels,
                datasets: [
                  {
                    data: leadConversion.values,
                    backgroundColor: [CHART_COLORS.primary, CHART_COLORS.warning, CHART_COLORS.success, CHART_COLORS.danger],
                    borderRadius: 6,
                    maxBarThickness: 42,
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Revenue" subtitle="Won deals, last 6 months" height={280}>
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
                  },
                ],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Customer Growth" subtitle="New customers, last 6 months" height={280}>
          {growth && (
            <Bar
              data={{
                labels: growth.labels,
                datasets: [{ data: growth.values, backgroundColor: CHART_COLORS.success, borderRadius: 6, maxBarThickness: 34 }],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Monthly vs Yearly Sales" subtitle="Won revenue by year" height={280}>
          {yearlySales && (
            <Bar
              data={{
                labels: yearlySales.labels,
                datasets: [{ data: yearlySales.values, backgroundColor: CHART_COLORS.warning, borderRadius: 6, maxBarThickness: 50 }],
              }}
              options={baseGridOptions}
            />
          )}
        </ChartCard>

        <ChartCard title="Lead Source" subtitle="Where your leads come from" height={280}>
          {leadSources &&
            (leadSources.labels.length ? (
              <Doughnut
                data={{
                  labels: leadSources.labels,
                  datasets: [
                    {
                      data: leadSources.values,
                      backgroundColor: [CHART_COLORS.primary, CHART_COLORS.success, CHART_COLORS.warning, CHART_COLORS.danger, '#8b5cf6', '#0ea5e9'],
                      borderWidth: 0,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'right', labels: { color: CHART_COLORS.text, font: { size: 11 }, boxWidth: 10 } } },
                }}
              />
            ) : (
              <p className={styles.chartEmpty}>No lead sources recorded yet.</p>
            ))}
        </ChartCard>
      </div>
    </div>
  );
}
