import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, AlertTriangle, Clock, AlertCircle } from 'lucide-react'
import type { RiskLevel } from '@/types'
import { contracts, customerMap, productMap } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-17')

function daysLeft(endDate: string | null): number | null {
  if (!endDate || endDate === 'Autorenewed') return null
  const exp = new Date(endDate)
  return Math.ceil((exp.getTime() - NOW.getTime()) / 86400000)
}

function formatDate(d: string | null): string {
  if (!d || d === 'Autorenewed') return '—'
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const WINDOWS = [
  { label: '30 Days', days: 30, icon: AlertCircle, color: COLORS.danger },
  { label: '60 Days', days: 60, icon: AlertTriangle, color: '#F97316' },
  { label: '90 Days', days: 90, icon: Clock, color: COLORS.warning },
  { label: '180 Days', days: 180, icon: Calendar, color: COLORS.primary },
]

const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success,
  Medium: COLORS.warning,
  High: '#F97316',
  Critical: COLORS.danger,
}

export function ContractExpiryCenter() {
  const [activeWindow, setActiveWindow] = useState(90)

  const { expiringContracts, windowCounts } = useMemo(() => {
    const qualifying = contracts.filter(c => {
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const d = daysLeft(c.endDate)
      return d !== null && d > 0 && d <= 180
    })

    const counts = WINDOWS.reduce<Record<number, number>>((acc, w) => {
      acc[w.days] = qualifying.filter(c => {
        const d = daysLeft(c.endDate as string)
        return d !== null && d <= w.days
      }).length
      return acc
    }, {})

    const filtered = qualifying
      .filter(c => {
        const d = daysLeft(c.endDate as string)
        return d !== null && d <= activeWindow
      })
      .map(c => {
        const customer = customerMap.get(c.customerId)
        const product = productMap.get(c.productId)
        const days = daysLeft(c.endDate as string)!
        return { contract: c, customer, product, days }
      })
      .sort((a, b) => a.days - b.days)

    return { expiringContracts: filtered, windowCounts: counts }
  }, [activeWindow])

  function urgencyStyle(days: number) {
    if (days <= 14) return { row: 'bg-red-500/5 border-l-2 border-l-red-500/60', badge: 'bg-red-500/15 text-red-400', text: 'text-red-400' }
    if (days <= 30) return { row: 'bg-red-500/3 border-l-2 border-l-orange-500/40', badge: 'bg-orange-500/15 text-orange-400', text: 'text-orange-400' }
    if (days <= 60) return { row: 'bg-amber-500/3 border-l-2 border-l-amber-500/40', badge: 'bg-amber-500/15 text-amber-400', text: 'text-amber-400' }
    return { row: '', badge: 'bg-purple-500/10 text-purple-400', text: 'text-purple-400' }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-0">
        <h3 className="text-sm font-semibold text-white">Contract Expiry Center</h3>
        <p className="text-xs text-zinc-500 mt-0.5">Contracts approaching expiry — sorted by urgency</p>

        {/* Window tabs */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {WINDOWS.map(w => {
            const Icon = w.icon
            const active = activeWindow === w.days
            return (
              <button
                key={w.days}
                onClick={() => setActiveWindow(w.days)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border',
                  active
                    ? 'text-white border-transparent'
                    : 'text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700'
                )}
                style={active ? { background: `${w.color}25`, borderColor: `${w.color}40`, color: w.color } : {}}
              >
                <Icon size={11} />
                {w.label}
                <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold', active ? 'bg-white/10' : 'bg-zinc-800')}>
                  {windowCounts[w.days] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="p-5 pt-3">
        {expiringContracts.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 text-sm">No contracts expiring within {activeWindow} days</div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Header */}
              <div className="grid grid-cols-[2.5fr_1.5fr_1fr_1fr_0.8fr_0.8fr] gap-2 px-3 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
                <div>Customer / Contract</div>
                <div>Product</div>
                <div>MRC</div>
                <div>Expiry Date</div>
                <div>Days Left</div>
                <div>Risk</div>
              </div>

              <AnimatePresence mode="sync">
                <div className="space-y-1">
                  {expiringContracts.map(({ contract, customer, product, days }, i) => {
                    const style = urgencyStyle(days)
                    return (
                      <motion.div
                        key={contract.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02 }}
                        className={cn(
                          'grid grid-cols-[2.5fr_1.5fr_1fr_1fr_0.8fr_0.8fr] gap-2 items-center px-3 py-2.5 rounded-lg',
                          style.row || 'hover:bg-zinc-800/40'
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{customer?.name ?? contract.customerId}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{contract.projectName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-300 truncate">{product?.code ?? '—'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-white">
                            {contract.mrc ? formatCurrency(contract.mrc, true) : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-300">{formatDate(contract.endDate as string | null)}</p>
                        </div>
                        <div>
                          <span className={cn('text-xs font-bold px-2 py-0.5 rounded-lg', style.badge)}>
                            {days}d
                          </span>
                        </div>
                        <div>
                          {customer && (
                            <span
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-lg"
                              style={{
                                background: `${RISK_COLOR[customer.riskLevel]}15`,
                                color: RISK_COLOR[customer.riskLevel],
                              }}
                            >
                              {customer.riskLevel}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
