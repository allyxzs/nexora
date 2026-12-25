import { useEffect, useRef } from 'react';
import type { BrainResponse, DashboardSnapshot } from '@nexora/engine';
import {
  BrainCircuit,
  Cpu,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export interface BrainChatItem {
  id: string;
  role: 'user' | 'brain';
  text: string;
  meta?: BrainResponse;
}

interface BrainViewProps {
  snapshot: DashboardSnapshot;
  chatHistory: BrainChatItem[];
  question: string;
  asking: boolean;
  onQuestionChange: (value: string) => void;
  onAsk: (prompt?: string) => Promise<void>;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function BrainView({
  snapshot,
  chatHistory,
  question,
  asking,
  onQuestionChange,
  onAsk,
}: BrainViewProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [chatHistory, asking]);

  const quickPrompts = [
    'Qual o maior risco operacional hoje?',
    'O que preciso comprar agora?',
    'Quais produtos têm mais giro?',
    'Há capital parado em excesso?',
  ];

  return (
    <div className="animate-fade-up grid gap-4 xl:grid-cols-12">
      {/* Main Conversational Panel */}
      <div className="nx-panel flex flex-col rounded-2xl p-5 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/12 text-sky-300">
              <BrainCircuit className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Assistente NEXORA BRAIN</h2>
              <p className="text-xs text-slate-400">
                Respostas em linguagem natural ancoradas 100% no motor determinístico
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero alucinação
          </span>
        </div>

        {/* Prompt chips */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void onAsk(prompt)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0B101D] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-400/35 hover:text-white"
            >
              <Sparkles className="h-3 w-3 text-sky-400" />
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          className="mt-4 flex-1 space-y-3.5 overflow-y-auto pr-1"
          style={{ maxHeight: 420 }}
        >
          {chatHistory.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl p-4 text-[13px] leading-relaxed whitespace-pre-line ${
                item.role === 'user'
                  ? 'ml-auto max-w-lg border border-sky-400/30 bg-sky-500/12 text-white'
                  : 'mr-auto max-w-2xl border border-white/[0.07] bg-[#0B101D] text-slate-200'
              }`}
            >
              <div className="mb-1.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-400">
                  {item.role === 'user'
                    ? 'Você'
                    : `NEXORA BRAIN • ${item.meta?.mode ?? 'DETERMINISTIC'}`}
                </span>
              </div>

              <div>{item.text}</div>

              {item.meta && item.meta.referencedSkus.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2.5">
                  <span className="text-[11px] text-slate-500">SKUs citados:</span>
                  {item.meta.referencedSkus.map((sku) => (
                    <span
                      key={sku}
                      className="rounded-md border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[10.5px] text-sky-300"
                    >
                      {sku}
                    </span>
                  ))}
                </div>
              )}

              {item.meta && item.meta.suggestedActions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.meta.suggestedActions.slice(0, 3).map((act) => (
                    <span
                      key={act}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300"
                    >
                      ✓ {act}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}

          {asking && (
            <div className="mr-auto flex items-center gap-2 rounded-xl border border-sky-400/20 bg-[#0B101D] px-4 py-3 text-xs text-sky-300">
              <Cpu className="h-4 w-4 animate-pulse" />
              Cruzando previsões determinísticas em tempo real…
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onAsk();
          }}
          className="mt-4 flex gap-2 border-t border-white/[0.06] pt-4"
        >
          <input
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            placeholder="Ex.: Quanto preciso investir em reposição esta semana?"
            className="flex-1 rounded-xl border border-white/[0.1] bg-[#0B101D] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-400/60"
          />
          <button
            type="submit"
            disabled={asking}
            className="nx-btn-cobalt inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Perguntar
          </button>
        </form>
      </div>

      {/* Live Deterministic Grounding Context */}
      <aside className="nx-panel flex flex-col justify-between rounded-2xl p-5 xl:col-span-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
            <Cpu className="h-3.5 w-3.5" />
            Contexto Determinístico ao Vivo
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Base numérica exata usada pelo NEXORA BRAIN nesta sessão.
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B101D] px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">SKUs Críticos / Atenção</span>
              <span className="font-mono font-semibold text-rose-300">
                {snapshot.kpis.criticalCount} / {snapshot.kpis.warningCount}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B101D] px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">Receita em risco (14d)</span>
              <span className="font-mono font-semibold text-amber-300">
                {formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B101D] px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">Compra total sugerida</span>
              <span className="font-mono font-semibold text-sky-300">
                {formatBRL(snapshot.kpis.totalRecommendedReorderCost)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B101D] px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">Capital em estoque</span>
              <span className="font-mono font-semibold text-white">
                {formatBRL(snapshot.kpis.inventoryValueAtCost)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
              Top Riscos Ativos
            </p>
            <div className="space-y-2">
              {snapshot.forecasts.slice(0, 4).map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-[#0B101D]/80 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">{item.productName}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {item.currentStock} un. • {item.dailyVelocity}/dia
                    </p>
                  </div>
                  <span
                    className={`ml-2 shrink-0 font-mono text-xs font-semibold ${
                      item.riskLevel === 'CRITICAL'
                        ? 'text-rose-300'
                        : item.riskLevel === 'WARNING'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {item.daysUntilStockout !== null
                      ? `${Math.round(item.daysUntilStockout)}d`
                      : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] p-3 text-[11px] leading-relaxed text-slate-300">
          A arquitetura determinística garante que o assistente nunca invente datas de ruptura ou quantidades de compra.
        </div>
      </aside>
    </div>
  );
}
