import { NavLink, useNavigate } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, Play, Zap } from 'lucide-react';
import { WEEK, dayKeyFromDate } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { Logo } from './Logo';
import { NAV_ITEMS } from './nav';

interface Props {
  collapsed: boolean;
  onToggle: () => void;
}

/** Desktop + tablet navigation. Collapses to an icon rail (default on tablet). */
export function Sidebar({ collapsed, onToggle }: Props) {
  const { state, dayProgress } = useWorkoutProgress();
  const navigate = useNavigate();
  const today = dayKeyFromDate();
  const plan = WEEK[today];
  const active = state.activeSession;
  const prog = dayProgress(today);
  const activeTotal = active ? WEEK[active.dayKey].exercises.filter((e) => active.group === 'all' || e.group === active.group).length : 0;

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/[0.06] bg-ink-900/90 backdrop-blur transition-[width] duration-300 md:flex ${
        collapsed ? 'w-[84px]' : 'w-[264px]'
      }`}
      data-testid="sidebar"
    >
      <div className={`flex h-20 items-center ${collapsed ? 'justify-center' : 'justify-between px-5'}`}>
        <Logo compact={collapsed} />
        {!collapsed && (
          <button onClick={onToggle} className="grid h-9 w-9 place-items-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white" aria-label="Collapse navigation">
            <PanelLeftClose className="h-5 w-5" />
          </button>
        )}
      </div>
      {collapsed && (
        <button onClick={onToggle} className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-lg text-gray-400 hover:bg-white/5 hover:text-white" aria-label="Expand navigation" data-testid="sidebar-expand">
          <PanelLeftOpen className="h-5 w-5" />
        </button>
      )}

      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        {NAV_ITEMS.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            title={collapsed ? n.label : undefined}
            className={({ isActive }) =>
              `group flex h-12 items-center gap-3 rounded-xl px-3 font-display text-sm font-semibold uppercase tracking-wider transition ${
                collapsed ? 'justify-center' : ''
              } ${isActive ? 'bg-lime text-ink-950 shadow-glow' : 'text-gray-400 hover:bg-white/[0.05] hover:text-white'}`
            }
          >
            <n.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="truncate">{n.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3">
        {collapsed ? (
          <button
            onClick={() => navigate(active ? '/workout/session' : `/workout/session?day=${today}`)}
            className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-lime text-ink-950 shadow-glow"
            aria-label={active ? 'Resume workout' : "Start today's workout"}
          >
            <Play className="h-5 w-5" />
          </button>
        ) : (
          <div className="rounded-2xl border border-lime/20 bg-gradient-to-br from-lime/15 to-transparent p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-lime">
              <Zap className="h-3.5 w-3.5" /> {active ? 'Workout in progress' : 'Today'}
            </p>
            <p className="mt-1 font-display text-lg font-bold uppercase text-white">{active ? WEEK[active.dayKey].title : plan.title}</p>
            <p className="text-xs text-gray-400">
              {active
                ? `${WEEK[active.dayKey].name} · ${active.completedIds.length}/${activeTotal} exercises done`
                : plan.isRestDay
                  ? 'Recovery day'
                  : `${prog.done}/${prog.total} exercises done`}
            </p>
            <button
              onClick={() => navigate(active ? '/workout/session' : plan.isRestDay ? '/workout?day=sun' : `/workout/session?day=${today}`)}
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-lime font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-lime-300"
            >
              <Play className="h-4 w-4" /> {active ? 'Resume' : plan.isRestDay ? 'Open recovery' : 'Start workout'}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
