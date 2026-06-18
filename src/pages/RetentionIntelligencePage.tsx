import { useMemo, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  ShieldAlert, DollarSign, AlertCircle, Clock, RefreshCw, CheckCircle, TrendingUp,
} from 'lucide-react'
import { customers, contracts, getExpiringContracts } from '@/data'
import { formatCurrency } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'
import {
  RetentionMatrix,
  RevenueAtRisk,
  RenewalPriorityTable,
  RecommendationEngine,
  RetentionPipeline,
  ContractExpiryCenter,
  IndustryRiskAnalysis,
  AccountManagerRisk,
  ActionCenter,
  RetentionInsightEngine,
} from '@/components/retention'

const NOW = new Date('2026-06-17')

// ─── Section Label ────────────────────────────────────────────────────────────

function SectionLabel({ number, title, subtitle }: { number: number; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-gradient-to-br from-purple-600/30 to-pink-600/30 border border-purple-500/30 flex items-center justify-center text-[10px] font-bold text-purple-300 shrink-0">
        {number}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-widest">{title}</p>
          {subtitle && <p className="text-[10px] text-zinc-700">{subtitle}</p>}
          <div className="flex-1 h-px bg-zinc-800/60" />
        </div>
      </div>
    </div>
  )
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface KpiProps {
  title: string
  value: string
  sub: string
  icon: ReactNode
  color: string
  index: number
  urgent?: boolean
}

function RetentionKpi({ title, value, sub, icon, color, index, urgent }: KpiProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative bg-[#18181B] border border-zinc-800/80 rounded-2xl p-4 overflow-hidden group cursor-default"
      style={{ boxShadow: urgent ? `0 0 0 1px ${color}30` : undefined }}
    >
      <div className="absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-2xl" style={{ background: color }} />
      <div className="absolute -top-6 -right-6 size-20 rounded-full opacity-[0.06] blur-2xl group-hover:opacity-[0.12] transition-opacity" style={{ background: color }} />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider mb-1.5">{title}</p>
          <p className="text-xl font-bold text-white leading-none mb-1 truncate" style={{ color: urgent ? color : undefined }}>{value}</p>
          <p className="text-[10px] text-zinc-600">{sub}</p>
        </div>
        <div className="size-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18`, color }}>
          {icon}
        </div>
      </div>
    </motion.div>
  )
}

// ─── Page KPI Computation ─────────────────────────────────────────────────────

function useRetentionKpis() {
  return useMemo(() => {
    const totalRev = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const atRiskCustomers = customers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
    const revenueAtRisk = atRiskCustomers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const criticalCount = customers.filter(c => c.riskLevel === 'Critical').length

    const exp30 = getExpiringContracts(30)
    const exp90 = getExpiringContracts(90)

    // Renewal candidates: 90-180 days
    const cutoff90 = new Date(NOW.getTime() + 90 * 86400000)
    const cutoff180 = new Date(NOW.getTime() + 180 * 86400000)
    const renewalCandidates = contracts.filter(c => {
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const exp = new Date(c.endDate)
      return exp > cutoff90 && exp <= cutoff180
    }).length

    const activeCount = contracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed').length
    const retentionRate = contracts.length > 0 ? (activeCount / contracts.length) * 100 : 0

    const riskPct = totalRev > 0 ? (revenueAtRisk / totalRev) * 100 : 0

    return { revenueAtRisk, riskPct, criticalCount, exp30: exp30.length, exp90: exp90.length, renewalCandidates, retentionRate }
  }, [])
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function RetentionIntelligencePage() {
  const kpis = useRetentionKpis()

  return (
    <div className="p-6 space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="size-7 rounded-lg bg-red-500/20 flex items-center justify-center">
              <ShieldAlert size={14} className="text-red-400" />
            </div>
            Retention Intelligence Center
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Customer risk monitoring · Revenue protection · Renewal strategy · PGNCOM SCS Division
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-semibold shrink-0">
          <AlertCircle size={12} />
          {kpis.criticalCount} Critical Accounts
        </div>
      </div>

      {/* Section 1: Retention Overview KPIs */}
      <section>
        <SectionLabel number={1} title="Retention Overview" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <RetentionKpi
            title="Revenue At Risk"
            value={formatCurrency(kpis.revenueAtRisk, true)}
            sub={`${kpis.riskPct.toFixed(1)}% of portfolio`}
            icon={<DollarSign size={15} />}
            color={COLORS.danger}
            index={0}
            urgent
          />
          <RetentionKpi
            title="Critical Customers"
            value={String(kpis.criticalCount)}
            sub="Highest priority tier"
            icon={<AlertCircle size={15} />}
            color={COLORS.danger}
            index={1}
            urgent={kpis.criticalCount > 0}
          />
          <RetentionKpi
            title="Expiring (30 Days)"
            value={String(kpis.exp30)}
            sub="Contracts due this month"
            icon={<Clock size={15} />}
            color={kpis.exp30 > 5 ? COLORS.danger : '#F97316'}
            index={2}
            urgent={kpis.exp30 > 5}
          />
          <RetentionKpi
            title="Expiring (90 Days)"
            value={String(kpis.exp90)}
            sub="Contracts due this quarter"
            icon={<AlertCircle size={15} />}
            color={COLORS.warning}
            index={3}
          />
          <RetentionKpi
            title="Renewal Candidates"
            value={String(kpis.renewalCandidates)}
            sub="90–180 day window"
            icon={<RefreshCw size={15} />}
            color={COLORS.primary}
            index={4}
          />
          <RetentionKpi
            title="Retention Rate"
            value={`${kpis.retentionRate.toFixed(1)}%`}
            sub="Active / total contracts"
            icon={<CheckCircle size={15} />}
            color={kpis.retentionRate >= 70 ? COLORS.success : COLORS.warning}
            index={5}
          />
        </div>
      </section>

      {/* Section 2: Retention Priority Matrix */}
      <section>
        <SectionLabel number={2} title="Retention Priority Matrix" subtitle="Risk × Revenue scatter plot" />
        <RetentionMatrix />
      </section>

      {/* Section 3: Revenue At Risk Analytics */}
      <section>
        <SectionLabel number={3} title="Revenue At Risk Analytics" />
        <RevenueAtRisk />
      </section>

      {/* Section 4: Renewal Priority Engine */}
      <section>
        <SectionLabel number={4} title="Renewal Priority Engine" subtitle="Score-ranked customer renewal table" />
        <RenewalPriorityTable />
      </section>

      {/* Section 5: Recommended Action Engine */}
      <section>
        <SectionLabel number={5} title="Recommended Action Engine" subtitle="Rule-based prioritized recommendations" />
        <RecommendationEngine />
      </section>

      {/* Section 6: Retention Pipeline */}
      <section>
        <SectionLabel number={6} title="Retention Pipeline" subtitle="Customer distribution by risk tier" />
        <RetentionPipeline />
      </section>

      {/* Section 7: Contract Expiry Center */}
      <section>
        <SectionLabel number={7} title="Contract Expiry Center" subtitle="Contracts by expiry window" />
        <ContractExpiryCenter />
      </section>

      {/* Section 8 + 9: Industry + AM Risk (side by side on large screens) */}
      <section>
        <SectionLabel number={8} title="Industry & Account Manager Risk Analysis" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <IndustryRiskAnalysis />
          <AccountManagerRisk />
        </div>
      </section>

      {/* Section 10: Executive Insight Engine */}
      <section>
        <SectionLabel number={10} title="Executive Insight Engine" subtitle="Dynamically generated from real analytics" />
        <RetentionInsightEngine />
      </section>

      {/* Section 11: Action Center */}
      <section>
        <SectionLabel number={11} title="CRM Action Center" subtitle="Operational worklist" />
        <ActionCenter />
      </section>
    </div>
  )
}
