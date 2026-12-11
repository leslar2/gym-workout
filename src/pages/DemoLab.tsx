import { useState } from 'react';
import { ExerciseAnimation } from '../components/demo/ExerciseAnimation';
import { ExerciseDemo, type DemoItem } from '../components/ExerciseDemo';
import { assetReport } from '../data/exerciseAssets';
import { CATEGORY_LABEL } from '../data/workouts';
import { EXERCISE_MAP } from '../data/exercises';

/** Every exercise's demonstration, playing at once — for checking the asset map. */
export default function DemoLab() {
  const report = assetReport();
  const [idx, setIdx] = useState<number | null>(null);
  const items: DemoItem[] = report.map((r) => ({ exerciseId: r.id }));
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">Asset map · {report.length} exercises</p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">Demo lab</h1>
        <p className="mt-1 max-w-3xl text-gray-400">
          Each exercise is mapped to its own demonstration in <code className="text-lime">src/data/exerciseAssets.ts</code>. Real footage (MP4/GIF) can be dropped into
          <code className="text-lime"> public/demos/</code> and registered there; the built-in animation is used as a fallback.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {report.map((r, i) => (
          <button key={r.id} onClick={() => setIdx(i)} className="card overflow-hidden text-left transition hover:border-lime/40" data-testid="lab-item">
            <ExerciseAnimation exerciseId={r.id} variant="thumb" playing className="aspect-[10/7] w-full" />
            <div className="p-2.5">
              <p className="truncate text-sm font-semibold text-white">{r.name}</p>
              <p className="text-[11px] text-gray-500">
                {CATEGORY_LABEL[EXERCISE_MAP[r.id].category]} · <span className={r.kind === 'missing' ? 'text-amber-300' : 'text-lime'}>{r.kind === 'rig' ? 'animated rig' : r.kind}</span>
              </p>
            </div>
          </button>
        ))}
      </div>
      <ExerciseDemo items={items} index={idx} onClose={() => setIdx(null)} onIndexChange={setIdx} contextLabel="Demo lab" />
    </div>
  );
}
