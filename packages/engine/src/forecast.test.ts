import { describe, expect, it } from 'vitest';
import {
  buildDashboardSnapshot,
  buildDeterministicBrainResponse,
  createDemoDataset,
  forecastProductStock,
} from './index.js';

describe('NEXORA Deterministic Stock Forecasting Engine', () => {
  const fixedNow = new Date('2026-06-15T15:00:00.000Z');

  it('matches the flagship Fone Bluetooth X scenario (12 stock, 4 days left, order 30)', () => {
    const { products, sales } = createDemoDataset(fixedNow);
    const fone = products.find((p) => p.sku === 'NX-AUD-001');
    expect(fone).toBeDefined();

    const forecast = forecastProductStock(fone!, sales, fixedNow);

    expect(forecast.currentStock).toBe(12);
    expect(forecast.dailyVelocity).toBe(3);
    expect(forecast.daysUntilStockout).toBe(4);
    expect(forecast.recommendedOrderQty).toBe(30);
    expect(forecast.riskLevel).toBe('CRITICAL');
  });

  it('classifies overstock items with more than 60 days of cover', () => {
    const { products, sales } = createDemoDataset(fixedNow);
    const capa = products.find((p) => p.sku === 'NX-CAS-031');
    expect(capa).toBeDefined();

    const forecast = forecastProductStock(capa!, sales, fixedNow);

    expect(forecast.riskLevel).toBe('OVERSTOCK');
    expect(forecast.recommendedOrderQty).toBe(0);
  });

  it('generates sorted dashboard snapshot, alerts, and grounded BRAIN answers', () => {
    const { company, products, sales } = createDemoDataset(fixedNow);
    const snapshot = buildDashboardSnapshot(company, products, sales, new Set(), fixedNow);

    expect(snapshot.kpis.totalProducts).toBe(6);
    expect(snapshot.kpis.criticalCount).toBeGreaterThanOrEqual(2);
    expect(snapshot.spotlightForecast?.sku).toBe('NX-AUD-001');
    expect(snapshot.alerts.length).toBeGreaterThanOrEqual(3);

    const brainOrderPlan = buildDeterministicBrainResponse(
      'O que preciso comprar hoje?',
      snapshot
    );
    expect(brainOrderPlan.mode).toBe('DETERMINISTIC');
    expect(brainOrderPlan.referencedSkus).toContain('NX-AUD-001');
    expect(brainOrderPlan.answer).toContain('30 un.');
  });
});
