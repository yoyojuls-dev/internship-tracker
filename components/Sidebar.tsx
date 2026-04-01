'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/lib/useTheme';
import { IUser } from '@/types';

export default function Sidebar({ user, onLogout }: { user: IUser | null; onLogout: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => { onLogout(); router.push('/home'); };

  const navItem = (href: string, icon: string, label: string) => (
    <Link href={href} className={`nav-item ${pathname === href ? 'active' : ''}`}>
      <span style={{ fontSize: 16 }}>{icon}</span> {label}
    </Link>
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-wrap">
          <div className="logo-icon">🎓</div>
          <div className="logo-text">Internship<span>Tracker</span></div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItem('/dashboard', '📊', 'Dashboard')}
        {navItem('/calendar', '📅', 'Calendar')}
        {navItem('/settings', '⚙️', 'Settings')}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={toggleTheme}>
          <span style={{ fontSize: 16 }}>{theme === 'dark' ? '☀️' : '🌙'}</span>
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        {user && (
          <div className="nav-item" style={{ pointerEvents: 'none', opacity: 0.7, fontSize: 12 }}>
            <span style={{ fontSize: 16 }}>👤</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</span>
          </div>
        )}
        <button className="nav-item" onClick={handleLogout}
          style={{ color: 'var(--red)', background: 'none' }}>
          <span style={{ fontSize: 16 }}>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
