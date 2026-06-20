import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Lightbulb, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  Users, Zap, FileText, DollarSign, Package, Target, Shield,
  AlertCircle, Activity,
} from 'lucide-react'
import type { Customer } from '@/types'
import {
  customers, contracts, monthlyRevenues, crossSellTargets,
  opportunities, productMap, getIntelligenceByCustomer,
} from '@/data'
import { ChartCard } from '@/components/common'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

type InsightType = 'positive' | 'warning' | 'danger' | 'info'

interface Insight {
  type: InsightType
  icon: React.ReactNode
  title: string
  detail: string
  value?: string
}

const INSIGHT_STYLE: Record<InsightType, { border: string; iconCls: string; valueCls: string }> = {
  positive: { border: 'border-emerald-500/25', iconCls: 'text-emerald-400', valueCls: 'bg-emerald-500/15 text-emerald-300' },
  warning:  { border: 'border-amber-500/25',   iconCls: 'text-amber-400',   valueCls: 'bg-amber-500/15 text-amber-300' },
  danger:   { border: 'border-red-500/25',      iconCls: 'text-red-400',     valueCls: 'bg-red-500/15 text-red-300' },
  info:     { border: 'border-purple-500/25',   iconCls: 'text-purple-400',  valueCls: 'bg-purple-500/15 text-purple-300' },
}

const NOW = new Date('2026-06-17')

