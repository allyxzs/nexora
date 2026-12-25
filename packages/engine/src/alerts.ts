import type { AlertSeverity, ProactiveAlert, StockForecast } from './types.js';

function mapSeverity(forecast: StockForecast): AlertSeverity | null {
  if (forecast.riskLevel === 'CRITICAL') return 'CRITICAL';
  if (forecast.riskLevel === 'WARNING') return 'WARNING';
  if (forecast.riskLevel === 'OVERSTOCK') return 'INFO';
  return null;
}

export function generateStockAlerts(
  companyId: string,
  forecasts: StockForecast[],
  acknowledgedIds: Set<string> = new Set(),
  referenceDate: Date = new Date()
): ProactiveAlert[] {
  const alerts: ProactiveAlert[] = [];

  for (const forecast of forecasts) {
    const severity = mapSeverity(forecast);
    if (!severity) continue;

    const id = `alert-stock-${forecast.productId}-${forecast.riskLevel.toLowerCase()}`;
    const status = acknowledgedIds.has(id) ? 'ACKNOWLEDGED' : 'OPEN';

    if (forecast.riskLevel === 'CRITICAL') {
      const daysLabel =
        forecast.currentStock === 0
          ? 'Estoque zerado'
          : `${Math.max(1, Math.round(forecast.daysUntilStockout ?? 0))} dias de duracao`;

      alerts.push({
        id,
        companyId,
        module: 'STOCK',
        productId: forecast.productId,
        severity,
        status,
        title: `Estoque em risco: ${forecast.productName}`,
        summary: `O produto "${forecast.productName}" (${forecast.sku}) possui ${forecast.currentStock} unidades com ritmo medio de ${forecast.dailyVelocity}/dia (${daysLabel}).`,
        recommendedAction: forecast.recommendation,
        metrics: {
          currentStock: forecast.currentStock,
          daysUntilStockout: forecast.daysUntilStockout,
          recommendedOrderQty: forecast.recommendedOrderQty,
          revenueAtRisk: forecast.revenueAtRisk14d,
        },
        createdAt: referenceDate.toISOString(),
      });
    } else if (forecast.riskLevel === 'WARNING') {
      alerts.push({
        id,
        companyId,
        module: 'STOCK',
        productId: forecast.productId,
        severity,
        status,
        title: `Reposicao proxima: ${forecast.productName}`,
        summary: `Restam ${forecast.currentStock} unidades (${Math.round(
          forecast.daysUntilStockout ?? 0
        )} dias estimados) abaixo da margem combinada de entrega e seguranca.`,
        recommendedAction: forecast.recommendation,
        metrics: {
          currentStock: forecast.currentStock,
          daysUntilStockout: forecast.daysUntilStockout,
          recommendedOrderQty: forecast.recommendedOrderQty,
          revenueAtRisk: forecast.revenueAtRisk14d,
        },
        createdAt: referenceDate.toISOString(),
      });
    } else if (forecast.riskLevel === 'OVERSTOCK') {
      alerts.push({
        id,
        companyId,
        module: 'STOCK',
        productId: forecast.productId,
        severity,
        status,
        title: `Capital parado: ${forecast.productName}`,
        summary: `Existem ${forecast.currentStock} unidades com baixa velocidade (${forecast.dailyVelocity}/dia), excedendo 60 dias de cobertura.`,
        recommendedAction: forecast.recommendation,
        metrics: {
          currentStock: forecast.currentStock,
          daysUntilStockout: forecast.daysUntilStockout,
          recommendedOrderQty: 0,
          revenueAtRisk: 0,
        },
        createdAt: referenceDate.toISOString(),
      });
    }
  }

  return alerts;
}
