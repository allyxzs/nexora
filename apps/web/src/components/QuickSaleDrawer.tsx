import { useEffect, useState, type FormEvent } from 'react';
import type { Product, SaleRecord, StockForecast } from '@nexora/engine';
import { AlertTriangle, ArrowRight, ShoppingCart, Sparkles, X } from 'lucide-react';

interface QuickSaleDrawerProps {
  open: boolean;
  initialProductId?: string;
  products: Product[];
  forecasts: StockForecast[];
  onClose: () => void;
  onSubmit: (payload: {
    productId: string;
    quantity: number;
    channel: SaleRecord['channel'];
  }) => Promise<void>;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function QuickSaleDrawer({
  open,
  initialProductId,
  products,
  forecasts,
  onClose,
  onSubmit,
}: QuickSaleDrawerProps) {
  const [productId, setProductId] = useState(initialProductId || products[0]?.id || '');
  const [quantity, setQuantity] = useState(2);
  const [channel, setChannel] = useState<SaleRecord['channel']>('WHATSAPP');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialProductId) {
      setProductId(initialProductId);
    } else if (!productId && products[0]) {
      setProductId(products[0].id);
    }
  }, [initialProductId, products, productId]);

  if (!open) return null;

  const selectedProduct = products.find((p) => p.id === productId);
  const selectedForecast = forecasts.find((f) => f.productId === productId);

  const projectedStock = selectedProduct
    ? Math.max(0, selectedProduct.currentStock - quantity)
    : 0;
  const projectedDays =
    selectedForecast && selectedForecast.dailyVelocity > 0
      ? Math.max(0, Math.round((projectedStock / selectedForecast.dailyVelocity) * 10) / 10)
      : null;
  const saleTotal = selectedProduct ? selectedProduct.unitPrice * quantity : 0;
  const exceedsStock = selectedProduct ? quantity > selectedProduct.currentStock : false;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || exceedsStock) return;
    setSubmitting(true);
    try {
      await onSubmit({ productId: selectedProduct.id, quantity, channel });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up flex h-full w-full max-w-md flex-col border-l border-white/[0.09] bg-[#0D1322] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/12 text-sky-300">
              <ShoppingCart className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Venda Rápida</h2>
              <p className="text-xs text-slate-400">
                Simulação determinística instantânea
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/[0.08] p-1.5 text-slate-400 hover:text-white"
            aria-label="Fechar venda rápida"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 flex flex-1 flex-col justify-between">
          <div className="space-y-4">
            <label className="block text-xs font-medium text-slate-300">
              Produto
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.currentStock} un. ({formatBRL(p.unitPrice)})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-slate-300">
                Quantidade
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </label>

              <label className="block text-xs font-medium text-slate-300">
                Canal
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as SaleRecord['channel'])}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                >
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="BALCAO">Balcão</option>
                  <option value="ECOMMERCE">E-commerce</option>
                  <option value="MARKETPLACE">Marketplace</option>
                </select>
              </label>
            </div>

            {selectedProduct && selectedForecast && (
              <div className="rounded-xl border border-sky-400/25 bg-[#090E1B] p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Impacto Previsto Antes de Confirmar
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/[0.06] bg-[#111829] p-3">
                    <p className="text-[10.5px] text-slate-400">Saldo em Estoque</p>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-bold text-white">
                      <span>{selectedProduct.currentStock}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
                      <span className={projectedStock <= selectedProduct.minStock ? 'text-rose-300' : 'text-sky-300'}>
                        {projectedStock} un.
                      </span>
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/[0.06] bg-[#111829] p-3">
                    <p className="text-[10.5px] text-slate-400">Nova Cobertura</p>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-bold text-white">
                      <span>
                        {selectedForecast.daysUntilStockout !== null
                          ? `${Math.round(selectedForecast.daysUntilStockout)}d`
                          : '—'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
                      <span
                        className={
                          projectedDays !== null && projectedDays <= selectedProduct.leadTimeDays
                            ? 'text-rose-300'
                            : 'text-emerald-300'
                        }
                      >
                        {projectedDays !== null ? `${projectedDays}d` : '—'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                  <span className="text-slate-400">Valor total da venda</span>
                  <span className="font-mono text-sm font-bold text-sky-300">
                    {formatBRL(saleTotal)}
                  </span>
                </div>

                {exceedsStock && (
                  <p className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Quantidade excede o saldo disponível ({selectedProduct.currentStock} un.).
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || exceedsStock}
              className="nx-btn-cobalt flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
            >
              {submitting ? 'Registrando…' : 'Confirmar Venda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
