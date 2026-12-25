import type { DailySalesPoint, StockForecast } from '@nexora/engine';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface OperationsChartsProps {
  salesSeries: DailySalesPoint[];
  forecasts: StockForecast[];
}

function barColor(risk: StockForecast['riskLevel']): string {
  switch (risk) {
    case 'CRITICAL':
      return '#FB7185';
    case 'WARNING':
      return '#FBBF24';
    case 'WATCH':
      return '#38BDF8';
    case 'OVERSTOCK':
      return '#A78BFA';
    default:
      return '#2DD4BF';
  }
}

export function OperationsCharts({ salesSeries, forecasts }: OperationsChartsProps) {
  const formattedSales = salesSeries.map((point) => ({
    ...point,
    label: point.date.slice(5).split('-').reverse().join('/'),
  }));

  const runwayData = forecasts.map((item) => ({
    name:
      item.productName.length > 18
        ? `${item.productName.slice(0, 17)}…`
        : item.productName,
    fullName: item.productName,
    days: item.daysUntilStockout !== null ? Math.min(Math.round(item.daysUntilStockout), 45) : 45,
    actualDays: item.daysUntilStockout,
    riskLevel: item.riskLevel,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Ritmo de Vendas (Últimos 14 dias)
            </h3>
            <p className="text-xs text-slate-400">Receita diária consolidada em R$</p>
          </div>
          <span className="rounded-md bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-300">
            Tendência
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedSales}>
              <defs>
                <linearGradient id="nexoraRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis
                dataKey="label"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `R$${val}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#071426',
                  borderColor: 'rgba(0,229,255,0.3)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [
                  value.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }),
                  'Receita',
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#00E5FF"
                strokeWidth={2.5}
                fill="url(#nexoraRevenueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0B1D36]/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Cobertura de Estoque por SKU (Dias)
            </h3>
            <p className="text-xs text-slate-400">
              Estimativa determinística (limitada a 45d no gráfico)
            </p>
          </div>
          <span className="rounded-md bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
            Risco de Ruptura
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={runwayData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.12)"
                horizontal={false}
              />
              <XAxis
                type="number"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 45]}
              />
              <YAxis
                type="category"
                dataKey="name"
                stroke="#CBD5E1"
                fontSize={11}
                width={126}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#071426',
                  borderColor: 'rgba(0,229,255,0.3)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(_value: number, _name: string, props: { payload?: { actualDays: number | null } }) => {
                  const actual = props.payload?.actualDays;
                  return [
                    actual !== null && actual !== undefined
                      ? `${Math.round(actual)} dias`
                      : 'Sem giro recente',
                    'Cobertura',
                  ];
                }}
              />
              <Bar dataKey="days" radius={[0, 6, 6, 0]} barSize={18}>
                {runwayData.map((entry) => (
                  <Cell key={entry.name} fill={barColor(entry.riskLevel)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
