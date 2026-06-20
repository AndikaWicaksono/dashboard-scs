import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  FileCheck, DollarSign, RefreshCw, Clock, HeartPulse, ShieldCheck,
  TrendingUp, Lightbulb, Users, Layers,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { PageContainer, ChartCard } from '@/components/common'
import { Progress, Avatar } from '@/components/ui'
import { Badge } from '@/components/ui'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import {
  ACTIVE_PORTFOLIO, PORTFOLIO_KPIS, BY_PRODUCT, BY_DIVISION, BY_AREA, BY_INDUSTRY,
  TOP_BY_VALUE, CUSTOMER_CONCENTRATION_BY_VALUE, CUSTOMER_CONCENTRATION_BY_COUNT,
  PRODUCT_COLORS, CHURN_COLOR,
} from '@/components/contracts/_contractMetrics'
import { Contract360Modal } from '@/components/contracts/Contract360Modal'
import type { EnrichedContract } from '@/components/contracts/_contractMetrics'

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-gradient-to-br from-purple-600/30 to-pink-600/30 border border-purple-500/30 flex items-center justify-center text-[10px] font-bold text-purple-300 shrink-0">{n}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">{title}</p>
          {sub && <p className="text-[10px] text-zinc-700">{sub}</p>}
          <div className="flex-1 h-px bg-zinc-800/60" />
        </div>
      </div>
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KpiProps { title: string; value: string; sub: string; icon: ReactNode; color: string; index: number }

function KpiCard({ title, value, sub, icon, color, index }: KpiProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl p-4 overflow-hidden group hover:border-zinc-700/60 transition-colors"
    >
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }} />
      <div className="absolute -top-6 -right-6 size-20 rounded-full blur-2xl opacity-0 group-hover:opacity-60 transition-opacity" style={{ background: color }} />
      <div className="relative">
        <div className="size-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}18`, color }}>
          {icon}
        </div>
        <p className="text-xl font-bold text-white tabular-nums">{value}</p>
        <p className="text-xs text-zinc-400 mt-0.5">{title}</p>
        <p className="text-[10px] text-zinc-600 mt-0.5">{sub}</p>
      </div>
    </motion.div>
  )
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function DarkTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-900/95 border border-zinc-700 rounded-xl p-3 shadow-2xl text-xs">
      {label && <p className="text-zinc-400 font-medium mb-1.5">{label}</p>}
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-zinc-400">{p.name}:</span>
          <span className="font-semibold text-white">{formatCurrency(p.value, true)}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Churn Risk Badge ──────────────────────────────────────────────────────────

function ChurnBadge({ level }: { level: string }) {
  const color = CHURN_COLOR[level] ?? '#71717A'
  return (
    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: `${color}20`, color }}>
      {level}
    </span>
  )
}

// ─── Section A: Portfolio Overview ────────────────────────────────────────────

function PortfolioOverview() {
  const totalActive = PORTFOLIO_KPIS.totalContracts

  const dims = [
    { label: 'By Product',  data: BY_PRODUCT.slice(0, 6), field: 'count' as const },
    { label: 'By Division', data: BY_DIVISION, field: 'count' as const },
    { label: 'By Area',     data: BY_AREA.slice(0, 5),    field: 'count' as const },
    { label: 'By Industry', data: BY_INDUSTRY.slice(0, 6),field: 'count' as const },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {dims.map(({ label, data }) => (
        <ChartCard key={label} title={label} subtitle="Active contract distribution" index={1} minHeight={0}>
          <div className="space-y-2">
            {data.map((d, i) => {
              const pct = totalActive > 0 ? Math.round((d.count / totalActive) * 100) : 0
              return (
                <div key={d.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-300 truncate max-w-[60%]">{d.name}</span>
                    <span className="text-xs font-semibold text-white">{d.count}</span>
                  </div>
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.2 + i * 0.05, duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ background: d.color ?? '#9333EA' }}
                    />
                  </div>
                  <p className="text-[9px] text-zinc-600">{formatCurrency(d.totalMRC, true)}/mo · {pct}%</p>
                </div>
              )
            })}
          </div>
        </ChartCard>
      ))}
    </div>
  )
}

// ─── Section B: Top 20 by Value ───────────────────────────────────────────────

