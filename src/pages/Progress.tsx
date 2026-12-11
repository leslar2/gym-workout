import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, BarChart3, CalendarCheck, CheckCircle2, Clock, Flame, Table2, Trophy } from 'lucide-react';
import { ProgressBar, SectionHeader } from '../components/ui';
import { EXERCISE_MAP } from '../data/exercises';
import { DAY_ORDER, WEEK } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { dateOfDay, formatDuration, formatShortDate, parseISODate } from '../lib/date';

interface Bar {
  key: string;
  label: string;
  sub?: string;
  value: number;
  max: number;
  tooltip: string;
  highlight?: boolean;
}

/** Single-series vertical bar chart: thin rounded bars, recessive grid, per-bar hover tooltip, table view. */
function BarChart({ bars, unit, title, testId }: { bars: Bar[]; unit: string; title: string; testId?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...bars.map((b) => b.max));
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));

  return (
    <div className="card p-5" data-testid={testId}>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-lg font-bold uppercase text-white">{title}</p>
        <button onClick={() => setTable((t) => !t)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-gray-300 hover:text-white">
          {table ? <BarChart3 className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />} {table ? 'Chart' : 'Table'}
        </button>
      </div>
      {table ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-widest text-gray-500">
              <th className="pb-2 font-semibold">Period</th>
              <th className="pb-2 text-right font-semibold">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((b) => (
              <tr key={b.key} className="border-t border-white/[0.05]">
                <td className="py-2 text-gray-300">
                  {b.label} {b.sub && <span className="text-gray-500">· {b.sub}</span>}
                </td>
                <td className="py-2 text-right font-semibold tabular-nums text-white">{b.tooltip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative flex h-56 gap-3 pl-8">
          {/* y-axis grid */}
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 pb-7">
            {ticks.map((t) => (
              <div key={t} className="absolute left-0 right-0 flex items-center gap-2" style={{ bottom: `${(t / max) * 100}%` }}>
                <span className="w-6 text-right text-[10px] tabular-nums text-gray-600">{t}</span>
                <span className="h-px flex-1 bg-white/[0.05]" />
              </div>
            ))}
          </div>
          {bars.map((b, i) => {
            const h = (b.value / max) * 100;
            const isHover = hover === b.key;
            return (
              <div
                key={b.key}
                className="relative flex flex-1 flex-col items-center"
                onMouseEnter={() => setHover(b.key)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(b.key)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${b.label}: ${b.tooltip}`}
              >
                <div className="relative w-full flex-1">
                  <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center">
                    {/* full-height hit target */}
                    <div className={`absolute inset-0 rounded-md transition ${isHover ? 'bg-white/[0.03]' : ''}`} />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.7, delay: i * 0.04, ease: 'easeOut' }}
                      className={`relative w-full max-w-[28px] rounded-t ${b.highlight || isHover ? 'bg-lime' : 'bg-lime/60'}`}
                      style={{ minHeight: b.value > 0 ? 3 : 0 }}
                    />
                  </div>
                  {isHover && (
                    <div
                      style={{ bottom: `calc(${h}% + 6px)` }}
                      className="absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-ink-950 px-2.5 py-1.5 text-xs shadow-xl"
                      role="tooltip"
                    >
                      <p className="font-semibold text-white">
                        {b.label}
                        {b.sub ? ` · ${b.sub}` : ''}
                      </p>
                      <p className="text-gray-300">{b.tooltip}</p>
                    </div>
                  )}
                </div>
                <span className={`mt-2 h-5 text-[11px] font-semibold uppercase tracking-wider ${b.highlight ? 'text-lime' : 'text-gray-500'}`}>{b.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Tile({ icon: Icon, label, value, testId }: { icon: typeof Flame; label: string; value: string | number; testId?: string }) {
  return (
    <div className="card p-4" data-testid={testId}>
      <Icon className="mb-2 h-5 w-5 text-lime" />
      <p className="font-display text-3xl font-bold text-white">{value}</p>
      <p className="text-[11px] uppercase tracking-widest text-gray-500">{label}</p>
    </div>
  );
}

export default function Progress() {
  const { state, totals, weekProgress, history, currentWeek } = useWorkoutProgress();
  const week = weekProgress();
  const hist = history(8);
  const todayIdx = (new Date().getDay() + 6) % 7;

  const weekBars: Bar[] = week.map(({ day, progress }, i) => ({
    key: day,
    label: WEEK[day].short,
    sub: WEEK[day].title,
    value: progress.done,
    max: progress.total,
    tooltip: `${progress.done}/${progress.total} exercises (${progress.pct}%)`,
    highlight: i === todayIdx,
  }));

  const histBars: Bar[] = hist.map((h, i) => ({
    key: h.weekStart,
    label: formatShortDate(parseISODate(h.weekStart)),
    sub: `${h.days} active days`,
    value: h.exercises,
    max: h.exercises,
    tooltip: `${h.exercises} exercises`,
    highlight: i === hist.length - 1,
  }));

  const thisWeek = state.completions[currentWeek] ?? {};
  const completedList = DAY_ORDER.flatMap((d) =>
    WEEK[d].exercises.filter((e) => thisWeek[d]?.[e.id]).map((e) => ({ day: d, planned: e, rec: thisWeek[d]![e.id] })),
  ).sort((a, b) => b.rec.completedAt.localeCompare(a.rec.completedAt));

  const trainingWeek = week.filter((w) => !WEEK[w.day].isRestDay);
  const weekPct = Math.round((trainingWeek.reduce((s, w) => s + w.progress.done, 0) / Math.max(1, trainingWeek.reduce((s, w) => s + w.progress.total, 0))) * 100);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-1">Week of {formatShortDate(parseISODate(currentWeek))}</p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">Progress</h1>
        <p className="mt-1 text-gray-400">Every completed exercise is saved on this device, so your records survive a refresh.</p>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Tile icon={Flame} label="Current streak" value={`${totals.streak}d`} testId="p-streak" />
        <Tile icon={Award} label="Best streak" value={`${totals.bestStreak}d`} />
        <Tile icon={CheckCircle2} label="Exercises completed" value={totals.exercisesCompleted} testId="p-exercises" />
        <Tile icon={CalendarCheck} label="Training days done (week)" value={`${totals.trainingDaysThisWeek}/7`} testId="p-days" />
        <Tile icon={Trophy} label="Sessions logged" value={totals.sessions} />
        <Tile icon={Clock} label="Minutes trained" value={totals.totalMinutes} />
      </section>

      <section className="card p-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-display text-lg font-bold uppercase text-white">Weekly workout completion</p>
          <span className="font-display text-2xl font-bold text-lime" data-testid="week-pct">
            {weekPct}%
          </span>
        </div>
        <ProgressBar value={weekPct} />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {week.map(({ day, progress }) => (
            <Link key={day} to={`/workout?day=${day}`} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-lime/30" data-testid={`p-day-${day}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold uppercase text-white">{WEEK[day].short}</span>
                {progress.complete && <CheckCircle2 className="h-4 w-4 text-lime" />}
              </div>
              <p className="truncate text-xs text-gray-500">{WEEK[day].title}</p>
              <ProgressBar value={progress.pct} thin className="mt-2" />
              <p className="mt-1 text-[11px] text-gray-400">
                {progress.done}/{progress.total} · {formatShortDate(dateOfDay(currentWeek, day))}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <BarChart title="This week by day" unit="Exercises" bars={weekBars} testId="chart-week" />
        <BarChart title="Training history (8 weeks)" unit="Exercises" bars={histBars} testId="chart-history" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <SectionHeader eyebrow="This week" title="Completed exercises" />
          <div className="card max-h-[420px] overflow-y-auto p-2" data-testid="completed-list">
            {completedList.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-400">Nothing completed yet this week. Tick an exercise in My Workout or start a session.</p>
            ) : (
              completedList.map(({ day, planned, rec }) => (
                <div key={planned.id} className="flex items-center gap-3 rounded-xl p-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-lime" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{EXERCISE_MAP[planned.exerciseId].name}</p>
                    <p className="text-xs text-gray-500">
                      {WEEK[day].name} · {rec.sets} sets × {planned.reps}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(rec.completedAt).toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))
            )}
          </div>
        </div>
        <div>
          <SectionHeader eyebrow="Log" title="Training history" />
          <div className="card max-h-[420px] overflow-auto" data-testid="session-history">
            {state.sessions.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-400">Finish a guided workout session to see it here.</p>
            ) : (
              <table className="w-full min-w-[460px] text-sm">
                <thead className="sticky top-0 bg-ink-800">
                  <tr className="text-left text-[11px] uppercase tracking-widest text-gray-500">
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">Workout</th>
                    <th className="p-3 text-right font-semibold">Exercises</th>
                    <th className="p-3 text-right font-semibold">Sets</th>
                    <th className="p-3 text-right font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {state.sessions.map((s) => (
                    <tr key={s.id} className="border-t border-white/[0.05]">
                      <td className="p-3 text-gray-300">{new Date(s.endedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
                      <td className="p-3 text-white">{WEEK[s.dayKey].title}</td>
                      <td className="p-3 text-right tabular-nums text-white">
                        {s.exercisesCompleted}/{s.totalExercises}
                      </td>
                      <td className="p-3 text-right tabular-nums text-white">{s.setsCompleted}</td>
                      <td className="p-3 text-right tabular-nums text-gray-300">{formatDuration(s.durationSec)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
