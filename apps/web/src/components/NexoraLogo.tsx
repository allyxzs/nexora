export function NexoraLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-[#0B1D36] shadow-[0_0_24px_rgba(0,229,255,0.16)]">
        <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none" aria-hidden="true">
          <path
            d="M18 44V20L46 44V20"
            stroke="#00E5FF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 20L32 14L46 20"
            stroke="#38BDF8"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="18" cy="20" r="4.5" fill="#FFFFFF" />
          <circle cx="18" cy="44" r="4.5" fill="#00E5FF" />
          <circle cx="46" cy="20" r="4.5" fill="#00E5FF" />
          <circle cx="46" cy="44" r="4.5" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="4.5" fill="#00E5FF" />
        </svg>
      </div>
      {!compact && (
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-[0.18em] text-white">NEXORA</span>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-cyan-300">
              MVP
            </span>
          </div>
          <p className="text-xs text-slate-400">See problems before they happen.</p>
        </div>
      )}
    </div>
  );
}
