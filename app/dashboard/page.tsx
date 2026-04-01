'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { useTheme } from '@/lib/useTheme';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/client';
import { Summary } from '@/types';
import { formatDate } from '@/lib/dates';

function scheduleLabel(a?: string) {
  if (a === 'weekdays') return 'Mon – Fri';
  if (a === 'weekends') return 'Sat – Sun';
  if (a === 'everyday') return 'Every Day';
  if (a === 'custom') return 'Custom Days';
  return '—';
}

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [sumLoading, setSumLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    api.get('/attendance?type=summary')
      .then(setSummary)
      .catch(console.error)
      .finally(() => setSumLoading(false));
  }, [user]);

  if (loading || !user) return <div className="loading-screen"><div className="spinner" />Loading…</div>;

  const pct = summary?.percentageComplete ?? 0;

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar user={user} onLogout={logout} />
      <main className="main-content">
        <div className="topbar">
          <div>
            <div className="page-title">👋 Welcome back, {user.name.split(' ')[0]}</div>
            <div className="page-subtitle">Here&apos;s your internship progress overview</div>
          </div>
          <Link href="/calendar" className="btn btn-primary btn-sm">📅 Log Attendance</Link>
        </div>

        {sumLoading ? <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" />Loading stats…</div> : (
          <>
            <div className="stats-grid mb-6">
              <div className="stat-card stat-accent">
                <div className="stat-label">Hours Completed</div>
                <div className="stat-value font-mono">{summary?.totalHoursCompleted ?? 0}</div>
                <div className="stat-sub">of {summary?.totalHoursRequired ?? user.totalHoursRequired} total</div>
              </div>
              <div className="stat-card stat-green">
                <div className="stat-label">Hours Remaining</div>
                <div className="stat-value font-mono">{summary?.hoursRemaining ?? user.totalHoursRequired}</div>
                <div className="stat-sub">to complete</div>
              </div>
              <div className="stat-card stat-purple">
                <div className="stat-label">Progress</div>
                <div className="stat-value font-mono">{pct}%</div>
                <div className="stat-sub">completion rate</div>
              </div>
              <div className="stat-card stat-amber">
                <div className="stat-label">Est. Completion</div>
                <div className="stat-value" style={{ fontSize: 17, paddingTop: 6 }}>
                  {summary ? formatDate(summary.estimatedCompletionDate, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                </div>
                <div className="stat-sub">based on schedule</div>
              </div>
            </div>

            <div className="card mb-6">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div className="card-title" style={{ marginBottom: 0 }}>📈 Overall Progress</div>
                <span className="pill pill-present">{pct}% Complete</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                <span>Started {formatDate(user.startDate, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <span>Est. {summary ? formatDate(summary.estimatedCompletionDate, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</span>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-title">📋 Attendance Summary</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { icon: '✅', label: 'Present Days', val: `${summary?.presentDays ?? 0} days`, cls: 'pill-present' },
                    { icon: '❌', label: 'Absent Days', val: `${summary?.absentDays ?? 0} days`, cls: 'pill-absent' },
                    { icon: '🎌', label: 'Holidays', val: `${summary?.holidayDays ?? 0} days`, cls: 'pill-holiday' },
                  ].map(r => (
                    <div key={r.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                        <span style={{ fontSize: 18 }}>{r.icon}</span>{r.label}
                      </div>
                      <span className={`pill ${r.cls}`}>{r.val}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-title">⚙️ My Schedule</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    ['Hours/Day', `${user.hoursPerDay}h`],
                    ['Schedule', scheduleLabel(user.dayAvailability)],
                    ['Holidays', user.worksOnHolidays ? 'Work on holidays' : 'Skip holidays'],
                    ['Total Required', `${user.totalHoursRequired}h`],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                      <span style={{ fontWeight: 600 }}>{val}</span>
                    </div>
                  ))}
                </div>
                <Link href="/settings" className="btn btn-ghost btn-sm" style={{ marginTop: 16 }}>Edit Settings</Link>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
