import { useState } from 'react';
import { Gauge, ImageOff, Pause, Play, Repeat } from 'lucide-react';
import { resolveAsset } from '../../data/exerciseAssets';
import { EXERCISE_MAP } from '../../data/exercises';
import { MOTIONS } from './motions';
import { RigFigure } from './RigFigure';
import type { Sample } from './rig';

interface Props {
  exerciseId: string;
  /** 'thumb' = card thumbnail (animates only while `playing`), 'full' = demo stage with controls */
  variant?: 'thumb' | 'full';
  playing?: boolean;
  className?: string;
}

const SPEEDS = [0.5, 1, 1.5];

function Placeholder({ name, compact }: { name: string; compact?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center" data-testid="demo-missing">
      <ImageOff className="h-8 w-8 text-gray-500" />
      <p className="font-display text-sm uppercase tracking-wider text-gray-300">{name}</p>
      {!compact && <p className="max-w-xs text-xs text-gray-500">Demonstration asset not yet supplied for this exercise. Add one in src/data/exerciseAssets.ts.</p>}
    </div>
  );
}

export function ExerciseAnimation({ exerciseId, variant = 'full', playing: playingProp, className = '' }: Props) {
  const asset = resolveAsset(exerciseId);
  const name = EXERCISE_MAP[exerciseId]?.name ?? exerciseId;
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [cue, setCue] = useState<string | undefined>();
  const [reps, setReps] = useState(0);

  const isThumb = variant === 'thumb';
  const playing = isThumb ? !!playingProp : !paused;

  // Determine which rig motion (if any) to render.
  let motionId: string | undefined;
  if (asset.kind === 'rig') motionId = asset.motionId;
  else if ((asset.kind === 'video' || asset.kind === 'gif') && failed) motionId = asset.fallbackMotionId;
  const motion = motionId ? MOTIONS[motionId] : undefined;

  const onSample = (s: Sample) => {
    setCue(s.cue);
    setReps(s.loop);
  };

  let media: JSX.Element;
  if (motion) {
    media = <RigFigure motion={motion} playing={playing} speed={speed} className="h-full w-full" onSample={isThumb ? undefined : onSample} />;
  } else if (asset.kind === 'video' && !failed) {
    media = (
      <video
        key={asset.src}
        src={asset.src}
        poster={asset.poster}
        className="h-full w-full object-contain"
        autoPlay
        loop
        muted
        playsInline
        onError={() => setFailed(true)}
        ref={(el) => {
          if (!el) return;
          el.playbackRate = speed;
          if (playing) el.play().catch(() => undefined);
          else el.pause();
        }}
      />
    );
  } else if (asset.kind === 'gif' && !failed) {
    media = <img src={asset.src} alt={`${name} demonstration`} className="h-full w-full object-contain" onError={() => setFailed(true)} />;
  } else {
    media = <Placeholder name={name} compact={isThumb} />;
  }

  if (isThumb) {
    return (
      <div className={`stage relative overflow-hidden ${className}`} data-testid="demo-thumb" data-exercise={exerciseId}>
        {media}
      </div>
    );
  }

  return (
    <div className={`stage relative overflow-hidden rounded-2xl border border-white/[0.06] ${className}`} data-testid="demo-stage" data-exercise={exerciseId} data-motion={motionId ?? asset.kind}>
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-lime backdrop-blur">
          <span className={`h-1.5 w-1.5 rounded-full bg-lime ${playing ? 'animate-pulse' : 'opacity-40'}`} />
          {motion ? 'Animated demo' : asset.kind === 'video' ? 'Video demo' : asset.kind === 'gif' ? 'GIF demo' : 'Asset needed'}
        </span>
        {motion && (
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] text-gray-300 backdrop-blur" data-testid="rep-counter">
            <Repeat className="h-3 w-3" /> Rep {reps + 1}
          </span>
        )}
      </div>

      <div className="aspect-[10/7] w-full">{media}</div>

      {(motion || asset.kind === 'video') && (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] bg-black/40 px-3 py-2.5 backdrop-blur">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="grid h-9 w-9 place-items-center rounded-lg bg-lime text-ink-950 transition hover:bg-lime-300"
            aria-label={paused ? 'Play demonstration' : 'Pause demonstration'}
            data-testid="demo-toggle"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <div className="flex items-center gap-1 rounded-lg bg-white/[0.05] p-1" role="group" aria-label="Playback speed">
            <Gauge className="ml-1 h-3.5 w-3.5 text-gray-400" />
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${speed === s ? 'bg-white/15 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {s}x
              </button>
            ))}
          </div>
          {motion && (
            <p className="min-w-0 flex-1 truncate text-right text-xs text-gray-300 sm:text-sm" aria-live="polite" data-testid="demo-cue">
              {cue}
            </p>
          )}
        </div>
      )}
      {motion && (
        <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] text-gray-300 backdrop-blur sm:flex">
          <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_#C6FF00]" /> Target muscles
        </div>
      )}
    </div>
  );
}
