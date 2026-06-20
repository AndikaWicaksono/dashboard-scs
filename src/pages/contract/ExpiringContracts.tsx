import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  FileClock, AlertTriangle, DollarSign, ShieldAlert, Clock,
  AlertCircle, Activity, TrendingDown,
} from 'lucide-react'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { PageContainer, ChartCard } from '@/components/common'
import { Progress, Avatar } from '@/components/ui'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import {
  EXPIRING_30, EXPIRING_60, EXPIRING_90, EXPIRING_180, ALL_EXPIRING,
  CONTRACT_PRIORITY_LIST, EXEC_ESCALATION_LIST, AT_RISK_CONTRACTS,
  REVENUE_AT_RISK_MRC, REVENUE_AT_RISK_VALUE, EXPIRY_KPIS,
  CHURN_COLOR, PRIORITY_COLOR,
} from '@/components/contracts/_contractMetrics'
import { Contract360Modal } from '@/components/contracts/Contract360Modal'
import type { EnrichedContract } from '@/components/contracts/_contractMetrics'

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-gradient-to-br from-red-600/30 to-orange-600/30 border border-red-500/30 flex items-center justify-center text-[10px] font-bold text-red-300 shrink-0">{n}</div>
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

interface KpiProps { title: string; value: string; sub: string; icon: ReactNode; color: string; index: number; urgent?: boolean }

