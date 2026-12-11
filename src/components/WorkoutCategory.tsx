import { useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../data/workouts';
import type { MuscleGroup } from '../types/workout';
import { ExerciseAnimation } from './demo/ExerciseAnimation';

interface Props {
  selected: MuscleGroup | 'all';
  onSelect: (g: MuscleGroup | 'all') => void;
  /** groups trained on the selected day (others are shown as "not scheduled") */
  scheduled?: MuscleGroup[];
  counts?: Partial<Record<MuscleGroup, number>>;
}

function CategoryCard({ id, label, tagline, motionId, active, scheduled, count, onClick }: {
  id: MuscleGroup; label: string; tagline: string; motionId: string; active: boolean; scheduled: boolean; count?: number; onClick: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      whileTap={{ scale: 0.97 }}
      aria-pressed={active}
      className={`group relative overflow-hidden rounded-2xl border text-left transition ${
        active ? 'border-lime shadow-glow' : scheduled ? 'border-white/[0.08] hover:border-lime/40' : 'border-white/[0.05] opacity-60 hover:opacity-100'
      }`}
      data-testid={`cat-${id}`}
    >
      <ExerciseAnimation exerciseId={motionId} variant="thumb" playing={hover || active} className="aspect-[16/10] w-full" />
      <div className={`border-t p-3 ${active ? 'border-lime/30 bg-lime/10' : 'border-white/[0.06] bg-ink-800'}`}>
        <div className="flex items-center justify-between gap-2">
          <p className={`font-display text-base font-bold uppercase tracking-wide ${active ? 'text-lime' : 'text-white'}`}>{label}</p>
          {scheduled ? (
            <span className="rounded-full bg-lime/15 px-2 py-0.5 text-[10px] font-bold text-lime">{count}</span>
          ) : (
            <span className="whitespace-nowrap rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase text-gray-400">Off-day</span>
          )}
        </div>
        <p className="truncate text-[11px] text-gray-400">{tagline}</p>
      </div>
    </motion.button>
  );
}

export function WorkoutCategory({ selected, onSelect, scheduled, counts }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CATEGORIES.map((c) => (
        <CategoryCard
          key={c.id}
          {...c}
          active={selected === c.id}
          scheduled={!scheduled || scheduled.includes(c.id)}
          count={counts?.[c.id]}
          onClick={() => onSelect(selected === c.id ? 'all' : c.id)}
        />
      ))}
    </div>
  );
}
