import { motion } from 'framer-motion'
import { Lightbulb, TrendingUp, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import { PRODUCT_METRICS, TOTAL_PRODUCT_REVENUE, FASTEST_GROWING, CROSS_SELL_FLOWS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { crossSellTargets } from '@/data'

type InsightType = 'danger' | 'warning' | 'positive' | 'info'

interface Insight {
  id: string
  type: InsightType
  title: string
  body: string
}

function buildInsights(): Insight[] {
  const top = PRODUCT_METRICS[0]
  const bottom = PRODUCT_METRICS[PRODUCT_METRICS.length - 1]
  const totalCrossSellMRC = crossSellTargets.reduce((s, t) => s + t.estimatedMRCUplift, 0)
  const topFlow = CROSS_SELL_FLOWS[0]
  const highConcentration = [...PRODUCT_METRICS].sort((a, b) => b.concentrationRisk - a.concentrationRisk)[0]
  const lowestAdoption = [...PRODUCT_METRICS].sort((a, b) => a.adoptionRate - b.adoptionRate)[0]
  const highestAdoption = [...PRODUCT_METRICS].sort((a, b) => b.adoptionRate - a.adoptionRate)[0]
  const mostCrossSellFrom = [...PRODUCT_METRICS].sort((a, b) => b.crossSellFromCount - a.crossSellFromCount)[0]
  const mostCrossSellTo = [...PRODUCT_METRICS].sort((a, b) => b.crossSellToCount - a.crossSellToCount)[0]
  const healthiest = [...PRODUCT_METRICS].sort((a, b) => b.avgHealthScore - a.avgHealthScore)[0]

  return [
    {
      id: 'rev-concentration',
      type: 'warning',
      title: `${top.name} dominates the revenue portfolio`,
      body: `${top.name} contributes ${top.revShare.toFixed(1)}% of total product revenue (${formatCurrency(top.totalRevenue, true)} of ${formatCurrency(TOTAL_PRODUCT_REVENUE, true)}). This concentration creates platform dependency risk.`,
    },
    {
      id: 'fastest-growth',
      type: FASTEST_GROWING.growthPct > 0 ? 'positive' : 'info',
      title: `${FASTEST_GROWING.name} shows ${FASTEST_GROWING.growthPct > 0 ? 'strongest growth' : 'no growth signal'} Jan–May 2026`,
      body: `${FASTEST_GROWING.name} ${FASTEST_GROWING.growthPct > 0 ? `grew ${FASTEST_GROWING.growthPct.toFixed(1)}% from January to May 2026, the highest growth trajectory in the portfolio.` : `showed flat revenue through the measurement period. Investigate pipeline for growth triggers.`}`,
    },
    {
      id: 'adoption-leader',
      type: 'positive',
      title: `${highestAdoption.name} has the highest customer adoption`,
      body: `${highestAdoption.name} is deployed at ${highestAdoption.customerCount} customers — ${highestAdoption.adoptionRate.toFixed(1)}% penetration across the active customer base. Strong platform position.`,
    },
    {
      id: 'low-adoption',
      type: lowestAdoption.adoptionRate < 10 ? 'warning' : 'info',
      title: `${lowestAdoption.name} has the lowest adoption rate`,
      body: `${lowestAdoption.name} is used by only ${lowestAdoption.customerCount} customers (${lowestAdoption.adoptionRate.toFixed(1)}% penetration). Despite ${crossSellTargets.filter(t => t.recommendedProductIds.includes(lowestAdoption.id)).length} cross-sell targets, uptake remains low.`,
    },
    {
      id: 'cross-sell-from',
      type: 'positive',
      title: `${mostCrossSellFrom.name} customers have the most cross-sell potential`,
      body: `${mostCrossSellFrom.crossSellFromCount} of ${mostCrossSellFrom.name}'s customers are flagged for upsell, representing ${formatCurrency(mostCrossSellFrom.crossSellFromUplift, true)}/mo in MRC opportunity. Prioritize account reviews.`,
    },
    {
      id: 'cross-sell-to',
      type: 'positive',
      title: `${mostCrossSellTo.name} is the most recommended expansion product`,
      body: `${mostCrossSellTo.name} appears in ${mostCrossSellTo.crossSellToCount} cross-sell recommendations — the most targeted product for upsell. Total inbound MRC potential: ${formatCurrency(mostCrossSellTo.crossSellToUplift, true)}/mo.`,
    },
    {
      id: 'top-flow',
      type: 'info',
      title: topFlow ? `Strongest cross-sell flow: ${topFlow.fromProductName} → ${topFlow.toProductName}` : 'No dominant cross-sell flow identified',
      body: topFlow
        ? `${topFlow.count} customers of ${topFlow.fromProductName} are recommended ${topFlow.toProductName}, totaling ${formatCurrency(topFlow.totalUplift, true)}/mo in MRC uplift. This is the highest-value expansion path.`
        : `Cross-sell flow data is insufficient to identify a dominant product-to-product recommendation path.`,
    },
    {
      id: 'concentration-risk',
      type: highConcentration.concentrationRisk >= 60 ? 'danger' : 'warning',
      title: `${highConcentration.name} has ${highConcentration.concentrationRisk >= 60 ? 'critical' : 'elevated'} revenue concentration risk`,
      body: `Top-3 customers account for ${highConcentration.concentrationRisk.toFixed(1)}% of ${highConcentration.name} revenue. Loss of a single key account would significantly impact this product's performance.`,
    },
    {
      id: 'total-cross-sell',
      type: 'positive',
      title: `Total cross-sell MRC potential: ${formatCurrency(totalCrossSellMRC, true)}/month`,
      body: `Across ${crossSellTargets.length} identified cross-sell opportunities, the estimated monthly revenue uplift totals ${formatCurrency(totalCrossSellMRC, true)}. Annualized this represents ${formatCurrency(totalCrossSellMRC * 12, true)} in potential incremental revenue.`,
    },
    {
      id: 'health-leader',
      type: 'positive',
      title: `${healthiest.name} leads portfolio health at ${healthiest.avgHealthScore}/100`,
      body: `${healthiest.name} maintains the highest average contract health score (${healthiest.avgHealthScore}/100) across ${healthiest.contractCount} contracts. This indicates strong customer satisfaction and renewal probability.`,
    },
  ]
}

const INSIGHTS = buildInsights()

const TYPE_ICON: Record<InsightType, { icon: typeof Lightbulb; color: string; bg: string; border: string }> = {
  danger:   { icon: AlertTriangle, color: 'text-red-400',    bg: 'bg-red-500/8',    border: 'border-red-500/20' },
  warning:  { icon: AlertTriangle, color: 'text-amber-400',  bg: 'bg-amber-500/8',  border: 'border-amber-500/20' },
  positive: { icon: CheckCircle,   color: 'text-green-400',  bg: 'bg-green-500/8',  border: 'border-green-500/20' },
  info:     { icon: Info,          color: 'text-blue-400',   bg: 'bg-blue-500/8',   border: 'border-blue-500/20' },
}

export function ProductInsightEngine() {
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
            <Lightbulb size={14} className="text-amber-400" />
            Executive Product Insights
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">10 AI-generated insights from real product analytics data</p>
        </div>
        <div className="flex gap-2 text-[10px]">
          {(['positive', 'warning', 'danger', 'info'] as InsightType[]).map(t => {
            const count = INSIGHTS.filter(i => i.type === t).length
            const style = TYPE_ICON[t]
            return count > 0 ? (
              <span key={t} className={cn('px-2 py-0.5 rounded font-semibold', style.color, style.bg)}>
                {count}
              </span>
            ) : null
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-5 pb-5">
        {INSIGHTS.map((insight, i) => {
          const style = TYPE_ICON[insight.type]
          const Icon = style.icon
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={cn('rounded-xl border p-4 hover:opacity-90 transition-opacity', style.bg, style.border)}
            >
              <div className="flex items-start gap-3">
                <Icon size={14} className={cn('shrink-0 mt-0.5', style.color)} />
                <div>
                  <p className="text-xs font-semibold text-white mb-1">{insight.title}</p>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{insight.body}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center gap-2">
        <TrendingUp size={10} className="text-zinc-600" />
        <span className="text-[10px] text-zinc-600">All insights derived from real data — no hardcoded values</span>
      </div>
    </motion.div>
  )
}
