import { MOTIONS } from '../components/demo/motions';
import type { ExerciseAsset } from '../types/workout';
import { EXERCISES } from './exercises';

/**
 * EXERCISE DEMONSTRATION ASSET MAP
 * --------------------------------
 * Every exercise resolves to exactly one demonstration asset:
 *
 *   1. An entry in ASSET_OVERRIDES (real footage: looping MP4/WebM or GIF), else
 *   2. The built-in animated rig motion with the same id (src/components/demo/motions.ts), else
 *   3. { kind: 'missing' } – the UI shows an exercise-specific placeholder.
 *
 * To add real footage for an exercise:
 *   - drop the file in /public/demos/, e.g. public/demos/barbell-squat.mp4
 *   - add an entry below, e.g.
 *       'barbell-squat': { kind: 'video', src: '/demos/barbell-squat.mp4', fallbackMotionId: 'barbell-squat' },
 *   Videos are played muted, looping and inline. If the file fails to load,
 *   the player automatically falls back to `fallbackMotionId`.
 */
export const ASSET_OVERRIDES: Record<string, ExerciseAsset> = {
  // 'barbell-squat': { kind: 'video', src: '/demos/barbell-squat.mp4', fallbackMotionId: 'barbell-squat' },
  // 'push-ups':      { kind: 'gif',   src: '/demos/push-ups.gif',      fallbackMotionId: 'push-ups' },
};

export function resolveAsset(exerciseId: string): ExerciseAsset {
  const override = ASSET_OVERRIDES[exerciseId];
  if (override) return override;
  if (MOTIONS[exerciseId]) return { kind: 'rig', motionId: exerciseId };
  return { kind: 'missing' };
}

/** Report used by the Demo Lab page and tests. */
export function assetReport() {
  return EXERCISES.map((e) => {
    const a = resolveAsset(e.id);
    return { id: e.id, name: e.name, kind: a.kind };
  });
}
