import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, Users, DollarSign, ShieldAlert, RefreshCw, Shuffle } from 'lucide-react'
import type { ReactNode } from 'react'
import { accountManagers, customers, crossSellTargets, getExpiringContracts } from '@/data'
import { AM_METRICS, TOTAL_AM_REVENUE } from '@/components/am/_amMetrics'
import {
  AMLeaderboard,
  PortfolioIntelligence,
  RevenueIntelligence,
  PortfolioHealth,
  RenewalIntelligence,
  RiskExposure,
  CrossSellPerformance,
  OpportunityPerformance,
  AMScorecard,
  ManagerActionCenter,
  AMInsightEngine,
} from '@/components/am'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

// ─── KPI Data ─────────────────────────────────────────────────────────────────

interface KpiData {
  label: string
  value: string
  sub: string
  icon: ReactNode
  iconBg: string
  iconColor: string
  highlight?: boolean
}

function useAMKpis(): KpiData[] {
  return useMemo(() => {
    const totalAMs = accountManagers.filter(am => am.customerCount > 0).length
    const totalRevAtRisk = AM_METRICS.reduce((s, a) => s + a.revAtRisk, 0)
    const riskPct = TOTAL_AM_REVENUE > 0 ? (totalRevAtRisk / TOTAL_AM_REVENUE) * 100 : 0
    const renewalOps = getExpiringContracts(90).length
    const totalCrossSell = crossSellTargets.length

    return [
      {
        label: 'Account Managers',
        value: String(totalAMs),
        sub: `${accountManagers.filter(a => a.divisionId === 'div-eam').length} EAM · ${accountManagers.filter(a => a.divisionId === 'div-gsam').length} GSAM`,
        icon: <Briefcase size={18} />,
        iconBg: 'bg-purple-500/15',
        iconColor: 'text-purple-400',
      },
      {
        label: 'Total Revenue Managed',
        value: formatCurrency(TOTAL_AM_REVENUE, true),
        sub: `Across ${customers.length} customers`,
        icon: <DollarSign size={18} />,
        iconBg: 'bg-green-500/15',
        iconColor: 'text-green-400',
      },
      {
        label: 'Total Customers',
        value: String(customers.length),
        sub: `Avg ${(customers.length / Math.max(totalAMs, 1)).toFixed(1)} per AM`,
        icon: <Users size={18} />,
        iconBg: 'bg-blue-500/15',
        iconColor: 'text-blue-400',
      },
      {
        label: 'Revenue at Risk',
        value: formatCurrency(totalRevAtRisk, true),
        sub: `${riskPct.toFixed(1)}% of total portfolio`,
        icon: <ShieldAlert size={18} />,
        iconBg: 'bg-red-500/15',
        iconColor: 'text-red-400',
        highlight: riskPct >= 20,
      },
      {
        label: 'Renewal Opportunities',
        value: String(renewalOps),
        sub: 'Contracts expiring ≤ 90 days',
        icon: <RefreshCw size={18} />,
        iconBg: 'bg-amber-500/15',
        iconColor: 'text-amber-400',
        highlight: renewalOps >= 5,
      },
      {
        label: 'Cross-Sell Opportunities',
        value: String(totalCrossSell),
        sub: 'Upsell targets identified',
        icon: <Shuffle size={18} />,
        iconBg: 'bg-cyan-500/15',
        iconColor: 'text-cyan-400',
      },
    ]
  }, [])
}

// ─── Section Label ─────────────────────────────────────────────────────────────

function SectionLabel({ number, title, sub }: { number: number; title: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="size-6 rounded-lg bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-[11px] font-bold text-purple-400 shrink-0">
        {number}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-white leading-none">{title}</p>
        {sub && <p className="text-[10px] text-zinc-500 mt-0.5">{sub}</p>}
      </div>
      <div className="flex-1 h-px bg-gradient-to-r from-purple-500/20 to-transparent" />
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function AccountManagerCommandCenter() {
  const kpis = useAMKpis()

  return (
    <div className="p-6 space-y-8">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
            <div className="size-8 rounded-xl bg-gradient-to-br from-purple-600/25 to-pink-600/25 border border-purple-500/20 flex items-center justify-center">
              <Briefcase size={16} className="text-purple-400" />
            </div>
            Account Manager Intelligence
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Performance Command Center · PGNCOM SCS Division · EAM & GSAM
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-zinc-600">Report Date</p>
          <p className="text-xs font-semibold text-zinc-400">17 June 2026</p>
        </div>
      </div>

      {/* Section 1 — Executive KPI Overview */}
      <section>
        <SectionLabel number={1} title="Executive KPI Overview" sub="Division-wide performance at a glance" />
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {kpis.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={cn(
                'bg-[#18181B] border rounded-2xl p-4',
                kpi.highlight ? 'border-red-500/30' : 'border-zinc-800/80'
              )}
            >
              <div className={cn('size-9 rounded-xl flex items-center justify-center mb-3', kpi.iconBg, kpi.iconColor)}>
                {kpi.icon}
              </div>
              <p className="text-[10px] text-zinc-500 mb-1 leading-tight">{kpi.label}</p>
              <p className="text-lg font-bold text-white leading-none mb-1">{kpi.value}</p>
              <p className="text-[10px] text-zinc-600 leading-tight">{kpi.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Section 2 — AM Leaderboard */}
      <section>
        <SectionLabel number={2} title="Account Manager Leaderboard" sub="Ranked by revenue managed" />
        <AMLeaderboard />
      </section>

      {/* Section 3 — Portfolio Intelligence */}
      <section>
        <SectionLabel number={3} title="Portfolio Intelligence" sub="Customer portfolio breakdown per Account Manager" />
        <PortfolioIntelligence />
      </section>

      {/* Section 4 — Revenue Intelligence */}
      <section>
        <SectionLabel number={4} title="Revenue Intelligence" sub="Revenue contribution and distribution analysis" />
        <RevenueIntelligence />
      </section>

      {/* Section 5 — Customer Health Portfolio */}
      <section>
        <SectionLabel number={5} title="Customer Health Portfolio" sub="Health distribution breakdown per AM" />
        <PortfolioHealth />
      </section>

      {/* Section 6 — Renewal Intelligence */}
      <section>
        <SectionLabel number={6} title="Renewal Intelligence" sub="Expiring contracts grouped by Account Manager" />
        <RenewalIntelligence />
      </section>

      {/* Sections 7 + 8 side by side on xl */}
      <section>
        <SectionLabel number={7} title="Risk Exposure & Cross-Sell Performance" sub="Portfolio risk and revenue growth opportunities" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RiskExposure />
          <CrossSellPerformance />
        </div>
      </section>

      {/* Section 9 — Opportunity Performance */}
      <section>
        <SectionLabel number={9} title="Opportunity Performance" sub="Win/Loss analysis from tracked opportunities" />
        <OpportunityPerformance />
      </section>

      {/* Section 10 — AM Scorecard */}
      <section>
        <SectionLabel number={10} title="AM Performance Scorecard" sub="Composite score: Revenue (30%) + Health (25%) + Renewal (20%) + Win Rate (15%) + Cross-Sell (10%)" />
        <AMScorecard />
      </section>

      {/* Section 11 — Manager Action Center */}
      <section>
        <SectionLabel number={11} title="Manager Action Center" sub="Priority-ranked actions per Account Manager" />
        <ManagerActionCenter />
      </section>

      {/* Section 12 — Executive Insight Engine */}
      <section>
        <SectionLabel number={12} title="Executive Insight Engine" sub="Auto-generated intelligence from real data" />
        <AMInsightEngine />
      </section>
    </div>
  )
}
