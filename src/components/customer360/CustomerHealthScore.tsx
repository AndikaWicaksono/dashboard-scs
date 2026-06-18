import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, FileCheck, Layers, ShieldCheck } from 'lucide-react'
import type { Customer } from '@/types'
import { contracts, monthlyRevenues } from '@/data'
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

function ScoreGauge({ score, color }: { score: number; color: string }) {
  const r = 70, cx = 100, cy = 98

  // Arc from (cx-r, cy) to (cx+r, cy) counterclockwise through top
  const trackPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`

  // Score arc: angle θ = π*(1 - score/100), endX/endY = point on circle
  const theta = Math.PI * (1 - score / 100)
  const ex = (cx + r * Math.cos(theta)).toFixed(2)
  const ey = (cy - r * Math.sin(theta)).toFixed(2)  // SVG y inverted
  const scorePath = score > 0 ? `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${ex} ${ey}` : null

  const circumferenceHalf = Math.PI * r
  const strokeOffset = circumferenceHalf - (score / 100) * circumferenceHalf

  return (
    <svg viewBox="0 0 200 118" className="w-full max-w-44 mx-auto">
      {/* Track */}
      <path d={trackPath} fill="none" stroke="#27272A" strokeWidth={11} strokeLinecap="round" />
      {/* Score arc */}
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
      {/* Score number */}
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
  const subScores = useMemo<SubScore[]>(() => {
    const myContracts = contracts.filter(c => c.customerId === customer.id)
    const active = myContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
    const myRevs = monthlyRevenues.filter(r => r.customerId === customer.id && r.year === 2026 && r.month <= 5)

    // Revenue Stability: consistency of monthly revenue (0-100)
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

    // Contract Health: ratio of active contracts + avg contract health (0-100)
    const contractHealth = myContracts.length > 0
      ? Math.round(
          ((active.length / myContracts.length) * 70) +
          (myContracts.reduce((s, c) => s + c.healthScore, 0) / myContracts.length * 0.3)
        )
      : 0

    // Product Diversity: number of unique products (0-100)
    const uniqueProducts = new Set(myContracts.map(c => c.productId)).size
    const productDiversity = Math.min(100, Math.round((uniqueProducts / 6) * 100))

    return [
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
  }, [customer.id])

  const meta = healthMeta(customer.healthScore)

  return (
    <ChartCard title="Customer Health Score" subtitle="Multi-dimensional account health analysis" index={5} minHeight={0}>
      {/* Gauge */}
      <div className="flex flex-col items-center mb-4">
        <ScoreGauge score={customer.healthScore} color={meta.color} />
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mt-1"
          style={{ background: `${meta.color}18`, color: meta.color }}
        >
          <ShieldCheck size={12} />
          {meta.label}
        </div>
        <p className="text-xs text-zinc-500 text-center mt-2 max-w-52 leading-relaxed">{meta.description}</p>
      </div>

      {/* Sub scores */}
      <div className="space-y-3 border-t border-zinc-800/60 pt-4">
        <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">Score Breakdown</p>
        {subScores.map((sub, i) => (
          <motion.div
            key={sub.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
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
