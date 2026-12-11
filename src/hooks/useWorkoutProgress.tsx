import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DAY_ORDER, WEEK } from '../data/workouts';
import { addDays, isoDate, parseISODate, weekStart } from '../lib/date';
import type {
  ActiveSession,
  CompletionRecord,
  DayKey,
  ExerciseCategory,
  Profile,
  ProgressState,
  WorkoutSession,
} from '../types/workout';

export const STORAGE_KEY = 'ironpulse:progress:v1';

export const DEFAULT_PROFILE: Profile = {
  name: 'Athlete',
  goal: 'Build Muscle',
  level: 'Intermediate',
  weeklyTarget: 6,
  defaultRestSec: 60,
  soundOn: true,
  memberSince: isoDate(),
};

export function emptyState(): ProgressState {
  return { version: 1, profile: { ...DEFAULT_PROFILE, memberSince: isoDate() }, completions: {}, activeDates: [], sessions: [], activeSession: null };
}

export function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as ProgressState;
    if (parsed.version !== 1) return emptyState();
    return {
      ...emptyState(),
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...parsed.profile },
    };
  } catch {
    return emptyState();
  }
}

// ---------------- pure helpers (exported for tests) ----------------

export function computeStreak(activeDates: string[], today = new Date()): number {
  const set = new Set(activeDates);
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // If nothing logged today yet, the streak is still alive from yesterday.
  if (!set.has(isoDate(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const key = isoDate(cursor);
    if (set.has(key)) streak++;
    else if (cursor.getDay() !== 0) break; // scheduled rest day (Sunday) doesn't break a streak
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(activeDates: string[]): number {
  if (!activeDates.length) return 0;
  const sorted = [...new Set(activeDates)].sort();
  let best = 1;
  let cur = 1;
  for (let i = 1; i < sorted.length; i++) {
    const next = addDays(parseISODate(sorted[i - 1]), 1);
    // consecutive, or separated only by a Sunday rest day
    const ok = isoDate(next) === sorted[i] || (next.getDay() === 0 && isoDate(addDays(next, 1)) === sorted[i]);
    cur = ok ? cur + 1 : 1;
    best = Math.max(best, cur);
  }
  return best;
}

interface DayProgress {
  done: number;
  total: number;
  pct: number;
  complete: boolean;
}

interface ProgressAPI {
  state: ProgressState;
  currentWeek: string;
  isCompleted: (day: DayKey, plannedId: string, ws?: string) => boolean;
  setCompleted: (day: DayKey, plannedId: string, done: boolean, sets?: number) => void;
  dayProgress: (day: DayKey, ws?: string) => DayProgress;
  weekProgress: (ws?: string) => { day: DayKey; progress: DayProgress }[];
  totals: {
    exercisesCompleted: number;
    exercisesThisWeek: number;
    sessions: number;
    streak: number;
    bestStreak: number;
    trainingDaysThisWeek: number;
    trainingDaysAllTime: number;
    totalMinutes: number;
  };
  history: (weeks: number) => { weekStart: string; exercises: number; days: number }[];
  startSession: (day: DayKey, group: ExerciseCategory | 'all') => ActiveSession;
  updateSession: (patch: Partial<ActiveSession>) => void;
  finishSession: () => WorkoutSession | null;
  abandonSession: () => void;
  updateProfile: (p: Partial<Profile>) => void;
  resetAll: () => void;
}

const Ctx = createContext<ProgressAPI | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);
  const currentWeek = weekStart();
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable – progress stays in memory */
    }
  }, [state]);

  // Keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(loadState());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isCompleted = useCallback(
    (day: DayKey, plannedId: string, ws = currentWeek) => !!state.completions[ws]?.[day]?.[plannedId],
    [state.completions, currentWeek],
  );

  const setCompleted = useCallback((day: DayKey, plannedId: string, done: boolean, sets?: number) => {
    setState((s) => {
      const ws = weekStart();
      const week = { ...(s.completions[ws] ?? {}) };
      const dayRec: Record<string, CompletionRecord> = { ...(week[day] ?? {}) };
      if (done) {
        const planned = WEEK[day].exercises.find((e) => e.id === plannedId);
        dayRec[plannedId] = { completedAt: new Date().toISOString(), sets: sets ?? planned?.sets ?? 0 };
      } else {
        delete dayRec[plannedId];
      }
      week[day] = dayRec;
      const today = isoDate();
      const activeDates = done && !s.activeDates.includes(today) ? [...s.activeDates, today] : s.activeDates;
      return { ...s, completions: { ...s.completions, [ws]: week }, activeDates };
    });
  }, []);

  const dayProgress = useCallback(
    (day: DayKey, ws = currentWeek): DayProgress => {
      const total = WEEK[day].exercises.length;
      const rec = state.completions[ws]?.[day] ?? {};
      const done = WEEK[day].exercises.filter((e) => rec[e.id]).length;
      return { done, total, pct: total ? Math.round((done / total) * 100) : 0, complete: total > 0 && done === total };
    },
    [state.completions, currentWeek],
  );

  const weekProgress = useCallback(
    (ws = currentWeek) => DAY_ORDER.map((day) => ({ day, progress: dayProgress(day, ws) })),
    [dayProgress, currentWeek],
  );

  const totals = useMemo(() => {
    let exercisesCompleted = 0;
    let trainingDaysAllTime = 0;
    for (const week of Object.values(state.completions)) {
      for (const day of DAY_ORDER) {
        const rec = week[day];
        if (!rec) continue;
        const n = WEEK[day].exercises.filter((e) => rec[e.id]).length;
        exercisesCompleted += n;
        if (n === WEEK[day].exercises.length && n > 0) trainingDaysAllTime++;
      }
    }
    const thisWeek = state.completions[currentWeek] ?? {};
    const exercisesThisWeek = DAY_ORDER.reduce((s, d) => s + WEEK[d].exercises.filter((e) => thisWeek[d]?.[e.id]).length, 0);
    const trainingDaysThisWeek = DAY_ORDER.filter((d) => {
      const rec = thisWeek[d] ?? {};
      return WEEK[d].exercises.every((e) => rec[e.id]);
    }).length;
    return {
      exercisesCompleted,
      exercisesThisWeek,
      sessions: state.sessions.length,
      streak: computeStreak(state.activeDates),
      bestStreak: bestStreak(state.activeDates),
      trainingDaysThisWeek,
      trainingDaysAllTime,
      totalMinutes: Math.round(state.sessions.reduce((s, x) => s + x.durationSec, 0) / 60),
    };
  }, [state, currentWeek]);

  const history = useCallback(
    (weeks: number) => {
      const out: { weekStart: string; exercises: number; days: number }[] = [];
      const cur = parseISODate(currentWeek);
      for (let i = weeks - 1; i >= 0; i--) {
        const ws = isoDate(addDays(cur, -7 * i));
        const week = state.completions[ws] ?? {};
        let exercises = 0;
        let days = 0;
        for (const d of DAY_ORDER) {
          const rec = week[d] ?? {};
          const n = WEEK[d].exercises.filter((e) => rec[e.id]).length;
          exercises += n;
          if (n > 0) days++;
        }
        out.push({ weekStart: ws, exercises, days });
      }
      return out;
    },
    [state.completions, currentWeek],
  );

  const startSession = useCallback((day: DayKey, group: ExerciseCategory | 'all') => {
    const session: ActiveSession = { dayKey: day, group, startedAt: new Date().toISOString(), index: 0, setsDone: {}, completedIds: [] };
    setState((s) => ({ ...s, activeSession: session }));
    return session;
  }, []);

  const updateSession = useCallback((patch: Partial<ActiveSession>) => {
    setState((s) => (s.activeSession ? { ...s, activeSession: { ...s.activeSession, ...patch } } : s));
  }, []);

  const finishSession = useCallback((): WorkoutSession | null => {
    const s = stateRef.current;
    const a = s.activeSession;
    if (!a) return null;
    const list = WEEK[a.dayKey].exercises.filter((e) => a.group === 'all' || e.group === a.group);
    const ended = new Date();
    const result: WorkoutSession = {
      id: `${a.dayKey}-${ended.getTime()}`,
      dayKey: a.dayKey,
      group: a.group,
      startedAt: a.startedAt,
      endedAt: ended.toISOString(),
      durationSec: Math.max(1, Math.round((ended.getTime() - new Date(a.startedAt).getTime()) / 1000)),
      exercisesCompleted: a.completedIds.length,
      totalExercises: list.length,
      setsCompleted: Object.values(a.setsDone).reduce((x, y) => x + y, 0),
    };
    const today = isoDate();
    setState((cur) => ({
      ...cur,
      activeSession: null,
      sessions: [result, ...cur.sessions].slice(0, 200),
      activeDates: cur.activeDates.includes(today) ? cur.activeDates : [...cur.activeDates, today],
    }));
    return result;
  }, []);

  const abandonSession = useCallback(() => setState((s) => ({ ...s, activeSession: null })), []);

  const updateProfile = useCallback((p: Partial<Profile>) => setState((s) => ({ ...s, profile: { ...s.profile, ...p } })), []);

  const resetAll = useCallback(() => setState({ ...emptyState(), profile: state.profile }), [state.profile]);

  const api: ProgressAPI = {
    state,
    currentWeek,
    isCompleted,
    setCompleted,
    dayProgress,
    weekProgress,
    totals,
    history,
    startSession,
    updateSession,
    finishSession,
    abandonSession,
    updateProfile,
    resetAll,
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useWorkoutProgress(): ProgressAPI {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWorkoutProgress must be used inside <ProgressProvider>');
  return ctx;
}
