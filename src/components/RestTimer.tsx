import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Pause, Play, Plus, RotateCcw, SkipForward, Timer } from 'lucide-react';

interface Props {
  /** default duration in seconds */
  duration: number;
  /** increments each time a rest should auto-start */
  autoStartKey?: number;
  soundOn?: boolean;
  onFinish?: () => void;
}

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.18, 0.36].forEach((t, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = i === 2 ? 1046 : 784;
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.15);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.16);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {
    /* audio unavailable */
  }
}

export function RestTimer({ duration, autoStartKey, soundOn = true, onFinish }: Props) {
  const [total, setTotal] = useState(duration);
  const [left, setLeft] = useState(duration);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);

  // reset when the exercise (duration) changes
  useEffect(() => {
    setTotal(duration);
    setLeft(duration);
    setRunning(false);
    endAt.current = null;
  }, [duration]);

  const start = useCallback(
    (secs?: number) => {
      const s = secs ?? (left > 0 ? left : total);
      endAt.current = Date.now() + s * 1000;
      setLeft(s);
      setRunning(true);
    },
    [left, total],
  );

  // auto-start after a set is completed
  const firstKey = useRef(autoStartKey);
  useEffect(() => {
    if (autoStartKey === undefined || autoStartKey === firstKey.current) return;
    firstKey.current = autoStartKey;
    if (duration > 0) {
      setTotal(duration);
      endAt.current = Date.now() + duration * 1000;
      setLeft(duration);
      setRunning(true);
    }
  }, [autoStartKey, duration]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil(((endAt.current ?? 0) - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining <= 0) {
        setRunning(false);
        endAt.current = null;
        if (soundOn) beep();
        if ('vibrate' in navigator) navigator.vibrate?.(200);
        onFinish?.();
      }
    }, 200);
    return () => clearInterval(id);
  }, [running, soundOn, onFinish]);

  const pause = () => {
    setRunning(false);
    endAt.current = null;
  };
  const reset = () => {
    pause();
    setLeft(total);
  };
  const adjust = (d: number) => {
    const next = Math.max(5, (running ? left : total) + d);
    setTotal((t) => Math.max(5, t + d));
    if (running) endAt.current = Date.now() + next * 1000;
    setLeft(next);
  };

  const pct = total ? (left / total) * 100 : 0;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, '0');
  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <div className="card p-4" data-testid="rest-timer">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-white">
          <Timer className="h-4 w-4 text-lime" /> Rest timer
        </p>
        <span className={`text-[11px] font-semibold uppercase tracking-wider ${running ? 'text-lime' : left === 0 ? 'text-lime' : 'text-gray-500'}`}>
          {running ? 'Resting…' : left === 0 ? 'Go! Next set' : 'Ready'}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative grid h-[120px] w-[120px] shrink-0 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
            <circle cx="60" cy="60" r={R} stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
            <motion.circle
              cx="60"
              cy="60"
              r={R}
              stroke="#C6FF00"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={C}
              animate={{ strokeDashoffset: C * (1 - pct / 100) }}
              transition={{ duration: 0.25, ease: 'linear' }}
            />
          </svg>
          <span className="font-display text-3xl font-bold tabular-nums text-white" data-testid="timer-display">
            {mm}:{ss}
          </span>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          {running ? (
            <button onClick={pause} className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white/10 font-display text-sm font-semibold uppercase tracking-wider text-white hover:bg-white/15" data-testid="timer-pause">
              <Pause className="h-4 w-4" /> Pause
            </button>
          ) : (
            <button onClick={() => start()} className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-lime font-display text-sm font-semibold uppercase tracking-wider text-ink-950 hover:bg-lime-300" data-testid="timer-start">
              <Play className="h-4 w-4" /> {left > 0 && left < total ? 'Resume' : 'Start rest'}
            </button>
          )}
          <button onClick={() => adjust(-15)} className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-white/[0.05] text-xs font-semibold text-gray-300 hover:bg-white/10" aria-label="Subtract 15 seconds">
            <Minus className="h-3.5 w-3.5" />15s
          </button>
          <button onClick={() => adjust(15)} className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-white/[0.05] text-xs font-semibold text-gray-300 hover:bg-white/10" aria-label="Add 15 seconds">
            <Plus className="h-3.5 w-3.5" />15s
          </button>
          <button onClick={reset} className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-white/[0.05] text-xs font-semibold text-gray-300 hover:bg-white/10">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={() => {
              pause();
              setLeft(0);
              onFinish?.();
            }}
            className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-white/[0.05] text-xs font-semibold text-gray-300 hover:bg-white/10"
            data-testid="timer-skip"
          >
            <SkipForward className="h-3.5 w-3.5" /> Skip
          </button>
        </div>
      </div>
    </div>
  );
}
