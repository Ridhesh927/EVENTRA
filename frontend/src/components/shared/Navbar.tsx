import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          <img
            src="https://drive.google.com/thumbnail?id=1slwfaxd_g0GXlSOqeUP0vhhr0fuMmfgw&sz=w256"
            alt="EVENTRA logo"
            className="h-8 w-8 rounded-lg object-cover"
          />
          <span>EVENTRA</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <Link to="/events" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Events
          </Link>
          <Link to="/bookings" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            My Bookings
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin/events" className="text-sm font-medium text-[var(--accent)] hover:underline">
              Manage Events
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success)]">
                Wallet: ₹{((user.walletBalancePaise ?? 0) / 100).toFixed(2)}
              </span>
              <Link
                to="/settings"
                aria-label="User settings"
                title={user.name ?? user.email ?? 'User settings'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                Sign up
              </Link>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent)]"
          >
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </nav>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] md:hidden"
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-4 md:hidden">
          <Link to="/events" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--text-secondary)]">
            Events
          </Link>
          <Link to="/bookings" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--text-secondary)]">
            My Bookings
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin/events" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--accent)]">
              Manage Events
            </Link>
          )}
          {user ? (
            <>
              <Link to="/settings" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--text-secondary)]">
                Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void logout();
                }}
                className="w-fit text-sm font-medium text-[var(--accent)]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--text-secondary)]">
                Login
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[var(--accent)]">
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-fit rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)]"
          >
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </nav>
      )}
    </header>
  );
}
