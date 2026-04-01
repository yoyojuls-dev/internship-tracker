'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTheme } from '@/lib/useTheme';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/client';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SettingsPage() {
  const { user, loading, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [totalHours, setTotalHours] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dayAvail, setDayAvail] = useState('weekdays');
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [worksOnHolidays, setWorksOnHolidays] = useState(false);
  const [hoursPerDay, setHoursPerDay] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) {
      setName(user.name);
      setTotalHours(String(user.totalHoursRequired));
      setStartDate(user.startDate?.split('T')[0] || '');
      setDayAvail(user.dayAvailability);
      setCustomDays(user.customDays || []);
      setWorksOnHolidays(user.worksOnHolidays);
      setHoursPerDay(String(user.hoursPerDay));
    }
  }, [user, loading, router]);

  const toggleDay = (d: number) =>
    setCustomDays(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSaving(true);
    try {
      await api.put('/user', { name, totalHoursRequired: Number(totalHours), startDate, dayAvailability: dayAvail, customDays: dayAvail === 'custom' ? customDays : [], worksOnHolidays, hoursPerDay: Number(hoursPerDay) });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally { setSaving(false); }
  };

  if (loading || !user) return <div className="loading-screen"><div className="spinner" />Loading…</div>;

  return (
    <div className="app-layout" data-theme={theme}>
      <Sidebar user={user} onLogout={logout} />
      <main className="main-content">
        <div className="topbar">
          <div>
            <div className="page-title">⚙️ Settings</div>
            <div className="page-subtitle">Manage your profile and internship configuration</div>
          </div>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {saved && <div className="auth-success">✅ Settings saved successfully!</div>}

        <form onSubmit={handleSave}>
          <div className="card mb-6">
            <div className="card-title">👤 Profile</div>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                <span className="form-hint">Email cannot be changed</span>
              </div>
            </div>
          </div>

          <div className="card mb-6">
            <div className="card-title">📋 Internship Configuration</div>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">Total Hours Required</label>
                <input type="number" className="form-input" min="1" value={totalHours} onChange={e => setTotalHours(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Hours Per Day</label>
                <input type="number" className="form-input" min="1" max="24" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} required />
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
                <label className="form-label">Custom Days</label>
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
                <span className="form-label" style={{ margin: 0 }}>Work on public holidays</span>
              </label>
            </div>
          </div>

          <div className="card mb-6">
            <div className="card-title">🎨 Appearance</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Theme</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Currently using {theme} mode</div>
              </div>
              <button type="button" className="btn btn-ghost" onClick={toggleTheme}>
                {theme === 'dark' ? '☀️ Switch to Light' : '🌙 Switch to Dark'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner" />Saving…</> : '💾 Save Changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
