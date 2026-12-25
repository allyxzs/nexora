import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { NexoraLogo } from './NexoraLogo';
import type { NavTab } from './CommandPalette';

interface LandingHeroProps {
  onEnterWorkspace: (tab?: NavTab, storeOrEmail?: string) => void;
  workspacePreview: ReactNode;
}

export function LandingHero({
  onEnterWorkspace,
  workspacePreview,
}: LandingHeroProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onEnterWorkspace('board', inputValue.trim() || undefined);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white">
      {/* Concentric Orbital Hairline Rings */}
      <div className="pointer-events-none absolute inset-x-0 top-[-60px] flex justify-center overflow-hidden">
        <div className="relative h-[920px] w-[1240px]">
          <div className="nx-orbital-ring absolute left-1/2 top-[430px] h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 opacity-80" />
          <div className="nx-orbital-ring absolute left-1/2 top-[430px] h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 opacity-65" />
          <div className="nx-orbital-ring absolute left-1/2 top-[430px] h-[1080px] w-[1080px] -translate-x-1/2 -translate-y-1/2 opacity-50" />
          <div className="nx-orbital-ring absolute left-1/2 top-[430px] h-[1340px] w-[1340px] -translate-x-1/2 -translate-y-1/2 opacity-30" />
        </div>
      </div>

      {/* Subtle top zenith vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48"
        style={{
          background:
            'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(29, 107, 255, 0.14), transparent 72%)',
        }}
      />

      {/* Floating Glass Pill Navbar — exact reference aesthetic */}
      <header className="relative z-20 mx-auto flex max-w-6xl justify-center px-4 pt-6">
        <nav className="nx-nav-pill flex w-full max-w-[680px] items-center justify-between rounded-full py-1.5 pl-4 pr-2">
          <button
            type="button"
            onClick={() => onEnterWorkspace('board')}
            className="transition hover:opacity-90"
          >
            <NexoraLogo size="sm" />
          </button>

          <div className="hidden items-center gap-6 text-[13px] font-medium text-slate-300 md:flex">
            <button
              type="button"
              onClick={() => onEnterWorkspace('board')}
              className="text-white transition hover:text-sky-300"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="inline-flex items-center gap-1 transition hover:text-white"
            >
              Módulos
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('brain')}
              className="inline-flex items-center gap-1 transition hover:text-white"
            >
              NEXORA BRAIN
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('company')}
              className="transition hover:text-white"
            >
              Planos
            </button>
          </div>

          <button
            type="button"
            onClick={() => onEnterWorkspace('board')}
            className="nx-btn-cobalt rounded-full px-4 py-1.5 text-[12.5px] font-semibold"
          >
            Abrir App
          </button>
        </nav>
      </header>

      {/* Hero Center Copy */}
      <section className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 pt-10 text-center sm:pt-12">
        {/* Announcement Badge Pill */}
        <button
          type="button"
          onClick={() => onEnterWorkspace('brain')}
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#0D1528]/85 p-1 pr-3.5 text-[11.5px] text-slate-300 backdrop-blur-md transition hover:border-sky-400/35"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2A4A] px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38BDF8]" />
            Motor v0.1
          </span>
          <span className="inline-flex items-center gap-1 text-slate-300 group-hover:text-white">
            See problems before they happen
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>

        {/* Monumental 2-line Display Headline */}
        <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
          Preveja Problemas Antes
          <br />
          Que Virem Prejuízo
        </h1>

        <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-slate-400 sm:text-[14.5px]">
          Gerencie estoque, velocidade de vendas e alertas operacionais em um só lugar.
          Motor determinístico + NEXORA BRAIN para antecipar rupturas e proteger sua receita.
        </p>

        {/* Signature Dual-Pill CTA Form (Glass Input + Crisp White Pill Button) */}
        <form
          onSubmit={handleSubmit}
          className="mt-7 flex w-full max-w-md flex-col items-center justify-center gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Seu e-mail ou nome da loja"
            className="w-full rounded-full border border-white/[0.14] bg-white/[0.08] px-5 py-2.5 text-[13px] text-white placeholder-slate-300/75 backdrop-blur-md outline-none transition focus:border-sky-400/60 focus:bg-white/[0.11] sm:w-72"
          />
          <button
            type="submit"
            className="nx-btn-white w-full shrink-0 rounded-full px-6 py-2.5 text-[13px] font-semibold sm:w-auto"
          >
            Começar agora
          </button>
        </form>
      </section>

      {/* Glowing Cobalt Horizon Dome + Live Embedded Interactive Workspace Window */}
      <section className="relative z-10 mx-auto mt-10 max-w-[1220px] px-4 pb-16 sm:mt-12">
        {/* Dramatic Glowing Blue Horizon Halo rising behind the window */}
        <div
          aria-hidden="true"
          className="nx-horizon-glow pointer-events-none absolute -top-36 left-1/2 h-[480px] w-[108%] -translate-x-1/2 rounded-full"
        />
        {/* Crisp luminous horizon arc rim */}
        <div
          aria-hidden="true"
          className="nx-horizon-rim pointer-events-none absolute -top-8 left-1/2 h-[220px] w-[80%] -translate-x-1/2 rounded-[100%] border-t border-sky-200/35"
        />

        {/* Real Live Interactive Workspace Showcase */}
        <div className="relative z-10">{workspacePreview}</div>
      </section>
    </div>
  );
}
