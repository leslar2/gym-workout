import type { Limb, Motion, Pose, Pt } from './rig';

/**
 * Exercise motion library. Every exercise has its own keyframed animation.
 * Side view: the figure faces right. Ground (ankle height) ≈ 252.
 */

const A = (a: number, b: number): Limb => ({ a, b });
const T = (x: number, y: number, bend: 1 | -1 = 1): Limb => ({ to: [x, y] as Pt, bend });
/** Arm angles relative to the torso (as if the torso were upright). */
const R = (t: number, a: number, b: number): Limb => A(a + t - 180, b + t - 180);

const FEET = { legN: T(206, 252), legF: T(198, 252) };

const STAND: Pose = { hip: [200, 143], t: 180, ...FEET, armN: A(6, 2), armF: A(-4, -2) };

const pose = (base: Pose, over: Partial<Pose>): Pose => ({ ...base, ...over });

// ---------------------------------------------------------------- LEGS (Mon)

const barbellSquat: Motion = {
  id: 'barbell-squat',
  label: 'Barbell back squat',
  highlight: ['thigh', 'glute'],
  props: [{ k: 'barbell', at: 'back' }],
  thumb: 1,
  keyframes: [
    { pose: pose(STAND, { armN: R(180, -38, 150), armF: R(180, -42, 146) }), hold: 350, d: 1400, cue: 'Brace core · sit hips back and down' },
    {
      pose: { hip: [166, 200], t: 142, ...FEET, armN: R(142, -38, 150), armF: R(142, -42, 146) },
      hold: 250,
      d: 1100,
      cue: 'Drive up through mid-foot · knees track over toes',
    },
  ],
};

const legPress: Motion = {
  id: 'leg-press',
  label: 'Leg press',
  highlight: ['thigh', 'glute'],
  thumb: 1,
  props: [
    { k: 'sled', railFrom: [190, 210], railTo: [330, 70] },
    { k: 'bench', from: [112, 204], to: [182, 204] },
    { k: 'bench', from: [70, 140], to: [118, 200], legs: false },
  ],
  keyframes: [
    {
      pose: { hip: [150, 192], t: 232, legN: T(236, 120), legF: T(232, 124), armN: T(168, 205, -1), armF: T(164, 205, -1) },
      hold: 300,
      d: 1300,
      cue: 'Lower the sled with control · knees toward chest',
    },
    {
      pose: { hip: [150, 192], t: 232, legN: T(205, 150), legF: T(201, 154), armN: T(168, 205, -1), armF: T(164, 205, -1) },
      hold: 200,
      d: 1000,
      cue: 'Press through heels · don’t lock knees',
    },
  ],
};

const lungeDown = (frontN: boolean): Pose => {
  const front = T(246, 252);
  const back = T(140, 246);
  return {
    hip: [196, 186],
    t: 178,
    legN: frontN ? front : back,
    legF: frontN ? back : front,
    ftN: frontN ? 90 : 52,
    ftF: frontN ? 52 : 90,
    armN: A(frontN ? -14 : 18, frontN ? -10 : 30),
    armF: A(frontN ? 18 : -14, frontN ? 30 : -10),
  };
};
const lungeStand: Pose = { ...STAND, ftN: 90, ftF: 90 };

const walkingLunges: Motion = {
  id: 'walking-lunges',
  label: 'Walking lunges',
  highlight: ['thigh', 'glute'],
  scroll: 0,
  thumb: 1,
  keyframes: [
    { pose: lungeStand, hold: 150, d: 900, cue: 'Step forward with right leg' },
    { pose: lungeDown(true), hold: 200, d: 800, cue: 'Drop back knee toward floor · drive up' },
    { pose: lungeStand, hold: 150, d: 900, cue: 'Step forward with left leg' },
    { pose: lungeDown(false), hold: 200, d: 800, cue: 'Drop back knee toward floor · drive up' },
  ],
};

const legExtension: Motion = {
  id: 'leg-extension',
  label: 'Leg extension',
  highlight: ['thigh'],
  thumb: 1,
  props: [
    { k: 'bench', from: [138, 192], to: [222, 192] },
    { k: 'bench', from: [140, 110], to: [142, 186], legs: false },
    { k: 'pad', joint: 'ankleN', seg: 'shinN', side: 1, back: 6 },
  ],
  keyframes: [
    {
      pose: { hip: [168, 180], t: 186, legN: A(90, 4), legF: A(90, 0), armN: A(18, 28), armF: A(14, 24) },
      hold: 250,
      d: 1000,
      cue: 'Extend knees · squeeze quads at the top',
    },
    {
      pose: { hip: [168, 180], t: 186, legN: A(90, 88), legF: A(90, 84), armN: A(18, 28), armF: A(14, 24) },
      hold: 400,
      d: 1300,
      cue: 'Lower slowly under control',
    },
  ],
};

