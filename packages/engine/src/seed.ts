import type { Company, Product, SaleRecord } from './types.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysAgoIso(referenceDate: Date, daysAgo: number, hoursBeforeRef = 2): string {
  const msOffset = daysAgo * MS_PER_DAY + hoursBeforeRef * 60 * 60 * 1000;
  return new Date(referenceDate.getTime() - msOffset).toISOString();
}

export interface InitialDataset {
  company: Company;
  products: Product[];
  sales: SaleRecord[];
}

export function createDemoDataset(referenceDate: Date = new Date()): InitialDataset {
  const companyId = 'comp-nexora-demo';

  const company: Company = {
    id: companyId,
    name: 'NovaTech Store',
    segment: 'Varejo de Eletronicos e Acessorios',
    cnpj: '42.819.305/0001-74',
    currency: 'BRL',
    defaultLeadTimeDays: 5,
    defaultSafetyDays: 4,
    defaultTargetCoverageDays: 14,
    createdAt: daysAgoIso(referenceDate, 90),
  };

  const products: Product[] = [
    {
      id: 'prod-fone-x',
      companyId,
      sku: 'NX-AUD-001',
      name: 'Fone Bluetooth X',
      category: 'Audio',
      supplier: 'Distribuicao PulseTech',
      currentStock: 12,
      minStock: 10,
      unitCost: 89.9,
      unitPrice: 179.9,
      leadTimeDays: 5,
      safetyBufferDays: 5,
      targetCoverageDays: 14,
      updatedAt: referenceDate.toISOString(),
    },
    {
      id: 'prod-carregador-65w',
      companyId,
      sku: 'NX-PWR-014',
      name: 'Carregador GaN 65W USB-C',
      category: 'Energia',
      supplier: 'VoltLine Importadora',
      currentStock: 9,
      minStock: 8,
      unitCost: 74.0,
      unitPrice: 159.9,
      leadTimeDays: 6,
      safetyBufferDays: 4,
      targetCoverageDays: 16,
      updatedAt: referenceDate.toISOString(),
    },
    {
      id: 'prod-cabo-usbc',
      companyId,
      sku: 'NX-CAB-022',
      name: 'Cabo USB-C Trancado 2m',
      category: 'Acessorios',
      supplier: 'VoltLine Importadora',
      currentStock: 26,
      minStock: 15,
      unitCost: 14.5,
      unitPrice: 39.9,
      leadTimeDays: 4,
      safetyBufferDays: 4,
      targetCoverageDays: 15,
      updatedAt: referenceDate.toISOString(),
    },
    {
      id: 'prod-suporte-note',
      companyId,
      sku: 'NX-ERG-007',
      name: 'Suporte Aluminio Notebook',
      category: 'Ergonomia',
      supplier: 'DeskPro Brasil',
      currentStock: 42,
      minStock: 10,
      unitCost: 52.0,
      unitPrice: 129.9,
      leadTimeDays: 5,
      safetyBufferDays: 4,
      targetCoverageDays: 20,
      updatedAt: referenceDate.toISOString(),
    },
    {
      id: 'prod-mouse-silent',
      companyId,
      sku: 'NX-PER-019',
      name: 'Mouse Sem Fio Silent Pro',
      category: 'Perifericos',
      supplier: 'Distribuicao PulseTech',
      currentStock: 34,
      minStock: 12,
      unitCost: 48.0,
      unitPrice: 119.9,
      leadTimeDays: 5,
      safetyBufferDays: 4,
      targetCoverageDays: 18,
      updatedAt: referenceDate.toISOString(),
    },
    {
      id: 'prod-capa-tablet',
      companyId,
      sku: 'NX-CAS-031',
      name: 'Capa Magnetica Tablet 10"',
      category: 'Acessorios',
      supplier: 'CaseHub Atacado',
      currentStock: 78,
      minStock: 10,
      unitCost: 31.0,
      unitPrice: 79.9,
      leadTimeDays: 5,
      safetyBufferDays: 3,
      targetCoverageDays: 20,
      updatedAt: referenceDate.toISOString(),
    },
  ];

  const sales: SaleRecord[] = [];
  let seq = 1;

  const pushDailyPattern = (
    productId: string,
    unitPrice: number,
    dailyQuantities: number[],
    channel: SaleRecord['channel']
  ) => {
    dailyQuantities.forEach((qty, index) => {
      if (qty <= 0) return;
      const daysAgo = dailyQuantities.length - 1 - index;
      sales.push({
        id: `sale-seed-${String(seq++).padStart(4, '0')}`,
        companyId,
        productId,
        quantity: qty,
        unitPrice,
        totalAmount: Math.round(qty * unitPrice * 100) / 100,
        channel,
        soldAt: daysAgoIso(referenceDate, daysAgo, 1 + (index % 5)),
      });
    });
  };

  // Fone Bluetooth X: 3 un/dia (42 un em 14 dias -> 12 / 3 = 4 dias, recomenda pedir 30 un!)
  pushDailyPattern(
    'prod-fone-x',
    179.9,
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    'WHATSAPP'
  );

  // Carregador GaN 65W: ~2.1 un/dia -> ~4.3 dias (CRITICAL)
  pushDailyPattern(
    'prod-carregador-65w',
    159.9,
    [2, 1, 2, 2, 2, 2, 2, 2, 3, 2, 2, 3, 2, 2],
    'ECOMMERCE'
  );

  // Cabo USB-C: ~3.7 un/dia -> ~7 dias (WARNING)
  pushDailyPattern(
    'prod-cabo-usbc',
    39.9,
    [3, 4, 3, 4, 3, 4, 3, 4, 4, 3, 4, 4, 4, 4],
    'BALCAO'
  );

  // Suporte Notebook: ~1.5 un/dia -> ~28 dias (HEALTHY)
  pushDailyPattern(
    'prod-suporte-note',
    129.9,
    [1, 2, 1, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 2],
    'MARKETPLACE'
  );

  // Mouse Sem Fio: ~2.2 un/dia -> ~15.5 dias (WATCH)
  pushDailyPattern(
    'prod-mouse-silent',
    119.9,
    [2, 2, 2, 3, 2, 2, 2, 2, 3, 2, 2, 2, 3, 2],
    'BALCAO'
  );

  // Capa Magnetica Tablet: ~0.4 un/dia -> ~195 dias (OVERSTOCK)
  pushDailyPattern(
    'prod-capa-tablet',
    79.9,
    [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    'ECOMMERCE'
  );

  return { company, products, sales };
}
