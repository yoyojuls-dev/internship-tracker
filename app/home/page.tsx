'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useTheme } from '@/lib/useTheme';
import { api } from '@/lib/client';
import { formatDate } from '@/lib/dates';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalHours, setTotalHours] = useState('480');
  const [dayAvail, setDayAvail] = useState('weekdays');
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [worksOnHolidays, setWorksOnHolidays] = useState(false);
  const [hoursPerDay, setHoursPerDay] = useState('8');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleDay = (d: number) =>
    setCustomDays(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  const handleCalc = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setResult(null); setLoading(true);
    try {
      const data = await api.post('/calculator', {
        startDate, totalHoursRequired: Number(totalHours),
        dayAvailability: dayAvail,
        customDays: dayAvail === 'custom' ? customDays : [],
        worksOnHolidays, hoursPerDay: Number(hoursPerDay),
      });
      setResult(data.estimatedCompletionDate);
    } catch { setError('Could not calculate. Please check your inputs.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 32px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="logo-icon" style={{ width: 32, height: 32, fontSize: 16 }}>🎓</div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>Internship Tracker</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={toggleTheme}>{theme === 'dark' ? '☀️' : '🌙'}</button>
          <Link href="/login" className="btn btn-ghost btn-sm">Sign In</Link>
          <Link href="/signup" className="btn btn-primary btn-sm">Get Started →</Link>
        </div>
      </nav>

      <div className="calc-hero">
        <div className="calc-title">Track your <span>internship</span><br />hours with ease</div>
        <div className="calc-sub">Calculate your estimated completion date instantly — no login required.<br />Sign up to log daily attendance and track real progress.</div>

        <div className="card" style={{ textAlign: 'left', maxWidth: 520, margin: '0 auto' }}>
          <div className="card-title">📐 Completion Date Calculator</div>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={handleCalc}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Total Hours Required</label>
                <input type="number" className="form-input" min="1" value={totalHours} onChange={e => setTotalHours(e.target.value)} required />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Hours Per Day</label>
                <input type="number" className="form-input" min="1" max="24" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Day Availability</label>
                <select className="form-select" value={dayAvail} onChange={e => setDayAvail(e.target.value)}>
                  <option value="weekdays">Weekdays (Mon–Fri)</option>
                  <option value="weekends">Weekends (Sat–Sun)</option>
                  <option value="everyday">Every Day</option>
                  <option value="custom">Custom Days</option>
                </select>
              </div>
            </div>
            {dayAvail === 'custom' && (
              <div className="form-group">
                <label className="form-label">Select Days</label>
                <div className="day-selector">
                  {DAYS.map((d, i) => (
                    <button type="button" key={d} className={`day-btn ${customDays.includes(i) ? 'active' : ''}`} onClick={() => toggleDay(i)}>{d}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="form-group">
              <label className="checkbox-row">
                <input type="checkbox" checked={worksOnHolidays} onChange={e => setWorksOnHolidays(e.target.checked)} />
                <span className="form-label" style={{ margin: 0 }}>Include public holidays as work days</span>
              </label>
            </div>
            {result && (
              <div className="calc-result mb-4">
                <div className="calc-result-label">🏁 Estimated Completion Date</div>
                <div className="calc-result-date">{formatDate(result)}</div>
              </div>
            )}
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? <><span className="spinner" />Calculating…</> : '🧮 Calculate'}
            </button>
          </form>
        </div>
        <div style={{ marginTop: 24, color: 'var(--text-muted)', fontSize: 13 }}>
          Want to track actual days?{' '}
          <Link href="/signup" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Create a free account →</Link>
        </div>
      </div>
    </div>
  );
}