const hamstringCurl: Motion = {
  id: 'hamstring-curl',
  label: 'Lying hamstring curl',
  highlight: ['thigh'],
  thumb: 1,
  props: [
    { k: 'bench', from: [92, 186], to: [292, 186] },
    { k: 'pad', joint: 'ankleN', seg: 'shinN', side: -1, back: 6 },
  ],
  keyframes: [
    {
      pose: { hip: [196, 172], t: 90, h: -6, legN: A(-92, -92), legF: A(-92, -90), armN: A(16, 4), armF: A(10, 2) },
      hold: 250,
      d: 1000,
      cue: 'Curl heels toward glutes · hips stay down',
    },
    {
      pose: { hip: [196, 172], t: 90, h: -6, legN: A(-92, -168), legF: A(-92, -162), armN: A(16, 4), armF: A(10, 2) },
      hold: 350,
      d: 1300,
      cue: 'Lower slowly to full stretch',
    },
  ],
};

const calfRaise: Motion = {
  id: 'standing-calf-raise',
  label: 'Standing calf raise',
  highlight: ['shin'],
  thumb: 1,
  props: [{ k: 'dumbbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { hip: [198, 142], legN: T(202, 252), legF: T(196, 252), ftN: 90, ftF: 90 }), hold: 200, d: 700, cue: 'Rise onto the balls of your feet' },
    {
      pose: pose(STAND, { hip: [200, 131], legN: T(206, 241), legF: T(200, 241), ftN: 48, ftF: 48 }),
      hold: 500,
      d: 900,
      cue: 'Pause at the top · lower heels slowly',
    },
  ],
};

// ---------------------------------------------------------------- CHEST & TRICEPS (Tue)

const benchBody = { hip: [238, 180] as Pt, t: -90, legN: T(290, 252), legF: T(284, 252) };
const benchPress: Motion = {
  id: 'bench-press',
  label: 'Barbell bench press',
  highlight: ['chest', 'upperArm'],
  thumb: 1,
  props: [
    { k: 'bench', from: [112, 196], to: [256, 196] },
    { k: 'barbell', at: 'hands' },
  ],
  keyframes: [
    { pose: { ...benchBody, armN: A(176, 178), armF: A(174, 178) }, hold: 250, d: 1400, cue: 'Lower the bar to mid-chest · elbows ~45°' },
    { pose: { ...benchBody, armN: A(36, 172), armF: A(34, 172) }, hold: 200, d: 1000, cue: 'Press up and slightly back · feet planted' },
  ],
};

const inclineBody = { hip: [236, 184] as Pt, t: -120, legN: T(288, 252), legF: T(282, 252) };
const inclinePress: Motion = {
  id: 'incline-dumbbell-press',
  label: 'Incline dumbbell press',
  highlight: ['chest', 'shoulder'],
  thumb: 1,
  props: [
    { k: 'bench', from: [234, 198], to: [262, 198] },
    { k: 'bench', from: [146, 146], to: [234, 196], legs: false },
    { k: 'dumbbell', at: 'hands' },
  ],
  keyframes: [
    { pose: { ...inclineBody, armN: A(172, 176), armF: A(170, 176) }, hold: 250, d: 1300, cue: 'Lower dumbbells to upper chest' },
    { pose: { ...inclineBody, armN: A(48, 160), armF: A(46, 160) }, hold: 200, d: 1000, cue: 'Press up and together over shoulders' },
  ],
};

const pushUps: Motion = {
  id: 'push-ups',
  label: 'Push-ups',
  highlight: ['chest', 'upperArm'],
  thumb: 1,
  keyframes: [
    {
      pose: { hip: [178, 198], t: 108, h: -10, legN: T(72, 236), legF: T(70, 238), armN: T(250, 252, -1), armF: T(246, 252, -1) },
      hold: 200,
      d: 1100,
      cue: 'Lower chest to the floor · body in one line',
    },
    {
      pose: { hip: [183, 228], t: 92, h: -10, legN: T(72, 236), legF: T(70, 238), armN: T(250, 252, -1), armF: T(246, 252, -1) },
      hold: 150,
      d: 900,
      cue: 'Push the floor away · keep core tight',
    },
  ],
};

const cableFly: Motion = {
  id: 'cable-fly',
  label: 'Standing cable fly',
  view: 'front',
  highlight: ['chest'],
  thumb: 1,
  props: [{ k: 'cable', from: [372, 34], to: 'hands', column: true, handle: true }],
  keyframes: [
    { pose: { hip: [200, 143], t: 180, legN: T(226, 252), legF: T(226, 252), armN: A(112, 96), armF: A(112, 96) }, hold: 250, d: 1200, cue: 'Hug the cables together in an arc' },
    { pose: { hip: [200, 143], t: 180, legN: T(226, 252), legF: T(226, 252), armN: A(-12, -38), armF: A(-12, -38) }, hold: 350, d: 1300, cue: 'Squeeze chest · open back slowly' },
  ],
};

const dipBase = { legN: A(14, -66), legF: A(18, -60), armN: T(208, 150, -1), armF: T(204, 150, -1) };
const tricepDips: Motion = {
  id: 'tricep-dips',
  label: 'Parallel bar dips',
  highlight: ['upperArm', 'chest'],
  thumb: 1,
  props: [{ k: 'dip', at: [206, 152] }],
  keyframes: [
    { pose: { hip: [192, 142], t: 174, ...dipBase }, hold: 200, d: 1200, cue: 'Lower until elbows reach 90°' },
    { pose: { hip: [186, 180], t: 166, ...dipBase }, hold: 150, d: 900, cue: 'Press back up · lock out triceps' },
  ],
};

const overheadExt: Motion = {
  id: 'overhead-tricep-extension',
  label: 'Overhead tricep extension',
  highlight: ['upperArm'],
  thumb: 1,
  props: [{ k: 'dumbbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { armN: A(172, 178), armF: A(170, 178) }), hold: 250, d: 1200, cue: 'Lower weight behind head · elbows point up' },
    { pose: pose(STAND, { armN: A(168, 318), armF: A(166, 318) }), hold: 200, d: 1000, cue: 'Extend arms fully overhead' },
  ],
};

const pushdown: Motion = {
  id: 'tricep-pushdown',
  label: 'Cable tricep pushdown',
  highlight: ['upperArm'],
  thumb: 1,
  props: [{ k: 'cable', from: [262, 18], to: 'handN', column: true, handle: true }],
  keyframes: [
    { pose: pose(STAND, { t: 174, armN: A(4, 138), armF: A(2, 136) }), hold: 200, d: 900, cue: 'Push down until arms are straight' },
    { pose: pose(STAND, { t: 174, armN: A(6, 6), armF: A(4, 4) }), hold: 350, d: 1100, cue: 'Squeeze · return slowly, elbows pinned' },
  ],
};

// ---------------------------------------------------------------- BACK & BICEPS (Wed)

const hangLegs = { legN: A(8, -58), legF: A(14, -50) };
const pullUps: Motion = {
  id: 'pull-ups',
  label: 'Pull-ups',
  highlight: ['back', 'upperArm'],
  box: [0, -10, 400, 290],
  groundY: 272,
  thumb: 1,
  props: [{ k: 'bar', at: [206, 20] }],
  keyframes: [
    { pose: { hip: [200, 176], t: 178, ...hangLegs, armN: T(206, 22, -1), armF: T(202, 22, -1) }, hold: 250, d: 1200, cue: 'Pull elbows down · chest to the bar' },
    { pose: { hip: [194, 118], t: 172, h: 8, ...hangLegs, armN: T(206, 22, -1), armF: T(202, 22, -1) }, hold: 200, d: 1300, cue: 'Lower to a full dead hang' },
  ],
};

const rowLegs = { legN: T(206, 252), legF: T(198, 252) };
const barbellRow: Motion = {
  id: 'barbell-row',
  label: 'Bent-over barbell row',
  highlight: ['back', 'upperArm'],
  thumb: 1,
  props: [{ k: 'barbell', at: 'hands' }],
  keyframes: [
    { pose: { hip: [172, 151], t: 108, h: -14, ...rowLegs, armN: A(2, 0), armF: A(-2, -2) }, hold: 200, d: 900, cue: 'Row bar to lower ribs · elbows back' },
    { pose: { hip: [172, 151], t: 108, h: -14, ...rowLegs, armN: A(-118, 6), armF: A(-114, 8) }, hold: 300, d: 1100, cue: 'Squeeze shoulder blades · lower with control' },
  ],
};

const latLegs = { legN: A(88, 4), legF: A(90, 0) };
const latPulldown: Motion = {
  id: 'lat-pulldown',
  label: 'Lat pulldown',
  highlight: ['back'],
  box: [0, -10, 400, 290],
  thumb: 1,
  props: [
    { k: 'bench', from: [150, 202], to: [214, 202] },
    { k: 'pad', joint: 'kneeN', seg: 'thighN', side: -1, back: 2 },
    { k: 'cable', from: [214, -6], to: 'handN', handle: true },
  ],
  keyframes: [
    { pose: { hip: [184, 190], t: 188, h: 10, ...latLegs, armN: T(214, 42), armF: T(210, 42) }, hold: 250, d: 1100, cue: 'Pull the bar to upper chest · lean back slightly' },
    { pose: { hip: [184, 190], t: 194, h: 6, ...latLegs, armN: T(206, 112, -1), armF: T(202, 112, -1) }, hold: 300, d: 1200, cue: 'Control the bar back up · stretch the lats' },
  ],
};

const seatedRow: Motion = {
  id: 'seated-cable-row',
  label: 'Seated cable row',
  highlight: ['back', 'upperArm'],
  thumb: 1,
  props: [
    { k: 'bench', from: [104, 218], to: [180, 218] },
    { k: 'box', x: 262, y: 196, w: 10, h: 56 },
    { k: 'cable', from: [330, 214], to: 'handN', column: true, handle: true },
  ],
  keyframes: [
    { pose: { hip: [146, 206], t: 160, legN: T(256, 214), legF: T(252, 216), armN: T(230, 156), armF: T(226, 156) }, hold: 200, d: 1000, cue: 'Sit tall · pull handle to your stomach' },
    { pose: { hip: [146, 206], t: 186, legN: T(256, 214), legF: T(252, 216), armN: T(180, 168, -1), armF: T(176, 168, -1) }, hold: 350, d: 1100, cue: 'Squeeze back · extend arms slowly' },
  ],
};

const barbellCurl: Motion = {
  id: 'barbell-curl',
  label: 'Barbell curl',
  highlight: ['upperArm', 'forearm'],
  thumb: 1,
  props: [{ k: 'barbell', at: 'hands', r: 16 }],
  keyframes: [
    { pose: pose(STAND, { armN: A(4, 6), armF: A(2, 4) }), hold: 200, d: 1000, cue: 'Curl the bar up · elbows stay at your sides' },
    { pose: pose(STAND, { armN: A(10, 158), armF: A(8, 156) }), hold: 300, d: 1200, cue: 'Squeeze biceps · lower slowly' },
  ],
};

const hammerCurl: Motion = {
  id: 'hammer-curl',
  label: 'Hammer curl',
  highlight: ['upperArm', 'forearm'],
  thumb: 1,
  props: [{ k: 'dumbbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { armN: A(4, 4), armF: A(-4, -2) }), hold: 150, d: 900, cue: 'Curl right dumbbell · neutral grip' },
    { pose: pose(STAND, { armN: A(10, 152), armF: A(-4, -2) }), hold: 200, d: 900, cue: 'Lower slowly' },
    { pose: pose(STAND, { armN: A(4, 4), armF: A(-4, -2) }), hold: 150, d: 900, cue: 'Curl left dumbbell' },
    { pose: pose(STAND, { armN: A(4, 4), armF: A(8, 150) }), hold: 200, d: 900, cue: 'Lower slowly' },
  ],
};

const concBase = { hip: [176, 196] as Pt, t: 150, h: -16, legN: T(232, 252), legF: T(226, 252), armF: A(16, 50) };
const concentrationCurl: Motion = {
  id: 'concentration-curl',
  label: 'Concentration curl',
  highlight: ['upperArm'],
  thumb: 1,
  props: [
    { k: 'bench', from: [118, 206], to: [196, 206] },
    { k: 'dumbbell', at: 'handN' },
  ],
  keyframes: [
    { pose: { ...concBase, armN: A(8, 4) }, hold: 200, d: 1000, cue: 'Curl toward shoulder · upper arm braced on thigh' },
    { pose: { ...concBase, armN: A(8, 168) }, hold: 350, d: 1200, cue: 'Squeeze at the top · lower fully' },
  ],
};

// ---------------------------------------------------------------- SHOULDERS & ABS (Thu)

const overheadPress: Motion = {
  id: 'overhead-press',
  label: 'Standing overhead press',
  highlight: ['shoulder', 'upperArm'],
  box: [0, -44, 400, 324],
  thumb: 1,
  props: [{ k: 'barbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { h: -8, armN: A(42, 174), armF: A(40, 174) }), hold: 250, d: 1000, cue: 'Press bar straight overhead · head through' },
    { pose: pose(STAND, { armN: A(178, 180), armF: A(176, 180) }), hold: 250, d: 1200, cue: 'Lower to collarbone with control' },
  ],
};

const lateralRaise: Motion = {
  id: 'lateral-raise',
  label: 'Dumbbell lateral raise',
  view: 'front',
  highlight: ['shoulder'],
  thumb: 1,
  props: [{ k: 'dumbbell', at: 'hands' }],
  keyframes: [
    { pose: { hip: [200, 143], t: 180, legN: T(218, 252), legF: T(218, 252), armN: A(10, 6), armF: A(10, 6) }, hold: 200, d: 1000, cue: 'Raise arms out to shoulder height' },
    { pose: { hip: [200, 143], t: 180, legN: T(218, 252), legF: T(218, 252), armN: A(84, 92), armF: A(84, 92) }, hold: 300, d: 1200, cue: 'Lead with elbows · lower slowly' },
  ],
};

const frontRaise: Motion = {
  id: 'front-raise',
  label: 'Dumbbell front raise',
  highlight: ['shoulder'],
  thumb: 1,
  props: [{ k: 'dumbbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { armN: A(8, 10), armF: A(4, 6) }), hold: 200, d: 1000, cue: 'Raise arms forward to eye level' },
    { pose: pose(STAND, { armN: A(96, 100), armF: A(94, 98) }), hold: 300, d: 1200, cue: 'Pause · lower without swinging' },
  ],
};

const facePull: Motion = {
  id: 'face-pull',
  label: 'Cable face pull',
  highlight: ['shoulder', 'back'],
  thumb: 1,
  props: [{ k: 'cable', from: [350, 66], to: 'handN', column: true, handle: true }],
  keyframes: [
    { pose: pose(STAND, { t: 176, armN: T(278, 72), armF: T(274, 74) }), hold: 200, d: 1000, cue: 'Pull rope to your face · elbows high' },
    { pose: pose(STAND, { t: 182, armN: T(214, 48, 1), armF: T(210, 50, 1) }), hold: 400, d: 1200, cue: 'Squeeze rear delts · return slowly' },
  ],
};

const crunchBody = (t: number): Pose => ({
  hip: [222, 244],
  t,
  h: t < -100 ? 14 : 0,
  legN: T(276, 250),
  legF: T(272, 250),
  armN: R(t, 150, -104),
  armF: R(t, 146, -108),
});
const crunches: Motion = {
  id: 'crunches',
  label: 'Crunches',
  highlight: ['abs'],
  thumb: 1,
  props: [{ k: 'mat', x1: 100, x2: 310 }],
  keyframes: [
    { pose: crunchBody(-90), hold: 200, d: 800, cue: 'Curl shoulders off the floor · exhale' },
    { pose: crunchBody(-124), hold: 350, d: 900, cue: 'Squeeze abs · lower slowly' },
  ],
};

const plankPose = (dy: number): Pose => ({
  hip: [180, 222 + dy],
  t: 101,
  h: -6,
  legN: T(72, 244),
  legF: T(70, 245),
  armN: A(0, 90),
  armF: A(-2, 90),
});
const plank: Motion = {
  id: 'plank',
  label: 'Forearm plank',
  highlight: ['abs'],
  thumb: 0,
  props: [{ k: 'mat', x1: 50, x2: 320 }],
  keyframes: [
    { pose: plankPose(0), hold: 600, d: 1400, cue: 'Hold · squeeze glutes, ribs down' },
    { pose: plankPose(2.5), hold: 600, d: 1400, cue: 'Breathe steadily · don’t let hips sag' },
  ],
};

const kneeRaise: Motion = {
  id: 'hanging-knee-raise',
  label: 'Hanging knee raise',
  highlight: ['abs'],
  box: [0, -14, 400, 314],
  groundY: 294,
  thumb: 1,
  props: [{ k: 'bar', at: [206, 20] }],
  keyframes: [
    { pose: { hip: [204, 176], t: 178, legN: A(6, -30), legF: A(10, -24), armN: T(206, 22, -1), armF: T(202, 22, -1) }, hold: 250, d: 1000, cue: 'Raise knees to chest · no swinging' },
    { pose: { hip: [208, 172], t: 188, legN: A(122, 6), legF: A(118, 8), armN: T(206, 22, -1), armF: T(202, 22, -1) }, hold: 300, d: 1200, cue: 'Curl pelvis up · lower with control' },
  ],
};

const bicycle = (nIn: boolean): Pose => ({
  hip: [214, 242],
  t: -118,
  h: 12,
  legN: nIn ? A(150, 40) : A(100, 92),
  legF: nIn ? A(100, 92) : A(150, 40),
  armN: R(-118, 150, -104),
  armF: R(-118, 146, -108),
});
const bicycleCrunch: Motion = {
  id: 'bicycle-crunch',
  label: 'Bicycle crunch',
  highlight: ['abs'],
  thumb: 0,
  props: [{ k: 'mat', x1: 100, x2: 330 }],
  keyframes: [
    { pose: bicycle(true), hold: 150, d: 700, cue: 'Elbow to opposite knee · twist through the torso' },
    { pose: bicycle(false), hold: 150, d: 700, cue: 'Switch sides with control' },
  ],
};

// ---------------------------------------------------------------- LEGS & GLUTES (Fri)

const rdl: Motion = {
  id: 'romanian-deadlift',
  label: 'Romanian deadlift',
  highlight: ['thigh', 'glute', 'back'],
  thumb: 1,
  props: [{ k: 'barbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { hip: [198, 144], armN: A(2, 0), armF: A(-2, -2) }), hold: 200, d: 1400, cue: 'Push hips back · bar slides down thighs' },
    { pose: pose(STAND, { hip: [166, 152], t: 102, h: -10, armN: A(0, 0), armF: A(-2, -2) }), hold: 250, d: 1100, cue: 'Feel the hamstring stretch · drive hips forward' },
  ],
};

const bss = (down: boolean): Pose => ({
  hip: down ? [204, 194] : [212, 150],
  t: down ? 172 : 178,
  legN: T(256, 252),
  legF: T(126, 200),
  ftF: -88,
  armN: A(4, 2),
  armF: A(-4, -2),
});
const bulgarianSplitSquat: Motion = {
  id: 'bulgarian-split-squat',
  label: 'Bulgarian split squat',
  highlight: ['thigh', 'glute'],
  thumb: 1,
  props: [
    { k: 'bench', from: [52, 210], to: [140, 210] },
    { k: 'dumbbell', at: 'hands' },
  ],
  keyframes: [
    { pose: bss(false), hold: 200, d: 1200, cue: 'Lower straight down · rear foot on bench' },
    { pose: bss(true), hold: 200, d: 1000, cue: 'Drive through front heel to stand' },
  ],
};

const gobletArms = (t: number) => ({ armN: R(t, 20, 166), armF: R(t, 16, 164) });
const gobletSquat: Motion = {
  id: 'goblet-squat',
  label: 'Goblet squat',
  highlight: ['thigh', 'glute'],
  thumb: 1,
  props: [{ k: 'kettlebell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { ...gobletArms(180) }), hold: 250, d: 1300, cue: 'Hold weight at chest · squat between knees' },
    { pose: { hip: [172, 208], t: 156, ...FEET, ...gobletArms(156) }, hold: 250, d: 1000, cue: 'Chest up · stand tall' },
  ],
};

const stepUps: Motion = {
  id: 'step-ups',
  label: 'Box step-ups',
  highlight: ['thigh', 'glute'],
  box: [0, -30, 400, 300],
  thumb: 1,
  props: [{ k: 'box', x: 226, y: 210, w: 82, h: 48 }],
  keyframes: [
    { pose: { hip: [206, 150], t: 172, legN: T(250, 204), legF: T(198, 252), armN: A(-20, -10), armF: A(20, 30) }, hold: 200, d: 1000, cue: 'Drive through the lead foot onto the box' },
    { pose: { hip: [246, 98], t: 180, legN: T(250, 204), legF: T(240, 198), armN: A(14, 20), armF: A(-14, -8) }, hold: 250, d: 1000, cue: 'Stand tall · step back down with control' },
  ],
};

const thrustArms = (hx: number, hy: number) => ({ armN: T(hx, hy, 1), armF: T(hx - 4, hy, 1) });
const hipThrust: Motion = {
  id: 'hip-thrust',
  label: 'Barbell hip thrust',
  highlight: ['glute', 'thigh'],
  thumb: 1,
  props: [
    { k: 'bench', from: [48, 192], to: [136, 192] },
    { k: 'barbell', at: 'hip' },
  ],
  keyframes: [
    { pose: { hip: [190, 230], t: -130, h: 20, legN: T(264, 252), legF: T(258, 252), ...thrustArms(186, 210) }, hold: 200, d: 1000, cue: 'Drive hips up through heels' },
    { pose: { hip: [206, 178], t: -86, h: 30, legN: T(264, 252), legF: T(258, 252), ...thrustArms(204, 158) }, hold: 450, d: 1100, cue: 'Squeeze glutes at the top · ribs down' },
  ],
};

const gluteBridge: Motion = {
  id: 'glute-bridge',
  label: 'Glute bridge',
  highlight: ['glute'],
  thumb: 1,
  props: [{ k: 'mat', x1: 80, x2: 300 }],
  keyframes: [
    { pose: { hip: [192, 247], t: -90, legN: T(252, 250), legF: T(248, 250), armN: A(88, 90), armF: A(88, 90) }, hold: 200, d: 900, cue: 'Press heels down · lift hips' },
    { pose: { hip: [188, 220], t: -68, legN: T(252, 250), legF: T(248, 250), armN: A(110, 90), armF: A(110, 90) }, hold: 500, d: 1000, cue: 'Squeeze glutes · lower slowly' },
  ],
};

const cableKickback: Motion = {
  id: 'cable-kickback',
  label: 'Cable glute kickback',
  highlight: ['glute'],
  thumb: 1,
  props: [{ k: 'cable', from: [300, 246], to: 'ankleN', column: true }],
  keyframes: [
    { pose: { hip: [196, 146], t: 156, h: -6, legN: T(210, 246), legF: T(198, 252), armN: T(262, 118), armF: T(258, 120) }, hold: 200, d: 900, cue: 'Kick leg back · squeeze glute' },
    { pose: { hip: [196, 146], t: 152, h: -6, legN: A(-48, -20), legF: T(198, 252), armN: T(262, 118), armF: T(258, 120) }, hold: 350, d: 1000, cue: 'Return slowly · don’t arch lower back' },
  ],
};

const sumoSquat: Motion = {
  id: 'sumo-squat',
  label: 'Sumo squat',
  view: 'front',
  highlight: ['thigh', 'glute'],
  thumb: 1,
  props: [{ k: 'kettlebell', at: 'hands' }],
  keyframes: [
    { pose: { hip: [200, 149], t: 180, legN: T(248, 252), legF: T(248, 252), armN: T(206, 152, -1), armF: T(206, 152, -1) }, hold: 200, d: 1300, cue: 'Wide stance · sit straight down, knees out' },
    { pose: { hip: [200, 200], t: 180, legN: T(248, 252), legF: T(248, 252), armN: T(206, 204, -1), armF: T(206, 204, -1) }, hold: 250, d: 1000, cue: 'Drive up · squeeze glutes at the top' },
  ],
};

// ---------------------------------------------------------------- FULL BODY (Sat)

const deadlift: Motion = {
  id: 'deadlift',
  label: 'Conventional deadlift',
  highlight: ['back', 'glute', 'thigh'],
  thumb: 0,
  props: [{ k: 'barbell', at: 'hands', r: 22 }],
  keyframes: [
    { pose: { hip: [170, 190], t: 120, h: -12, legN: T(210, 252), legF: T(202, 252), armN: T(226, 236), armF: T(222, 236) }, hold: 300, d: 1300, cue: 'Push the floor away · bar close to legs' },
    { pose: { hip: [200, 143], t: 180, legN: T(210, 252), legF: T(202, 252), armN: T(206, 152), armF: T(202, 152) }, hold: 300, d: 1300, cue: 'Lock out · hinge back down with a flat back' },
  ],
};

const burpeePlank: Pose = { hip: [178, 198], t: 108, h: -10, legN: T(72, 236), legF: T(70, 238), armN: T(250, 252, -1), armF: T(246, 252, -1) };
const burpeeCrouch: Pose = { hip: [190, 206], t: 118, h: -10, legN: T(212, 252), legF: T(204, 252), armN: T(250, 252, -1), armF: T(246, 252, -1) };
const burpees: Motion = {
  id: 'burpees',
  label: 'Burpees',
  highlight: ['thigh', 'chest', 'abs'],
  box: [0, -30, 400, 300],
  thumb: 2,
  keyframes: [
    { pose: STAND, hold: 100, d: 450, cue: 'Squat down · hands to floor' },
    { pose: burpeeCrouch, hold: 0, d: 350, cue: 'Jump feet back to plank' },
    { pose: burpeePlank, hold: 200, d: 350, cue: 'Jump feet back in' },
    { pose: burpeeCrouch, hold: 0, d: 450, cue: 'Explode up · reach overhead' },
    { pose: { hip: [200, 116], t: 180, legN: A(4, 2), legF: A(-4, -2), armN: A(170, 174), armF: A(166, 172) }, hold: 50, d: 400, cue: 'Land softly' },
  ],
};

const kbSwing: Motion = {
  id: 'kettlebell-swing',
  label: 'Kettlebell swing',
  highlight: ['glute', 'thigh', 'back'],
  thumb: 1,
  props: [{ k: 'kettlebell', at: 'hands' }],
  keyframes: [
    { pose: { hip: [170, 152], t: 114, h: -10, ...FEET, armN: A(-24, -24), armF: A(-26, -26) }, hold: 50, d: 600, cue: 'Snap hips forward · bell floats to chest height' },
    { pose: pose(STAND, { t: 184, armN: A(94, 96), armF: A(92, 94) }), hold: 100, d: 650, cue: 'Hinge back · bell swings between legs' },
  ],
};

const thrusters: Motion = {
  id: 'thrusters',
  label: 'Barbell thrusters',
  highlight: ['thigh', 'shoulder', 'glute'],
  box: [0, -44, 400, 324],
  thumb: 1,
  props: [{ k: 'barbell', at: 'hands' }],
  keyframes: [
    { pose: pose(STAND, { armN: A(42, 174), armF: A(40, 174) }), hold: 150, d: 1000, cue: 'Front squat down · elbows high' },
    { pose: { hip: [168, 202], t: 152, ...FEET, armN: R(152, 66, 178), armF: R(152, 64, 178) }, hold: 100, d: 800, cue: 'Drive up and press overhead in one motion' },
    { pose: pose(STAND, { armN: A(178, 180), armF: A(176, 180) }), hold: 200, d: 800, cue: 'Bring bar back to shoulders' },
  ],
};

const mountainClimbers: Motion = {
  id: 'mountain-climbers',
  label: 'Mountain climbers',
  highlight: ['abs', 'thigh'],
  thumb: 0,
  keyframes: [
    { pose: { ...burpeePlank, legN: T(180, 240), legF: T(70, 238) }, hold: 40, d: 320, cue: 'Drive knees to chest · fast feet' },
    { pose: { ...burpeePlank, legN: T(72, 236), legF: T(176, 242) }, hold: 40, d: 320, cue: 'Keep hips low and level' },
  ],
};

const jumpingJacks: Motion = {
  id: 'jumping-jacks',
  label: 'Jumping jacks',
  view: 'front',
  highlight: ['thigh', 'shoulder'],
  box: [0, -20, 400, 300],
  thumb: 1,
  keyframes: [
    { pose: { hip: [200, 143], t: 180, legN: T(210, 252), legF: T(210, 252), armN: A(8, 4), armF: A(8, 4) }, hold: 60, d: 380, cue: 'Jump feet wide · arms overhead' },
    { pose: { hip: [200, 138], t: 180, legN: T(248, 250), legF: T(248, 250), armN: A(150, 168), armF: A(150, 168) }, hold: 60, d: 380, cue: 'Jump back together' },
  ],
};

const boxJump: Motion = {
  id: 'box-jumps',
  label: 'Box jumps',
  highlight: ['thigh', 'glute'],
  box: [0, -40, 400, 300],
  thumb: 2,
  props: [{ k: 'box', x: 242, y: 196, w: 92, h: 62 }],
  keyframes: [
    { pose: { hip: [182, 143], t: 180, legN: T(186, 252), legF: T(180, 252), armN: A(6, 2), armF: A(-4, -2) }, hold: 200, d: 500, cue: 'Load hips · swing arms back' },
    { pose: { hip: [164, 196], t: 132, h: -10, legN: T(188, 252), legF: T(182, 252), armN: A(-46, -36), armF: A(-50, -40) }, hold: 60, d: 380, cue: 'Explode up · tuck knees' },
    { pose: { hip: [232, 104], t: 160, legN: T(262, 170), legF: T(256, 172), armN: A(150, 160), armF: A(146, 156) }, hold: 0, d: 320, cue: 'Land softly on the box' },
    { pose: { hip: [254, 140], t: 146, legN: T(284, 190), legF: T(278, 190), armN: A(80, 92), armF: A(76, 90) }, hold: 100, d: 600, cue: 'Stand tall on top' },
    { pose: { hip: [280, 82], t: 180, legN: T(286, 190), legF: T(280, 190), armN: A(6, 2), armF: A(-4, -2) }, hold: 300, d: 900, cue: 'Step back down and reset' },
  ],
};

// ---------------------------------------------------------------- RECOVERY (Sun)

const hamstringStretch: Motion = {
  id: 'seated-hamstring-stretch',
  label: 'Seated hamstring stretch',
  highlight: ['thigh', 'back'],
  thumb: 1,
  props: [{ k: 'mat', x1: 70, x2: 320 }],
  keyframes: [
    { pose: { hip: [140, 242], t: 182, legN: A(90, 90), legF: A(90, 90), armN: A(30, 40), armF: A(26, 36) }, hold: 500, d: 1800, cue: 'Hinge forward from the hips · reach for toes' },
    { pose: { hip: [140, 242], t: 116, h: -10, arch: 6, legN: A(90, 90), legF: A(90, 90), armN: A(98, 96), armF: A(96, 94) }, hold: 1800, d: 1600, cue: 'Hold 30s · breathe slowly, then return' },
  ],
};

const quadStretch: Motion = {
  id: 'standing-quad-stretch',
  label: 'Standing quad stretch',
  highlight: ['thigh'],
  thumb: 1,
  keyframes: [
    { pose: pose(STAND, { legN: T(206, 252), armN: A(6, 2), armF: A(-4, -2) }), hold: 300, d: 1200, cue: 'Bend knee · hold your ankle behind you' },
    { pose: pose(STAND, { legN: A(2, -164), legF: T(198, 252), armN: T(178, 142, -1), armF: A(90, 92) }), hold: 1800, d: 1200, cue: 'Knees together · hold 30s, then switch' },
  ],
};

const allFours = (arch: number, h: number): Pose => ({
  hip: [170, 192],
  t: 108,
  h,
  arch,
  legN: A(0, -90),
  legF: A(2, -90),
  armN: T(240, 252, -1),
  armF: T(236, 252, -1),
});
const catCow: Motion = {
  id: 'cat-cow',
  label: 'Cat–cow',
  highlight: ['back', 'abs'],
  thumb: 0,
  props: [{ k: 'mat', x1: 80, x2: 300 }],
  keyframes: [
    { pose: allFours(18, -30), hold: 700, d: 1500, cue: 'Cat: round your spine · tuck chin · exhale' },
    { pose: allFours(-16, 24), hold: 700, d: 1500, cue: 'Cow: drop belly · lift chest and gaze · inhale' },
  ],
};

const childsPose: Motion = {
  id: 'childs-pose',
  label: "Child's pose",
  highlight: ['back'],
  thumb: 1,
  props: [{ k: 'mat', x1: 70, x2: 320 }],
  keyframes: [
    { pose: allFours(0, -6), hold: 400, d: 1800, cue: 'Sit hips back toward heels' },
    { pose: { hip: [128, 226], t: 98, h: -14, arch: 6, legN: A(110, -90), legF: A(112, -90), armN: A(88, 92), armF: A(86, 90) }, hold: 2200, d: 1600, cue: 'Arms long · breathe into your back' },
  ],
};

const hipFlexor: Motion = {
  id: 'hip-flexor-stretch',
  label: 'Kneeling hip flexor stretch',
  highlight: ['thigh', 'glute'],
  box: [0, -20, 400, 300],
  thumb: 1,
  props: [{ k: 'mat', x1: 70, x2: 320 }],
  keyframes: [
    { pose: { hip: [186, 194], t: 182, legN: T(250, 252), legF: A(-8, -90), armN: A(10, 6), armF: A(-6, -4) }, hold: 400, d: 1600, cue: 'Tuck pelvis · shift hips forward' },
    { pose: { hip: [204, 199], t: 186, legN: T(250, 252), legF: A(-26, -90), armN: A(176, 178), armF: A(-6, -4) }, hold: 1800, d: 1400, cue: 'Reach arm overhead · hold 30s each side' },
  ],
};

const walkPose = (phase: number): Pose => {
  // phase 0: right leg forward, 1: passing, 2: left forward, 3: passing
  const fwd = A(24, 6);
  const back = A(-20, -34);
  const pass = A(2, -26);
  const plant = A(-2, -2);
  const legs = [
    { legN: fwd, legF: back },
    { legN: plant, legF: pass },
    { legN: back, legF: fwd },
    { legN: pass, legF: plant },
  ][phase];
  const swing = phase === 0 ? 1 : phase === 2 ? -1 : 0;
  return {
    hip: [200, phase % 2 === 0 ? 148 : 143],
    t: 178,
    ...legs,
    armN: A(-22 * swing, -10 * swing + 10),
    armF: A(22 * swing, 10 * swing + 10),
  };
};
const lightWalk: Motion = {
  id: 'light-walk',
  label: 'Light recovery walk',
  highlight: ['thigh', 'shin'],
  scroll: 60,
  thumb: 0,
  keyframes: [0, 1, 2, 3].map((p) => ({ pose: walkPose(p), d: 380, cue: 'Easy pace · relaxed shoulders · nasal breathing' })),
};

export const MOTIONS: Record<string, Motion> = Object.fromEntries(
  [
    barbellSquat,
    legPress,
    walkingLunges,
    legExtension,
    hamstringCurl,
    calfRaise,
    benchPress,
    inclinePress,
    pushUps,
    cableFly,
    tricepDips,
    overheadExt,
    pushdown,
    pullUps,
    barbellRow,
    latPulldown,
    seatedRow,
    barbellCurl,
    hammerCurl,
    concentrationCurl,
    overheadPress,
    lateralRaise,
    frontRaise,
    facePull,
    crunches,
    plank,
    kneeRaise,
    bicycleCrunch,
    rdl,
    bulgarianSplitSquat,
    gobletSquat,
    stepUps,
    hipThrust,
    gluteBridge,
    cableKickback,
    sumoSquat,
    deadlift,
    burpees,
    kbSwing,
    thrusters,
    mountainClimbers,
    jumpingJacks,
    boxJump,
    hamstringStretch,
    quadStretch,
    catCow,
    childsPose,
    hipFlexor,
    lightWalk,
  ].map((m) => [m.id, m]),
);
