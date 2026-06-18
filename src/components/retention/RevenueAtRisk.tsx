import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import type { RiskLevel } from '@/types'
import { customers, industryMap, areaMap, amMap, accountManagers } from '@/data'
import { formatCurrency, cn } from '@/utils/formatters'
import { COLORS } from '@/constants/colors'

type TabKey = 'customer' | 'industry' | 'area' | 'am'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'customer', label: 'By Customer' },
  { key: 'industry', label: 'By Industry' },
  { key: 'area', label: 'By Area' },
  { key: 'am', label: 'By Account Manager' },
]

const RISK_COLOR: Record<RiskLevel, string> = {
  Low: COLORS.success, Medium: COLORS.warning, High: '#F97316', Critical: COLORS.danger,
}

interface BarEntry { label: string; total: number; atRisk: number; riskPct: number; count: number }

function fmtAxis(v: number) {
  if (v >= 1e9) return `${(v / 1e9).toFixed(0)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)}M`
  return String(v)
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ payload: BarEntry; value: number; dataKey: string }>
  label?: string
}

function BarTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.[0]) return null
  const d = payload[0].payload
  return (
    <div className="bg-[#18181B] border border-zinc-700 rounded-xl p-3 shadow-xl min-w-[180px]">
      <p className="text-xs font-semibold text-white mb-2 truncate">{label ?? d.label}</p>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-4">
          <span className="text-zinc-500">Total Revenue</span>
          <span className="text-white font-medium">{formatCurrency(d.total, true)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-zinc-500">Revenue At Risk</span>
          <span className="text-red-400 font-semibold">{formatCurrency(d.atRisk, true)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-zinc-500">Risk Exposure</span>
          <span className="text-orange-400 font-semibold">{d.riskPct.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-zinc-500">Customers</span>
          <span className="text-zinc-300">{d.count}</span>
        </div>
      </div>
    </div>
  )
}

export function RevenueAtRisk() {
  const [activeTab, setActiveTab] = useState<TabKey>('customer')

  const { chartData, totalAtRisk, totalRevenue } = useMemo(() => {
    const atRiskCustomers = customers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
    const totalAtRisk = atRiskCustomers.reduce((s, c) => s + c.totalRevenue2026, 0)
    const totalRevenue = customers.reduce((s, c) => s + c.totalRevenue2026, 0)

    let data: BarEntry[] = []

    if (activeTab === 'customer') {
      data = atRiskCustomers
        .sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
        .slice(0, 12)
        .map(c => ({
          label: c.name.length > 22 ? c.name.slice(0, 22) + '…' : c.name,
          total: c.totalRevenue2026,
          atRisk: c.totalRevenue2026,
          riskPct: totalRevenue > 0 ? (c.totalRevenue2026 / totalRevenue) * 100 : 0,
          count: 1,
        }))
    } else if (activeTab === 'industry') {
      const byIndustry: Record<string, { total: number; atRisk: number; count: number; name: string }> = {}
      customers.forEach(c => {
        const ind = industryMap.get(c.industryId)
        const key = c.industryId
        if (!byIndustry[key]) byIndustry[key] = { total: 0, atRisk: 0, count: 0, name: ind?.subName ?? key }
        byIndustry[key].total += c.totalRevenue2026
        byIndustry[key].count++
        if (c.riskLevel === 'High' || c.riskLevel === 'Critical') byIndustry[key].atRisk += c.totalRevenue2026
      })
      data = Object.values(byIndustry)
        .filter(d => d.atRisk > 0)
        .sort((a, b) => b.atRisk - a.atRisk)
        .map(d => ({
          label: d.name.length > 20 ? d.name.slice(0, 20) + '…' : d.name,
          total: d.total,
          atRisk: d.atRisk,
          riskPct: d.total > 0 ? (d.atRisk / d.total) * 100 : 0,
          count: d.count,
        }))
    } else if (activeTab === 'area') {
      const byArea: Record<string, { total: number; atRisk: number; count: number; name: string }> = {}
      customers.forEach(c => {
        const area = areaMap.get(c.areaId)
        const key = c.areaId
        if (!byArea[key]) byArea[key] = { total: 0, atRisk: 0, count: 0, name: area?.name ?? key }
        byArea[key].total += c.totalRevenue2026
        byArea[key].count++
        if (c.riskLevel === 'High' || c.riskLevel === 'Critical') byArea[key].atRisk += c.totalRevenue2026
      })
      data = Object.values(byArea)
        .filter(d => d.atRisk > 0)
        .sort((a, b) => b.atRisk - a.atRisk)
        .map(d => ({
          label: d.name,
          total: d.total,
          atRisk: d.atRisk,
          riskPct: d.total > 0 ? (d.atRisk / d.total) * 100 : 0,
          count: d.count,
        }))
    } else {
      const byAM: Record<string, { total: number; atRisk: number; count: number; name: string }> = {}
      accountManagers.forEach(am => {
        byAM[am.id] = { total: 0, atRisk: 0, count: 0, name: am.name }
      })
      customers.forEach(c => {
        const key = c.accountManagerId ?? 'unassigned'
        if (!byAM[key]) byAM[key] = { total: 0, atRisk: 0, count: 0, name: amMap.get(key)?.name ?? 'Unassigned' }
        byAM[key].total += c.totalRevenue2026
        byAM[key].count++
        if (c.riskLevel === 'High' || c.riskLevel === 'Critical') byAM[key].atRisk += c.totalRevenue2026
      })
      data = Object.values(byAM)
        .filter(d => d.atRisk > 0)
        .sort((a, b) => b.atRisk - a.atRisk)
        .map(d => ({
          label: d.name,
          total: d.total,
          atRisk: d.atRisk,
          riskPct: d.total > 0 ? (d.atRisk / d.total) * 100 : 0,
          count: d.count,
        }))
    }

    return { chartData: data, totalAtRisk, totalRevenue }
  }, [activeTab])

  const chartHeight = Math.max(200, chartData.length * 36 + 40)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-0">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Revenue At Risk Analytics</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Revenue exposed from High + Critical risk customers</p>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-red-400">{formatCurrency(totalAtRisk, true)}</p>
            <p className="text-[10px] text-zinc-500">
              {totalRevenue > 0 ? ((totalAtRisk / totalRevenue) * 100).toFixed(1) : 0}% of portfolio at risk
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-wrap">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                activeTab === tab.key
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 pt-4">
        {chartData.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 text-sm">No revenue at risk for this dimension</div>
        ) : (
          <div style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 60, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 10, fill: '#71717A' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={fmtAxis}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={140}
                  tick={{ fontSize: 10, fill: '#A1A1AA' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<BarTooltip />} cursor={{ fill: '#3F3F46', opacity: 0.3 }} />
                <Bar dataKey="atRisk" name="Revenue At Risk" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.riskPct >= 80 ? COLORS.danger : entry.riskPct >= 50 ? '#F97316' : COLORS.warning}
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Summary table */}
        {chartData.length > 0 && (
          <div className="mt-4 border-t border-zinc-800/60 pt-4">
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider mb-2">
              <div>{TABS.find(t => t.key === activeTab)?.label.replace('By ', '')}</div>
              <div>Revenue At Risk</div>
              <div>Total Revenue</div>
              <div>Risk %</div>
            </div>
            <div className="space-y-1">
              {chartData.slice(0, 8).map((d, i) => (
                <div key={i} className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 items-center py-1.5 rounded hover:bg-zinc-800/30">
                  <p className="text-xs text-white truncate">{d.label}</p>
                  <p className="text-xs font-semibold text-red-400">{formatCurrency(d.atRisk, true)}</p>
                  <p className="text-xs text-zinc-400">{formatCurrency(d.total, true)}</p>
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, d.riskPct)}%`, background: d.riskPct >= 80 ? COLORS.danger : d.riskPct >= 50 ? '#F97316' : COLORS.warning }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-400 w-8 text-right">{d.riskPct.toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
