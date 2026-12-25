import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { AlertSeverity, SaleRecord } from '@nexora/engine';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  Bell,
  Box,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Command,
  DollarSign,
  LayoutDashboard,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { BrainSpotlight } from './components/BrainSpotlight';
import { BrainView, type BrainChatItem } from './components/BrainView';
import { CommandPalette, type NavTab } from './components/CommandPalette';
import { NexoraLogo } from './components/NexoraLogo';
import { OperationsCharts } from './components/OperationsCharts';
import { QuickSaleDrawer } from './components/QuickSaleDrawer';
import { StockView } from './components/StockView';
import {
  acknowledgeAlert,
  adjustProductStock,
  askBrain,
  createProduct,
  loadOperationalState,
  registerSale,
  updateCompanyProfile,
  type DataModeState,
  type NewProductPayload,
} from './lib/client';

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
  const penalty = critical * 22 + warning * 10 + overstock * 6;
  return Math.max(18, Math.min(100, 100 - Math.round((penalty / (total * 22)) * 82)));
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [state, setState] = useState<DataModeState | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Overlays
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickSaleOpen, setQuickSaleOpen] = useState(false);
  const [quickSaleProductId, setQuickSaleProductId] = useState<string | undefined>();

  // Sales tab form
  const [saleProductId, setSaleProductId] = useState('');
  const [saleQty, setSaleQty] = useState(1);
  const [saleChannel, setSaleChannel] = useState<SaleRecord['channel']>('BALCAO');

  // Alerts filter
  const [alertFilter, setAlertFilter] = useState<'ALL' | AlertSeverity | 'ACK'>('ALL');

  // Company form
  const [companyName, setCompanyName] = useState('');
  const [companySegment, setCompanySegment] = useState('');
  const [companyLeadTime, setCompanyLeadTime] = useState(5);

  // NEXORA BRAIN chat
  const [question, setQuestion] = useState('');
  const [askingBrain, setAskingBrain] = useState(false);
  const [chatHistory, setChatHistory] = useState<BrainChatItem[]>([
    {
      id: 'welcome',
      role: 'brain',
      text: 'Olá! Sou o NEXORA BRAIN. Todas as minhas análises partem exclusivamente do motor determinístico de estoque e vendas em tempo real. Pergunte sobre rupturas críticas, plano de compras, giro ou excesso de estoque.',
    },
  ]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await loadOperationalState();
      setState(next);
      setCompanyName(next.snapshot.company.name);
      setCompanySegment(next.snapshot.company.segment);
      setCompanyLeadTime(next.snapshot.company.defaultLeadTimeDays);
      if (!saleProductId && next.products.length > 0) {
        setSaleProductId(next.products[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [saleProductId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setQuickSaleOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3800);
  };

  const handleCreateProduct = async (payload: NewProductPayload) => {
    if (!state) return;
    try {
      await createProduct(payload, state.source);
      await refresh();
      notify(`SKU ${payload.sku.toUpperCase()} cadastrado e em monitoramento ativo.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao cadastrar produto.');
    }
  };

  const handleAdjustStock = async (productId: string, nextStock: number) => {
    if (!state) return;
    try {
      await adjustProductStock(productId, nextStock, state.source);
      await refresh();
      notify('Saldo atualizado e previsões recalculadas em tempo real.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar estoque.');
    }
  };

  const handleRegisterSalePayload = async (payload: {
    productId: string;
    quantity: number;
    channel: SaleRecord['channel'];
  }) => {
    if (!state) return;
    try {
      await registerSale(payload, state.source);
      await refresh();
      notify('Venda registrada! Velocidade, cobertura e alertas recalculados.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao registrar venda.');
    }
  };

  const handleRegisterSaleForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!saleProductId) return;
    await handleRegisterSalePayload({
      productId: saleProductId,
      quantity: Number(saleQty),
      channel: saleChannel,
    });
    setSaleQty(1);
  };

  const handleAckAlert = async (alertId: string) => {
    if (!state) return;
    await acknowledgeAlert(alertId, state.source);
    await refresh();
    notify('Alerta marcado como ciente.');
  };

  const handleUpdateCompany = async (e: FormEvent) => {
    e.preventDefault();
    if (!state) return;
    await updateCompanyProfile(
      {
        name: companyName,
        segment: companySegment,
        defaultLeadTimeDays: Number(companyLeadTime),
      },
      state.source
    );
    await refresh();
    notify('Configurações da empresa salvas.');
  };

  const handleAskBrain = async (promptText?: string) => {
    if (!state) return;
    const text = (promptText ?? question).trim();
    if (!text) return;

    setAskingBrain(true);
    setQuestion('');
    setChatHistory((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text },
    ]);

    try {
      const response = await askBrain(text, state.snapshot, state.source);
      setChatHistory((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'brain',
          text: response.answer,
          meta: response,
        },
      ]);
    } finally {
      setAskingBrain(false);
    }
  };

  const jumpAndAskBrain = (prompt: string) => {
    setActiveTab('brain');
    void handleAskBrain(prompt);
  };

  if (loading && !state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050E1D] text-slate-200">
        <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/25 bg-[#0B1C34] px-5 py-3.5">
          <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
          <span className="text-sm font-medium tracking-wide">Inicializando NEXORA…</span>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const { snapshot, products, sales, source } = state;
  const openAlertsCount = snapshot.alerts.filter((a) => a.status === 'OPEN').length;
  const healthScore = computeHealthScore(
    snapshot.kpis.totalProducts,
    snapshot.kpis.criticalCount,
    snapshot.kpis.warningCount,
    snapshot.kpis.overstockCount
  );

  const navItems: Array<{
    id: NavTab;
    label: string;
    subtitle: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    {
      id: 'dashboard',
      label: 'Operações',
      subtitle: 'Monitoramento proativo, previsão de rupturas e proteção de receita',
      icon: LayoutDashboard,
    },
    {
      id: 'stock',
      label: 'NEXORA STOCK',
      subtitle: 'Matriz determinística de estoque, velocidade ponderada e reposição ideal',
      icon: Box,
    },
    {
      id: 'sales',
      label: 'Registrar Vendas',
      subtitle: 'Baixa imediata com simulação preditiva antes da confirmação',
      icon: ShoppingCart,
    },
    {
      id: 'alerts',
      label: 'Central de Alertas',
      subtitle: 'Riscos priorizados automaticamente por criticidade operacional',
      icon: Bell,
      badge: openAlertsCount,
    },
    {
      id: 'brain',
      label: 'NEXORA BRAIN',
      subtitle: 'Assistente inteligente ancorado 100% nos cálculos do motor',
      icon: BrainCircuit,
    },
    {
      id: 'company',
      label: 'Empresa & Módulos',
      subtitle: 'Parâmetros da empresa, ecossistema NEXORA e planos SaaS',
      icon: Building2,
    },
  ];

  const currentNav = navItems.find((i) => i.id === activeTab) ?? navItems[0];

  // Sales tab preview calculation
  const selectedSaleProduct = products.find((p) => p.id === saleProductId);
  const selectedSaleForecast = snapshot.forecasts.find((f) => f.productId === saleProductId);
  const projectedSaleStock = selectedSaleProduct
    ? Math.max(0, selectedSaleProduct.currentStock - saleQty)
    : 0;
  const projectedSaleDays =
    selectedSaleForecast && selectedSaleForecast.dailyVelocity > 0
      ? Math.max(0, Math.round((projectedSaleStock / selectedSaleForecast.dailyVelocity) * 10) / 10)
      : null;

  const filteredAlerts = snapshot.alerts.filter((a) => {
    if (alertFilter === 'ALL') return true;
    if (alertFilter === 'ACK') return a.status === 'ACKNOWLEDGED';
    return a.severity === alertFilter;
  });

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="flex flex-col justify-between border-b border-white/[0.08] bg-[#061123]/95 px-5 py-5 backdrop-blur-xl lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div>
          <NexoraLogo />

          <nav className="mt-7 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`group relative flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'border border-cyan-400/35 bg-gradient-to-r from-cyan-400/18 to-cyan-400/5 text-white shadow-[0_0_24px_rgba(0,229,255,0.1)]'
                      : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 hidden h-5 w-1 -translate-y-1/2 rounded-r-full bg-cyan-400 lg:block" />
                  )}
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 transition ${
                        active ? 'text-cyan-300' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-[0_0_12px_rgba(244,63,94,0.45)]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Operational Health & Company Card */}
        <div className="mt-6 hidden space-y-3 lg:block">
          <div className="rounded-2xl border border-white/[0.08] bg-[#050E1D]/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Saúde Operacional
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  healthScore >= 75
                    ? 'text-teal-300'
                    : healthScore >= 50
                      ? 'text-amber-300'
                      : 'text-rose-300'
                }`}
              >
                {healthScore}/100
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  healthScore >= 75
                    ? 'bg-gradient-to-r from-cyan-400 to-teal-300'
                    : healthScore >= 50
                      ? 'bg-gradient-to-r from-amber-400 to-cyan-400'
                      : 'bg-gradient-to-r from-rose-500 to-amber-400'
                }`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              {snapshot.kpis.criticalCount > 0
                ? `${snapshot.kpis.criticalCount} ruptura(s) iminente(s) detectada(s).`
                : 'Operação protegida sem riscos críticos.'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#050E1D]/80 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              Empresa Ativa
            </p>
            <p className="mt-1 text-sm font-bold text-white">{snapshot.company.name}</p>
            <p className="text-xs text-slate-400">{snapshot.company.segment}</p>
            <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-slate-400">
              <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00E5FF]" />
              {source === 'API' ? 'API Node.js Online' : 'Motor Local Ativo'}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 px-5 py-6 lg:px-8 lg:py-7">
        {/* Top Command Bar */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {currentNav.label}
              </h1>
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-300 sm:inline-flex">
                {snapshot.company.name}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {currentNav.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0B1C34]/90 px-3.5 py-2 text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden sm:inline">Buscar SKU ou ação…</span>
              <kbd className="inline-flex items-center gap-0.5 rounded-md border border-white/15 bg-[#050E1D] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuickSaleProductId(snapshot.spotlightForecast?.productId ?? products[0]?.id);
                setQuickSaleOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-[#050E1D] shadow-[0_0_20px_rgba(0,229,255,0.25)] transition hover:bg-cyan-300"
            >
              <Plus className="h-3.5 w-3.5" />
              Venda Rápida
            </button>

            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-[#0B1C34]/90 p-2 text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
              title="Recalcular previsões"
              aria-label="Recalcular previsões"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Feedback Toasts */}
        {feedback && (
          <div className="animate-fade-up mb-5 flex items-center gap-2.5 rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-3 text-sm font-medium text-teal-100">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
            {feedback}
          </div>
        )}

        {errorMsg && (
          <div className="animate-fade-up mb-5 flex items-center gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-100">
            <AlertOctagon className="h-4 w-4 shrink-0 text-rose-300" />
            {errorMsg}
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="animate-fade-up space-y-6">
            {/* KPI Strip */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="nexora-card nexora-card-hover relative overflow-hidden rounded-2xl p-5">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-rose-500/80 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    SKUs em Risco Crítico
                  </span>
                  <span className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300">
                    <AlertOctagon className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <p className="font-mono text-3xl font-extrabold tabular-nums text-white">
                    {snapshot.kpis.criticalCount}
                  </p>
                  <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                    +{snapshot.kpis.warningCount} atenção
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  De {snapshot.kpis.totalProducts} produtos monitorados
                </p>
              </div>

              <div className="nexora-card nexora-card-hover relative overflow-hidden rounded-2xl p-5">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-amber-400/80 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    Receita em Risco (14d)
                  </span>
                  <span className="rounded-lg bg-amber-400/15 p-1.5 text-amber-300">
                    <Activity className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-amber-200 xl:text-[26px]">
                  {formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  Perda evitável com reposição antecipada
                </p>
              </div>

              <div className="nexora-card nexora-card-hover relative overflow-hidden rounded-2xl p-5">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-400/90 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    Receita (Últimos 14d)
                  </span>
                  <span className="rounded-lg bg-cyan-400/15 p-1.5 text-cyan-300">
                    <DollarSign className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-white xl:text-[26px]">
                  {formatBRL(snapshot.kpis.revenueLast14Days)}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  <span className="font-mono text-cyan-300">
                    {snapshot.kpis.unitsSoldLast14Days}
                  </span>{' '}
                  unidades vendidas no período
                </p>
              </div>

              <div className="nexora-card nexora-card-hover relative overflow-hidden rounded-2xl p-5">
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-teal-400/80 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    Plano de Reposição
                  </span>
                  <span className="rounded-lg bg-teal-400/15 p-1.5 text-teal-300">
                    <Box className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-white xl:text-[26px]">
                  {formatBRL(snapshot.kpis.totalRecommendedReorderCost)}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  <span className="font-mono text-slate-200">
                    {snapshot.kpis.totalUnitsInStock}
                  </span>{' '}
                  un. atuais ({formatBRL(snapshot.kpis.inventoryValueAtCost)})
                </p>
              </div>
            </div>

            {/* Signature NEXORA BRAIN Spotlight */}
            <BrainSpotlight
              forecast={snapshot.spotlightForecast}
              onExploreStock={() => setActiveTab('stock')}
              onAskBrain={jumpAndAskBrain}
              onQuickReplenish={(id, nextStock) => void handleAdjustStock(id, nextStock)}
            />

            {/* Analytics Pair */}
            <OperationsCharts
              salesSeries={snapshot.salesSeries}
              forecasts={snapshot.forecasts}
            />

            {/* Live Proactive Alert Strip */}
            <div className="nexora-card rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Radar de Alertas Proativos
                  </h3>
                  <p className="text-xs text-slate-400">
                    Sinais priorizados pelo motor determinístico
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('alerts')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  Ver central ({snapshot.alerts.length})
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {snapshot.alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 ${
                      alert.severity === 'CRITICAL'
                        ? 'border-rose-400/30 bg-rose-500/[0.07]'
                        : alert.severity === 'WARNING'
                          ? 'border-amber-400/25 bg-amber-500/[0.07]'
                          : 'border-violet-400/25 bg-violet-500/[0.07]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-cyan-300">
                          {alert.module}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-300">
                          • {alert.severity}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-white">
                        {alert.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-300">
                        {alert.recommendedAction}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NEXORA STOCK */}
        {activeTab === 'stock' && (
          <StockView
            forecasts={snapshot.forecasts}
            onAdjustStock={handleAdjustStock}
            onCreateProduct={handleCreateProduct}
          />
        )}

        {/* TAB 3: SALES */}
        {activeTab === 'sales' && (
          <div className="animate-fade-up grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleRegisterSaleForm(e)}
              className="nexora-card rounded-2xl p-6 lg:col-span-5"
            >
              <h2 className="text-base font-bold text-white">Registrar Nova Venda</h2>
              <p className="mt-1 text-xs text-slate-400">
                Simule o impacto no saldo e nos dias de cobertura antes de confirmar.
              </p>

              <div className="mt-5 space-y-4">
                <label className="block text-xs font-medium text-slate-300">
                  Produto
                  <select
                    value={saleProductId}
                    onChange={(e) => setSaleProductId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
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
                      onChange={(e) => setSaleQty(Math.max(1, Number(e.target.value)))}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </label>

                  <label className="block text-xs font-medium text-slate-300">
                    Canal
                    <select
                      value={saleChannel}
                      onChange={(e) =>
                        setSaleChannel(e.target.value as SaleRecord['channel'])
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                    >
                      <option value="BALCAO">Balcão</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="ECOMMERCE">E-commerce</option>
                      <option value="MARKETPLACE">Marketplace</option>
                    </select>
                  </label>
                </div>

                {selectedSaleProduct && selectedSaleForecast && (
                  <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/[0.07] p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Previsão de Impacto
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-slate-300">
                      <span>Estoque após venda:</span>
                      <span className="font-mono font-bold text-white">
                        {selectedSaleProduct.currentStock} → {projectedSaleStock} un.
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-300">
                      <span>Nova cobertura estimada:</span>
                      <span className="font-mono font-bold text-amber-300">
                        {projectedSaleDays !== null ? `${projectedSaleDays} dias` : '—'}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                      <span className="text-slate-400">Total da venda:</span>
                      <span className="font-mono font-bold text-cyan-300">
                        {formatBRL(selectedSaleProduct.unitPrice * saleQty)}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-[#050E1D] shadow-[0_0_24px_rgba(0,229,255,0.25)] transition hover:bg-cyan-300"
                >
                  Confirmar Venda e Recalcular
                </button>
              </div>
            </form>

            <div className="nexora-card rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Histórico Recente</h2>
                <span className="font-mono text-xs text-slate-400">
                  Últimos {Math.min(12, sales.length)} registros
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {sales.slice(0, 12).map((sale) => {
                  const prod = products.find((p) => p.id === sale.productId);
                  return (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#050E1D]/70 px-4 py-3 text-sm transition hover:border-cyan-400/25"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {prod?.name ?? sale.productId}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                            {sale.channel}
                          </span>
                          <span>{new Date(sale.soldAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-cyan-300">
                          {formatBRL(sale.totalAmount)}
                        </p>
                        <p className="font-mono text-xs text-slate-400">
                          {sale.quantity} un.
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ALERTS */}
        {activeTab === 'alerts' && (
          <div className="animate-fade-up space-y-5">
            <div className="nexora-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div className="flex flex-wrap gap-2">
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
                    onClick={() => setAlertFilter(tab.key)}
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                      alertFilter === tab.key
                        ? 'border-cyan-400/45 bg-cyan-400/15 text-cyan-200'
                        : 'border-white/10 bg-[#050E1D]/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-slate-400">
                {filteredAlerts.length} alerta(s) exibido(s)
              </span>
            </div>

            <div className="space-y-4">
              {filteredAlerts.map((alert) => {
                const targetForecast = snapshot.forecasts.find(
                  (f) => f.productId === alert.productId
                );
                return (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-5 transition ${
                      alert.severity === 'CRITICAL'
                        ? 'border-rose-400/35 bg-gradient-to-r from-rose-500/12 to-[#081529]'
                        : alert.severity === 'WARNING'
                          ? 'border-amber-400/30 bg-gradient-to-r from-amber-500/10 to-[#081529]'
                          : 'border-violet-400/30 bg-gradient-to-r from-violet-500/10 to-[#081529]'
                    }`}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-cyan-400/30 bg-[#050E1D]/80 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                            NEXORA {alert.module}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-slate-300">
                            {alert.severity}
                          </span>
                        </div>

                        <h3 className="mt-2 text-base font-bold text-white">
                          {alert.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-200">{alert.summary}</p>

                        <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs">
                          {alert.metrics.currentStock !== undefined && (
                            <span className="rounded-lg border border-white/10 bg-[#050E1D]/70 px-2.5 py-1 text-slate-200">
                              Saldo: {alert.metrics.currentStock} un.
                            </span>
                          )}
                          {alert.metrics.daysUntilStockout !== null &&
                            alert.metrics.daysUntilStockout !== undefined && (
                              <span className="rounded-lg border border-white/10 bg-[#050E1D]/70 px-2.5 py-1 text-rose-200">
                                Duração: {Math.round(alert.metrics.daysUntilStockout)}d
                              </span>
                            )}
                          {alert.metrics.recommendedOrderQty !== undefined &&
                            alert.metrics.recommendedOrderQty > 0 && (
                              <span className="rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-cyan-200">
                                Pedido: +{alert.metrics.recommendedOrderQty} un.
                              </span>
                            )}
                        </div>

                        <p className="mt-3 text-xs font-medium text-cyan-200">
                          Ação sugerida: {alert.recommendedAction}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {targetForecast && targetForecast.recommendedOrderQty > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleAdjustStock(
                                targetForecast.productId,
                                targetForecast.currentStock +
                                  targetForecast.recommendedOrderQty
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-[#050E1D] hover:bg-cyan-300"
                          >
                            <PackageCheck className="h-3.5 w-3.5" />
                            Repor +{targetForecast.recommendedOrderQty} un.
                          </button>
                        )}

                        {alert.status === 'OPEN' ? (
                          <button
                            type="button"
                            onClick={() => void handleAckAlert(alert.id)}
                            className="rounded-xl border border-white/20 bg-[#050E1D]/70 px-3.5 py-2 text-xs font-medium text-white transition hover:border-cyan-400"
                          >
                            Marcar como ciente
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-teal-400/30 bg-teal-500/10 px-3 py-2 text-xs font-semibold text-teal-300">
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

        {/* TAB 5: NEXORA BRAIN */}
        {activeTab === 'brain' && (
          <BrainView
            snapshot={snapshot}
            chatHistory={chatHistory}
            question={question}
            asking={askingBrain}
            onQuestionChange={setQuestion}
            onAsk={handleAskBrain}
          />
        )}

        {/* TAB 6: COMPANY & ECOSYSTEM */}
        {activeTab === 'company' && (
          <div className="animate-fade-up space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => void handleUpdateCompany(e)}
                className="nexora-card rounded-2xl p-6 lg:col-span-5"
              >
                <h2 className="text-base font-bold text-white">Cadastro da Empresa</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Parâmetros globais usados como padrão para novos produtos.
                </p>
                <div className="mt-5 space-y-4">
                  <label className="block text-xs font-medium text-slate-300">
                    Nome da Empresa
                    <input
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-300">
                    Segmento
                    <input
                      required
                      value={companySegment}
                      onChange={(e) => setCompanySegment(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-300">
                    Lead Time Padrão de Fornecedores (dias)
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={companyLeadTime}
                      onChange={(e) => setCompanyLeadTime(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050E1D] px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-cyan-400"
                    />
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-[#050E1D] transition hover:bg-cyan-300"
                  >
                    Salvar Configurações
                  </button>
                </div>
              </form>

              <div className="nexora-card rounded-2xl p-6 lg:col-span-7">
                <h2 className="text-base font-bold text-white">
                  Ecossistema NEXORA — 5 Módulos Integrados
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Expansão modular a partir do MVP NEXORA STOCK + NEXORA BRAIN.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      name: '01. NEXORA STOCK',
                      status: 'Ativo (MVP)',
                      desc: 'Velocidade de vendas, previsão de ruptura, ponto de reposição e excesso.',
                      icon: Box,
                      active: true,
                    },
                    {
                      name: '02. NEXORA CLIENTS',
                      status: 'Fase 2',
                      desc: 'Clientes inativos, compromissos não confirmados e histórico.',
                      icon: Users,
                      active: false,
                    },
                    {
                      name: '03. NEXORA FINANCE',
                      status: 'Fase 3',
                      desc: 'Contas a vencer, despesas incomuns e projeção de fluxo de caixa.',
                      icon: Wallet,
                      active: false,
                    },
                    {
                      name: '04. NEXORA GUARD',
                      status: 'Fase 4',
                      desc: 'Registro de defeitos, falhas recorrentes e manutenção preventiva.',
                      icon: ShieldCheck,
                      active: false,
                    },
                  ].map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <div
                        key={mod.name}
                        className={`rounded-xl border p-4 ${
                          mod.active
                            ? 'border-cyan-400/40 bg-cyan-400/10'
                            : 'border-white/10 bg-[#050E1D]/70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon
                            className={`h-4 w-4 ${
                              mod.active ? 'text-cyan-300' : 'text-slate-400'
                            }`}
                          />
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              mod.active
                                ? 'bg-cyan-400/20 text-cyan-200'
                                : 'bg-white/5 text-slate-400'
                            }`}
                          >
                            {mod.status}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-sm font-bold text-white">{mod.name}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {mod.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SaaS Plans Preview */}
            <div className="nexora-card rounded-2xl p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Modelo Comercial SaaS (Visão de Produto)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Estrutura hipotética de planos por maturidade operacional
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { tier: 'Starter', price: 'Gratuito', desc: '1 empresa • NEXORA STOCK básico', highlight: false },
                  { tier: 'Professional', price: 'R$ 39,90/mês', desc: 'SKUs ilimitados • Alertas + BRAIN', highlight: true },
                  { tier: 'Business', price: 'R$ 89,90/mês', desc: 'Todos os módulos + equipe', highlight: false },
                  { tier: 'Enterprise', price: 'Personalizado', desc: 'Multi-unidades + ERP + SLA', highlight: false },
                ].map((plan) => (
                  <div
                    key={plan.tier}
                    className={`rounded-xl border p-4 ${
                      plan.highlight
                        ? 'border-cyan-400/45 bg-cyan-400/10'
                        : 'border-white/10 bg-[#050E1D]/70'
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {plan.tier}
                    </p>
                    <p className="mt-1 font-mono text-lg font-extrabold text-white">
                      {plan.price}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{plan.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Command Palette & Quick Sale Drawer */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        forecasts={snapshot.forecasts}
        onNavigate={setActiveTab}
        onOpenQuickSale={(productId) => {
          setQuickSaleProductId(productId);
          setQuickSaleOpen(true);
        }}
        onAskBrain={jumpAndAskBrain}
      />

      <QuickSaleDrawer
        open={quickSaleOpen}
        initialProductId={quickSaleProductId}
        products={products}
        forecasts={snapshot.forecasts}
        onClose={() => setQuickSaleOpen(false)}
        onSubmit={handleRegisterSalePayload}
      />
    </div>
  );
}

export default App;
