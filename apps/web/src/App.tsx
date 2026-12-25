import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { SaleRecord } from '@nexora/engine';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import {
  acknowledgeAlert,
  askBrain,
  adjustProductStock,
  createProduct,
  loadOperationalState,
  registerSale,
  updateCompanyProfile,
  type DataModeState,
  type NewProductPayload,
} from './lib/client';
import type { BrainChatItem } from './components/BrainView';
import { CommandPalette, type NavTab } from './components/CommandPalette';
import { LandingHero } from './components/LandingHero';
import { QuickSaleDrawer } from './components/QuickSaleDrawer';
import { WorkspaceShell } from './components/WorkspaceShell';

export function App() {
  const initialMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'app'
      ? 'workspace'
      : 'landing';

  const [viewMode, setViewMode] = useState<'landing' | 'workspace'>(initialMode);
  const [state, setState] = useState<DataModeState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('board');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickSaleOpen, setQuickSaleOpen] = useState(false);
  const [quickSaleProductId, setQuickSaleProductId] = useState<string | undefined>();

  const [boardSort, setBoardSort] = useState<'risk' | 'velocity' | 'stock'>('risk');
  const [alertFilter, setAlertFilter] = useState<
    'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'ACK'
  >('ALL');

  const [saleProductId, setSaleProductId] = useState('');
  const [saleQty, setSaleQty] = useState(2);
  const [saleChannel, setSaleChannel] = useState<SaleRecord['channel']>('WHATSAPP');

  const [companyName, setCompanyName] = useState('');
  const [companySegment, setCompanySegment] = useState('');
  const [companyLeadTime, setCompanyLeadTime] = useState(5);

  const [question, setQuestion] = useState('');
  const [askingBrain, setAskingBrain] = useState(false);
  const [chatHistory, setChatHistory] = useState<BrainChatItem[]>([
    {
      id: 'welcome',
      role: 'brain',
      text: 'Olá! Sou o NEXORA BRAIN. Todas as minhas análises partem exclusivamente do motor determinístico de estoque e vendas em tempo real. Pergunte sobre rupturas críticas, plano de compras, giro ou excesso de estoque.',
    },
  ]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3600);
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const next = await loadOperationalState();
      setState(next);
      setSaleProductId((prev) => prev || next.products[0]?.id || '');
      setCompanyName(next.snapshot.company.name);
      setCompanySegment(next.snapshot.company.segment);
      setCompanyLeadTime(next.snapshot.company.defaultLeadTimeDays);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  }, []);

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

  const handleAdjustStock = async (productId: string, nextStock: number) => {
    if (!state) return;
    await adjustProductStock(productId, Math.max(0, nextStock), state.source);
    await refresh();
    notify('Estoque atualizado e previsões recalculadas em tempo real.');
  };

  const handleCreateProduct = async (payload: NewProductPayload) => {
    if (!state) return;
    await createProduct(payload, state.source);
    await refresh();
    notify(`Produto "${payload.name}" adicionado ao monitoramento NEXORA STOCK.`);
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
    setViewMode('workspace');
    void handleAskBrain(prompt);
  };

  const handleToggleBoardSort = () => {
    setBoardSort((prev) =>
      prev === 'risk' ? 'velocity' : prev === 'velocity' ? 'stock' : 'risk'
    );
  };

  if (loading && !state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030712] text-slate-200">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#0D1322] px-5 py-3.5">
          <RefreshCw className="h-4 w-4 animate-spin text-sky-400" />
          <span className="text-sm font-medium tracking-wide">Inicializando NEXORA…</span>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const { snapshot, products, sales, source } = state;

  const sharedWorkspaceProps = {
    snapshot,
    products,
    sales,
    source,
    activeTab,
    onChangeTab: setActiveTab,
    onToggleMode: () =>
      setViewMode((prev) => (prev === 'landing' ? 'workspace' : 'landing')),
    onOpenPalette: () => setPaletteOpen(true),
    onOpenQuickSale: (productId?: string) => {
      setQuickSaleProductId(productId ?? snapshot.spotlightForecast?.productId ?? products[0]?.id);
      setQuickSaleOpen(true);
    },
    onRefresh: refresh,
    onAdjustStock: handleAdjustStock,
    onCreateProduct: handleCreateProduct,
    onAckAlert: handleAckAlert,
    alertFilter,
    onAlertFilterChange: setAlertFilter,
    boardSort,
    onToggleBoardSort: handleToggleBoardSort,
    saleProductId,
    onSaleProductIdChange: setSaleProductId,
    saleQty,
    onSaleQtyChange: setSaleQty,
    saleChannel,
    onSaleChannelChange: setSaleChannel,
    onRegisterSaleForm: handleRegisterSaleForm,
    chatHistory,
    question,
    askingBrain,
    onQuestionChange: setQuestion,
    onAskBrain: handleAskBrain,
    onJumpAndAskBrain: jumpAndAskBrain,
    companyName,
    onCompanyNameChange: setCompanyName,
    companySegment,
    onCompanySegmentChange: setCompanySegment,
    companyLeadTime,
    onCompanyLeadTimeChange: setCompanyLeadTime,
    onUpdateCompany: handleUpdateCompany,
  };

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingHero
          onEnterWorkspace={(tab, storeOrEmail) => {
            if (tab) setActiveTab(tab);
            setViewMode('workspace');
            if (storeOrEmail) {
              notify(`Workspace iniciado para ${storeOrEmail}`);
            }
          }}
          workspacePreview={<WorkspaceShell {...sharedWorkspaceProps} embedded />}
        />
      ) : (
        <WorkspaceShell {...sharedWorkspaceProps} embedded={false} />
      )}

      {/* Floating Toast & Error Banner */}
      {toast && (
        <div className="animate-fade-up fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-sky-400/35 bg-[#0D1528]/95 px-4 py-2.5 text-xs font-medium text-sky-200 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-sky-400" />
          {toast}
        </div>
      )}

      {errorMsg && (
        <div className="animate-fade-up fixed bottom-5 left-5 z-50 rounded-xl border border-rose-500/35 bg-rose-950/90 px-4 py-2.5 text-xs text-rose-200 shadow-2xl">
          {errorMsg}
        </div>
      )}

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        forecasts={snapshot.forecasts}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setViewMode('workspace');
        }}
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
    </>
  );
}

export default App;
