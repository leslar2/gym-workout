import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Eye, Layers, Repeat } from 'lucide-react';
import { EXERCISE_MAP } from '../data/exercises';
import { CATEGORY_LABEL } from '../data/workouts';
import type { PlannedExercise } from '../types/workout';
import { ExerciseAnimation } from './demo/ExerciseAnimation';
import { DifficultyBadge } from './ui';

interface Props {
  exerciseId: string;
  planned?: PlannedExercise;
  index?: number;
  completed?: boolean;
  onToggleComplete?: () => void;
  onView: () => void;
}

export const ExerciseCard = forwardRef<HTMLElement, Props>(function ExerciseCard({ exerciseId, planned, index, completed, onToggleComplete, onView }, ref) {
  const ex = EXERCISE_MAP[exerciseId];
  const [hover, setHover] = useState(false);
  if (!ex) return null;
  const sets = planned?.sets ?? ex.defaults.sets;
  const reps = planned?.reps ?? ex.defaults.reps;
  const rest = planned?.restSec ?? ex.defaults.restSec;

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min((index ?? 0) * 0.04, 0.3) }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`card card-hover group flex flex-col overflow-hidden ${completed ? 'border-lime/30' : ''}`}
      data-testid="exercise-card"
      data-exercise={exerciseId}
    >
      <button type="button" onClick={onView} className="relative block w-full text-left" aria-label={`View ${ex.name} demonstration`} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
        <ExerciseAnimation exerciseId={exerciseId} variant="thumb" playing={hover} className="aspect-[16/10] w-full" />
        {index !== undefined && (
          <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-black/70 font-display text-sm font-bold text-lime backdrop-blur">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-gray-300 backdrop-blur transition group-hover:text-lime">
          {hover ? '● Playing' : 'Hover to preview'}
        </span>
        {completed && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold uppercase text-ink-950">
            <Check className="h-3.5 w-3.5" /> Completed
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold leading-tight text-white">{ex.name}</h3>
            <p className="mt-0.5 truncate text-xs text-gray-400">
              <span className="text-lime/90">{CATEGORY_LABEL[ex.category]}</span> · {ex.targetMuscles.slice(0, 3).join(', ')}
            </p>
          </div>
          <DifficultyBadge level={ex.difficulty} />
        </div>

        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            { icon: Layers, label: 'Sets', value: sets },
            { icon: Repeat, label: 'Reps', value: reps },
            { icon: Clock, label: 'Rest', value: rest ? `${rest}s` : '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-xl bg-white/[0.04] px-2 py-2">
              <dt className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-gray-500">
                <Icon className="h-3 w-3" /> {label}
              </dt>
              <dd className="mt-0.5 font-display text-base font-semibold text-white">{value}</dd>
            </div>
          ))}
        </dl>
        {planned?.note && <p className="text-xs italic text-gray-400">{planned.note}</p>}

        <div className="mt-auto flex gap-2 pt-1">
          <button
            type="button"
            onClick={onView}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-lime font-display text-sm font-semibold uppercase tracking-wider text-ink-950 transition hover:bg-lime-300 active:scale-[0.98]"
            data-testid="view-demo"
          >
            <Eye className="h-4 w-4" /> View demonstration
          </button>
          {onToggleComplete && (
            <button
              type="button"
              onClick={onToggleComplete}
              aria-pressed={!!completed}
              aria-label={completed ? `Mark ${ex.name} as not completed` : `Mark ${ex.name} as completed`}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition active:scale-95 ${
                completed ? 'border-lime bg-lime/15 text-lime' : 'border-white/10 bg-white/[0.04] text-gray-400 hover:text-white'
              }`}
              data-testid="toggle-complete"
            >
              <Check className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
});
