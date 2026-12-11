import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, CheckCircle2, Clock, Dumbbell, Flame, Play, Trophy } from 'lucide-react';
import { ExerciseAnimation } from '../components/demo/ExerciseAnimation';
import { ExerciseDemo, type DemoItem } from '../components/ExerciseDemo';
import { ProgressRing, SectionHeader } from '../components/ui';
import { WeeklySchedule } from '../components/WeeklySchedule';
import { EXERCISE_MAP } from '../data/exercises';
import { WEEK, dayKeyFromDate } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { formatDuration } from '../lib/date';

function StatCard({ icon: Icon, label, value, sub, testId, children }: { icon: typeof Flame; label: string; value: string | number; sub?: string; testId?: string; children?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card flex items-center gap-4 p-4" data-testid={testId}>
      {children ?? (
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lime/10 text-lime">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-500">{label}</p>
        <p className={`font-display font-bold leading-tight text-white ${String(value).length > 9 ? 'text-xl' : 'text-3xl'}`} data-testid={testId ? `${testId}-value` : undefined}>
          {value}
        </p>
        {sub && <p className="truncate text-xs text-gray-400">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { state, totals, dayProgress, weekProgress, isCompleted } = useWorkoutProgress();
  const today = dayKeyFromDate();
  const plan = WEEK[today];
  const todayProg = dayProgress(today);
  const week = weekProgress();
  const trainingDays = week.filter((w) => !WEEK[w.day].isRestDay);
  const weekDone = trainingDays.reduce((s, w) => s + w.progress.done, 0);
  const weekTotal = trainingDays.reduce((s, w) => s + w.progress.total, 0);
  const weekPct = weekTotal ? Math.round((weekDone / weekTotal) * 100) : 0;
  const [demoIndex, setDemoIndex] = useState<number | null>(null);
  const items: DemoItem[] = plan.exercises.map((p) => ({ exerciseId: p.exerciseId, planned: p }));
  const heroExercise = plan.exercises[0]?.exerciseId ?? 'barbell-squat';
  const active = state.activeSession;

  const startToday = () => {
    if (active) navigate('/workout/session');
    else if (plan.isRestDay) navigate('/workout?day=sun');
    else navigate(`/workout/session?day=${today}`);
  };

  return (
    <div className="space-y-8">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-lime/20 blur-[120px]" />
        <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10">
            <p className="eyebrow mb-3">Welcome back, {state.profile.name}</p>
            <h1 className="text-5xl font-bold leading-[0.95] text-white sm:text-6xl xl:text-7xl">
              Ready to get <span className="text-lime">stronger?</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-gray-400 sm:text-lg">
              Your training journey starts here. Stay consistent, push your limits, and achieve your fitness goals.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={startToday}
                className="group inline-flex h-14 items-center gap-3 rounded-2xl bg-lime px-7 font-display text-base font-bold uppercase tracking-wider text-ink-950 shadow-glow transition hover:bg-lime-300 active:scale-[0.98]"
                data-testid="start-today"
              >
                <span className="relative grid h-8 w-8 place-items-center rounded-full bg-ink-950 text-lime">
                  <span className="absolute inset-0 animate-pulseRing rounded-full bg-ink-950" />
                  <Play className="relative h-4 w-4" />
                </span>
                {active ? 'Resume workout' : plan.isRestDay ? "Open today's recovery" : "Start today's workout"}
              </button>
              <button onClick={() => navigate('/workout')} className="inline-flex h-14 items-center gap-2 rounded-2xl border border-white/10 px-5 font-display text-sm font-semibold uppercase tracking-wider text-white hover:bg-white/5">
                View schedule <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-lime" /> {plan.name}: <strong className="text-white">{plan.title}</strong>
              </span>
              {!plan.isRestDay && (
                <>
                  <span className="flex items-center gap-2">
                    <Dumbbell className="h-4 w-4 text-lime" /> {plan.exercises.length} exercises
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-lime" /> ~{plan.estimatedMin} min
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="relative">
            <ExerciseAnimation exerciseId={heroExercise} variant="thumb" playing className="aspect-[10/7] w-full rounded-2xl border border-white/[0.06]" />
            <div className="absolute bottom-3 left-3 rounded-xl bg-black/70 px-3 py-2 backdrop-blur">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-lime">Up first</p>
              <p className="font-display text-sm font-bold uppercase text-white">{EXERCISE_MAP[heroExercise]?.name}</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Training stats">
        <StatCard icon={Dumbbell} label="Today's workout" value={plan.title} sub={plan.isRestDay ? 'Stretch · mobilise · hydrate' : `${todayProg.done}/${todayProg.total} done · ${todayProg.pct}%`} testId="stat-today" />
        <StatCard icon={CalendarDays} label="Weekly progress" value={`${weekPct}%`} sub={`${weekDone} of ${weekTotal} training exercises`} testId="stat-week">
          <ProgressRing value={weekPct} size={52} stroke={5}>
            <CalendarDays className="h-5 w-5 text-lime" />
          </ProgressRing>
        </StatCard>
        <StatCard icon={CheckCircle2} label="Exercises completed" value={totals.exercisesCompleted} sub={`${totals.exercisesThisWeek} this week`} testId="stat-exercises" />
        <StatCard icon={Trophy} label="Total sessions" value={totals.sessions} sub={`${totals.totalMinutes} min trained`} testId="stat-sessions" />
        <StatCard icon={Flame} label="Current streak" value={`${totals.streak} ${totals.streak === 1 ? 'day' : 'days'}`} sub={`Best: ${totals.bestStreak} days`} testId="stat-streak" />
      </section>

      {/* WEEK */}
      <section>
        <SectionHeader eyebrow="Monday – Sunday" title="This week's schedule" />
        <WeeklySchedule selected={today} onSelect={(d) => navigate(`/workout?day=${d}`)} />
      </section>

      {/* TODAY PREVIEW */}
      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <SectionHeader
            eyebrow={plan.name}
            title={plan.isRestDay ? "Today's recovery" : "Today's exercises"}
            action={
              <button onClick={() => navigate(`/workout?day=${today}`)} className="inline-flex items-center gap-1 text-sm font-semibold text-lime hover:underline">
                Open full workout <ArrowRight className="h-4 w-4" />
              </button>
            }
          />
          <div className="card divide-y divide-white/[0.05]">
            {plan.exercises.map((p, i) => {
              const ex = EXERCISE_MAP[p.exerciseId];
              const done = isCompleted(today, p.id);
              return (
                <button key={p.id} onClick={() => setDemoIndex(i)} className="flex w-full items-center gap-4 p-3 text-left transition hover:bg-white/[0.03]" data-testid="today-row">
                  <ExerciseAnimation exerciseId={p.exerciseId} variant="thumb" className="h-14 w-20 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-semibold uppercase text-white">{ex.name}</p>
                    <p className="text-xs text-gray-400">
                      {p.sets} sets × {p.reps} {p.restSec ? `· ${p.restSec}s rest` : ''}
                    </p>
                  </div>
                  {done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-lime" /> : <ArrowRight className="h-4 w-4 shrink-0 text-gray-500" />}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <SectionHeader eyebrow="History" title="Recent sessions" />
          <div className="card p-2">
            {state.sessions.length === 0 ? (
              <div className="p-6 text-center">
                <Trophy className="mx-auto mb-2 h-8 w-8 text-gray-600" />
                <p className="text-sm text-gray-400">No sessions yet. Start today's workout to log your first one.</p>
              </div>
            ) : (
              state.sessions.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl p-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-lime/10 font-display text-xs font-bold text-lime">{WEEK[s.dayKey].short}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{WEEK[s.dayKey].title}</p>
                    <p className="text-xs text-gray-500">{new Date(s.endedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    <p className="font-semibold text-white">
                      {s.exercisesCompleted}/{s.totalExercises}
                    </p>
                    <p>{formatDuration(s.durationSec)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <ExerciseDemo items={items} index={demoIndex} onClose={() => setDemoIndex(null)} onIndexChange={setDemoIndex} contextLabel={`${plan.name} · ${plan.title}`} />
    </div>
  );
}
