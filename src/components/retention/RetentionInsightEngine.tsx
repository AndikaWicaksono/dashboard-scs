import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingDown, AlertTriangle, AlertCircle, Info, CheckCircle, TrendingUp, Shield, Zap } from 'lucide-react'
import type { RiskLevel } from '@/types'
import { customers, contracts, crossSellTargets, industryMap, amMap, accountManagers } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-17')

type InsightType = 'danger' | 'warning' | 'positive' | 'info'

interface Insight {
  id: string
  type: InsightType
  title: string
  value: string
  detail: string
}

const INSIGHT_STYLE: Record<InsightType, { border: string; bg: string; icon: React.ReactNode; valueColor: string }> = {
  danger: { border: 'border-red-500/30', bg: 'bg-red-500/5', icon: <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />, valueColor: 'text-red-400' },
  warning: { border: 'border-amber-500/30', bg: 'bg-amber-500/5', icon: <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />, valueColor: 'text-amber-400' },
  positive: { border: 'border-green-500/30', bg: 'bg-green-500/5', icon: <CheckCircle size={14} className="text-green-400 shrink-0 mt-0.5" />, valueColor: 'text-green-400' },
  info: { border: 'border-purple-500/30', bg: 'bg-purple-500/5', icon: <Info size={14} className="text-purple-400 shrink-0 mt-0.5" />, valueColor: 'text-purple-400' },
}

