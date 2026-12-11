import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Clock, Dumbbell, Layers, ListChecks, Repeat, ShieldCheck, Target, X } from 'lucide-react';
import { EXERCISE_MAP } from '../data/exercises';
import { CATEGORY_LABEL } from '../data/workouts';
import type { PlannedExercise } from '../types/workout';
import { ExerciseAnimation } from './demo/ExerciseAnimation';
import { DifficultyBadge, Pill } from './ui';

export interface DemoItem {
  exerciseId: string;
  planned?: PlannedExercise;
}

interface Props {
  items: DemoItem[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (i: number) => void;
  contextLabel?: string;
  isCompleted?: (item: DemoItem) => boolean;
  onToggleComplete?: (item: DemoItem) => void;
}

type Tab = 'steps' | 'mistakes' | 'safety';

export function ExerciseDetails({ exerciseId }: { exerciseId: string }) {
  const ex = EXERCISE_MAP[exerciseId];
  const [tab, setTab] = useState<Tab>('steps');
  useEffect(() => {
    setTab('steps');
  }, [exerciseId]);
  if (!ex) return null;
  const tabs: { id: Tab; label: string; icon: typeof ListChecks }[] = [
    { id: 'steps', label: 'Instructions', icon: ListChecks },
    { id: 'mistakes', label: 'Common mistakes', icon: AlertTriangle },
    { id: 'safety', label: 'Posture & safety', icon: ShieldCheck },
  ];
  return (
    <div>
      <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-white/[0.04] p-1 no-scrollbar" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
              tab === t.id ? 'bg-lime text-ink-950' : 'text-gray-400 hover:text-white'
            }`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>
      {tab === 'steps' && (
        <ol className="space-y-2.5" data-testid="instructions">
          {ex.instructions.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-gray-300">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-lime/10 font-display text-xs font-bold text-lime">{i + 1}</span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
      )}
      {tab === 'mistakes' && (
        <ul className="space-y-2.5">
          {ex.commonMistakes.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-gray-300">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              {s}
            </li>
          ))}
        </ul>
      )}
      {tab === 'safety' && (
        <ul className="space-y-2.5">
          {ex.safetyTips.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-gray-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ExerciseDemo({ items, index, onClose, onIndexChange, contextLabel, isCompleted, onToggleComplete }: Props) {
  const open = index !== null && items[index] !== undefined;
  const item = open ? items[index!] : null;
  const ex = item ? EXERCISE_MAP[item.exerciseId] : null;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index! < items.length - 1) onIndexChange(index! + 1);
      if (e.key === 'ArrowLeft' && index! > 0) onIndexChange(index! - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, index, items.length, onClose, onIndexChange]);

  const sets = item?.planned?.sets ?? ex?.defaults.sets;
  const reps = item?.planned?.reps ?? ex?.defaults.reps;
  const rest = item?.planned?.restSec ?? ex?.defaults.restSec;
  const done = item && isCompleted ? isCompleted(item) : false;

  return (
    <AnimatePresence>
      {open && ex && item && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-title"
            data-testid="demo-modal"
            className="relative flex max-h-[100dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-ink-900 shadow-2xl sm:max-h-[92vh] sm:rounded-3xl"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="eyebrow truncate">{contextLabel ?? 'Exercise demonstration'}</p>
                <p className="text-xs text-gray-500">
                  Exercise {index! + 1} of {items.length}
                </p>
              </div>
              <button ref={closeRef} onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06] text-gray-300 transition hover:bg-white/10 hover:text-white" aria-label="Close demonstration" data-testid="demo-close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <div className="min-w-0 space-y-4">
                <ExerciseAnimation key={item.exerciseId} exerciseId={item.exerciseId} variant="full" />
              </div>

              <div className="min-w-0 space-y-5">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Pill active>{CATEGORY_LABEL[ex.category]}</Pill>
                    <DifficultyBadge level={ex.difficulty} />
                  </div>
                  <h2 id="demo-title" className="text-3xl font-bold leading-none text-white sm:text-4xl" data-testid="demo-title">
                    {ex.name}
                  </h2>
                  <p className="mt-2 text-sm text-gray-400">{ex.description}</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: Layers, label: 'Sets', value: sets },
                    { icon: Repeat, label: 'Reps', value: reps },
                    { icon: Clock, label: 'Rest', value: rest ? `${rest}s` : '—' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-center">
                      <Icon className="mx-auto mb-1 h-4 w-4 text-lime" />
                      <p className="font-display text-xl font-bold text-white">{value}</p>
                      <p className="text-[10px] uppercase tracking-widest text-gray-500">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-gray-500">
                      <Target className="h-3.5 w-3.5" /> Target muscles
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ex.targetMuscles.map((m, i) => (
                        <Pill key={m} active={i === 0}>
                          {m}
                        </Pill>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-gray-500">
                      <Dumbbell className="h-3.5 w-3.5" /> Equipment
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ex.equipment.map((m) => (
                        <Pill key={m}>{m}</Pill>
                      ))}
                    </div>
                  </div>
                </div>

                <ExerciseDetails exerciseId={item.exerciseId} />
              </div>
            </div>

            {/* footer nav */}
            <div className="flex items-center gap-2 border-t border-white/[0.06] bg-ink-900/95 px-4 py-3 sm:px-6" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
              <button
                onClick={() => onIndexChange(index! - 1)}
                disabled={index === 0}
                className="inline-flex h-11 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm font-semibold text-gray-200 transition hover:bg-white/10 disabled:opacity-30"
                data-testid="demo-prev"
              >
                <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Previous</span>
              </button>
              <div className="flex flex-1 justify-center gap-1.5 overflow-hidden">
                {items.map((it, i) => (
                  <button
                    key={it.exerciseId + i}
                    onClick={() => onIndexChange(i)}
                    aria-label={`Go to ${EXERCISE_MAP[it.exerciseId]?.name}`}
                    className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-lime' : 'w-2 bg-white/20 hover:bg-white/40'}`}
                  />
                ))}
              </div>
              {onToggleComplete && (
                <button
                  onClick={() => onToggleComplete(item)}
                  className={`inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition ${
                    done ? 'border border-lime/40 bg-lime/15 text-lime' : 'border border-white/10 bg-white/[0.04] text-gray-200 hover:bg-white/10'
                  }`}
                  data-testid="demo-complete"
                >
                  <Check className="h-4 w-4" /> <span className="hidden sm:inline">{done ? 'Completed' : 'Mark done'}</span>
                </button>
              )}
              <button
                onClick={() => onIndexChange(index! + 1)}
                disabled={index === items.length - 1}
                className="inline-flex h-11 items-center gap-1 rounded-xl bg-lime px-3 text-sm font-semibold text-ink-950 transition hover:bg-lime-300 disabled:opacity-30"
                data-testid="demo-next"
              >
                <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
