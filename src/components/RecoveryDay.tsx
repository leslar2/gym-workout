import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bed, Droplets, Footprints, Leaf, Minus, Moon, Play, Plus, StretchHorizontal, Wind } from 'lucide-react';
import { WEEK } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { isoDate } from '../lib/date';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseDemo, type DemoItem } from './ExerciseDemo';
import { ProgressBar } from './ui';

const HYDRATION_GOAL = 8;
const hydrationKey = () => `ironpulse:hydration:${isoDate()}`;

function useHydration() {
  const [glasses, setGlasses] = useState<number>(() => Number(localStorage.getItem(hydrationKey()) ?? 0));
  useEffect(() => {
    localStorage.setItem(hydrationKey(), String(glasses));
  }, [glasses]);
  return [glasses, setGlasses] as const;
}

const SECTIONS = [
  { note: 'walking', title: 'Light walking', icon: Footprints, blurb: 'Low-intensity movement flushes out soreness and boosts blood flow.' },
  { note: 'mobility', title: 'Mobility routine', icon: Wind, blurb: 'Gentle, breath-led movement for the spine and hips.' },
  { note: 'stretch', title: 'Stretching', icon: StretchHorizontal, blurb: 'Hold each stretch for 30 seconds — mild tension, never pain.' },
];

export function RecoveryDay() {
  const navigate = useNavigate();
  const plan = WEEK.sun;
  const { isCompleted, setCompleted, dayProgress } = useWorkoutProgress();
  const prog = dayProgress('sun');
  const [glasses, setGlasses] = useHydration();
  const [demoIndex, setDemoIndex] = useState<number | null>(null);
  const items: DemoItem[] = plan.exercises.map((p) => ({ exerciseId: p.exerciseId, planned: p }));

  return (
    <div className="space-y-8" data-testid="recovery-day">
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-br from-[#10160a] via-ink-900 to-ink-950 p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-lime/15 blur-[100px]" />
        <p className="eyebrow mb-2 flex items-center gap-2">
          <Moon className="h-4 w-4" /> Sunday · Rest & recovery
        </p>
        <h2 className="max-w-2xl text-4xl font-bold leading-none text-white sm:text-5xl">Recover today. Come back stronger.</h2>
        <p className="mt-3 max-w-2xl text-gray-400">
          Muscle is built while you rest. Today is about blood flow, mobility and sleep — keep the intensity low and let your body adapt to this week's training.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            onClick={() => navigate('/workout/session?day=sun')}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-lime px-5 font-display text-sm font-bold uppercase tracking-wider text-ink-950 shadow-glow hover:bg-lime-300"
            data-testid="start-recovery"
          >
            <Play className="h-4 w-4" /> Start guided recovery
          </button>
          <div className="min-w-[200px] flex-1 sm:max-w-xs">
            <div className="mb-1 flex justify-between text-xs text-gray-400">
              <span>Recovery completed</span>
              <span className="text-white">
                {prog.done}/{prog.total}
              </span>
            </div>
            <ProgressBar value={prog.pct} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="card p-5 md:col-span-1" data-testid="hydration">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
              <Droplets className="h-5 w-5 text-sky-300" /> Hydration
            </p>
            <span className="text-sm text-gray-400">
              <span className="font-display text-2xl font-bold text-white" data-testid="hydration-count">
                {glasses}
              </span>
              /{HYDRATION_GOAL} glasses
            </span>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-1.5">
            {Array.from({ length: HYDRATION_GOAL }).map((_, i) => (
              <button
                key={i}
                onClick={() => setGlasses(i + 1 === glasses ? i : i + 1)}
                aria-label={`${i + 1} glasses`}
                className={`h-10 rounded-md border transition ${i < glasses ? 'border-sky-300/50 bg-sky-300/30' : 'border-white/10 bg-white/[0.03] hover:bg-white/10'}`}
              />
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={() => setGlasses(Math.max(0, glasses - 1))} className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.05] text-gray-300 hover:bg-white/10" aria-label="Remove a glass">
              <Minus className="h-4 w-4" />
            </button>
            <button onClick={() => setGlasses(Math.min(12, glasses + 1))} className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-sky-300/15 text-sm font-semibold text-sky-200 hover:bg-sky-300/25" data-testid="hydration-add">
              <Plus className="h-4 w-4" /> Add a glass (250ml)
            </button>
          </div>
          <ul className="mt-4 space-y-1.5 text-xs text-gray-400">
            <li>• Aim for ~2–3 L of water across the day.</li>
            <li>• Drink a glass on waking and with every meal.</li>
            <li>• Pale-yellow urine = well hydrated.</li>
          </ul>
        </div>
        <div className="card p-5">
          <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
            <Footprints className="h-5 w-5 text-lime" /> Walking plan
          </p>
          <ul className="mt-3 space-y-2 text-sm text-gray-300">
            <li>🚶 20–30 minutes at a conversational pace</li>
            <li>🌳 Outdoors if possible — sunlight helps sleep</li>
            <li>💓 Keep heart rate under ~60% of max</li>
            <li>👟 Wear supportive, cushioned shoes</li>
          </ul>
        </div>
        <div className="card p-5">
          <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
            <Bed className="h-5 w-5 text-violet-300" /> Recovery habits
          </p>
          <ul className="mt-3 space-y-2 text-sm text-gray-300">
            <li>😴 Target 7–9 hours of sleep tonight</li>
            <li>🍗 Hit your protein: ~1.6–2.2 g per kg</li>
            <li>🧘 5 minutes of slow breathing before bed</li>
            <li>
              <Leaf className="mr-1 inline h-4 w-4 text-lime" />
              Plan meals for the training week ahead
            </li>
          </ul>
        </div>
      </section>

      {SECTIONS.map((s) => {
        const list = plan.exercises.filter((e) => e.note === s.note);
        return (
          <section key={s.note}>
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime">
                <s.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-white">{s.title}</h3>
                <p className="text-sm text-gray-400">{s.blurb}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => {
                const idx = plan.exercises.indexOf(p);
                return (
                  <ExerciseCard
                    key={p.id}
                    exerciseId={p.exerciseId}
                    planned={p}
                    index={idx}
                    completed={isCompleted('sun', p.id)}
                    onToggleComplete={() => setCompleted('sun', p.id, !isCompleted('sun', p.id))}
                    onView={() => setDemoIndex(idx)}
                  />
                );
              })}
            </div>
          </section>
        );
      })}

      <ExerciseDemo
        items={items}
        index={demoIndex}
        onClose={() => setDemoIndex(null)}
        onIndexChange={setDemoIndex}
        contextLabel="Sunday · Rest & Recovery"
        isCompleted={(it) => !!it.planned && isCompleted('sun', it.planned.id)}
        onToggleComplete={(it) => it.planned && setCompleted('sun', it.planned.id, !isCompleted('sun', it.planned.id))}
      />
    </div>
  );
}
