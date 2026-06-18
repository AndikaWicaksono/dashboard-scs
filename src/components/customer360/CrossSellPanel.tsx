import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Zap, ArrowRight, Package, TrendingUp } from 'lucide-react'
import type { Customer } from '@/types'
import { crossSellTargets, productMap } from '@/data'
import { ChartCard } from '@/components/common'
import { Badge } from '@/components/ui'
import { formatCurrency } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

const PRIORITY_META = {
  High:   { variant: 'danger' as const,   color: COLORS.danger,   rank: 1 },
  Medium: { variant: 'warning' as const,  color: COLORS.warning,  rank: 2 },
  Low:    { variant: 'success' as const,  color: COLORS.success,  rank: 3 },
}

export function CrossSellPanel({ customer }: Props) {
  const targets = useMemo(
    () => crossSellTargets
      .filter(t => t.customerId === customer.id)
      .sort((a, b) => (PRIORITY_META[a.priority].rank) - (PRIORITY_META[b.priority].rank)),
    [customer.id]
  )

  const totalUplift = targets.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0)

  if (targets.length === 0) {
    return (
      <ChartCard title="Cross-Sell Opportunities" subtitle="Recommended product expansion" index={7} minHeight={0}>
        <div className="flex flex-col items-center py-10 text-center">
          <Zap size={28} className="text-zinc-700 mb-2" />
          <p className="text-sm text-zinc-400">No cross-sell targets identified</p>
          <p className="text-xs text-zinc-600 mt-1">This customer may already have a diversified product portfolio</p>
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Cross-Sell Opportunities"
      subtitle={`${targets.length} opportunity${targets.length !== 1 ? 's' : ''} identified`}
      index={7}
      minHeight={0}
      badge={
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <TrendingUp size={10} className="text-emerald-400" />
          <span className="text-[10px] font-semibold text-emerald-300">
            +{formatCurrency(totalUplift, true)}/mo potential
          </span>
        </div>
      }
    >
      {/* Summary header */}
      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-purple-500/8 border border-purple-500/20 mb-4">
        <div className="size-9 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0">
          <Zap size={16} className="text-purple-400" />
        </div>
        <div>
          <p className="text-xs font-semibold text-purple-200">Total Potential MRC Uplift</p>
          <p className="text-base font-bold text-white">{formatCurrency(totalUplift, true)}<span className="text-xs text-zinc-500 font-normal"> per month</span></p>
        </div>
      </div>

      {/* Opportunity cards */}
      <div className="space-y-3">
        {targets.map((target, i) => {
          const currentProducts = target.currentProductIds
            .map(id => productMap.get(id))
            .filter(Boolean)
          const recommendedProducts = target.recommendedProductIds
            .map(id => productMap.get(id))
            .filter(Boolean)
          const pMeta = PRIORITY_META[target.priority]

          return (
            <motion.div
              key={target.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.07 }}
              className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800/40 transition-colors"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-200 mb-0.5">{target.opportunity}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <p className="text-sm font-bold text-emerald-400">+{formatCurrency(target.estimatedMRCUplift ?? 0, true)}/mo</p>
                  <Badge variant={pMeta.variant} size="sm">{target.priority}</Badge>
                </div>
              </div>

              {/* Product flow */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Current products */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-600">Current:</span>
                  <div className="flex gap-1 flex-wrap">
                    {currentProducts.map(p => (
                      <span key={p!.id} className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800 text-zinc-400">
                        <Package size={9} />
                        {p!.name}
                      </span>
                    ))}
                  </div>
                </div>

                <ArrowRight size={12} className="text-zinc-700 shrink-0" />

                {/* Recommended products */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-600">Recommend:</span>
                  <div className="flex gap-1 flex-wrap">
                    {recommendedProducts.map(p => (
                      <span
                        key={p!.id}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border"
                        style={{ color: pMeta.color, borderColor: `${pMeta.color}40`, background: `${pMeta.color}10` }}
                      >
                        <Zap size={9} />
                        {p!.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </ChartCard>
  )
}
