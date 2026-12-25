export type RiskLevel = 'CRITICAL' | 'WARNING' | 'WATCH' | 'HEALTHY' | 'OVERSTOCK';

export type VelocityTrend = 'RISING' | 'STABLE' | 'FALLING';

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';

export type AlertModule = 'STOCK' | 'CLIENTS' | 'FINANCE' | 'GUARD' | 'BRAIN';

export interface Company {
  id: string;
  name: string;
  segment: string;
  cnpj?: string;
  currency: string;
  defaultLeadTimeDays: number;
  defaultSafetyDays: number;
  defaultTargetCoverageDays: number;
  createdAt: string;
}

export interface Product {
  id: string;
  companyId: string;
  sku: string;
  name: string;
  category: string;
  supplier: string;
  currentStock: number;
  minStock: number;
  unitCost: number;
  unitPrice: number;
  leadTimeDays: number;
  safetyBufferDays: number;
  targetCoverageDays: number;
  updatedAt: string;
}

export interface SaleRecord {
  id: string;
  companyId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  channel: 'BALCAO' | 'WHATSAPP' | 'ECOMMERCE' | 'MARKETPLACE';
  soldAt: string;
}

export interface StockForecast {
  productId: string;
  sku: string;
  productName: string;
  category: string;
  supplier: string;
  currentStock: number;
  unitCost: number;
  unitPrice: number;
  soldLast7Days: number;
  soldLast14Days: number;
  soldLast30Days: number;
  dailyVelocity: number;
  velocityTrend: VelocityTrend;
  daysUntilStockout: number | null;
  projectedStockoutDate: string | null;
  reorderPoint: number;
  recommendedOrderQty: number;
  estimatedReorderCost: number;
  revenueAtRisk14d: number;
  riskLevel: RiskLevel;
  recommendation: string;
}

export interface ProactiveAlert {
  id: string;
  companyId: string;
  module: AlertModule;
  productId?: string;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  summary: string;
  recommendedAction: string;
  metrics: {
    currentStock?: number;
    daysUntilStockout?: number | null;
    recommendedOrderQty?: number;
    revenueAtRisk?: number;
  };
  createdAt: string;
}

export interface DailySalesPoint {
  date: string;
  units: number;
  revenue: number;
}

export interface DashboardSnapshot {
  company: Company;
  generatedAt: string;
  kpis: {
    totalProducts: number;
    totalUnitsInStock: number;
    inventoryValueAtCost: number;
    criticalCount: number;
    warningCount: number;
    healthyCount: number;
    overstockCount: number;
    revenueLast14Days: number;
    unitsSoldLast14Days: number;
    totalRevenueAtRisk14d: number;
    totalRecommendedReorderCost: number;
  };
  spotlightForecast: StockForecast | null;
  forecasts: StockForecast[];
  alerts: ProactiveAlert[];
  salesSeries: DailySalesPoint[];
}

export interface BrainResponse {
  answer: string;
  mode: 'DETERMINISTIC' | 'HYBRID_LLM';
  referencedSkus: string[];
  suggestedActions: string[];
  generatedAt: string;
}
