import type { BrainResponse, DashboardSnapshot } from './types.js';

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Deterministic interpreter for NEXORA BRAIN.
 * Ensures every recommendation is grounded strictly in calculated metrics
 * from the forecasting engine — zero invented numbers.
 */
export function buildDeterministicBrainResponse(
  question: string,
  snapshot: DashboardSnapshot
): BrainResponse {
  const normalized = question.toLowerCase();
  const critical = snapshot.forecasts.filter((f) => f.riskLevel === 'CRITICAL');
  const warning = snapshot.forecasts.filter((f) => f.riskLevel === 'WARNING');
  const overstock = snapshot.forecasts.filter((f) => f.riskLevel === 'OVERSTOCK');
  const topSellers = [...snapshot.forecasts]
    .sort((a, b) => b.dailyVelocity - a.dailyVelocity)
    .slice(0, 3);

  const referencedSkus: string[] = [];
  const suggestedActions: string[] = [];
  let answer = '';

  if (
    normalized.includes('compr') ||
    normalized.includes('repor') ||
    normalized.includes('reposi') ||
    normalized.includes('pedido') ||
    normalized.includes('custo') ||
    normalized.includes('orcamento')
  ) {
    const toOrder = snapshot.forecasts.filter((f) => f.recommendedOrderQty > 0);
    if (toOrder.length === 0) {
      answer =
        'Todos os itens monitorados estao dentro da faixa segura de cobertura. Nenhum pedido de compra urgente e necessario agora.';
    } else {
      const lines = toOrder.map((item) => {
        referencedSkus.push(item.sku);
        suggestedActions.push(
          `Solicitar ${item.recommendedOrderQty} un. de ${item.productName} (${item.supplier})`
        );
        return `• ${item.productName} (${item.sku}): pedir ${item.recommendedOrderQty} un. — custo estimado ${formatBRL(item.estimatedReorderCost)} (${item.daysUntilStockout !== null ? `${Math.round(item.daysUntilStockout)} dias de cobertura` : 'sem giro recente'}).`;
      });
      answer = [
        `Plano deterministico de reposicao para ${snapshot.company.name}:`,
        ...lines,
        `Investimento total sugerido: ${formatBRL(snapshot.kpis.totalRecommendedReorderCost)}, protegendo ${formatBRL(snapshot.kpis.totalRevenueAtRisk14d)} em receita nos proximos 14 dias.`,
      ].join('\n');
    }
  } else if (
    normalized.includes('parado') ||
    normalized.includes('excesso') ||
    normalized.includes('encalh') ||
    normalized.includes('overstock')
  ) {
    if (overstock.length === 0) {
      answer =
        'Nenhum item apresenta excesso de estoque (> 60 dias de cobertura) no momento.';
    } else {
      const lines = overstock.map((item) => {
        referencedSkus.push(item.sku);
        suggestedActions.push(`Criar oferta para girar ${item.productName}`);
        return `• ${item.productName}: ${item.currentStock} un. (${formatBRL(item.currentStock * item.unitCost)} em custo) com velocidade de ${item.dailyVelocity}/dia.`;
      });
      answer = [
        `Identifiquei ${overstock.length} item(ns) com capital imobilizado em excesso:`,
        ...lines,
        'Recomendacao: suspender compras desses SKUs e criar combos ou promocoes pontuais.',
      ].join('\n');
    }
  } else if (
    normalized.includes('mais vend') ||
    normalized.includes('giro') ||
    normalized.includes('destaque') ||
    normalized.includes('top')
  ) {
    const lines = topSellers.map((item, idx) => {
      referencedSkus.push(item.sku);
      return `${idx + 1}. ${item.productName} — ${item.dailyVelocity} un./dia (${item.soldLast14Days} un. em 14 dias, estoque atual: ${item.currentStock}).`;
    });
    answer = [
      'Produtos com maior velocidade de venda (janela ponderada de 7 e 14 dias):',
      ...lines,
      `Receita acumulada nos ultimos 14 dias: ${formatBRL(snapshot.kpis.revenueLast14Days)}.`,
    ].join('\n');
    suggestedActions.push('Priorizar cobertura minima de 14 dias para o Top 3 de giro.');
  } else {
    // General executive risk briefing
    const urgent = [...critical, ...warning];
    if (urgent.length === 0) {
      answer = `A operacao da ${snapshot.company.name} esta estavel: ${snapshot.kpis.totalProducts} produtos monitorados, ${snapshot.kpis.totalUnitsInStock} unidades em estoque e nenhum risco critico de ruptura nos proximos dias.`;
    } else {
      const lines = urgent.slice(0, 4).map((item) => {
        referencedSkus.push(item.sku);
        suggestedActions.push(
          `Repor ${item.recommendedOrderQty} un. de ${item.productName}`
        );
        const daysStr =
          item.daysUntilStockout !== null
            ? `${Math.max(1, Math.round(item.daysUntilStockout))} dias`
            : 'imediato';
        return `• [${item.riskLevel}] ${item.productName}: ${item.currentStock} un. restantes (~${daysStr}). Sugestao: solicitar ${item.recommendedOrderQty} un.`;
      });
      answer = [
        `Diagnostico proativo NEXORA BRAIN — ${critical.length} risco(s) critico(s) e ${warning.length} alerta(s) de atencao:`,
        ...lines,
        `Receita potencial em risco nos proximos 14 dias: ${formatBRL(snapshot.kpis.totalRevenueAtRisk14d)}.`,
      ].join('\n');
    }
  }

  return {
    answer,
    mode: 'DETERMINISTIC',
    referencedSkus,
    suggestedActions,
    generatedAt: new Date().toISOString(),
  };
}

export function buildBrainSystemPrompt(snapshot: DashboardSnapshot): string {
  const compactMetrics = snapshot.forecasts.map((f) => ({
    sku: f.sku,
    name: f.productName,
    stock: f.currentStock,
    dailyVelocity: f.dailyVelocity,
    daysLeft: f.daysUntilStockout,
    risk: f.riskLevel,
    recommendedOrderQty: f.recommendedOrderQty,
    reorderCost: f.estimatedReorderCost,
    revenueAtRisk14d: f.revenueAtRisk14d,
  }));

  return [
    'Voce e o NEXORA BRAIN, assistente de inteligencia proativa para pequenos negocios.',
    'Regra absoluta: NUNCA invente numeros, previsoes ou estoques. Use apenas os dados deterministicos abaixo.',
    `Empresa: ${snapshot.company.name} (${snapshot.company.segment}).`,
    `KPIs: ${JSON.stringify(snapshot.kpis)}`,
    `Previsoes por SKU: ${JSON.stringify(compactMetrics)}`,
    'Responda em portugues claro, direto e acionavel para o dono do negocio.',
  ].join('\n');
}
