import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ListTodo, Calendar, Clock } from 'lucide-react'
import type { RiskLevel } from '@/types'
import { customers, contracts, crossSellTargets } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

const NOW = new Date('2026-06-17')

type TimeWindow = 'today' | 'week' | 'month'

interface ActionItem {
  customerId: string
  customerName: string
  risk: RiskLevel
  action: string
  priority: 'Critical' | 'High' | 'Medium'
  revenueImpact: number
  reason: string
  daysWindow: number
}

const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success, Medium: COLORS.warning, High: '#F97316', Critical: COLORS.danger,
}
const PRIORITY_STYLE: Record<ActionItem['priority'], { bg: string; text: string }> = {
  Critical: { bg: 'bg-red-500/15', text: 'text-red-400' },
  High: { bg: 'bg-orange-500/15', text: 'text-orange-400' },
  Medium: { bg: 'bg-amber-500/15', text: 'text-amber-400' },
}

function nearestExpiry(customerId: string): number | null {
  const expiring = contracts
    .filter(c => {
      if (c.customerId !== customerId) return false
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      const d = Math.ceil((new Date(c.endDate).getTime() - NOW.getTime()) / 86400000)
      return d > 0
    })
    .map(c => Math.ceil((new Date(c.endDate as string).getTime() - NOW.getTime()) / 86400000))
  return expiring.length > 0 ? Math.min(...expiring) : null
}

function buildActions(): ActionItem[] {
  const totalRev = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
  const crossSellIds = new Set(crossSellTargets.map(t => t.customerId))
  const items: ActionItem[] = []

  for (const c of customers) {
    const days = nearestExpiry(c.id)
    const revPct = totalRev > 0 ? (c.totalRevenue2026 / totalRev) * 100 : 0

    if (c.riskLevel === 'Critical') {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Emergency CRM Outreach',
        priority: 'Critical',
        revenueImpact: c.totalRevenue2026,
        reason: `Critical risk — immediate engagement required to prevent churn`,
        daysWindow: 1,
      })
    } else if (days !== null && days <= 7 && c.totalRevenue2026 > 0) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Contract Renewal Call',
        priority: c.riskLevel === 'High' ? 'Critical' : 'High',
        revenueImpact: c.totalRevenue2026,
        reason: `Contract expires in ${days} days — renewal must start now`,
        daysWindow: 1,
      })
    } else if (c.riskLevel === 'High' && revPct >= 2) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Executive Visit',
        priority: 'High',
        revenueImpact: c.totalRevenue2026,
        reason: `High-value customer (${revPct.toFixed(1)}% portfolio) at high risk`,
        daysWindow: 7,
      })
    } else if (days !== null && days <= 14) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Renewal Discussion',
        priority: 'High',
        revenueImpact: c.totalRevenue2026,
        reason: `Contract expires in ${days} days`,
        daysWindow: 7,
      })
    } else if (c.healthScore < 40) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Health Recovery Plan',
        priority: 'High',
        revenueImpact: c.totalRevenue2026,
        reason: `Health score critically low (${c.healthScore}/100)`,
        daysWindow: 7,
      })
    } else if (days !== null && days <= 30) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Renewal Discussion',
        priority: 'Medium',
        revenueImpact: c.totalRevenue2026,
        reason: `Contract expires in ${days} days — initiate renewal`,
        daysWindow: 30,
      })
    } else if (c.riskLevel === 'High') {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Account Review',
        priority: 'Medium',
        revenueImpact: c.totalRevenue2026,
        reason: `High risk classification — quarterly review required`,
        daysWindow: 30,
      })
    } else if (crossSellIds.has(c.id)) {
      items.push({
        customerId: c.id, customerName: c.name, risk: c.riskLevel,
        action: 'Cross-Sell Pitch',
        priority: 'Medium',
        revenueImpact: c.totalRevenue2026,
        reason: `Cross-sell opportunity identified — expand product adoption`,
        daysWindow: 30,
      })
    }
  }

  return items.sort((a, b) => {
    const pOrder = { Critical: 0, High: 1, Medium: 2 }
    return pOrder[a.priority] - pOrder[b.priority] || b.revenueImpact - a.revenueImpact
  })
}

const ALL_ACTIONS = buildActions()

const WINDOWS: { key: TimeWindow; label: string; icon: React.ReactNode; days: number }[] = [
  { key: 'today', label: 'Today', icon: <Clock size={12} />, days: 1 },
  { key: 'week', label: 'This Week', icon: <Calendar size={12} />, days: 7 },
  { key: 'month', label: 'This Month', icon: <ListTodo size={12} />, days: 30 },
]

export function ActionCenter() {
  const [activeWindow, setActiveWindow] = useState<TimeWindow>('today')

  const { items, counts } = useMemo(() => {
    const counts: Record<TimeWindow, number> = {
      today: ALL_ACTIONS.filter(a => a.daysWindow <= 1).length,
      week: ALL_ACTIONS.filter(a => a.daysWindow <= 7).length,
      month: ALL_ACTIONS.filter(a => a.daysWindow <= 30).length,
    }
    const maxDays = activeWindow === 'today' ? 1 : activeWindow === 'week' ? 7 : 30
    const items = ALL_ACTIONS.filter(a => a.daysWindow <= maxDays)
    return { items, counts }
  }, [activeWindow])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ListTodo size={14} className="text-purple-400" />
              CRM Action Center
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">Operational worklist — prioritized customer actions</p>
          </div>
          <div className="text-right text-[10px] text-zinc-500">
            {items.filter(a => a.priority === 'Critical').length} critical · {items.filter(a => a.priority === 'High').length} high
          </div>
        </div>

        {/* Window tabs */}
        <div className="flex gap-2">
          {WINDOWS.map(w => (
            <button
              key={w.key}
              onClick={() => setActiveWindow(w.key)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border',
                activeWindow === w.key
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700'
              )}
            >
              {w.icon}
              {w.label}
              <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold', activeWindow === w.key ? 'bg-purple-500/20' : 'bg-zinc-800')}>
                {counts[w.key]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-[2.2fr_1.5fr_1fr_0.8fr_0.7fr] gap-2 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider border-t border-zinc-800/60">
            <div>Customer / Reason</div>
            <div>Recommended Action</div>
            <div>Revenue Impact</div>
            <div>Risk</div>
            <div>Priority</div>
          </div>

          <AnimatePresence mode="sync">
            <div className="divide-y divide-zinc-800/30">
              {items.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-sm">No actions scheduled for this window</div>
              ) : (
                items.map((item, i) => {
                  const pStyle = PRIORITY_STYLE[item.priority]
                  return (
                    <motion.div
                      key={item.customerId + item.action}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.015 }}
                      className={cn(
                        'grid grid-cols-[2.2fr_1.5fr_1fr_0.8fr_0.7fr] gap-2 items-start px-5 py-3 hover:bg-zinc-800/30 transition-colors',
                        item.priority === 'Critical' && 'bg-red-500/3'
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{item.customerName}</p>
                        <p className="text-[10px] text-zinc-500 leading-relaxed mt-0.5 line-clamp-2">{item.reason}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-zinc-200">{item.action}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">{formatCurrency(item.revenueImpact, true)}</p>
                      </div>
                      <div>
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                          style={{ background: `${RISK_COLOR[item.risk]}15`, color: RISK_COLOR[item.risk] }}
                        >
                          {item.risk}
                        </span>
                      </div>
                      <div>
                        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-lg', pStyle.bg, pStyle.text)}>
                          {item.priority}
                        </span>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
