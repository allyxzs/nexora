import type {
  Company,
  DailySalesPoint,
  DashboardSnapshot,
  Product,
  RiskLevel,
  SaleRecord,
  StockForecast,
  VelocityTrend,
} from './types.js';
import { generateStockAlerts } from './alerts.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function addDaysIso(referenceDate: Date, days: number): string {
  const target = new Date(referenceDate.getTime() + days * MS_PER_DAY);
  return target.toISOString().slice(0, 10);
}

function sumSalesInWindow(
  sales: SaleRecord[],
  productId: string,
  referenceMs: number,
  fromDaysAgo: number,
  toDaysAgo = 0
): number {
  const startMs = referenceMs - fromDaysAgo * MS_PER_DAY;
  const endMs = referenceMs - toDaysAgo * MS_PER_DAY;

  return sales.reduce((acc, sale) => {
    if (sale.productId !== productId) return acc;
    const soldMs = new Date(sale.soldAt).getTime();
    const inLower = soldMs > startMs;
    const inUpper = toDaysAgo === 0 ? soldMs <= endMs : soldMs <= endMs;
    if (inLower && inUpper) {
      return acc + sale.quantity;
    }
    return acc;
  }, 0);
}

/**
 * Computes weighted daily sales velocity using a deterministic blend of
 * recent 7-day and 14-day windows (60% recent, 40% baseline) to capture
 * momentum without overreacting to single-day noise.
 */
export function computeDailyVelocity(
  soldLast7Days: number,
  soldLast14Days: number,
  soldLast30Days: number
): number {
  const rate7 = soldLast7Days / 7;
  const rate14 = soldLast14Days / 14;
  const rate30 = soldLast30Days / 30;

  if (soldLast14Days > 0) {
    return round2(rate7 * 0.6 + rate14 * 0.4);
  }
  return round2(rate30);
}

export function classifyVelocityTrend(
  soldLast7Days: number,
  soldPrior7Days: number
): VelocityTrend {
  if (soldPrior7Days === 0) {
    return soldLast7Days > 0 ? 'RISING' : 'STABLE';
  }
  const changeRatio = (soldLast7Days - soldPrior7Days) / soldPrior7Days;
  if (changeRatio >= 0.15) return 'RISING';
  if (changeRatio <= -0.15) return 'FALLING';
  return 'STABLE';
}

export function classifyRiskLevel(
  currentStock: number,
  minStock: number,
  dailyVelocity: number,
  daysUntilStockout: number | null,
  leadTimeDays: number,
  safetyBufferDays: number,
  targetCoverageDays: number
): RiskLevel {
  if (currentStock === 0) return 'CRITICAL';

  if (dailyVelocity <= 0) {
    if (currentStock <= minStock) return 'WARNING';
    if (currentStock >= Math.max(minStock * 4, 40)) return 'OVERSTOCK';
    return 'HEALTHY';
  }

  const runway = daysUntilStockout ?? Infinity;

  if (runway <= leadTimeDays) return 'CRITICAL';
  if (runway <= leadTimeDays + safetyBufferDays) return 'WARNING';
  if (runway <= targetCoverageDays) return 'WATCH';
  if (runway >= 60) return 'OVERSTOCK';

  return 'HEALTHY';
}

function buildRecommendation(
  product: Product,
  riskLevel: RiskLevel,
  daysUntilStockout: number | null,
  recommendedOrderQty: number
): string {
  if (product.currentStock === 0) {
    return `Produto sem estoque. Emita reposicao imediata de ${recommendedOrderQty} unidades junto a ${product.supplier}.`;
  }

  if (riskLevel === 'CRITICAL') {
    const daysText =
      daysUntilStockout !== null ? `${Math.max(1, Math.round(daysUntilStockout))} dias` : 'poucos dias';
    return `Considere solicitar ${recommendedOrderQty} unidades para manter uma margem de seguranca (ruptura prevista em ${daysText}).`;
  }

  if (riskLevel === 'WARNING') {
    return `Programe pedido de ${recommendedOrderQty} unidades com ${product.supplier} nos proximos 2 dias para evitar ruptura.`;
  }

  if (riskLevel === 'WATCH') {
    return `Acompanhe o giro semanal; ponto de reposicao sugerido de ${recommendedOrderQty} unidades.`;
  }

  if (riskLevel === 'OVERSTOCK') {
    return `Estoque acima de 60 dias de cobertura. Avalie campanha promocional ou pausa de compras para liberar capital de giro.`;
  }

  return `Estoque saudavel para o ritmo atual de vendas. Nenhuma acao imediata necessaria.`;
}

