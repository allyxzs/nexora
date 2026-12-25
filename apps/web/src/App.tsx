import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { BrainResponse, RiskLevel, SaleRecord } from '@nexora/engine';
import {
  Activity,
  AlertOctagon,
  Bell,
  Box,
  BrainCircuit,
  Building2,
  CheckCircle2,
  DollarSign,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BrainSpotlight } from './components/BrainSpotlight';
import { NexoraLogo } from './components/NexoraLogo';
import { OperationsCharts } from './components/OperationsCharts';
import {
  acknowledgeAlert,
  adjustProductStock,
  askBrain,
  createProduct,
  loadOperationalState,
  registerSale,
  updateCompanyProfile,
  type DataModeState,
} from './lib/client';

type NavTab = 'dashboard' | 'stock' | 'sales' | 'alerts' | 'brain' | 'company';

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function riskBadge(level: RiskLevel) {
  const styles: Record<RiskLevel, string> = {
    CRITICAL: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
    WARNING: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
    WATCH: 'border-sky-400/35 bg-sky-500/15 text-sky-200',
    OVERSTOCK: 'border-violet-400/35 bg-violet-500/15 text-violet-200',
    HEALTHY: 'border-teal-400/35 bg-teal-500/15 text-teal-200',
  };
  const labels: Record<RiskLevel, string> = {
    CRITICAL: 'Crítico',
    WARNING: 'Atenção',
    WATCH: 'Monitorar',
    OVERSTOCK: 'Excesso',
    HEALTHY: 'Saudável',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[level]}`}
    >
      {labels[level]}
    </span>
  );
}

interface ChatItem {
  id: string;
  role: 'user' | 'brain';
  text: string;
  meta?: BrainResponse;
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [state, setState] = useState<DataModeState | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Product form
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Eletrônicos');
  const [newSupplier, setNewSupplier] = useState('');
  const [newStock, setNewStock] = useState(20);
  const [newMinStock, setNewMinStock] = useState(8);
  const [newCost, setNewCost] = useState(50);
  const [newPrice, setNewPrice] = useState(119.9);
  const [newLeadTime, setNewLeadTime] = useState(5);

  // Record Sale form
  const [saleProductId, setSaleProductId] = useState('');
  const [saleQty, setSaleQty] = useState(1);
  const [saleChannel, setSaleChannel] = useState<SaleRecord['channel']>('BALCAO');

  // Company form
  const [companyName, setCompanyName] = useState('');
  const [companySegment, setCompanySegment] = useState('');
  const [companyLeadTime, setCompanyLeadTime] = useState(5);

  // NEXORA BRAIN chat
  const [question, setQuestion] = useState('');
  const [askingBrain, setAskingBrain] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'brain',
      text: 'Olá! Sou o NEXORA BRAIN. Todas as minhas recomendações usam o motor determinístico de estoque e vendas em tempo real. Pergunte sobre rupturas, compras sugeridas, giro ou excesso de estoque.',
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

  const notify = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!state) return;
    try {
      await createProduct(
        {
          sku: newSku,
          name: newName,
          category: newCategory,
          supplier: newSupplier || 'Fornecedor Padrão',
          currentStock: Number(newStock),
          minStock: Number(newMinStock),
          unitCost: Number(newCost),
          unitPrice: Number(newPrice),
          leadTimeDays: Number(newLeadTime),
        },
        state.source
      );
      setNewSku('');
      setNewName('');
      await refresh();
      notify('Produto cadastrado e monitorado pelo motor de previsão.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao cadastrar produto.');
    }
  };

  const handleQuickReplenish = async (productId: string, nextStock: number) => {
    if (!state) return;
    try {
      await adjustProductStock(productId, nextStock, state.source);
      await refresh();
      notify('Estoque atualizado e previsões recalculadas.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar estoque.');
    }
  };

  const handleRegisterSale = async (e: FormEvent) => {
    e.preventDefault();
    if (!state || !saleProductId) return;
    try {
      await registerSale(
        {
          productId: saleProductId,
          quantity: Number(saleQty),
          channel: saleChannel,
        },
        state.source
      );
      setSaleQty(1);
      await refresh();
      notify('Venda registrada! Estoque, velocidade e alertas recalculados.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao registrar venda.');
    }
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
    notify('Dados da empresa atualizados.');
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

  if (loading && !state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071426] text-slate-200">
        <div className="flex items-center gap-3">
          <RefreshCw className="h-5 w-5 animate-spin text-cyan-400" />
          <span className="text-sm tracking-wide">Inicializando NEXORA…</span>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const { snapshot, products, sales, source } = state;
  const openAlertsCount = snapshot.alerts.filter((a) => a.status === 'OPEN').length;

  const navItems: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'dashboard', label: 'Operações', icon: LayoutDashboard },
    { id: 'stock', label: 'NEXORA STOCK', icon: Box },
    { id: 'sales', label: 'Registrar Vendas', icon: ShoppingCart },
    { id: 'alerts', label: 'Central de Alertas', icon: Bell, badge: openAlertsCount },
    { id: 'brain', label: 'NEXORA BRAIN', icon: BrainCircuit },
    { id: 'company', label: 'Empresa & Módulos', icon: Building2 },
  ];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="border-b border-white/10 bg-[#08162B]/95 px-5 py-5 lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r">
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
                className={`flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'border border-cyan-400/35 bg-cyan-400/15 text-white shadow-[0_0_20px_rgba(0,229,255,0.1)]'
                    : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-8 hidden rounded-xl border border-white/10 bg-[#071426]/80 p-4 lg:block">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            Empresa Ativa
          </p>
          <p className="mt-1 text-sm font-semibold text-white">{snapshot.company.name}</p>
          <p className="text-xs text-slate-400">{snapshot.company.segment}</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            {source === 'API' ? 'Conectado à API Node.js' : 'Modo Local Determinístico'}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-5 py-6 lg:px-9 lg:py-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="text-sm text-slate-400">
              {snapshot.company.name} • Inteligência proativa para antecipar rupturas e proteger margens
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B1D36] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Recalcular previsões
          </button>
        </header>

        {feedback && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-teal-400/35 bg-teal-500/15 px-4 py-3 text-sm text-teal-100">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" />
            {feedback}
          </div>
        )}

        {errorMsg && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-100">
            <AlertOctagon className="h-4 w-4 shrink-0 text-rose-300" />
            {errorMsg}
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">SKUs em Risco Crítico</span>
                  <AlertOctagon className="h-4 w-4 text-rose-400" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white">
                  {snapshot.kpis.criticalCount}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  +{snapshot.kpis.warningCount} em zona de atenção
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Receita em Risco (14d)</span>
                  <Activity className="h-4 w-4 text-amber-300" />
                </div>
                <p className="mt-2 text-3xl font-bold text-amber-200">
                  {formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Se não houver reposição
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Receita (Últimos 14d)</span>
                  <DollarSign className="h-4 w-4 text-cyan-300" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white">
                  {formatBRL(snapshot.kpis.revenueLast14Days)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {snapshot.kpis.unitsSoldLast14Days} unidades vendidas
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Investimento Sugerido</span>
                  <Box className="h-4 w-4 text-teal-300" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white">
                  {formatBRL(snapshot.kpis.totalRecommendedReorderCost)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {snapshot.kpis.totalUnitsInStock} un. atuais em estoque
                </p>
              </div>
            </div>

            <BrainSpotlight
              forecast={snapshot.spotlightForecast}
              onExploreStock={() => setActiveTab('stock')}
              onQuickReplenish={handleQuickReplenish}
            />

            <OperationsCharts
              salesSeries={snapshot.salesSeries}
              forecasts={snapshot.forecasts}
            />
          </div>
        )}

        {/* TAB 2: NEXORA STOCK */}
        {activeTab === 'stock' && (
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1D36]/90">
              <div className="border-b border-white/10 px-5 py-4">
                <h2 className="text-base font-semibold text-white">
                  Matriz Determinística de Estoque e Previsão
                </h2>
                <p className="text-xs text-slate-400">
                  Velocidade calculada pela média ponderada dos últimos 7 e 14 dias.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-[#071426]/60 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Produto</th>
                      <th className="px-4 py-3">Estoque</th>
                      <th className="px-4 py-3">Velocidade</th>
                      <th className="px-4 py-3">Duração</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Compra Sugerida</th>
                      <th className="px-4 py-3">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {snapshot.forecasts.map((item) => (
                      <tr key={item.productId} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-white">{item.productName}</div>
                          <div className="text-xs text-slate-400">
                            {item.sku} • {item.category}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-white">
                          {item.currentStock} un.
                        </td>
                        <td className="px-4 py-3.5 text-slate-200">
                          <div className="flex items-center gap-1.5">
                            <span>{item.dailyVelocity}/dia</span>
                            {item.velocityTrend === 'RISING' && (
                              <TrendingUp className="h-3.5 w-3.5 text-cyan-300" />
                            )}
                            {item.velocityTrend === 'FALLING' && (
                              <TrendingDown className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-200">
                          {item.daysUntilStockout !== null
                            ? `${Math.round(item.daysUntilStockout)} dias`
                            : 'Sem giro'}
                        </td>
                        <td className="px-4 py-3.5">{riskBadge(item.riskLevel)}</td>
                        <td className="px-4 py-3.5">
                          {item.recommendedOrderQty > 0 ? (
                            <div>
                              <span className="font-semibold text-cyan-300">
                                +{item.recommendedOrderQty} un.
                              </span>
                              <div className="text-xs text-slate-400">
                                {formatBRL(item.estimatedReorderCost)}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              void handleQuickReplenish(
                                item.productId,
                                item.currentStock +
                                  Math.max(item.recommendedOrderQty, 10)
                              )
                            }
                            className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-200 transition hover:bg-cyan-400/20"
                          >
                            + Repor
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleCreateProduct(e)}
              className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5"
            >
              <div className="mb-4 flex items-center gap-2">
                <Plus className="h-4 w-4 text-cyan-300" />
                <h3 className="text-base font-semibold text-white">
                  Cadastrar Novo Produto
                </h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-xs text-slate-300">
                  SKU
                  <input
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="NX-TEC-099"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Nome do Produto
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Teclado Mecânico Compacto"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Categoria
                  <input
                    required
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Fornecedor
                  <input
                    value={newSupplier}
                    onChange={(e) => setNewSupplier(e.target.value)}
                    placeholder="Distribuicao PulseTech"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Estoque Inicial
                  <input
                    type="number"
                    min={0}
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Estoque Mínimo
                  <input
                    type="number"
                    min={0}
                    required
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Custo Unitário (R$)
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    required
                    value={newCost}
                    onChange={(e) => setNewCost(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Preço de Venda (R$)
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="text-xs text-slate-300">
                  Prazo de Entrega (dias)
                  <input
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={newLeadTime}
                    onChange={(e) => setNewLeadTime(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#071426] transition hover:bg-cyan-300"
              >
                <Plus className="h-4 w-4" />
                Salvar produto
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: SALES */}
        {activeTab === 'sales' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleRegisterSale(e)}
              className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5 lg:col-span-5"
            >
              <h2 className="text-base font-semibold text-white">Registrar Nova Venda</h2>
              <p className="mt-1 text-xs text-slate-400">
                Cada venda atualiza o saldo de estoque e recalcula o risco de ruptura na hora.
              </p>

              <div className="mt-4 space-y-4">
                <label className="block text-xs text-slate-300">
                  Produto
                  <select
                    value={saleProductId}
                    onChange={(e) => setSaleProductId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.currentStock} un. ({formatBRL(p.unitPrice)})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs text-slate-300">
                  Quantidade
                  <input
                    type="number"
                    min={1}
                    required
                    value={saleQty}
                    onChange={(e) => setSaleQty(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>

                <label className="block text-xs text-slate-300">
                  Canal de Venda
                  <select
                    value={saleChannel}
                    onChange={(e) => setSaleChannel(e.target.value as SaleRecord['channel'])}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  >
                    <option value="BALCAO">Balcão / Loja Física</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="ECOMMERCE">E-commerce</option>
                    <option value="MARKETPLACE">Marketplace</option>
                  </select>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#071426] transition hover:bg-cyan-300"
                >
                  Confirmar Venda e Recalcular
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5 lg:col-span-7">
              <h2 className="text-base font-semibold text-white">Vendas Recentes</h2>
              <div className="mt-4 space-y-2.5">
                {sales.slice(0, 12).map((sale) => {
                  const prod = products.find((p) => p.id === sale.productId);
                  return (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-[#071426]/65 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-white">
                          {prod?.name ?? sale.productId}
                        </p>
                        <p className="text-xs text-slate-400">
                          {sale.channel} • {new Date(sale.soldAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-cyan-300">
                          {formatBRL(sale.totalAmount)}
                        </p>
                        <p className="text-xs text-slate-400">{sale.quantity} un.</p>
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
          <div className="space-y-4">
            {snapshot.alerts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-8 text-center text-sm text-slate-400">
                Nenhum alerta operacional ativo no momento.
              </div>
            ) : (
              snapshot.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-5 ${
                    alert.severity === 'CRITICAL'
                      ? 'border-rose-400/35 bg-rose-500/10'
                      : alert.severity === 'WARNING'
                        ? 'border-amber-400/30 bg-amber-500/10'
                        : 'border-violet-400/25 bg-violet-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#071426]/70 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-cyan-300">
                          NEXORA {alert.module}
                        </span>
                        <span className="text-xs font-medium text-slate-300">
                          {alert.severity}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-white">
                        {alert.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-200">{alert.summary}</p>
                      <p className="mt-2 text-xs text-cyan-200">
                        Ação recomendada: {alert.recommendedAction}
                      </p>
                    </div>

                    {alert.status === 'OPEN' ? (
                      <button
                        type="button"
                        onClick={() => void handleAckAlert(alert.id)}
                        className="rounded-lg border border-white/20 bg-[#071426]/70 px-3 py-1.5 text-xs font-medium text-white transition hover:border-cyan-400"
                      >
                        Marcar como ciente
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-teal-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ciente
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: NEXORA BRAIN */}
        {activeTab === 'brain' && (
          <div className="flex flex-col rounded-2xl border border-cyan-400/25 bg-[#0B1D36]/90 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Assistente NEXORA BRAIN
                </h2>
                <p className="text-xs text-slate-400">
                  Interpreta resultados reais do motor determinístico — sem inventar previsões.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Qual o maior risco hoje?',
                  'O que preciso comprar agora?',
                  'Quais produtos têm mais giro?',
                  'Há estoque parado?',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleAskBrain(prompt)}
                    className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200 transition hover:bg-cyan-400/20"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {chatHistory.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl p-4 text-sm whitespace-pre-line ${
                    item.role === 'user'
                      ? 'ml-auto max-w-xl bg-cyan-400/15 text-white border border-cyan-400/30'
                      : 'mr-auto max-w-2xl bg-[#071426]/85 text-slate-200 border border-white/10'
                  }`}
                >
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                    {item.role === 'user'
                      ? 'Você'
                      : `NEXORA BRAIN ${item.meta ? `• ${item.meta.mode}` : ''}`}
                  </p>
                  {item.text}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskBrain();
              }}
              className="mt-4 flex gap-2"
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Pergunte sobre estoque, pedidos de compra, margem ou riscos…"
                className="flex-1 rounded-xl border border-white/15 bg-[#071426] px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={askingBrain}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-[#071426] transition hover:bg-cyan-300 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                Enviar
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: COMPANY & ROADMAP */}
        {activeTab === 'company' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={(e) => void handleUpdateCompany(e)}
              className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5 lg:col-span-5"
            >
              <h2 className="text-base font-semibold text-white">Cadastro da Empresa</h2>
              <div className="mt-4 space-y-4">
                <label className="block text-xs text-slate-300">
                  Nome da Empresa
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  Segmento
                  <input
                    required
                    value={companySegment}
                    onChange={(e) => setCompanySegment(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="block text-xs text-slate-300">
                  Lead Time Padrão de Fornecedores (dias)
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={companyLeadTime}
                    onChange={(e) => setCompanyLeadTime(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#071426] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#071426] transition hover:bg-cyan-300"
                >
                  Atualizar Empresa
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5 lg:col-span-7">
              <h2 className="text-base font-semibold text-white">
                Ecossistema NEXORA — Módulos da Plataforma
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Arquitetura modular expandindo a partir do MVP NEXORA STOCK.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    name: '01. NEXORA STOCK',
                    status: 'Ativo (MVP)',
                    desc: 'Previsão determinística de estoque, velocidade de vendas e reposição.',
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
                          ? 'border-cyan-400/35 bg-cyan-400/10'
                          : 'border-white/10 bg-[#071426]/65'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          className={`h-4 w-4 ${mod.active ? 'text-cyan-300' : 'text-slate-400'}`}
                        />
                        <span className="text-[11px] font-semibold text-cyan-300">
                          {mod.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-white">{mod.name}</h3>
                      <p className="mt-1 text-xs text-slate-400">{mod.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
export default App;
