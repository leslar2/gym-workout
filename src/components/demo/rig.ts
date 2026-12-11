/**
 * Skeletal animation rig for exercise demonstrations.
 *
 * A figure is described by a hip position, a torso angle and four limbs.
 * Each limb is given either as two absolute joint angles ({a, b}) or as an
 * IK target ({to, bend}) that a 2-bone solver reaches every frame. IK targets
 * are what keep feet planted during squats and hands locked on a pull-up bar,
 * because the target is interpolated (not the angles).
 *
 * Angle convention (degrees, absolute): direction = (sin a, cos a) in SVG
 * space (y down). 0 = straight down, 90 = right (the way the figure faces in
 * side view), 180 = straight up, -90 = left.
 */

export type Pt = [number, number];
export type AngleLimb = { a: number; b: number };
export type IKLimb = { to: Pt; bend: 1 | -1 };
export type Limb = AngleLimb | IKLimb;

export type Seg =
  | 'chest'
  | 'abs'
  | 'back'
  | 'shoulder'
  | 'upperArm'
  | 'forearm'
  | 'thigh'
  | 'shin'
  | 'glute';

export interface Pose {
  hip: Pt;
  /** torso angle, hip -> shoulder (180 = upright) */
  t: number;
  /** head tilt relative to torso */
  h?: number;
  /** spine curvature, + rounds the back (cat), - arches it (cow) */
  arch?: number;
  legN: Limb;
  legF: Limb;
  armN: Limb;
  armF: Limb;
  /** absolute foot angles (optional; default = flat on ground / follows shin) */
  ftN?: number;
  ftF?: number;
}

export interface Keyframe {
  pose: Pose;
  /** ms spent travelling to the next keyframe */
  d?: number;
  /** ms to hold this keyframe before travelling */
  hold?: number;
  /** coaching cue shown while holding and travelling from this keyframe */
  cue?: string;
}

export type JointRef = 'handN' | 'handF' | 'ankleN' | 'ankleF' | 'kneeN' | 'kneeF';

export type PropSpec =
  | { k: 'barbell'; at: 'hands' | 'back' | 'hip'; r?: number }
  | { k: 'dumbbell'; at: 'hands' | 'handN' }
  | { k: 'kettlebell'; at: 'hands' }
  | { k: 'bench'; from: Pt; to: Pt; legs?: boolean }
  | { k: 'box'; x: number; y: number; w: number; h: number }
  | { k: 'bar'; at: Pt }
  | { k: 'dip'; at: Pt }
  | { k: 'mat'; x1: number; x2: number }
  | { k: 'cable'; from: Pt; to: JointRef | 'hands'; column?: boolean; handle?: boolean }
  | { k: 'pad'; joint: JointRef; seg: 'shinN' | 'thighN'; side: 1 | -1; back?: number }
  | { k: 'sled'; railFrom: Pt; railTo: Pt };

export interface Motion {
  id: string;
  label: string;
  view?: 'side' | 'front';
  /** SVG viewBox (x, y, w, h). Default 0 0 400 280 */
  box?: [number, number, number, number];
  groundY?: number;
  keyframes: Keyframe[];
  props?: PropSpec[];
  highlight: Seg[];
  /** scrolls the ground markers (walking/treadmill feel), px per second */
  scroll?: number;
  /** keyframe index used for the static thumbnail */
  thumb?: number;
}

export const LEN = {
  torso: 72,
  neck: 10,
  head: 12,
  thigh: 56,
  shin: 54,
  upper: 42,
  fore: 40,
  foot: 15,
};

export const GROUND = 258;

// ---------- vector helpers ----------

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
export const dir = (a: number): Pt => [Math.sin(rad(a)), Math.cos(rad(a))];
export const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
export const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
export const mul = (p: Pt, s: number): Pt => [p[0] * s, p[1] * s];
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerpPt = (p: Pt, q: Pt, u: number): Pt => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
export const angleOf = (v: Pt) => deg(Math.atan2(v[0], v[1]));
export const len = (v: Pt) => Math.hypot(v[0], v[1]);

/** Shortest-path angle interpolation. */
export function lerpAngle(a: number, b: number, u: number) {
  let diff = ((b - a) % 360 + 540) % 360 - 180;
  if (diff === -180 && b - a > 0) diff = 180;
  return a + diff * u;
}

export const isIK = (l: Limb): l is IKLimb => (l as IKLimb).to !== undefined;

export interface LimbSolution {
  a: number;
  b: number;
  mid: Pt;
  end: Pt;
}

