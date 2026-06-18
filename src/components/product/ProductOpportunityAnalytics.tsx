import { motion } from 'framer-motion'
import { Target, Trophy, XCircle } from 'lucide-react'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { opportunities } from '@/data'

// Global opportunity summary
const totalOpps = opportunities.length
const totalWins = opportunities.filter(o => o.status === 'Win').length
const totalLosses = opportunities.filter(o => o.status === 'Lost').length
const totalWinRev = opportunities.filter(o => o.status === 'Win').reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
const totalLossRev = opportunities.filter(o => o.status === 'Lost').reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
const globalWinRate = totalOpps > 0 ? Math.round((totalWins / totalOpps) * 100) : 0

const productsWithOpps = PRODUCT_METRICS.filter(p => p.oppWins + p.oppLosses > 0)

export function ProductOpportunityAnalytics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Target size={14} className="text-pink-400" />
          Opportunity Intelligence
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Win/Loss analysis from opportunities pipeline grouped by product</p>
      </div>

      {/* Global KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-5 pb-4">
        {[
          { label: 'Total Opportunities', value: totalOpps, color: 'text-white', sub: 'pipeline' },
          { label: 'Won', value: totalWins, color: 'text-green-400', sub: formatCurrency(totalWinRev, true) },
          { label: 'Lost', value: totalLosses, color: 'text-red-400', sub: formatCurrency(totalLossRev, true) },
          { label: 'Win Rate', value: `${globalWinRate}%`, color: 'text-purple-400', sub: 'overall' },
        ].map(kpi => (
          <div key={kpi.label} className="bg-zinc-900/60 rounded-xl p-3 text-center">
            <p className={`text-lg font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-[10px] text-zinc-400 font-medium">{kpi.label}</p>
            <p className="text-[9px] text-zinc-600">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Per-product breakdown */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_0.6fr_0.6fr_1fr_1fr_0.8fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Product</div>
          <div className="text-center">Wins</div>
          <div className="text-center">Losses</div>
          <div className="text-right">Win Revenue</div>
          <div className="text-right">Loss Revenue</div>
          <div className="text-center">Win Rate</div>
        </div>
        <div className="divide-y divide-zinc-800/30">
          {productsWithOpps.length > 0 ? productsWithOpps.map((product, i) => {
            const total = product.oppWins + product.oppLosses
            const winRate = total > 0 ? Math.round((product.oppWins / total) * 100) : 0
            const winPct = total > 0 ? (product.oppWins / total) * 100 : 0
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                className="grid grid-cols-[2fr_0.6fr_0.6fr_1fr_1fr_0.8fr] gap-2 items-center px-5 py-4 hover:bg-zinc-800/20 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="size-2 rounded-full shrink-0" style={{ background: product.color }} />
                    <span className="text-xs font-semibold text-white">{product.name}</span>
                  </div>
                  {/* Win/Loss proportional bar */}
                  <div className="flex h-1.5 rounded-full overflow-hidden bg-zinc-800 mt-1 max-w-[120px]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${winPct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                      className="h-full bg-green-500"
                    />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${100 - winPct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
                      className="h-full bg-red-500/50"
                    />
                  </div>
                </div>
                <div className="text-center">
                  {product.oppWins > 0 ? (
                    <span className="flex items-center justify-center gap-1 text-xs font-bold text-green-400">
                      <Trophy size={10} /> {product.oppWins}
                    </span>
                  ) : <span className="text-zinc-700 text-xs">—</span>}
                </div>
                <div className="text-center">
                  {product.oppLosses > 0 ? (
                    <span className="flex items-center justify-center gap-1 text-xs font-bold text-red-400">
                      <XCircle size={10} /> {product.oppLosses}
                    </span>
                  ) : <span className="text-zinc-700 text-xs">—</span>}
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-green-400">{formatCurrency(product.oppWinRevenue, true)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-red-400">{product.oppLossRevenue > 0 ? formatCurrency(product.oppLossRevenue, true) : '—'}</p>
                </div>
                <div className="text-center">
                  <span className={cn(
                    'text-xs font-bold px-2 py-0.5 rounded-lg',
                    winRate >= 70 ? 'bg-green-500/15 text-green-400' :
                    winRate >= 50 ? 'bg-amber-500/15 text-amber-400' :
                    'bg-red-500/15 text-red-400'
                  )}>
                    {winRate}%
                  </span>
                </div>
              </motion.div>
            )
          }) : (
            <div className="px-5 py-6 text-center text-xs text-zinc-600">No opportunity data available by product.</div>
          )}
        </div>
      </div>

      {/* Loss reasons */}
      {opportunities.filter(o => o.status === 'Lost' && o.lostReason).length > 0 && (
        <div className="border-t border-zinc-800/60 px-5 py-4">
          <p className="text-xs font-semibold text-zinc-400 mb-3">Loss Reasons</p>
          <div className="space-y-2">
            {opportunities.filter(o => o.status === 'Lost' && o.lostReason).map((opp, i) => (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-3 py-2 px-3 rounded-xl bg-red-500/5 border border-red-500/10"
              >
                <XCircle size={12} className="text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-zinc-300 truncate">{opp.customerName}</p>
                  <p className="text-[10px] text-zinc-500 leading-relaxed">{opp.lostReason}</p>
                </div>
                <span className="text-[10px] font-semibold text-red-400 shrink-0">{formatCurrency(opp.totalRevenue ?? 0, true)}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
