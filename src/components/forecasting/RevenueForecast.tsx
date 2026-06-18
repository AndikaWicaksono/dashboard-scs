import { useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Calendar, BarChart2 } from 'lucide-react'
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import {
  MONTHLY_CHART_DATA,
  MONTHLY_BASELINE,
  TOTAL_ACTUAL_YTD,
  Q3_EXPECTED, Q3_BEST, Q3_WORST,
  Q4_EXPECTED, Q4_BEST, Q4_WORST,
  YEAREND_EXPECTED, YEAREND_BEST, YEAREND_WORST,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

type ViewMode = 'monthly' | 'quarterly' | 'annual'

const QUARTERLY_DATA = [
  {
    label: 'Q1 (Jan–Mar)',
    actual: 70194358700,
    expected: 70194358700,
    best: 70194358700,
    worst: 70194358700,
    isForecast: false,
  },
  {
    label: 'Q2 (Apr–Jun)',
    actual: null,
    expected: Math.round(22743979542 + 69066161906 + MONTHLY_CHART_DATA[5].expected),
    best:     Math.round(22743979542 + 69066161906 + MONTHLY_CHART_DATA[5].best),
    worst:    Math.round(22743979542 + 69066161906 + MONTHLY_CHART_DATA[5].worst),
    isForecast: true,
  },
  {
    label: 'Q3 (Jul–Sep)',
    actual: null,
    expected: Math.round(Q3_EXPECTED),
    best:     Math.round(Q3_BEST),
    worst:    Math.round(Q3_WORST),
    isForecast: true,
  },
  {
    label: 'Q4 (Okt–Des)',
    actual: null,
    expected: Math.round(Q4_EXPECTED),
    best:     Math.round(Q4_BEST),
    worst:    Math.round(Q4_WORST),
    isForecast: true,
  },
]

const ANNUAL_DATA = [
  {
    label: 'Year End 2026',
    actual: null,
    expected: Math.round(YEAREND_EXPECTED),
    best:     Math.round(YEAREND_BEST),
    worst:    Math.round(YEAREND_WORST),
    isForecast: true,
  },
]

const TABS: { id: ViewMode; label: string; icon: typeof Calendar }[] = [
  { id: 'monthly',   label: 'Monthly',   icon: Calendar },
  { id: 'quarterly', label: 'Quarterly', icon: BarChart2 },
  { id: 'annual',    label: 'Annual',    icon: TrendingUp },
]

const tick = (v: unknown) => formatCurrency(Number(v), true)

export function RevenueForecast() {
  const [view, setView] = useState<ViewMode>('monthly')

  const chartData = view === 'monthly' ? MONTHLY_CHART_DATA
    : view === 'quarterly' ? QUARTERLY_DATA
    : ANNUAL_DATA

  const summaryRows = [
    { label: 'Q3 Forecast (Expected)', value: Q3_EXPECTED, best: Q3_BEST, worst: Q3_WORST },
    { label: 'Q4 Forecast (Expected)', value: Q4_EXPECTED, best: Q4_BEST, worst: Q4_WORST },
    { label: 'Year-End Revenue',       value: YEAREND_EXPECTED, best: YEAREND_BEST, worst: YEAREND_WORST },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <TrendingUp size={14} className="text-purple-400" />
            Revenue Forecast Center
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Baseline: {formatCurrency(MONTHLY_BASELINE, true)}/mo · YTD actual: {formatCurrency(TOTAL_ACTUAL_YTD, true)}
          </p>
        </div>
        <div className="flex gap-1">
          {TABS.map(tab => {
            const TabIcon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
                  view === tab.id
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800',
                )}
              >
                <TabIcon size={11} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="fcBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9333EA" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#9333EA" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={tick} width={72} />
            <RechartsTooltip
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
              formatter={(v: unknown) => [formatCurrency(Number(v), true), '']}
              labelStyle={{ color: '#A1A1AA', marginBottom: 4 }}
            />
            <Legend
              formatter={(value: unknown) => <span style={{ color: '#A1A1AA', fontSize: 11 }}>{String(value)}</span>}
            />
            {view === 'monthly' && (
              <ReferenceLine x="Mei" stroke="#9333EA" strokeDasharray="4 4" label={{ value: 'Actual', fill: '#9333EA', fontSize: 10 }} />
            )}
            {/* Confidence band: best to worst */}
            <Area
              dataKey="best"
              name="Best Case"
              fill="url(#fcBand)"
              stroke="#22C55E"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
            <Area
              dataKey="worst"
              name="Worst Case"
              fill="#0F0F23"
              stroke="#EF4444"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
            <Line
              dataKey="expected"
              name="Expected"
              stroke="#9333EA"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="actual"
              name="Actual"
              stroke="#22C55E"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#22C55E' }}
              connectNulls={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Summary table */}
      <div className="px-5 pb-5">
        <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="text-left px-4 py-2.5 text-zinc-500 font-medium">Period</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Expected</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Best Case</th>
                <th className="text-right px-4 py-2.5 text-zinc-500 font-medium">Worst Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {summaryRows.map((row, i) => (
                <tr key={i} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-zinc-300">{row.label}</td>
                  <td className="px-4 py-3 text-right font-semibold text-purple-300">{formatCurrency(row.value, true)}</td>
                  <td className="px-4 py-3 text-right text-green-400">{formatCurrency(row.best, true)}</td>
                  <td className="px-4 py-3 text-right text-red-400">{formatCurrency(row.worst, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
