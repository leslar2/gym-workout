import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExerciseDemo, type DemoItem } from '../components/ExerciseDemo';
import { EXERCISES } from '../data/exercises';
import { CATEGORY_LABEL } from '../data/workouts';
import type { Difficulty, Equipment, ExerciseCategory } from '../types/workout';

const GROUPS: (ExerciseCategory | 'all')[] = ['all', 'legs', 'arms', 'chest', 'back', 'shoulders', 'abs', 'glutes', 'fullbody', 'recovery'];
const DIFFS: (Difficulty | 'all')[] = ['all', 'Beginner', 'Intermediate', 'Advanced'];
const EQUIPMENT: Equipment[] = [...new Set(EXERCISES.flatMap((e) => e.equipment))].sort() as Equipment[];

export default function ExerciseLibrary() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const group = (params.get('group') as ExerciseCategory | null) ?? 'all';
  const equip = params.get('equipment') ?? 'all';
  const diff = (params.get('difficulty') as Difficulty | null) ?? 'all';
  const [demoIndex, setDemoIndex] = useState<number | null>(null);

  const set = (key: string, value: string) => {
    setParams(
      () => {
        const p = new URLSearchParams(window.location.search);
        if (!value || value === 'all') p.delete(key);
        else p.set(key, value);
        return p;
      },
      { replace: true },
    );
  };

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      if (group !== 'all' && e.category !== group) return false;
      if (equip !== 'all' && !e.equipment.includes(equip as Equipment)) return false;
      if (diff !== 'all' && e.difficulty !== diff) return false;
      if (needle && !`${e.name} ${e.targetMuscles.join(' ')}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [q, group, equip, diff]);

  const items: DemoItem[] = results.map((e) => ({ exerciseId: e.id }));
  const activeFilters = (group !== 'all' ? 1 : 0) + (equip !== 'all' ? 1 : 0) + (diff !== 'all' ? 1 : 0) + (q ? 1 : 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">{EXERCISES.length} exercises · every one animated</p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">Exercise Library</h1>
        <p className="mt-1 text-gray-400">Explore any muscle group without changing your scheduled workout.</p>
      </div>

      <div className="card sticky top-16 z-20 space-y-3 p-4 md:top-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search exercises</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              value={q}
              onChange={(e) => set('q', e.target.value)}
              placeholder="Search exercises or muscles… e.g. squat, triceps"
              className="h-12 w-full rounded-xl border border-white/10 bg-ink-950/60 pl-10 pr-10 text-sm text-white placeholder:text-gray-500 focus:border-lime/50 focus:outline-none"
              data-testid="library-search"
            />
            {q && (
              <button onClick={() => set('q', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white" aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <div className="flex gap-3">
            <label className="flex-1 sm:w-48 sm:flex-none">
              <span className="sr-only">Equipment</span>
              <select
                value={equip}
                onChange={(e) => set('equipment', e.target.value)}
                className="h-12 w-full rounded-xl border border-white/10 bg-ink-950/60 px-3 text-sm text-white focus:border-lime/50 focus:outline-none"
                data-testid="filter-equipment"
              >
                <option value="all">All equipment</option>
                {EQUIPMENT.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex-1 sm:w-44 sm:flex-none">
              <span className="sr-only">Difficulty</span>
              <select
                value={diff}
                onChange={(e) => set('difficulty', e.target.value)}
                className="h-12 w-full rounded-xl border border-white/10 bg-ink-950/60 px-3 text-sm text-white focus:border-lime/50 focus:outline-none"
                data-testid="filter-difficulty"
              >
                {DIFFS.map((d) => (
                  <option key={d} value={d}>
                    {d === 'all' ? 'All levels' : d}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar" role="group" aria-label="Muscle group">
          {GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => set('group', g)}
              aria-pressed={group === g}
              className={`h-9 shrink-0 rounded-full border px-4 text-xs font-semibold uppercase tracking-wider transition ${
                group === g ? 'border-lime bg-lime text-ink-950' : 'border-white/10 text-gray-300 hover:border-lime/40 hover:text-white'
              }`}
              data-testid={`lib-group-${g}`}
            >
              {g === 'all' ? 'All' : CATEGORY_LABEL[g]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400">
        <p data-testid="result-count">
          <span className="font-semibold text-white">{results.length}</span> {results.length === 1 ? 'exercise' : 'exercises'} found
        </p>
        {activeFilters > 0 && (
          <button onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1.5 font-semibold text-lime hover:underline">
            <SlidersHorizontal className="h-4 w-4" /> Clear filters ({activeFilters})
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="card p-10 text-center" data-testid="no-results">
          <Search className="mx-auto mb-3 h-10 w-10 text-gray-600" />
          <p className="font-display text-xl font-bold uppercase text-white">No exercises match</p>
          <p className="text-sm text-gray-400">Try a different search term or clear your filters.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {results.map((e, i) => (
              <ExerciseCard key={e.id} exerciseId={e.id} onView={() => setDemoIndex(i)} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <ExerciseDemo items={items} index={demoIndex} onClose={() => setDemoIndex(null)} onIndexChange={setDemoIndex} contextLabel="Exercise library" />
    </div>
  );
}