export function forecastProductStock(
  product: Product,
  sales: SaleRecord[],
  referenceDate: Date = new Date()
): StockForecast {
  const referenceMs = referenceDate.getTime();

  const soldLast7Days = sumSalesInWindow(sales, product.id, referenceMs, 7, 0);
  const soldPrior7Days = sumSalesInWindow(sales, product.id, referenceMs, 14, 7);
  const soldLast14Days = soldLast7Days + soldPrior7Days;
  const soldLast30Days = sumSalesInWindow(sales, product.id, referenceMs, 30, 0);

  const dailyVelocity = computeDailyVelocity(
    soldLast7Days,
    soldLast14Days,
    soldLast30Days
  );
  const velocityTrend = classifyVelocityTrend(soldLast7Days, soldPrior7Days);

  const daysUntilStockout =
    dailyVelocity > 0 ? round2(product.currentStock / dailyVelocity) : null;

  const projectedStockoutDate =
    daysUntilStockout !== null
      ? addDaysIso(referenceDate, Math.max(0, Math.floor(daysUntilStockout)))
      : null;

  const reorderPoint = Math.max(
    product.minStock,
    Math.ceil(dailyVelocity * (product.leadTimeDays + product.safetyBufferDays))
  );

  const targetUnits = Math.max(
    product.minStock * 2,
    Math.ceil(dailyVelocity * product.targetCoverageDays)
  );

  const rawRecommendedQty = Math.max(0, targetUnits - product.currentStock);

  const riskLevel = classifyRiskLevel(
    product.currentStock,
    product.minStock,
    dailyVelocity,
    daysUntilStockout,
    product.leadTimeDays,
    product.safetyBufferDays,
    product.targetCoverageDays
  );

  const recommendedOrderQty =
    riskLevel === 'CRITICAL' || riskLevel === 'WARNING' || riskLevel === 'WATCH'
      ? Math.max(rawRecommendedQty, product.currentStock === 0 ? Math.max(10, product.minStock) : 0)
      : 0;

  const estimatedReorderCost = round2(recommendedOrderQty * product.unitCost);

  // Estimate revenue potentially lost over the next 14 days if replenishment is not triggered
  const horizonDays = 14;
  const uncoveredDays =
    daysUntilStockout !== null ? Math.max(0, horizonDays - daysUntilStockout) : 0;
  const revenueAtRisk14d =
    riskLevel === 'CRITICAL' || riskLevel === 'WARNING'
      ? round2(uncoveredDays * dailyVelocity * product.unitPrice)
      : 0;

  const recommendation = buildRecommendation(
    product,
    riskLevel,
    daysUntilStockout,
    recommendedOrderQty
  );

  return {
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    category: product.category,
    supplier: product.supplier,
    currentStock: product.currentStock,
    unitCost: product.unitCost,
    unitPrice: product.unitPrice,
    soldLast7Days,
    soldLast14Days,
    soldLast30Days,
    dailyVelocity,
    velocityTrend,
    daysUntilStockout,
    projectedStockoutDate,
    reorderPoint,
    recommendedOrderQty,
    estimatedReorderCost,
    revenueAtRisk14d,
    riskLevel,
    recommendation,
  };
}

const RISK_PRIORITY: Record<RiskLevel, number> = {
  CRITICAL: 0,
  WARNING: 1,
  WATCH: 2,
  OVERSTOCK: 3,
  HEALTHY: 4,
};

export function buildDailySalesSeries(
  sales: SaleRecord[],
  days = 14,
  referenceDate: Date = new Date()
): DailySalesPoint[] {
  const buckets = new Map<string, DailySalesPoint>();

  for (let i = days - 1; i >= 0; i--) {
    const dateKey = addDaysIso(referenceDate, -i);
    buckets.set(dateKey, { date: dateKey, units: 0, revenue: 0 });
  }

  for (const sale of sales) {
    const dateKey = sale.soldAt.slice(0, 10);
    const point = buckets.get(dateKey);
    if (point) {
      point.units += sale.quantity;
      point.revenue = round2(point.revenue + sale.totalAmount);
    }
  }

  return Array.from(buckets.values());
}

export function buildDashboardSnapshot(
  company: Company,
  products: Product[],
  sales: SaleRecord[],
  acknowledgedAlertIds: Set<string> = new Set(),
  referenceDate: Date = new Date()
): DashboardSnapshot {
  const forecasts = products
    .map((product) => forecastProductStock(product, sales, referenceDate))
    .sort((a, b) => {
      const priorityDiff = RISK_PRIORITY[a.riskLevel] - RISK_PRIORITY[b.riskLevel];
      if (priorityDiff !== 0) return priorityDiff;
      const daysA = a.daysUntilStockout ?? 9999;
      const daysB = b.daysUntilStockout ?? 9999;
      return daysA - daysB;
    });

  const alerts = generateStockAlerts(
    company.id,
    forecasts,
    acknowledgedAlertIds,
    referenceDate
  );

  const salesSeries = buildDailySalesSeries(sales, 14, referenceDate);

  const revenueLast14Days = round2(
    salesSeries.reduce((acc, item) => acc + item.revenue, 0)
  );
  const unitsSoldLast14Days = salesSeries.reduce((acc, item) => acc + item.units, 0);

  const totalUnitsInStock = products.reduce((acc, p) => acc + p.currentStock, 0);
  const inventoryValueAtCost = round2(
    products.reduce((acc, p) => acc + p.currentStock * p.unitCost, 0)
  );

  const criticalCount = forecasts.filter((f) => f.riskLevel === 'CRITICAL').length;
  const warningCount = forecasts.filter((f) => f.riskLevel === 'WARNING').length;
  const healthyCount = forecasts.filter(
    (f) => f.riskLevel === 'HEALTHY' || f.riskLevel === 'WATCH'
  ).length;
  const overstockCount = forecasts.filter((f) => f.riskLevel === 'OVERSTOCK').length;

  const totalRevenueAtRisk14d = round2(
    forecasts.reduce((acc, f) => acc + f.revenueAtRisk14d, 0)
  );
  const totalRecommendedReorderCost = round2(
    forecasts.reduce((acc, f) => acc + f.estimatedReorderCost, 0)
  );

  const spotlightForecast =
    forecasts.find((f) => f.riskLevel === 'CRITICAL') ??
    forecasts.find((f) => f.riskLevel === 'WARNING') ??
    forecasts[0] ??
    null;

  return {
    company,
    generatedAt: referenceDate.toISOString(),
    kpis: {
      totalProducts: products.length,
      totalUnitsInStock,
      inventoryValueAtCost,
      criticalCount,
      warningCount,
      healthyCount,
      overstockCount,
      revenueLast14Days,
      unitsSoldLast14Days,
      totalRevenueAtRisk14d,
      totalRecommendedReorderCost,
    },
    spotlightForecast,
    forecasts,
    alerts,
    salesSeries,
  };
}
