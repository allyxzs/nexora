import type { FormEvent } from 'react';
import type {
  DashboardSnapshot,
  Product,
  SaleRecord,
} from '@nexora/engine';
import {
  Activity,
  ArrowDownUp,
  Bell,
  Box,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronRight,
  Command,
  DollarSign,
  Filter,
  Kanban,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { NewProductPayload } from '../lib/client';
import { BrainSpotlight } from './BrainSpotlight';
import { BrainView, type BrainChatItem } from './BrainView';
import type { NavTab } from './CommandPalette';
import { NexoraLogo } from './NexoraLogo';
import { OperationsCharts } from './OperationsCharts';
import { RiskBoardView } from './RiskBoardView';
import { StockView } from './StockView';

interface WorkspaceShellProps {
  embedded?: boolean;
  snapshot: DashboardSnapshot;
  products: Product[];
  sales: SaleRecord[];
  source: 'API' | 'LOCAL_ENGINE';
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onToggleMode: () => void;
  onOpenPalette: () => void;
  onOpenQuickSale: (productId?: string) => void;
  onRefresh: () => Promise<void>;
  onAdjustStock: (productId: string, nextStock: number) => Promise<void>;
  onCreateProduct: (payload: NewProductPayload) => Promise<void>;
  onAckAlert: (alertId: string) => Promise<void>;
  // Alerts filter
  alertFilter: 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'ACK';
  onAlertFilterChange: (f: 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'ACK') => void;
  // Board sort
  boardSort: 'risk' | 'velocity' | 'stock';
  onToggleBoardSort: () => void;
  // Sales form
  saleProductId: string;
  onSaleProductIdChange: (id: string) => void;
  saleQty: number;
  onSaleQtyChange: (qty: number) => void;
  saleChannel: SaleRecord['channel'];
  onSaleChannelChange: (ch: SaleRecord['channel']) => void;
  onRegisterSaleForm: (e: FormEvent) => Promise<void>;
  // Brain
  chatHistory: BrainChatItem[];
  question: string;
  askingBrain: boolean;
  onQuestionChange: (v: string) => void;
  onAskBrain: (prompt?: string) => Promise<void>;
  onJumpAndAskBrain: (prompt: string) => void;
  // Company
  companyName: string;
  onCompanyNameChange: (v: string) => void;
  companySegment: string;
  onCompanySegmentChange: (v: string) => void;
  companyLeadTime: number;
  onCompanyLeadTimeChange: (v: number) => void;
  onUpdateCompany: (e: FormEvent) => Promise<void>;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function computeHealthScore(
  total: number,
  critical: number,
  warning: number,
  overstock: number
): number {
  if (total === 0) return 100;
  const penalty = critical * 16 + warning * 7 + overstock * 4;
  return Math.max(15, Math.min(100, 100 - penalty));
}

const MODULES_ROADMAP = [
  {
    name: 'NEXORA STOCK',
    phase: 'Fase 1 • MVP Ativo',
    status: 'ATIVO',
    desc: 'Velocidade ponderada de vendas, previsão determinística de ruptura e detecção de capital parado.',
  },
  {
    name: 'NEXORA BRAIN',
    phase: 'Fase 1 • MVP Ativo',
    status: 'ATIVO',
    desc: 'Interpretação proativa em linguagem natural 100% ancorada nos cálculos determinísticos.',
  },
  {
    name: 'NEXORA CLIENTS',
    phase: 'Fase 2',
    status: 'PLANEJADO',
    desc: 'Detecção de clientes inativos, compromissos não confirmados e reativação proativa.',
  },
  {
    name: 'NEXORA FINANCE',
    phase: 'Fase 3',
    status: 'PLANEJADO',
    desc: 'Monitoramento de contas a vencer, despesas incomuns e fluxo de caixa preditivo.',
  },
  {
    name: 'NEXORA GUARD',
    phase: 'Fase 4',
    status: 'PLANEJADO',
    desc: 'Registro de defeitos, falhas recorrentes e alertas preventivos de manutenção.',
  },
];

const SAAS_PLANS = [
  {
    name: 'Starter',
    price: 'R$ 59/mês',
    highlight: false,
    desc: 'Para lojas iniciando o controle proativo de ruptura.',
    features: ['Até 150 SKUs monitorados', 'Motor determinístico de estoque', 'Alertas diários no dashboard'],
  },
  {
    name: 'Pro',
    price: 'R$ 149/mês',
    highlight: true,
    desc: 'Para operações em escala com NEXORA BRAIN completo.',
    features: ['SKUs ilimitados + multi-canal', 'NEXORA BRAIN em tempo real', 'Alertas proativos + relatórios'],
  },
  {
    name: 'Business',
    price: 'R$ 349/mês',
    highlight: false,
    desc: 'Para redes multi-unidades com ecossistema completo.',
    features: ['Múltiplas lojas e permissões', 'API aberta + webhooks ERP', 'Módulos Clients, Finance & Guard'],
  },
];

export function WorkspaceShell(props: WorkspaceShellProps) {
  const {
    embedded = false,
    snapshot,
    products,
    sales,
    source,
    activeTab,
    onChangeTab,
    onToggleMode,
    onOpenPalette,
    onOpenQuickSale,
    onRefresh,
    onAdjustStock,
    onCreateProduct,
    onAckAlert,
    alertFilter,
    onAlertFilterChange,
    boardSort,
    onToggleBoardSort,
    saleProductId,
    onSaleProductIdChange,
    saleQty,
    onSaleQtyChange,
    saleChannel,
    onSaleChannelChange,
    onRegisterSaleForm,
    chatHistory,
    question,
    askingBrain,
    onQuestionChange,
    onAskBrain,
    onJumpAndAskBrain,
    companyName,
    onCompanyNameChange,
    companySegment,
    onCompanySegmentChange,
    companyLeadTime,
    onCompanyLeadTimeChange,
    onUpdateCompany,
  } = props;

  const openAlertsCount = snapshot.alerts.filter((a) => a.status === 'OPEN').length;
  const healthScore = computeHealthScore(
    snapshot.kpis.totalProducts,
    snapshot.kpis.criticalCount,
    snapshot.kpis.warningCount,
    snapshot.kpis.overstockCount
  );

  const sidebarItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof Box;
    badge?: number;
  }> = [
    { id: 'board', label: 'NEXORA STOCK', icon: Kanban },
    { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'stock', label: 'Lista de SKUs', icon: Box },
    { id: 'alerts', label: 'Alertas', icon: Bell, badge: openAlertsCount },
    { id: 'sales', label: 'Vendas', icon: ShoppingCart },
    { id: 'brain', label: 'NEXORA BRAIN', icon: BrainCircuit },
    { id: 'company', label: 'Ecossistema', icon: Building2 },
  ];

  const segmentedTabs: Array<{ id: NavTab; label: string }> = [
    { id: 'board', label: 'Board' },
    { id: 'stock', label: 'Lista' },
    { id: 'dashboard', label: 'Analytics' },
    { id: 'alerts', label: 'Alertas' },
    { id: 'brain', label: 'BRAIN' },
  ];

  const tabMeta: Record<NavTab, { crumb: string; title: string }> = {
    board: { crumb: 'Board', title: 'NEXORA STOCK — Board de Riscos' },
    dashboard: { crumb: 'Overview', title: 'Operações & Inteligência Proativa' },
    stock: { crumb: 'Lista', title: 'Matriz Determinística de Estoque' },
    alerts: { crumb: 'Alertas', title: 'Central de Alertas Priorizados' },
    sales: { crumb: 'Vendas', title: 'Registro de Vendas & Simulação' },
    brain: { crumb: 'BRAIN', title: 'Assistente NEXORA BRAIN' },
    company: { crumb: 'Empresa', title: 'Ecossistema NEXORA & Planos' },
  };

  const sortedForecasts = [...snapshot.forecasts].sort((a, b) => {
    if (boardSort === 'velocity') return b.dailyVelocity - a.dailyVelocity;
    if (boardSort === 'stock') return a.currentStock - b.currentStock;
    return (a.daysUntilStockout ?? 999) - (b.daysUntilStockout ?? 999);
  });

  const filteredAlerts = snapshot.alerts.filter((a) => {
    if (alertFilter === 'ALL') return true;
    if (alertFilter === 'ACK') return a.status === 'ACKNOWLEDGED';
    return a.severity === alertFilter;
  });

  const selectedSaleProduct = products.find((p) => p.id === saleProductId);
  const selectedSaleForecast = snapshot.forecasts.find((f) => f.productId === saleProductId);
  const projectedSaleStock = selectedSaleProduct
    ? Math.max(0, selectedSaleProduct.currentStock - saleQty)
    : 0;
  const projectedSaleDays =
    selectedSaleForecast && selectedSaleForecast.dailyVelocity > 0
      ? Math.max(0, Math.round((projectedSaleStock / selectedSaleForecast.dailyVelocity) * 10) / 10)
      : null;

  return (
    <div
      className={`flex flex-col lg:flex-row ${
        embedded
          ? 'nx-window-frame overflow-hidden rounded-[20px]'
          : 'min-h-screen bg-[#0D1322]'
      }`}
    >
      {/* Compact Left Sidebar — exact reference layout */}
      <aside
        className={`flex flex-col justify-between border-b border-white/[0.06] bg-[#0A0F1D] px-3.5 py-4 lg:w-[216px] lg:shrink-0 lg:border-b-0 lg:border-r ${
          embedded ? '' : 'lg:sticky lg:top-0 lg:h-screen'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-1.5">
            <button
              type="button"
              onClick={onToggleMode}
              className="text-left transition hover:opacity-90"
              title={embedded ? 'Abrir workspace em tela cheia' : 'Voltar para a página inicial'}
            >
              <NexoraLogo size="sm" />
            </button>
            <span className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400">
              v0.1
            </span>
          </div>

          {/* Integrated compact Search input pill */}
          <button
            type="button"
            onClick={onOpenPalette}
            className="mt-4 flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-[#111829] px-2.5 py-1.5 text-xs text-slate-400 transition hover:border-sky-400/35 hover:text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <span>Buscar…</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          {/* Clean vertical flat nav */}
          <nav className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`flex shrink-0 items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition ${
                    active
                      ? 'bg-[#1A2236] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        active ? 'text-sky-400' : 'text-slate-500'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-2 rounded-full bg-rose-500/90 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Compact Health & Store Pill */}
        <div className="mt-5 hidden space-y-2.5 lg:block">
          <div className="rounded-xl border border-white/[0.06] bg-[#111829] p-3">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-medium text-slate-400">Saúde Operacional</span>
              <span
                className={`font-mono font-bold ${
                  healthScore >= 75
                    ? 'text-emerald-400'
                    : healthScore >= 50
                      ? 'text-amber-300'
                      : 'text-rose-400'
                }`}
              >
                {healthScore}/100
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  healthScore >= 75
                    ? 'bg-emerald-400'
                    : healthScore >= 50
                      ? 'bg-gradient-to-r from-amber-400 to-sky-400'
                      : 'bg-gradient-to-r from-rose-500 to-amber-400'
                }`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
            <p className="mt-1.5 truncate text-[10px] text-slate-500">
              {snapshot.kpis.criticalCount > 0
                ? `${snapshot.kpis.criticalCount} ruptura(s) iminente(s)`
                : 'Operação protegida'}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#111829]/80 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold text-white">
                {snapshot.company.name}
              </p>
              <p className="flex items-center gap-1.5 font-mono text-[9.5px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                {source === 'API' ? 'API Online' : 'Local Engine'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeTab('company')}
              className="rounded-md p-1 text-slate-500 hover:bg-white/[0.06] hover:text-slate-200"
              aria-label="Configurações da empresa"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Dark-Navy Workspace Canvas */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#0D1322]">
        {/* Top Breadcrumb Bar — exact reference chrome */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="hidden text-slate-500 sm:inline">Operações</span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-slate-600 sm:inline" />
            <span className="text-slate-400">{snapshot.company.name}</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
            <span className="rounded-md border border-white/[0.08] bg-[#1A2236] px-2 py-0.5 text-[11px] font-medium text-white">
              {tabMeta[activeTab].crumb}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Compact live status chips */}
            <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.07] bg-[#131A2C] px-2.5 py-1 text-[11px] md:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              <span className="font-mono text-slate-300">
                {snapshot.kpis.criticalCount} críticos
              </span>
              <span className="text-slate-600">•</span>
              <span className="font-mono text-amber-300">
                {formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenQuickSale(snapshot.spotlightForecast?.productId ?? products[0]?.id)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-[#182238] px-2.5 py-1.5 text-[11.5px] font-medium text-white transition hover:border-sky-400/40 hover:bg-[#1E2B45]"
            >
              <Plus className="h-3.5 w-3.5 text-sky-400" />
              Venda Rápida
            </button>

            <button
              type="button"
              onClick={() => onChangeTab('alerts')}
              className="relative rounded-lg border border-white/[0.07] bg-[#131A2C] p-1.5 text-slate-400 transition hover:text-white"
              aria-label="Abrir alertas"
            >
              <Bell className="h-3.5 w-3.5" />
              {openAlertsCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleMode}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#131A2C] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-sky-400/40 hover:text-white"
              title={embedded ? 'Abrir em tela cheia' : 'Ver página de apresentação'}
            >
              {embedded ? (
                <>
                  <Maximize2 className="h-3 w-3 text-sky-400" />
                  <span className="hidden sm:inline">Tela cheia</span>
                </>
              ) : (
                <>
                  <Minimize2 className="h-3 w-3 text-sky-400" />
                  <span className="hidden sm:inline">Apresentação</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Main Section Header + Segmented View Bar (exact reference layout!) */}
        <div className={`flex-1 ${embedded ? 'p-4 lg:p-5' : 'p-5 lg:p-7'}`}>
          <div className="mb-4">
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              {tabMeta[activeTab].title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
              {/* Left: Segmented View Switcher + Quick Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-white/[0.07] bg-[#090E1B] p-0.5 text-xs">
                  {segmentedTabs.map((t) => {
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onChangeTab(t.id)}
                        className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition ${
                          active
                            ? 'bg-[#1A243A] text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => void onRefresh()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#131A2C] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-300 transition hover:border-white/[0.15] hover:text-white"
                >
                  <RefreshCw className="h-3 w-3 text-slate-400" />
                  Recalcular
                </button>
              </div>

              {/* Right: Filter & Sort Pills (matches reference right controls) */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeTab('stock')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#131A2C] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-300 transition hover:border-white/[0.15] hover:text-white"
                >
                  <Filter className="h-3 w-3 text-slate-400" />
                  Filtrar
                </button>
                <button
                  type="button"
                  onClick={onToggleBoardSort}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#131A2C] px-2.5 py-1.5 text-[11.5px] font-medium text-slate-300 transition hover:border-white/[0.15] hover:text-white"
                >
                  <ArrowDownUp className="h-3 w-3 text-slate-400" />
                  {boardSort === 'risk'
                    ? 'Ordenar: Risco'
                    : boardSort === 'velocity'
                      ? 'Ordenar: Giro'
                      : 'Ordenar: Saldo'}
                </button>
              </div>
            </div>
          </div>

          {/* TAB: BOARD (Signature 5-column Risk Kanban) */}
          {activeTab === 'board' && (
            <div className="animate-fade-up space-y-4">
              <RiskBoardView
                forecasts={sortedForecasts}
                compact={embedded}
                onAdjustStock={onAdjustStock}
                onQuickSale={(id) => onOpenQuickSale(id)}
                onAskBrain={onJumpAndAskBrain}
              />

              {!embedded && snapshot.spotlightForecast && (
                <BrainSpotlight
                  forecast={snapshot.spotlightForecast}
                  onExploreStock={() => onChangeTab('stock')}
                  onAskBrain={onJumpAndAskBrain}
                  onQuickReplenish={(id, next) => void onAdjustStock(id, next)}
                />
              )}
            </div>
          )}

          {/* TAB: ANALYTICS / DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="animate-fade-up space-y-4">
              {/* Executive KPI Strip */}
              <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="nx-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>SKUs em Risco Crítico</span>
                    <Activity className="h-4 w-4 text-rose-400" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-bold tabular-nums text-white">
                      {snapshot.kpis.criticalCount}
                    </span>
                    <span className="rounded bg-amber-400/15 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-amber-300">
                      +{snapshot.kpis.warningCount} atenção
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    De {snapshot.kpis.totalProducts} produtos monitorados
                  </p>
                </div>

                <div className="nx-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Receita em Risco (14d)</span>
                    <TrendingUp className="h-4 w-4 text-amber-300" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-300">
                    {formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Perda evitável com reposição antecipada
                  </p>
                </div>

                <div className="nx-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Receita (Últimos 14d)</span>
                    <DollarSign className="h-4 w-4 text-sky-400" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {formatBRL(snapshot.kpis.revenueLast14Days)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    <span className="font-mono text-sky-300">
                      {snapshot.kpis.unitsSoldLast14Days}
                    </span>{' '}
                    unidades vendidas no período
                  </p>
                </div>

                <div className="nx-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Plano de Reposição</span>
                    <Package className="h-4 w-4 text-emerald-400" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                    {formatBRL(snapshot.kpis.totalRecommendedReorderCost)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {snapshot.kpis.totalUnitsInStock} un. atuais (
                    {formatBRL(snapshot.kpis.inventoryValueAtCost)})
                  </p>
                </div>
              </section>

              <BrainSpotlight
                forecast={snapshot.spotlightForecast}
                onExploreStock={() => onChangeTab('stock')}
                onAskBrain={onJumpAndAskBrain}
                onQuickReplenish={(id, next) => void onAdjustStock(id, next)}
              />

              <OperationsCharts
                salesSeries={snapshot.salesSeries}
                forecasts={snapshot.forecasts}
              />
            </div>
          )}

          {/* TAB: STOCK MATRIX */}
          {activeTab === 'stock' && (
            <StockView
              forecasts={sortedForecasts}
              onAdjustStock={onAdjustStock}
              onCreateProduct={onCreateProduct}
            />
          )}

          {/* TAB: ALERTS */}
          {activeTab === 'alerts' && (
            <div className="animate-fade-up space-y-4">
              <div className="nx-panel flex flex-wrap items-center justify-between gap-2.5 rounded-xl p-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: 'ALL', label: 'Todos' },
                      { key: 'CRITICAL', label: 'Críticos' },
                      { key: 'WARNING', label: 'Atenção' },
                      { key: 'INFO', label: 'Excesso / Info' },
                      { key: 'ACK', label: 'Cientes' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => onAlertFilterChange(tab.key)}
                      className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                        alertFilter === tab.key
                          ? 'border-sky-400/35 bg-[#1A243A] text-white'
                          : 'border-white/[0.06] bg-[#0B101D] text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {filteredAlerts.length} alerta(s)
                </span>
              </div>

              <div className="space-y-3">
                {filteredAlerts.map((alert) => {
                  const targetForecast = snapshot.forecasts.find(
                    (f) => f.productId === alert.productId
                  );
                  return (
                    <div
                      key={alert.id}
                      className="nx-panel rounded-xl p-4"
                    >
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                alert.severity === 'CRITICAL'
                                  ? 'bg-rose-500'
                                  : alert.severity === 'WARNING'
                                    ? 'bg-amber-400'
                                    : 'bg-violet-400'
                              }`}
                            />
                            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-sky-400">
                              NEXORA {alert.module}
                            </span>
                            <span className="font-mono text-[10.5px] text-slate-400">
                              • {alert.severity}
                            </span>
                          </div>

                          <h3 className="mt-1.5 text-sm font-bold text-white">
                            {alert.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-300">{alert.summary}</p>

                          <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                            {alert.metrics.currentStock !== undefined && (
                              <span className="rounded-md border border-white/[0.07] bg-[#0B101D] px-2 py-0.5 text-slate-300">
                                Saldo: {alert.metrics.currentStock} un.
                              </span>
                            )}
                            {alert.metrics.daysUntilStockout !== null &&
                              alert.metrics.daysUntilStockout !== undefined && (
                                <span className="rounded-md border border-rose-500/25 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                                  Duração: {Math.round(alert.metrics.daysUntilStockout)}d
                                </span>
                              )}
                            {alert.metrics.recommendedOrderQty !== undefined &&
                              alert.metrics.recommendedOrderQty > 0 && (
                                <span className="rounded-md border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 text-sky-300">
                                  Pedido: +{alert.metrics.recommendedOrderQty} un.
                                </span>
                              )}
                          </div>

                          <p className="mt-2.5 text-xs text-sky-300/90">
                            Ação sugerida: {alert.recommendedAction}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {targetForecast && targetForecast.recommendedOrderQty > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                void onAdjustStock(
                                  targetForecast.productId,
                                  targetForecast.currentStock +
                                    targetForecast.recommendedOrderQty
                                )
                              }
                              className="nx-btn-cobalt inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                            >
                              <PackageCheck className="h-3.5 w-3.5" />
                              Repor +{targetForecast.recommendedOrderQty} un.
                            </button>
                          )}

                          {alert.status === 'OPEN' ? (
                            <button
                              type="button"
                              onClick={() => void onAckAlert(alert.id)}
                              className="rounded-lg border border-white/[0.1] bg-[#0B101D] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
                            >
                              Marcar ciente
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Ciente
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: SALES */}
          {activeTab === 'sales' && (
            <div className="animate-fade-up grid gap-4 lg:grid-cols-12">
              <form
                onSubmit={(e) => void onRegisterSaleForm(e)}
                className="nx-panel rounded-2xl p-5 lg:col-span-5"
              >
                <h2 className="text-sm font-bold text-white">Registrar Nova Venda</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Simule o impacto no saldo e na cobertura antes de confirmar.
                </p>

                <div className="mt-4 space-y-3.5">
                  <label className="block text-xs font-medium text-slate-300">
                    Produto
                    <select
                      value={saleProductId}
                      onChange={(e) => onSaleProductIdChange(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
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
                        value={saleQty}
                        onChange={(e) => onSaleQtyChange(Math.max(1, Number(e.target.value)))}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-xs text-white outline-none focus:border-sky-400"
                      />
                    </label>

                    <label className="block text-xs font-medium text-slate-300">
                      Canal
                      <select
                        value={saleChannel}
                        onChange={(e) =>
                          onSaleChannelChange(e.target.value as SaleRecord['channel'])
                        }
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                      >
                        <option value="BALCAO">Balcão</option>
                        <option value="WHATSAPP">WhatsApp</option>
                        <option value="ECOMMERCE">E-commerce</option>
                        <option value="MARKETPLACE">Marketplace</option>
                      </select>
                    </label>
                  </div>

                  {selectedSaleProduct && selectedSaleForecast && (
                    <div className="rounded-xl border border-sky-400/20 bg-[#090E1B] p-3.5 text-xs">
                      <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-sky-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        Previsão de Impacto
                      </p>
                      <div className="mt-2 flex justify-between text-slate-400">
                        <span>Saldo projetado:</span>
                        <span className="font-mono font-semibold text-white">
                          {selectedSaleProduct.currentStock} → {projectedSaleStock} un.
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between text-slate-400">
                        <span>Nova cobertura:</span>
                        <span className="font-mono font-semibold text-amber-300">
                          {projectedSaleDays !== null ? `${projectedSaleDays} dias` : '—'}
                        </span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-white/[0.06] pt-2">
                        <span className="text-slate-400">Total:</span>
                        <span className="font-mono font-bold text-sky-300">
                          {formatBRL(selectedSaleProduct.unitPrice * saleQty)}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="nx-btn-cobalt w-full rounded-xl px-4 py-2.5 text-xs font-semibold"
                  >
                    Confirmar Venda e Recalcular
                  </button>
                </div>
              </form>

              <div className="nx-panel rounded-2xl p-5 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">Histórico Recente</h2>
                  <span className="font-mono text-[11px] text-slate-400">
                    {sales.length} registros
                  </span>
                </div>
                <div className="mt-3.5 space-y-2">
                  {sales.slice(0, 10).map((sale) => {
                    const product = products.find((p) => p.id === sale.productId);
                    return (
                      <div
                        key={sale.id}
                        className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B101D] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {product?.name ?? sale.productId}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {new Date(sale.soldAt).toLocaleString('pt-BR')} • {sale.channel}
                          </p>
                        </div>
                        <div className="text-right font-mono">
                          <p className="font-semibold text-sky-300">
                            {formatBRL(sale.totalAmount)}
                          </p>
                          <p className="text-[11px] text-slate-400">{sale.quantity} un.</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: BRAIN */}
          {activeTab === 'brain' && (
            <BrainView
              snapshot={snapshot}
              chatHistory={chatHistory}
              question={question}
              asking={askingBrain}
              onQuestionChange={onQuestionChange}
              onAsk={onAskBrain}
            />
          )}

          {/* TAB: COMPANY & ECOSYSTEM */}
          {activeTab === 'company' && (
            <div className="animate-fade-up space-y-5">
              <div className="grid gap-4 lg:grid-cols-12">
                <form
                  onSubmit={(e) => void onUpdateCompany(e)}
                  className="nx-panel rounded-2xl p-5 lg:col-span-5"
                >
                  <h2 className="text-sm font-bold text-white">Perfil da Empresa</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Parâmetros operacionais aplicados pelo motor determinístico.
                  </p>
                  <div className="mt-4 space-y-3">
                    <label className="block text-xs text-slate-300">
                      Nome da Empresa
                      <input
                        value={companyName}
                        onChange={(e) => onCompanyNameChange(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </label>
                    <label className="block text-xs text-slate-300">
                      Segmento
                      <input
                        value={companySegment}
                        onChange={(e) => onCompanySegmentChange(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                      />
                    </label>
                    <label className="block text-xs text-slate-300">
                      Lead time padrão (dias)
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={companyLeadTime}
                        onChange={(e) => onCompanyLeadTimeChange(Number(e.target.value))}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#090E1B] px-3 py-2 font-mono text-xs text-white outline-none focus:border-sky-400"
                      />
                    </label>
                    <button
                      type="submit"
                      className="nx-btn-cobalt rounded-xl px-4 py-2 text-xs font-semibold"
                    >
                      Salvar Configurações
                    </button>
                  </div>
                </form>

                <div className="nx-panel rounded-2xl p-5 lg:col-span-7">
                  <h2 className="text-sm font-bold text-white">Ecossistema de Módulos</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Evolução modular da plataforma de inteligência proativa.
                  </p>
                  <div className="mt-3.5 space-y-2.5">
                    {MODULES_ROADMAP.map((mod) => (
                      <div
                        key={mod.name}
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0B101D] p-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{mod.name}</span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {mod.phase}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{mod.desc}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            mod.status === 'ATIVO'
                              ? 'border border-sky-400/30 bg-sky-500/12 text-sky-300'
                              : 'border border-white/[0.08] bg-white/[0.03] text-slate-400'
                          }`}
                        >
                          {mod.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {SAAS_PLANS.map((plan) => (
                  <div
                    key={plan.name}
                    className={`rounded-2xl p-5 ${
                      plan.highlight
                        ? 'border border-sky-400/35 bg-[#121D34]'
                        : 'nx-panel'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">{plan.name}</h3>
                      {plan.highlight && (
                        <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                          Recomendado
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-mono text-xl font-bold text-white">
                      {plan.price}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{plan.desc}</p>
                    <ul className="mt-3.5 space-y-1.5 text-xs text-slate-300">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