function TopContractValue({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  const maxVal = TOP_BY_VALUE[0]?.contractValue ?? 1
  return (
    <ChartCard
      title="Top 20 Contracts by Value"
      subtitle="Ranked by total contract value — click any row to open Contract 360"
      index={2}
      minHeight={0}
    >
      <div className="space-y-1.5">
        {TOP_BY_VALUE.map((c, i) => {
          const barW = maxVal > 0 ? (c.contractValue / maxVal) * 100 : 0
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.03 }}
              onClick={() => onSelect(c)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-zinc-800/60 transition-colors cursor-pointer group"
            >
              <div className="size-5 rounded-md bg-zinc-800 flex items-center justify-center text-[9px] font-bold text-zinc-500 shrink-0">{i + 1}</div>
              <Avatar name={c.customerName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-zinc-200 truncate">{c.customerName}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] font-medium" style={{ color: c.productColor }}>{c.productName}</span>
                  <span className="text-[9px] text-zinc-600">·</span>
                  <p className="text-[9px] text-zinc-600 truncate">{c.projectName.slice(0, 28)}{c.projectName.length > 28 ? '…' : ''}</p>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full mt-1.5 overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${barW}%` }} transition={{ delay: 0.3 + i * 0.02, duration: 0.5 }}
                    className="h-full rounded-full" style={{ background: c.productColor }} />
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-white">{formatCurrency(c.contractValue, true)}</p>
                <p className="text-[9px] text-zinc-600">{formatCurrency(c.mrc, true)}/mo</p>
              </div>
              <div className="text-right shrink-0 w-16">
                <p className="text-[9px] text-zinc-600 mb-0.5">{c.contractHealthScore}</p>
                <Progress value={c.contractHealthScore} size="sm" color={c.contractHealthScore >= 75 ? COLORS.success : COLORS.warning} />
              </div>
              <ChurnBadge level={c.churnRiskLevel} />
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Section C: Distribution Analysis ────────────────────────────────────────

function DistributionAnalysis() {
  const productPieData = BY_PRODUCT.map(p => ({ name: p.name, value: p.count, color: p.color }))
  const industryBarData = BY_INDUSTRY.slice(0, 8).map(d => ({ name: d.name.slice(0, 14), contracts: d.count, mrc: d.totalMRC / 1e6 }))
  const areaBarData = BY_AREA.map(d => ({ name: d.name, contracts: d.count, mrc: d.totalMRC / 1e6 }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <ChartCard title="Product Distribution" subtitle="Active contracts by product" index={3} minHeight={0}>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={productPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value" animationDuration={700}>
              {productPieData.map((p, i) => <Cell key={i} fill={p.color} stroke="none" />)}
            </Pie>
            <Tooltip formatter={(v) => [`${v} contracts`, '']} contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }} itemStyle={{ color: '#FFF' }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="space-y-1.5 mt-1">
          {productPieData.map(p => (
            <div key={p.name} className="flex items-center gap-2">
              <span className="size-2 rounded-full shrink-0" style={{ background: p.color }} />
              <span className="text-xs text-zinc-400 flex-1 truncate">{p.name}</span>
              <span className="text-xs font-semibold text-white">{p.value}</span>
            </div>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="By Industry" subtitle="Contract count & MRC" index={4} minHeight={0}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={industryBarData} layout="vertical" margin={{ top: 0, right: 8, left: 4, bottom: 0 }}>
            <CartesianGrid horizontal strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: '#A1A1AA' }} width={70} axisLine={false} tickLine={false} />
            <Tooltip content={({ active, payload }) => active && payload?.length ? (
              <div className="bg-zinc-900/95 border border-zinc-700 rounded-xl p-2.5 text-xs">
                <p className="text-zinc-300 font-semibold">{payload[0]?.payload?.name}</p>
                <p className="text-purple-300">{payload[0]?.value} contracts</p>
              </div>
            ) : null} />
            <Bar dataKey="contracts" fill="#9333EA" radius={[0, 4, 4, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="By Area" subtitle="Contract count by geographic area" index={5} minHeight={0}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={areaBarData} layout="vertical" margin={{ top: 0, right: 8, left: 4, bottom: 0 }}>
            <CartesianGrid horizontal strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: '#A1A1AA' }} width={60} axisLine={false} tickLine={false} />
            <Tooltip content={({ active, payload }) => active && payload?.length ? (
              <div className="bg-zinc-900/95 border border-zinc-700 rounded-xl p-2.5 text-xs">
                <p className="text-zinc-300 font-semibold">{payload[0]?.payload?.name}</p>
                <p className="text-cyan-300">{payload[0]?.value} contracts</p>
              </div>
            ) : null} />
            <Bar dataKey="contracts" fill="#06B6D4" radius={[0, 4, 4, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── Section D: Customer Concentration ────────────────────────────────────────

function CustomerConcentration({ onSelect }: { onSelect: (name: string) => void }) {
  const maxVal = CUSTOMER_CONCENTRATION_BY_VALUE[0]?.totalValue ?? 1
  const maxCnt = CUSTOMER_CONCENTRATION_BY_COUNT[0]?.contracts ?? 1

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ChartCard title="Top 10 by Contract Value" subtitle="Customers with highest total contract value" index={6} minHeight={0}>
        <div className="space-y-2">
          {CUSTOMER_CONCENTRATION_BY_VALUE.map((c, i) => (
            <div key={c.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-zinc-600 w-4">{i + 1}.</span>
                  <span className="text-xs text-zinc-300 truncate max-w-40">{c.name}</span>
                </div>
                <span className="text-xs font-semibold text-white">{formatCurrency(c.totalValue, true)}</span>
              </div>
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(c.totalValue / maxVal) * 100}%` }} transition={{ delay: 0.1 + i * 0.04, duration: 0.5 }}
                  className="h-full rounded-full bg-purple-500" />
              </div>
              <p className="text-[9px] text-zinc-600">{c.contracts} contracts · {formatCurrency(c.totalMRC, true)}/mo MRC</p>
            </div>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="Top 10 by Contract Count" subtitle="Customers with most active contracts" index={7} minHeight={0}>
        <div className="space-y-2">
          {CUSTOMER_CONCENTRATION_BY_COUNT.map((c, i) => (
            <div key={c.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-zinc-600 w-4">{i + 1}.</span>
                  <span className="text-xs text-zinc-300 truncate max-w-40">{c.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">{c.contracts}</span>
                  <span className="text-[9px] text-zinc-600">contracts</span>
                </div>
              </div>
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(c.contracts / maxCnt) * 100}%` }} transition={{ delay: 0.1 + i * 0.04, duration: 0.5 }}
                  className="h-full rounded-full bg-pink-500" />
              </div>
              <p className="text-[9px] text-zinc-600">{formatCurrency(c.totalValue, true)} total value · {formatCurrency(c.totalMRC, true)}/mo</p>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  )
}

// ─── Section E: Insights ──────────────────────────────────────────────────────

function ContractInsights() {
  const totalValue = PORTFOLIO_KPIS.totalValue
  const top5Value = CUSTOMER_CONCENTRATION_BY_VALUE.slice(0, 5).reduce((s, c) => s + c.totalValue, 0)
  const top5Pct = totalValue > 0 ? Math.round((top5Value / totalValue) * 100) : 0
  const dominantProduct = BY_PRODUCT[0]
  const dominantIndustry = BY_INDUSTRY[0]
  const avgUnified = ACTIVE_PORTFOLIO.length > 0
    ? Math.round(ACTIVE_PORTFOLIO.reduce((s, c) => s + c.unifiedHealthScore, 0) / ACTIVE_PORTFOLIO.length)
    : 0
  const highChurnActive = ACTIVE_PORTFOLIO.filter(c => c.churnRiskLevel === 'High' || c.churnRiskLevel === 'Critical').length
  const highComplaintActive = ACTIVE_PORTFOLIO.filter(c => c.hasHighComplaint).length
  const autoRenewed = ACTIVE_PORTFOLIO.filter(c => c.status === 'Autorenewed').length

  const insights = [
    { type: top5Pct >= 60 ? 'warning' : 'info', title: `Top 5 customers hold ${top5Pct}% of total contract value`, detail: `Revenue concentration risk is ${top5Pct >= 60 ? 'high' : 'moderate'}. Portfolio relies heavily on a small customer set.`, value: formatCurrency(top5Value, true) },
    { type: 'info', title: `${dominantProduct?.name ?? '—'} dominates with ${dominantProduct?.count ?? 0} contracts`, detail: `${dominantProduct?.name} is the most adopted product. MRC contribution: ${formatCurrency(dominantProduct?.totalMRC ?? 0, true)}/month.`, value: `${dominantProduct?.count ?? 0} contracts` },
    { type: dominantIndustry ? 'info' : 'info', title: `${dominantIndustry?.name ?? '—'} is the primary industry segment`, detail: `${dominantIndustry?.count ?? 0} active contracts from this industry. Consider industry-specific retention strategies.`, value: `${dominantIndustry?.count ?? 0} contracts` },
    { type: avgUnified >= 70 ? 'positive' : 'warning', title: `Portfolio average unified health score: ${avgUnified}/100`, detail: avgUnified >= 70 ? 'Overall portfolio health is good. Unified score integrates complaint and downtime data.' : 'Portfolio health needs attention. Some accounts have hidden complaint-driven risks.', value: `${avgUnified}/100` },
    { type: highChurnActive > 5 ? 'danger' : 'warning', title: `${highChurnActive} active contracts belong to high/critical churn-risk customers`, detail: `These contracts are at retention risk. Proactive intervention recommended before next renewal cycle.`, value: `${highChurnActive} at risk` },
    { type: highComplaintActive > 3 ? 'warning' : 'positive', title: `${highComplaintActive} active contracts are on high-complaint accounts`, detail: `Service quality intervention required. Complaint-driven churn is the primary undetected risk in this portfolio.`, value: `${highComplaintActive} accounts` },
    { type: 'info', title: `${autoRenewed} contracts are on auto-renewal`, detail: 'Auto-renewed contracts provide stable baseline MRC. Confirm they are intentional, not overlooked by accounts team.', value: `${autoRenewed} autorenewed` },
  ].filter(Boolean)

  const styleMap = {
    positive: { border: 'border-emerald-500/20', icon: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300' },
    warning:  { border: 'border-amber-500/20', icon: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-300' },
    danger:   { border: 'border-red-500/20', icon: 'text-red-400', badge: 'bg-red-500/15 text-red-300' },
    info:     { border: 'border-purple-500/20', icon: 'text-purple-400', badge: 'bg-purple-500/15 text-purple-300' },
  }

  return (
    <ChartCard
      title="Contract Intelligence Insights"
      subtitle="Auto-generated from active portfolio data"
      index={8}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20">
          <Lightbulb size={10} className="text-purple-400" />
          <span className="text-[10px] font-semibold text-purple-300">{insights.length} insights</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((ins, i) => {
          const style = styleMap[ins.type as keyof typeof styleMap]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className={cn('flex gap-3 p-4 rounded-xl border bg-zinc-900/40', style.border)}
            >
              <Lightbulb size={13} className={cn('mt-0.5 shrink-0', style.icon)} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-200 leading-relaxed">{ins.title}</p>
                <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">{ins.detail}</p>
              </div>
              <div className={cn('text-[9px] font-bold px-2 py-1 rounded-lg self-start shrink-0 whitespace-nowrap', style.badge)}>{ins.value}</div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function ActiveContracts() {
  const [selected, setSelected] = useState<EnrichedContract | null>(null)

  return (
    <PageContainer>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <FileCheck size={14} className="text-purple-400" />
            </div>
            Active Contract Portfolio
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">PGNCOM SCS Division · {PORTFOLIO_KPIS.totalContracts} active contracts · Report Period: Jan–May 2026</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] text-zinc-600">Total Portfolio Value</p>
          <p className="text-lg font-bold text-purple-300">{formatCurrency(PORTFOLIO_KPIS.totalValue, true)}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { title: 'Active Contracts', value: String(PORTFOLIO_KPIS.totalContracts), sub: 'Active + Autorenewed', icon: <FileCheck size={16} />, color: COLORS.primary },
          { title: 'Total Contract Value', value: formatCurrency(PORTFOLIO_KPIS.totalValue, true), sub: 'Across all active contracts', icon: <DollarSign size={16} />, color: COLORS.success },
          { title: 'Monthly MRC', value: formatCurrency(PORTFOLIO_KPIS.totalMRC, true), sub: 'Recurring monthly revenue', icon: <RefreshCw size={16} />, color: COLORS.secondary },
          { title: 'Avg Duration', value: `${PORTFOLIO_KPIS.avgDurationMonths} mo`, sub: 'Average contract lifespan', icon: <Clock size={16} />, color: '#F97316' },
          { title: 'Avg Health Score', value: String(PORTFOLIO_KPIS.avgHealthScore), sub: 'Contract-level health avg', icon: <HeartPulse size={16} />, color: COLORS.warning },
          { title: 'Revenue Protected', value: formatCurrency(PORTFOLIO_KPIS.revenueProtected, true), sub: '2026 YTD from active contracts', icon: <ShieldCheck size={16} />, color: COLORS.accent },
        ].map((k, i) => <KpiCard key={k.title} {...k} index={i} />)}
      </div>

      {/* Sections */}
      <SectionLabel n={1} title="Contract Portfolio Overview" sub="Distribution across dimensions" />
      <PortfolioOverview />

      <SectionLabel n={2} title="Top Contract Value" sub="Top 20 by total contract value — click to view Contract 360" />
      <TopContractValue onSelect={setSelected} />

      <SectionLabel n={3} title="Contract Distribution Analysis" sub="Product, industry, and area breakdown" />
      <DistributionAnalysis />

      <SectionLabel n={4} title="Customer Contract Concentration" sub="Portfolio concentration risk analysis" />
      <CustomerConcentration onSelect={() => {}} />

      <SectionLabel n={5} title="Contract Intelligence Insights" sub="Auto-generated from actual portfolio data" />
      <ContractInsights />

      {/* Contract 360 Modal */}
      <Contract360Modal contract={selected} onClose={() => setSelected(null)} />
    </PageContainer>
  )
}
