# NEXORA — Plano de MVP e Roadmap de Expansão

> **Tagline:** *See problems before they happen.*

Este documento organiza a execução incremental do **NEXORA** para entregar valor real rapidamente, evitando construir cinco módulos complexos simultaneamente antes de validar a adoção em pequenos negócios.

---

## Princípio Arquitetural Central

A inteligência artificial no NEXORA **não inventa previsões**. A plataforma separa rigorosamente duas camadas:

1. **Motor Determinístico (`@nexora/engine`):** calcula velocidade de vendas, dias restantes de estoque, ponto de pedido, receita em risco e regras de severidade de forma auditável e reproduzível.
2. **Camada de Interpretação (`NEXORA BRAIN`):** traduz os cálculos determinísticos em explicações executivas, respostas em linguagem natural e recomendações acionáveis.

---

## Fase 1 — MVP Funcional: NEXORA STOCK (Base Atual)

**Objetivo:** entregar um produto utilizável para pequenos varejistas e prestadores com estoque físico anteciparem rupturas e excessos.

### Escopo entregue na base inicial
- **Cadastro de empresas:** perfil operacional e parâmetros padrão de prazo de entrega (lead time), margem de segurança e cobertura-alvo.
- **Cadastro de produtos e estoque:** SKU, categoria, fornecedor, custo, preço de venda, estoque atual e mínimo.
- **Registro de vendas:** baixa imediata de estoque com histórico por canal (`Balcão`, `WhatsApp`, `E-commerce`, `Marketplace`).
- **Motor determinístico de previsão (`@nexora/engine`):** média ponderada (7d/14d), detecção de tendência, previsão de ruptura em dias, sugestão de compra e receita em risco.
- **Central de alertas proativos:** priorização automática por criticidade (`CRITICAL`, `WARNING`, `INFO`) com reconhecimento de alertas.
- **Assistente NEXORA BRAIN:** respostas em linguagem natural ancoradas nos indicadores calculados, com suporte opcional a API de LLM compatível com OpenAI.
- **Dashboard de operações:** KPIs executivos, card de destaque NEXORA BRAIN e gráficos Recharts com suporte PWA.
- **Esquema PostgreSQL / Supabase:** migração SQL pronta com políticas de Row-Level Security (RLS).

### Próximos passos imediatos da Fase 1 (Produção)
- Conectar o repositório da API (`apps/api`) ao PostgreSQL/Supabase via cliente persistente.
- Ativar autenticação com **Supabase Auth** (login, cadastro e multi-tenant real por empresa).
- Habilitar atualizações em tempo real com **Supabase Realtime** na Central de Alertas.
- Importação rápida de produtos e vendas via CSV/planilha e notificações por WhatsApp/E-mail.

---

## Fase 2 — NEXORA CLIENTS (Inteligência de Relacionamento)

**Objetivo:** evitar perda silenciosa de faturamento por clientes esquecidos ou agendamentos perdidos.

- Detecção determinística de clientes inativos com base no ciclo médio de recompra.
- Monitoramento de compromissos/agendamentos não confirmados.
- Histórico unificado de atendimentos e sugestões de reativação pelo NEXORA BRAIN.

---

## Fase 3 — NEXORA FINANCE (Monitoramento Financeiro)

**Objetivo:** antecipar apertos de caixa e despesas fora do padrão.

- Alertas de contas a pagar/receber próximas do vencimento.
- Detecção estatística de despesas incomuns por categoria.
- Projeção determinística de fluxo de caixa (7, 15 e 30 dias) integrada às compras sugeridas pelo NEXORA STOCK.

---

## Fase 4 — NEXORA GUARD (Prevenção Operacional)

**Objetivo:** reduzir paradas não planejadas de equipamentos e falhas recorrentes.

- Registro estruturado de defeitos e incidentes operacionais.
- Identificação automática de falhas recorrentes por equipamento ou processo.
- Calendário preventivo com alertas antecipados de manutenção.

---

## Fase 5 — NEXORA BRAIN Unificado & Modelo SaaS

**Objetivo:** cruzar sinais entre todos os módulos e escalar como SaaS recorrente.

- Correlação cross-module (ex.: impacto de ruptura de estoque no fluxo de caixa e na retenção de clientes).
- Automações configuráveis (rascunho de pedido ao fornecedor, lembrete automático de cobrança).
- Planos de assinatura e billing recorrente:

| Plano        | Preço Hipotético | Foco |
| ------------ | ---------------- | ---- |
| Starter      | Gratuito         | 1 empresa, NEXORA STOCK básico, até 50 SKUs |
| Professional | R$ 39,90/mês     | SKUs ilimitados, alertas proativos e NEXORA BRAIN |
| Business     | R$ 89,90/mês     | Múltiplos módulos (Stock, Clients, Finance, Guard) + equipe |
| Enterprise   | Personalizado    | Multi-unidades, integrações ERP/PDV e SLA dedicado |
