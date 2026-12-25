import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { z } from 'zod';
import { askNexoraBrain } from './llm.js';
import { InMemoryNexoraStore } from './store.js';

const app = express();
const store = new InMemoryNexoraStore();

const port = Number(process.env.PORT || 3001);
const corsOrigin = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

const companyPatchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  segment: z.string().min(2).max(120).optional(),
  cnpj: z.string().max(32).optional(),
  defaultLeadTimeDays: z.number().int().min(1).max(90).optional(),
  defaultSafetyDays: z.number().int().min(0).max(60).optional(),
  defaultTargetCoverageDays: z.number().int().min(3).max(180).optional(),
});

const createProductSchema = z.object({
  sku: z.string().min(2).max(40),
  name: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  supplier: z.string().min(2).max(120),
  currentStock: z.number().int().min(0),
  minStock: z.number().int().min(0),
  unitCost: z.number().min(0),
  unitPrice: z.number().min(0),
  leadTimeDays: z.number().int().min(1).max(90).optional(),
  safetyBufferDays: z.number().int().min(0).max(60).optional(),
  targetCoverageDays: z.number().int().min(3).max(180).optional(),
});

const updateProductSchema = createProductSchema.partial().omit({ sku: true });

const createSaleSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0).optional(),
  channel: z.enum(['BALCAO', 'WHATSAPP', 'ECOMMERCE', 'MARKETPLACE']).default('BALCAO'),
  soldAt: z.string().datetime().optional(),
});

const brainAskSchema = z.object({
  question: z.string().min(2).max(500),
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nexora-api',
    engine: 'deterministic-stock-v1',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/dashboard', (_req, res) => {
  res.json(store.getDashboardSnapshot());
});

app.get('/api/company', (_req, res) => {
  res.json(store.getCompany());
});

app.put('/api/company', (req, res) => {
  const parsed = companyPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados da empresa invalidos.', details: parsed.error.flatten() });
    return;
  }
  res.json(store.updateCompany(parsed.data));
});

app.get('/api/products', (_req, res) => {
  res.json(store.listProducts());
});

app.post('/api/products', (req, res) => {
  const parsed = createProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados do produto invalidos.', details: parsed.error.flatten() });
    return;
  }
  const product = store.createProduct(parsed.data);
  res.status(201).json(product);
});

app.patch('/api/products/:id', (req, res) => {
  const parsed = updateProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Atualizacao de produto invalida.', details: parsed.error.flatten() });
    return;
  }
  const updated = store.updateProduct(req.params.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'Produto nao encontrado.' });
    return;
  }
  res.json(updated);
});

app.delete('/api/products/:id', (req, res) => {
  const deleted = store.deleteProduct(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Produto nao encontrado.' });
    return;
  }
  res.status(204).send();
});

app.get('/api/sales', (req, res) => {
  const limit = Number(req.query.limit || 50);
  res.json(store.listSales(Number.isFinite(limit) ? Math.min(limit, 200) : 50));
});

app.post('/api/sales', (req, res) => {
  const parsed = createSaleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados da venda invalidos.', details: parsed.error.flatten() });
    return;
  }
  try {
    const result = store.recordSale(parsed.data);
    res.status(201).json({
      ...result,
      dashboard: store.getDashboardSnapshot(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao registrar venda.';
    res.status(400).json({ error: message });
  }
});

app.get('/api/alerts', (_req, res) => {
  const snapshot = store.getDashboardSnapshot();
  res.json(snapshot.alerts);
});

app.patch('/api/alerts/:id/acknowledge', (req, res) => {
  store.acknowledgeAlert(req.params.id);
  res.json({ id: req.params.id, status: 'ACKNOWLEDGED' });
});

app.post('/api/brain/ask', async (req, res) => {
  const parsed = brainAskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Envie uma pergunta valida.' });
    return;
  }
  const snapshot = store.getDashboardSnapshot();
  const reply = await askNexoraBrain(parsed.data.question, snapshot);
  res.json(reply);
});

app.listen(port, () => {
  console.log(`NEXORA API running on http://localhost:${port}`);
});
