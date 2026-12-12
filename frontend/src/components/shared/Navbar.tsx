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
        <Link to="/" className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
          EVENTRA
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <Link to="/events" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Events
          </Link>
          <Link to="/bookings" className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            My Bookings
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/settings"
                className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {user.displayName ?? user.email}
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
