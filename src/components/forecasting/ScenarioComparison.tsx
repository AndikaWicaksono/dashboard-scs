import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts'
import { TrendingUp, TrendingDown, Minus, CheckCircle, AlertTriangle, Target } from 'lucide-react'
import {
  SCENARIOS,
  YEAREND_BEST, YEAREND_EXPECTED, YEAREND_WORST,
  TOTAL_ACTUAL_YTD,
  RENEWAL_RATE_BEST, PREDICTED_RENEWAL_RATE, RENEWAL_RATE_WORST,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

interface ScenarioCardProps {
  name: 'Best Case' | 'Expected Case' | 'Worst Case'
  revenue: number
  netGrowth: number
  retention: number
  riskRevenue: number
  renewalRate: number
  color: string
  bg: string
  border: string
  icon: typeof CheckCircle
  assumptions: string[]
}

function ScenarioCard({ name, revenue, netGrowth, retention, riskRevenue, renewalRate, color, bg, border, icon: Icon, assumptions }: ScenarioCardProps) {
  const isPositive = netGrowth >= 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('rounded-2xl border p-5 flex flex-col gap-4', bg, border)}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Icon size={16} className={color} />
            <p className={cn('text-sm font-bold', color)}>{name}</p>
          </div>
          <p className={cn('text-2xl font-black mt-2', color)}>{formatCurrency(revenue, true)}</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">Year-End Revenue Forecast</p>
        </div>
        <div className={cn('text-right')}>
          <div className={cn('flex items-center gap-1 justify-end', isPositive ? 'text-green-400' : 'text-red-400')}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            <span className="text-xs font-semibold">{isPositive ? '+' : ''}{formatCurrency(netGrowth, true)}</span>
          </div>
          <p className="text-[10px] text-zinc-500">vs YTD</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Renewal Rate', value: `${renewalRate.toFixed(1)}%` },
          { label: 'Retention', value: `${retention.toFixed(1)}%` },
          { label: 'Risk Exposure', value: formatCurrency(riskRevenue, true) },
        ].map(m => (
          <div key={m.label} className="rounded-lg bg-zinc-950/50 px-3 py-2.5 text-center">
            <p className="text-[10px] text-zinc-500 font-medium">{m.label}</p>
            <p className="text-sm font-bold text-zinc-200 mt-0.5">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        {assumptions.map((a, i) => (
          <div key={i} className="flex items-start gap-2">
            <Minus size={10} className={cn('mt-0.5 flex-shrink-0', color)} />
            <p className="text-[10px] text-zinc-400">{a}</p>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

const CHART_COMPARISON = [
  {
    metric: 'Revenue',
    best: YEAREND_BEST,
    expected: YEAREND_EXPECTED,
    worst: YEAREND_WORST,
  },
  {
    metric: 'Net Growth',
    best: SCENARIOS.best.netGrowth,
    expected: SCENARIOS.expected.netGrowth,
    worst: SCENARIOS.worst.netGrowth,
  },
  {
    metric: 'Risk Exposure',
    best: SCENARIOS.best.riskRevenue,
    expected: SCENARIOS.expected.riskRevenue,
    worst: SCENARIOS.worst.riskRevenue,
  },
]

export function ScenarioComparison() {
  const scenarios: ScenarioCardProps[] = [
    {
      name: 'Best Case',
      revenue: YEAREND_BEST,
      netGrowth: SCENARIOS.best.netGrowth,
      retention: SCENARIOS.best.retentionRate,
      riskRevenue: SCENARIOS.best.riskRevenue,
      renewalRate: RENEWAL_RATE_BEST,
      color: 'text-green-400',
      bg: 'bg-green-500/5',
      border: 'border-green-500/25',
      icon: CheckCircle,
      assumptions: [
        '95% renewal rate across expiring contracts',
        '30% cross-sell opportunity conversion',
        '2% churn rate — strong retention actions',
        '20% growth from new wins and pipeline',
      ],
    },
    {
      name: 'Expected Case',
      revenue: YEAREND_EXPECTED,
      netGrowth: SCENARIOS.expected.netGrowth,
      retention: SCENARIOS.expected.retentionRate,
      riskRevenue: SCENARIOS.expected.riskRevenue,
      renewalRate: PREDICTED_RENEWAL_RATE,
      color: 'text-purple-400',
      bg: 'bg-purple-500/5',
      border: 'border-purple-500/25',
      icon: Target,
      assumptions: [
        `${PREDICTED_RENEWAL_RATE.toFixed(0)}% renewal rate (health-weighted prediction)`,
        '10% cross-sell conversion — current pipeline cadence',
        `${SCENARIOS.expected.retentionRate.toFixed(0)}% retention — standard account management`,
        '5% growth from incremental pipeline activity',
      ],
    },
    {
      name: 'Worst Case',
      revenue: YEAREND_WORST,
      netGrowth: SCENARIOS.worst.netGrowth,
      retention: SCENARIOS.worst.retentionRate,
      riskRevenue: SCENARIOS.worst.riskRevenue,
      renewalRate: RENEWAL_RATE_WORST,
      color: 'text-red-400',
      bg: 'bg-red-500/5',
      border: 'border-red-500/25',
      icon: AlertTriangle,
      assumptions: [
        '75% renewal rate — high-risk accounts fail',
        '3% cross-sell conversion — market headwinds',
        '15% churn — significant account losses',
        'Flat growth — no new pipeline materializes',
      ],
    },
  ]

  const delta = YEAREND_BEST - YEAREND_WORST
  const deltaYtd = TOTAL_ACTUAL_YTD

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Target size={14} className="text-purple-400" />
          Scenario Comparison — Best / Expected / Worst
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Revenue range: {formatCurrency(YEAREND_WORST, true)} – {formatCurrency(YEAREND_BEST, true)} ·
          Spread: {formatCurrency(delta, true)} · YTD Actual: {formatCurrency(deltaYtd, true)}
        </p>
      </div>

      {/* Scenario cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 px-5 pb-5">
        {scenarios.map(s => (
          <ScenarioCard key={s.name} {...s} />
        ))}
      </div>

      {/* Comparison chart */}
      <div className="px-5 pb-5">
        <p className="text-xs font-medium text-zinc-400 mb-3">Scenario Comparison Chart</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={CHART_COMPARISON} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
            <XAxis dataKey="metric" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false}
              tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} width={72} />
            <RechartsTooltip
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
              formatter={(v: unknown) => [formatCurrency(Number(v), true), '']}
            />
            <Legend
              formatter={(value: unknown) => <span style={{ color: '#A1A1AA', fontSize: 11 }}>{String(value)}</span>}
            />
            <Bar dataKey="best"     name="Best Case"     fill="#22C55E" radius={[4, 4, 0, 0]} opacity={0.85} />
            <Bar dataKey="expected" name="Expected Case" fill="#9333EA" radius={[4, 4, 0, 0]} opacity={0.85} />
            <Bar dataKey="worst"    name="Worst Case"    fill="#EF4444" radius={[4, 4, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
}
