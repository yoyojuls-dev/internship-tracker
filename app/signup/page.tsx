'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useTheme } from '@/lib/useTheme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SignupPage() {
  const { signup } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totalHours, setTotalHours] = useState('480');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [dayAvail, setDayAvail] = useState('weekdays');
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [worksOnHolidays, setWorksOnHolidays] = useState(false);
  const [hoursPerDay, setHoursPerDay] = useState('8');

  const toggleDay = (d: number) =>
    setCustomDays(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return setError('All fields required');
    if (password.length < 6) return setError('Password must be at least 6 characters');
    setError(''); setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (dayAvail === 'custom' && customDays.length === 0)
      return setError('Select at least one day');
    setLoading(true);
    try {
      await signup({ name, email, password, totalHoursRequired: Number(totalHours), startDate, dayAvailability: dayAvail, customDays: dayAvail === 'custom' ? customDays : [], worksOnHolidays, hoursPerDay: Number(hoursPerDay) });
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <button className="btn btn-ghost btn-sm btn-icon" onClick={toggleTheme} style={{ position: 'fixed', top: 16, right: 16 }}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🎓</div>
          <div className="auth-title">{step === 1 ? 'Create Account' : 'Set Up Internship'}</div>
          <div className="auth-subtitle">{step === 1 ? 'Join to track your internship journey' : 'Configure your schedule and goals'}</div>
        </div>
        <div className="steps">
          <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`} />
          <div className={`step ${step >= 2 ? 'active' : ''}`} />
        </div>
        {error && <div className="auth-error">⚠️ {error}</div>}

        {step === 1 ? (
          <form onSubmit={handleNext}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Juan dela Cruz" value={name} onChange={e => setName(e.target.value)} required autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-input" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary w-full">Continue →</button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Total Hours Required</label>
                <input type="number" className="form-input" min="1" value={totalHours} onChange={e => setTotalHours(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Hours Per Day</label>
                <input type="number" className="form-input" min="1" max="24" value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Day Availability</label>
              <select className="form-select" value={dayAvail} onChange={e => setDayAvail(e.target.value)}>
                <option value="weekdays">Weekdays Only (Mon–Fri)</option>
                <option value="weekends">Weekends Only (Sat–Sun)</option>
                <option value="everyday">Every Day</option>
                <option value="custom">Custom Days</option>
              </select>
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
                <span className="form-label" style={{ margin: 0 }}>Work on public holidays</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                {loading ? <><span className="spinner" />Creating…</> : '🚀 Start Tracking'}
              </button>
            </div>
          </form>
        )}
        <div className="auth-switch">
          Already have an account?{' '}
          <Link href="/login" className="auth-link">Sign in →</Link>
        </div>
      </div>
    </div>
  );
}
