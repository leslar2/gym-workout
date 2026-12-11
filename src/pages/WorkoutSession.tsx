import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Flag, Layers, PartyPopper, Repeat, Trophy, X } from 'lucide-react';
import { ExerciseAnimation } from '../components/demo/ExerciseAnimation';
import { ExerciseDetails } from '../components/ExerciseDemo';
import { RestTimer } from '../components/RestTimer';
import { DifficultyBadge, Pill, ProgressBar } from '../components/ui';
import { EXERCISE_MAP } from '../data/exercises';
import { CATEGORY_LABEL, WEEK, dayKeyFromDate, getDayWorkout, isValidDay } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { formatDuration } from '../lib/date';
import type { DayKey, ExerciseCategory, WorkoutSession as SessionRecord } from '../types/workout';

function useElapsed(startedAt?: string) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return startedAt ? Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000)) : 0;
}

function CompletionScreen({ summary, dailyPct }: { summary: SessionRecord; dailyPct: number }) {
  const navigate = useNavigate();
  const plan = WEEK[summary.dayKey];
  const stats = [
    { icon: CheckCircle2, label: 'Exercises completed', value: `${summary.exercisesCompleted}/${summary.totalExercises}`, id: 'sum-exercises' },
    { icon: Layers, label: 'Total sets completed', value: summary.setsCompleted, id: 'sum-sets' },
    { icon: Clock, label: 'Total workout duration', value: formatDuration(summary.durationSec), id: 'sum-duration' },
    { icon: Trophy, label: 'Daily completion', value: `${dailyPct}%`, id: 'sum-pct' },
  ];
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-3xl py-6 text-center" data-testid="workout-complete">
      <div className="relative mx-auto mb-6 grid h-28 w-28 place-items-center">
        <span className="absolute inset-0 animate-pulseRing rounded-full bg-lime/30" />
        <div className="relative grid h-28 w-28 place-items-center rounded-full bg-lime text-ink-950 shadow-glow">
          <PartyPopper className="h-12 w-12" />
        </div>
      </div>
      <p className="eyebrow mb-2">
        {plan.name} · {summary.group === 'all' ? plan.title : CATEGORY_LABEL[summary.group]}
      </p>
      <h1 className="text-5xl font-bold text-white sm:text-6xl">Workout completed!</h1>
      <p className="mt-3 text-gray-400">Outstanding work. Your progress has been saved — recover well and come back stronger.</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }} className="card p-4">
            <s.icon className="mx-auto mb-2 h-6 w-6 text-lime" />
            <p className="font-display text-3xl font-bold text-white" data-testid={s.id}>
              {s.value}
            </p>
            <p className="text-[11px] uppercase tracking-widest text-gray-500">{s.label}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => navigate('/progress')} className="h-12 rounded-xl bg-lime px-6 font-display text-sm font-bold uppercase tracking-wider text-ink-950 hover:bg-lime-300">
          View progress
        </button>
        <button onClick={() => navigate('/')} className="h-12 rounded-xl border border-white/10 px-6 font-display text-sm font-bold uppercase tracking-wider text-white hover:bg-white/5">
          Back to dashboard
        </button>
      </div>
    </motion.div>
  );
}

