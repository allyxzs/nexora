import crypto from 'node:crypto';
import {
  buildDashboardSnapshot,
  createDemoDataset,
  type Company,
  type DashboardSnapshot,
  type Product,
  type SaleRecord,
} from '@nexora/engine';

export interface CreateProductInput {
  sku: string;
  name: string;
  category: string;
  supplier: string;
  currentStock: number;
  minStock: number;
  unitCost: number;
  unitPrice: number;
  leadTimeDays?: number;
  safetyBufferDays?: number;
  targetCoverageDays?: number;
}

export interface UpdateProductInput {
  name?: string;
  category?: string;
  supplier?: string;
  currentStock?: number;
  minStock?: number;
  unitCost?: number;
  unitPrice?: number;
  leadTimeDays?: number;
  safetyBufferDays?: number;
  targetCoverageDays?: number;
}

export interface CreateSaleInput {
  productId: string;
  quantity: number;
  unitPrice?: number;
  channel: SaleRecord['channel'];
  soldAt?: string;
}

/**
 * In-memory operational store seeded with realistic NEXORA STOCK data.
 * Designed behind a clear interface so PostgreSQL / Supabase can be
 * plugged in without changing route handlers or engine calculations.
 */
export class InMemoryNexoraStore {
  private company: Company;
  private products: Product[];
  private sales: SaleRecord[];
  private acknowledgedAlerts = new Set<string>();

  constructor() {
    const seed = createDemoDataset(new Date());
    this.company = seed.company;
    this.products = seed.products;
    this.sales = seed.sales;
  }

  getCompany(): Company {
    return this.company;
  }

  updateCompany(patch: Partial<Omit<Company, 'id' | 'createdAt'>>): Company {
    this.company = {
      ...this.company,
      ...patch,
    };
    return this.company;
  }

  listProducts(): Product[] {
    return [...this.products];
  }

  getProduct(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  createProduct(input: CreateProductInput): Product {
    const now = new Date().toISOString();
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      companyId: this.company.id,
      sku: input.sku.trim().toUpperCase(),
      name: input.name.trim(),
      category: input.category.trim(),
      supplier: input.supplier.trim(),
      currentStock: input.currentStock,
      minStock: input.minStock,
      unitCost: input.unitCost,
      unitPrice: input.unitPrice,
      leadTimeDays: input.leadTimeDays ?? this.company.defaultLeadTimeDays,
      safetyBufferDays: input.safetyBufferDays ?? this.company.defaultSafetyDays,
      targetCoverageDays:
        input.targetCoverageDays ?? this.company.defaultTargetCoverageDays,
      updatedAt: now,
    };
    this.products.unshift(product);
    return product;
  }

  updateProduct(id: string, patch: UpdateProductInput): Product | null {
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const updated: Product = {
      ...this.products[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.products[idx] = updated;
    return updated;
  }

  deleteProduct(id: string): boolean {
    const before = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    return this.products.length < before;
  }

  listSales(limit = 50): SaleRecord[] {
    return [...this.sales]
      .sort((a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime())
      .slice(0, limit);
  }

  recordSale(input: CreateSaleInput): { sale: SaleRecord; product: Product } {
    const product = this.products.find((p) => p.id === input.productId);
    if (!product) {
      throw new Error('Produto nao encontrado.');
    }
    if (input.quantity > product.currentStock) {
      throw new Error(
        `Estoque insuficiente para "${product.name}". Disponivel: ${product.currentStock} un.`
      );
    }

    const unitPrice = input.unitPrice ?? product.unitPrice;
    const sale: SaleRecord = {
      id: `sale-${crypto.randomUUID().slice(0, 8)}`,
      companyId: this.company.id,
      productId: product.id,
      quantity: input.quantity,
      unitPrice,
      totalAmount: Math.round(input.quantity * unitPrice * 100) / 100,
      channel: input.channel,
      soldAt: input.soldAt ?? new Date().toISOString(),
    };

    product.currentStock -= input.quantity;
    product.updatedAt = new Date().toISOString();
    this.sales.push(sale);

    return { sale, product };
  }

  acknowledgeAlert(alertId: string): void {
    this.acknowledgedAlerts.add(alertId);
  }

  getDashboardSnapshot(): DashboardSnapshot {
    return buildDashboardSnapshot(
      this.company,
      this.products,
      this.sales,
      this.acknowledgedAlerts,
      new Date()
    );
  }
}
