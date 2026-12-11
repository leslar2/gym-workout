# IronPulse — Interactive Gym Workout & Training Platform

A dark, charcoal and neon-lime training app. It includes a Monday–Sunday split, muscle-group filtering, animated exercise demonstrations, a guided workout session with a rest timer, and progress tracking saved in your browser.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run build      # production build in dist/
```

## Stack

Vite 5 · React 18 · TypeScript (strict) · Tailwind CSS 3 · Framer Motion · React Router 6 · lucide-react · Vitest

## Features

| Area | What you get |
| --- | --- |
| Dashboard | A "READY TO GET STRONGER?" hero, a START TODAY'S WORKOUT button, streak and weekly stats, and the week at a glance |
| Weekly schedule | Mon Legs · Tue Chest & Triceps · Wed Back & Biceps · Thu Shoulders & Abs · Fri Legs & Glutes · Sat Full Body · Sun Rest & Recovery |
| Muscle groups | 8 categories combined with the selected day (for example, Tuesday + Chest) |
| Demonstrations | Looping animated demonstrations plus instructions, common mistakes and safety tips |
| Workout session | Set logging, rest timer, previous/next, mark complete, and a "WORKOUT COMPLETED!" summary |
| Progress | Streaks, weekly completion, charts with a table view, and session history |
| Library | Search and filter by group, equipment and difficulty |
| Recovery | A Sunday mobility and recovery interface |
| Profile | Goal, level, rest default and sound settings, plus JSON export and reset |

## Demonstrations and the asset map

`src/data/exerciseAssets.ts` resolves each exercise to a demonstration in this order:

1. An entry in `ASSET_OVERRIDES` (an MP4/GIF in `public/demos/`, with a `fallbackMotionId`).
2. Otherwise, the built-in animated rig motion with the same id (`src/components/demo/motions.ts`).
3. Otherwise, a "missing" placeholder.

The `/lab` page plays every demonstration at once so you can check the asset map.

The rig (`src/components/demo/rig.ts`) is an SVG skeleton:
- Each limb is posed either with joint angles or with an IK target, so feet and hands stay planted.
- Keyframes interpolate between poses and loop, counting reps as they go.
- The target muscles are highlighted in lime.

## Project structure

```
src/
  components/      UI, cards, modal, timer, nav; demo/ holds the rig and motions
  data/            exercises, weekly workouts, asset map
  hooks/           useWorkoutProgress (LocalStorage-backed state)
  lib/             date helpers
  pages/           Dashboard, MyWorkout, WorkoutSession, ExerciseLibrary, Progress, Profile, DemoLab
  __tests__/       data and logic tests
```

## Persistence

All progress is saved in LocalStorage under `ironpulse:progress:v1`:
- Weeks start on Monday.
- A Sunday rest day doesn't break your streak.
- An active session survives a page refresh.

## Limitations

- Data is stored per browser and per device. There are no accounts and no sync.
- The demonstrations are stylised animations. You can add real footage through the asset map.
