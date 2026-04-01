'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTheme } from '@/lib/useTheme';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/client';
import { IAttendance, AttendanceStatus } from '@/types';
import { getDaysInMonth, toDateKey, isFuture, isToday, fmtMonthYear, formatDate } from '@/lib/dates';

interface Holiday { date: string; name: string }

export default function CalendarPage() {
  const { user, loading, logout } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [records, setRecords] = useState<Record<string, IAttendance>>({});
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [calLoading, setCalLoading] = useState(false);

  const [selected, setSelected] = useState<Date | null>(null);
  const [modalStatus, setModalStatus] = useState<AttendanceStatus>('none');
  const [modalHours, setModalHours] = useState('0');
  const [modalNotes, setModalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const fetchMonth = useCallback(async () => {
    if (!user) return;
    setCalLoading(true);
    const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    try {
      const [recs, hols] = await Promise.all([
        api.get(`/attendance?month=${monthStr}`),
        api.get(`/attendance?type=holidays&start=${toDateKey(firstDay)}&end=${toDateKey(lastDay)}`),
      ]);
      const recMap: Record<string, IAttendance> = {};
      (recs as IAttendance[]).forEach(r => { recMap[r.date.split('T')[0]] = r; });
      setRecords(recMap);
      const holMap: Record<string, string> = {};
      (hols as Holiday[]).forEach(h => { holMap[h.date] = h.name; });
      setHolidays(holMap);
    } catch (e) { console.error(e); }
    finally { setCalLoading(false); }
  }, [user, year, month]);

  useEffect(() => { fetchMonth(); }, [fetchMonth]);

  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };

  const openModal = (date: Date) => {
    if (isFuture(date)) return;
    setSelected(date);
    const key = toDateKey(date);
    const rec = records[key];
    if (rec) { setModalStatus(rec.status as AttendanceStatus); setModalHours(String(rec.hoursCompleted)); setModalNotes(rec.notes || ''); }
    else if (holidays[key]) { setModalStatus('holiday'); setModalHours('0'); setModalNotes(holidays[key]); }
    else { setModalStatus('none'); setModalHours(String(user?.hoursPerDay || 8)); setModalNotes(''); }
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.put('/attendance', { date: toDateKey(selected), status: modalStatus, hoursCompleted: modalHours, notes: modalNotes });
      await fetchMonth();
      setSelected(null);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const dayClass = (date: Date) => {
    const key = toDateKey(date);
    const s = records[key]?.status;
    if (isFuture(date)) return 'cal-future';
    if (s === 'present') return 'cal-present';
    if (s === 'absent') return 'cal-absent';
    if (s === 'holiday' || holidays[key]) return 'cal-holiday';
    return 'cal-none';
  };

  if (loading || !user) return <div className="loading-screen"><div className="spinner" />Loading…</div>;

  const days = getDaysInMonth(year, month);
  const blanks = Array(new Date(year, month, 1).getDay()).fill(null);
  const presentCount = Object.values(records).filter(r => r.status === 'present').length;
  const absentCount = Object.values(records).filter(r => r.status === 'absent').length;
  const holidayCount = Object.values(records).filter(r => r.status === 'holiday').length;
  const totalHours = Object.values(records).filter(r => r.status === 'present').reduce((s, r) => s + r.hoursCompleted, 0);

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar user={user} onLogout={logout} />
      <main className="main-content">
        <div className="topbar">
          <div>
            <div className="page-title">📅 Attendance Calendar</div>
            <div className="page-subtitle">Click any past date to log or edit attendance</div>
          </div>
        </div>

        <div className="stats-grid mb-6" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          {[
            { cls: 'stat-green', label: 'Present', val: presentCount, sub: 'days this month' },
            { cls: 'stat-red', label: 'Absent', val: absentCount, sub: 'days this month' },
            { cls: 'stat-amber', label: 'Holidays', val: holidayCount, sub: 'days this month' },
            { cls: 'stat-accent', label: 'Hours Logged', val: `${totalHours}h`, sub: 'this month' },
          ].map(s => (
            <div key={s.label} className={`stat-card ${s.cls}`}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value font-mono">{s.val}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="calendar-header">
            <button className="btn btn-ghost btn-sm btn-icon" onClick={prevMonth}>←</button>
            <div className="calendar-month">{fmtMonthYear(year, month)}</div>
            <button className="btn btn-ghost btn-sm btn-icon" onClick={nextMonth}>→</button>
          </div>

          {calLoading ? <div className="loading-screen" style={{ minHeight: 280 }}><div className="spinner" /></div> : (
            <>
              <div className="calendar-grid">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="calendar-dow">{d}</div>)}
                {blanks.map((_, i) => <div key={`b${i}`} className="cal-day cal-empty" />)}
                {days.map(date => {
                  const key = toDateKey(date);
                  const rec = records[key];
                  const cls = dayClass(date);
                  return (
                    <div key={key} className={`cal-day ${cls} ${isToday(date) ? 'cal-today' : ''}`}
                      onClick={() => openModal(date)} title={holidays[key] || rec?.notes || ''}>
                      <span style={{ fontSize: 13, fontWeight: isToday(date) ? 700 : 500 }}>{date.getDate()}</span>
                      {rec?.status === 'present' && <span style={{ fontSize: 10, color: 'var(--green)', fontFamily: 'JetBrains Mono,monospace' }}>{rec.hoursCompleted}h</span>}
                      {!rec && holidays[key] && <span style={{ fontSize: 9 }}>🎌</span>}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="pill pill-present">✅ Present</span>
                <span className="pill pill-absent">❌ Absent</span>
                <span className="pill pill-holiday">🎌 Holiday</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Click a past date to edit</span>
              </div>
            </>
          )}
        </div>

        {selected && (
          <div className="modal-backdrop" onClick={() => setSelected(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-title">📝 Edit Attendance</div>
              <div className="modal-subtitle">{formatDate(selected, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(['present','absent','holiday','none'] as AttendanceStatus[]).map(s => (
                    <button key={s} type="button"
                      className={`btn btn-sm ${modalStatus === s ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => { setModalStatus(s); setModalHours(s === 'present' ? String(user.hoursPerDay) : '0'); }}>
                      {s === 'present' ? '✅' : s === 'absent' ? '❌' : s === 'holiday' ? '🎌' : '—'} {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {modalStatus === 'present' && (
                <div className="form-group">
                  <label className="form-label">Hours Completed</label>
                  <input type="number" className="form-input" min="0" max="24" step="0.5" value={modalHours} onChange={e => setModalHours(e.target.value)} />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <input className="form-input" placeholder="e.g. Holiday name, reason for absence…" value={modalNotes} onChange={e => setModalNotes(e.target.value)} />
              </div>

              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <><span className="spinner" />Saving…</> : '💾 Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
