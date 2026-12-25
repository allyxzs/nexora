import type { StockForecast } from '@nexora/engine';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  MessageSquareText,
  PackageCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

interface BrainSpotlightProps {
  forecast: StockForecast | null;
  onExploreStock: () => void;
  onAskBrain: (question: string) => void;
  onQuickReplenish: (productId: string, newStock: number) => void;
}

export function BrainSpotlight({
  forecast,
  onExploreStock,
  onAskBrain,
  onQuickReplenish,
}: BrainSpotlightProps) {
  if (!forecast) return null;

  const daysRounded =
    forecast.daysUntilStockout !== null
      ? Math.max(0, Math.round(forecast.daysUntilStockout))
      : null;

  const isCritical = forecast.riskLevel === 'CRITICAL';
  const runwayPercent =
    daysRounded !== null ? Math.min(100, Math.round((daysRounded / 14) * 100)) : 100;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#0F2B4F]/95 via-[#0B1D36]/95 to-[#061224]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_50px_-15px_rgba(0,229,255,0.18)]">
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-64 rounded-full bg-sky-500/10 blur-3xl" />

      {/* Top status strip */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/45 bg-cyan-400/15 px-3 py-1 text-xs font-bold tracking-wider text-cyan-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            <BrainCircuit className="h-3.5 w-3.5" />
            NEXORA BRAIN
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isCritical
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {isCritical ? 'Atenção imediata • Risco de ruptura' : 'Atenção necessária'}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <span className="rounded-md border border-white/10 bg-[#050E1D]/70 px-2 py-0.5 text-slate-300">
            {forecast.sku}
          </span>
          <span>Motor determinístico</span>
        </div>
      </div>

      {/* Content grid */}
      <div className="relative mt-5 grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300/90">
              Prioridade #1 de Operações
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Estoque em risco: {forecast.productName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              No ritmo ponderado de{' '}
              <span className="font-mono font-semibold text-cyan-300">
                {forecast.dailyVelocity} un./dia
              </span>
              , o saldo atual não cobre o ciclo completo de entrega do fornecedor.
            </p>
          </div>

          {/* 3-metric bar */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-[#050E1D]/75 p-3">
              <p className="text-[11px] font-medium text-slate-400">Estoque atual</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {forecast.currentStock}
              </p>
              <p className="text-[11px] text-slate-400">unidades</p>
            </div>

            <div className="rounded-xl border border-rose-400/30 bg-rose-500/12 p-3">
              <p className="text-[11px] font-medium text-rose-200/85">Duração</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-200">
                {daysRounded !== null ? `${daysRounded}d` : '—'}
              </p>
              <p className="text-[11px] text-rose-200/75">estimativa</p>
            </div>

            <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-3">
              <p className="text-[11px] font-medium text-cyan-200/85">Pedido ideal</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-cyan-300">
                +{forecast.recommendedOrderQty}
              </p>
              <p className="text-[11px] text-cyan-200/75">unidades</p>
            </div>
          </div>

          {/* Visual Runway progress bar */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Cobertura atual vs. meta de 14 dias</span>
              <span className="font-mono font-medium text-rose-300">
                {daysRounded ?? 0}d / 14d
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCritical
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-gradient-to-r from-amber-400 to-cyan-400'
                }`}
                style={{ width: `${Math.max(8, runwayPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right AI Recommendation Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-cyan-400/20 bg-[#050E1D]/75 p-5 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-4 w-4" />
                Recomendação Proativa
              </div>
              {forecast.projectedStockoutDate && (
                <span className="rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] text-rose-200">
                  Ruptura estimada: {forecast.projectedStockoutDate.split('-').reverse().join('/')}
                </span>
              )}
            </div>

            <p className="mt-3 text-base font-semibold leading-relaxed text-white">
              {forecast.recommendation}
            </p>

            <div className="mt-4 grid gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Truck className="h-3.5 w-3.5 text-cyan-300" />
                  Fornecedor
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-100">
                  {forecast.supplier}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Custo da reposição</p>
                <p className="mt-1 font-mono text-xs font-semibold text-slate-100">
                  {forecast.estimatedReorderCost.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Receita protegida (14d)</p>
                <p className="mt-1 font-mono text-xs font-semibold text-amber-300">
                  {forecast.revenueAtRisk14d.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {forecast.recommendedOrderQty > 0 && (
              <button
                type="button"
                onClick={() =>
                  onQuickReplenish(
                    forecast.productId,
                    forecast.currentStock + forecast.recommendedOrderQty
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-bold text-[#050E1D] shadow-[0_0_24px_rgba(0,229,255,0.28)] transition hover:bg-cyan-300"
              >
                <PackageCheck className="h-4 w-4" />
                Simular reposição (+{forecast.recommendedOrderQty} un.)
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onAskBrain(`O que devo comprar agora para evitar ruptura em ${forecast.productName}?`)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
            >
              <MessageSquareText className="h-4 w-4" />
              Analisar no BRAIN
            </button>

            <button
              type="button"
              onClick={onExploreStock}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              Explorar STOCK
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