function KpiCard({ title, value, sub, icon, color, index, urgent }: KpiProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      className={cn(
        'relative bg-[#18181B] border rounded-2xl p-4 overflow-hidden group transition-colors',
        urgent ? 'border-red-500/30 hover:border-red-500/50' : 'border-zinc-800/80 hover:border-zinc-700/60'
      )}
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

// ─── Days Tag ─────────────────────────────────────────────────────────────────

function DaysTag({ days }: { days: number | null }) {
  if (days === null) return null
  const color = days <= 30 ? '#DC2626' : days <= 60 ? '#F97316' : days <= 90 ? '#F59E0B' : '#A1A1AA'
  return (
    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0" style={{ color, background: `${color}18` }}>
      {days}d
    </span>
  )
}

function ChurnBadge({ level }: { level: string }) {
  const color = CHURN_COLOR[level] ?? '#71717A'
  return (
    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0" style={{ background: `${color}20`, color }}>
      {level}
    </span>
  )
}

function PriorityBadge({ level }: { level: string }) {
  const color = PRIORITY_COLOR[level] ?? '#71717A'
  return (
    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0" style={{ background: `${color}20`, color }}>
      {level}
    </span>
  )
}

// ─── Section A: Expiry Timeline ───────────────────────────────────────────────

function ExpiryTimeline({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  const buckets = [
    { label: '≤ 30 Days', color: '#DC2626', bg: 'bg-red-500/8', border: 'border-red-500/30', data: EXPIRING_30 },
    { label: '31–60 Days', color: '#F97316', bg: 'bg-orange-500/8', border: 'border-orange-500/30', data: EXPIRING_60 },
    { label: '61–90 Days', color: '#F59E0B', bg: 'bg-amber-500/8', border: 'border-amber-500/30', data: EXPIRING_90 },
    { label: '91–180 Days', color: '#22C55E', bg: 'bg-emerald-500/8', border: 'border-emerald-500/25', data: EXPIRING_180 },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {buckets.map(({ label, color, bg, border, data }) => (
        <ChartCard
          key={label}
          title={label}
          subtitle={`${data.length} contracts expiring`}
          index={1}
          minHeight={0}
          badge={<span className="text-sm font-bold ml-1" style={{ color }}>{data.length}</span>}
        >
          <div className={cn('p-3 rounded-xl mb-3 border', bg, border)}>
            <p className="text-lg font-bold text-white">
              {formatCurrency(data.reduce((s, c) => s + c.mrc, 0), true)}
              <span className="text-xs text-zinc-500 font-normal">/mo MRC</span>
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {formatCurrency(data.reduce((s, c) => s + c.contractValue, 0), true)} contract value
            </p>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {data.length === 0 && <p className="text-xs text-zinc-600 text-center py-4">No contracts in this window</p>}
            {data.map(c => (
              <motion.div
                key={c.id}
                whileHover={{ x: 2 }}
                onClick={() => onSelect(c)}
                className="flex items-center gap-2 p-2 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 cursor-pointer transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-semibold text-zinc-200 truncate">{c.customerName}</p>
                  <p className="text-[9px] text-zinc-600 truncate">{c.productName}</p>
                </div>
                <DaysTag days={c.daysRemaining} />
                <ChurnBadge level={c.churnRiskLevel} />
              </motion.div>
            ))}
          </div>
        </ChartCard>
      ))}
    </div>
  )
}

// ─── Section B: Renewal Risk Matrix ──────────────────────────────────────────

function RenewalRiskMatrix({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  const data = ALL_EXPIRING
    .filter(c => c.daysRemaining !== null && c.daysRemaining > 0)
    .map(c => ({
      x: c.daysRemaining ?? 0,
      y: parseFloat((c.contractValue / 1e9).toFixed(2)),
      z: Math.max(6, Math.sqrt(c.mrc / 500000) * 6),
      color: CHURN_COLOR[c.churnRiskLevel] ?? '#71717A',
      contract: c,
    }))

  return (
    <ChartCard
      title="Renewal Risk Matrix"
      subtitle="Days remaining vs contract value · Bubble size = MRC · Color = Churn risk"
      index={2}
      minHeight={320}
    >
      <div className="flex items-center gap-4 mb-3 flex-wrap">
        {Object.entries(CHURN_COLOR).map(([level, color]) => (
          <div key={level} className="flex items-center gap-1.5">
            <span className="size-3 rounded-full" style={{ background: color }} />
            <span className="text-[10px] text-zinc-400">{level} Risk</span>
          </div>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <ScatterChart margin={{ top: 8, right: 24, left: -10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
          <XAxis
            type="number" dataKey="x" name="Days Remaining"
            domain={[0, 200]} tick={{ fontSize: 10, fill: '#71717A' }}
            axisLine={false} tickLine={false}
            label={{ value: 'Days Remaining', position: 'insideBottom', offset: -12, style: { fontSize: 10, fill: '#52525B' } }}
          />
          <YAxis
            type="number" dataKey="y" name="Contract Value (B IDR)"
            tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false}
            tickFormatter={v => `${v}B`}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0]?.payload as typeof data[0]
              if (!d) return null
              return (
                <div className="bg-zinc-900/95 border border-zinc-700 rounded-xl p-3 text-xs shadow-2xl">
                  <p className="text-zinc-200 font-semibold">{d.contract.customerName}</p>
                  <p className="text-zinc-400">{d.contract.productName} · {d.contract.daysRemaining}d left</p>
                  <p className="text-zinc-300 mt-1">Value: {formatCurrency(d.contract.contractValue, true)}</p>
                  <p className="text-zinc-300">MRC: {formatCurrency(d.contract.mrc, true)}/mo</p>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: `${d.color}20`, color: d.color }}>
                    {d.contract.churnRiskLevel} Risk
                  </span>
                </div>
              )
            }}
          />
          <Scatter data={data} onClick={(d: unknown) => { const pt = d as typeof data[0]; if (pt?.contract) onSelect(pt.contract) }}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} fillOpacity={0.75} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-zinc-600 text-center mt-1">Click any bubble to open Contract 360</p>
    </ChartCard>
  )
}

// ─── Section C: Revenue at Risk ────────────────────────────────────────────────

function RevenueAtRisk({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  const custRisk: Record<string, { name: string; mrc: number; count: number }> = {}
  AT_RISK_CONTRACTS.forEach(c => {
    if (!custRisk[c.customerId]) custRisk[c.customerId] = { name: c.customerName, mrc: 0, count: 0 }
    custRisk[c.customerId].mrc += c.mrc
    custRisk[c.customerId].count++
  })
  const sortedCust = Object.values(custRisk).sort((a, b) => b.mrc - a.mrc).slice(0, 8)
  const maxMRC = sortedCust[0]?.mrc ?? 1

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Summary card */}
      <ChartCard title="Revenue at Risk" subtitle="MRC from high-risk expiring contracts (≤90 days)" index={3} minHeight={0}>
        <div className="flex flex-col items-center justify-center py-4">
          <div className="size-14 rounded-2xl bg-red-500/15 flex items-center justify-center mb-4">
            <TrendingDown size={24} className="text-red-400" />
          </div>
          <p className="text-3xl font-bold text-red-300 tabular-nums">{formatCurrency(REVENUE_AT_RISK_MRC, true)}</p>
          <p className="text-xs text-zinc-500 mt-1">per month — MRC at risk</p>
          <p className="text-lg font-semibold text-zinc-400 mt-3">{formatCurrency(REVENUE_AT_RISK_MRC * 12, true)}</p>
          <p className="text-[10px] text-zinc-600">annualized if lost</p>
          <div className="flex items-center gap-3 mt-4">
            <div className="text-center">
              <p className="text-sm font-bold text-amber-300">{AT_RISK_CONTRACTS.length}</p>
              <p className="text-[9px] text-zinc-600">at-risk contracts</p>
            </div>
            <div className="w-px h-8 bg-zinc-800" />
            <div className="text-center">
              <p className="text-sm font-bold text-orange-300">{formatCurrency(REVENUE_AT_RISK_VALUE, true)}</p>
              <p className="text-[9px] text-zinc-600">contract value</p>
            </div>
          </div>
        </div>
        <p className="text-[10px] text-zinc-600 text-center mt-2 leading-relaxed">
          Contracts with High/Critical churn risk, high complaints, or high downtime expiring within 90 days
        </p>
      </ChartCard>

      {/* Top at-risk customers */}
      <ChartCard title="Top At-Risk Customers" subtitle="Customers with highest revenue exposure" index={4} minHeight={0}>
        <div className="space-y-2">
          {sortedCust.length === 0 && <p className="text-xs text-zinc-600 text-center py-4">No high-risk expiring contracts</p>}
          {sortedCust.map((c, i) => (
            <div key={c.name}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-zinc-300 truncate max-w-36">{c.name}</span>
                <span className="text-xs font-semibold text-red-300">{formatCurrency(c.mrc, true)}/mo</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${(c.mrc / maxMRC) * 100}%` }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.5 }}
                  className="h-full rounded-full bg-red-500"
                />
              </div>
              <p className="text-[9px] text-zinc-600 mt-0.5">{c.count} at-risk contract{c.count > 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      </ChartCard>

      {/* Top at-risk contracts */}
      <ChartCard title="Top At-Risk Contracts" subtitle="Click to open Contract 360" index={5} minHeight={0}>
        <div className="space-y-1.5">
          {AT_RISK_CONTRACTS.slice(0, 8).map(c => (
            <motion.div
              key={c.id}
              whileHover={{ x: 2 }}
              onClick={() => onSelect(c)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-800/40 hover:bg-red-500/10 cursor-pointer transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold text-zinc-200 truncate">{c.customerName}</p>
                <p className="text-[9px] text-zinc-600 truncate">{c.productName} · {formatCurrency(c.mrc, true)}/mo</p>
              </div>
              <DaysTag days={c.daysRemaining} />
              {c.hasHighComplaint && <AlertCircle size={11} className="text-orange-400 shrink-0" />}
              {c.hasHighDowntime && <Activity size={11} className="text-red-400 shrink-0" />}
              <ChurnBadge level={c.churnRiskLevel} />
            </motion.div>
          ))}
          {AT_RISK_CONTRACTS.length === 0 && <p className="text-xs text-zinc-600 text-center py-4">No high-risk contracts</p>}
        </div>
      </ChartCard>
    </div>
  )
}

// ─── Section D: Contract Priority List ────────────────────────────────────────

function ContractPriorityList({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  return (
    <ChartCard
      title="Contract Priority List"
      subtitle="Ranked by: 40% Value · 25% Churn Risk · 20% Complaint Impact · 15% Days Remaining — click any row for Contract 360"
      index={6}
      minHeight={0}
    >
      <div className="grid grid-cols-[2rem_1fr_5rem_5rem_3.5rem_3.5rem_2.5rem_3rem] gap-3 px-2 py-1 mb-2">
        {['#', 'Customer & Contract', 'Value', 'MRC/mo', 'Days', 'Health', 'Churn', 'Priority'].map(h => (
          <p key={h} className="text-[9px] font-semibold text-zinc-600 uppercase tracking-wide">{h}</p>
        ))}
      </div>
      <div className="space-y-1">
        {CONTRACT_PRIORITY_LIST.slice(0, 20).map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.03 * i }}
            onClick={() => onSelect(c)}
            className="grid grid-cols-[2rem_1fr_5rem_5rem_3.5rem_3.5rem_2.5rem_3rem] gap-3 items-center px-2 py-2.5 rounded-xl hover:bg-zinc-800/60 cursor-pointer transition-colors"
          >
            <span className="text-[10px] text-zinc-600">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-200 truncate">{c.customerName}</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-medium" style={{ color: c.productColor }}>{c.productName}</span>
                <span className="text-[9px] text-zinc-600">·</span>
                <span className="text-[9px] text-zinc-600 truncate">
                  {c.projectName.slice(0, 20)}{c.projectName.length > 20 ? '…' : ''}
                </span>
              </div>
            </div>
            <p className="text-xs font-semibold text-white">{formatCurrency(c.contractValue, true)}</p>
            <p className="text-xs text-zinc-400">{formatCurrency(c.mrc, true)}</p>
            <DaysTag days={c.daysRemaining} />
            <div>
              <p className="text-[9px] text-zinc-400">{c.contractHealthScore}</p>
              <Progress value={c.contractHealthScore} size="sm" color={c.contractHealthScore >= 70 ? COLORS.success : COLORS.warning} />
            </div>
            <ChurnBadge level={c.churnRiskLevel} />
            <PriorityBadge level={c.priorityLevel} />
          </motion.div>
        ))}
        {CONTRACT_PRIORITY_LIST.length === 0 && (
          <p className="text-xs text-zinc-600 text-center py-6">No contracts expiring in the next 180 days</p>
        )}
      </div>
    </ChartCard>
  )
}

// ─── Section E: Executive Escalation ──────────────────────────────────────────

function ExecEscalation({ onSelect }: { onSelect: (c: EnrichedContract) => void }) {
  return (
    <ChartCard
      title="Executive Escalation List"
      subtitle="Contracts meeting ≥2 escalation criteria: high value · high complaint · high downtime · near expiry · high churn risk"
      index={7}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-red-500/15 border border-red-500/25">
          <AlertTriangle size={10} className="text-red-400" />
          <span className="text-[10px] font-bold text-red-300">{EXEC_ESCALATION_LIST.length} requiring attention</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {EXEC_ESCALATION_LIST.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.04 }}
            onClick={() => onSelect(c)}
            className="flex gap-3 p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-red-500/30 hover:bg-red-500/5 cursor-pointer transition-all"
          >
            <Avatar name={c.customerName} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-xs font-semibold text-zinc-200 truncate">{c.customerName}</p>
                <DaysTag days={c.daysRemaining} />
              </div>
              <p className="text-[10px] text-zinc-500 truncate">
                {c.productName} · {c.projectName.slice(0, 30)}{c.projectName.length > 30 ? '…' : ''}
              </p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-[9px] font-semibold text-purple-300">{formatCurrency(c.contractValue, true)}</span>
                <span className="text-[9px] text-zinc-600">·</span>
                <span className="text-[9px] text-zinc-400">{formatCurrency(c.mrc, true)}/mo</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                <ChurnBadge level={c.churnRiskLevel} />
                <PriorityBadge level={c.priorityLevel} />
                {c.hasHighComplaint && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-orange-500/15 text-orange-300">
                    {c.complaintCount} tickets
                  </span>
                )}
                {c.hasHighDowntime && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-red-500/15 text-red-300">
                    {c.downtimeHours}h DT
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {EXEC_ESCALATION_LIST.length === 0 && (
          <div className="col-span-2 text-center py-8">
            <ShieldAlert size={28} className="mx-auto text-emerald-400 mb-2" />
            <p className="text-sm font-medium text-zinc-300">No contracts require executive escalation</p>
            <p className="text-xs text-zinc-600 mt-1">All expiring contracts are within acceptable risk parameters</p>
          </div>
        )}
      </div>
    </ChartCard>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function ExpiringContracts() {
  const [selected, setSelected] = useState<EnrichedContract | null>(null)

  return (
    <PageContainer>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-red-500/20 flex items-center justify-center">
              <FileClock size={14} className="text-red-400" />
            </div>
            Renewal Risk Command Center
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">PGNCOM SCS Division · Expiring Contracts Intelligence · Report Period: Jan–May 2026</p>
        </div>
        {EXPIRY_KPIS.exp30 > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 shrink-0">
            <AlertTriangle size={13} className="text-red-400" />
            <span className="text-xs font-semibold text-red-300">{EXPIRY_KPIS.exp30} contracts expiring in ≤30 days</span>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { title: 'Expiring ≤30 Days', value: String(EXPIRY_KPIS.exp30), sub: 'Immediate renewal action', icon: <Clock size={16} />, color: '#DC2626', urgent: EXPIRY_KPIS.exp30 > 0 },
          { title: 'Expiring ≤90 Days', value: String(EXPIRY_KPIS.exp90), sub: 'Total 90-day pipeline', icon: <FileClock size={16} />, color: '#F97316', urgent: false },
          { title: 'Revenue At Risk MRC', value: formatCurrency(EXPIRY_KPIS.revenueAtRiskMRC, true), sub: 'Per month from at-risk contracts', icon: <DollarSign size={16} />, color: '#EF4444', urgent: false },
          { title: 'High Churn Risk', value: String(EXPIRY_KPIS.highChurnContracts), sub: 'Expiring with High/Critical churn', icon: <ShieldAlert size={16} />, color: '#F59E0B', urgent: false },
          { title: 'High Complaint + Expiring', value: String(EXPIRY_KPIS.highComplaintExpiring), sub: 'Service quality risk compounded', icon: <AlertCircle size={16} />, color: '#9333EA', urgent: false },
          { title: 'Executive Attention', value: String(EXPIRY_KPIS.execAttentionCount), sub: 'Require management intervention', icon: <AlertTriangle size={16} />, color: '#06B6D4', urgent: false },
        ].map((k, i) => <KpiCard key={k.title} {...k} index={i} />)}
      </div>

      <SectionLabel n={1} title="Contract Expiry Timeline" sub="30 · 60 · 90 · 180 day buckets" />
      <ExpiryTimeline onSelect={setSelected} />

      <SectionLabel n={2} title="Renewal Risk Matrix" sub="Days remaining vs contract value — bubble size = MRC · color = churn risk" />
      <RenewalRiskMatrix onSelect={setSelected} />

      <SectionLabel n={3} title="Revenue at Risk" sub="Contracts with compound risk exposure" />
      <RevenueAtRisk onSelect={setSelected} />

      <SectionLabel n={4} title="Contract Priority List" sub="Weighted priority score: 40% value · 25% churn · 20% complaint · 15% urgency" />
      <ContractPriorityList onSelect={setSelected} />

      <SectionLabel n={5} title="Executive Escalation List" sub="Contracts requiring immediate management intervention" />
      <ExecEscalation onSelect={setSelected} />

      <Contract360Modal contract={selected} onClose={() => setSelected(null)} />
    </PageContainer>
  )
}