export default function WorkoutSession() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state, startSession, updateSession, finishSession, abandonSession, setCompleted, dayProgress } = useWorkoutProgress();
  const [summary, setSummary] = useState<SessionRecord | null>(null);
  const [restKey, setRestKey] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);

  const dayParam = params.get('day');
  const groupParam = params.get('group') as ExerciseCategory | null;
  const requestedDay: DayKey | null = isValidDay(dayParam) ? dayParam : null;
  const requestedGroup: ExerciseCategory | 'all' = groupParam && requestedDay && WEEK[requestedDay].groups.includes(groupParam) ? groupParam : 'all';

  const session = state.activeSession;
  const conflict = !!session && !!requestedDay && (session.dayKey !== requestedDay || session.group !== requestedGroup);

  // Start a session if none is running.
  const started = useRef(false);
  useEffect(() => {
    if (summary || started.current || session) return;
    started.current = true;
    startSession(requestedDay ?? dayKeyFromDate(), requestedGroup);
  }, [session, summary, requestedDay, requestedGroup, startSession]);

  const list = useMemo(() => (session ? getDayWorkout(session.dayKey, session.group) : []), [session]);
  const elapsed = useElapsed(session?.startedAt);

  if (summary) return <CompletionScreen summary={summary} dailyPct={dayProgress(summary.dayKey).pct} />;

  if (conflict && session) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center" data-testid="session-conflict">
        <h1 className="text-3xl font-bold text-white">Workout in progress</h1>
        <p className="mt-2 text-gray-400">
          You have an unfinished {WEEK[session.dayKey].name} ({WEEK[session.dayKey].title}) session. Resume it, or discard it and start {WEEK[requestedDay!].name}?
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/workout/session', { replace: true })} className="h-12 rounded-xl bg-lime px-6 font-display text-sm font-bold uppercase tracking-wider text-ink-950">
            Resume {WEEK[session.dayKey].name}
          </button>
          <button
            onClick={() => {
              startSession(requestedDay!, requestedGroup);
            }}
            className="h-12 rounded-xl border border-white/10 px-6 font-display text-sm font-bold uppercase tracking-wider text-white hover:bg-white/5"
          >
            Start {WEEK[requestedDay!].name}
          </button>
        </div>
      </div>
    );
  }

  if (!session || !list.length) return <div className="py-20 text-center text-gray-500">Preparing your workout…</div>;

  const plan = WEEK[session.dayKey];
  const index = Math.min(session.index, list.length - 1);
  const current = list[index];
  const ex = EXERCISE_MAP[current.exerciseId];
  const setsDone = session.setsDone[current.id] ?? 0;
  const isDone = session.completedIds.includes(current.id);
  const completedCount = session.completedIds.length;
  const pct = (completedCount / list.length) * 100;

  const goTo = (i: number) => updateSession({ index: Math.max(0, Math.min(list.length - 1, i)) });

  const logSet = (n: number) => {
    // tapping set n toggles sets up to n
    const next = setsDone >= n ? n - 1 : n;
    updateSession({ setsDone: { ...session.setsDone, [current.id]: next } });
    if (next > setsDone && next < current.sets && current.restSec > 0) setRestKey((k) => k + 1);
  };

  const finish = () => {
    const s = finishSession();
    if (s) setSummary(s);
  };

  const markComplete = () => {
    if (isDone) {
      // undo
      updateSession({ completedIds: session.completedIds.filter((id) => id !== current.id) });
      setCompleted(session.dayKey, current.id, false);
      return;
    }
    const sets = Math.max(setsDone, current.sets);
    const completedIds = [...session.completedIds, current.id];
    const nextIdx = list.findIndex((e, i) => i > index && !completedIds.includes(e.id));
    const wrapIdx = nextIdx === -1 ? list.findIndex((e) => !completedIds.includes(e.id)) : nextIdx;
    setCompleted(session.dayKey, current.id, true, sets);
    updateSession({
      completedIds,
      setsDone: { ...session.setsDone, [current.id]: sets },
      index: wrapIdx === -1 ? index : wrapIdx,
    });
    if (completedIds.length === list.length) {
      // all done → finish on next tick so state has been committed
      setTimeout(finish, 350);
    }
  };

  return (
    <div className="space-y-5 pb-28 md:pb-24" data-testid="workout-session">
      {/* top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => setConfirmExit(true)} className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06] text-gray-300 hover:bg-white/10" aria-label="Exit workout">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="eyebrow">
              {plan.name} → {session.group === 'all' ? plan.title : CATEGORY_LABEL[session.group]}
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Workout mode</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/[0.05] px-3 font-display text-lg font-semibold tabular-nums text-white" data-testid="elapsed">
            <Clock className="h-4 w-4 text-lime" /> {formatDuration(elapsed)}
          </span>
          <button onClick={finish} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 px-3 font-display text-xs font-bold uppercase tracking-wider text-white hover:bg-white/5" data-testid="finish-early">
            <Flag className="h-4 w-4" /> Finish
          </button>
        </div>
      </div>

      {/* progress */}
      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-gray-400">
            Exercise <span className="font-semibold text-white">{index + 1}</span> of {list.length}
          </span>
          <span className="font-semibold text-lime" data-testid="session-progress">
            {completedCount}/{list.length} completed
          </span>
        </div>
        <ProgressBar value={pct} />
        <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {list.map((e, i) => {
            const d = session.completedIds.includes(e.id);
            return (
              <button
                key={e.id}
                onClick={() => goTo(i)}
                title={EXERCISE_MAP[e.exerciseId].name}
                className={`flex h-9 min-w-[36px] items-center justify-center rounded-lg border px-2 text-xs font-bold transition ${
                  i === index ? 'border-lime text-lime' : d ? 'border-lime/30 bg-lime/15 text-lime' : 'border-white/10 text-gray-500 hover:text-white'
                }`}
              >
                {d ? <Check className="h-4 w-4" /> : i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
        >
          <div className="min-w-0 space-y-4">
            <ExerciseAnimation exerciseId={current.exerciseId} variant="full" />
            <div className="card hidden p-5 lg:block">
              <ExerciseDetails exerciseId={current.exerciseId} />
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            <div className="card p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Pill active>{CATEGORY_LABEL[current.group]}</Pill>
                <DifficultyBadge level={ex.difficulty} />
                {isDone && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold uppercase text-ink-950">
                    <Check className="h-3.5 w-3.5" /> Done
                  </span>
                )}
              </div>
              <h2 className="text-3xl font-bold leading-none text-white sm:text-4xl" data-testid="current-exercise">
                {ex.name}
              </h2>
              <p className="mt-1 text-sm text-gray-400">{ex.targetMuscles.join(' · ')}</p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { icon: Layers, label: 'Sets', value: current.sets },
                  { icon: Repeat, label: 'Reps', value: current.reps },
                  { icon: Clock, label: 'Rest', value: current.restSec ? `${current.restSec}s` : '—' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl bg-white/[0.04] p-3 text-center">
                    <Icon className="mx-auto mb-1 h-4 w-4 text-lime" />
                    <p className="font-display text-xl font-bold text-white">{value}</p>
                    <p className="text-[10px] uppercase tracking-widest text-gray-500">{label}</p>
                  </div>
                ))}
              </div>

              <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Log your sets</p>
              <div className="flex flex-wrap gap-2" data-testid="set-tracker">
                {Array.from({ length: current.sets }).map((_, i) => {
                  const n = i + 1;
                  const on = setsDone >= n;
                  return (
                    <button
                      key={n}
                      onClick={() => logSet(n)}
                      aria-pressed={on}
                      className={`flex h-12 min-w-[64px] flex-1 flex-col items-center justify-center rounded-xl border text-xs font-semibold transition active:scale-95 ${
                        on ? 'border-lime bg-lime text-ink-950' : 'border-white/10 bg-white/[0.03] text-gray-300 hover:border-lime/40'
                      }`}
                      data-testid={`set-${n}`}
                    >
                      <span className="font-display text-base">Set {n}</span>
                      <span className="opacity-70">{current.reps}</span>
                    </button>
                  );
                })}
              </div>
              {current.note && <p className="mt-3 text-xs italic text-gray-400">Coach note: {current.note}</p>}
            </div>

            <RestTimer duration={current.restSec || state.profile.defaultRestSec} autoStartKey={restKey} soundOn={state.profile.soundOn} />

            <div className="card p-5 lg:hidden">
              <ExerciseDetails exerciseId={current.exerciseId} />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* bottom controls */}
      <div
        className="fixed inset-x-0 bottom-16 z-30 border-t border-white/[0.08] bg-ink-900/95 px-4 py-3 backdrop-blur md:bottom-0 md:left-auto md:right-0 md:w-[calc(100%-var(--sidebar-w,264px))]"
        data-testid="session-controls"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2">
          <button onClick={() => goTo(index - 1)} disabled={index === 0} className="inline-flex h-12 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-30" data-testid="prev-exercise">
            <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Previous</span>
          </button>
          <button
            onClick={markComplete}
            className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl font-display text-sm font-bold uppercase tracking-wider transition active:scale-[0.98] ${
              isDone ? 'border border-lime/40 bg-lime/10 text-lime' : 'bg-lime text-ink-950 shadow-glow hover:bg-lime-300'
            }`}
            data-testid="mark-complete"
          >
            <CheckCircle2 className="h-5 w-5" /> {isDone ? 'Completed · undo' : 'Mark as completed'}
          </button>
          <button onClick={() => goTo(index + 1)} disabled={index === list.length - 1} className="inline-flex h-12 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-30" data-testid="next-exercise">
            <span className="hidden sm:inline">Next</span> <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* exit dialog */}
      <AnimatePresence>
        {confirmExit && (
          <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-black/80 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConfirmExit(false)}>
            <motion.div role="dialog" aria-modal="true" className="card w-full max-w-md p-6" initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <h2 className="text-2xl font-bold text-white">Leave workout?</h2>
                <button onClick={() => setConfirmExit(false)} className="text-gray-400 hover:text-white" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-400">Your session stays saved — you can resume it any time. Completed exercises are already recorded.</p>
              <div className="mt-5 grid gap-2">
                <Link to="/workout" className="inline-flex h-11 items-center justify-center rounded-xl bg-lime font-display text-sm font-bold uppercase tracking-wider text-ink-950">
                  Keep for later
                </Link>
                <button onClick={finish} className="h-11 rounded-xl border border-white/10 font-display text-sm font-bold uppercase tracking-wider text-white hover:bg-white/5">
                  Finish & save summary
                </button>
                <button
                  onClick={() => {
                    abandonSession();
                    navigate('/workout');
                  }}
                  className="h-11 rounded-xl font-display text-sm font-bold uppercase tracking-wider text-red-400 hover:bg-red-500/10"
                  data-testid="discard-session"
                >
                  Discard session
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