/** Two-bone inverse kinematics. bend=1 rotates the middle joint toward dir(base+90). */
export function solveIK(root: Pt, target: Pt, l1: number, l2: number, bend: 1 | -1): LimbSolution {
  let v = sub(target, root);
  let d = len(v);
  const max = l1 + l2 - 0.001;
  const min = Math.abs(l1 - l2) + 0.001;
  if (d < 1e-6) {
    v = [0, 1];
    d = min;
  }
  if (d > max) d = max;
  if (d < min) d = min;
  const base = angleOf(v);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const A = deg(Math.acos(Math.max(-1, Math.min(1, cosA))));
  const a = base + bend * A;
  const mid = add(root, mul(dir(a), l1));
  const end = add(root, mul(dir(base), d));
  const b = angleOf(sub(end, mid));
  return { a, b, mid, end };
}

export function solveLimb(root: Pt, limb: Limb, l1: number, l2: number): LimbSolution {
  if (isIK(limb)) return solveIK(root, limb.to, l1, l2, limb.bend);
  const mid = add(root, mul(dir(limb.a), l1));
  const end = add(mid, mul(dir(limb.b), l2));
  return { a: limb.a, b: limb.b, mid, end };
}

// ---------- skeleton ----------

export interface Skeleton {
  view: 'side' | 'front';
  hip: Pt;
  shoulder: Pt;
  neck: Pt;
  head: Pt;
  /** torso direction & forward normal */
  d: Pt;
  n: Pt;
  t: number;
  arch: number;
  hipN: Pt;
  hipF: Pt;
  shN: Pt;
  shF: Pt;
  kneeN: Pt;
  ankleN: Pt;
  toeN: Pt;
  kneeF: Pt;
  ankleF: Pt;
  toeF: Pt;
  elbowN: Pt;
  handN: Pt;
  elbowF: Pt;
  handF: Pt;
  angles: {
    thighN: number;
    shinN: number;
    thighF: number;
    shinF: number;
    upperN: number;
    foreN: number;
    upperF: number;
    foreF: number;
  };
}

const HIP_W = 12;
const SH_W = 22;

export function buildSkeleton(pose: Pose, view: 'side' | 'front' = 'side', groundY = GROUND): Skeleton {
  const d = dir(pose.t);
  const n: Pt = [-d[1], d[0]];
  const shoulder = add(pose.hip, mul(d, LEN.torso));
  const headDir = dir(pose.t + (pose.h ?? 0));
  const neck = add(shoulder, mul(headDir, LEN.neck * 0.6));
  const head = add(shoulder, mul(headDir, LEN.neck + LEN.head));

  // Side offsets (only in front view)
  const side = dir(pose.t + 90); // points to screen-left when upright
  const hipN = view === 'front' ? sub(pose.hip, mul(side, HIP_W)) : pose.hip;
  const hipF = view === 'front' ? add(pose.hip, mul(side, HIP_W)) : pose.hip;
  const shN = view === 'front' ? sub(shoulder, mul(side, SH_W)) : shoulder;
  const shF = view === 'front' ? add(shoulder, mul(side, SH_W)) : shoulder;

  const cx = pose.hip[0];
  const mirror = (p: Pt): Pt => (view === 'front' ? [2 * cx - p[0], p[1]] : p);

  const footFor = (ankle: Pt, shinAngle: number, explicit: number | undefined) => {
    let a: number;
    if (explicit !== undefined) a = explicit;
    else if (ankle[1] >= groundY - 14) a = 90;
    else a = shinAngle + 90;
    const flen = view === 'front' ? LEN.foot * 0.6 : LEN.foot;
    return add(ankle, mul(dir(a), flen));
  };

  // Near limbs
  const legN = solveLimb(hipN, pose.legN, LEN.thigh, LEN.shin);
  const armN = solveLimb(shN, pose.armN, LEN.upper, LEN.fore);
  const toeN = footFor(legN.end, legN.b, pose.ftN);

  // Far limbs: in front view solved in mirrored space then mirrored back
  const legFr = solveLimb(mirror(hipF), pose.legF, LEN.thigh, LEN.shin);
  const armFr = solveLimb(mirror(shF), pose.armF, LEN.upper, LEN.fore);
  const toeFr = footFor(legFr.end, legFr.b, pose.ftF);

  return {
    view,
    hip: pose.hip,
    shoulder,
    neck,
    head,
    d,
    n,
    t: pose.t,
    arch: pose.arch ?? 0,
    hipN,
    hipF,
    shN,
    shF,
    kneeN: legN.mid,
    ankleN: legN.end,
    toeN,
    kneeF: mirror(legFr.mid),
    ankleF: mirror(legFr.end),
    toeF: mirror(toeFr),
    elbowN: armN.mid,
    handN: armN.end,
    elbowF: mirror(armFr.mid),
    handF: mirror(armFr.end),
    angles: {
      thighN: legN.a,
      shinN: legN.b,
      thighF: legFr.a,
      shinF: legFr.b,
      upperN: armN.a,
      foreN: armN.b,
      upperF: armFr.a,
      foreF: armFr.b,
    },
  };
}

