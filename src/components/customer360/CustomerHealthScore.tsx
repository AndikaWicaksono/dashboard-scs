import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp, FileCheck, Layers, ShieldCheck,
  AlertCircle, Activity, Wrench, ArrowDown, ArrowUp,
} from 'lucide-react'
import type { Customer } from '@/types'
import { contracts, monthlyRevenues, getIntelligenceByCustomer } from '@/data'
import { ChartCard } from '@/components/common'
import { Progress } from '@/components/ui'
import { cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

function healthMeta(score: number) {
  if (score >= 85) return { label: 'Excellent', color: COLORS.success,  description: 'This customer is healthy and low risk.' }
  if (score >= 65) return { label: 'Good',      color: COLORS.primary,  description: 'Stable customer with minor areas to watch.' }
  if (score >= 40) return { label: 'Warning',   color: COLORS.warning,  description: 'Customer shows signs of risk. Intervention recommended.' }
  return             { label: 'Critical',   color: COLORS.danger,   description: 'Immediate action required to prevent churn.' }
}

const CHURN_COLOR: Record<string, string> = {
  Low: COLORS.success, Medium: COLORS.warning, High: COLORS.danger, Critical: '#DC2626',
}

function ScoreGauge({ score, color }: { score: number; color: string }) {
  const r = 70, cx = 100, cy = 98
  const trackPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`
  const theta = Math.PI * (1 - score / 100)
  const ex = (cx + r * Math.cos(theta)).toFixed(2)
  const ey = (cy - r * Math.sin(theta)).toFixed(2)
  const scorePath = score > 0 ? `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${ex} ${ey}` : null
  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-44 mx-auto">
      <path d={trackPath} fill="none" stroke="#27272A" strokeWidth={11} strokeLinecap="round" />
      {scorePath && (
        <motion.path
          d={scorePath}
          fill="none"
          stroke={color}
          strokeWidth={11}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      )}
      <text x={cx} y={cy - 8} textAnchor="middle" fill="white" fontSize="34" fontWeight="bold" fontFamily="system-ui, -apple-system, sans-serif">
        {score}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#71717A" fontSize="11" fontFamily="system-ui, -apple-system, sans-serif">
        out of 100
      </text>
    </svg>
  )
}

interface SubScore {
  label: string
  value: number
  description: string
  icon: React.ReactNode
  color: string
}

export function CustomerHealthScore({ customer }: Props) {
  const intel = useMemo(() => getIntelligenceByCustomer(customer.id), [customer.id])

  const subScores = useMemo<SubScore[]>(() => {
    const myContracts = contracts.filter(c => c.customerId === customer.id)
    const active = myContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
    const myRevs = monthlyRevenues.filter(r => r.customerId === customer.id && r.year === 2026 && r.month <= 5)

    const monthlyTotals = [1, 2, 3, 4, 5].map(m =>
      myRevs.filter(r => r.month === m).reduce((s, r) => s + r.revenue, 0)
    )
    const nonZeroMonths = monthlyTotals.filter(v => v > 0)
    let revenueStability = 100
    if (nonZeroMonths.length === 0) {
      revenueStability = 10
    } else if (nonZeroMonths.length > 1) {
      const mean = nonZeroMonths.reduce((s, v) => s + v, 0) / nonZeroMonths.length
      const stdDev = Math.sqrt(nonZeroMonths.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / nonZeroMonths.length)
      const cv = mean > 0 ? stdDev / mean : 0
      revenueStability = Math.max(5, Math.min(100, Math.round((1 - cv * 0.8) * 100)))
    }
    const monthsCoverage = Math.round((nonZeroMonths.length / 5) * 100)
    revenueStability = Math.round((revenueStability + monthsCoverage) / 2)

    const contractHealth = myContracts.length > 0
      ? Math.round(
          ((active.length / myContracts.length) * 70) +
          (myContracts.reduce((s, c) => s + c.healthScore, 0) / myContracts.length * 0.3)
        )
      : 0

    const uniqueProducts = new Set(myContracts.map(c => c.productId)).size
    const productDiversity = Math.min(100, Math.round((uniqueProducts / 6) * 100))

    const scores: SubScore[] = [
      {
        label: 'Revenue Stability',
        value: revenueStability,
        description: `Revenue recorded in ${nonZeroMonths.length} of 5 months with ${revenueStability >= 75 ? 'high' : revenueStability >= 50 ? 'moderate' : 'low'} consistency`,
        icon: <TrendingUp size={14} />,
        color: revenueStability >= 75 ? COLORS.success : revenueStability >= 50 ? COLORS.primary : COLORS.warning,
      },
      {
        label: 'Contract Health',
        value: contractHealth,
        description: `${active.length} of ${myContracts.length} contracts active · avg contract score ${myContracts.length > 0 ? Math.round(myContracts.reduce((s, c) => s + c.healthScore, 0) / myContracts.length) : 0}`,
        icon: <FileCheck size={14} />,
        color: contractHealth >= 75 ? COLORS.success : contractHealth >= 50 ? COLORS.primary : COLORS.warning,
      },
      {
        label: 'Product Diversity',
        value: productDiversity,
        description: `${uniqueProducts} product${uniqueProducts !== 1 ? 's' : ''} in use — ${uniqueProducts <= 1 ? 'mono-product, cross-sell opportunity' : uniqueProducts <= 3 ? 'moderate diversification' : 'well diversified'}`,
        icon: <Layers size={14} />,
        color: productDiversity >= 60 ? COLORS.success : productDiversity >= 33 ? COLORS.warning : COLORS.danger,
      },
    ]

    if (intel) {
      const { complaintFrequency, downtimeImpact, resolutionPerformance } = intel.scores.subScores
      const { count, totalDowntimeMinutes, rfoRate } = intel.complaints

      scores.push({
        label: 'Complaint Frequency',
        value: complaintFrequency,
        description: `${count} ticket${count !== 1 ? 's' : ''} Jan–May 2026 · ${complaintFrequency >= 85 ? 'Excellent — minimal incidents' : complaintFrequency >= 70 ? 'Good — few complaints' : complaintFrequency >= 45 ? 'Moderate — monitor volume' : complaintFrequency >= 20 ? 'High complaint volume' : 'Critical — excessive tickets'}`,
        icon: <AlertCircle size={14} />,
        color: complaintFrequency >= 70 ? COLORS.success : complaintFrequency >= 45 ? COLORS.warning : COLORS.danger,
      })

      scores.push({
        label: 'Downtime Impact',
        value: downtimeImpact,
        description: `${Math.round(totalDowntimeMinutes / 60)}h total downtime · ${downtimeImpact >= 75 ? 'Minimal service disruption' : downtimeImpact >= 55 ? 'Moderate downtime impact' : downtimeImpact >= 30 ? 'High downtime — SLA risk' : 'Severe downtime — escalate immediately'}`,
        icon: <Activity size={14} />,
        color: downtimeImpact >= 75 ? COLORS.success : downtimeImpact >= 55 ? COLORS.warning : COLORS.danger,
      })

      scores.push({
        label: 'Resolution Performance',
        value: resolutionPerformance,
        description: `${rfoRate.toFixed(0)}% RFO rate · ${resolutionPerformance >= 80 ? 'Fast resolution — high satisfaction' : resolutionPerformance >= 60 ? 'Average resolution time' : resolutionPerformance >= 40 ? 'Below average — improvement needed' : 'Poor resolution — escalation required'}`,
        icon: <Wrench size={14} />,
        color: resolutionPerformance >= 75 ? COLORS.success : resolutionPerformance >= 50 ? COLORS.primary : COLORS.warning,
      })
    }

    return scores
  }, [customer.id, intel])

  const displayScore = intel?.scores.unifiedHealthScore ?? customer.healthScore
  const legacyScore = customer.healthScore
  const delta = intel ? displayScore - legacyScore : null
  const meta = healthMeta(displayScore)

  return (
    <ChartCard title="Customer Health Score" subtitle="Unified 7-dimension account health analysis" index={5} minHeight={0}>
      {/* Delta callout */}
      {delta !== null && Math.abs(delta) >= 5 && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] mb-3',
            delta < 0
              ? 'bg-amber-500/10 border border-amber-500/25 text-amber-300'
              : 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-300'
          )}
        >
          {delta < 0
            ? <ArrowDown size={11} className="text-amber-400 shrink-0" />
            : <ArrowUp size={11} className="text-emerald-400 shrink-0" />
          }
          <span>
            Unified score {delta < 0 ? 'adjusted down' : 'adjusted up'} by{' '}
            <strong>{Math.abs(delta)} pts</strong> from legacy ({legacyScore}) after complaint &amp; downtime integration
          </span>
        </motion.div>
      )}

      {/* Gauge */}
      <div className="flex flex-col items-center mb-4">
        <ScoreGauge score={displayScore} color={meta.color} />
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mt-1"
          style={{ background: `${meta.color}18`, color: meta.color }}
        >
          <ShieldCheck size={12} />
          {meta.label}
        </div>
        <p className="text-xs text-zinc-500 text-center mt-2 max-w-52 leading-relaxed">{meta.description}</p>
      </div>

      {/* Churn Risk + Service Quality */}
      {intel && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="p-2.5 rounded-xl bg-zinc-800/50 text-center">
            <p className="text-[9px] text-zinc-600 mb-1.5">Churn Risk Level</p>
            <span
              className="text-xs font-bold px-2.5 py-0.5 rounded-lg"
              style={{
                background: `${CHURN_COLOR[intel.scores.churnRiskLevel]}20`,
                color: CHURN_COLOR[intel.scores.churnRiskLevel],
              }}
            >
              {intel.scores.churnRiskLevel}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-800/50 text-center">
            <p className="text-[9px] text-zinc-600 mb-1">Service Quality</p>
            <p
              className="text-sm font-bold"
              style={{
                color: intel.scores.serviceQualityScore >= 75
                  ? COLORS.success
                  : intel.scores.serviceQualityScore >= 50
                  ? COLORS.warning
                  : COLORS.danger,
              }}
            >
              {intel.scores.serviceQualityScore}
              <span className="text-[10px] text-zinc-600 font-normal">/100</span>
            </p>
          </div>
        </div>
      )}

      {/* Sub scores */}
      <div className="space-y-3 border-t border-zinc-800/60 pt-4">
        <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">Score Breakdown</p>
        {subScores.map((sub, i) => (
          <motion.div
            key={sub.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.07 }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span style={{ color: sub.color }}>{sub.icon}</span>
                <span className="text-xs text-zinc-300 font-medium">{sub.label}</span>
              </div>
              <span className="text-xs font-bold" style={{ color: sub.color }}>{sub.value}</span>
            </div>
            <Progress value={sub.value} size="sm" color={sub.color} />
            <p className="text-[10px] text-zinc-600 leading-relaxed">{sub.description}</p>
          </motion.div>
        ))}
      </div>
    </ChartCard>
  )
}
