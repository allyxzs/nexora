import { useEffect, useState } from 'react';
import type { StockForecast } from '@nexora/engine';
import {
  ArrowRight,
  Bell,
  Box,
  BrainCircuit,
  Building2,
  LayoutDashboard,
  Search,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';

export type NavTab = 'dashboard' | 'stock' | 'sales' | 'alerts' | 'brain' | 'company';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  forecasts: StockForecast[];
  onNavigate: (tab: NavTab) => void;
  onOpenQuickSale: (productId?: string) => void;
  onAskBrain: (question: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  forecasts,
  onNavigate,
  onOpenQuickSale,
  onAskBrain,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const allNavActions: Array<{ id: NavTab; label: string; desc: string; icon: typeof Box }> = [
    { id: 'dashboard', label: 'Operações', desc: 'Visão executiva, KPIs e gráficos', icon: LayoutDashboard },
    { id: 'stock', label: 'NEXORA STOCK', desc: 'Matriz determinística e reposição', icon: Box },
    { id: 'sales', label: 'Registrar Vendas', desc: 'Lançar vendas com previsão de impacto', icon: ShoppingCart },
    { id: 'alerts', label: 'Central de Alertas', desc: 'Riscos ativos priorizados', icon: Bell },
    { id: 'brain', label: 'NEXORA BRAIN', desc: 'Assistente determinístico em linguagem natural', icon: BrainCircuit },
    { id: 'company', label: 'Empresa & Módulos', desc: 'Perfil operacional e roadmap', icon: Building2 },
  ];
  const navActions = allNavActions.filter(
    (item) =>
      !q || item.label.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
  );

  const matchingSkus = forecasts
    .filter(
      (f) =>
        !q ||
        f.productName.toLowerCase().includes(q) ||
        f.sku.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    )
    .slice(0, 5);

  const brainPrompts = [
    'Qual o maior risco operacional hoje?',
    'O que preciso comprar agora?',
    'Há capital parado em excesso?',
  ].filter((p) => !q || p.toLowerCase().includes(q));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#071426] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-cyan-300" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar SKU, navegar por módulos ou perguntar ao NEXORA BRAIN…"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 p-1 text-slate-400 hover:text-white"
            aria-label="Fechar busca rápida"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] space-y-4 overflow-y-auto p-4">
          {matchingSkus.length > 0 && (
            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Produtos Monitorados
              </p>
              <div className="space-y-1">
                {matchingSkus.map((item) => (
                  <button
                    key={item.productId}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenQuickSale(item.productId);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-cyan-400/10"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{item.productName}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {item.sku} • {item.currentStock} un. •{' '}
                        {item.daysUntilStockout !== null
                          ? `${Math.round(item.daysUntilStockout)}d de cobertura`
                          : 'sem giro'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
                      Venda rápida
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {brainPrompts.length > 0 && (
            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Perguntar ao NEXORA BRAIN
              </p>
              <div className="space-y-1">
                {brainPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      onClose();
                      onAskBrain(prompt);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-cyan-100 transition hover:bg-cyan-400/10"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {navActions.length > 0 && (
            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Navegação
              </p>
              <div className="grid gap-1 sm:grid-cols-2">
                {navActions.map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => {
                        onNavigate(nav.id);
                        onClose();
                      }}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-white/5"
                    >
                      <Icon className="h-4 w-4 text-cyan-300" />
                      <div>
                        <p className="text-xs font-semibold text-white">{nav.label}</p>
                        <p className="text-[11px] text-slate-400">{nav.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
