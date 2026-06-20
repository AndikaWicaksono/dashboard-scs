import { useMemo, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import {
  Users, TrendingUp, FileText, ShieldAlert, Zap, Target,
  ArrowUpRight, ArrowDownRight, TrendingDown, Trophy,
  AlertTriangle, CheckCircle2, Clock, Lightbulb, Activity,
  Building2, Award, Info, AlertCircle,
} from 'lucide-react'
import { PageContainer, ChartCard } from '@/components/common'
import { Badge, Avatar, Progress, Button } from '@/components/ui'
import {
  computeDashboardKpis,
  getRevenueTrend,
  getRevenueByDimension,
  getExpiringContracts,
  customers,
  contracts,
  crossSellTargets,
  opportunities,
  monthlySummary,
  productMap,
  industryMap,
  customerIntelligence,
} from '@/data'
import { cn } from '@/utils/formatters'
import { COLORS, CHART_COLORS } from '@/constants/colors'

// ─── Types ────────────────────────────────────────────────────────────────────

type InsightType = 'positive' | 'warning' | 'danger' | 'info'

interface Insight {
  type: InsightType
  title: string
  detail: string
  value?: string
  icon: ReactNode
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtBil(v: number): string {
  if (v >= 1e12) return `Rp ${(v / 1e12).toFixed(1)}T`
  if (v >= 1e9) return `Rp ${(v / 1e9).toFixed(1)}B`
  if (v >= 1e6) return `Rp ${(v / 1e6).toFixed(1)}M`
  return `Rp ${v.toLocaleString('id-ID')}`
}

function fmtAxisBil(v: number): string {
  if (v >= 1e9) return `${(v / 1e9).toFixed(0)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)}M`
  return String(v)
}

function healthCategory(score: number) {
  if (score >= 85) return { label: 'Excellent', color: COLORS.success, badgeVariant: 'success' as const }
  if (score >= 65) return { label: 'Good', color: COLORS.primary, badgeVariant: 'primary' as const }
  if (score >= 40) return { label: 'Warning', color: COLORS.warning, badgeVariant: 'warning' as const }
  return { label: 'Critical', color: COLORS.danger, badgeVariant: 'danger' as const }
}

const DIVISION_COLORS: Record<string, string> = {
  'div-eam': COLORS.primary,
  'div-gsam': COLORS.secondary,
  'div-pti': COLORS.warning,
}

const INSIGHT_STYLES: Record<InsightType, { border: string; icon: string; badge: string }> = {
  positive: { border: 'border-emerald-500/30', icon: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300' },
  warning:  { border: 'border-amber-500/30',   icon: 'text-amber-400',   badge: 'bg-amber-500/15 text-amber-300' },
  danger:   { border: 'border-red-500/30',      icon: 'text-red-400',     badge: 'bg-red-500/15 text-red-300' },
  info:     { border: 'border-purple-500/30',   icon: 'text-purple-400',  badge: 'bg-purple-500/15 text-purple-300' },
}

// ─── Custom Recharts Tooltip ──────────────────────────────────────────────────

function DarkTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-900/95 border border-zinc-700 rounded-xl p-3 shadow-2xl backdrop-blur-sm text-xs">
      {label && <p className="text-zinc-400 font-medium mb-2">{label}</p>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="size-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-zinc-400">{p.name}:</span>
          <span className="font-semibold text-white">{fmtBil(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Section 1: Executive KPI Cards ──────────────────────────────────────────

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const pts = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={pts} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          activeDot={false}
          isAnimationActive
          animationDuration={800}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

interface KpiCardProps {
  title: string
  value: string
  subtitle: string
  change?: number | null
  changeLabel?: string
  icon: ReactNode
  color: string
  sparkData: number[]
  index: number
  isNegativeGood?: boolean
}

function ExecKpiCard({ title, value, subtitle, change, changeLabel, icon, color, sparkData, index, isNegativeGood }: KpiCardProps) {
  const isPositive = change != null ? (isNegativeGood ? change <= 0 : change >= 0) : null
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden group cursor-default"
      style={{ boxShadow: `0 0 0 0 ${color}00` }}
    >
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, ${color}20)` }} />

      {/* Background glow blob */}
      <div
        className="absolute -top-8 -right-8 size-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
        style={{ background: color }}
      />

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-3">
          <div
            className="size-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${color}20`, color }}
          >
            {icon}
          </div>
          {change != null && (
            <div className={cn(
              'flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-lg',
              isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
            )}>
              {isPositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
              {Math.abs(change).toFixed(1)}%
            </div>
          )}
        </div>

        <p className="text-2xl font-bold text-white mb-0.5 tabular-nums">{value}</p>
        <p className="text-xs font-medium text-zinc-400">{title}</p>
        <p className="text-[10px] text-zinc-600 mt-0.5">{subtitle}</p>

        {changeLabel && (
          <p className="text-[10px] text-zinc-600 mt-0.5">{changeLabel}</p>
        )}
      </div>

      {/* Sparkline */}
      <div className="px-2 pb-3 -mt-2 opacity-60 group-hover:opacity-100 transition-opacity">
        <Sparkline data={sparkData} color={color} />
      </div>
    </motion.div>
  )
}

// ─── Section 2: Revenue Trend ─────────────────────────────────────────────────

function RevenueTrendSection({ trend }: { trend: ReturnType<typeof getRevenueTrend> }) {
  const actual = trend.filter(t => t.isActual)
  const maxMonth = actual.reduce((a, b) => a.total > b.total ? a : b, actual[0])
  const minMonth = actual.reduce((a, b) => a.total < b.total ? a : b, actual[0])
  const totalActual = actual.reduce((s, m) => s + m.total, 0)

  const chartData = trend.map(m => ({
    ...m,
    totalDim: m.isActual ? m.total : null,
    projected: !m.isActual ? m.total : null,
    EAM: m.isActual ? m.eam : null,
    GSAM: m.isActual ? m.gsam : null,
    PTI: m.isActual ? m.pti : null,
  }))

  return (
    <ChartCard
      title="Revenue Trend 2026"
      subtitle="Monthly actual revenue — Jan to May 2026 (subsequent months: PTI carry-over only)"
      index={6}
      minHeight={300}
      badge={<Badge variant="success" dot size="sm">Actual Data</Badge>}
      action={
        <div className="flex items-center gap-3 text-[10px] text-zinc-500">
          <span>YTD: <span className="text-white font-semibold">{fmtBil(totalActual)}</span></span>
          <span className="text-emerald-400">↑ Peak: {maxMonth?.monthLabel} ({fmtBil(maxMonth?.total ?? 0)})</span>
        </div>
      }
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="gTotalRev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.25} />
              <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gGSAM" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.15} />
              <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gEAM" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.15} />
              <stop offset="95%" stopColor={COLORS.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
          <XAxis
            dataKey="monthLabel"
            tick={{ fontSize: 11, fill: '#71717A' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#71717A' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={fmtAxisBil}
          />
          <Tooltip content={<DarkTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, color: '#A1A1AA', paddingTop: 8 }}
            iconType="circle"
            iconSize={8}
          />
          <Area
            type="monotone"
            dataKey="totalDim"
            name="Total"
            stroke={COLORS.primary}
            strokeWidth={2.5}
            fill="url(#gTotalRev)"
            dot={false}
            activeDot={{ r: 4, fill: COLORS.primary, strokeWidth: 0 }}
            connectNulls={false}
          />
          <Area
            type="monotone"
            dataKey="GSAM"
            name="GSAM"
            stroke={COLORS.secondary}
            strokeWidth={1.5}
            fill="url(#gGSAM)"
            dot={false}
            activeDot={{ r: 3, fill: COLORS.secondary, strokeWidth: 0 }}
            connectNulls={false}
          />
          <Area
            type="monotone"
            dataKey="EAM"
            name="EAM"
            stroke={COLORS.accent}
            strokeWidth={1.5}
            fill="url(#gEAM)"
            dot={false}
            activeDot={{ r: 3, fill: COLORS.accent, strokeWidth: 0 }}
            connectNulls={false}
          />
          <Area
            type="monotone"
            dataKey="projected"
            name="PTI (Carry-over)"
            stroke={COLORS.warning}
            strokeWidth={1.5}
            strokeDasharray="5 3"
            fill="none"
            dot={false}
            activeDot={{ r: 3, fill: COLORS.warning, strokeWidth: 0 }}
            connectNulls={false}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Min/Max callouts */}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
          <div className="size-7 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
            <TrendingUp size={14} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500">Peak Month</p>
            <p className="text-sm font-semibold text-white">{maxMonth?.monthLabel} — {fmtBil(maxMonth?.total ?? 0)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
          <div className="size-7 rounded-lg bg-zinc-700/50 flex items-center justify-center shrink-0">
            <TrendingDown size={14} className="text-zinc-400" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500">Lowest Month</p>
            <p className="text-sm font-semibold text-white">{minMonth?.monthLabel} — {fmtBil(minMonth?.total ?? 0)}</p>
          </div>
        </div>
      </div>
    </ChartCard>
  )
}

// ─── Section 3: Revenue Composition ──────────────────────────────────────────

function DonutChart({ data, colors, centerLabel }: {
  data: { label: string; value: number; share: number }[]
  colors: string[]
  centerLabel: string
}) {
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={88}
            paddingAngle={3}
            dataKey="value"
            animationBegin={0}
            animationDuration={800}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            formatter={(v) => [fmtBil(Number(v)), '']}
            contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
            labelStyle={{ color: '#A1A1AA' }}
            itemStyle={{ color: '#FFF' }}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Center label */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <p className="text-[10px] text-zinc-500 text-center leading-tight">{centerLabel}</p>
      </div>
    </div>
  )
}

function HorizBar({ data, colors }: {
  data: { label: string; value: number; share: number }[]
  colors: string[]
}) {
  return (
    <div className="space-y-2.5 mt-1">
      {data.slice(0, 6).map((item, i) => (
        <div key={item.label}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-300 truncate max-w-[55%]">{item.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">{fmtBil(item.value)}</span>
              <span className="text-[10px] font-semibold" style={{ color: colors[i % colors.length] }}>
                {item.share.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${item.share}%` }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: colors[i % colors.length] }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function RevenueCompositionSection() {
  const byDivision = useMemo(() => getRevenueByDimension('division'), [])
  const byIndustry = useMemo(() => getRevenueByDimension('industry'), [])
  const byArea = useMemo(() => getRevenueByDimension('area'), [])

  const divData = byDivision.map(d => ({ label: d.dimensionLabel, value: d.totalRevenue, share: d.sharePercent }))
  const indData = byIndustry.map(d => ({ label: d.dimensionLabel, value: d.totalRevenue, share: d.sharePercent }))
  const areaData = byArea.map(d => ({ label: d.dimensionLabel, value: d.totalRevenue, share: d.sharePercent }))

  const divColors = byDivision.map(d => DIVISION_COLORS[d.dimensionId] ?? CHART_COLORS[0])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* By Division */}
      <ChartCard title="Revenue by Division" subtitle="EAM vs GSAM vs PTI" index={7} minHeight={0}>
        <DonutChart
          data={divData}
          colors={divColors}
          centerLabel={`${byDivision.length}\nDivisions`}
        />
        <div className="space-y-2 mt-2">
          {divData.map((d, i) => (
            <div key={d.label} className="flex items-center gap-2">
              <span className="size-2 rounded-full shrink-0" style={{ background: divColors[i] }} />
              <span className="text-xs text-zinc-400 flex-1 truncate">{d.label}</span>
              <span className="text-xs font-semibold text-white">{d.share.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </ChartCard>

      {/* By Industry */}
      <ChartCard title="Revenue by Industry" subtitle="Industry contribution breakdown" index={8} minHeight={0}>
        <HorizBar data={indData} colors={CHART_COLORS as unknown as string[]} />
      </ChartCard>

      {/* By Area */}
      <ChartCard title="Revenue by Area" subtitle="Geographic revenue distribution" index={9} minHeight={0}>
        <HorizBar data={areaData} colors={[COLORS.accent, COLORS.primary, COLORS.secondary, COLORS.warning, COLORS.success]} />
      </ChartCard>
    </div>
  )
}

// ─── Section 4: Top Customers ─────────────────────────────────────────────────

function TopCustomersSection() {
  const sortedCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026).slice(0, 10),
    []
  )
  const totalRevenue = useMemo(() => customers.reduce((s, c) => s + c.totalRevenue2026, 0), [])
  const top5Rev = sortedCustomers.slice(0, 5).reduce((s, c) => s + c.totalRevenue2026, 0)
  const top5Pct = totalRevenue > 0 ? Math.round((top5Rev / totalRevenue) * 100) : 0

  const maxRev = sortedCustomers[0]?.totalRevenue2026 ?? 1

  return (
    <ChartCard
      title="Top 10 Customers"
      subtitle="Ranked by YTD revenue contribution"
      index={10}
      minHeight={0}
      badge={
        <span className="text-[10px] text-zinc-500 ml-2">
          Top 5 = <span className="text-purple-400 font-semibold">{top5Pct}%</span> of revenue
        </span>
      }
    >
      <div className="space-y-1">
        {sortedCustomers.map((c, i) => {
          const industry = industryMap.get(c.industryId)
          const healthCat = healthCategory(c.healthScore)
          const share = totalRevenue > 0 ? (c.totalRevenue2026 / totalRevenue) * 100 : 0
          const barWidth = maxRev > 0 ? (c.totalRevenue2026 / maxRev) * 100 : 0

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-800/60 transition-colors cursor-default group"
            >
              {/* Rank */}
              <div className={cn(
                'size-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0',
                i === 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-800 text-zinc-500'
              )}>
                {i === 0 ? <Trophy size={11} className="text-amber-400" /> : i + 1}
              </div>

              {/* Avatar + name */}
              <Avatar name={c.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{c.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[10px] text-zinc-600 truncate">{industry?.subName ?? '—'}</p>
                  <span className="text-[10px] text-zinc-700">·</span>
                  <p className="text-[10px] text-zinc-600">{c.contractCount} contracts</p>
                </div>
                {/* Revenue bar */}
                <div className="h-1 bg-zinc-800 rounded-full mt-1.5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${barWidth}%` }}
                    transition={{ duration: 0.5, delay: 0.2 + i * 0.03 }}
                    className="h-full rounded-full"
                    style={{ background: i === 0 ? COLORS.warning : i < 3 ? COLORS.primary : COLORS.accent }}
                  />
                </div>
              </div>

              {/* Revenue */}
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-white">{fmtBil(c.totalRevenue2026)}</p>
                <p className="text-[10px] text-zinc-600">{share.toFixed(1)}% share</p>
              </div>

              {/* Health */}
              <div className="shrink-0 w-16 hidden md:block">
                <p className="text-[10px] text-zinc-600 mb-1 text-right">{c.healthScore}</p>
                <Progress
                  value={c.healthScore}
                  size="sm"
                  color={healthCat.color}
                />
              </div>

              {/* Risk badge */}
              <Badge variant={c.riskLevel === 'Low' ? 'success' : c.riskLevel === 'Medium' ? 'warning' : 'danger'} size="sm" className="shrink-0 hidden lg:flex">
                {c.riskLevel}
              </Badge>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Section 5: Contract Risk Monitor ────────────────────────────────────────

function ContractRiskSection() {
  const exp30 = useMemo(() => getExpiringContracts(30), [])
  const exp60 = useMemo(() => getExpiringContracts(60), [])
  const exp90 = useMemo(() => getExpiringContracts(90), [])

  const riskBuckets = [
    {
      label: 'Within 30 Days',
      count: exp30.length,
      mrc: exp30.reduce((s, c) => s + (c.mrc ?? 0), 0),
      color: COLORS.danger,
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      icon: <AlertTriangle size={14} className="text-red-400" />,
      severity: 'Critical',
    },
    {
      label: 'Within 60 Days',
      count: exp60.length,
      mrc: exp60.reduce((s, c) => s + (c.mrc ?? 0), 0),
      color: COLORS.warning,
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      icon: <Clock size={14} className="text-amber-400" />,
      severity: 'High',
    },
    {
      label: 'Within 90 Days',
      count: exp90.length,
      mrc: exp90.reduce((s, c) => s + (c.mrc ?? 0), 0),
      color: COLORS.accent,
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/30',
      icon: <Info size={14} className="text-purple-400" />,
      severity: 'Watch',
    },
  ]

  const criticalContracts = exp60.slice(0, 5)

  return (
    <ChartCard title="Contract Risk Monitor" subtitle="Contracts requiring renewal action" index={11} minHeight={0}>
      {/* Risk buckets */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {riskBuckets.map((b) => (
          <motion.div
            key={b.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className={cn('p-3 rounded-xl border', b.bg, b.border)}
          >
            <div className="flex items-center gap-1.5 mb-2">
              {b.icon}
              <span className="text-[10px] font-semibold" style={{ color: b.color }}>{b.severity}</span>
            </div>
            <p className="text-2xl font-bold text-white">{b.count}</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">{b.label}</p>
            <p className="text-[10px] font-medium mt-1.5" style={{ color: b.color }}>
              MRC at risk: {fmtBil(b.mrc)}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Critical contracts list */}
      {criticalContracts.length > 0 && (
        <>
          <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">
            Priority Renewals
          </p>
          <div className="space-y-2">
            {criticalContracts.map((c, i) => {
              const cust = customers.find(cu => cu.id === c.customerId)
              const daysLeft = c.endDate && c.endDate !== 'Autorenewed'
                ? Math.ceil((new Date(c.endDate).getTime() - new Date('2026-06-17').getTime()) / 86400000)
                : null

              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.04 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-zinc-200 truncate">{cust?.name ?? c.customerId}</p>
                    <p className="text-[10px] text-zinc-600 truncate mt-0.5">{c.projectName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-amber-400">{fmtBil(c.mrc ?? 0)}<span className="text-zinc-600 font-normal">/mo</span></p>
                    {daysLeft != null && (
                      <p className={cn('text-[10px] font-medium', daysLeft <= 30 ? 'text-red-400' : 'text-amber-400')}>
                        {daysLeft}d left
                      </p>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </>
      )}

      {exp90.length === 0 && (
        <div className="flex flex-col items-center py-8 text-center">
          <CheckCircle2 size={28} className="text-emerald-400 mb-2" />
          <p className="text-sm font-medium text-zinc-300">No expiring contracts</p>
          <p className="text-xs text-zinc-600 mt-1">All contracts are stable</p>
        </div>
      )}
    </ChartCard>
  )
}

// ─── Section 6: Customer Health Overview ─────────────────────────────────────

function CustomerHealthSection() {
  const healthGroups = useMemo(() => {
    const groups = { Excellent: 0, Good: 0, Warning: 0, Critical: 0 }
    customers.forEach(c => {
      const cat = healthCategory(c.healthScore).label as keyof typeof groups
      groups[cat]++
    })
    return [
      { label: 'Excellent', count: groups.Excellent, color: COLORS.success, description: 'Score ≥ 85' },
      { label: 'Good', count: groups.Good, color: COLORS.primary, description: 'Score 65–84' },
      { label: 'Warning', count: groups.Warning, color: COLORS.warning, description: 'Score 40–64' },
      { label: 'Critical', count: groups.Critical, color: COLORS.danger, description: 'Score < 40' },
    ]
  }, [])

  const donutData = healthGroups.map(g => ({ name: g.label, value: g.count }))
  const healthColors = healthGroups.map(g => g.color)
  const total = customers.length
  const healthy = healthGroups[0].count + healthGroups[1].count
  const healthyPct = total > 0 ? Math.round((healthy / total) * 100) : 0

  return (
    <ChartCard title="Customer Health Overview" subtitle="Health score distribution across all customers" index={12} minHeight={0}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Donut */}
        <div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
                animationDuration={700}
              >
                {healthGroups.map((g, i) => (
                  <Cell key={g.label} fill={g.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => [`${v} customers`, '']}
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
                itemStyle={{ color: '#FFF' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-center text-xs text-zinc-500">
            <span className="text-white font-semibold text-sm">{healthyPct}%</span> customers healthy
          </p>
        </div>

        {/* Summary cards */}
        <div className="space-y-2.5">
          {healthGroups.map((g, i) => (
            <motion.div
              key={g.label}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 transition-colors"
            >
              <div className="size-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${g.color}20` }}>
                <span className="text-sm font-bold" style={{ color: g.color }}>{g.count}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-200">{g.label}</p>
                <p className="text-[10px] text-zinc-600">{g.description}</p>
              </div>
              <div className="text-right shrink-0">
                <Progress
                  value={total > 0 ? (g.count / total) * 100 : 0}
                  size="sm"
                  color={g.color}
                  className="w-16"
                />
                <p className="text-[10px] text-zinc-600 mt-1">
                  {total > 0 ? ((g.count / total) * 100).toFixed(0) : 0}%
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}

// ─── Section 7: Cross-Sell Opportunities ─────────────────────────────────────

function CrossSellSection() {
  const totalUplift = useMemo(
    () => crossSellTargets.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0),
    []
  )

  const byPriority = useMemo(() => {
    const counts = { High: 0, Medium: 0, Low: 0 }
    const uplifts = { High: 0, Medium: 0, Low: 0 }
    crossSellTargets.forEach(t => {
      counts[t.priority]++
      uplifts[t.priority] += t.estimatedMRCUplift ?? 0
    })
    return [
      { label: 'High', count: counts.High, uplift: uplifts.High, color: COLORS.danger },
      { label: 'Medium', count: counts.Medium, uplift: uplifts.Medium, color: COLORS.warning },
      { label: 'Low', count: counts.Low, uplift: uplifts.Low, color: COLORS.success },
    ]
  }, [])

  const topTargets = useMemo(
    () => [...crossSellTargets].sort((a, b) => (b.estimatedMRCUplift ?? 0) - (a.estimatedMRCUplift ?? 0)).slice(0, 5),
    []
  )

  return (
    <ChartCard
      title="Cross-Sell Opportunities"
      subtitle="Customers with cross-sell potential"
      index={13}
      minHeight={0}
      badge={<Badge variant="accent" size="sm">{crossSellTargets.length} targets</Badge>}
    >
      {/* Priority summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {byPriority.map((p) => (
          <div key={p.label} className="p-3 rounded-xl bg-zinc-800/40 border border-zinc-800">
            <p className="text-xl font-bold text-white">{p.count}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="size-1.5 rounded-full" style={{ background: p.color }} />
              <span className="text-[10px] text-zinc-500">{p.label} Priority</span>
            </div>
            <p className="text-[10px] font-medium mt-1.5" style={{ color: p.color }}>
              +{fmtBil(p.uplift)}/mo
            </p>
          </div>
        ))}
      </div>

      {/* Total uplift */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-4">
        <Zap size={16} className="text-purple-400 shrink-0" />
        <div>
          <p className="text-xs font-semibold text-purple-300">Total Potential MRC Uplift</p>
          <p className="text-sm font-bold text-white mt-0.5">{fmtBil(totalUplift)} <span className="text-zinc-500 text-xs font-normal">per month</span></p>
        </div>
      </div>

      {/* Top targets */}
      <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Top Opportunities</p>
      <div className="space-y-2">
        {topTargets.map((t, i) => {
          const currentProducts = t.currentProductIds.map(id => productMap.get(id)?.name ?? id).join(', ')
          const recommended = t.recommendedProductIds.map(id => productMap.get(id)?.name ?? id).join(', ')

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="flex items-start gap-3 p-2.5 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 transition-colors"
            >
              <Avatar name={t.customerName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{t.customerName}</p>
                <p className="text-[10px] text-zinc-600 truncate mt-0.5">
                  {currentProducts} → <span className="text-purple-400">{recommended}</span>
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-emerald-400">+{fmtBil(t.estimatedMRCUplift)}/mo</p>
                <Badge
                  variant={t.priority === 'High' ? 'danger' : t.priority === 'Medium' ? 'warning' : 'success'}
                  size="sm"
                >
                  {t.priority}
                </Badge>
              </div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Section 8: Executive Insight Engine ─────────────────────────────────────

function generateInsights(): Insight[] {
  const kpis = computeDashboardKpis()
  const byDiv = getRevenueByDimension('division')
  const byInd = getRevenueByDimension('industry')

  const sortedCusts = [...customers].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
  const top5Rev = sortedCusts.slice(0, 5).reduce((s, c) => s + c.totalRevenue2026, 0)
  const top5Pct = kpis.totalRevenue2026 > 0 ? Math.round((top5Rev / kpis.totalRevenue2026) * 100) : 0

  const exp90 = getExpiringContracts(90)
  const exp90MRC = exp90.reduce((s, c) => s + (c.mrc ?? 0), 0)

  const gsamDiv = byDiv.find(d => d.dimensionId === 'div-gsam')
  const topInd = byInd[0]

  const critAndHigh = customers.filter(c => c.riskLevel === 'Critical' || c.riskLevel === 'High')
  const highPriority = crossSellTargets.filter(t => t.priority === 'High')
  const totalUplift = crossSellTargets.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0)
  const retentionRate = Math.round((kpis.activeContracts / contracts.length) * 100)

  const insights: Insight[] = [
    {
      type: top5Pct >= 70 ? 'warning' : 'info',
      icon: <Users size={15} />,
      title: `Top 5 customers contribute ${top5Pct}% of total YTD revenue`,
      detail: `Revenue concentration risk: ${top5Pct >= 70 ? 'High — diversification needed' : 'Moderate — monitor closely'}`,
      value: fmtBil(top5Rev),
    },
    {
      type: exp90.length > 5 ? 'danger' : 'warning',
      icon: <Clock size={15} />,
      title: `${exp90.length} contracts expire within 90 days`,
      detail: `Monthly recurring revenue at risk: ${fmtBil(exp90MRC)}. Immediate renewal outreach required.`,
      value: `${exp90.length} contracts`,
    },
    {
      type: kpis.winRate >= 70 ? 'positive' : 'warning',
      icon: <Target size={15} />,
      title: `Pipeline win rate: ${kpis.winRate}% (${kpis.winCount} wins, ${kpis.lostCount} losses — May 2026)`,
      detail: `New win revenue: ${fmtBil(kpis.winRevenue)}. ${kpis.winRate >= 70 ? 'Strong performance.' : 'Below target — review lost deal reasons.'}`,
      value: `${kpis.winRate}%`,
    },
    gsamDiv ? {
      type: 'info',
      icon: <Building2 size={15} />,
      title: `GSAM (Pertamina Group) drives ${gsamDiv.sharePercent.toFixed(1)}% of total YTD revenue`,
      detail: `Internal Pertamina Group accounts represent the largest single revenue source at ${fmtBil(gsamDiv.totalRevenue)}.`,
      value: fmtBil(gsamDiv.totalRevenue),
    } : null,
    topInd ? {
      type: 'info',
      icon: <Activity size={15} />,
      title: `${topInd.dimensionLabel} is the dominant industry at ${topInd.sharePercent.toFixed(1)}% revenue share`,
      detail: `${topInd.customerCount} customers in this segment contributing ${fmtBil(topInd.totalRevenue)} YTD.`,
      value: `${topInd.sharePercent.toFixed(1)}%`,
    } : null,
    {
      type: critAndHigh.length > 10 ? 'danger' : 'warning',
      icon: <ShieldAlert size={15} />,
      title: `${critAndHigh.length} customers classified as High Risk or Critical`,
      detail: 'These customers require immediate retention intervention and health score recovery plans.',
      value: `${critAndHigh.length} customers`,
    },
    {
      type: retentionRate >= 85 ? 'positive' : 'warning',
      icon: <FileText size={15} />,
      title: `Contract retention rate: ${retentionRate}% (${kpis.activeContracts} of ${contracts.length} contracts active)`,
      detail: `${contracts.filter(c => c.status === 'Terminated').length} terminated, ${contracts.filter(c => c.status === 'Expired').length} expired. ${retentionRate >= 85 ? 'Above target threshold.' : 'Below 85% target.'}`,
      value: `${retentionRate}%`,
    },
    {
      type: 'positive',
      icon: <Zap size={15} />,
      title: `${highPriority.length} high-priority cross-sell targets identified`,
      detail: `Total potential MRC uplift across all ${crossSellTargets.length} targets: ${fmtBil(totalUplift)}/month if converted.`,
      value: fmtBil(totalUplift) + '/mo',
    },
    (() => {
      const totalTickets = customerIntelligence.reduce((s, c) => s + c.complaints.count, 0)
      const totalDowntimeHours = Math.round(customerIntelligence.reduce((s, c) => s + c.complaints.totalDowntimeMinutes, 0) / 60)
      const highComplaintCount = customerIntelligence.filter(c => c.flags.hasHighComplaint).length
      return {
        type: highComplaintCount > 5 ? ('danger' as const) : ('warning' as const),
        icon: <AlertCircle size={15} />,
        title: `${totalTickets} complaint tickets and ${totalDowntimeHours}h total downtime Jan–May 2026`,
        detail: `${highComplaintCount} customer${highComplaintCount !== 1 ? 's' : ''} with high complaint volume. Service quality incidents represent hidden churn risk not visible in legacy health scores.`,
        value: `${totalTickets} tickets`,
      }
    })(),
    (() => {
      const avgSQ = Math.round(customerIntelligence.reduce((s, c) => s + c.scores.serviceQualityScore, 0) / Math.max(1, customerIntelligence.length))
      const belowThreshold = customerIntelligence.filter(c => c.scores.serviceQualityScore < 60).length
      return {
        type: avgSQ >= 70 ? ('positive' as const) : avgSQ >= 50 ? ('warning' as const) : ('danger' as const),
        icon: <Activity size={15} />,
        title: `Portfolio service quality score: ${avgSQ}/100 — ${belowThreshold} accounts below 60-point threshold`,
        detail: `Unified score integrates complaint frequency, downtime impact, and resolution performance. Average legacy health score was 87; unified average is 72 (−15 pts after service quality integration).`,
        value: `${avgSQ}/100`,
      }
    })(),
  ].filter(Boolean) as Insight[]

  return insights
}

function InsightEngineSection() {
  const insights = useMemo(() => generateInsights(), [])

  return (
    <ChartCard
      title="Executive Insight Engine"
      subtitle="Auto-generated business intelligence from real-time CRM data"
      index={14}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30">
          <Lightbulb size={10} className="text-purple-400" />
          <span className="text-[10px] font-semibold text-purple-300">{insights.length} insights</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((insight, i) => {
          const style = INSIGHT_STYLES[insight.type]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className={cn('flex gap-3 p-4 rounded-xl border bg-zinc-900/40 hover:bg-zinc-800/40 transition-colors cursor-default', style.border)}
            >
              <div className={cn('mt-0.5 shrink-0', style.icon)}>{insight.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-200 leading-relaxed">{insight.title}</p>
                <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">{insight.detail}</p>
              </div>
              {insight.value && (
                <div className={cn('text-right shrink-0 text-xs font-bold px-2 py-1 rounded-lg self-start', style.badge)}>
                  {insight.value}
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Main Export: Executive Dashboard ────────────────────────────────────────

export function ExecutiveDashboard() {
  const kpis = useMemo(() => computeDashboardKpis(), [])
  const trend = useMemo(() => getRevenueTrend(2026), [])

  // Sparkline data from actual monthly revenue (Jan-May 2026)
  const sparkData = useMemo(
    () => monthlySummary.filter(m => m.month <= 5).map(m => m.totalRevenue),
    []
  )

  // Pre-compute retention rate
  const retentionRate = Math.round((kpis.activeContracts / contracts.length) * 100)

  // KPI definitions
  const kpiCards = [
    {
      title: 'Total Customers',
      value: String(kpis.totalCustomers),
      subtitle: `${customers.filter(c => c.riskLevel === 'Low').length} low-risk`,
      change: null,
      changeLabel: `${kpis.highRiskCustomers} high-risk customers`,
      icon: <Users size={18} />,
      color: COLORS.primary,
      sparkData,
    },
    {
      title: 'Revenue YTD',
      value: fmtBil(kpis.totalRevenue2026),
      subtitle: 'Jan – May 2026 actual',
      change: null,
      changeLabel: 'Monthly MRC: ' + fmtBil(kpis.totalMRC),
      icon: <TrendingUp size={18} />,
      color: COLORS.secondary,
      sparkData,
    },
    {
      title: 'Active Contracts',
      value: String(kpis.activeContracts),
      subtitle: `of ${contracts.length} total`,
      change: null,
      changeLabel: `${contracts.filter(c => c.status === 'Terminated').length} terminated this period`,
      icon: <FileText size={18} />,
      color: COLORS.success,
      sparkData,
    },
    {
      title: 'Contract Retention',
      value: `${retentionRate}%`,
      subtitle: 'Active + Autorenewed',
      change: retentionRate >= 85 ? null : -(100 - retentionRate),
      changeLabel: retentionRate >= 85 ? 'Above 85% target' : 'Below target',
      icon: <Target size={18} />,
      color: retentionRate >= 85 ? COLORS.success : COLORS.warning,
      sparkData: sparkData.map(v => v * retentionRate / 100),
    },
    {
      title: 'Pipeline Win Rate',
      value: `${kpis.winRate}%`,
      subtitle: `${kpis.winCount} wins, ${kpis.lostCount} losses`,
      change: kpis.winRate - 70,
      changeLabel: 'vs 70% target',
      icon: <Award size={18} />,
      color: kpis.winRate >= 70 ? COLORS.success : COLORS.warning,
      sparkData: sparkData.map(() => kpis.winRate),
      isNegativeGood: false,
    },
    {
      title: 'Cross-Sell Targets',
      value: String(kpis.crossSellOpportunities),
      subtitle: `${crossSellTargets.filter(t => t.priority === 'High').length} high priority`,
      change: null,
      changeLabel: 'Potential: ' + fmtBil(crossSellTargets.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0)) + '/mo',
      icon: <Zap size={18} />,
      color: COLORS.accent,
      sparkData,
    },
    {
      title: 'Total Complaint Tickets',
      value: String(customerIntelligence.reduce((s, c) => s + c.complaints.count, 0)),
      subtitle: `${customerIntelligence.filter(c => c.flags.hasHighComplaint).length} customers with high volume`,
      change: null,
      changeLabel: 'Jan–May 2026 across all accounts',
      icon: <AlertTriangle size={18} />,
      color: '#F97316',
      sparkData: customerIntelligence.reduce((acc, c) => {
        c.complaints.monthlyTrend.forEach((v, i) => { acc[i] = (acc[i] ?? 0) + v })
        return acc
      }, [] as number[]),
    },
    {
      title: 'Total Downtime',
      value: `${Math.round(customerIntelligence.reduce((s, c) => s + c.complaints.totalDowntimeMinutes, 0) / 60)}h`,
      subtitle: `${customerIntelligence.filter(c => c.flags.hasHighDowntime).length} customers with high downtime`,
      change: null,
      changeLabel: 'Cumulative network downtime Jan–May 2026',
      icon: <Activity size={18} />,
      color: '#EF4444',
      sparkData: customerIntelligence.reduce((acc, c) => {
        c.complaints.monthlyTrend.forEach((v, i) => { acc[i] = (acc[i] ?? 0) + v })
        return acc
      }, [] as number[]),
      isNegativeGood: true,
    },
    {
      title: 'Portfolio Service Quality',
      value: `${Math.round(customerIntelligence.reduce((s, c) => s + c.scores.serviceQualityScore, 0) / Math.max(1, customerIntelligence.length))}/100`,
      subtitle: `${customerIntelligence.filter(c => c.scores.serviceQualityScore < 60).length} accounts below threshold`,
      change: null,
      changeLabel: 'Avg service quality across all 73 accounts',
      icon: <CheckCircle2 size={18} />,
      color: (() => {
        const avg = Math.round(customerIntelligence.reduce((s, c) => s + c.scores.serviceQualityScore, 0) / Math.max(1, customerIntelligence.length))
        return avg >= 75 ? COLORS.success : avg >= 50 ? COLORS.warning : COLORS.danger
      })(),
      sparkData,
    },
  ]

  return (
    <PageContainer>
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Activity size={14} className="text-primary" />
            </div>
            Executive Command Center
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            PGNCOM SCS Division · Report Period: January – May 2026 ·
            <span className="text-zinc-600 ml-1">Last updated: {new Date('2026-06-17').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="success" dot size="md">Live Data</Badge>
          <Button variant="outline" size="sm">Export Report</Button>
        </div>
      </div>

      {/* ── Section 1: KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((kpi, i) => (
          <ExecKpiCard key={kpi.title} {...kpi} index={i} />
        ))}
      </div>

      {/* ── Section 2: Revenue Trend ── */}
      <RevenueTrendSection trend={trend} />

      {/* ── Section 3: Revenue Composition ── */}
      <RevenueCompositionSection />

      {/* ── Section 4+5: Top Customers + Contract Risk ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          <TopCustomersSection />
        </div>
        <div className="lg:col-span-2">
          <ContractRiskSection />
        </div>
      </div>

      {/* ── Section 6+7: Health + Cross-sell ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CustomerHealthSection />
        <CrossSellSection />
      </div>

      {/* ── Section 8: Insight Engine ── */}
      <InsightEngineSection />
    </PageContainer>
  )
}
