import { useState } from 'react';
import type { DailySalesPoint, StockForecast } from '@nexora/engine';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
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
  const [metric, setMetric] = useState<'revenue' | 'units'>('revenue');

  const formattedSales = salesSeries.map((point) => ({
    ...point,
    label: point.date.slice(5).split('-').reverse().join('/'),
  }));

  const runwayData = forecasts.map((item) => ({
    name:
      item.productName.length > 20
        ? `${item.productName.slice(0, 19)}…`
        : item.productName,
    fullName: item.productName,
    days:
      item.daysUntilStockout !== null
        ? Math.min(Math.round(item.daysUntilStockout), 45)
        : 45,
    actualDays: item.daysUntilStockout,
    riskLevel: item.riskLevel,
  }));

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Sales Trend Chart */}
      <div className="nexora-card rounded-2xl p-5 xl:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              Ritmo de Vendas (Últimos 14 dias)
            </h3>
            <p className="text-xs text-slate-400">
              {metric === 'revenue'
                ? 'Receita diária consolidada em R$'
                : 'Volume diário de unidades escoadas'}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-white/10 bg-[#050E1D]/80 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMetric('revenue')}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                metric === 'revenue'
                  ? 'bg-cyan-400 text-[#050E1D]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Receita (R$)
            </button>
            <button
              type="button"
              onClick={() => setMetric('units')}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                metric === 'units'
                  ? 'bg-cyan-400 text-[#050E1D]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Unidades
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedSales}>
              <defs>
                <linearGradient id="nexoraSalesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) =>
                  metric === 'revenue' ? `R$${val}` : `${val} un`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(5, 14, 29, 0.96)',
                  borderColor: 'rgba(0, 229, 255, 0.35)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
                }}
                formatter={(value: number) =>
                  metric === 'revenue'
                    ? [
                        value.toLocaleString('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }),
                        'Receita',
                      ]
                    : [`${value} unidades`, 'Volume']
                }
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke="#00E5FF"
                strokeWidth={2.5}
                dot={{ r: 2.5, fill: '#00E5FF', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#FFFFFF', stroke: '#00E5FF', strokeWidth: 2 }}
                fill="url(#nexoraSalesGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stock Runway Chart */}
      <div className="nexora-card rounded-2xl p-5 xl:col-span-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Cobertura por SKU (Dias)
            </h3>
            <p className="text-xs text-slate-400">
              Linha tracejada: zona crítica de lead time (5d)
            </p>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            Crítico
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Atenção
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Monitorar
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Saudável
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Excesso
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={runwayData} layout="vertical" margin={{ left: 4, right: 14 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.1)"
                horizontal={false}
              />
              <XAxis
                type="number"
                stroke="#64748B"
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
                width={136}
                tickLine={false}
                axisLine={false}
              />
              <ReferenceLine
                x={5}
                stroke="#FB7185"
                strokeDasharray="4 4"
                strokeOpacity={0.75}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(5, 14, 29, 0.96)',
                  borderColor: 'rgba(0, 229, 255, 0.35)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(
                  _value: number,
                  _name: string,
                  props: { payload?: { actualDays: number | null; fullName: string } }
                ) => {
                  const actual = props.payload?.actualDays;
                  return [
                    actual !== null && actual !== undefined
                      ? `${Math.round(actual)} dias`
                      : 'Sem giro recente',
                    'Cobertura',
                  ];
                }}
              />
              <Bar dataKey="days" radius={[0, 6, 6, 0]} barSize={16}>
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
