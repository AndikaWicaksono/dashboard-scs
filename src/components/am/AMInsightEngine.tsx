import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { AM_METRICS, TOTAL_AM_REVENUE } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { opportunities } from '@/data'

type InsightType = 'danger' | 'warning' | 'positive' | 'info'

interface Insight {
  type: InsightType
  headline: string
  detail: string
}

const INSIGHT_META: Record<InsightType, { icon: ReactNode; bg: string; border: string; text: string; badge: string }> = {
  danger: { icon: <AlertTriangle size={13} />, bg: 'bg-red-500/5', border: 'border-red-500/20', text: 'text-red-400', badge: 'bg-red-500/15 text-red-400' },
  warning: { icon: <AlertTriangle size={13} />, bg: 'bg-amber-500/5', border: 'border-amber-500/20', text: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-400' },
  positive: { icon: <CheckCircle size={13} />, bg: 'bg-green-500/5', border: 'border-green-500/20', text: 'text-green-400', badge: 'bg-green-500/15 text-green-400' },
  info: { icon: <Info size={13} />, bg: 'bg-blue-500/5', border: 'border-blue-500/20', text: 'text-blue-400', badge: 'bg-blue-500/15 text-blue-400' },
}

function buildInsights(): Insight[] {
  const insights: Insight[] = []

  const sorted = [...AM_METRICS].sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
  const top3Rev = sorted.slice(0, 3).reduce((s, a) => s + a.totalRevenue2026, 0)
  const top3Pct = TOTAL_AM_REVENUE > 0 ? (top3Rev / TOTAL_AM_REVENUE) * 100 : 0
  insights.push({
    type: top3Pct >= 70 ? 'warning' : 'info',
    headline: `Top 3 AMs control ${top3Pct.toFixed(0)}% of total portfolio revenue`,
    detail: `${sorted[0]?.name}, ${sorted[1]?.name}, and ${sorted[2]?.name} collectively manage ${formatCurrency(top3Rev, true)} of the ${formatCurrency(TOTAL_AM_REVENUE, true)} total. ${top3Pct >= 70 ? 'Revenue concentration is high — strategic risk if any of these AMs underperform.' : 'Revenue distribution is healthy across the team.'}`,
  })

  const topRevAM = sorted[0]
  if (topRevAM) {
    insights.push({
      type: 'positive',
      headline: `${topRevAM.name} holds the highest revenue portfolio at ${formatCurrency(topRevAM.totalRevenue2026, true)}`,
      detail: `Representing ${topRevAM.revShare.toFixed(1)}% of divisional revenue, ${topRevAM.name} is the top performer managing ${topRevAM.customerCount} customers across ${topRevAM.contractCount} contracts.`,
    })
  }

  const mostRisk = [...AM_METRICS].sort((a, b) => b.revAtRisk - a.revAtRisk)[0]
  if (mostRisk && mostRisk.revAtRisk > 0) {
    insights.push({
      type: mostRisk.riskExposurePct >= 50 ? 'danger' : 'warning',
      headline: `${mostRisk.name} carries the highest risk exposure — ${formatCurrency(mostRisk.revAtRisk, true)} at risk`,
      detail: `${mostRisk.riskExposurePct.toFixed(0)}% of ${mostRisk.name}'s managed portfolio is in High or Critical risk classification. ${mostRisk.criticalCount > 0 ? `${mostRisk.criticalCount} critical customer${mostRisk.criticalCount > 1 ? 's' : ''} require immediate intervention.` : 'Proactive engagement is required to de-risk the portfolio.'}`,
    })
  }

  const mostCritical = [...AM_METRICS].sort((a, b) => b.criticalCount - a.criticalCount)[0]
  if (mostCritical && mostCritical.criticalCount > 0) {
    insights.push({
      type: 'danger',
      headline: `${mostCritical.name} manages the most critical-risk accounts (${mostCritical.criticalCount})`,
      detail: `${mostCritical.name} has ${mostCritical.criticalCount} customer${mostCritical.criticalCount > 1 ? 's' : ''} at Critical risk level, representing ${formatCurrency(mostCritical.revAtRisk, true)} of potentially churnable revenue. Division head engagement recommended.`,
    })
  }

  const mostRenewal = [...AM_METRICS].sort((a, b) => b.expiringIn90 - a.expiringIn90)[0]
  if (mostRenewal && mostRenewal.expiringIn90 > 0) {
    insights.push({
      type: 'warning',
      headline: `${mostRenewal.name} faces the highest renewal workload — ${mostRenewal.expiringIn90} contracts expiring in 90 days`,
      detail: `With ${mostRenewal.expiringIn90} contracts expiring within 90 days, ${mostRenewal.name} has the most intensive near-term renewal workload. MRC exposure: ${formatCurrency(mostRenewal.expiringMRC90, true)}/mo.`,
    })
  }

  const mostCrossSell = [...AM_METRICS].sort((a, b) => b.crossSellMRCUplift - a.crossSellMRCUplift)[0]
  if (mostCrossSell && mostCrossSell.crossSellMRCUplift > 0) {
    insights.push({
      type: 'positive',
      headline: `${mostCrossSell.name} leads cross-sell potential at ${formatCurrency(mostCrossSell.crossSellMRCUplift, true)}/mo estimated uplift`,
      detail: `${mostCrossSell.name} has ${mostCrossSell.crossSellCount} cross-sell opportunities with the highest combined MRC uplift potential. Prioritizing these accounts could significantly grow recurring revenue.`,
    })
  }

  const totalWins = opportunities.filter(o => o.status === 'Win').length
  const totalOpps = opportunities.length
  const winRate = totalOpps > 0 ? Math.round((totalWins / totalOpps) * 100) : 0
  const winRevenue = opportunities.filter(o => o.status === 'Win').reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
  insights.push({
    type: winRate >= 70 ? 'positive' : 'warning',
    headline: `Division-wide win rate is ${winRate}% — ${totalWins} wins from ${totalOpps} tracked opportunities`,
    detail: `SCS Division secured ${formatCurrency(winRevenue, true)} in new revenue wins this period. ${winRate >= 70 ? 'Win rate exceeds 70% target — strong sales performance.' : 'Win rate below target — review lost opportunity patterns to improve conversion.'}`,
  })

  const avgHealth = AM_METRICS.length > 0
    ? Math.round(AM_METRICS.reduce((s, a) => s + a.avgHealth, 0) / AM_METRICS.length)
    : 0
  insights.push({
    type: avgHealth >= 70 ? 'positive' : avgHealth >= 50 ? 'warning' : 'danger',
    headline: `Average portfolio health score across all AMs is ${avgHealth}/100`,
    detail: `Portfolio health ranges from ${Math.min(...AM_METRICS.map(a => a.avgHealth))} to ${Math.max(...AM_METRICS.map(a => a.avgHealth))} across Account Managers. ${avgHealth < 60 ? 'Below acceptable threshold — coordinated health recovery programs needed.' : 'Portfolio health is within acceptable range.'}`,
  })

  const healthiest = [...AM_METRICS].sort((a, b) => b.avgHealth - a.avgHealth)[0]
  if (healthiest) {
    insights.push({
      type: 'positive',
      headline: `${healthiest.name} leads with the healthiest customer portfolio — avg ${healthiest.avgHealth}/100`,
      detail: `${healthiest.name}'s portfolio shows ${healthiest.excellentCount} Excellent and ${healthiest.goodCount} Good health customers. This portfolio model should be studied as best practice across the division.`,
    })
  }

  const totalCritical = AM_METRICS.reduce((s, a) => s + a.criticalCount, 0)
  const amsWithCritical = AM_METRICS.filter(a => a.criticalCount > 0).length
  if (totalCritical > 0) {
    insights.push({
      type: 'danger',
      headline: `${totalCritical} critical-risk customers span across ${amsWithCritical} Account Manager${amsWithCritical > 1 ? 's' : ''}`,
      detail: `Critical-risk accounts represent immediate churn risk. Total revenue exposure: ${formatCurrency(AM_METRICS.filter(a => a.criticalCount > 0).reduce((s, a) => s + a.revAtRisk, 0), true)}. Escalation protocol should be activated for all critical accounts.`,
    })
  }

  const eamAMs = AM_METRICS.filter(a => a.divisionId === 'div-eam')
  const gsamAMs = AM_METRICS.filter(a => a.divisionId === 'div-gsam')
  const eamRev = eamAMs.reduce((s, a) => s + a.totalRevenue2026, 0)
  const gsamRev = gsamAMs.reduce((s, a) => s + a.totalRevenue2026, 0)
  const eamPct = TOTAL_AM_REVENUE > 0 ? (eamRev / TOTAL_AM_REVENUE) * 100 : 0
  insights.push({
    type: 'info',
    headline: `EAM manages ${eamPct.toFixed(0)}% of total revenue with ${eamAMs.length} Account Managers`,
    detail: `EAM division: ${formatCurrency(eamRev, true)} across ${eamAMs.length} AMs (avg ${formatCurrency(eamAMs.length > 0 ? eamRev / eamAMs.length : 0, true)} per AM). GSAM division: ${formatCurrency(gsamRev, true)} across ${gsamAMs.length} AMs. Both divisions contribute significantly to SCS total revenue.`,
  })

  return insights.slice(0, 10)
}

const INSIGHTS = buildInsights()

export function AMInsightEngine() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles size={14} className="text-purple-400" />
            Executive Insight Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Auto-generated intelligence from real Account Manager data</p>
        </div>
        <div className="flex gap-2">
          {(['danger', 'warning', 'positive', 'info'] as InsightType[]).map(t => {
            const count = INSIGHTS.filter(i => i.type === t).length
            if (count === 0) return null
            const m = INSIGHT_META[t]
            return (
              <span key={t} className={cn('text-[10px] font-semibold px-2 py-1 rounded', m.badge)}>
                {count}
              </span>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-5 pb-5">
        {INSIGHTS.map((insight, i) => {
          const m = INSIGHT_META[insight.type]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn('rounded-xl border p-4', m.bg, m.border)}
            >
              <div className="flex items-start gap-2.5">
                <div className={cn('mt-0.5 shrink-0', m.text)}>{m.icon}</div>
                <div>
                  <p className="text-xs font-semibold text-white leading-snug mb-1.5">{insight.headline}</p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">{insight.detail}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
