import type { DayKey, DayPlan, ExerciseCategory, MuscleGroup, PlannedExercise } from '../types/workout';
import { EXERCISE_MAP } from './exercises';

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const item = (
  day: DayKey,
  exerciseId: string,
  group: ExerciseCategory,
  sets: number,
  reps: string,
  restSec: number,
  note?: string,
): PlannedExercise => ({ id: `${day}-${exerciseId}`, exerciseId, group, sets, reps, restSec, note });

const plan = (p: Omit<DayPlan, 'estimatedMin'>): DayPlan => {
  // Estimate: ~40s per set of work + programmed rest, plus 5 min warm-up.
  const sec = p.exercises.reduce((s, e) => s + e.sets * (40 + e.restSec), 0);
  return { ...p, estimatedMin: Math.round(sec / 60 + 5) };
};

export const WEEK: Record<DayKey, DayPlan> = {
  mon: plan({
    key: 'mon',
    name: 'Monday',
    short: 'MON',
    title: 'Legs',
    focus: 'Quads, hamstrings & calves — build a powerful base.',
    groups: ['legs'],
    isRestDay: false,
    exercises: [
      item('mon', 'barbell-squat', 'legs', 3, '12', 60),
      item('mon', 'leg-press', 'legs', 3, '12', 60),
      item('mon', 'walking-lunges', 'legs', 3, '10 / leg', 60),
      item('mon', 'leg-extension', 'legs', 3, '15', 45),
      item('mon', 'hamstring-curl', 'legs', 3, '12', 45),
      item('mon', 'standing-calf-raise', 'legs', 3, '15', 45),
    ],
  }),
  tue: plan({
    key: 'tue',
    name: 'Tuesday',
    short: 'TUE',
    title: 'Chest & Triceps',
    focus: 'Pressing power — chest first, then finish the triceps.',
    groups: ['chest', 'arms'],
    isRestDay: false,
    exercises: [
      item('tue', 'bench-press', 'chest', 4, '10', 90),
      item('tue', 'incline-dumbbell-press', 'chest', 3, '10', 75),
      item('tue', 'cable-fly', 'chest', 3, '12', 60),
      item('tue', 'push-ups', 'chest', 3, '15', 60, 'Finisher — go to near failure'),
      item('tue', 'tricep-dips', 'arms', 3, '10', 60),
      item('tue', 'overhead-tricep-extension', 'arms', 3, '12', 45),
      item('tue', 'tricep-pushdown', 'arms', 3, '15', 45),
    ],
  }),
  wed: plan({
    key: 'wed',
    name: 'Wednesday',
    short: 'WED',
    title: 'Back & Biceps',
    focus: 'Pulling strength — a wide back and peaked biceps.',
    groups: ['back', 'arms'],
    isRestDay: false,
    exercises: [
      item('wed', 'pull-ups', 'back', 4, '8', 90),
      item('wed', 'barbell-row', 'back', 4, '10', 75),
      item('wed', 'lat-pulldown', 'back', 3, '12', 60),
      item('wed', 'seated-cable-row', 'back', 3, '12', 60),
      item('wed', 'barbell-curl', 'arms', 3, '12', 60),
      item('wed', 'hammer-curl', 'arms', 3, '10 / arm', 45),
      item('wed', 'concentration-curl', 'arms', 3, '12 / arm', 45),
    ],
  }),
  thu: plan({
    key: 'thu',
    name: 'Thursday',
    short: 'THU',
    title: 'Shoulders & Abs',
    focus: 'Boulder shoulders and a bullet-proof core.',
    groups: ['shoulders', 'abs'],
    isRestDay: false,
    exercises: [
      item('thu', 'overhead-press', 'shoulders', 4, '8', 90),
      item('thu', 'lateral-raise', 'shoulders', 3, '15', 45),
      item('thu', 'front-raise', 'shoulders', 3, '12', 45),
      item('thu', 'face-pull', 'shoulders', 3, '15', 45),
      item('thu', 'hanging-knee-raise', 'abs', 3, '12', 45),
      item('thu', 'crunches', 'abs', 3, '20', 30),
      item('thu', 'bicycle-crunch', 'abs', 3, '20', 30),
      item('thu', 'plank', 'abs', 3, '45 sec', 30),
    ],
  }),
  fri: plan({
    key: 'fri',
    name: 'Friday',
    short: 'FRI',
    title: 'Legs & Glutes',
    focus: 'Posterior chain and single-leg strength.',
    groups: ['legs', 'glutes'],
    isRestDay: false,
    exercises: [
      item('fri', 'romanian-deadlift', 'legs', 4, '10', 75),
      item('fri', 'bulgarian-split-squat', 'legs', 3, '10 / leg', 60),
      item('fri', 'goblet-squat', 'legs', 3, '12', 60),
      item('fri', 'step-ups', 'legs', 3, '10 / leg', 60),
      item('fri', 'hip-thrust', 'glutes', 4, '10', 75),
      item('fri', 'sumo-squat', 'glutes', 3, '12', 60),
      item('fri', 'cable-kickback', 'glutes', 3, '12 / leg', 45),
      item('fri', 'glute-bridge', 'glutes', 3, '15', 45, 'Burnout — 2s squeeze each rep'),
    ],
  }),
  sat: plan({
    key: 'sat',
    name: 'Saturday',
    short: 'SAT',
    title: 'Full Body',
    focus: 'Strength + conditioning — total-body athletic work.',
    groups: ['fullbody'],
    isRestDay: false,
    exercises: [
      item('sat', 'jumping-jacks', 'fullbody', 2, '40 sec', 20, 'Warm-up'),
      item('sat', 'deadlift', 'fullbody', 4, '6', 120),
      item('sat', 'thrusters', 'fullbody', 3, '10', 90),
      item('sat', 'kettlebell-swing', 'fullbody', 3, '15', 60),
      item('sat', 'box-jumps', 'fullbody', 3, '8', 60),
      item('sat', 'burpees', 'fullbody', 3, '12', 60),
      item('sat', 'mountain-climbers', 'fullbody', 3, '30 sec', 30, 'Finisher'),
    ],
  }),
  sun: plan({
    key: 'sun',
    name: 'Sunday',
    short: 'SUN',
    title: 'Rest & Recovery',
    focus: 'Stretch, mobilise, walk and rehydrate. Growth happens on rest days.',
    groups: ['recovery'],
    isRestDay: true,
    exercises: [
      item('sun', 'light-walk', 'recovery', 1, '20–30 min', 0, 'walking'),
      item('sun', 'cat-cow', 'recovery', 1, '10 breaths', 0, 'mobility'),
      item('sun', 'childs-pose', 'recovery', 1, '60 sec', 0, 'mobility'),
      item('sun', 'seated-hamstring-stretch', 'recovery', 2, '30 sec', 15, 'stretch'),
      item('sun', 'standing-quad-stretch', 'recovery', 2, '30 sec / leg', 10, 'stretch'),
      item('sun', 'hip-flexor-stretch', 'recovery', 2, '30 sec / side', 10, 'stretch'),
    ],
  }),
};

