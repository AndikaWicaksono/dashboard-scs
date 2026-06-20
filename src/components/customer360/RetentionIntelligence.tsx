import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle, Clock, CheckCircle2, PhoneCall, Calendar,
  MessageSquare, Eye, Zap, DollarSign, AlertCircle, Activity,
} from 'lucide-react'
import type { Customer } from '@/types'
import { contracts, getIntelligenceByCustomer } from '@/data'
import { ChartCard } from '@/components/common'
import { Badge } from '@/components/ui'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

interface Action {
  priority: 'immediate' | 'high' | 'medium' | 'monitor'
  title: string
  description: string
  icon: React.ReactNode
}

type ChurnRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'

const NOW = new Date('2026-06-17')

function daysLeft(endDate: string | null | 'Autorenewed'): number | null {
  if (!endDate || endDate === 'Autorenewed') return null
  return Math.ceil((new Date(endDate).getTime() - NOW.getTime()) / 86400000)
}

function generateActions(
  customer: Customer,
  exp30: number,
  exp90: number,
  revenueAtRisk: number,
  churnRiskLevel: ChurnRiskLevel,
  hasHighComplaint: boolean,
  hasHighDowntime: boolean,
  complaintCount: number,
  downtimeHours: number,
  unifiedHealthScore: number,
): Action[] {
  const actions: Action[] = []

  // Service quality — highest-priority signal when present
  if (hasHighComplaint || hasHighDowntime) {
    actions.push({
      priority: hasHighComplaint && hasHighDowntime ? 'immediate' : 'high',
      title: 'Service Quality Review Required',
      description: `${complaintCount} complaint ticket${complaintCount !== 1 ? 's' : ''} and ${downtimeHours}h total downtime Jan–May 2026. Schedule NOC quality review and customer service escalation.`,
      icon: <AlertCircle size={13} />,
    })
  }

  // Critical / High churn risk → immediate engagement
  if (churnRiskLevel === 'Critical' || unifiedHealthScore < 40) {
    actions.push({
      priority: 'immediate',
      title: 'Immediate Executive Engagement',
      description: `Unified health score ${unifiedHealthScore} with ${churnRiskLevel} churn risk — schedule C-level call within 48 hours to understand and remediate.`,
      icon: <PhoneCall size={13} />,
    })
  }

  // Contracts expiring within 30 days
  if (exp30 > 0) {
    actions.push({
      priority: 'immediate',
      title: `Urgent Renewal: ${exp30} Contract${exp30 > 1 ? 's' : ''} Expiring ≤30 Days`,
      description: `${formatCurrency(revenueAtRisk, true)} monthly recurring revenue at risk. Initiate renewal paperwork immediately.`,
      icon: <Clock size={13} />,
    })
  }

  // High churn risk → executive visit
  if (churnRiskLevel === 'High') {
    actions.push({
      priority: 'high',
      title: 'Schedule Executive Visit',
      description: 'High churn-risk account requires in-person relationship reinforcement and strategic review meeting.',
      icon: <Calendar size={13} />,
    })
  }

  // Contracts expiring within 60–90 days
  if (exp90 > exp30) {
    actions.push({
      priority: 'high',
      title: `Renewal Pipeline: ${exp90 - exp30} Contract${exp90 - exp30 > 1 ? 's' : ''} Expiring 31–90 Days`,
      description: 'Begin renewal discussions and prepare proposal for contracts expiring within 90 days.',
      icon: <MessageSquare size={13} />,
    })
  }

  // Medium churn risk → check-in
  if (churnRiskLevel === 'Medium' && unifiedHealthScore >= 40) {
    actions.push({
      priority: 'medium',
      title: 'Proactive Check-In',
      description: 'Medium churn-risk account. Schedule quarterly business review and assess satisfaction level.',
      icon: <MessageSquare size={13} />,
    })
  }

  // Low risk, stable → expand
  if (churnRiskLevel === 'Low' && unifiedHealthScore >= 65 && !hasHighComplaint && !hasHighDowntime) {
    actions.push({
      priority: 'monitor',
      title: 'Monitor & Expand',
      description: 'Healthy account with good service quality. Focus on cross-sell opportunities and upsell conversations.',
      icon: <Zap size={13} />,
    })
  }

  // Always add renewal discussion if no expiring contracts and few actions
  if (exp90 === 0 && actions.length < 3) {
    actions.push({
      priority: 'medium',
      title: 'Renewal Discussion Needed',
      description: 'Proactively discuss renewal terms 6 months ahead of contract anniversaries.',
      icon: <MessageSquare size={13} />,
    })
  }

  // Monitoring baseline
  actions.push({
    priority: 'monitor',
    title: 'Monitor Only',
    description: 'Track unified health score trajectory monthly. Set alert if score drops below 60.',
    icon: <Eye size={13} />,
  })

  return actions.slice(0, 5)
}

