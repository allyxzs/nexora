import { useEffect, useState } from 'react';
import type { StockForecast } from '@nexora/engine';
import {
  ArrowRight,
  Bell,
  Box,
  BrainCircuit,
  Building2,
  Kanban,
  LayoutDashboard,
  Search,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';

export type NavTab =
  | 'board'
  | 'dashboard'
  | 'stock'
  | 'sales'
  | 'alerts'
  | 'brain'
  | 'company';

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
    { id: 'board', label: 'Board de Riscos', desc: 'Quadro Kanban por nível de criticidade', icon: Kanban },
    { id: 'dashboard', label: 'Analytics & Spotlight', desc: 'KPIs executivos e gráficos de 14d', icon: LayoutDashboard },
    { id: 'stock', label: 'Lista de Estoque', desc: 'Matriz determinística e reposição', icon: Box },
    { id: 'alerts', label: 'Central de Alertas', desc: 'Riscos ativos priorizados', icon: Bell },
    { id: 'sales', label: 'Registrar Vendas', desc: 'Lançar vendas com previsão de impacto', icon: ShoppingCart },
    { id: 'brain', label: 'NEXORA BRAIN', desc: 'Assistente determinístico em linguagem natural', icon: BrainCircuit },
    { id: 'company', label: 'Empresa & Módulos', desc: 'Ecossistema NEXORA e planos SaaS', icon: Building2 },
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0D1322] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar SKU, navegar pelo workspace ou perguntar ao NEXORA BRAIN…"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/[0.08] p-1 text-slate-400 hover:text-white"
            aria-label="Fechar busca rápida"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] space-y-4 overflow-y-auto p-4">
          {matchingSkus.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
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
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.05]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">{item.productName}</p>
                      <p className="font-mono text-[10.5px] text-slate-400">
                        {item.sku} • {item.currentStock} un. •{' '}
                        {item.daysUntilStockout !== null
                          ? `${Math.round(item.daysUntilStockout)}d de cobertura`
                          : 'sem giro'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400">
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
              <p className="mb-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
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
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-white/[0.05]"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {navActions.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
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
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.05]"
                    >
                      <Icon className="h-4 w-4 text-sky-400" />
                      <div>
                        <p className="text-xs font-semibold text-white">{nav.label}</p>
                        <p className="text-[10.5px] text-slate-400">{nav.desc}</p>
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