export interface CategoryMeta {
  id: MuscleGroup;
  label: string;
  tagline: string;
  /** motion used for the category illustration */
  motionId: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'legs', label: 'Legs', tagline: 'Quads · Hamstrings · Calves', motionId: 'barbell-squat' },
  { id: 'arms', label: 'Arms', tagline: 'Biceps · Triceps', motionId: 'barbell-curl' },
  { id: 'chest', label: 'Chest', tagline: 'Pecs · Front delts', motionId: 'bench-press' },
  { id: 'back', label: 'Back', tagline: 'Lats · Traps · Rhomboids', motionId: 'pull-ups' },
  { id: 'shoulders', label: 'Shoulders', tagline: 'Front · Side · Rear delts', motionId: 'lateral-raise' },
  { id: 'abs', label: 'Abs', tagline: 'Core · Obliques', motionId: 'crunches' },
  { id: 'glutes', label: 'Glutes', tagline: 'Glute max · Medius', motionId: 'hip-thrust' },
  { id: 'fullbody', label: 'Full Body', tagline: 'Strength · Conditioning', motionId: 'burpees' },
];

export const CATEGORY_LABEL: Record<ExerciseCategory, string> = {
  legs: 'Legs',
  arms: 'Arms',
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  abs: 'Abs',
  glutes: 'Glutes',
  fullbody: 'Full Body',
  recovery: 'Recovery',
};

/**
 * Core selection logic: the planned exercises for a given day, optionally
 * filtered to one muscle group. Returns [] if the group isn't trained that day.
 */
export function getDayWorkout(day: DayKey, group: ExerciseCategory | 'all' = 'all'): PlannedExercise[] {
  const p = WEEK[day];
  if (group === 'all') return p.exercises;
  return p.exercises.filter((e) => e.group === group);
}

/** Days on which a muscle group is scheduled. */
export function daysForGroup(group: ExerciseCategory): DayKey[] {
  return DAY_ORDER.filter((d) => WEEK[d].groups.includes(group));
}

/** JS getDay() (0 = Sunday) → DayKey */
export function dayKeyFromDate(date = new Date()): DayKey {
  return (['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as DayKey[])[date.getDay()];
}

export function isValidDay(v: string | null): v is DayKey {
  return !!v && (DAY_ORDER as string[]).includes(v);
}

// Sanity check during development: every planned exercise exists.
for (const d of DAY_ORDER) {
  for (const e of WEEK[d].exercises) {
    if (!EXERCISE_MAP[e.exerciseId]) console.error(`[workouts] Unknown exercise ${e.exerciseId} on ${d}`);
  }
}
