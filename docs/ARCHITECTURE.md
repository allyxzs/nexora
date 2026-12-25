# Arquitetura Técnica — NEXORA

## Visão Geral do Monorepo

O projeto utiliza **pnpm workspaces** com separação clara entre regras de negócio puras, backend HTTP e interface web:

```text
nexora/
├── packages/
│   └── engine/          # @nexora/engine — Motor determinístico de previsão, risco, alertas e BRAIN
├── apps/
│   ├── api/             # @nexora/api — REST API Node.js + TypeScript + Express + Zod
│   └── web/             # @nexora/web — Dashboard React + TypeScript + Tailwind CSS + Recharts (PWA)
├── supabase/
│   ├── migrations/      # Esquema PostgreSQL + RLS para Supabase Auth
│   └── seed.sql         # Dados demonstrativos reproduzíveis
└── docs/
    ├── ARCHITECTURE.md  # Este documento
    └── ROADMAP.md       # Plano do MVP e expansão por fases
```

---

## Fórmulas do Motor Determinístico (`@nexora/engine`)

Para cada produto $p$, a partir do histórico de vendas $S$:

1. **Velocidade diária ponderada (`dailyVelocity`):**
   $$v = 0{,}6 \cdot \frac{\text{vendas}_{7d}}{7} + 0{,}4 \cdot \frac{\text{vendas}_{14d}}{14}$$
   Caso não haja vendas nos últimos 14 dias, utiliza-se $\frac{\text{vendas}_{30d}}{30}$.

2. **Previsão de duração (`daysUntilStockout`):**
   $$d = \frac{\text{estoqueAtual}}{v} \quad (v > 0)$$

3. **Classificação de risco (`riskLevel`):**
   - `CRITICAL`: estoque zerado ou $d \le \text{leadTimeDays}$
   - `WARNING`: $d \le \text{leadTimeDays} + \text{safetyBufferDays}$
   - `WATCH`: $d \le \text{targetCoverageDays}$
   - `OVERSTOCK`: $d \ge 60$ dias (ou alto estoque sem giro)
   - `HEALTHY`: demais casos

4. **Quantidade sugerida de reposição (`recommendedOrderQty`):**
   $$\text{alvo} = \max\left(2 \cdot \text{minStock},\ \lceil v \cdot \text{targetCoverageDays} \rceil\right)$$
   $$\text{pedido} = \max(0,\ \text{alvo} - \text{estoqueAtual})$$

5. **Receita potencial em risco em 14 dias (`revenueAtRisk14d`):**
   Para itens `CRITICAL` ou `WARNING`, calcula os dias descobertos no horizonte de 14 dias multiplicados pela velocidade diária e pelo preço unitário.

---

## Endpoints da API (`apps/api`)

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| `GET` | `/api/health` | Status do serviço e versão do motor |
| `GET` | `/api/dashboard` | Snapshot consolidado (KPIs, previsões, alertas, série de vendas) |
| `GET` / `PUT` | `/api/company` | Consulta e atualização do cadastro da empresa |
| `GET` / `POST` | `/api/products` | Listagem e cadastro de produtos |
| `PATCH` / `DELETE` | `/api/products/:id` | Ajuste de estoque/parâmetros ou remoção |
| `GET` / `POST` | `/api/sales` | Histórico e registro de vendas (recalcula estoque e previsões) |
| `GET` | `/api/alerts` | Lista de alertas proativos gerados pelo motor |
| `PATCH` | `/api/alerts/:id/acknowledge` | Marca um alerta como ciente |
| `POST` | `/api/brain/ask` | Consulta ao NEXORA BRAIN (determinístico ou híbrido com LLM) |

---

## Camada de IA Híbrida (`NEXORA BRAIN`)

- **Sem `LLM_API_KEY`:** responde instantaneamente via interpretador determinístico em `@nexora/engine`.
- **Com `LLM_API_KEY`:** injeta o snapshot calculado pelo motor no prompt de sistema (`temperature: 0.2`) para gerar linguagem natural mais fluida sem permitir que o modelo invente quantidades ou datas.
