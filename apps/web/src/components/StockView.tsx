import { useState, type FormEvent } from 'react';
import type { RiskLevel, StockForecast } from '@nexora/engine';
import {
  Minus,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import type { NewProductPayload } from '../lib/client';

interface StockViewProps {
  forecasts: StockForecast[];
  onAdjustStock: (productId: string, nextStock: number) => Promise<void>;
  onCreateProduct: (payload: NewProductPayload) => Promise<void>;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const RISK_META: Record<RiskLevel, { label: string; badge: string; bar: string }> = {
  CRITICAL: {
    label: 'Crítico',
    badge: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    bar: 'bg-rose-400',
  },
  WARNING: {
    label: 'Atenção',
    badge: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    bar: 'bg-amber-400',
  },
  WATCH: {
    label: 'Monitorar',
    badge: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    bar: 'bg-sky-400',
  },
  HEALTHY: {
    label: 'Saudável',
    badge: 'border-teal-400/40 bg-teal-500/15 text-teal-200',
    bar: 'bg-teal-400',
  },
  OVERSTOCK: {
    label: 'Excesso',
    badge: 'border-violet-400/40 bg-violet-500/15 text-violet-200',
    bar: 'bg-violet-400',
  },
};

export function StockView({
  forecasts,
  onAdjustStock,
  onCreateProduct,
}: StockViewProps) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'ALL'>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Eletrônicos');
  const [supplier, setSupplier] = useState('Distribuicao PulseTech');
  const [currentStock, setCurrentStock] = useState(20);
  const [minStock, setMinStock] = useState(8);
  const [unitCost, setUnitCost] = useState(50);
  const [unitPrice, setUnitPrice] = useState(119.9);
  const [leadTimeDays, setLeadTimeDays] = useState(5);

  const filtered = forecasts.filter((item) => {
    const matchesRisk = riskFilter === 'ALL' || item.riskLevel === riskFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.productName.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q);
    return matchesRisk && matchesQuery;
  });

  const filterPills: Array<{ key: RiskLevel | 'ALL'; label: string; count: number }> = [
    { key: 'ALL', label: 'Todos', count: forecasts.length },
    {
      key: 'CRITICAL',
      label: 'Críticos',
      count: forecasts.filter((f) => f.riskLevel === 'CRITICAL').length,
    },
    {
      key: 'WARNING',
      label: 'Atenção',
      count: forecasts.filter((f) => f.riskLevel === 'WARNING').length,
    },
    {
      key: 'HEALTHY',
      label: 'Saudáveis',
      count: forecasts.filter((f) => f.riskLevel === 'HEALTHY').length,
    },
    {
      key: 'OVERSTOCK',
      label: 'Excesso',
      count: forecasts.filter((f) => f.riskLevel === 'OVERSTOCK').length,
    },
  ];

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await onCreateProduct({
      sku,
      name,
      category,
      supplier,
      currentStock: Number(currentStock),
      minStock: Number(minStock),
      unitCost: Number(unitCost),
      unitPrice: Number(unitPrice),
      leadTimeDays: Number(leadTimeDays),
    });
    setSku('');
    setName('');
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-up space-y-5">
      {/* Toolbar */}
      <div className="nexora-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[230px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por produto, SKU ou fornecedor…"
              className="w-full rounded-xl border border-white/10 bg-[#050E1D] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setRiskFilter(pill.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  riskFilter === pill.key
                    ? 'border-cyan-400/45 bg-cyan-400/15 text-cyan-200'
                    : 'border-white/10 bg-[#050E1D]/60 text-slate-400 hover:text-white'
                }`}
              >
                {pill.label}
                <span className="font-mono text-[10px] opacity-80">{pill.count}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-[#050E1D] shadow-[0_0_20px_rgba(0,229,255,0.25)] transition hover:bg-cyan-300"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </button>
      </div>

      {/* Matrix Table */}
      <div className="nexora-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-[#050E1D]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Produto & Fornecedor</th>
                <th className="px-4 py-3.5">Saldo</th>
                <th className="px-4 py-3.5">Velocidade</th>
                <th className="px-4 py-3.5">Cobertura</th>
                <th className="px-4 py-3.5">Margem</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Compra Ideal</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((item) => {
                const meta = RISK_META[item.riskLevel];
                const marginPct =
                  item.unitPrice > 0
                    ? Math.round(((item.unitPrice - item.unitCost) / item.unitPrice) * 100)
                    : 0;
                const barWidth =
                  item.daysUntilStockout !== null
                    ? Math.min(100, Math.max(8, Math.round((item.daysUntilStockout / 30) * 100)))
                    : 100;

                return (
                  <tr
                    key={item.productId}
                    className="transition hover:bg-cyan-400/[0.04]"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{item.productName}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono text-[11px] text-cyan-300/80">
                          {item.sku}
                        </span>
                        <span>•</span>
                        <span>{item.supplier}</span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050E1D]/70 p-1">
                        <button
                          type="button"
                          onClick={() =>
                            void onAdjustStock(
                              item.productId,
                              Math.max(0, item.currentStock - 1)
                            )
                          }
                          className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                          aria-label="Diminuir estoque"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[2.4rem] text-center font-mono text-xs font-bold tabular-nums text-white">
                          {item.currentStock}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void onAdjustStock(item.productId, item.currentStock + 1)
                          }
                          className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                          aria-label="Aumentar estoque"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-200">
                        <span>{item.dailyVelocity}/dia</span>
                        {item.velocityTrend === 'RISING' && (
                          <TrendingUp className="h-3.5 w-3.5 text-cyan-300" />
                        )}
                        {item.velocityTrend === 'FALLING' && (
                          <TrendingDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {item.soldLast14Days} un. / 14d
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="w-28">
                        <div className="flex items-center justify-between font-mono text-xs font-semibold text-slate-200">
                          <span>
                            {item.daysUntilStockout !== null
                              ? `${Math.round(item.daysUntilStockout)} dias`
                              : 'Sem giro'}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${meta.bar}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-xs font-medium text-teal-300">
                        {marginPct}%
                      </span>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {formatBRL(item.unitPrice)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {item.recommendedOrderQty > 0 ? (
                        <div>
                          <span className="font-mono text-xs font-bold text-cyan-300">
                            +{item.recommendedOrderQty} un.
                          </span>
                          <p className="font-mono text-[11px] text-slate-400">
                            {formatBRL(item.estimatedReorderCost)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          void onAdjustStock(
                            item.productId,
                            item.currentStock + Math.max(item.recommendedOrderQty, 10)
                          )
                        }
                        className="rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                      >
                        + Repor
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: New Product */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleCreate(e)}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up w-full max-w-2xl rounded-2xl border border-cyan-400/30 bg-[#071426] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Cadastrar Novo Produto</h3>
                <p className="text-xs text-slate-400">
                  O SKU entra imediatamente no monitoramento determinístico do NEXORA STOCK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs text-slate-300">
                SKU
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="NX-TEC-099"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300 sm:col-span-2">
                Nome do Produto
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Teclado Mecânico Compacto"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Categoria
                <input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300 sm:col-span-2">
                Fornecedor
                <input
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Estoque Inicial
                <input
                  type="number"
                  min={0}
                  required
                  value={currentStock}
                  onChange={(e) => setCurrentStock(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Estoque Mínimo
                <input
                  type="number"
                  min={0}
                  required
                  value={minStock}
                  onChange={(e) => setMinStock(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Lead Time (dias)
                <input
                  type="number"
                  min={1}
                  max={90}
                  required
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Custo Unitário (R$)
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Preço de Venda (R$)
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 font-mono text-sm text-white outline-none focus:border-cyan-400"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2 text-xs font-bold text-[#050E1D] hover:bg-cyan-300"
              >
                <Plus className="h-4 w-4" />
                Salvar Produto
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
