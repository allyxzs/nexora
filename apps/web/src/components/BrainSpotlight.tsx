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
    <section className="nx-panel relative overflow-hidden rounded-2xl p-5">
      <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-sky-500/12 blur-3xl" />

      {/* Top status strip */}
      <div className="relative flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.06] pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            <BrainCircuit className="h-3.5 w-3.5" />
            NEXORA BRAIN
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              isCritical
                ? 'border-rose-500/30 bg-rose-500/12 text-rose-300'
                : 'border-amber-400/30 bg-amber-400/12 text-amber-300'
            }`}
          >
            <AlertTriangle className="h-3 w-3" />
            {isCritical ? 'Atenção imediata • Risco de ruptura' : 'Atenção necessária'}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-slate-300">
            {forecast.sku}
          </span>
          <span className="hidden sm:inline">Motor determinístico</span>
        </div>
      </div>

      {/* Content grid */}
      <div className="relative mt-4 grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
              Prioridade #1 de Operações
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-white">
              Estoque em risco: {forecast.productName}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              No ritmo ponderado de{' '}
              <span className="font-mono font-semibold text-slate-200">
                {forecast.dailyVelocity} un./dia
              </span>
              , o saldo atual não cobre o ciclo completo de entrega do fornecedor.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-white/[0.06] bg-[#0B101D] p-3">
              <p className="text-[10.5px] font-medium text-slate-400">Estoque atual</p>
              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-white">
                {forecast.currentStock}
              </p>
              <p className="text-[10px] text-slate-500">unidades</p>
            </div>

            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.07] p-3">
              <p className="text-[10.5px] font-medium text-rose-300">Duração</p>
              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-rose-300">
                {daysRounded !== null ? `${daysRounded}d` : '—'}
              </p>
              <p className="text-[10px] text-rose-300/70">estimativa</p>
            </div>

            <div className="rounded-xl border border-sky-500/20 bg-sky-500/[0.07] p-3">
              <p className="text-[10.5px] font-medium text-sky-300">Pedido ideal</p>
              <p className="mt-0.5 font-mono text-xl font-bold tabular-nums text-sky-300">
                +{forecast.recommendedOrderQty}
              </p>
              <p className="text-[10px] text-sky-300/70">unidades</p>
            </div>
          </div>

          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Cobertura atual vs. meta de 14 dias</span>
              <span className="font-mono font-medium text-rose-300">
                {daysRounded ?? 0}d / 14d
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCritical
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-gradient-to-r from-amber-400 to-sky-400'
                }`}
                style={{ width: `${Math.max(8, runwayPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right AI Recommendation Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#0B101D] p-4 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Recomendação Proativa
              </div>
              {forecast.projectedStockoutDate && (
                <span className="rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[10.5px] text-rose-300">
                  Ruptura: {forecast.projectedStockoutDate.split('-').reverse().join('/')}
                </span>
              )}
            </div>

            <p className="mt-2.5 text-sm font-semibold leading-relaxed text-white">
              {forecast.recommendation}
            </p>

            <div className="mt-3.5 grid gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 sm:grid-cols-3">
              <div>
                <p className="flex items-center gap-1 text-[10.5px] text-slate-400">
                  <Truck className="h-3 w-3 text-sky-400" />
                  Fornecedor
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-200">
                  {forecast.supplier}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] text-slate-400">Custo da reposição</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-white">
                  {forecast.estimatedReorderCost.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] text-slate-400">Receita protegida (14d)</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-amber-300">
                  {forecast.revenueAtRisk14d.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {forecast.recommendedOrderQty > 0 && (
              <button
                type="button"
                onClick={() =>
                  onQuickReplenish(
                    forecast.productId,
                    forecast.currentStock + forecast.recommendedOrderQty
                  )
                }
                className="nx-btn-cobalt inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
              >
                <PackageCheck className="h-3.5 w-3.5" />
                Simular reposição (+{forecast.recommendedOrderQty} un.)
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onAskBrain(
                  `O que devo comprar agora para evitar ruptura em ${forecast.productName}?`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08] hover:text-white"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-sky-400" />
              Analisar no BRAIN
            </button>

            <button
              type="button"
              onClick={onExploreStock}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.06] px-3 py-2 text-xs font-medium text-slate-400 transition hover:text-white"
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
