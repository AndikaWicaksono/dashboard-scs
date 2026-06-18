import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { RiskLevel } from '@/types'
import { customers } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const STAGES: { risk: RiskLevel; label: string; color: string; bg: string; border: string }[] = [
  { risk: 'Critical', label: 'Critical', color: COLORS.danger, bg: 'bg-red-500/10', border: 'border-red-500/30' },
  { risk: 'High', label: 'High Risk', color: '#F97316', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  { risk: 'Medium', label: 'Medium Risk', color: COLORS.warning, bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  { risk: 'Low', label: 'Stable', color: COLORS.success, bg: 'bg-green-500/10', border: 'border-green-500/30' },
]

export function RetentionPipeline() {
  const stages = useMemo(() => {
    const totalCustomers = customers.length
    const totalRevenue = customers.reduce((s, c) => s + c.totalRevenue2026, 0)

    return STAGES.map(stage => {
      const group = customers.filter(c => c.riskLevel === stage.risk)
      const revenue = group.reduce((s, c) => s + c.totalRevenue2026, 0)
      const count = group.length
      const countPct = totalCustomers > 0 ? (count / totalCustomers) * 100 : 0
      const revPct = totalRevenue > 0 ? (revenue / totalRevenue) * 100 : 0
      return { ...stage, count, revenue, countPct, revPct }
    })
  }, [])

  const maxCount = Math.max(...stages.map(s => s.count), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-5"
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-white">Retention Pipeline</h3>
        <p className="text-xs text-zinc-500 mt-0.5">Customer distribution across risk tiers</p>
      </div>

      <div className="space-y-3">
        {stages.map((stage, i) => (
          <motion.div
            key={stage.risk}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i }}
            className={cn('rounded-xl border p-3', stage.bg, stage.border)}
          >
            <div className="flex items-center justify-between mb-2 gap-2">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full" style={{ background: stage.color }} />
                <span className="text-xs font-semibold text-white">{stage.label}</span>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div>
                  <p className="text-sm font-bold text-white">{stage.count}</p>
                  <p className="text-[9px] text-zinc-500">customers</p>
                </div>
                <div>
                  <p className="text-sm font-bold" style={{ color: stage.color }}>{formatCurrency(stage.revenue, true)}</p>
                  <p className="text-[9px] text-zinc-500">revenue</p>
                </div>
                <div className="min-w-[36px]">
                  <p className="text-sm font-bold text-zinc-400">{stage.revPct.toFixed(0)}%</p>
                  <p className="text-[9px] text-zinc-500">of total</p>
                </div>
              </div>
            </div>

            {/* Count bar */}
            <div className="h-1.5 bg-zinc-800/60 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stage.count / maxCount) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: stage.color }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary footer */}
      <div className="mt-4 pt-3 border-t border-zinc-800/60 grid grid-cols-2 gap-3">
        <div className="text-center">
          <p className="text-lg font-bold text-red-400">
            {stages.filter(s => s.risk === 'Critical' || s.risk === 'High').reduce((s, t) => s + t.count, 0)}
          </p>
          <p className="text-[10px] text-zinc-500">Customers Requiring Action</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-red-400">
            {formatCurrency(
              stages.filter(s => s.risk === 'Critical' || s.risk === 'High').reduce((s, t) => s + t.revenue, 0),
              true
            )}
          </p>
          <p className="text-[10px] text-zinc-500">Revenue At Risk</p>
        </div>
      </div>
    </motion.div>
  )
}
