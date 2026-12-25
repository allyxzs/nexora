# NEXORA — Proactive Intelligence System

> **See problems before they happen.**

A smart, AI-powered business management platform designed to identify operational risks, predict potential problems, and automate decision-making before they become costly. Combining predictive analytics, intelligent monitoring, financial insights, inventory management, and automated alerts into one unified ecosystem.

<p align="center">
  <img src="docs/assets/nexora-walkthrough.gif" alt="NEXORA — Walkthrough completo da interface" width="100%" />
</p>

---

## Interface & Demonstração Interativa

### Inteligência Proativa em Tempo Real (Venda Preditiva + Reposição em 1 Clique)

Antes mesmo de confirmar uma venda no drawer **Venda Rápida**, o motor determinístico projeta o novo saldo e os novos dias de cobertura; ao acionar **Simular reposição**, os KPIs, a **Saúde Operacional** e o destaque do **NEXORA BRAIN** são recalculados instantaneamente.

<p align="center">
  <img src="docs/assets/nexora-proactive-flow.gif" alt="NEXORA — Fluxo proativo de venda rápida e reposição em 1 clique" width="100%" />
</p>

### Galeria de Telas

| Dashboard de Operações & NEXORA BRAIN Spotlight | Matriz Determinística — NEXORA STOCK |
| :---------------------------------------------: | :----------------------------------: |
| ![Dashboard de Operações](docs/assets/01-dashboard.png) | ![NEXORA STOCK](docs/assets/02-stock-matrix.png) |
| *KPIs em tempo real, barra de cobertura vs. meta, gráficos interativos (Receita/Unidades) e Saúde Operacional na barra lateral.* | *Busca instantânea, filtros por risco, barras de cobertura por SKU, margem por produto e ajustes `-1 / +1 / +Repor`.* |

| Venda Rápida com Previsão de Impacto | Assistente NEXORA BRAIN (Zero Alucinação) |
| :----------------------------------: | :---------------------------------------: |
| ![Venda Rápida Preditiva](docs/assets/03-quick-sale-drawer.png) | ![NEXORA BRAIN](docs/assets/04-brain-assistant.png) |
| *Simulação determinística do impacto em estoque e dias de duração antes de confirmar o pedido.* | *Chat em linguagem natural ancorado 100% no painel de Contexto Determinístico ao Vivo, com SKUs citados e ações sugeridas.* |

<details>
<summary><strong>Ver Central de Alertas Priorizados</strong></summary>
<br />
<p align="center">
  <img src="docs/assets/05-alerts-center.png" alt="Central de Alertas Priorizados" width="100%" />
</p>
</details>

### Destaques de Experiência (UX)

- **Command Palette (`⌘K` / `Ctrl+K`):** busca instantânea por SKU, produto, navegação entre módulos e ações rápidas.
- **Saúde Operacional (0–100):** índice contínuo fixo na sidebar que reflete rupturas iminentes, itens em atenção e excesso de capital parado.
- **Venda Rápida Preditiva:** slide-over acessível de qualquer tela com simulação ao vivo de saldo e cobertura antes da baixa.
- **Reposição em 1 Clique:** acione a quantidade recomendada diretamente no Spotlight, na tabela de estoque ou na Central de Alertas.

---

## O Problema e a Proposta

Pequenos negócios perdem dinheiro diariamente por problemas que parecem pequenos até virarem prejuízo: produtos que acabam sem aviso, clientes que esquecem compromissos, contas esquecidas, falhas recorrentes em equipamentos e dados espalhados entre WhatsApp e planilhas.

O **NEXORA** não espera o proprietário perguntar o que está errado. Ele monitora a operação de forma contínua, calcula riscos com um **motor determinístico auditável** e usa o **NEXORA BRAIN** para explicar prioridades e recomendar ações antecipadas.

### Exemplo de Inteligência Proativa (MVP — NEXORA STOCK)

