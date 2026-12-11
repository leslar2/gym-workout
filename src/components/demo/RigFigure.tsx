import { useEffect, useId, useRef, useState } from 'react';
import {
  GROUND,
  add,
  angleOf,
  buildSkeleton,
  dir,
  keyframeTime,
  mul,
  sampleMotion,
  sub,
  type Motion,
  type Pt,
  type Sample,
  type Seg,
} from './rig';

const C = {
  near: '#ECECEC',
  far: '#6B6B6B',
  hiNear: '#C6FF00',
  hiFar: '#6F9200',
  prop: '#8B9099',
  plate: '#1E1E1E',
  plateEdge: '#4D4D4D',
  bench: '#262626',
  benchTop: '#3B3B3B',
  ground: '#2A2A2A',
};

const W = { torso: 22, thigh: 15, shin: 12, upper: 11, fore: 9, foot: 7 };

/** Drives a motion's clock with requestAnimationFrame. */
export function useMotionClock(motion: Motion, playing: boolean, speed = 1): number {
  const initial = playing ? 0 : keyframeTime(motion, motion.thumb ?? 0);
  const [time, setTime] = useState(initial);
  const last = useRef<number | null>(null);

  useEffect(() => {
    setTime(playing ? 0 : keyframeTime(motion, motion.thumb ?? 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion.id]);

  useEffect(() => {
    if (!playing) {
      last.current = null;
      return;
    }
    let raf = 0;
    const loop = (now: number) => {
      if (last.current !== null) {
        const dt = Math.min(now - last.current, 100);
        setTime((t) => t + dt * speed);
      }
      last.current = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      last.current = null;
    };
  }, [playing, speed]);

  return time;
}

const P = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

function Line({ a, b, w, c, glow }: { a: Pt; b: Pt; w: number; c: string; glow?: string }) {
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={c}
      strokeWidth={w}
      strokeLinecap="round"
      filter={glow ? `url(#${glow})` : undefined}
    />
  );
}

interface FigureProps {
  motion: Motion;
  sample: Sample;
  time: number;
  className?: string;
  title?: string;
}

/** Pure renderer: draws one frame of a motion. */
export function RigFrame({ motion, sample, time, className, title }: FigureProps) {
  const uid = useId().replace(/:/g, '');
  const glowId = `glow-${uid}`;
  const shadeId = `shade-${uid}`;
  const groundY = motion.groundY ?? GROUND;
  const view = motion.view ?? 'side';
  const sk = buildSkeleton(sample.pose, view, groundY - 6);
  const hi = new Set<Seg>(motion.highlight);
  const box = motion.box ?? [0, 0, 400, 280];

  const col = (seg: Seg, near: boolean) => (hi.has(seg) ? (near ? C.hiNear : C.hiFar) : near ? C.near : C.far);
  const glowFor = (seg: Seg, near: boolean) => (hi.has(seg) && near ? glowId : undefined);

  // In front view both sides are "near".
  const farIsNear = view === 'front';

  const leg = (near: boolean) => {
    const hip = near ? sk.hipN : sk.hipF;
    const knee = near ? sk.kneeN : sk.kneeF;
    const ankle = near ? sk.ankleN : sk.ankleF;
    const toe = near ? sk.toeN : sk.toeF;
    const isNear = near || farIsNear;
    return (
      <g key={near ? 'legN' : 'legF'}>
        <Line a={hip} b={knee} w={W.thigh} c={col('thigh', isNear)} glow={glowFor('thigh', isNear)} />
        <Line a={knee} b={ankle} w={W.shin} c={col('shin', isNear)} glow={glowFor('shin', isNear)} />
        <Line a={ankle} b={toe} w={W.foot} c={isNear ? C.near : C.far} />
      </g>
    );
  };

  const arm = (near: boolean) => {
    const sh = near ? sk.shN : sk.shF;
    const el = near ? sk.elbowN : sk.elbowF;
    const hand = near ? sk.handN : sk.handF;
    const isNear = near || farIsNear;
    return (
      <g key={near ? 'armN' : 'armF'}>
        <Line a={sh} b={el} w={W.upper} c={col('upperArm', isNear)} glow={glowFor('upperArm', isNear)} />
        <Line a={el} b={hand} w={W.fore} c={col('forearm', isNear)} glow={glowFor('forearm', isNear)} />
        <circle cx={hand[0]} cy={hand[1]} r={4.6} fill={isNear ? C.near : C.far} />
      </g>
    );
  };

  const torsoCtrl = add(mul(add(sk.hip, sk.shoulder), 0.5), mul(sk.n, -sk.arch));
  const qPoint = (s: number): Pt => {
    const a = (1 - s) * (1 - s);
    const b = 2 * (1 - s) * s;
    const c = s * s;
    return [a * sk.hip[0] + b * torsoCtrl[0] + c * sk.shoulder[0], a * sk.hip[1] + b * torsoCtrl[1] + c * sk.shoulder[1]];
  };
  const band = (s0: number, s1: number, off: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 6; i++) {
      const s = s0 + ((s1 - s0) * i) / 6;
      pts.push(P(add(qPoint(s), mul(sk.n, off))));
    }
    return `M${pts.join(' L')}`;
  };

  const torsoSide = (
    <g>
      <path d={`M${P(sk.hip)} Q${P(torsoCtrl)} ${P(sk.shoulder)}`} stroke={C.near} strokeWidth={W.torso} strokeLinecap="round" fill="none" />
      {hi.has('chest') && <path d={band(0.6, 0.9, 5)} stroke={C.hiNear} strokeWidth={10} strokeLinecap="round" fill="none" filter={`url(#${glowId})`} />}
      {hi.has('abs') && <path d={band(0.12, 0.52, 5)} stroke={C.hiNear} strokeWidth={10} strokeLinecap="round" fill="none" filter={`url(#${glowId})`} />}
      {hi.has('back') && <path d={band(0.3, 0.9, -5)} stroke={C.hiNear} strokeWidth={10} strokeLinecap="round" fill="none" filter={`url(#${glowId})`} />}
      {hi.has('glute') && <circle cx={sk.hip[0] - sk.n[0] * 6} cy={sk.hip[1] - sk.n[1] * 6} r={9} fill={C.hiNear} filter={`url(#${glowId})`} />}
      {hi.has('shoulder') && <circle cx={sk.shoulder[0]} cy={sk.shoulder[1]} r={8.5} fill={C.hiNear} filter={`url(#${glowId})`} />}
    </g>
  );

  const side = dir(sk.t + 90);
  const hipNo = sub(sk.hipN, mul(side, 3));
  const hipFo = add(sk.hipF, mul(side, 3));
  const torsoFront = (
    <g>
      <path
        d={`M${P(sk.shF)} L${P(sk.shN)} L${P(hipNo)} L${P(hipFo)} Z`}
        fill={C.near}
        stroke={C.near}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      {hi.has('chest') && (
        <g filter={`url(#${glowId})`}>
          <ellipse cx={sk.shoulder[0] + 9} cy={sk.shoulder[1] + 14} rx={9} ry={7} fill={C.hiNear} />
          <ellipse cx={sk.shoulder[0] - 9} cy={sk.shoulder[1] + 14} rx={9} ry={7} fill={C.hiNear} />
        </g>
      )}
      {hi.has('abs') && <rect x={sk.hip[0] - 8} y={sk.hip[1] - 38} width={16} height={30} rx={5} fill={C.hiNear} filter={`url(#${glowId})`} />}
      {hi.has('shoulder') && (
        <g filter={`url(#${glowId})`}>
          <circle cx={sk.shN[0]} cy={sk.shN[1]} r={8} fill={C.hiNear} />
          <circle cx={sk.shF[0]} cy={sk.shF[1]} r={8} fill={C.hiNear} />
        </g>
      )}
      {hi.has('glute') && (
        <g filter={`url(#${glowId})`}>
          <circle cx={sk.hipN[0]} cy={sk.hipN[1]} r={7} fill={C.hiNear} />
          <circle cx={sk.hipF[0]} cy={sk.hipF[1]} r={7} fill={C.hiNear} />
        </g>
      )}
    </g>
  );

  const headDirA = angleOf(sub(sk.head, sk.shoulder));
  const eye = add(add(sk.head, mul(dir(headDirA + 90), -4)), mul(dir(headDirA), 2));
  const head = (
    <g>
      <Line a={sk.shoulder} b={sk.neck} w={9} c={C.near} />
      <circle cx={sk.head[0]} cy={sk.head[1]} r={12.5} fill={C.near} />
      {view === 'side' && <circle cx={eye[0]} cy={eye[1]} r={1.9} fill="#111" />}
    </g>
  );

  // ---------- props ----------
  const behind: JSX.Element[] = [];
  const front: JSX.Element[] = [];
  const handsMid: Pt = view === 'front' ? mul(add(sk.handN, sk.handF), 0.5) : sk.handN;
  const jointPos = (j: string): Pt => (sk as unknown as Record<string, Pt>)[j];

  (motion.props ?? []).forEach((p, i) => {
    const key = `${p.k}-${i}`;
    switch (p.k) {
      case 'bench': {
        const legs = p.legs !== false;
        const minX = Math.min(p.from[0], p.to[0]);
        const maxX = Math.max(p.from[0], p.to[0]);
        behind.push(
          <g key={key}>
            {legs && (
              <>
                <line x1={minX + 10} y1={Math.max(p.from[1], p.to[1])} x2={minX + 10} y2={groundY} stroke="#333" strokeWidth={5} />
                <line x1={maxX - 10} y1={Math.max(p.from[1], p.to[1])} x2={maxX - 10} y2={groundY} stroke="#333" strokeWidth={5} />
              </>
            )}
            <line x1={p.from[0]} y1={p.from[1]} x2={p.to[0]} y2={p.to[1]} stroke={C.bench} strokeWidth={13} strokeLinecap="round" />
            <line x1={p.from[0]} y1={p.from[1] - 5} x2={p.to[0]} y2={p.to[1] - 5} stroke={C.benchTop} strokeWidth={2} strokeLinecap="round" />
          </g>,
        );
        break;
      }
      case 'box':
        behind.push(
          <g key={key}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill="#1B1B1B" stroke="#3A3A3A" strokeWidth={2} />
            <rect x={p.x + 4} y={p.y + 4} width={p.w - 8} height={3} rx={1.5} fill="#C6FF00" opacity={0.6} />
          </g>,
        );
        break;
      case 'mat':
        behind.push(<rect key={key} x={p.x1} y={groundY - 3} width={p.x2 - p.x1} height={6} rx={3} fill="rgba(198,255,0,0.14)" stroke="rgba(198,255,0,0.35)" />);
        break;
      case 'bar':
        behind.push(
          <g key={key}>
            <path d={`M${p.at[0] + 52},${groundY} L${p.at[0] + 52},${p.at[1] - 8} L${p.at[0]},${p.at[1] - 8}`} stroke="#2E2E2E" strokeWidth={7} fill="none" strokeLinejoin="round" />
            <circle cx={p.at[0]} cy={p.at[1]} r={5} fill="#B5B5B5" />
          </g>,
        );
        break;
      case 'dip':
        behind.push(
          <g key={key}>
            <line x1={p.at[0] + 6} y1={p.at[1]} x2={p.at[0] + 6} y2={groundY} stroke="#2E2E2E" strokeWidth={7} />
            <circle cx={p.at[0]} cy={p.at[1]} r={5.5} fill="#B5B5B5" />
          </g>,
        );
        break;
      case 'sled': {
        const railA = angleOf(sub(p.railTo, p.railFrom));
        const perp = dir(railA + 90);
        const c = add(sk.ankleN, mul(dir(railA), 7));
        const a1 = add(c, mul(perp, 34));
        const a2 = add(c, mul(perp, -34));
        const plate = add(c, mul(dir(railA), 16));
        behind.push(<line key={key + 'r'} x1={p.railFrom[0]} y1={p.railFrom[1]} x2={p.railTo[0]} y2={p.railTo[1]} stroke="#232323" strokeWidth={10} strokeLinecap="round" />);
        front.push(
          <g key={key}>
            <line x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke="#3C3C3C" strokeWidth={9} strokeLinecap="round" />
            <circle cx={plate[0]} cy={plate[1]} r={14} fill={C.plate} stroke={C.plateEdge} strokeWidth={3} />
          </g>,
        );
        break;
      }
      case 'cable': {
        const targets: { from: Pt; to: Pt }[] = [];
        if (p.to === 'hands') {
          targets.push({ from: p.from, to: sk.handN });
          if (view === 'front') targets.push({ from: [2 * sk.hip[0] - p.from[0], p.from[1]], to: sk.handF });
        } else {
          targets.push({ from: p.from, to: jointPos(p.to) });
        }
        targets.forEach((tg, j) => {
          const colX = tg.from[0] + (tg.from[0] > sk.hip[0] ? 10 : -10);
          behind.push(
            <g key={`${key}-${j}`}>
              {p.column && <line x1={colX} y1={Math.min(tg.from[1], 30) - 12} x2={colX} y2={groundY} stroke="#222" strokeWidth={10} />}
              <circle cx={tg.from[0]} cy={tg.from[1]} r={7} fill="#1A1A1A" stroke="#666" strokeWidth={2} />
            </g>,
          );
          front.push(
            <g key={`${key}-l${j}`}>
              <line x1={tg.from[0]} y1={tg.from[1]} x2={tg.to[0]} y2={tg.to[1]} stroke="#A7ADB6" strokeWidth={1.6} />
              {p.handle && <rect x={tg.to[0] - 6} y={tg.to[1] - 3} width={12} height={6} rx={2} fill="#555" />}
            </g>,
          );
        });
        break;
      }
      case 'pad': {
        const segA = p.seg === 'shinN' ? sk.angles.shinN : sk.angles.thighN;
        const j = jointPos(p.joint);
        const c = add(sub(j, mul(dir(segA), p.back ?? 0)), mul(dir(segA + 90), 10 * p.side));
        front.push(<circle key={key} cx={c[0]} cy={c[1]} r={8} fill="#2A2A2A" stroke="#5A5A5A" strokeWidth={2} />);
        break;
      }
      case 'barbell': {
        const r = p.r ?? 20;
        let c: Pt;
        if (p.at === 'hands') c = handsMid;
        else if (p.at === 'back') c = add(sub(sk.shoulder, mul(sk.n, 8)), mul(sk.d, -2));
        else c = add(sk.hip, mul(sk.n, 16));
        if (view === 'front') {
          front.push(
            <g key={key}>
              <line x1={c[0] - 118} y1={c[1]} x2={c[0] + 118} y2={c[1]} stroke="#BFC3C9" strokeWidth={4} strokeLinecap="round" />
              {[-1, 1].map((s) => (
                <rect key={s} x={c[0] + s * 100 - 5} y={c[1] - r} width={10} height={r * 2} rx={3} fill={C.plate} stroke={C.plateEdge} strokeWidth={2} />
              ))}
            </g>,
          );
        } else {
          front.push(
            <g key={key}>
              <circle cx={c[0]} cy={c[1]} r={r} fill={C.plate} stroke={C.plateEdge} strokeWidth={3} opacity={0.92} />
              <circle cx={c[0]} cy={c[1]} r={r - 6} fill="none" stroke="#C6FF00" strokeOpacity={0.35} strokeWidth={1.5} />
              <circle cx={c[0]} cy={c[1]} r={3.5} fill="#C9CDD3" />
            </g>,
          );
        }
        break;
      }
      case 'dumbbell': {
        const hands = p.at === 'handN' ? [sk.handN] : [sk.handN, sk.handF];
        hands.forEach((h, j) => {
          const isFar = j === 1 && view === 'side';
          if (view === 'front') {
            front.push(
              <g key={`${key}-${j}`}>
                <line x1={h[0] - 10} y1={h[1]} x2={h[0] + 10} y2={h[1]} stroke="#9AA0A8" strokeWidth={3} />
                <rect x={h[0] - 14} y={h[1] - 7} width={6} height={14} rx={2} fill={C.plate} stroke={C.plateEdge} />
                <rect x={h[0] + 8} y={h[1] - 7} width={6} height={14} rx={2} fill={C.plate} stroke={C.plateEdge} />
              </g>,
            );
          } else {
            (isFar ? behind : front).push(
              <circle key={`${key}-${j}`} cx={h[0]} cy={h[1]} r={8} fill={C.plate} stroke={isFar ? '#333' : C.plateEdge} strokeWidth={2.5} />,
            );
          }
        });
        break;
      }
      case 'kettlebell': {
        const c = add(handsMid, [0, 12]);
        front.push(
          <g key={key}>
            <path d={`M${handsMid[0] - 6},${handsMid[1] + 5} Q${handsMid[0]},${handsMid[1] - 6} ${handsMid[0] + 6},${handsMid[1] + 5}`} stroke="#666" strokeWidth={3} fill="none" />
            <circle cx={c[0]} cy={c[1]} r={10} fill={C.plate} stroke={C.plateEdge} strokeWidth={2.5} />
          </g>,
        );
        break;
      }
    }
  });

  // ground scroll ticks
  const scrollOffset = motion.scroll ? (time / 1000) * motion.scroll : 0;
  const ticks: JSX.Element[] = [];
  if (motion.scroll) {
    for (let x = box[0] - 40; x < box[0] + box[2] + 40; x += 40) {
      const xx = x - (scrollOffset % 40);
      ticks.push(<line key={x} x1={xx} y1={groundY + 6} x2={xx + 18} y2={groundY + 6} stroke="#333" strokeWidth={2} strokeLinecap="round" />);
    }
  }

  const shadowX = (sk.ankleN[0] + sk.ankleF[0] + sk.hip[0]) / 3;

  return (
    <svg viewBox={box.join(' ')} className={className} role="img" aria-label={title ?? motion.label} preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={shadeId}>
          <stop offset="0%" stopColor="#C6FF00" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#C6FF00" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={shadowX} cy={groundY + 2} rx={90} ry={10} fill={`url(#${shadeId})`} />
      <line x1={box[0]} y1={groundY} x2={box[0] + box[2]} y2={groundY} stroke={C.ground} strokeWidth={2} />
      {ticks}
      {behind}
      {view === 'side' ? (
        <>
          {leg(false)}
          {arm(false)}
          {torsoSide}
          {head}
          {leg(true)}
          {front}
          {arm(true)}
        </>
      ) : (
        <>
          {leg(false)}
          {leg(true)}
          {torsoFront}
          {head}
          {arm(false)}
          {arm(true)}
          {front}
        </>
      )}
    </svg>
  );
}

interface RigFigureProps {
  motion: Motion;
  playing?: boolean;
  speed?: number;
  className?: string;
  onSample?: (s: Sample) => void;
}

/** Self-animating figure. */
export function RigFigure({ motion, playing = true, speed = 1, className, onSample }: RigFigureProps) {
  const time = useMotionClock(motion, playing, speed);
  const sample = sampleMotion(motion, time);
  const lastCue = useRef<string | undefined>();
  const lastLoop = useRef<number>(-1);
  useEffect(() => {
    if (!onSample) return;
    if (sample.cue !== lastCue.current || sample.loop !== lastLoop.current) {
      lastCue.current = sample.cue;
      lastLoop.current = sample.loop;
      onSample(sample);
    }
  });
  return <RigFrame motion={motion} sample={sample} time={time} className={className} />;
}
