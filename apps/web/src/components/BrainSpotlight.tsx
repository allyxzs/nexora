import type { StockForecast } from '@nexora/engine';
import { AlertTriangle, ArrowRight, BrainCircuit, Sparkles } from 'lucide-react';

interface BrainSpotlightProps {
  forecast: StockForecast | null;
  onExploreStock: () => void;
  onQuickReplenish: (productId: string, newStock: number) => void;
}

export function BrainSpotlight({
  forecast,
  onExploreStock,
  onQuickReplenish,
}: BrainSpotlightProps) {
  if (!forecast) return null;

  const daysRounded =
    forecast.daysUntilStockout !== null
      ? Math.max(0, Math.round(forecast.daysUntilStockout))
      : null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-[#0E2646] via-[#0B1D36] to-[#081529] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
      <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300">
            <BrainCircuit className="h-3.5 w-3.5" />
            NEXORA BRAIN
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-200">
            <AlertTriangle className="h-3.5 w-3.5" />
            Atenção necessária
          </span>
        </div>
        <span className="text-xs text-slate-400">
          Motor determinístico • SKU {forecast.sku}
        </span>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-xl font-semibold text-white">Estoque em risco</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            O produto{' '}
            <span className="font-semibold text-white">"{forecast.productName}"</span>{' '}
            apresenta risco de indisponibilidade no ritmo atual de{' '}
            <span className="font-semibold text-cyan-300">
              {forecast.dailyVelocity} un./dia
            </span>
            .
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#071426]/80 p-3.5">
              <p className="text-xs text-slate-400">Estoque atual</p>
              <p className="mt-1 text-3xl font-bold text-white">{forecast.currentStock}</p>
              <p className="text-xs text-slate-400">Unidades</p>
            </div>
            <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3.5">
              <p className="text-xs text-rose-200/80">Previsão de duração</p>
              <p className="mt-1 text-3xl font-bold text-rose-200">
                {daysRounded !== null ? `${daysRounded} dias` : 'N/A'}
              </p>
              <p className="text-xs text-rose-200/70">Estimativa determinística</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-cyan-400/20 bg-[#071426]/70 p-5 lg:col-span-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-4 w-4" />
              Recomendação proativa
            </div>
            <p className="mt-2.5 text-base font-medium leading-relaxed text-white">
              {forecast.recommendation}
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
              <span>
                Fornecedor: <strong className="text-slate-200">{forecast.supplier}</strong>
              </span>
              <span>
                Custo estimado:{' '}
                <strong className="text-slate-200">
                  {forecast.estimatedReorderCost.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </strong>
              </span>
              <span>
                Receita em risco (14d):{' '}
                <strong className="text-amber-300">
                  {forecast.revenueAtRisk14d.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreStock}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#071426] transition hover:bg-cyan-300"
            >
              Explorar módulo STOCK
              <ArrowRight className="h-4 w-4" />
            </button>
            {forecast.recommendedOrderQty > 0 && (
              <button
                type="button"
                onClick={() =>
                  onQuickReplenish(
                    forecast.productId,
                    forecast.currentStock + forecast.recommendedOrderQty
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
              >
                Simular reposição (+{forecast.recommendedOrderQty} un.)
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
