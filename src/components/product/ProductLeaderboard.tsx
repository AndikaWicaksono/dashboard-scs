import { motion } from 'framer-motion'
import { Trophy, Star, Zap, TrendingUp } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

const MAX_REV = PRODUCT_METRICS[0]?.totalRevenue ?? 1
const HIGHEST_CUSTOMERS = Math.max(1, ...PRODUCT_METRICS.map(p => p.customerCount))

const RANK_STYLE: Record<number, { bg: string; text: string; border: string; label: string }> = {
  0: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', label: '🥇' },
  1: { bg: 'bg-zinc-400/10', text: 'text-zinc-400', border: 'border-zinc-400/30', label: '🥈' },
  2: { bg: 'bg-orange-700/10', text: 'text-orange-600', border: 'border-orange-700/30', label: '🥉' },
}

const FALLBACK_RANK = { bg: 'bg-zinc-800/60', text: 'text-zinc-500', border: 'border-zinc-700/30', label: '' }

export function ProductLeaderboard() {
  const revenueLeader = PRODUCT_METRICS[0]
  const growthLeader = [...PRODUCT_METRICS].sort((a, b) => b.growthPct - a.growthPct)[0]
  const adoptionLeader = [...PRODUCT_METRICS].sort((a, b) => b.customerCount - a.customerCount)[0]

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
            <Trophy size={14} className="text-amber-400" />
            Product Leaderboard
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Ranked by revenue — leader badges for each category</p>
        </div>
        <div className="flex gap-2 text-[10px]">
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-400 font-semibold">
            <Trophy size={10} /> Revenue
          </span>
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/10 text-green-400 font-semibold">
            <TrendingUp size={10} /> Growth
          </span>
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 font-semibold">
            <Star size={10} /> Adoption
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="grid grid-cols-[2.5rem_2fr_1.2fr_0.8fr_0.8fr_0.8fr_0.8fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-t border-zinc-800/60">
        <div>#</div>
        <div>Product</div>
        <div className="text-right">Revenue</div>
        <div className="text-right">Share</div>
        <div className="text-center">Customers</div>
        <div className="text-center">Contracts</div>
        <div className="text-center">Health</div>
      </div>

      <div className="divide-y divide-zinc-800/30">
        {PRODUCT_METRICS.map((product, i) => {
          const rank = RANK_STYLE[i] ?? FALLBACK_RANK
          const revPct = MAX_REV > 0 ? (product.totalRevenue / MAX_REV) * 100 : 0
          const custPct = HIGHEST_CUSTOMERS > 0 ? (product.customerCount / HIGHEST_CUSTOMERS) * 100 : 0
          const isRevLeader = product.id === revenueLeader?.id
          const isGrowthLeader = product.id === growthLeader?.id
          const isAdoptionLeader = product.id === adoptionLeader?.id

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="grid grid-cols-[2.5rem_2fr_1.2fr_0.8fr_0.8fr_0.8fr_0.8fr] gap-2 items-center px-5 py-4 hover:bg-zinc-800/20 transition-colors"
            >
              {/* Rank */}
              <div className={cn('size-8 rounded-xl flex items-center justify-center text-xs font-bold border', rank.bg, rank.text, rank.border)}>
                {rank.label || `${i + 1}`}
              </div>

              {/* Product name */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-bold text-white">{product.name}</span>
                  <span
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded"
                    style={{ background: `${product.color}20`, color: product.color }}
                  >
                    {product.code}
                  </span>
                  {isRevLeader && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 flex items-center gap-0.5">
                      <Trophy size={8} /> REV
                    </span>
                  )}
                  {isGrowthLeader && product.growthPct > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 flex items-center gap-0.5">
                      <TrendingUp size={8} /> GRW
                    </span>
                  )}
                  {isAdoptionLeader && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 flex items-center gap-0.5">
                      <Star size={8} /> ADO
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-500 truncate">{product.fullName}</p>
                {/* Revenue bar */}
                <div className="mt-1.5 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${revPct}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: product.color }}
                  />
                </div>
              </div>

              {/* Revenue */}
              <div className="text-right">
                <p className="text-xs font-bold text-white">{formatCurrency(product.totalRevenue, true)}</p>
                {product.growthPct !== 0 && (
                  <p className={cn('text-[10px]', product.growthPct > 0 ? 'text-green-400' : 'text-red-400')}>
                    {product.growthPct > 0 ? '+' : ''}{product.growthPct.toFixed(1)}%
                  </p>
                )}
              </div>

              {/* Share */}
              <div className="text-right">
                <p className="text-xs font-semibold text-zinc-300">{product.revShare.toFixed(1)}%</p>
              </div>

              {/* Customers */}
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs font-semibold text-white">{product.customerCount}</p>
                <div className="w-8 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${custPct}%` }}
                    transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                    className="h-full rounded-full bg-cyan-500/70"
                  />
                </div>
              </div>

              {/* Contracts */}
              <div className="text-center">
                <p className="text-xs font-semibold text-zinc-300">{product.contractCount}</p>
              </div>

              {/* Health */}
              <div className="text-center">
                <p className={cn('text-xs font-semibold',
                  product.avgHealthScore >= 80 ? 'text-green-400' :
                  product.avgHealthScore >= 60 ? 'text-amber-400' :
                  product.avgHealthScore >= 40 ? 'text-orange-400' : 'text-red-400'
                )}>
                  {product.avgHealthScore}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Footer legend */}
      <div className="px-5 py-3 border-t border-zinc-800/60 flex gap-4">
        <div className="flex items-center gap-1.5">
          <Zap size={10} className="text-zinc-500" />
          <span className="text-[10px] text-zinc-500">GRW = Growth Leader (Jan→May)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Star size={10} className="text-zinc-500" />
          <span className="text-[10px] text-zinc-500">ADO = Adoption Leader (most customers)</span>
        </div>
      </div>
    </motion.div>
  )
}
