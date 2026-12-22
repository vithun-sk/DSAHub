import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ListChecks,
  Building2,
  BookmarkCheck,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/sheet', label: 'DSA Sheet', icon: ListChecks },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/revision', label: 'My Revision', icon: BookmarkCheck },
];

export function AppShell({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { bookmarkedCount, storageWarning, dismissStorageWarning } = useProgress();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Clean 3-zone header: Name Left | Pill Navbar Center | Theme & Settings Right */}
      <header className="dh-header-surface sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1520px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Brand name only */}
          <div className="flex items-center">
            <Link
              to="/"
              className="text-[18px] font-bold tracking-[-0.03em] text-ink transition-opacity hover:opacity-85"
            >
              DSA<span className="text-accent">Hub</span>
            </Link>
          </div>

          {/* Center: Modern segmented pill navigation */}
          <nav
            className="dh-nav-container hidden items-center gap-1 rounded-full p-1 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all duration-150 ${
                    isActive ? 'dh-nav-active' : 'dh-nav-link'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    {to === '/revision' && bookmarkedCount > 0 && (
                      <span
                        className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'dh-badge-accent border'
                        }`}
                      >
                        {bookmarkedCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme switcher & Settings */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="dh-tip-wrap dh-btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-full"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="dh-tip dh-tip-bottom">{isDark ? 'Light mode' : 'Dark mode'}</span>
            </button>

            <NavLink
              to="/settings"
              aria-label="Settings and data management"
              className={({ isActive }) =>
                `dh-tip-wrap inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-150 ${
                  isActive
                    ? 'dh-nav-active border-transparent'
                    : 'dh-btn-secondary'
                }`
              }
            >
              <Settings className="h-4 w-4" />
              <span className="dh-tip dh-tip-bottom">Settings</span>
            </NavLink>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:text-ink md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="dh-fade-in border-t border-line bg-canvas px-4 py-3 md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="grid gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? 'dh-nav-active' : 'dh-nav-link'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {to === '/revision' && bookmarkedCount > 0 && (
                    <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent">
                      {bookmarkedCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Safe storage recovery banner */}
      {storageWarning && (
        <div className="dh-badge-medium border-b px-4 py-2 text-xs">
          <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{storageWarning}</span>
            </div>
            <button
              type="button"
              onClick={dismissStorageWarning}
              className="rounded px-2 py-0.5 hover:opacity-80"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Main Footer Section */}
      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto max-w-[1520px] px-4 py-8 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            {/* Section 1: Brand */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-ink">DSAHub</h3>
              <p className="text-sm text-ink-secondary">Master DSA. Prepare with Purpose.</p>
              <p className="text-sm text-ink-secondary max-w-xs">
                A structured platform for mastering coding problems and preparing for software engineering placements.
              </p>
            </div>

            {/* Section 2: Quick Links */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="text-sm text-ink-muted hover:text-ink transition-colors">Dashboard</Link></li>
                <li><Link to="/sheet" className="text-sm text-ink-muted hover:text-ink transition-colors">DSA Sheet</Link></li>
                <li><Link to="/companies" className="text-sm text-ink-muted hover:text-ink transition-colors">Companies</Link></li>
                <li><Link to="/revision" className="text-sm text-ink-muted hover:text-ink transition-colors">My Revision</Link></li>
              </ul>
            </div>

            {/* Section 3: Resources */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink">Resources</h4>
              <ul className="space-y-2">
                <li><Link to="/privacy" className="text-sm text-ink-muted hover:text-ink transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-sm text-ink-muted hover:text-ink transition-colors">Terms &amp; Conditions</Link></li>
              </ul>
            </div>

            {/* Section 4: Connect */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink">Connect</h4>
              <ul className="space-y-2">
                <li><a href="https://www.linkedin.com/in/vithun-sk/" target="_blank" rel="noopener noreferrer" className="text-sm text-ink-muted hover:text-ink transition-colors">LinkedIn</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-4 py-4 text-xs text-ink-muted sm:px-6">
            <span className="text-ink-muted">© DSAHub. All rights reserved.</span>
            <span className="text-ink-muted">Developed by Vithun</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
