import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  FileText, CheckCircle2, XCircle, RefreshCw, Award, AlertCircle, CalendarDays,
} from 'lucide-react'
import type { Customer } from '@/types'
import { contracts, opportunities, productMap } from '@/data'
import { ChartCard } from '@/components/common'
import { cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface Props {
  customer: Customer
}

interface TimelineEvent {
  date: Date
  type: 'contract_start' | 'contract_end' | 'contract_renewal' | 'win' | 'loss'
  title: string
  detail: string
  icon: React.ReactNode
  color: string
}

const NOW = new Date('2026-06-17')

export function CustomerTimeline({ customer }: Props) {
  const events = useMemo<TimelineEvent[]>(() => {
    const result: TimelineEvent[] = []

    const myContracts = contracts.filter(c => c.customerId === customer.id)

    myContracts.forEach(c => {
      const product = productMap.get(c.productId)
      const pName = product?.name ?? 'Service'

      if (c.startDate) {
        result.push({
          date: new Date(c.startDate),
          type: 'contract_start',
          title: `Contract Started: ${pName}`,
          detail: c.projectName + (c.mrc ? ` · MRC ${(c.mrc / 1e6).toFixed(1)}M/mo` : ''),
          icon: <FileText size={12} />,
          color: COLORS.primary,
        })
      }

      if (c.status === 'Autorenewed') {
        const renewDate = c.bastDate ? new Date(c.bastDate) : (c.startDate ? new Date(c.startDate) : null)
        if (renewDate) {
          result.push({
            date: renewDate,
            type: 'contract_renewal',
            title: `Contract Autorenewed: ${pName}`,
            detail: `${c.projectName} · Autorenewed successfully`,
            icon: <RefreshCw size={12} />,
            color: COLORS.accent,
          })
        }
      }

      if (c.endDate && c.endDate !== 'Autorenewed' && c.status !== 'Active' && c.status !== 'Autorenewed') {
        const endD = new Date(c.endDate)
        result.push({
          date: endD,
          type: 'contract_end',
          title: `Contract ${c.status}: ${pName}`,
          detail: c.projectName,
          icon: c.status === 'Terminated' ? <XCircle size={12} /> : <AlertCircle size={12} />,
          color: c.status === 'Terminated' ? COLORS.danger : '#71717A',
        })
      }
    })

    // Match opportunities by customer name
    const nameNorm = customer.name.toLowerCase()
    const matchedOpps = opportunities.filter(o =>
      o.customerName.toLowerCase().includes(nameNorm.split(' ')[0]) ||
      nameNorm.includes(o.customerName.toLowerCase().split(' ')[0])
    )

    matchedOpps.forEach(o => {
      if (o.status === 'Win' || o.status === 'Lost') {
        const rawPeriod = o.period
        let date = NOW
        if (rawPeriod) {
          const parsed = new Date(rawPeriod)
          if (!isNaN(parsed.getTime())) date = parsed
        }
        result.push({
          date,
          type: o.status === 'Win' ? 'win' : 'loss',
          title: o.status === 'Win' ? `Opportunity Won` : `Opportunity Lost`,
          detail: o.description + (o.competitor ? ` · Lost to ${o.competitor}` : ''),
          icon: o.status === 'Win' ? <Award size={12} /> : <XCircle size={12} />,
          color: o.status === 'Win' ? COLORS.success : COLORS.danger,
        })
      }
    })

    // Sort: most recent first
    return result.sort((a, b) => b.date.getTime() - a.date.getTime())
  }, [customer])

  function fmtEventDate(d: Date) {
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  function isFuture(d: Date) {
    return d > NOW
  }

  return (
    <ChartCard
      title="Activity Timeline"
      subtitle="Contract events and opportunity outcomes"
      index={8}
      minHeight={0}
      badge={<span className="text-[10px] text-zinc-500">{events.length} events</span>}
    >
      {events.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <CalendarDays size={28} className="text-zinc-700 mb-2" />
          <p className="text-sm text-zinc-500">No timeline events available</p>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[15px] top-2 bottom-2 w-px bg-zinc-800" />

          <div className="space-y-4 pl-9">
            {events.map((event, i) => {
              const future = isFuture(event.date)
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.04 }}
                  className="relative"
                >
                  {/* Dot */}
                  <div
                    className={cn(
                      'absolute -left-[26px] size-[13px] rounded-full border-2 border-[#18181B] flex items-center justify-center top-0.5',
                      future ? 'opacity-50' : ''
                    )}
                    style={{ background: event.color }}
                  />

                  {/* Content */}
                  <div className={cn(
                    'p-3 rounded-xl border transition-colors hover:bg-zinc-800/30',
                    future ? 'border-zinc-800/40 bg-zinc-900/20' : 'border-zinc-800/60 bg-zinc-900/30'
                  )}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span style={{ color: event.color }}>{event.icon}</span>
                        <p className={cn('text-xs font-semibold truncate', future ? 'text-zinc-500' : 'text-zinc-200')}>
                          {event.title}
                        </p>
                        {future && (
                          <span className="text-[9px] bg-zinc-700/50 text-zinc-500 px-1.5 py-0.5 rounded shrink-0">Upcoming</span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-600 shrink-0">{fmtEventDate(event.date)}</p>
                    </div>
                    {event.detail && (
                      <p className="text-[10px] text-zinc-600 mt-1 leading-relaxed line-clamp-2">{event.detail}</p>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </ChartCard>
  )
}
