import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { PRODUCT_METRICS } from './_productMetrics'
import { formatCurrency } from '@/utils/formatters'
import { areas } from '@/data'

// Build area × product revenue data
const areaIds = areas.map(a => a.id)

interface AreaRow {
  areaId: string
  areaName: string
  areaCode: string
  totalRevenue: number
  products: { productId: string; name: string; color: string; revenue: number; customerCount: number }[]
}

const areaRows: AreaRow[] = areaIds.map(areaId => {
  const area = areas.find(a => a.id === areaId)!
  const products = PRODUCT_METRICS.map(p => {
    const breakdown = p.areaBreakdown.find(a => a.areaId === areaId)
    return {
      productId: p.id,
      name: p.name,
      color: p.color,
      revenue: breakdown?.revenue ?? 0,
      customerCount: breakdown?.customerCount ?? 0,
    }
  }).filter(p => p.revenue > 0)
  const totalRevenue = products.reduce((s, p) => s + p.revenue, 0)
  return { areaId, areaName: area.name, areaCode: area.code, totalRevenue, products }
}).filter(r => r.totalRevenue > 0).sort((a, b) => b.totalRevenue - a.totalRevenue)

// Stacked bar chart data
const stackedData = areaRows.map(row => {
  const obj: Record<string, number | string> = { area: row.areaCode }
  row.products.forEach(p => { obj[p.name] = p.revenue })
  return obj
})

export function AreaProductAnalytics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <MapPin size={14} className="text-blue-400" />
          Area Product Analytics
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">Product revenue distribution by geographic area</p>
      </div>

      {/* Stacked bar chart */}
      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={stackedData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="25%">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis dataKey="area" tick={{ fontSize: 10, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#52525B' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => formatCurrency(v, true)} width={64} />
            <Tooltip
              formatter={(v: unknown, name: unknown) => [formatCurrency(Number(v), true), String(name)]}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              cursor={{ fill: 'rgba(147,51,234,0.06)' }}
            />
            {PRODUCT_METRICS.map(p => (
              <Bar key={p.id} dataKey={p.name} stackId="area" fill={p.color} radius={[0, 0, 0, 0]}>
                {stackedData.map((_, i) => (
                  <Cell key={i} fill={p.color} />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Area detail cards */}
      <div className="border-t border-zinc-800/60 px-5 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {areaRows.map((row, i) => (
            <motion.div
              key={row.areaId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-zinc-900/60 rounded-xl p-3"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-bold text-white">{row.areaName}</p>
                  <p className="text-[10px] text-zinc-500">{row.areaCode}</p>
                </div>
                <p className="text-xs font-bold text-white">{formatCurrency(row.totalRevenue, true)}</p>
              </div>
              <div className="space-y-1.5">
                {row.products.map(p => (
                  <div key={p.productId} className="flex items-center gap-2">
                    <span className="size-2 rounded-full shrink-0" style={{ background: p.color }} />
                    <span className="text-[10px] text-zinc-400 flex-1">{p.name}</span>
                    <span className="text-[10px] font-semibold text-zinc-300">{p.customerCount} cust</span>
                    <span className="text-[10px] font-semibold text-white">{formatCurrency(p.revenue, true)}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
