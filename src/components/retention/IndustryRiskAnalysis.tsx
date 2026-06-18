import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { customers, industryMap } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

interface IndustryRisk {
  industryId: string
  name: string
  totalRevenue: number
  atRisk: number
  riskPct: number
  customerCount: number
  criticalCount: number
  highCount: number
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ payload: IndustryRisk }>
}

function IndustryTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.[0]) return null
  const d = payload[0].payload
  return (
    <div className="bg-[#18181B] border border-zinc-700 rounded-xl p-3 shadow-xl min-w-[200px]">
      <p className="text-xs font-semibold text-white mb-2">{d.name}</p>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-4"><span className="text-zinc-500">Total Revenue</span><span className="text-white">{formatCurrency(d.totalRevenue, true)}</span></div>
        <div className="flex justify-between gap-4"><span className="text-zinc-500">Revenue At Risk</span><span className="text-red-400 font-semibold">{formatCurrency(d.atRisk, true)}</span></div>
        <div className="flex justify-between gap-4"><span className="text-zinc-500">Risk Exposure</span><span className="text-orange-400 font-semibold">{d.riskPct.toFixed(1)}%</span></div>
        <div className="flex justify-between gap-4"><span className="text-zinc-500">Customers</span><span className="text-zinc-300">{d.customerCount}</span></div>
        <div className="flex justify-between gap-4"><span className="text-zinc-500">Critical</span><span className="text-red-400">{d.criticalCount}</span></div>
      </div>
    </div>
  )
}

function fmtAxis(v: number) {
  if (v >= 1e9) return `${(v / 1e9).toFixed(0)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)}M`
  return String(v)
}

export function IndustryRiskAnalysis() {
  const industries = useMemo<IndustryRisk[]>(() => {
    const byInd: Record<string, IndustryRisk> = {}
    customers.forEach(c => {
      const ind = industryMap.get(c.industryId)
      if (!byInd[c.industryId]) {
        byInd[c.industryId] = {
          industryId: c.industryId,
          name: ind?.subName ?? c.industryId,
          totalRevenue: 0,
          atRisk: 0,
          riskPct: 0,
          customerCount: 0,
          criticalCount: 0,
          highCount: 0,
        }
      }
      const d = byInd[c.industryId]
      d.totalRevenue += c.totalRevenue2026
      d.customerCount++
      if (c.riskLevel === 'Critical') { d.atRisk += c.totalRevenue2026; d.criticalCount++ }
      else if (c.riskLevel === 'High') { d.atRisk += c.totalRevenue2026; d.highCount++ }
    })

    return Object.values(byInd)
      .map(d => ({ ...d, riskPct: d.totalRevenue > 0 ? (d.atRisk / d.totalRevenue) * 100 : 0 }))
      .sort((a, b) => b.atRisk - a.atRisk)
  }, [])

  const heatColor = (pct: number) => {
    if (pct >= 80) return COLORS.danger
    if (pct >= 60) return '#F97316'
    if (pct >= 40) return COLORS.warning
    if (pct >= 20) return '#EAB308'
    return COLORS.success
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-3">
        <h3 className="text-sm font-semibold text-white">Industry Risk Analysis</h3>
        <p className="text-xs text-zinc-500 mt-0.5">Revenue exposure by industry sector</p>
      </div>

      {/* Bar chart */}
      <div className="px-4 pb-0" style={{ height: Math.max(180, industries.length * 32 + 40) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={industries}
            layout="vertical"
            margin={{ top: 0, right: 60, left: 8, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              tick={{ fontSize: 10, fill: '#A1A1AA' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: string) => v.length > 18 ? v.slice(0, 18) + '…' : v}
            />
            <Tooltip content={<IndustryTooltip />} cursor={{ fill: '#3F3F46', opacity: 0.3 }} />
            <Bar dataKey="atRisk" name="Revenue At Risk" radius={[0, 4, 4, 0]}>
              {industries.map((d, i) => (
                <Cell key={i} fill={heatColor(d.riskPct)} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="px-5 pb-5 pt-4 border-t border-zinc-800/60 mt-4">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_0.6fr] gap-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2">
          <div>Industry</div>
          <div>Revenue At Risk</div>
          <div>Total Revenue</div>
          <div>Risk Exposure</div>
          <div>Crit / High</div>
        </div>
        <div className="space-y-1">
          {industries.map((d, i) => (
            <motion.div
              key={d.industryId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_0.6fr] gap-2 items-center py-2 rounded hover:bg-zinc-800/30"
            >
              <p className="text-xs text-white truncate">{d.name}</p>
              <p className="text-xs font-semibold" style={{ color: heatColor(d.riskPct) }}>
                {d.atRisk > 0 ? formatCurrency(d.atRisk, true) : '—'}
              </p>
              <p className="text-xs text-zinc-400">{formatCurrency(d.totalRevenue, true)}</p>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, d.riskPct)}%`, background: heatColor(d.riskPct) }}
                  />
                </div>
                <span className="text-[10px] text-zinc-400 w-8 text-right">{d.riskPct.toFixed(0)}%</span>
              </div>
              <div className="flex items-center gap-1">
                {d.criticalCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/15 text-red-400">{d.criticalCount}</span>
                )}
                {d.highCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-400">{d.highCount}</span>
                )}
                {d.criticalCount === 0 && d.highCount === 0 && (
                  <span className="text-[10px] text-zinc-600">—</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
