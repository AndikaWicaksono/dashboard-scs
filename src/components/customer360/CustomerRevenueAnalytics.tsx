import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, BarChart2, Trophy } from 'lucide-react'
import type { Customer } from '@/types'
import { monthlyRevenues, customers } from '@/data'
import { ChartCard } from '@/components/common'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function fmtAxis(v: number) {
  if (v >= 1e9) return `${(v / 1e9).toFixed(0)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)}M`
  return String(v)
}

function KpiStatCard({
  label, value, sub, icon, color, positive, index,
}: {
  label: string; value: string; sub: string; icon: React.ReactNode; color: string; positive?: boolean; index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.06 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-xl p-4 flex items-start gap-3 hover:border-zinc-700/80 transition-colors"
    >
      <div className="size-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}20`, color }}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-lg font-bold text-white truncate">{value}</p>
        <p className={cn('text-[10px] mt-0.5', positive === undefined ? 'text-zinc-600' : positive ? 'text-emerald-400' : 'text-red-400')}>
          {sub}
        </p>
      </div>
    </motion.div>
  )
}

export function CustomerRevenueAnalytics({ customer }: Props) {
  const data = useMemo(() => {
    const myRevs = monthlyRevenues.filter(r => r.customerId === customer.id && r.year === 2026)

    const trend = MONTH_LABELS.map((label, i) => {
      const m = i + 1
      const rev = myRevs.filter(r => r.month === m).reduce((s, r) => s + r.revenue, 0)
      return { label, month: m, revenue: rev, isActual: m <= 5 }
    })

    const actualMonths = trend.filter(t => t.isActual)
    const ytd = actualMonths.reduce((s, t) => s + t.revenue, 0)
    const activeActual = actualMonths.filter(t => t.revenue > 0)
    const avgMonthly = activeActual.length > 0 ? ytd / activeActual.length : 0

    const apr = trend.find(t => t.month === 4)?.revenue ?? 0
    const may = trend.find(t => t.month === 5)?.revenue ?? 0
    const growth = apr > 0 ? ((may - apr) / apr) * 100 : null

    const sorted = [...customers].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
    const rank = sorted.findIndex(c => c.id === customer.id) + 1
    const totalAll = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const pct = totalAll > 0 ? (customer.totalRevenue2026 / totalAll) * 100 : 0

    return { trend, ytd, avgMonthly, growth, rank, total: customers.length, pct }
  }, [customer])

  return (
    <div className="space-y-4">
      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiStatCard
          label="Revenue YTD"
          value={formatCurrency(data.ytd, true)}
          sub={`${data.pct.toFixed(1)}% of total portfolio`}
          icon={<DollarSign size={16} />}
          color={COLORS.secondary}
          index={0}
        />
        <KpiStatCard
          label="Avg Monthly Revenue"
          value={formatCurrency(data.avgMonthly, true)}
          sub="Jan – May 2026 average"
          icon={<BarChart2 size={16} />}
          color={COLORS.primary}
          index={1}
        />
        <KpiStatCard
          label="Revenue Growth"
          value={data.growth !== null ? `${data.growth >= 0 ? '+' : ''}${data.growth.toFixed(1)}%` : '—'}
          sub="Apr → May 2026"
          icon={data.growth !== null && data.growth >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          color={data.growth !== null && data.growth >= 0 ? COLORS.success : COLORS.danger}
          positive={data.growth !== null ? data.growth >= 0 : undefined}
          index={2}
        />
      </div>

      {/* Revenue Trend Chart */}
      <ChartCard
        title="Revenue Trend"
        subtitle="Monthly revenue performance Jan – May 2026 (actual)"
        index={1}
        minHeight={240}
        badge={
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 text-[10px] font-semibold">
            <Trophy size={10} />
            Rank #{data.rank} of {data.total}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data.trend} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id={`cRev-${customer.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.3} />
                <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
            <Tooltip
              formatter={(v) => [formatCurrency(typeof v === 'number' ? v : 0, true), 'Revenue']}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              labelStyle={{ color: '#A1A1AA' }}
              itemStyle={{ color: '#FFF' }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke={COLORS.secondary}
              strokeWidth={2.5}
              fill={`url(#cRev-${customer.id})`}
              dot={false}
              activeDot={{ r: 5, fill: COLORS.secondary, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Revenue ranking insight */}
        <div className="mt-3 p-3 rounded-xl bg-zinc-800/40 border border-zinc-800">
          <p className="text-xs text-zinc-400 leading-relaxed">
            This customer ranks <span className="font-bold text-white">#{data.rank}</span> out of {data.total} customers by YTD revenue,
            contributing <span className="font-bold text-white">{data.pct.toFixed(1)}%</span> of total portfolio revenue.
            {data.growth !== null && (
              <> Revenue {data.growth >= 0 ? 'grew' : 'declined'} by <span className={cn('font-bold', data.growth >= 0 ? 'text-emerald-400' : 'text-red-400')}>{Math.abs(data.growth).toFixed(1)}%</span> from April to May 2026.</>
            )}
          </p>
        </div>
      </ChartCard>
    </div>
  )
}
