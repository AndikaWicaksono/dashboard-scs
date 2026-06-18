import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const RANK_STYLE = [
  { bg: 'bg-amber-500', text: 'text-black' },
  { bg: 'bg-zinc-400', text: 'text-black' },
  { bg: 'bg-amber-700/80', text: 'text-white' },
]

const DIV_INFO: Record<string, { label: string; cls: string }> = {
  'div-eam': { label: 'EAM', cls: 'bg-blue-500/15 text-blue-400' },
  'div-gsam': { label: 'GSAM', cls: 'bg-purple-500/15 text-purple-400' },
}

const maxCustomers = Math.max(...AM_METRICS.map(a => a.customerCount))

export function AMLeaderboard() {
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
            Performance Leaderboard
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">All Account Managers ranked by revenue managed</p>
        </div>
        <div className="text-right text-[10px] text-zinc-500">
          {AM_METRICS.length} managers · {AM_METRICS.reduce((s, a) => s + a.customerCount, 0)} customers
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-[2.5rem_2.8fr_1.6fr_0.8fr_0.8fr_0.9fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-t border-zinc-800/60">
            <div>#</div>
            <div>Account Manager</div>
            <div>Revenue Managed</div>
            <div>Customers</div>
            <div>Contracts</div>
            <div>Avg Health</div>
          </div>

          <div className="divide-y divide-zinc-800/30">
            {AM_METRICS.map((am, i) => {
              const rs = RANK_STYLE[i] ?? { bg: 'bg-zinc-800', text: 'text-zinc-500' }
              const div = DIV_INFO[am.divisionId] ?? { label: '—', cls: 'bg-zinc-800 text-zinc-400' }
              const healthColor = am.avgHealth >= 70 ? COLORS.success : am.avgHealth >= 50 ? COLORS.warning : COLORS.danger

              return (
                <motion.div
                  key={am.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn(
                    'grid grid-cols-[2.5rem_2.8fr_1.6fr_0.8fr_0.8fr_0.9fr] gap-3 items-center px-5 py-3.5 hover:bg-zinc-800/30 transition-colors',
                    i === 0 && 'bg-amber-500/3'
                  )}
                >
                  <div className={cn('size-6 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0', rs.bg, rs.text)}>
                    {i + 1}
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="size-8 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20 flex items-center justify-center shrink-0">
                      <span className="text-[11px] font-bold text-purple-300">{am.code.slice(0, 2).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-white truncate">{am.name}</p>
                        {i === 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 shrink-0">TOP</span>}
                        {am.criticalCount > 0 && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 shrink-0">{am.criticalCount}⚠</span>}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={cn('text-[9px] font-semibold px-1.5 py-0.5 rounded', div.cls)}>{div.label}</span>
                        <span className="text-[10px] text-zinc-600">{am.revShare.toFixed(1)}% portfolio</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-white">{formatCurrency(am.totalRevenue2026, true)}</p>
                    <div className="mt-1.5 h-1 bg-zinc-800/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${am.revPct}%` }}
                        transition={{ duration: 0.7, delay: 0.1 + i * 0.04, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-purple-600 to-pink-500"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-white">{am.customerCount}</p>
                    <div className="mt-1.5 h-1 bg-zinc-800/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(am.customerCount / maxCustomers) * 100}%` }}
                        transition={{ duration: 0.5, delay: 0.15 + i * 0.04 }}
                        className="h-full rounded-full bg-blue-500/60"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-zinc-300">{am.contractCount}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold" style={{ color: healthColor }}>{am.avgHealth}</p>
                    <p className="text-[10px] text-zinc-600">/100</p>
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
