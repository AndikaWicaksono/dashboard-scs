import { motion } from 'framer-motion'
import { ShieldAlert } from 'lucide-react'
import { AM_METRICS, TOTAL_AM_REVENUE } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const sorted = [...AM_METRICS].sort((a, b) => b.revAtRisk - a.revAtRisk)
const maxRisk = Math.max(0, ...sorted.map(a => a.revAtRisk))
const totalRisk = sorted.reduce((s, a) => s + a.revAtRisk, 0)

function riskHeatColor(pct: number): string {
  if (pct >= 70) return COLORS.danger
  if (pct >= 50) return '#F97316'
  if (pct >= 30) return COLORS.warning
  if (pct >= 10) return '#EAB308'
  return COLORS.success
}

export function RiskExposure() {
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
            <ShieldAlert size={14} className="text-red-400" />
            Risk Exposure Analytics
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Revenue at risk and critical customer count per AM</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs font-bold text-red-400">{formatCurrency(totalRisk, true)}</p>
          <p className="text-[10px] text-zinc-500">total at risk</p>
        </div>
      </div>

      {/* Heatmap table */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_2.5fr_0.8fr_0.8fr_1fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Account Manager</div>
          <div>Risk Exposure</div>
          <div className="text-right">Critical</div>
          <div className="text-right">High</div>
          <div className="text-right">Rev at Risk</div>
        </div>

        <div className="divide-y divide-zinc-800/30">
          {sorted.map((am, i) => {
            const exposurePct = am.riskExposurePct
            const heatColor = riskHeatColor(exposurePct)
            const barPct = maxRisk > 0 ? (am.revAtRisk / maxRisk) * 100 : 0

            return (
              <motion.div
                key={am.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className={cn(
                  'grid grid-cols-[2fr_2.5fr_0.8fr_0.8fr_1fr] gap-3 items-center px-5 py-3.5 hover:bg-zinc-800/20 transition-colors',
                  am.criticalCount > 0 && 'bg-red-500/3'
                )}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{am.name}</p>
                  <p className="text-[10px] text-zinc-600">{am.customerCount} customers</p>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: heatColor }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold w-10 text-right shrink-0" style={{ color: heatColor }}>
                      {exposurePct.toFixed(0)}%
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  {am.criticalCount > 0 ? (
                    <span className="text-xs font-bold text-red-400">{am.criticalCount}</span>
                  ) : (
                    <span className="text-xs text-zinc-700">—</span>
                  )}
                </div>

                <div className="text-right">
                  {am.highRiskCount > 0 ? (
                    <span className="text-xs font-semibold text-orange-400">{am.highRiskCount}</span>
                  ) : (
                    <span className="text-xs text-zinc-700">—</span>
                  )}
                </div>

                <div className="text-right">
                  {am.revAtRisk > 0 ? (
                    <p className="text-xs font-semibold" style={{ color: heatColor }}>
                      {formatCurrency(am.revAtRisk, true)}
                    </p>
                  ) : (
                    <span className="text-xs text-green-500/70">No risk</span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Footer summary */}
      <div className="px-5 py-3 border-t border-zinc-800/60 bg-zinc-900/40">
        <div className="flex gap-6 text-xs flex-wrap">
          <div>
            <span className="text-zinc-500">Total at Risk: </span>
            <span className="font-semibold text-red-400">{formatCurrency(totalRisk, true)}</span>
          </div>
          <div>
            <span className="text-zinc-500">% of Portfolio: </span>
            <span className="font-semibold text-white">
              {TOTAL_AM_REVENUE > 0 ? ((totalRisk / TOTAL_AM_REVENUE) * 100).toFixed(1) : 0}%
            </span>
          </div>
          <div>
            <span className="text-zinc-500">Critical AMs: </span>
            <span className="font-semibold text-red-400">
              {sorted.filter(a => a.criticalCount > 0).length}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