function generateCustomerInsights(customer: Customer): Insight[] {
  const intel = getIntelligenceByCustomer(customer.id)
  const insights: Insight[] = []

  // 1. Revenue contribution
  const totalAllRevenue = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
  const pct = totalAllRevenue > 0 ? (customer.totalRevenue2026 / totalAllRevenue * 100) : 0
  const rank = [...customers].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026).findIndex(c => c.id === customer.id) + 1
  insights.push({
    type: pct >= 5 ? 'positive' : 'info',
    icon: <DollarSign size={14} />,
    title: `Revenue contribution: ${pct.toFixed(1)}% of total portfolio`,
    detail: `Ranked #${rank} of ${customers.length} customers by YTD revenue. Total: ${formatCurrency(customer.totalRevenue2026, true)}.`,
    value: formatCurrency(customer.totalRevenue2026, true),
  })

  // 2. Expiring contracts
  const myContracts = contracts.filter(c => c.customerId === customer.id)
  const exp90 = myContracts.filter(c => {
    if (!c.endDate || c.endDate === 'Autorenewed') return false
    const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
    return d > 0 && d <= 90
  })
  if (exp90.length > 0) {
    const mrcAtRisk = exp90.reduce((s, c) => s + (c.mrc ?? 0), 0)
    insights.push({
      type: exp90.length >= 3 ? 'danger' : 'warning',
      icon: <FileText size={14} />,
      title: `${exp90.length} contract${exp90.length > 1 ? 's' : ''} expiring within 90 days`,
      detail: `${formatCurrency(mrcAtRisk, true)}/month MRC at risk. Immediate renewal action recommended.`,
      value: `${exp90.length} expiring`,
    })
  } else {
    insights.push({
      type: 'positive',
      icon: <CheckCircle2 size={14} />,
      title: 'No contracts expiring in the next 90 days',
      detail: `All ${myContracts.length} contracts are stable with no near-term renewal risk.`,
      value: 'Stable',
    })
  }

  // 3. Product usage
  const uniqueProducts = [...new Set(myContracts.map(c => c.productId))]
  const productNames = uniqueProducts.map(id => productMap.get(id)?.name ?? id).join(', ')
  insights.push({
    type: uniqueProducts.length <= 1 ? 'warning' : 'positive',
    icon: <Package size={14} />,
    title: `${uniqueProducts.length === 1 ? 'Single-product customer' : `Uses ${uniqueProducts.length} product types`}`,
    detail: `Active products: ${productNames || 'None'}. ${uniqueProducts.length <= 1 ? 'Strong cross-sell candidate.' : 'Diversified product adoption reduces churn risk.'}`,
    value: `${uniqueProducts.length} products`,
  })

  // 4. Cross-sell opportunities
  const myTargets = crossSellTargets.filter(t => t.customerId === customer.id)
  if (myTargets.length > 0) {
    const totalUplift = myTargets.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0)
    const highPri = myTargets.filter(t => t.priority === 'High').length
    insights.push({
      type: 'info',
      icon: <Zap size={14} />,
      title: `${myTargets.length} cross-sell opportunit${myTargets.length > 1 ? 'ies' : 'y'} identified`,
      detail: `Potential MRC uplift: ${formatCurrency(totalUplift, true)}/month. ${highPri > 0 ? `${highPri} high-priority target${highPri > 1 ? 's' : ''}.` : ''}`,
      value: `+${formatCurrency(totalUplift, true)}/mo`,
    })
  }

  // 5. Unified health score + churn risk (replaces legacy health score insight)
  const displayScore = intel?.scores.unifiedHealthScore ?? customer.healthScore
  const churnRiskLevel = intel?.scores.churnRiskLevel ?? customer.riskLevel
  insights.push({
    type: displayScore >= 75 ? 'positive' : displayScore >= 50 ? 'info' : 'danger',
    icon: <Shield size={14} />,
    title: `Unified health score: ${displayScore}/100 — ${churnRiskLevel} churn risk`,
    detail: displayScore >= 75
      ? 'Account is healthy across all 7 dimensions. Focus on expansion and retention.'
      : displayScore >= 50
      ? 'Moderate health. Monitor complaint frequency and downtime trends monthly.'
      : 'Account health requires immediate attention. Escalate to account management for service quality review.',
    value: `${displayScore}/100`,
  })

  // 6. Revenue trend (Apr vs May)
  const myRevs = monthlyRevenues.filter(r => r.customerId === customer.id && r.year === 2026)
  const apr = myRevs.filter(r => r.month === 4).reduce((s, r) => s + r.revenue, 0)
  const may = myRevs.filter(r => r.month === 5).reduce((s, r) => s + r.revenue, 0)
  if (apr > 0 || may > 0) {
    const growth = apr > 0 ? ((may - apr) / apr) * 100 : null
    insights.push({
      type: growth !== null ? (growth >= 0 ? 'positive' : 'warning') : 'info',
      icon: growth !== null && growth >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />,
      title: growth !== null
        ? `Revenue ${growth >= 0 ? 'grew' : 'declined'} ${Math.abs(growth).toFixed(1)}% from April to May 2026`
        : 'Revenue first recorded in May 2026',
      detail: `April: ${formatCurrency(apr, true)} → May: ${formatCurrency(may, true)}.`,
      value: growth !== null ? `${growth >= 0 ? '+' : ''}${growth.toFixed(1)}%` : '—',
    })
  }

  // 7. Contract retention
  const active = myContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
  const retentionRate = myContracts.length > 0 ? Math.round((active.length / myContracts.length) * 100) : 0
  insights.push({
    type: retentionRate >= 80 ? 'positive' : retentionRate >= 60 ? 'warning' : 'danger',
    icon: <Target size={14} />,
    title: `Contract retention rate: ${retentionRate}%`,
    detail: `${active.length} of ${myContracts.length} contracts are active or autorenewed. ${myContracts.filter(c => c.status === 'Terminated').length} terminated.`,
    value: `${retentionRate}%`,
  })

  // 8. Win/loss history
  const nameNorm = customer.name.toLowerCase()
  const relatedOpps = opportunities.filter(o =>
    o.customerName.toLowerCase().includes(nameNorm.split(' ')[0]) ||
    nameNorm.includes(o.customerName.toLowerCase().split(' ')[0])
  )
  if (relatedOpps.length > 0) {
    const wins = relatedOpps.filter(o => o.status === 'Win').length
    const losses = relatedOpps.filter(o => o.status === 'Lost').length
    insights.push({
      type: wins > losses ? 'positive' : losses > wins ? 'warning' : 'info',
      icon: <Users size={14} />,
      title: `Pipeline history: ${wins} win${wins !== 1 ? 's' : ''}, ${losses} loss${losses !== 1 ? 'es' : ''}`,
      detail: `${wins + losses} opportunity${wins + losses !== 1 ? 'ies' : 'y'} tracked for this customer. Win rate: ${wins + losses > 0 ? Math.round(wins / (wins + losses) * 100) : 0}%.`,
      value: `${wins}W/${losses}L`,
    })
  }

  // 9. Complaint pattern insight (from intelligence)
  if (intel && intel.complaints.count > 5) {
    const { count, rfoRate, totalDowntimeMinutes, complaintClass } = intel.complaints
    const hours = Math.round(totalDowntimeMinutes / 60)
    const topFault = Object.entries(intel.complaints.faultTypeBreakdown).sort((a, b) => b[1] - a[1])[0]
    insights.push({
      type: complaintClass === 'High' ? 'danger' : 'warning',
      icon: <AlertCircle size={14} />,
      title: `${count} complaints recorded Jan–May 2026 — ${complaintClass} complaint class`,
      detail: `${hours}h total downtime · ${rfoRate.toFixed(0)}% RFO rate${topFault ? ` · Top fault: ${topFault[0]} (${topFault[1]}x)` : ''}. Proactive fault prevention recommended.`,
      value: `${count} tickets`,
    })
  }

  // 10. Service quality insight (from intelligence)
  if (intel && intel.scores.serviceQualityScore < 60) {
    const { serviceQualityScore, churnRiskScore } = intel.scores
    insights.push({
      type: serviceQualityScore < 40 ? 'danger' : 'warning',
      icon: <Activity size={14} />,
      title: `Service quality score: ${serviceQualityScore}/100 — below acceptable threshold`,
      detail: `Churn risk score: ${churnRiskScore}/100. Poor service quality is the primary churn driver. Coordinate with NOC for SLA improvement plan.`,
      value: `SQ: ${serviceQualityScore}`,
    })
  } else if (intel && intel.scores.serviceQualityScore >= 75) {
    insights.push({
      type: 'positive',
      icon: <Activity size={14} />,
      title: `Service quality score: ${intel.scores.serviceQualityScore}/100 — excellent service delivery`,
      detail: `Low complaint frequency and fast resolution performance. Customer is satisfied with service quality — good renewal signal.`,
      value: `SQ: ${intel.scores.serviceQualityScore}`,
    })
  }

  return insights.slice(0, 10)
}

export function InsightEngine({ customer }: Props) {
  const insights = useMemo(() => generateCustomerInsights(customer), [customer])

  return (
    <ChartCard
      title="AI Business Insights"
      subtitle="Customer-specific intelligence generated from real data (7 unified dimensions)"
      index={9}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-500/12 border border-purple-500/25">
          <Lightbulb size={10} className="text-purple-400" />
          <span className="text-[10px] font-semibold text-purple-300">{insights.length} insights</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {insights.map((insight, i) => {
          const style = INSIGHT_STYLE[insight.type]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className={cn(
                'flex gap-3 p-4 rounded-xl border bg-zinc-900/40 hover:bg-zinc-800/40 transition-colors cursor-default',
                style.border
              )}
            >
              <div className={cn('mt-0.5 shrink-0', style.iconCls)}>{insight.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-200 leading-relaxed">{insight.title}</p>
                <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">{insight.detail}</p>
              </div>
              {insight.value && (
                <div className={cn('text-[10px] font-bold px-2 py-1 rounded-lg self-start shrink-0 whitespace-nowrap', style.valueCls)}>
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
