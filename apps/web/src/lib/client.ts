import {
  buildDashboardSnapshot,
  buildDeterministicBrainResponse,
  createDemoDataset,
  type BrainResponse,
  type Company,
  type DashboardSnapshot,
  type Product,
  type SaleRecord,
} from '@nexora/engine';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api';

// Local deterministic fallback store so the dashboard works even without a running backend
const fallbackSeed = createDemoDataset(new Date());
let localCompany: Company = fallbackSeed.company;
let localProducts: Product[] = [...fallbackSeed.products];
let localSales: SaleRecord[] = [...fallbackSeed.sales];
const localAckAlerts = new Set<string>();

function localSnapshot(): DashboardSnapshot {
  return buildDashboardSnapshot(
    localCompany,
    localProducts,
    localSales,
    localAckAlerts,
    new Date()
  );
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export interface DataModeState {
  snapshot: DashboardSnapshot;
  products: Product[];
  sales: SaleRecord[];
  source: 'API' | 'LOCAL_ENGINE';
}

export async function loadOperationalState(): Promise<DataModeState> {
  try {
    const [snapshot, products, sales] = await Promise.all([
      apiRequest<DashboardSnapshot>('/dashboard'),
      apiRequest<Product[]>('/products'),
      apiRequest<SaleRecord[]>('/sales?limit=40'),
    ]);
    return { snapshot, products, sales, source: 'API' };
  } catch {
    return {
      snapshot: localSnapshot(),
      products: [...localProducts],
      sales: [...localSales].sort(
        (a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime()
      ),
      source: 'LOCAL_ENGINE',
    };
  }
}

export interface NewProductPayload {
  sku: string;
  name: string;
  category: string;
  supplier: string;
  currentStock: number;
  minStock: number;
  unitCost: number;
  unitPrice: number;
  leadTimeDays: number;
}

export async function createProduct(
  payload: NewProductPayload,
  source: 'API' | 'LOCAL_ENGINE'
): Promise<Product> {
  if (source === 'API') {
    return apiRequest<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const product: Product = {
    id: `prod-${Math.random().toString(36).slice(2, 10)}`,
    companyId: localCompany.id,
    sku: payload.sku.trim().toUpperCase(),
    name: payload.name.trim(),
    category: payload.category.trim(),
    supplier: payload.supplier.trim(),
    currentStock: payload.currentStock,
    minStock: payload.minStock,
    unitCost: payload.unitCost,
    unitPrice: payload.unitPrice,
    leadTimeDays: payload.leadTimeDays,
    safetyBufferDays: localCompany.defaultSafetyDays,
    targetCoverageDays: localCompany.defaultTargetCoverageDays,
    updatedAt: new Date().toISOString(),
  };
  localProducts = [product, ...localProducts];
  return product;
}

export async function adjustProductStock(
  productId: string,
  newStock: number,
  source: 'API' | 'LOCAL_ENGINE'
): Promise<void> {
  if (source === 'API') {
    await apiRequest(`/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ currentStock: newStock }),
    });
    return;
  }
  localProducts = localProducts.map((p) =>
    p.id === productId
      ? { ...p, currentStock: newStock, updatedAt: new Date().toISOString() }
      : p
  );
}

export async function registerSale(
  payload: {
    productId: string;
    quantity: number;
    channel: SaleRecord['channel'];
  },
  source: 'API' | 'LOCAL_ENGINE'
): Promise<void> {
  if (source === 'API') {
    await apiRequest('/sales', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return;
  }
  const product = localProducts.find((p) => p.id === payload.productId);
  if (!product) throw new Error('Produto nao encontrado.');
  if (payload.quantity > product.currentStock) {
    throw new Error(`Estoque insuficiente (${product.currentStock} un. disponiveis).`);
  }
  product.currentStock -= payload.quantity;
  product.updatedAt = new Date().toISOString();
  localSales.push({
    id: `sale-${Math.random().toString(36).slice(2, 10)}`,
    companyId: localCompany.id,
    productId: product.id,
    quantity: payload.quantity,
    unitPrice: product.unitPrice,
    totalAmount: Math.round(payload.quantity * product.unitPrice * 100) / 100,
    channel: payload.channel,
    soldAt: new Date().toISOString(),
  });
}

export async function acknowledgeAlert(
  alertId: string,
  source: 'API' | 'LOCAL_ENGINE'
): Promise<void> {
  if (source === 'API') {
    await apiRequest(`/alerts/${alertId}/acknowledge`, { method: 'PATCH' });
    return;
  }
  localAckAlerts.add(alertId);
}

export async function updateCompanyProfile(
  patch: Partial<Company>,
  source: 'API' | 'LOCAL_ENGINE'
): Promise<Company> {
  if (source === 'API') {
    return apiRequest<Company>('/company', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
  }
  localCompany = { ...localCompany, ...patch };
  return localCompany;
}

export async function askBrain(
  question: string,
  snapshot: DashboardSnapshot,
  source: 'API' | 'LOCAL_ENGINE'
): Promise<BrainResponse> {
  if (source === 'API') {
    return apiRequest<BrainResponse>('/brain/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  }
  return buildDeterministicBrainResponse(question, snapshot);
}
