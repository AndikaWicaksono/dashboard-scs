import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, AlertTriangle, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react'
import type { Customer, ContractStatus } from '@/types'
import { contracts, productMap } from '@/data'
import { ChartCard } from '@/components/common'
import { Badge } from '@/components/ui'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

type TabKey = 'all' | 'active' | 'expiring' | 'expired'

const NOW = new Date('2026-06-17')

function daysLeft(endDate: string | null | 'Autorenewed'): number | null {
  if (!endDate || endDate === 'Autorenewed') return null
  return Math.ceil((new Date(endDate).getTime() - NOW.getTime()) / 86400000)
}

function fmtDate(d: string | null | 'Autorenewed') {
  if (!d) return '—'
  if (d === 'Autorenewed') return 'Autorenewed'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const STATUS_META: Record<ContractStatus, { label: string; icon: React.ReactNode; variant: 'success' | 'warning' | 'danger' | 'neutral' | 'accent' }> = {
  Active:      { label: 'Active',      icon: <CheckCircle2 size={11} />,  variant: 'success' },
  Autorenewed: { label: 'Autorenewed', icon: <RefreshCw size={11} />,     variant: 'accent' },
  Expiring:    { label: 'Expiring',    icon: <Clock size={11} />,         variant: 'warning' },
  Expired:     { label: 'Expired',     icon: <XCircle size={11} />,       variant: 'neutral' },
  Terminated:  { label: 'Terminated',  icon: <XCircle size={11} />,       variant: 'danger' },
  Pending:     { label: 'Pending',     icon: <Clock size={11} />,         variant: 'neutral' },
}

export function CustomerContractAnalytics({ customer }: Props) {
  const [tab, setTab] = useState<TabKey>('all')

  const customerContracts = useMemo(
    () => contracts.filter(c => c.customerId === customer.id),
    [customer.id]
  )

  const groups = useMemo(() => {
    const active = customerContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
    const expiring = customerContracts.filter(c => {
      const d = daysLeft(c.endDate)
      return d !== null && d > 0 && d <= 90
    })
    const expired = customerContracts.filter(c => c.status === 'Expired' || c.status === 'Terminated')
    return { active, expiring, expired }
  }, [customerContracts])

  const displayed = useMemo(() => {
    if (tab === 'active') return groups.active
    if (tab === 'expiring') return groups.expiring
    if (tab === 'expired') return groups.expired
    return customerContracts
  }, [tab, customerContracts, groups])

  const totalMRC = customerContracts.reduce((s, c) => s + (c.mrc ?? 0), 0)
  const expiredMRC = groups.expiring.reduce((s, c) => s + (c.mrc ?? 0), 0)

  const summaryCards = [
    {
      label: 'Active Contracts',
      count: groups.active.length,
      sub: `${formatCurrency(groups.active.reduce((s, c) => s + (c.mrc ?? 0), 0), true)}/mo MRC`,
      color: COLORS.success,
      icon: <CheckCircle2 size={16} />,
      tab: 'active' as TabKey,
    },
    {
      label: 'Expiring ≤90 Days',
      count: groups.expiring.length,
      sub: `${formatCurrency(expiredMRC, true)} MRC at risk`,
      color: COLORS.warning,
      icon: <AlertTriangle size={16} />,
      tab: 'expiring' as TabKey,
    },
    {
      label: 'Expired / Terminated',
      count: groups.expired.length,
      sub: `${customerContracts.length} total contracts`,
      color: COLORS.danger,
      icon: <XCircle size={16} />,
      tab: 'expired' as TabKey,
    },
  ]

  const TABS: { key: TabKey; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: customerContracts.length },
    { key: 'active', label: 'Active', count: groups.active.length },
    { key: 'expiring', label: 'Expiring', count: groups.expiring.length },
    { key: 'expired', label: 'Expired', count: groups.expired.length },
  ]

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {summaryCards.map((card, i) => (
          <motion.button
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            onClick={() => setTab(t => t === card.tab ? 'all' : card.tab)}
            className={cn(
              'text-left p-4 rounded-xl border transition-colors',
              tab === card.tab
                ? 'bg-zinc-800 border-zinc-700'
                : 'bg-[#18181B] border-zinc-800/80 hover:border-zinc-700/60'
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="size-7 rounded-lg flex items-center justify-center" style={{ background: `${card.color}20`, color: card.color }}>
                {card.icon}
              </div>
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">{card.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{card.count}</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">{card.sub}</p>
          </motion.button>
        ))}
      </div>

      {/* Contract Table */}
      <ChartCard
        title="Contract Details"
        subtitle={`${displayed.length} contracts · Total MRC: ${formatCurrency(totalMRC, true)}/month`}
        index={3}
        minHeight={0}
        badge={
          <div className="flex gap-1">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors',
                  tab === t.key
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'text-zinc-500 hover:text-zinc-300'
                )}
              >
                {t.label} {t.count > 0 && <span className="opacity-60">({t.count})</span>}
              </button>
            ))}
          </div>
        }
      >
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <FileText size={28} className="text-zinc-700 mb-2" />
            <p className="text-sm text-zinc-500">No contracts in this category</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-1">
            {/* Table header */}
            <div className="min-w-[720px] grid grid-cols-[2fr_1fr_1fr_1fr_1fr_0.9fr] text-[10px] font-semibold text-zinc-600 uppercase tracking-wider px-2 py-2 border-b border-zinc-800/60">
              <div>Contract / Project</div>
              <div>Product</div>
              <div>MRC/mo</div>
              <div>Start</div>
              <div>End</div>
              <div>Status</div>
            </div>

            <AnimatePresence mode="popLayout">
              <div className="min-w-[720px] divide-y divide-zinc-800/40">
                {displayed.map((c, i) => {
                  const product = productMap.get(c.productId)
                  const days = daysLeft(c.endDate)
                  const isUrgent = days !== null && days > 0 && days <= 30
                  const isWarning = days !== null && days > 30 && days <= 90
                  const meta = STATUS_META[c.status] ?? STATUS_META.Pending

                  return (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={cn(
                        'grid grid-cols-[2fr_1fr_1fr_1fr_1fr_0.9fr] px-2 py-2.5 items-center hover:bg-zinc-800/30 transition-colors rounded-lg',
                        isUrgent && 'bg-red-500/5 border-l-2 border-red-500/50 rounded-l-none ml-0',
                        isWarning && 'bg-amber-500/5'
                      )}
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-xs font-medium text-zinc-200 truncate">{c.projectName}</p>
                        {c.contractNumber && <p className="text-[10px] text-zinc-600 truncate">#{c.contractNumber}</p>}
                      </div>
                      <div className="text-xs text-zinc-400 truncate pr-2">{product?.name ?? '—'}</div>
                      <div>
                        <p className="text-xs font-semibold text-white">{c.mrc ? formatCurrency(c.mrc, true) : '—'}</p>
                      </div>
                      <div className="text-xs text-zinc-500">{fmtDate(c.startDate)}</div>
                      <div>
                        <p className="text-xs text-zinc-500">{fmtDate(c.endDate)}</p>
                        {days !== null && days > 0 && (
                          <p className={cn('text-[10px] font-semibold', isUrgent ? 'text-red-400' : 'text-amber-400')}>
                            {days}d left
                          </p>
                        )}
                      </div>
                      <div>
                        <Badge variant={meta.variant} size="sm">
                          <span className="flex items-center gap-1">{meta.icon}{meta.label}</span>
                        </Badge>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </AnimatePresence>
          </div>
        )}
      </ChartCard>
    </div>
  )
}