const ACTION_STYLE: Record<string, { border: string; bg: string; badge: string; icon: string; label: string }> = {
  immediate: { border: 'border-red-500/40', bg: 'bg-red-500/5', badge: 'bg-red-500/15 text-red-300', icon: 'text-red-400', label: 'Immediate' },
  high:      { border: 'border-amber-500/40', bg: 'bg-amber-500/5', badge: 'bg-amber-500/15 text-amber-300', icon: 'text-amber-400', label: 'High Priority' },
  medium:    { border: 'border-blue-500/30', bg: 'bg-blue-500/5', badge: 'bg-blue-500/15 text-blue-300', icon: 'text-blue-400', label: 'Medium' },
  monitor:   { border: 'border-zinc-700/50', bg: 'bg-zinc-800/20', badge: 'bg-zinc-700/40 text-zinc-400', icon: 'text-zinc-500', label: 'Monitor' },
}

const CHURN_RISK_BADGE: Record<ChurnRiskLevel, 'success' | 'warning' | 'danger'> = {
  Low: 'success', Medium: 'warning', High: 'danger', Critical: 'danger',
}

export function RetentionIntelligence({ customer }: Props) {
  const intel = useMemo(() => getIntelligenceByCustomer(customer.id), [customer.id])

  const analysis = useMemo(() => {
    const myContracts = contracts.filter(c => c.customerId === customer.id)

    const exp30 = myContracts.filter(c => {
      const d = daysLeft(c.endDate)
      return d !== null && d > 0 && d <= 30
    })
    const exp90 = myContracts.filter(c => {
      const d = daysLeft(c.endDate)
      return d !== null && d > 0 && d <= 90
    })

    const mrcAtRisk = exp90.reduce((s, c) => s + (c.mrc ?? 0), 0)

    const churnRiskLevel: ChurnRiskLevel = (intel?.scores.churnRiskLevel ?? customer.riskLevel) as ChurnRiskLevel
    const unifiedHealthScore = intel?.scores.unifiedHealthScore ?? customer.healthScore
    const hasHighComplaint = intel?.flags.hasHighComplaint ?? false
    const hasHighDowntime = intel?.flags.hasHighDowntime ?? false
    const complaintCount = intel?.complaints.count ?? 0
    const downtimeHours = Math.round((intel?.complaints.totalDowntimeMinutes ?? 0) / 60)

    const actions = generateActions(
      customer, exp30.length, exp90.length, mrcAtRisk,
      churnRiskLevel, hasHighComplaint, hasHighDowntime,
      complaintCount, downtimeHours, unifiedHealthScore,
    )

    return {
      exp30: exp30.length,
      exp90: exp90.length,
      mrcAtRisk,
      actions,
      churnRiskLevel,
      unifiedHealthScore,
      hasHighComplaint,
      hasHighDowntime,
      complaintCount,
      downtimeHours,
      serviceQualityScore: intel?.scores.serviceQualityScore ?? null,
      churnRiskScore: intel?.scores.churnRiskScore ?? null,
    }
  }, [customer, intel])

  const churnColor: Record<ChurnRiskLevel, string> = {
    Low: COLORS.success, Medium: COLORS.warning, High: COLORS.danger, Critical: COLORS.danger,
  }
  const riskColor = churnColor[analysis.churnRiskLevel]

  return (
    <ChartCard title="Retention Intelligence" subtitle="Unified risk analysis and recommended account actions" index={6} minHeight={0}>
      {/* Risk summary */}
      <div className="flex items-center gap-3 p-3.5 rounded-xl border mb-4" style={{ borderColor: `${riskColor}30`, background: `${riskColor}08` }}>
        <div className="size-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${riskColor}20`, color: riskColor }}>
          <AlertTriangle size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">Churn Risk: {analysis.churnRiskLevel}</p>
          <p className="text-[10px] text-zinc-500">
            Unified health score: {analysis.unifiedHealthScore}/100
            {intel && intel.scores.legacyHealthScore !== null && intel.scores.legacyHealthScore !== analysis.unifiedHealthScore && (
              <span className="text-zinc-600 ml-1">(legacy: {intel.scores.legacyHealthScore})</span>
            )}
          </p>
        </div>
        <Badge variant={CHURN_RISK_BADGE[analysis.churnRiskLevel]} size="sm">{analysis.churnRiskLevel}</Badge>
      </div>

      {/* Risk metrics */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="p-2.5 rounded-xl bg-zinc-800/40 text-center">
          <DollarSign size={13} className="mx-auto text-zinc-500 mb-1" />
          <p className="text-sm font-bold text-white">{formatCurrency(analysis.mrcAtRisk, true)}</p>
          <p className="text-[9px] text-zinc-600">MRC at risk</p>
        </div>
        <div className="p-2.5 rounded-xl bg-red-500/8 text-center border border-red-500/20">
          <Clock size={13} className="mx-auto text-red-400 mb-1" />
          <p className="text-sm font-bold text-white">{analysis.exp30}</p>
          <p className="text-[9px] text-zinc-600">Expiring ≤30d</p>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/8 text-center border border-amber-500/20">
          <Clock size={13} className="mx-auto text-amber-400 mb-1" />
          <p className="text-sm font-bold text-white">{analysis.exp90}</p>
          <p className="text-[9px] text-zinc-600">Expiring ≤90d</p>
        </div>
      </div>

      {/* Service Quality Risk — only when intel available */}
      {intel && (analysis.hasHighComplaint || analysis.hasHighDowntime || analysis.serviceQualityScore !== null) && (
        <div className={cn(
          'grid grid-cols-3 gap-2 mb-4 p-3 rounded-xl border',
          analysis.hasHighComplaint || analysis.hasHighDowntime
            ? 'bg-orange-500/8 border-orange-500/25'
            : 'bg-zinc-800/30 border-zinc-800'
        )}>
          <div className="text-center">
            <AlertCircle size={13} className={cn('mx-auto mb-1', analysis.hasHighComplaint ? 'text-orange-400' : 'text-zinc-500')} />
            <p className="text-sm font-bold text-white">{analysis.complaintCount}</p>
            <p className="text-[9px] text-zinc-600">Complaints</p>
          </div>
          <div className="text-center">
            <Activity size={13} className={cn('mx-auto mb-1', analysis.hasHighDowntime ? 'text-orange-400' : 'text-zinc-500')} />
            <p className="text-sm font-bold text-white">{analysis.downtimeHours}h</p>
            <p className="text-[9px] text-zinc-600">Downtime</p>
          </div>
          <div className="text-center">
            <CheckCircle2 size={13} className="mx-auto mb-1 text-zinc-500" />
            <p
              className="text-sm font-bold"
              style={{
                color: analysis.serviceQualityScore !== null
                  ? analysis.serviceQualityScore >= 75 ? COLORS.success
                  : analysis.serviceQualityScore >= 50 ? COLORS.warning
                  : COLORS.danger
                  : '#71717A',
              }}
            >
              {analysis.serviceQualityScore ?? '—'}
            </p>
            <p className="text-[9px] text-zinc-600">SQ Score</p>
          </div>
        </div>
      )}

      {/* Recommended actions */}
      <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2.5">Recommended Actions</p>
      <div className="space-y-2">
        {analysis.actions.map((action, i) => {
          const style = ACTION_STYLE[action.priority]
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.07 }}
              className={cn('flex gap-3 p-3 rounded-xl border', style.border, style.bg)}
            >
              <div className={cn('mt-0.5 shrink-0', style.icon)}>{action.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-0.5">
                  <p className="text-xs font-semibold text-zinc-200">{action.title}</p>
                  <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-md shrink-0', style.badge)}>
                    {style.label}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500 leading-relaxed">{action.description}</p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}
