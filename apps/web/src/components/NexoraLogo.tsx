interface NexoraLogoProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export function NexoraLogo({ size = 'md', showTagline = false }: NexoraLogoProps) {
  const iconDim = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  const textClass =
    size === 'sm'
      ? 'text-[14px] font-bold tracking-tight text-white'
      : 'text-[15px] font-bold tracking-tight text-white';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`relative flex ${iconDim} items-center justify-center rounded-lg bg-gradient-to-br from-[#4BC0FF] via-[#1B8DFF] to-[#0E56D8] shadow-[0_0_18px_rgba(43,140,255,0.5)]`}
      >
        <svg viewBox="0 0 32 32" className="h-4 w-4" fill="none" aria-hidden="true">
          <path
            d="M16 4L26.5 10V22L16 28L5.5 22V10L16 4Z"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 20.5V11.5L20.5 20.5V11.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className={textClass}>Nexora</span>
        </div>
        {showTagline && (
          <p className="text-[10px] font-medium text-slate-400">
            Proactive Intelligence
          </p>
        )}
      </div>
    </div>
  );
}
