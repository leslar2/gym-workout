import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Clock, Dumbbell, Info, Layers, Library, Play, RotateCcw } from 'lucide-react';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExerciseDemo, type DemoItem } from '../components/ExerciseDemo';
import { RecoveryDay } from '../components/RecoveryDay';
import { ProgressBar, SectionHeader } from '../components/ui';
import { WeeklySchedule } from '../components/WeeklySchedule';
import { WorkoutCategory } from '../components/WorkoutCategory';
import { CATEGORIES, CATEGORY_LABEL, WEEK, dayKeyFromDate, daysForGroup, getDayWorkout, isValidDay } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import type { DayKey, MuscleGroup } from '../types/workout';

const isGroup = (g: string | null): g is MuscleGroup => !!g && CATEGORIES.some((c) => c.id === g);

export default function MyWorkout() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { isCompleted, setCompleted, dayProgress, state } = useWorkoutProgress();

  const dayParam = params.get('day');
  const groupParam = params.get('group');
  const day: DayKey = isValidDay(dayParam) ? dayParam : dayKeyFromDate();
  const group: MuscleGroup | 'all' = isGroup(groupParam) ? groupParam : 'all';
  const plan = WEEK[day];
  const prog = dayProgress(day);

  const scheduledGroups = plan.groups.filter((g): g is MuscleGroup => g !== 'recovery');
  const counts = useMemo(() => {
    const c: Partial<Record<MuscleGroup, number>> = {};
    for (const e of plan.exercises) if (e.group !== 'recovery') c[e.group] = (c[e.group] ?? 0) + 1;
    return c;
  }, [plan]);

  const list = getDayWorkout(day, group);
  const groupScheduled = group === 'all' || scheduledGroups.includes(group);
  const [demoIndex, setDemoIndex] = useState<number | null>(null);
  const demoItems: DemoItem[] = list.map((p) => ({ exerciseId: p.exerciseId, planned: p }));

  const update = (next: { day?: DayKey; group?: MuscleGroup | 'all' }) => {
    setParams(
      () => {
        const p = new URLSearchParams(window.location.search);
        if (next.day) p.set('day', next.day);
        if (next.group !== undefined) {
          if (next.group === 'all') p.delete('group');
          else p.set('group', next.group);
        }
        return p;
      },
      { replace: true },
    );
  };

  const selectDay = (d: DayKey) => {
    setParams(
      () => {
        const p = new URLSearchParams(window.location.search);
        const g = p.get('group');
        p.set('day', d);
        // keep the muscle-group filter only if it is trained on the new day
        if (!g || !WEEK[d].groups.includes(g as MuscleGroup)) p.delete('group');
        return p;
      },
      { replace: true },
    );
  };

  const sections = group === 'all' ? plan.groups : [group];
  const active = state.activeSession;

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-1">Training plan</p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">My Workout</h1>
        <p className="mt-1 text-gray-400">Pick a day, choose a muscle group, and follow every exercise with an animated demonstration.</p>
      </div>

      <section aria-labelledby="week-title">
        <SectionHeader id="week-title" eyebrow="Monday – Sunday" title="Weekly workout schedule" />
        <WeeklySchedule selected={day} onSelect={selectDay} />
      </section>

      <AnimatePresence mode="wait">
        <motion.div key={day} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
          {plan.isRestDay ? (
            <RecoveryDay />
          ) : (
            <div className="space-y-8">
              {/* Day banner */}
              <section className="card relative overflow-hidden p-5 sm:p-7" data-testid="day-banner">
                <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full bg-lime/10 blur-[80px]" />
                <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="eyebrow mb-1 flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" /> {plan.name}
                    </p>
                    <h2 className="text-4xl font-bold text-white sm:text-5xl" data-testid="day-title">
                      {plan.title}
                    </h2>
                    <p className="mt-1 text-gray-400">{plan.focus}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-300">
                      <span className="flex items-center gap-1.5">
                        <Dumbbell className="h-4 w-4 text-lime" /> {plan.exercises.length} exercises
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-lime" /> {plan.exercises.reduce((s, e) => s + e.sets, 0)} sets
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-lime" /> ~{plan.estimatedMin} min
                      </span>
                    </div>
                  </div>
                  <div className="w-full space-y-3 lg:w-80">
                    <div>
                      <div className="mb-1 flex justify-between text-xs text-gray-400">
                        <span>This week</span>
                        <span className="font-semibold text-white" data-testid="day-progress">
                          {prog.done}/{prog.total} completed
                        </span>
                      </div>
                      <ProgressBar value={prog.pct} />
                    </div>
                    <button
                      onClick={() => navigate(active && active.dayKey === day ? '/workout/session' : `/workout/session?day=${day}${group !== 'all' && groupScheduled ? `&group=${group}` : ''}`)}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-lime font-display text-sm font-bold uppercase tracking-wider text-ink-950 shadow-glow hover:bg-lime-300 active:scale-[0.98]"
                      data-testid="start-workout"
                    >
                      <Play className="h-4 w-4" />
                      {active && active.dayKey === day ? 'Resume workout' : group !== 'all' && groupScheduled ? `Start ${CATEGORY_LABEL[group]} workout` : `Start ${plan.name} workout`}
                    </button>
                  </div>
                </div>
              </section>

              {/* Muscle group */}
              <section aria-labelledby="mg-title">
                <SectionHeader
                  id="mg-title"
                  eyebrow={`${plan.name} trains ${scheduledGroups.map((g) => CATEGORY_LABEL[g]).join(' & ')}`}
                  title="Select your muscle group"
                  action={
                    group !== 'all' && (
                      <button onClick={() => update({ group: 'all' })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime hover:underline" data-testid="show-all">
                        <RotateCcw className="h-4 w-4" /> Show full {plan.name} workout
                      </button>
                    )
                  }
                />
                <WorkoutCategory selected={group} onSelect={(g) => update({ group: g })} scheduled={scheduledGroups} counts={counts} />
              </section>

              {/* Exercises */}
              <section aria-live="polite" data-testid="exercise-list" data-day={day} data-group={group}>
                {!groupScheduled ? (
                  <div className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center" data-testid="not-scheduled">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
                      <Info className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-xl font-bold uppercase text-white">
                        {CATEGORY_LABEL[group]} isn't on {plan.name}'s plan
                      </p>
                      <p className="text-sm text-gray-400">
                        {daysForGroup(group).length > 0
                          ? `${CATEGORY_LABEL[group]} is scheduled on ${daysForGroup(group).map((d) => WEEK[d].name).join(' & ')}. Jump to that day, or explore ${CATEGORY_LABEL[group].toLowerCase()} exercises in the library without changing today's plan.`
                          : `Explore ${CATEGORY_LABEL[group].toLowerCase()} exercises in the library.`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {daysForGroup(group).map((d) => (
                        <button key={d} onClick={() => update({ day: d })} className="h-10 rounded-xl bg-lime px-4 font-display text-xs font-bold uppercase tracking-wider text-ink-950 hover:bg-lime-300" data-testid={`jump-${d}`}>
                          Go to {WEEK[d].name}
                        </button>
                      ))}
                      <Link to={`/library?group=${group}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 px-4 font-display text-xs font-bold uppercase tracking-wider text-white hover:bg-white/5">
                        <Library className="h-4 w-4" /> Library
                      </Link>
                    </div>
                  </div>
                ) : (
                  sections.map((g) => {
                    const items = list.filter((e) => e.group === g);
                    if (!items.length) return null;
                    return (
                      <div key={g} className="mb-8">
                        <div className="mb-4 flex items-center gap-3">
                          <h3 className="text-2xl font-bold text-white">
                            {plan.name} <span className="text-lime">{CATEGORY_LABEL[g]}</span> workout
                          </h3>
                          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-gray-400">{items.length} exercises</span>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                          <AnimatePresence mode="popLayout">
                            {items.map((p) => {
                              const idx = list.indexOf(p);
                              const done = isCompleted(day, p.id);
                              return (
                                <ExerciseCard
                                  key={p.id}
                                  exerciseId={p.exerciseId}
                                  planned={p}
                                  index={plan.exercises.indexOf(p)}
                                  completed={done}
                                  onToggleComplete={() => setCompleted(day, p.id, !done)}
                                  onView={() => setDemoIndex(idx)}
                                />
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <ExerciseDemo
        items={demoItems}
        index={demoIndex}
        onClose={() => setDemoIndex(null)}
        onIndexChange={setDemoIndex}
        contextLabel={`${plan.name} → ${group === 'all' ? plan.title : CATEGORY_LABEL[group]}`}
        isCompleted={(it) => !!it.planned && isCompleted(day, it.planned.id)}
        onToggleComplete={(it) => it.planned && setCompleted(day, it.planned.id, !isCompleted(day, it.planned.id))}
      />
    </div>
  );
}
