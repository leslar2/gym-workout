import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Moon } from 'lucide-react';
import { DAY_ORDER, WEEK, dayKeyFromDate } from '../data/workouts';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import type { DayKey } from '../types/workout';

interface Props {
  selected: DayKey;
  onSelect: (d: DayKey) => void;
}

export function WeeklySchedule({ selected, onSelect }: Props) {
  const { dayProgress } = useWorkoutProgress();
  const today = dayKeyFromDate();
  const refs = useRef<Partial<Record<DayKey, HTMLButtonElement | null>>>({});

  // keep the selected day visible in the horizontal scroller on mobile
  useEffect(() => {
    refs.current[selected]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [selected]);

  return (
    <div
      className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:px-0 lg:grid lg:grid-cols-7 lg:overflow-visible"
      role="tablist"
      aria-label="Weekly workout schedule"
    >
      {DAY_ORDER.map((d) => {
        const p = WEEK[d];
        const prog = dayProgress(d);
        const active = d === selected;
        return (
          <motion.button
            key={d}
            ref={(el) => {
              refs.current[d] = el;
            }}
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(d)}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            className={`relative min-w-[132px] snap-start overflow-hidden rounded-2xl border p-4 text-left transition-colors lg:min-w-0 ${
              active ? 'border-lime bg-lime text-ink-950 shadow-glow' : 'border-white/[0.07] bg-ink-800 text-white hover:border-lime/30'
            }`}
            data-testid={`day-${d}`}
          >
            <div className="flex items-center justify-between">
              <span className={`font-display text-xs font-bold tracking-[0.2em] ${active ? 'text-ink-950/70' : 'text-gray-500'}`}>{p.name.toUpperCase()}</span>
              {d === today && (
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${active ? 'bg-ink-950 text-lime' : 'bg-lime/15 text-lime'}`}>Today</span>
              )}
            </div>
            <p className="mt-2 font-display text-lg font-bold uppercase leading-tight">{p.title}</p>
            <div className={`mt-3 flex items-center gap-1.5 text-xs ${active ? 'text-ink-950/70' : 'text-gray-400'}`}>
              {p.isRestDay ? (
                <>
                  <Moon className="h-3.5 w-3.5" /> Recovery
                </>
              ) : (
                <>
                  {p.exercises.length} exercises · ~{p.estimatedMin}m
                </>
              )}
            </div>
            <div className={`mt-3 h-1 overflow-hidden rounded-full ${active ? 'bg-ink-950/15' : 'bg-white/[0.07]'}`}>
              <div className={`h-full rounded-full transition-all duration-500 ${active ? 'bg-ink-950' : 'bg-lime'}`} style={{ width: `${prog.pct}%` }} />
            </div>
            {prog.complete && (
              <span className={`absolute bottom-3 right-3 grid h-5 w-5 place-items-center rounded-full ${active ? 'bg-ink-950 text-lime' : 'bg-lime text-ink-950'}`}>
                <Check className="h-3 w-3" />
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
