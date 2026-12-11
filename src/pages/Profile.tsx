import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Download, Film, Save, Trash2 } from 'lucide-react';
import { SectionHeader } from '../components/ui';
import { assetReport } from '../data/exerciseAssets';
import { useWorkoutProgress } from '../hooks/useWorkoutProgress';
import { parseISODate } from '../lib/date';
import type { Difficulty, Profile as ProfileT } from '../types/workout';

const GOALS: ProfileT['goal'][] = ['Build Muscle', 'Lose Fat', 'Get Stronger', 'Stay Active'];
const LEVELS: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export default function Profile() {
  const { state, updateProfile, resetAll, totals } = useWorkoutProgress();
  const [draft, setDraft] = useState(state.profile);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const report = assetReport();
  const rigCount = report.filter((r) => r.kind === 'rig').length;
  const mediaCount = report.filter((r) => r.kind === 'video' || r.kind === 'gif').length;
  const missing = report.filter((r) => r.kind === 'missing');

  const save = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ ...draft, name: draft.name.trim() || 'Athlete' });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ironpulse-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const input = 'h-12 w-full rounded-xl border border-white/10 bg-ink-950/60 px-3 text-sm text-white focus:border-lime/50 focus:outline-none';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-5">
        <div className="grid h-20 w-20 place-items-center rounded-2xl bg-lime font-display text-3xl font-bold text-ink-950 shadow-glow">
          {state.profile.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="eyebrow">Member since {parseISODate(state.profile.memberSince).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
          <h1 className="text-4xl font-bold text-white sm:text-5xl" data-testid="profile-name">
            {state.profile.name}
          </h1>
          <p className="text-gray-400">
            {state.profile.goal} · {state.profile.level} · {totals.sessions} sessions · {totals.streak}-day streak
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={save} className="card space-y-5 p-5 sm:p-6" data-testid="profile-form">
          <SectionHeader eyebrow="Preferences" title="Your profile" />
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Display name</span>
            <input className={input} value={draft.name} maxLength={40} onChange={(e) => setDraft({ ...draft, name: e.target.value })} data-testid="input-name" />
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Training goal</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {GOALS.map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => setDraft({ ...draft, goal: g })}
                  className={`h-11 rounded-xl border text-xs font-semibold transition ${draft.goal === g ? 'border-lime bg-lime/15 text-lime' : 'border-white/10 text-gray-300 hover:border-white/30'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Experience</span>
              <select className={input} value={draft.level} onChange={(e) => setDraft({ ...draft, level: e.target.value as Difficulty })}>
                {LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Weekly target (days)</span>
              <input type="number" min={1} max={7} className={input} value={draft.weeklyTarget} onChange={(e) => setDraft({ ...draft, weeklyTarget: Math.max(1, Math.min(7, Number(e.target.value) || 1)) })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Default rest (sec)</span>
              <input type="number" min={10} max={300} step={5} className={input} value={draft.defaultRestSec} onChange={(e) => setDraft({ ...draft, defaultRestSec: Math.max(10, Math.min(300, Number(e.target.value) || 60)) })} />
            </label>
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <span>
              <span className="block text-sm font-semibold text-white">Rest timer sound</span>
              <span className="text-xs text-gray-500">Play a beep when rest is over</span>
            </span>
            <input type="checkbox" className="h-5 w-5 accent-lime" checked={draft.soundOn} onChange={(e) => setDraft({ ...draft, soundOn: e.target.checked })} />
          </label>
          <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl bg-lime px-6 font-display text-sm font-bold uppercase tracking-wider text-ink-950 hover:bg-lime-300" data-testid="save-profile">
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />} {saved ? 'Saved' : 'Save changes'}
          </button>
        </form>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="flex items-center gap-2 font-display text-lg font-bold uppercase text-white">
              <Film className="h-5 w-5 text-lime" /> Demonstration assets
            </p>
            <p className="mt-1 text-sm text-gray-400">
              {rigCount} exercises use built-in animated demonstrations, {mediaCount} use video/GIF footage
              {missing.length ? `, ${missing.length} still need an asset.` : '. No assets missing.'}
            </p>
            <Link to="/lab" className="mt-3 inline-flex h-10 items-center rounded-xl border border-white/10 px-4 font-display text-xs font-bold uppercase tracking-wider text-white hover:bg-white/5">
              Open demo lab
            </Link>
          </div>
          <div className="card p-5">
            <p className="font-display text-lg font-bold uppercase text-white">Your data</p>
            <p className="mt-1 text-sm text-gray-400">Progress is stored locally in this browser (LocalStorage). Export a backup any time.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={exportData} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/10 px-4 text-xs font-semibold text-white hover:bg-white/5">
                <Download className="h-4 w-4" /> Export JSON
              </button>
              {confirmReset ? (
                <>
                  <button
                    onClick={() => {
                      resetAll();
                      setConfirmReset(false);
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-500 px-4 text-xs font-semibold text-white hover:bg-red-600"
                    data-testid="confirm-reset"
                  >
                    <Trash2 className="h-4 w-4" /> Yes, erase progress
                  </button>
                  <button onClick={() => setConfirmReset(false)} className="h-10 rounded-xl px-3 text-xs text-gray-400 hover:text-white">
                    Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setConfirmReset(true)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-red-400 hover:bg-red-500/20" data-testid="reset-progress">
                  <Trash2 className="h-4 w-4" /> Reset progress
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
