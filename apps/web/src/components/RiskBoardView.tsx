import type { RiskLevel, StockForecast } from '@nexora/engine';
import {
  ArrowUpRight,
  Clock,
  MoreHorizontal,
  PackageCheck,
  Plus,
  TrendingUp,
} from 'lucide-react';

interface RiskBoardViewProps {
  forecasts: StockForecast[];
  compact?: boolean;
  onAdjustStock: (productId: string, nextStock: number) => Promise<void>;
  onQuickSale: (productId: string) => void;
  onAskBrain: (prompt: string) => void;
}

const COLUMNS: Array<{
  key: RiskLevel;
  label: string;
  barColor: string;
  tagClass: string;
  tagText: string;
}> = [
  {
    key: 'CRITICAL',
    label: 'Crítico',
    barColor: 'bg-rose-500',
    tagClass: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
    tagText: 'Urgente',
  },
  {
    key: 'WARNING',
    label: 'Atenção',
    barColor: 'bg-amber-400',
    tagClass: 'bg-amber-400/15 text-amber-300 border-amber-400/25',
    tagText: 'Repor logo',
  },
  {
    key: 'WATCH',
    label: 'Monitorar',
    barColor: 'bg-sky-400',
    tagClass: 'bg-sky-400/15 text-sky-300 border-sky-400/25',
    tagText: 'Em giro',
  },
  {
    key: 'HEALTHY',
    label: 'Saudável',
    barColor: 'bg-emerald-400',
    tagClass: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/25',
    tagText: 'Protegido',
  },
  {
    key: 'OVERSTOCK',
    label: 'Excesso',
    barColor: 'bg-violet-400',
    tagClass: 'bg-violet-400/15 text-violet-300 border-violet-400/25',
    tagText: 'Parado',
  },
];

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function RiskBoardView({
  forecasts,
  compact = false,
  onAdjustStock,
  onQuickSale,
  onAskBrain,
}: RiskBoardViewProps) {
  return (
    <div
      className={`grid gap-3 ${
        compact
          ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5'
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
      }`}
    >
      {COLUMNS.map((col) => {
        const items = forecasts.filter((f) => f.riskLevel === col.key);

        return (
          <div
            key={col.key}
            className="flex min-w-0 flex-col rounded-xl border border-white/[0.05] bg-[#0B101D]/85 p-2.5"
          >
            {/* Column Header — exact reference vertical color bar + title + count */}
            <div className="mb-2.5 flex items-center justify-between px-1 py-0.5">
              <div className="flex items-center gap-2">
                <span className={`h-3.5 w-[2.5px] rounded-full ${col.barColor}`} />
                <span className="text-[12px] font-semibold text-slate-200">
                  {col.label}
                </span>
                <span className="flex h-4 min-w-[18px] items-center justify-center rounded bg-white/[0.06] px-1 font-mono text-[10px] font-semibold text-slate-400">
                  {items.length}
                </span>
              </div>
              <div className="flex items-center gap-1 text-slate-600">
                <Plus className="h-3.5 w-3.5" />
                <MoreHorizontal className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Cards */}
            <div className="flex flex-1 flex-col gap-2.5">
              {items.map((item) => {
                const daysText =
                  item.daysUntilStockout !== null
                    ? `${Math.round(item.daysUntilStockout)}d`
                    : '—';

                return (
                  <article
                    key={item.productId}
                    className="nx-card group flex flex-col rounded-xl p-3"
                  >
                    <p className="truncate text-[10.5px] text-slate-500">
                      Fornecedor:{' '}
                      <span className="text-slate-300">{item.supplier}</span>
                    </p>

                    <h4 className="mt-1.5 text-[12.5px] font-semibold leading-snug text-white">
                      {item.productName}
                    </h4>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-white/[0.07] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {item.sku}
                      </span>
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${col.tagClass}`}
                      >
                        {col.tagText}
                      </span>
                      {item.recommendedOrderQty > 0 && (
                        <span className="rounded-md border border-sky-400/25 bg-sky-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                          +{item.recommendedOrderQty} un.
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${col.barColor}`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(10, ((item.daysUntilStockout ?? 25) / 28) * 100)
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/[0.05] pt-2 text-[10.5px] text-slate-400">
                      <div className="flex items-center gap-2 font-mono whitespace-nowrap">
                        <span className="inline-flex items-center gap-0.5 text-slate-300">
                          <Clock className="h-3 w-3 text-slate-500" />
                          {daysText}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <TrendingUp className="h-3 w-3 text-slate-500" />
                          {compact ? Number(item.dailyVelocity.toFixed(1)) : item.dailyVelocity}/d
                        </span>
                      </div>
                      <span className="ml-1.5 shrink-0 whitespace-nowrap font-mono text-slate-300">
                        {item.currentStock} un.
                      </span>
                    </div>

                    {!compact && (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        {item.recommendedOrderQty > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              void onAdjustStock(
                                item.productId,
                                item.currentStock + item.recommendedOrderQty
                              )
                            }
                            title={`Custo estimado: ${formatBRL(item.estimatedReorderCost)}`}
                            className="flex-1 truncate rounded-lg border border-sky-400/20 bg-sky-500/12 px-2 py-1 text-[11px] font-semibold text-sky-300 transition hover:bg-sky-500/22"
                          >
                            Repor +{item.recommendedOrderQty} un.
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onQuickSale(item.productId)}
                            className="flex-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
                          >
                            Venda rápida
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onAskBrain(`Analise o risco operacional de ${item.productName}`)
                          }
                          title="Analisar no NEXORA BRAIN"
                          className="inline-flex items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] p-1 text-slate-400 transition hover:border-sky-400/35 hover:text-sky-300"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}

              {items.length === 0 && (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.07] px-3 py-6 text-center">
                  <PackageCheck className="h-4 w-4 text-slate-600" />
                  <p className="mt-1.5 text-[11px] text-slate-500">Sem SKUs nesta fila</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