export function RetentionInsightEngine() {
  const insights = useMemo<Insight[]>(() => {
    const totalRev = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const atRiskCustomers = customers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
    const criticalCustomers = customers.filter(c => c.riskLevel === 'Critical')
    const revenueAtRisk = atRiskCustomers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const riskPct = totalRev > 0 ? (revenueAtRisk / totalRev) * 100 : 0

    const exp90 = contracts.filter(c => {
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
      return d > 0 && d <= 90
    })
    const exp90MRC = exp90.reduce((s, c) => s + (c.mrc ?? 0), 0)

    // Top 10 revenue concentration
    const sorted = [...customers].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
    const top10Rev = sorted.slice(0, 10).reduce((s, c) => s + c.totalRevenue2026, 0)
    const top10Pct = totalRev > 0 ? (top10Rev / totalRev) * 100 : 0
    const topCustomer = sorted[0]

    // Highest risk priority
    const highestPriority = customers
      .filter(c => c.riskLevel === 'Critical' || c.riskLevel === 'High')
      .sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)[0]

    // Industry highest risk
    const industryRisk: Record<string, { rev: number; atRisk: number; name: string }> = {}
    customers.forEach(c => {
      const ind = industryMap.get(c.industryId)
      const key = c.industryId
      if (!industryRisk[key]) industryRisk[key] = { rev: 0, atRisk: 0, name: ind?.subName ?? key }
      industryRisk[key].rev += c.totalRevenue2026
      if (c.riskLevel === 'High' || c.riskLevel === 'Critical') industryRisk[key].atRisk += c.totalRevenue2026
    })
    const topRiskIndustry = Object.values(industryRisk).sort((a, b) => b.atRisk - a.atRisk)[0]

    // Cross-sell opportunity
    const crossSellTotal = crossSellTargets.reduce((s, t) => s + t.estimatedMRCUplift, 0)

    // AM with most critical accounts
    const amCritical = accountManagers
      .map(am => ({
        am,
        critical: customers.filter(c => c.accountManagerId === am.id && c.riskLevel === 'Critical').length,
      }))
      .sort((a, b) => b.critical - a.critical)[0]

    // Retention rate
    const activeCount = contracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed').length
    const retentionRate = contracts.length > 0 ? (activeCount / contracts.length) * 100 : 0

    // Low health customers
    const lowHealth = customers.filter(c => c.healthScore < 40).length

    // Single product customers (high churn risk)
    const singleProduct = customers.filter(c => {
      const prods = new Set(contracts.filter(ct => ct.customerId === c.id).map(ct => ct.productId))
      return prods.size === 1
    }).length

    const result: Insight[] = [
      {
        id: 'rev-at-risk',
        type: riskPct >= 30 ? 'danger' : 'warning',
        title: 'Revenue Exposure',
        value: formatCurrency(revenueAtRisk, true),
        detail: `${riskPct.toFixed(1)}% of total portfolio revenue is exposed across ${atRiskCustomers.length} High and Critical risk customers.`,
      },
      {
        id: 'critical-count',
        type: criticalCustomers.length >= 5 ? 'danger' : criticalCustomers.length >= 2 ? 'warning' : 'positive',
        title: 'Critical Customers',
        value: `${criticalCustomers.length} customers`,
        detail: `${criticalCustomers.length} customers are classified as Critical risk${criticalCustomers.length > 0 ? ` — including ${criticalCustomers.sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)[0].name}` : ''}.`,
      },
      {
        id: 'exp90-mrc',
        type: exp90.length > 15 ? 'danger' : exp90.length > 8 ? 'warning' : 'info',
        title: 'MRC Expiring in 90 Days',
        value: formatCurrency(exp90MRC, true) + '/mo',
        detail: `${exp90.length} contracts expiring within 90 days represent ${formatCurrency(exp90MRC, true)} in monthly recurring charges requiring immediate renewal action.`,
      },
      {
        id: 'concentration',
        type: top10Pct >= 80 ? 'warning' : 'info',
        title: 'Revenue Concentration',
        value: `${top10Pct.toFixed(0)}%`,
        detail: `Top 10 customers contribute ${top10Pct.toFixed(1)}% of total portfolio revenue. Highest single contributor: ${topCustomer?.name ?? '—'}.`,
      },
      ...(highestPriority ? [{
        id: 'top-priority',
        type: 'danger' as InsightType,
        title: 'Highest Priority Renewal',
        value: highestPriority.name.length > 20 ? highestPriority.name.slice(0, 20) + '…' : highestPriority.name,
        detail: `${highestPriority.name} is the highest-priority renewal account with ${formatCurrency(highestPriority.totalRevenue2026, true)} in revenue and ${highestPriority.riskLevel} risk status.`,
      }] : []),
      ...(topRiskIndustry && topRiskIndustry.atRisk > 0 ? [{
        id: 'industry-risk',
        type: 'warning' as InsightType,
        title: 'Highest-Risk Industry',
        value: topRiskIndustry.name,
        detail: `${topRiskIndustry.name} sector has the highest revenue at risk: ${formatCurrency(topRiskIndustry.atRisk, true)} (${topRiskIndustry.rev > 0 ? ((topRiskIndustry.atRisk / topRiskIndustry.rev) * 100).toFixed(1) : 0}% exposure).`,
      }] : []),
      {
        id: 'cross-sell',
        type: 'positive',
        title: 'Cross-Sell Revenue Potential',
        value: formatCurrency(crossSellTotal, true) + '/mo',
        detail: `${crossSellTargets.length} cross-sell opportunities identified totaling ${formatCurrency(crossSellTotal, true)}/mo in potential MRC uplift to offset retention risk.`,
      },
      {
        id: 'retention-rate',
        type: retentionRate >= 70 ? 'positive' : retentionRate >= 50 ? 'warning' : 'danger',
        title: 'Contract Retention Rate',
        value: `${retentionRate.toFixed(1)}%`,
        detail: `${activeCount} of ${contracts.length} total contracts are currently active or autorenewed, representing a ${retentionRate.toFixed(1)}% overall retention rate.`,
      },
      ...(lowHealth > 0 ? [{
        id: 'low-health',
        type: lowHealth >= 10 ? 'danger' as InsightType : 'warning' as InsightType,
        title: 'Critically Low Health Scores',
        value: `${lowHealth} customers`,
        detail: `${lowHealth} customers have health scores below 40/100, indicating high churn risk and requiring immediate CRM engagement.`,
      }] : []),
      {
        id: 'single-product',
        type: singleProduct >= 20 ? 'warning' : 'info',
        title: 'Single-Product Customers',
        value: `${singleProduct} customers`,
        detail: `${singleProduct} customers use only one product, representing lower stickiness and higher churn risk — prime candidates for cross-sell campaigns.`,
      },
      ...(amCritical && amCritical.critical > 0 ? [{
        id: 'am-load',
        type: 'warning' as InsightType,
        title: 'Highest-Risk AM Portfolio',
        value: `${amCritical.am.name}`,
        detail: `${amCritical.am.name} manages ${amCritical.critical} critical-risk customer${amCritical.critical > 1 ? 's' : ''} — may require additional support or portfolio rebalancing.`,
      }] : []),
    ]

    return result.slice(0, 10)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Zap size={14} className="text-yellow-400" />
        <div>
          <h3 className="text-sm font-semibold text-white">Executive Insight Engine</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Dynamically generated from real-time portfolio analytics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((insight, i) => {
          const style = INSIGHT_STYLE[insight.type]
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              className={cn('border rounded-xl p-3', style.border, style.bg)}
            >
              <div className="flex items-start gap-2">
                {style.icon}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">{insight.title}</p>
                    <p className={cn('text-sm font-bold shrink-0', style.valueColor)}>{insight.value}</p>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{insight.detail}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
