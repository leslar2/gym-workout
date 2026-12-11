export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** Muscle-group categories shown in "SELECT YOUR MUSCLE GROUP". */
export type MuscleGroup =
  | 'legs'
  | 'arms'
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'abs'
  | 'glutes'
  | 'fullbody';

/** Recovery work (Sunday) lives outside the eight training categories. */
export type ExerciseCategory = MuscleGroup | 'recovery';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type Equipment =
  | 'Barbell'
  | 'Dumbbells'
  | 'Machine'
  | 'Cable'
  | 'Bodyweight'
  | 'Kettlebell'
  | 'Bench'
  | 'Pull-up Bar'
  | 'Mat'
  | 'Box';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  /** Human readable list of muscles worked, primary first. */
  targetMuscles: string[];
  equipment: Equipment[];
  difficulty: Difficulty;
  description: string;
  instructions: string[];
  commonMistakes: string[];
  safetyTips: string[];
  /** Defaults used when the exercise is opened outside a scheduled day. */
  defaults: { sets: number; reps: string; restSec: number };
}

/** One exercise as programmed on a specific day. */
export interface PlannedExercise {
  /** Unique per day, e.g. "mon-barbell-squat". Used for completion tracking. */
  id: string;
  exerciseId: string;
  group: ExerciseCategory;
  sets: number;
  reps: string;
  restSec: number;
  note?: string;
}

export interface DayPlan {
  key: DayKey;
  name: string;
  short: string;
  title: string;
  focus: string;
  /** Muscle groups trained on this day, in order. */
  groups: ExerciseCategory[];
  isRestDay: boolean;
  estimatedMin: number;
  exercises: PlannedExercise[];
}

// ---------- Demonstration assets ----------

export type ExerciseAsset =
  | { kind: 'rig'; motionId: string }
  | { kind: 'video'; src: string; poster?: string; credit?: string; fallbackMotionId?: string }
  | { kind: 'gif'; src: string; credit?: string; fallbackMotionId?: string }
  | { kind: 'missing' };

// ---------- Progress / persistence ----------

export interface CompletionRecord {
  completedAt: string; // ISO timestamp
  sets: number;
}

export interface WorkoutSession {
  id: string;
  dayKey: DayKey;
  group: ExerciseCategory | 'all';
  startedAt: string;
  endedAt: string;
  durationSec: number;
  exercisesCompleted: number;
  totalExercises: number;
  setsCompleted: number;
}

export interface ActiveSession {
  dayKey: DayKey;
  group: ExerciseCategory | 'all';
  startedAt: string;
  index: number;
  /** planned-exercise id -> sets ticked so far */
  setsDone: Record<string, number>;
  completedIds: string[];
}

export interface Profile {
  name: string;
  goal: 'Build Muscle' | 'Lose Fat' | 'Get Stronger' | 'Stay Active';
  level: Difficulty;
  weeklyTarget: number;
  defaultRestSec: number;
  soundOn: boolean;
  memberSince: string;
}

export interface ProgressState {
  version: 1;
  profile: Profile;
  /** weekStart (YYYY-MM-DD, Monday) -> dayKey -> plannedId -> record */
  completions: Record<string, Partial<Record<DayKey, Record<string, CompletionRecord>>>>;
  /** YYYY-MM-DD dates with any training/recovery activity. */
  activeDates: string[];
  sessions: WorkoutSession[];
  activeSession: ActiveSession | null;
}
