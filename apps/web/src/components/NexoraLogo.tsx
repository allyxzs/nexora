export function NexoraLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-[#0F2A4D] to-[#071426] shadow-[0_0_28px_rgba(0,229,255,0.2)]">
        <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none" aria-hidden="true">
          <path
            d="M18 44V20L46 44V20"
            stroke="#00E5FF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 20L32 13L46 20"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M18 44L32 51L46 44"
            stroke="#38BDF8"
            strokeOpacity="0.45"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18" cy="20" r="4.2" fill="#FFFFFF" />
          <circle cx="18" cy="44" r="4.2" fill="#00E5FF" />
          <circle cx="46" cy="20" r="4.2" fill="#00E5FF" />
          <circle cx="46" cy="44" r="4.2" fill="#FFFFFF" />
          <circle cx="32" cy="32" r="4.6" fill="#00E5FF" />
        </svg>
      </div>
      {!compact && (
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[17px] font-extrabold tracking-[0.2em] text-white">
              NEXORA
            </span>
            <span className="rounded-md border border-cyan-400/30 bg-cyan-400/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
              v0.1
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">
            See problems before they happen.
          </p>
        </div>
      )}
    </div>
  );
}
