import { motion } from 'framer-motion'
import { Target, CheckCircle, XCircle } from 'lucide-react'
import { opportunities, divisions, productMap } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type DivGroup = { divId: string; label: string; wins: typeof opportunities; losses: typeof opportunities }

const divGroups: DivGroup[] = divisions
  .filter(d => d.id === 'div-eam' || d.id === 'div-gsam')
  .map(d => ({
    divId: d.id,
    label: d.code,
    wins: opportunities.filter(o => o.divisionId === d.id && o.status === 'Win'),
    losses: opportunities.filter(o => o.divisionId === d.id && o.status === 'Lost'),
  }))

const totalWins = opportunities.filter(o => o.status === 'Win').length
const totalLosses = opportunities.filter(o => o.status === 'Lost').length
const totalRevWon = opportunities.filter(o => o.status === 'Win').reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
const totalRevLost = opportunities.filter(o => o.status === 'Lost').reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
const overallWinRate = opportunities.length > 0 ? Math.round((totalWins / opportunities.length) * 100) : 0

export function OpportunityPerformance() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Won', value: totalWins, color: COLORS.success, bg: 'bg-green-500/10', icon: <CheckCircle size={14} className="text-green-400" /> },
          { label: 'Total Lost', value: totalLosses, color: COLORS.danger, bg: 'bg-red-500/10', icon: <XCircle size={14} className="text-red-400" /> },
          { label: 'Win Rate', value: `${overallWinRate}%`, color: '#A855F7', bg: 'bg-purple-500/10', icon: <Target size={14} className="text-purple-400" /> },
          { label: 'Revenue Won', value: formatCurrency(totalRevWon, true), color: COLORS.success, bg: 'bg-green-500/10', icon: <CheckCircle size={14} className="text-green-400" /> },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-[#18181B] border border-zinc-800/80 rounded-2xl p-4"
          >
            <div className={cn('size-7 rounded-lg flex items-center justify-center mb-2.5', kpi.bg)}>
              {kpi.icon}
            </div>
            <p className="text-xs text-zinc-500 mb-0.5">{kpi.label}</p>
            <p className="text-lg font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Per division breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {divGroups.map((dg, di) => {
          const total = dg.wins.length + dg.losses.length
          const winRate = total > 0 ? Math.round((dg.wins.length / total) * 100) : 0
          const revWon = dg.wins.reduce((s, o) => s + (o.totalRevenue ?? 0), 0)

          return (
            <motion.div
              key={dg.divId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + di * 0.08 }}
              className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
            >
              <div className="px-5 pt-4 pb-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{dg.label} Division</p>
                  <p className="text-[10px] text-zinc-500">{total} opportunities tracked</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold" style={{ color: winRate >= 70 ? COLORS.success : winRate >= 50 ? COLORS.warning : COLORS.danger }}>
                    {winRate}%
                  </p>
                  <p className="text-[10px] text-zinc-500">win rate</p>
                </div>
              </div>

              {/* Win/Loss bar */}
              <div className="px-5 pb-3">
                <div className="flex h-2.5 rounded-full overflow-hidden gap-0.5">
                  {dg.wins.length > 0 && (
                    <motion.div
                      initial={{ flex: 0 }}
                      animate={{ flex: dg.wins.length }}
                      transition={{ duration: 0.6, delay: 0.3 + di * 0.08 }}
                      className="h-full rounded-full"
                      style={{ background: COLORS.success }}
                    />
                  )}
                  {dg.losses.length > 0 && (
                    <motion.div
                      initial={{ flex: 0 }}
                      animate={{ flex: dg.losses.length }}
                      transition={{ duration: 0.6, delay: 0.3 + di * 0.08 }}
                      className="h-full rounded-full"
                      style={{ background: COLORS.danger }}
                    />
                  )}
                </div>
                <div className="flex gap-4 mt-1.5">
                  <span className="text-[10px] text-green-400">{dg.wins.length} Won</span>
                  <span className="text-[10px] text-red-400">{dg.losses.length} Lost</span>
                  <span className="text-[10px] text-zinc-500">{formatCurrency(revWon, true)} revenue secured</span>
                </div>
              </div>

              {/* Wins list */}
              {dg.wins.length > 0 && (
                <div className="border-t border-zinc-800/60">
                  <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider px-5 py-2">Won Opportunities</p>
                  <div className="divide-y divide-zinc-800/30">
                    {dg.wins.map(opp => (
                      <div key={opp.id} className="px-5 py-2.5 flex items-start gap-3">
                        <CheckCircle size={12} className="text-green-500 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-white leading-snug line-clamp-2">{opp.description}</p>
                          <div className="flex gap-3 mt-0.5">
                            <span className="text-[10px] text-zinc-500">{opp.customerName}</span>
                            {opp.totalRevenue > 0 && (
                              <span className="text-[10px] font-semibold text-green-400">
                                {formatCurrency(opp.totalRevenue, true)}
                              </span>
                            )}
                          </div>
                        </div>
                        {opp.productId && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 shrink-0">
                            {productMap.get(opp.productId)?.code ?? opp.productId}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Losses list */}
              {dg.losses.length > 0 && (
                <div className="border-t border-zinc-800/60">
                  <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider px-5 py-2">Lost Opportunities</p>
                  <div className="divide-y divide-zinc-800/30">
                    {dg.losses.map(opp => (
                      <div key={opp.id} className="px-5 py-2.5 flex items-start gap-3">
                        <XCircle size={12} className="text-red-500/70 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-zinc-400 leading-snug line-clamp-1">{opp.description}</p>
                          <div className="flex gap-3 mt-0.5 flex-wrap">
                            <span className="text-[10px] text-zinc-500">{opp.customerName}</span>
                            {opp.lostReason && (
                              <span className="text-[10px] text-red-400/70">Reason: {opp.lostReason.slice(0, 40)}{opp.lostReason.length > 40 ? '…' : ''}</span>
                            )}
                            {opp.totalRevenue > 0 && (
                              <span className="text-[10px] text-zinc-500">{formatCurrency(opp.totalRevenue, true)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