```text
NEXORA BRAIN • Atenção necessária
Estoque em risco: "Fone Bluetooth X" (NX-AUD-001)
• Estoque atual:       12 unidades
• Ritmo de vendas:     3 un./dia
• Previsão de duração: 4 dias
• Recomendação:        Considere solicitar 30 unidades para manter margem de segurança.
```

---

## Ecossistema de Módulos

| # | Módulo | Status | Papel na Plataforma |
| - | ------ | ------ | ------------------- |
| 01 | **NEXORA STOCK** | **Ativo (MVP)** | Velocidade de vendas, previsão de ruptura, ponto de reposição e detecção de excesso |
| 02 | **NEXORA CLIENTS** | Planejado (Fase 2) | Detecção de clientes inativos, compromissos não confirmados e histórico |
| 03 | **NEXORA FINANCE** | Planejado (Fase 3) | Contas a vencer, despesas incomuns e projeção de fluxo de caixa |
| 04 | **NEXORA GUARD** | Planejado (Fase 4) | Registro de defeitos, falhas recorrentes e manutenção preventiva |
| 05 | **NEXORA BRAIN** | **Ativo (MVP)** | Interpretação inteligente dos indicadores determinísticos em linguagem natural |

---

## Stack Tecnológica

| Camada | Tecnologia |
| ------ | ---------- |
| Frontend | React 19 + TypeScript + Vite |
| Interface | Tailwind CSS v4 (Identidade: Deep Blue `#071426`, Electric Cyan `#00E5FF`, White `#FFFFFF`) |
| Gráficos | Recharts |
| Aplicativo | PWA (`manifest.webmanifest`) |
| Backend | Node.js + TypeScript + Express + Zod |
| Motor de Previsão | `@nexora/engine` (100% determinístico + testes unitários com Vitest) |
| Banco & Auth | PostgreSQL + Supabase Auth / Realtime (`supabase/migrations/001_initial_schema.sql`) |
| Inteligência Artificial | Camada híbrida opcional via API de LLM compatível com OpenAI |

---

## Estrutura do Projeto

```text
nexora/
├── packages/engine/      # Motor determinístico de estoque, alertas e interpretador BRAIN
├── apps/api/             # API REST Node.js + TypeScript (pronta para PostgreSQL/Supabase)
├── apps/web/             # Dashboard de Operações React + Tailwind + Recharts (PWA)
├── supabase/             # Migração SQL com RLS e seed inicial
└── docs/                 # ROADMAP.md, ARCHITECTURE.md e assets/ (GIFs e screenshots)
```

---

## Como Executar Localmente

### Pré-requisitos
- Node.js `>= 20`
- pnpm `>= 10`

### 1. Instalar dependências

```bash
pnpm install
```

### 2. Configurar variáveis de ambiente (opcional)

```bash
cp .env.example .env
```

> Em modo local, a API inicia automaticamente com um conjunto de dados demonstrativo (incluindo o cenário do **Fone Bluetooth X**). Para conectar ao Supabase ou ativar respostas narrativas com LLM, preencha as chaves no arquivo `.env`.

### 3. Rodar API e Frontend juntos

```bash
pnpm dev
```

- **Frontend (Dashboard):** `http://localhost:5173`
- **API (Node.js):** `http://localhost:3001/api/health`

### 4. Testes, Typecheck e Build

```bash
pnpm typecheck
pnpm test
pnpm build
```

---

## Documentação Adicional

- **[Plano de MVP e Roadmap](docs/ROADMAP.md)** — Estratégia de entrega em fases e modelo SaaS.
- **[Arquitetura e Fórmulas](docs/ARCHITECTURE.md)** — Fórmulas do motor determinístico e referência da API.
- **[Esquema PostgreSQL / Supabase](supabase/migrations/001_initial_schema.sql)** — Tabelas, índices, triggers e Row-Level Security.

---

## Licença

Distribuído sob a licença [MIT](LICENSE).
