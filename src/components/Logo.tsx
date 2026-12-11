export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime shadow-glow">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#070707" strokeWidth="2.6" strokeLinecap="round">
          <path d="M6.5 7v10M17.5 7v10M4 9.5v5M20 9.5v5M6.5 12h11" />
        </svg>
      </div>
      {!compact && (
        <span className="font-display text-xl font-bold uppercase tracking-wider text-white">
          Iron<span className="text-lime">Pulse</span>
        </span>
      )}
    </div>
  );
}
