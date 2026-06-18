import { motion } from 'framer-motion'
import { Activity, TrendingUp, ShieldAlert, Shuffle, Users, AlertCircle, CheckCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { PRODUCT_METRICS, TOTAL_PRODUCT_REVENUE } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

type ActionType = 'diversify' | 'grow' | 'risk' | 'crosssell' | 'adoption' | 'scale' | 'stable'
type Priority = 'Urgent' | 'High' | 'Medium' | 'Monitor'

interface ProductAction {
  productId: string
  productName: string
  productColor: string
  actionType: ActionType
  priority: Priority
  recommendation: string
  impact: string
  reason: string
}

const ACTION_META: Record<ActionType, { icon: ReactNode; color: string; bg: string }> = {
  diversify: { icon: <ShieldAlert size={13} />, color: 'text-red-400',    bg: 'bg-red-500/10' },
  grow:      { icon: <TrendingUp size={13} />, color: 'text-green-400',  bg: 'bg-green-500/10' },
  risk:      { icon: <AlertCircle size={13} />, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  crosssell: { icon: <Shuffle size={13} />,     color: 'text-cyan-400',   bg: 'bg-cyan-500/10' },
  adoption:  { icon: <Users size={13} />,        color: 'text-blue-400',   bg: 'bg-blue-500/10' },
  scale:     { icon: <Activity size={13} />,     color: 'text-purple-400', bg: 'bg-purple-500/10' },
  stable:    { icon: <CheckCircle size={13} />, color: 'text-zinc-400',   bg: 'bg-zinc-800' },
}

const PRIORITY_STYLE: Record<Priority, { bg: string; text: string }> = {
  Urgent:  { bg: 'bg-red-500/15',    text: 'text-red-400' },
  High:    { bg: 'bg-orange-500/15', text: 'text-orange-400' },
  Medium:  { bg: 'bg-amber-500/15',  text: 'text-amber-400' },
  Monitor: { bg: 'bg-zinc-800',      text: 'text-zinc-400' },
}

function buildActions(): ProductAction[] {
  return PRODUCT_METRICS.map((product): ProductAction => {
    let actionType: ActionType = 'stable'
    let priority: Priority = 'Monitor'
    let recommendation = 'Maintain current performance — continue monitoring KPIs'
    let impact = 'Sustain market position'
    let reason = `${product.name} portfolio is stable with ${product.avgHealthScore}/100 health and ${product.customerCount} active customers.`

    if (product.concentrationRisk >= 70) {
      actionType = 'diversify'
      priority = 'Urgent'
      recommendation = `Diversify ${product.name} customer base — reduce top-3 concentration below 60%`
      impact = `Reduce revenue-at-risk from single-customer dependency`
      reason = `Top-3 customers control ${product.concentrationRisk.toFixed(1)}% of ${product.name} revenue. Single churn event would be catastrophic.`
    } else if (product.adoptionRate < 10 && product.crossSellToCount > 0) {
      actionType = 'adoption'
      priority = 'High'
      recommendation = `Launch targeted adoption campaign for ${product.name} across existing customer base`
      impact = `Potential to add ${PRODUCT_METRICS.find(p => p.crossSellToCount > product.crossSellToCount)?.customerCount ?? 10}+ customers`
      reason = `${product.name} has only ${product.adoptionRate.toFixed(1)}% penetration (${product.customerCount} customers) despite ${product.crossSellToCount} cross-sell recommendations.`
    } else if (product.crossSellFromCount >= 20) {
      actionType = 'crosssell'
      priority = 'High'
      recommendation = `Execute cross-sell playbook for ${product.name} customers — ${formatCurrency(product.crossSellFromUplift, true)}/mo opportunity`
      impact = `${formatCurrency(product.crossSellFromUplift, true)}/mo in additional MRC`
      reason = `${product.crossSellFromCount} ${product.name} customers have been identified for upsell with ${formatCurrency(product.crossSellFromUplift, true)}/mo total MRC uplift potential.`
    } else if (product.growthPct > 30) {
      actionType = 'scale'
      priority = 'High'
      recommendation = `Scale ${product.name} capacity and sales resources to sustain ${product.growthPct.toFixed(0)}% revenue growth`
      impact = `Accelerate from growth to market leadership`
      reason = `${product.name} grew ${product.growthPct.toFixed(1)}% Jan–May 2026. Scaling now captures momentum and prevents capacity bottlenecks.`
    } else if (product.revShare > 40) {
      actionType = 'diversify'
      priority = 'Medium'
      recommendation = `Reduce ${product.name} portfolio concentration — develop upsell paths to other products`
      impact = `Balance portfolio revenue distribution`
      reason = `${product.name} at ${product.revShare.toFixed(1)}% of total revenue (${formatCurrency(product.totalRevenue, true)}) creates platform risk. Target <40% concentration.`
    } else if (product.avgHealthScore < 60) {
      actionType = 'risk'
      priority = 'High'
      recommendation = `Initiate ${product.name} customer health recovery program`
      impact = `Prevent contract churn and revenue loss`
      reason = `Average health score ${product.avgHealthScore}/100 across ${product.contractCount} contracts signals elevated churn risk.`
    } else if (product.growthPct > 0 && product.adoptionRate < 20) {
      actionType = 'grow'
      priority = 'Medium'
      recommendation = `Invest in ${product.name} sales enablement and market development`
      impact = `Double adoption rate from ${product.adoptionRate.toFixed(0)}% to ${(product.adoptionRate * 2).toFixed(0)}%`
      reason = `${product.name} shows ${product.growthPct.toFixed(1)}% growth trend but low adoption (${product.adoptionRate.toFixed(1)}%), indicating undermarket penetration.`
    }

    return {
      productId: product.id,
      productName: product.name,
      productColor: product.color,
      actionType,
      priority,
      recommendation,
      impact,
      reason,
    }
  }).sort((a, b) => {
    const pOrder: Record<Priority, number> = { Urgent: 0, High: 1, Medium: 2, Monitor: 3 }
    return pOrder[a.priority as Priority] - pOrder[b.priority as Priority]
  })
}

const ALL_ACTIONS = buildActions()

export function ProductActionCenter() {
  const urgentCount = ALL_ACTIONS.filter(a => a.priority === 'Urgent').length
  const highCount = ALL_ACTIONS.filter(a => a.priority === 'High').length

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity size={14} className="text-purple-400" />
            Product Action Center
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Prioritized product strategy recommendations from analytics</p>
        </div>
        <div className="text-right text-[10px] text-zinc-500">
          {urgentCount > 0 && <span className="text-red-400 font-semibold">{urgentCount} urgent</span>}
          {urgentCount > 0 && highCount > 0 && ' · '}
          {highCount > 0 && <span className="text-orange-400 font-semibold">{highCount} high</span>}
        </div>
      </div>

      <div className="divide-y divide-zinc-800/30 border-t border-zinc-800/60">
        {ALL_ACTIONS.map((action, i) => {
          const meta = ACTION_META[action.actionType]
          const ps = PRIORITY_STYLE[action.priority]
          return (
            <motion.div
              key={action.productId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                'px-5 py-4 hover:bg-zinc-800/20 transition-colors',
                action.priority === 'Urgent' && 'bg-red-500/3'
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn('size-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5', meta.bg, meta.color)}>
                  {meta.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full shrink-0" style={{ background: action.productColor }} />
                      <p className="text-xs font-semibold text-white">{action.productName}</p>
                    </div>
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0', ps.bg, ps.text)}>
                      {action.priority}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-200 mb-1">{action.recommendation}</p>
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="text-[11px] text-zinc-500 leading-relaxed">{action.reason}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-zinc-600">Expected Impact:</span>
                    <span className="text-[10px] font-semibold text-zinc-300">{action.impact}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="border-t border-zinc-800/60 px-5 py-3">
        <p className="text-[10px] text-zinc-600">Total portfolio revenue: <span className="text-zinc-400 font-semibold">{formatCurrency(TOTAL_PRODUCT_REVENUE, true)}</span> · Recommendations ranked by priority and business impact</p>
      </div>
    </motion.div>
  )
}
