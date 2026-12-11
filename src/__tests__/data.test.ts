import { describe, expect, it } from 'vitest';
import { MOTIONS } from '../components/demo/motions';
import { buildSkeleton, lerpPose, sampleMotion } from '../components/demo/rig';
import { assetReport, resolveAsset } from '../data/exerciseAssets';
import { EXERCISES, EXERCISE_MAP } from '../data/exercises';
import { DAY_ORDER, WEEK, dayKeyFromDate, daysForGroup, getDayWorkout } from '../data/workouts';
import { bestStreak, computeStreak } from '../hooks/useWorkoutProgress';
import { weekStart } from '../lib/date';

describe('weekly schedule', () => {
  it('has the requested default split', () => {
    expect(DAY_ORDER.map((d) => WEEK[d].title)).toEqual([
      'Legs', 'Chest & Triceps', 'Back & Biceps', 'Shoulders & Abs', 'Legs & Glutes', 'Full Body', 'Rest & Recovery',
    ]);
    expect(WEEK.sun.isRestDay).toBe(true);
  });

  it('gives every day different workout data', () => {
    const sigs = DAY_ORDER.map((d) => WEEK[d].exercises.map((e) => e.exerciseId).join(','));
    expect(new Set(sigs).size).toBe(7);
  });

  it('matches the Monday leg example exactly', () => {
    const mon = getDayWorkout('mon', 'legs').map((e) => [EXERCISE_MAP[e.exerciseId].name, e.sets, e.reps, e.restSec]);
    expect(mon).toEqual([
      ['Barbell Squats', 3, '12', 60],
      ['Leg Press', 3, '12', 60],
      ['Walking Lunges', 3, '10 / leg', 60],
      ['Leg Extensions', 3, '15', 45],
      ['Hamstring Curls', 3, '12', 45],
      ['Standing Calf Raises', 3, '15', 45],
    ]);
  });

  it('combines day + muscle group', () => {
    expect(getDayWorkout('tue', 'chest').every((e) => e.group === 'chest')).toBe(true);
    expect(getDayWorkout('tue', 'chest')[0].exerciseId).toBe('bench-press');
    expect(getDayWorkout('wed', 'back')[0].exerciseId).toBe('pull-ups');
    expect(getDayWorkout('tue', 'legs')).toEqual([]);
    expect(daysForGroup('legs')).toEqual(['mon', 'fri']);
    expect(daysForGroup('arms')).toEqual(['tue', 'wed']);
  });

  it('uses unique planned ids and known exercises', () => {
    const ids = DAY_ORDER.flatMap((d) => WEEK[d].exercises.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DAY_ORDER) for (const e of WEEK[d].exercises) expect(EXERCISE_MAP[e.exerciseId]).toBeDefined();
  });
});

describe('demonstration assets', () => {
  it('maps every exercise to its own animation', () => {
    for (const e of EXERCISES) {
      const a = resolveAsset(e.id);
      expect(a.kind).toBe('rig');
      if (a.kind === 'rig') expect(MOTIONS[a.motionId].id).toBe(e.id);
    }
    expect(assetReport().filter((r) => r.kind === 'missing')).toEqual([]);
  });

  it('has complete coaching content for every exercise', () => {
    for (const e of EXERCISES) {
      expect(e.instructions.length).toBeGreaterThanOrEqual(3);
      expect(e.commonMistakes.length).toBeGreaterThan(0);
      expect(e.safetyTips.length).toBeGreaterThan(0);
    }
  });

  it('animations actually move between keyframes', () => {
    for (const m of Object.values(MOTIONS)) {
      const a = buildSkeleton(m.keyframes[0].pose, m.view);
      const b = buildSkeleton(m.keyframes[1].pose, m.view);
      const moved = Math.max(
        ...(['handN', 'ankleN', 'hip', 'head', 'kneeN', 'elbowN'] as const).map((k) => Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1])),
      );
      expect(moved, m.id).toBeGreaterThan(2);
    }
  });

  it('keeps feet planted through the squat (IK)', () => {
    const m = MOTIONS['barbell-squat'];
    for (const u of [0, 0.25, 0.5, 0.75, 1]) {
      const sk = buildSkeleton(lerpPose(m.keyframes[0].pose, m.keyframes[1].pose, u));
      expect(sk.ankleN[0]).toBeCloseTo(206, 0);
      expect(sk.ankleN[1]).toBeGreaterThan(250);
    }
  });

  it('loops (sample wraps and counts reps)', () => {
    const m = MOTIONS['push-ups'];
    const total = m.keyframes.reduce((s, k) => s + (k.hold ?? 0) + (k.d ?? 900), 0);
    expect(sampleMotion(m, total * 2 + 10).loop).toBe(2);
    expect(sampleMotion(m, 10).index).toBe(0);
  });
});

describe('progress helpers', () => {
  it('computes streaks, skipping Sunday rest days', () => {
    // Thu 10 Dec 2026
    const today = new Date(2026, 11, 10);
    expect(computeStreak([], today)).toBe(0);
    expect(computeStreak(['2026-12-10', '2026-12-09', '2026-12-08'], today)).toBe(3);
    expect(computeStreak(['2026-12-09', '2026-12-08'], today)).toBe(2); // today not yet logged
    // Mon 7 + Sat 5 with Sunday 6 skipped
    expect(computeStreak(['2026-12-07', '2026-12-05'], new Date(2026, 11, 7))).toBe(2);
    expect(computeStreak(['2026-12-10', '2026-12-08'], today)).toBe(1);
    expect(bestStreak(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-09'])).toBe(3);
  });

  it('weeks start on Monday', () => {
    expect(weekStart(new Date(2026, 11, 10))).toBe('2026-12-07');
    expect(weekStart(new Date(2026, 11, 13))).toBe('2026-12-07');
    expect(weekStart(new Date(2026, 11, 14))).toBe('2026-12-14');
    expect(dayKeyFromDate(new Date(2026, 11, 13))).toBe('sun');
  });
});
