import { motion } from 'framer-motion'
import { HeartPulse } from 'lucide-react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const HEALTH_TIERS = [
  { key: 'excellentCount' as const, label: 'Excellent', color: COLORS.success, textColor: 'text-green-400' },
  { key: 'goodCount' as const, label: 'Good', color: '#3B82F6', textColor: 'text-blue-400' },
  { key: 'warningCount' as const, label: 'Warning', color: COLORS.warning, textColor: 'text-amber-400' },
  { key: 'criticalHealthCount' as const, label: 'Critical', color: COLORS.danger, textColor: 'text-red-400' },
]

export function PortfolioHealth() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <HeartPulse size={14} className="text-pink-400" />
          Customer Health Portfolio
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Health distribution breakdown per Account Manager</p>

        {/* Legend */}
        <div className="flex gap-4 mt-3">
          {HEALTH_TIERS.map(t => (
            <div key={t.key} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full shrink-0" style={{ background: t.color }} />
              <span className="text-[10px] text-zinc-500">{t.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-zinc-800/60">
        {/* Table header */}
        <div className="grid grid-cols-[2fr_3fr_1fr_1fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Account Manager</div>
          <div>Health Distribution</div>
          <div className="text-right">Avg Score</div>
          <div className="text-right">At Risk</div>
        </div>

        <div className="divide-y divide-zinc-800/30">
          {AM_METRICS.map((am, i) => {
            const total = am.customerCount
            const healthColor = am.avgHealth >= 70 ? COLORS.success : am.avgHealth >= 50 ? COLORS.warning : COLORS.danger
            const atRisk = am.criticalCount + am.highRiskCount

            return (
              <motion.div
                key={am.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="grid grid-cols-[2fr_3fr_1fr_1fr] gap-3 items-center px-5 py-3.5 hover:bg-zinc-800/20 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{am.name}</p>
                  <p className="text-[10px] text-zinc-600">{am.customerCount} customers</p>
                </div>

                <div>
                  {total > 0 ? (
                    <>
                      <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
                        {HEALTH_TIERS.map(t => {
                          const count = am[t.key]
                          return count > 0 ? (
                            <motion.div
                              key={t.key}
                              initial={{ flex: 0 }}
                              animate={{ flex: count }}
                              transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: 'easeOut' }}
                              className="h-full"
                              style={{ background: t.color }}
                              title={`${t.label}: ${count}`}
                            />
                          ) : null
                        })}
                      </div>
                      <div className="flex gap-3 mt-1">
                        {HEALTH_TIERS.filter(t => am[t.key] > 0).map(t => (
                          <span key={t.key} className={cn('text-[9px]', t.textColor)}>
                            {am[t.key]} {t.label.slice(0, 3)}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="h-3 bg-zinc-800 rounded-full" />
                  )}
                </div>

                <div className="text-right">
                  <p className="text-xs font-bold" style={{ color: healthColor }}>{am.avgHealth}</p>
                  <p className="text-[10px] text-zinc-600">/100</p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold" style={{ color: atRisk > 0 ? COLORS.danger : COLORS.success }}>
                    {atRisk}
                  </p>
                  {atRisk > 0 && <p className="text-[10px] text-zinc-600">{formatCurrency(am.revAtRisk, true)}</p>}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
