import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Zap, Users, PhoneCall, RefreshCw, ShoppingBag, HeartPulse, FileText } from 'lucide-react'
import type { RiskLevel } from '@/types'
import { customers, contracts, crossSellTargets } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-17')

function nearestExpiry(customerId: string): number | null {
  const expiring = contracts
    .filter(c => {
      if (c.customerId !== customerId) return false
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
      return d > 0 && d <= 365
    })
    .map(c => Math.ceil((new Date(c.endDate as string).getTime() - NOW.getTime()) / 86400000))
  return expiring.length > 0 ? Math.min(...expiring) : null
}

type ActionType = 'executive_visit' | 'renewal_discussion' | 'cross_sell' | 'crm_engagement' | 'account_review' | 'health_check' | 'contract_formalization'

interface RecommendedAction {
  customerId: string
  customerName: string
  revenue: number
  risk: RiskLevel
  action: ActionType
  reason: string
  urgency: 'immediate' | 'high' | 'medium' | 'monitor'
}

const ACTION_META: Record<ActionType, { label: string; icon: React.ReactNode; color: string }> = {
  executive_visit: { label: 'Executive Visit', icon: <Users size={11} />, color: COLORS.danger },
  renewal_discussion: { label: 'Renewal Discussion', icon: <RefreshCw size={11} />, color: '#F97316' },
  cross_sell: { label: 'Cross-Sell Campaign', icon: <ShoppingBag size={11} />, color: COLORS.primary },
  crm_engagement: { label: 'Immediate CRM Engagement', icon: <HeartPulse size={11} />, color: COLORS.danger },
  account_review: { label: 'Account Review', icon: <FileText size={11} />, color: COLORS.warning },
  health_check: { label: 'Health Check Call', icon: <PhoneCall size={11} />, color: COLORS.warning },
  contract_formalization: { label: 'Contract Formalization', icon: <Zap size={11} />, color: COLORS.secondary },
}

const URGENCY_STYLE = {
  immediate: { badge: 'bg-red-500/15 text-red-400 border border-red-500/30', label: 'Immediate' },
  high: { badge: 'bg-orange-500/15 text-orange-400 border border-orange-500/30', label: 'High' },
  medium: { badge: 'bg-amber-500/15 text-amber-400 border border-amber-500/20', label: 'Medium' },
  monitor: { badge: 'bg-zinc-700/50 text-zinc-400 border border-zinc-700', label: 'Monitor' },
}

const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success, Medium: COLORS.warning, High: '#F97316', Critical: COLORS.danger,
}

export function RecommendationEngine() {
  const actions = useMemo<RecommendedAction[]>(() => {
    const totalRev = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const crossSellIds = new Set(crossSellTargets.map(t => t.customerId))
    const result: RecommendedAction[] = []

    for (const c of customers) {
      const days = nearestExpiry(c.id)
      const revPct = totalRev > 0 ? (c.totalRevenue2026 / totalRev) * 100 : 0
      const highRev = revPct >= 3
      const medRev = revPct >= 1 && revPct < 3
      const cxIds = new Set(contracts.filter(ct => ct.customerId === c.id).map(ct => ct.productId))
      const singleProduct = cxIds.size === 1

      if (c.riskLevel === 'Critical' && highRev) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'executive_visit', reason: `High-value customer (${revPct.toFixed(1)}% of portfolio) at critical risk — requires C-level engagement`, urgency: 'immediate' })
      } else if (c.riskLevel === 'Critical' || (c.riskLevel === 'High' && days !== null && days <= 30)) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'crm_engagement', reason: `Critical risk customer${days !== null ? ` with contract expiring in ${days} days` : ''} — immediate outreach required`, urgency: 'immediate' })
      } else if (highRev && days !== null && days <= 60) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'executive_visit', reason: `Strategic account with ${formatCurrency(c.totalRevenue2026, true)} revenue — contract expiring in ${days} days`, urgency: 'high' })
      } else if ((medRev || highRev) && days !== null && days <= 90) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'renewal_discussion', reason: `Contract expires in ${days} days — initiate renewal discussion to secure revenue`, urgency: 'high' })
      } else if (c.healthScore < 40) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'crm_engagement', reason: `Health score critically low at ${c.healthScore}/100 — customer at churn risk`, urgency: 'immediate' })
      } else if (c.riskLevel === 'High') {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'account_review', reason: `High risk classification — account review needed to identify churn drivers`, urgency: 'high' })
      } else if (singleProduct && crossSellIds.has(c.id)) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'cross_sell', reason: `Single-product customer with cross-sell opportunity identified — upsell to increase stickiness`, urgency: 'medium' })
      } else if (c.healthScore < 60) {
        result.push({ customerId: c.id, customerName: c.name, revenue: c.totalRevenue2026, risk: c.riskLevel, action: 'health_check', reason: `Health score ${c.healthScore}/100 — proactive check-in to maintain engagement`, urgency: 'medium' })
      }
    }

    const urgencyOrder = { immediate: 0, high: 1, medium: 2, monitor: 3 }
    return result
      .sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency] || b.revenue - a.revenue)
      .slice(0, 20)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Zap size={14} className="text-yellow-400" />
            Recommended Action Engine
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Rule-based action recommendations · Top {actions.length} prioritized customers</p>
        </div>
        <div className="text-[10px] text-zinc-500">
          {actions.filter(a => a.urgency === 'immediate').length} immediate actions
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[2.2fr_1fr_1.6fr_0.8fr_0.8fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-t border-zinc-800/60">
            <div>Customer</div>
            <div>Revenue</div>
            <div>Recommendation</div>
            <div>Risk</div>
            <div>Urgency</div>
          </div>

          <div className="divide-y divide-zinc-800/30">
            {actions.map((a, i) => {
              const meta = ACTION_META[a.action]
              const urg = URGENCY_STYLE[a.urgency]
              return (
                <motion.div
                  key={a.customerId + a.action}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className={cn(
                    'grid grid-cols-[2.2fr_1fr_1.6fr_0.8fr_0.8fr] gap-2 items-start px-5 py-3 hover:bg-zinc-800/30 transition-colors',
                    a.urgency === 'immediate' && 'bg-red-500/3'
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{a.customerName}</p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed mt-0.5 line-clamp-2">{a.reason}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{formatCurrency(a.revenue, true)}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg"
                        style={{ background: `${meta.color}15`, color: meta.color }}
                      >
                        {meta.icon}
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      style={{ background: `${RISK_COLOR[a.risk]}15`, color: RISK_COLOR[a.risk] }}
                    >
                      {a.risk}
                    </span>
                  </div>
                  <div>
                    <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-lg', urg.badge)}>
                      {urg.label}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
