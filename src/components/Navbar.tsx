import { NavLink, useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { dayKeyFromDate } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { Logo } from './Logo';
import { NAV_ITEMS } from './nav';

/** Mobile navigation: compact top bar + bottom tab bar. */
export function Navbar() {
  const navigate = useNavigate();
  const { state } = useWorkoutProgress();
  const today = dayKeyFromDate();
  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/[0.06] bg-ink-950/85 px-4 backdrop-blur md:hidden" data-testid="mobile-header">
        <Logo />
        <button
          onClick={() => navigate(state.activeSession ? '/workout/session' : today === 'sun' ? '/workout?day=sun' : `/workout/session?day=${today}`)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-lime px-3 font-display text-xs font-bold uppercase tracking-wider text-ink-950"
        >
          <Play className="h-4 w-4" /> {state.activeSession ? 'Resume' : 'Train'}
        </button>
      </header>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/[0.08] bg-ink-900/95 backdrop-blur md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Main"
        data-testid="bottom-nav"
      >
        {NAV_ITEMS.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide transition ${isActive ? 'text-lime' : 'text-gray-500'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'bg-lime/15' : ''}`}>
                  <n.icon className="h-5 w-5" />
                </span>
                {'short' in n ? n.short : n.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
