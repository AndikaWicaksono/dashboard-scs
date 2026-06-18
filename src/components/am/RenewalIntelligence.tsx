import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, AlertTriangle } from 'lucide-react'
import { AM_METRICS } from './_amMetrics'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type Window = '30' | '60' | '90' | '180'

const WINDOWS: { key: Window; label: string; urgencyColor: string }[] = [
  { key: '30', label: '30 Days', urgencyColor: 'text-red-400' },
  { key: '60', label: '60 Days', urgencyColor: 'text-orange-400' },
  { key: '90', label: '90 Days', urgencyColor: 'text-amber-400' },
  { key: '180', label: '180 Days', urgencyColor: 'text-zinc-400' },
]

function getExpiringCount(am: typeof AM_METRICS[0], w: Window): number {
  if (w === '30') return am.expiringIn30
  if (w === '60') return am.expiringIn60
  if (w === '90') return am.expiringIn90
  return am.expiringIn180
}

function getExpiringMRC(am: typeof AM_METRICS[0], w: Window): number {
  if (w === '30') return am.expiringMRC30
  return am.expiringMRC90
}

export function RenewalIntelligence() {
  const [activeWindow, setActiveWindow] = useState<Window>('30')

  const filtered = AM_METRICS
    .map(am => ({ ...am, expCount: getExpiringCount(am, activeWindow), mrc: getExpiringMRC(am, activeWindow) }))
    .filter(am => am.expCount > 0)
    .sort((a, b) => b.mrc - a.mrc)

  const totalExpiring = filtered.reduce((s, a) => s + a.expCount, 0)
  const totalMRC = filtered.reduce((s, a) => s + a.mrc, 0)

  const windowCounts: Record<Window, number> = {
    '30': AM_METRICS.reduce((s, a) => s + a.expiringIn30, 0),
    '60': AM_METRICS.reduce((s, a) => s + a.expiringIn60, 0),
    '90': AM_METRICS.reduce((s, a) => s + a.expiringIn90, 0),
    '180': AM_METRICS.reduce((s, a) => s + a.expiringIn180, 0),
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <RefreshCw size={14} className="text-blue-400" />
          Renewal Intelligence
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Expiring contracts grouped by Account Manager per time window</p>

        <div className="flex gap-2 mt-3 flex-wrap">
          {WINDOWS.map(w => (
            <button
              key={w.key}
              onClick={() => setActiveWindow(w.key)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                activeWindow === w.key
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700'
              )}
            >
              {w.label}
              <span className={cn(
                'px-1.5 py-0.5 rounded text-[10px] font-bold',
                activeWindow === w.key ? 'bg-purple-500/20' : 'bg-zinc-800'
              )}>
                {windowCounts[w.key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary strip */}
      <div className="flex gap-4 px-5 py-3 border-t border-zinc-800/60 bg-zinc-900/40">
        <div>
          <p className="text-[10px] text-zinc-500">Contracts Expiring</p>
          <p className="text-sm font-bold text-white">{totalExpiring}</p>
        </div>
        <div className="w-px bg-zinc-800" />
        <div>
          <p className="text-[10px] text-zinc-500">MRC at Risk</p>
          <p className="text-sm font-bold text-amber-400">{formatCurrency(totalMRC, true)}/mo</p>
        </div>
        <div className="w-px bg-zinc-800" />
        <div>
          <p className="text-[10px] text-zinc-500">AMs Affected</p>
          <p className="text-sm font-bold text-white">{filtered.length}</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeWindow}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-sm">
              No contracts expiring within {activeWindow} days
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[2fr_1fr_1.2fr_1.2fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-b border-zinc-800/40">
                <div>Account Manager</div>
                <div className="text-right">Contracts</div>
                <div className="text-right">MRC/mo</div>
                <div className="text-right">Revenue Portfolio</div>
              </div>
              <div className="divide-y divide-zinc-800/30">
                {filtered.map((am, i) => (
                  <motion.div
                    key={am.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className={cn(
                      'grid grid-cols-[2fr_1fr_1.2fr_1.2fr] gap-3 items-center px-5 py-3.5 hover:bg-zinc-800/20 transition-colors',
                      am.expCount > 0 && activeWindow === '30' && 'bg-red-500/3'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-white truncate">{am.name}</p>
                        {activeWindow === '30' && am.expCount > 0 && (
                          <AlertTriangle size={10} className="text-red-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-600 mt-0.5">{am.customerCount} customers</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-white">{am.expCount}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold" style={{ color: am.mrc > 0 ? COLORS.warning : COLORS.textMuted }}>
                        {am.mrc > 0 ? formatCurrency(am.mrc, true) : '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-300">{formatCurrency(am.totalRevenue2026, true)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}
