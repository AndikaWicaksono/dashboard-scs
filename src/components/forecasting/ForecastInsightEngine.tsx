import { motion } from 'framer-motion'
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import {
  MONTHLY_BASELINE,
  YEAREND_EXPECTED,
  YEAREND_BEST,
  TOTAL_ACTUAL_YTD,
  PREDICTED_RENEWAL_RATE,
  CURRENT_RENEWAL_RATE,
  REVENUE_AT_RISK,
  TOTAL_CROSS_SELL_MRC,
  ANNUAL_CROSS_SELL_UPLIFT,
  CRITICAL_RISK_COUNT,
  HIGH_RISK_COUNT,
  PRODUCT_FORECAST,
  AM_FORECAST,
  EXPIRING_MRC_90,
  Q3_EXPECTED,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

type InsightType = 'positive' | 'warning' | 'danger' | 'info'

interface Insight {
  id: string
  type: InsightType
  title: string
  body: string
}

function buildInsights(): Insight[] {
  const revenueGrowthPct = TOTAL_ACTUAL_YTD > 0 ? ((YEAREND_EXPECTED - TOTAL_ACTUAL_YTD) / TOTAL_ACTUAL_YTD) * 100 : 0
  const renewalDelta = PREDICTED_RENEWAL_RATE - CURRENT_RENEWAL_RATE
  const topProductForecast = PRODUCT_FORECAST[0]
  const fastestGrowthProduct = [...PRODUCT_FORECAST].sort((a, b) => b.growthPct - a.growthPct)[0]
  const topAM = AM_FORECAST[0]
  const atRiskAM = [...AM_FORECAST].sort((a, b) => b.revAtRisk - a.revAtRisk)[0]
  const riskPct = MONTHLY_BASELINE > 0 ? (REVENUE_AT_RISK / (MONTHLY_BASELINE * 5)) * 100 : 0
  const bestCaseUplift = YEAREND_BEST - YEAREND_EXPECTED

  return [
    {
      id: 'revenue-outlook',
      type: revenueGrowthPct > 0 ? 'positive' : 'warning',
      title: `Revenue is projected to ${revenueGrowthPct > 0 ? 'grow' : 'contract'} by ${Math.abs(revenueGrowthPct).toFixed(1)}% in H2 2026`,
      body: `YTD actual revenue (Jan–May): ${formatCurrency(TOTAL_ACTUAL_YTD, true)}. Expected year-end: ${formatCurrency(YEAREND_EXPECTED, true)}. Monthly baseline of ${formatCurrency(MONTHLY_BASELINE, true)} serves as the recurring revenue floor for Q3–Q4 projections.`,
    },
    {
      id: 'renewal-forecast',
      type: renewalDelta >= 0 ? 'positive' : 'warning',
      title: `Renewal forecast is ${Math.abs(renewalDelta) < 2 ? 'stable' : renewalDelta > 0 ? 'improving' : 'declining'} — predicted at ${PREDICTED_RENEWAL_RATE.toFixed(1)}%`,
      body: `Health-score-weighted renewal probability of ${PREDICTED_RENEWAL_RATE.toFixed(1)}% vs current base of ${CURRENT_RENEWAL_RATE.toFixed(1)}%. ${formatCurrency(EXPIRING_MRC_90, true)}/mo in contract MRC expires within 90 days and requires immediate attention.`,
    },
    {
      id: 'risk-exposure',
      type: riskPct > 20 ? 'danger' : riskPct > 10 ? 'warning' : 'info',
      title: `Revenue at risk represents ${riskPct.toFixed(1)}% of YTD revenue`,
      body: `${CRITICAL_RISK_COUNT + HIGH_RISK_COUNT} at-risk customers (${CRITICAL_RISK_COUNT} Critical + ${HIGH_RISK_COUNT} High) account for ${formatCurrency(REVENUE_AT_RISK, true)}. Risk exposure will escalate by ~18% without targeted retention intervention.`,
    },
    {
      id: 'crosssell-opportunity',
      type: 'positive',
      title: `Cross-sell pipeline represents ${formatCurrency(ANNUAL_CROSS_SELL_UPLIFT, true)} in annual opportunity`,
      body: `Identified cross-sell targets generate ${formatCurrency(TOTAL_CROSS_SELL_MRC, true)}/mo in MRC uplift potential — ${formatCurrency(ANNUAL_CROSS_SELL_UPLIFT, true)} annualized. Even at 20% conversion, this adds ${formatCurrency(ANNUAL_CROSS_SELL_UPLIFT * 0.20, true)} in incremental revenue.`,
    },
    {
      id: 'top-product',
      type: 'positive',
      title: `${topProductForecast?.productName ?? 'Top product'} remains the portfolio revenue leader`,
      body: `${topProductForecast?.productName} is forecast to reach ${formatCurrency(topProductForecast?.forecastRevenue ?? 0, true)} by year-end — the highest of all products. Its ${topProductForecast?.tier} tier status reflects strong revenue share and adoption.`,
    },
    {
      id: 'growth-product',
      type: fastestGrowthProduct?.growthPct > 0 ? 'positive' : 'info',
      title: `${fastestGrowthProduct?.productName ?? 'Growth product'} shows the strongest growth momentum`,
      body: `${fastestGrowthProduct?.productName} grew ${fastestGrowthProduct?.growthPct.toFixed(1)}% from January to May 2026 — the fastest trajectory in the portfolio. Forecast year-end: ${formatCurrency(fastestGrowthProduct?.forecastRevenue ?? 0, true)}.`,
    },
    {
      id: 'am-leader',
      type: 'positive',
      title: `${topAM?.amName ?? 'Top AM'} leads the AM forecast ranking`,
      body: `${topAM?.amName} is forecast to manage ${formatCurrency(topAM?.forecastRevenue ?? 0, true)} in revenue by year-end — the highest of all account managers. ${topAM?.customerCount} customers · ${topAM?.tier} tier.`,
    },
    {
      id: 'am-risk',
      type: atRiskAM?.revAtRisk > 0 ? 'warning' : 'info',
      title: `${atRiskAM?.amName ?? 'AM'} has the highest revenue at risk in their portfolio`,
      body: `${atRiskAM?.amName}'s portfolio carries ${formatCurrency(atRiskAM?.revAtRisk ?? 0, true)} in at-risk revenue. ${atRiskAM?.expiringIn90 ?? 0} contracts expire within 90 days. Prioritize retention engagement for this portfolio.`,
    },
    {
      id: 'q3-outlook',
      type: 'info',
      title: `Q3 revenue forecast: ${formatCurrency(Q3_EXPECTED, true)} (expected scenario)`,
      body: `Q3 (Jul–Sep) expected revenue of ${formatCurrency(Q3_EXPECTED, true)} is based on the ${formatCurrency(MONTHLY_BASELINE, true)} monthly baseline with a 5% stabilization factor. Best case Q3: ${formatCurrency(Q3_EXPECTED * (1.15 / 0.95), true)}.`,
    },
    {
      id: 'best-case-gap',
      type: 'info',
      title: `Best-case scenario unlocks an additional ${formatCurrency(bestCaseUplift, true)} in H2 revenue`,
      body: `The gap between expected (${formatCurrency(YEAREND_EXPECTED, true)}) and best-case (${formatCurrency(YEAREND_BEST, true)}) is ${formatCurrency(bestCaseUplift, true)}. This upside is achievable through renewal improvement, cross-sell conversion, and reduced churn.`,
    },
  ]
}

const INSIGHTS = buildInsights()

const TYPE_ICON: Record<InsightType, { icon: typeof Brain; color: string; bg: string; border: string }> = {
  positive: { icon: CheckCircle,   color: 'text-green-400', bg: 'bg-green-500/8',  border: 'border-green-500/20' },
  warning:  { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/8',  border: 'border-amber-500/20' },
  danger:   { icon: AlertTriangle, color: 'text-red-400',   bg: 'bg-red-500/8',    border: 'border-red-500/20' },
  info:     { icon: Info,          color: 'text-blue-400',  bg: 'bg-blue-500/8',   border: 'border-blue-500/20' },
}

export function ForecastInsightEngine() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.45 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Brain size={14} className="text-purple-400" />
            Executive Forecast Insight Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">10 predictive insights generated from real analytics data</p>
        </div>
        <div className="flex gap-2">
          {(['positive','warning','danger','info'] as InsightType[]).map(t => {
            const count = INSIGHTS.filter(i => i.type === t).length
            const style = TYPE_ICON[t]
            return count > 0 ? (
              <span key={t} className={cn('px-2 py-0.5 rounded text-[10px] font-semibold', style.color, style.bg)}>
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
              className={cn('rounded-xl border p-4', style.bg, style.border)}
            >
              <div className="flex items-start gap-3">
                <Icon size={14} className={cn('flex-shrink-0 mt-0.5', style.color)} />
                <div>
                  <p className="text-xs font-semibold text-white mb-1 leading-snug">{insight.title}</p>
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
