import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Difficulty } from '../types/workout';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-lime text-ink-950 hover:bg-lime-300 shadow-glow',
  secondary: 'bg-white/[0.06] text-white hover:bg-white/[0.1] border border-white/10',
  ghost: 'text-gray-300 hover:text-white hover:bg-white/[0.06]',
  danger: 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20',
};
const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-xs',
  md: 'h-11 px-5 text-sm',
  lg: 'h-14 px-7 text-base',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      className={`inline-flex select-none items-center justify-center gap-2 rounded-xl font-display font-semibold uppercase tracking-wider transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
});

const DIFF_STYLES: Record<Difficulty, string> = {
  Beginner: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20',
  Intermediate: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
  Advanced: 'text-rose-300 bg-rose-400/10 border-rose-400/20',
};

export function DifficultyBadge({ level }: { level: Difficulty }) {
  const bars = level === 'Beginner' ? 1 : level === 'Intermediate' ? 2 : 3;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${DIFF_STYLES[level]}`}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((b) => (
          <span key={b} className={`w-[3px] rounded-sm ${b <= bars ? 'bg-current' : 'bg-current opacity-25'}`} style={{ height: 3 + b * 2 }} />
        ))}
      </span>
      {level}
    </span>
  );
}

export function Pill({ children, active, className = '' }: { children: ReactNode; active?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        active ? 'border-lime/40 bg-lime/10 text-lime' : 'border-white/10 bg-white/[0.04] text-gray-300'
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function SectionHeader({ eyebrow, title, action, id }: { eyebrow?: string; title: string; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h2 id={id} className="text-2xl font-bold text-white sm:text-3xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function ProgressBar({ value, className = '', thin }: { value: number; className?: string; thin?: boolean }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`overflow-hidden rounded-full bg-white/[0.07] ${thin ? 'h-1.5' : 'h-2.5'} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-gradient-to-r from-lime-600 to-lime transition-[width] duration-700 ease-out" style={{ width: `${v}%` }} />
    </div>
  );
}

export function ProgressRing({ value, size = 64, stroke = 6, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#C6FF00"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
