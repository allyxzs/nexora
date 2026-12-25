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
    badge: 'border-rose-500/30 bg-rose-500/12 text-rose-300',
    bar: 'bg-rose-500',
  },
  WARNING: {
    label: 'Atenção',
    badge: 'border-amber-400/30 bg-amber-400/12 text-amber-300',
    bar: 'bg-amber-400',
  },
  WATCH: {
    label: 'Monitorar',
    badge: 'border-sky-400/30 bg-sky-400/12 text-sky-300',
    bar: 'bg-sky-400',
  },
  HEALTHY: {
    label: 'Saudável',
    badge: 'border-emerald-400/30 bg-emerald-400/12 text-emerald-300',
    bar: 'bg-emerald-400',
  },
  OVERSTOCK: {
    label: 'Excesso',
    badge: 'border-violet-400/30 bg-violet-400/12 text-violet-300',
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
    <div className="animate-fade-up space-y-4">
      {/* Toolbar */}
      <div className="nx-panel flex flex-wrap items-center justify-between gap-3 rounded-xl p-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por produto, SKU ou fornecedor…"
              className="w-full rounded-lg border border-white/[0.08] bg-[#0B101D] py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-400/50"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {filterPills.map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setRiskFilter(pill.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  riskFilter === pill.key
                    ? 'border-sky-400/35 bg-[#1A243A] text-white'
                    : 'border-white/[0.06] bg-[#0B101D] text-slate-400 hover:text-white'
                }`}
              >
                {pill.label}
                <span className="font-mono text-[10px] opacity-75">{pill.count}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="nx-btn-cobalt inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          Novo Produto
        </button>
      </div>

      {/* Matrix Table */}
      <div className="nx-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] bg-[#0B101D] text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Produto & Fornecedor</th>
                <th className="px-3 py-3">Saldo</th>
                <th className="px-3 py-3">Velocidade</th>
                <th className="px-3 py-3">Cobertura</th>
                <th className="px-3 py-3">Margem</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Compra Ideal</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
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
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-4 py-3.5">
                      <div className="text-[13px] font-semibold text-white">
                        {item.productName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-mono text-sky-400/90">{item.sku}</span>
                        <span>•</span>
                        <span>{item.supplier}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#0B101D] p-0.5">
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
                        <span className="min-w-[2rem] text-center font-mono text-xs font-bold tabular-nums text-white">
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

                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-200">
                        <span>{item.dailyVelocity}/dia</span>
                        {item.velocityTrend === 'RISING' && (
                          <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                        )}
                        {item.velocityTrend === 'FALLING' && (
                          <TrendingDown className="h-3.5 w-3.5 text-slate-500" />
                        )}
                      </div>
                      <p className="text-[10.5px] text-slate-500">
                        {item.soldLast14Days} un. / 14d
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="w-24">
                        <div className="font-mono text-xs font-semibold text-slate-200">
                          {item.daysUntilStockout !== null
                            ? `${Math.round(item.daysUntilStockout)} dias`
                            : 'Sem giro'}
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className={`h-full rounded-full ${meta.bar}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                        {marginPct}%
                      </span>
                      <p className="mt-0.5 font-mono text-[10.5px] text-slate-500">
                        {formatBRL(item.unitPrice)}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      {item.recommendedOrderQty > 0 ? (
                        <div>
                          <span className="font-mono text-xs font-semibold text-sky-300">
                            +{item.recommendedOrderQty} un.
                          </span>
                          <p className="font-mono text-[10.5px] text-slate-400">
                            {formatBRL(item.estimatedReorderCost)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          void onAdjustStock(
                            item.productId,
                            item.currentStock + Math.max(item.recommendedOrderQty, 10)
                          )
                        }
                        className="rounded-lg border border-sky-400/25 bg-sky-500/12 px-2.5 py-1 text-[11px] font-semibold text-sky-300 transition hover:bg-sky-500/22"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleCreate(e)}
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up w-full max-w-2xl rounded-2xl border border-white/[0.1] bg-[#0D1322] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h3 className="text-base font-bold text-white">Cadastrar Novo Produto</h3>
                <p className="text-xs text-slate-400">
                  O SKU entra imediatamente no monitoramento determinístico do NEXORA STOCK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-white/[0.08] p-1.5 text-slate-400 hover:text-white"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </label>
              <label className="text-xs text-slate-300 sm:col-span-2">
                Nome do Produto
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Teclado Mecânico Compacto"
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                Categoria
                <input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </label>
              <label className="text-xs text-slate-300 sm:col-span-2">
                Fornecedor
                <input
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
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
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-white/[0.1] px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="nx-btn-cobalt inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Salvar Produto
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
