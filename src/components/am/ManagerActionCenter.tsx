import { motion } from 'framer-motion'
import { AlertCircle, Clock, TrendingUp, Shuffle, HeartPulse, CheckCircle, Activity } from 'lucide-react'
import type { ReactNode } from 'react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type ActionType = 'critical' | 'renewal' | 'risk' | 'crosssell' | 'health' | 'growth' | 'stable'
type Priority = 'Urgent' | 'High' | 'Medium' | 'Monitor'

interface AMAction {
  amId: string
  amName: string
  revenue: number
  divisionId: string
  actionType: ActionType
  priority: Priority
  headline: string
  detail: string
}

const ACTION_META: Record<ActionType, { icon: ReactNode; color: string; bg: string }> = {
  critical: { icon: <AlertCircle size={14} />, color: 'text-red-400', bg: 'bg-red-500/10' },
  renewal: { icon: <Clock size={14} />, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  risk: { icon: <Activity size={14} />, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  crosssell: { icon: <Shuffle size={14} />, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  health: { icon: <HeartPulse size={14} />, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  growth: { icon: <TrendingUp size={14} />, color: 'text-green-400', bg: 'bg-green-500/10' },
  stable: { icon: <CheckCircle size={14} />, color: 'text-zinc-400', bg: 'bg-zinc-800' },
}

const PRIORITY_STYLE: Record<Priority, { bg: string; text: string }> = {
  Urgent: { bg: 'bg-red-500/15', text: 'text-red-400' },
  High: { bg: 'bg-orange-500/15', text: 'text-orange-400' },
  Medium: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
  Monitor: { bg: 'bg-zinc-800', text: 'text-zinc-400' },
}

function buildActions(): AMAction[] {
  return AM_METRICS.map((am): AMAction => {
    let actionType: ActionType = 'stable'
    let priority: Priority = 'Monitor'
    let headline = 'Portfolio Steady — Maintain Engagement Cadence'
    let detail = `${am.name}'s portfolio is in stable condition. Continue standard account review cycles and monitor for health score changes. Avg health: ${am.avgHealth}/100.`

    if (am.criticalCount > 0) {
      actionType = 'critical'; priority = 'Urgent'
      headline = `Urgent Support — ${am.criticalCount} Critical Customer${am.criticalCount > 1 ? 's' : ''}`
      detail = `${am.name} manages ${am.criticalCount} critical-risk customer${am.criticalCount > 1 ? 's' : ''} with ${formatCurrency(am.revAtRisk, true)} revenue at stake. Immediate division head support required.`
    } else if (am.expiringIn30 > 0) {
      actionType = 'renewal'; priority = 'Urgent'
      headline = `Renewal Deadline — ${am.expiringIn30} Contract${am.expiringIn30 > 1 ? 's' : ''} Expiring in 30 Days`
      detail = `${am.name} has ${am.expiringIn30} contract${am.expiringIn30 > 1 ? 's' : ''} expiring within 30 days. MRC at risk: ${am.expiringMRC30 > 0 ? formatCurrency(am.expiringMRC30, true) + '/mo' : 'needs review'}. Initiate renewal NOW.`
    } else if (am.highRiskCount >= 2 || am.riskExposurePct >= 40) {
      actionType = 'risk'; priority = 'High'
      headline = `Risk Mitigation — ${am.riskExposurePct.toFixed(0)}% Portfolio Exposure`
      detail = `${am.name} has ${am.highRiskCount} high-risk customers representing ${am.riskExposurePct.toFixed(0)}% of managed portfolio (${formatCurrency(am.revAtRisk, true)}). Proactive intervention required.`
    } else if (am.crossSellCount >= 3 && am.crossSellMRCUplift > 1_000_000) {
      actionType = 'crosssell'; priority = 'Medium'
      headline = `Revenue Growth — ${am.crossSellCount} Cross-Sell Opportunities`
      detail = `${am.name} has ${am.crossSellCount} cross-sell opportunities with estimated MRC uplift of ${formatCurrency(am.crossSellMRCUplift, true)}/mo. Prioritize outreach to high-priority accounts.`
    } else if (am.avgHealth < 60) {
      actionType = 'health'; priority = 'High'
      headline = `Portfolio Health — Avg Score ${am.avgHealth}/100 Below Threshold`
      detail = `${am.name}'s customer portfolio has an average health score of ${am.avgHealth}/100. ${am.warningCount + am.criticalHealthCount} customers need active health recovery engagement.`
    } else if (am.expiringIn90 > 0) {
      actionType = 'renewal'; priority = 'Medium'
      headline = `Renewal Pipeline — ${am.expiringIn90} Contracts Expiring in 90 Days`
      detail = `${am.name} has ${am.expiringIn90} contracts entering renewal window. Begin proactive renewal conversations to protect ${formatCurrency(am.expiringMRC90, true)}/mo MRC.`
    }

    return { amId: am.id, amName: am.name, revenue: am.totalRevenue2026, divisionId: am.divisionId, actionType, priority, headline, detail }
  }).sort((a, b) => {
    const pOrder: Record<Priority, number> = { Urgent: 0, High: 1, Medium: 2, Monitor: 3 }
    return pOrder[a.priority as Priority] - pOrder[b.priority as Priority] || b.revenue - a.revenue
  })
}

const ALL_ACTIONS = buildActions()

const DIV_LABEL: Record<string, { label: string; cls: string }> = {
  'div-eam': { label: 'EAM', cls: 'bg-blue-500/15 text-blue-400' },
  'div-gsam': { label: 'GSAM', cls: 'bg-purple-500/15 text-purple-400' },
}

export function ManagerActionCenter() {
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
            Manager Action Center
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Priority-ranked actions per Account Manager</p>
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
          const divInfo = DIV_LABEL[action.divisionId] ?? { label: '—', cls: 'bg-zinc-800 text-zinc-400' }

          return (
            <motion.div
              key={action.amId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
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
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-semibold text-white">{action.amName}</p>
                      <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded', divInfo.cls)}>{divInfo.label}</span>
                    </div>
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0', ps.bg, ps.text)}>
                      {action.priority}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-200 mb-1">{action.headline}</p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">{action.detail}</p>
                  <p className="text-[10px] text-zinc-600 mt-1.5">Portfolio: {formatCurrency(action.revenue, true)}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
