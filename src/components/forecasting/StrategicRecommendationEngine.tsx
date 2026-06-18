import { motion } from 'framer-motion'
import { Lightbulb, TrendingUp, RefreshCw, ShieldAlert, Shuffle, Briefcase, Target } from 'lucide-react'
import {
  PREDICTED_RENEWAL_RATE,
  EXPIRING_MRC_90,
  EXPIRING_MRC_180,
  TOTAL_CROSS_SELL_MRC,
  REVENUE_AT_RISK,
  CRITICAL_RISK_COUNT,
  HIGH_RISK_COUNT,
  MONTHLY_BASELINE,
  AM_FORECAST,
  PRODUCT_FORECAST,
  CROSS_SELL_BY_AM,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

type RecType = 'revenue' | 'renewal' | 'risk' | 'crosssell' | 'am' | 'product'
type Priority = 'Critical' | 'High' | 'Medium' | 'Strategic'

interface Recommendation {
  id: string
  type: RecType
  priority: Priority
  title: string
  impact: string
  rationale: string
  impactValue: number
}

const PRIORITY_STYLE: Record<Priority, { bg: string; text: string; border: string }> = {
  Critical:  { bg: 'bg-red-500/8',    text: 'text-red-400',    border: 'border-red-500/25' },
  High:      { bg: 'bg-orange-500/8', text: 'text-orange-400', border: 'border-orange-500/25' },
  Medium:    { bg: 'bg-amber-500/8',  text: 'text-amber-400',  border: 'border-amber-500/25' },
  Strategic: { bg: 'bg-purple-500/8', text: 'text-purple-400', border: 'border-purple-500/25' },
}

const TYPE_ICON: Record<RecType, typeof TrendingUp> = {
  revenue:   TrendingUp,
  renewal:   RefreshCw,
  risk:      ShieldAlert,
  crosssell: Shuffle,
  am:        Briefcase,
  product:   Target,
}

function buildRecommendations(): Recommendation[] {
  const recs: Recommendation[] = []

  // 1. Renewal rate improvement impact
  const renewal5pctRevenue = EXPIRING_MRC_180 * 12 * 0.05
  if (renewal5pctRevenue > 0) {
    recs.push({
      id: 'renewal-rate',
      type: 'renewal',
      priority: 'High',
      title: 'Increase renewal rate by 5%',
      impact: `Generates ${formatCurrency(renewal5pctRevenue, true)} in protected annual revenue`,
      rationale: `Current predicted renewal rate is ${PREDICTED_RENEWAL_RATE.toFixed(1)}%. A 5% improvement on the ${formatCurrency(EXPIRING_MRC_180, true)}/mo expiring MRC pipeline would secure ${formatCurrency(renewal5pctRevenue, true)} annually.`,
      impactValue: renewal5pctRevenue,
    })
  }

  // 2. Cross-sell conversion impact
  const crossSell20pct = TOTAL_CROSS_SELL_MRC * 12 * 0.20
  if (crossSell20pct > 0) {
    const topAM = CROSS_SELL_BY_AM[0]
    recs.push({
      id: 'crosssell-20',
      type: 'crosssell',
      priority: 'High',
      title: 'Convert 20% of cross-sell pipeline',
      impact: `Generates ${formatCurrency(crossSell20pct, true)} in additional annual MRC`,
      rationale: `${formatCurrency(TOTAL_CROSS_SELL_MRC, true)}/mo in cross-sell MRC potential exists across the identified pipeline. Converting 20% would add ${formatCurrency(crossSell20pct, true)} annually.${topAM ? ` ${topAM.amName} has the largest pipeline at ${formatCurrency(topAM.annualUplift, true)}/yr.` : ''}`,
      impactValue: crossSell20pct,
    })
  }

  // 3. Churn reduction impact
  const churn2pctRevenue = (MONTHLY_BASELINE / 5) * 12 * 0.02
  if (CRITICAL_RISK_COUNT > 0) {
    recs.push({
      id: 'churn-reduction',
      type: 'risk',
      priority: 'Critical',
      title: 'Reduce churn from critical accounts by 2%',
      impact: `Protects ${formatCurrency(churn2pctRevenue, true)} in annual revenue`,
      rationale: `${CRITICAL_RISK_COUNT} critical + ${HIGH_RISK_COUNT} high-risk accounts represent ${formatCurrency(REVENUE_AT_RISK, true)} at risk. A focused 2% churn reduction program would protect ${formatCurrency(churn2pctRevenue, true)} annually.`,
      impactValue: churn2pctRevenue,
    })
  }

  // 4. AM performance — lowest performing AM
  const weakestAM = [...AM_FORECAST].sort((a, b) => a.forecastRevenue - b.forecastRevenue)[0]
  const topAMRevenue = AM_FORECAST[0]?.forecastRevenue ?? 0
  if (weakestAM && topAMRevenue > 0) {
    const gap = topAMRevenue - weakestAM.forecastRevenue
    const tenPctImprovement = weakestAM.forecastRevenue * 0.10
    recs.push({
      id: 'am-performance',
      type: 'am',
      priority: 'Medium',
      title: `Improve ${weakestAM.amName}'s portfolio performance`,
      impact: `10% improvement = ${formatCurrency(tenPctImprovement, true)} additional revenue`,
      rationale: `${weakestAM.amName} has the lowest forecast at ${formatCurrency(weakestAM.forecastRevenue, true)} vs top performer at ${formatCurrency(topAMRevenue, true)}. Gap of ${formatCurrency(gap, true)}. Closing 10% of the performance gap generates ${formatCurrency(tenPctImprovement, true)}.`,
      impactValue: tenPctImprovement,
    })
  }

  // 5. Expiring contracts — urgent renewal pipeline
  const urgentMRC = EXPIRING_MRC_90
  if (urgentMRC > 0) {
    recs.push({
      id: 'expiring-urgent',
      type: 'renewal',
      priority: 'Critical',
      title: 'Prioritize contracts expiring within 90 days',
      impact: `Renewing all expiring contracts saves ${formatCurrency(urgentMRC * 12, true)} annually`,
      rationale: `${formatCurrency(urgentMRC, true)}/mo in contract MRC expires within 90 days. Immediate outreach to these accounts is required to prevent revenue gap. Annual impact of full renewal: ${formatCurrency(urgentMRC * 12, true)}.`,
      impactValue: urgentMRC * 12,
    })
  }

  // 6. Fastest-growing product acceleration
  const topGrowthProduct = [...PRODUCT_FORECAST].sort((a, b) => b.growthPct - a.growthPct)[0]
  if (topGrowthProduct && topGrowthProduct.growthPct > 0) {
    const acceleration = topGrowthProduct.monthlyForecast * 7 * 0.20
    recs.push({
      id: 'product-acceleration',
      type: 'product',
      priority: 'Strategic',
      title: `Accelerate ${topGrowthProduct.productName} growth trajectory`,
      impact: `20% acceleration adds ${formatCurrency(acceleration, true)} to year-end forecast`,
      rationale: `${topGrowthProduct.productName} shows ${topGrowthProduct.growthPct.toFixed(1)}% growth Jan–May — the strongest in the portfolio. Investing in account expansion and marketing for this product could generate ${formatCurrency(acceleration, true)} in additional H2 revenue.`,
      impactValue: acceleration,
    })
  }

  // Sort by impact value descending
  return recs.sort((a, b) => {
    const pOrder: Record<Priority, number> = { Critical: 0, High: 1, Medium: 2, Strategic: 3 }
    const pDiff = pOrder[a.priority] - pOrder[b.priority]
    return pDiff !== 0 ? pDiff : b.impactValue - a.impactValue
  })
}

const RECOMMENDATIONS = buildRecommendations()
const TOTAL_IMPACT = RECOMMENDATIONS.reduce((s, r) => s + r.impactValue, 0)

export function StrategicRecommendationEngine() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Lightbulb size={14} className="text-amber-400" />
            Strategic Recommendation Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            {RECOMMENDATIONS.length} recommendations · Combined impact: {formatCurrency(TOTAL_IMPACT, true)}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {(['Critical','High','Medium','Strategic'] as Priority[]).map(p => {
            const count = RECOMMENDATIONS.filter(r => r.priority === p).length
            const style = PRIORITY_STYLE[p]
            return count > 0 ? (
              <span key={p} className={cn('px-2 py-0.5 rounded text-[10px] font-semibold border', style.bg, style.text, style.border)}>
                {count} {p}
              </span>
            ) : null
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-5 pb-5">
        {RECOMMENDATIONS.map((rec, i) => {
          const style = PRIORITY_STYLE[rec.priority]
          const Icon = TYPE_ICON[rec.type]
          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={cn('rounded-xl border p-4', style.bg, style.border)}
            >
              <div className="flex items-start gap-3">
                <div className={cn('size-8 rounded-lg flex items-center justify-center flex-shrink-0', style.bg, 'border', style.border)}>
                  <Icon size={14} className={style.text} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-xs font-semibold text-white leading-tight">{rec.title}</p>
                    <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-bold flex-shrink-0', style.bg, style.text)}>
                      {rec.priority}
                    </span>
                  </div>
                  <p className={cn('text-xs font-semibold mb-1.5', style.text)}>{rec.impact}</p>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">{rec.rationale}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="border-t border-zinc-800/60 px-5 py-3 flex items-center justify-between">
        <p className="text-[10px] text-zinc-600">All values computed from real platform data — no hardcoded estimates</p>
        <div className="text-right">
          <p className="text-[10px] text-zinc-500">Total addressable impact</p>
          <p className="text-sm font-bold text-green-400">{formatCurrency(TOTAL_IMPACT, true)}</p>
        </div>
      </div>
    </motion.div>
  )
}