// ---------- pose interpolation ----------

function limbRoot(pose: Pose, which: 'legN' | 'legF' | 'armN' | 'armF', view: 'side' | 'front'): Pt {
  const sk = buildSkeleton({ ...pose, legN: { a: 0, b: 0 }, legF: { a: 0, b: 0 }, armN: { a: 0, b: 0 }, armF: { a: 0, b: 0 } }, view);
  const cx = pose.hip[0];
  const mirror = (p: Pt): Pt => (view === 'front' ? [2 * cx - p[0], p[1]] : p);
  switch (which) {
    case 'legN':
      return sk.hipN;
    case 'legF':
      return mirror(sk.hipF);
    case 'armN':
      return sk.shN;
    case 'armF':
      return mirror(sk.shF);
  }
}

function toAngles(pose: Pose, which: 'legN' | 'legF' | 'armN' | 'armF', view: 'side' | 'front'): AngleLimb {
  const limb = pose[which];
  if (!isIK(limb)) return limb;
  const isLeg = which.startsWith('leg');
  const s = solveIK(limbRoot(pose, which, view), limb.to, isLeg ? LEN.thigh : LEN.upper, isLeg ? LEN.shin : LEN.fore, limb.bend);
  return { a: s.a, b: s.b };
}

function lerpLimb(p: Pose, q: Pose, which: 'legN' | 'legF' | 'armN' | 'armF', u: number, view: 'side' | 'front'): Limb {
  const A = p[which];
  const B = q[which];
  if (isIK(A) && isIK(B) && A.bend === B.bend) {
    return { to: lerpPt(A.to, B.to, u), bend: A.bend };
  }
  const a = toAngles(p, which, view);
  const b = toAngles(q, which, view);
  return { a: lerpAngle(a.a, b.a, u), b: lerpAngle(a.b, b.b, u) };
}

const optLerp = (a: number | undefined, b: number | undefined, u: number) =>
  a === undefined || b === undefined ? (u < 0.5 ? a : b) : lerpAngle(a, b, u);

export function lerpPose(p: Pose, q: Pose, u: number, view: 'side' | 'front' = 'side'): Pose {
  return {
    hip: lerpPt(p.hip, q.hip, u),
    t: lerpAngle(p.t, q.t, u),
    h: lerp(p.h ?? 0, q.h ?? 0, u),
    arch: lerp(p.arch ?? 0, q.arch ?? 0, u),
    legN: lerpLimb(p, q, 'legN', u, view),
    legF: lerpLimb(p, q, 'legF', u, view),
    armN: lerpLimb(p, q, 'armN', u, view),
    armF: lerpLimb(p, q, 'armF', u, view),
    ftN: optLerp(p.ftN, q.ftN, u),
    ftF: optLerp(p.ftF, q.ftF, u),
  };
}

export const ease = (u: number) => 0.5 - Math.cos(Math.PI * u) / 2;

export function motionDuration(m: Motion) {
  return m.keyframes.reduce((s, k) => s + (k.hold ?? 0) + (k.d ?? 900), 0);
}

/** Start time (ms) of a keyframe's hold within the loop. */
export function keyframeTime(m: Motion, index: number) {
  let t = 0;
  for (let i = 0; i < index && i < m.keyframes.length; i++) {
    t += (m.keyframes[i].hold ?? 0) + (m.keyframes[i].d ?? 900);
  }
  return t;
}

export interface Sample {
  pose: Pose;
  cue?: string;
  index: number;
  /** completed loops (reps) */
  loop: number;
}

export function sampleMotion(m: Motion, timeMs: number): Sample {
  const total = motionDuration(m);
  const loop = Math.floor(timeMs / total);
  let t = ((timeMs % total) + total) % total;
  const ks = m.keyframes;
  for (let i = 0; i < ks.length; i++) {
    const k = ks[i];
    const hold = k.hold ?? 0;
    const dur = k.d ?? 900;
    if (t < hold) return { pose: k.pose, cue: k.cue, index: i, loop };
    t -= hold;
    if (t < dur) {
      const next = ks[(i + 1) % ks.length];
      return { pose: lerpPose(k.pose, next.pose, ease(t / dur), m.view), cue: k.cue, index: i, loop };
    }
    t -= dur;
  }
  return { pose: ks[0].pose, cue: ks[0].cue, index: 0, loop };
}
