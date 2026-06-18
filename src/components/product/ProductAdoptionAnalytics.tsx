import { motion } from 'framer-motion'
import { Users } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer,
} from 'recharts'
import { PRODUCT_METRICS } from './_productMetrics'
import { cn } from '@/utils/formatters'
import { customers } from '@/data'

const TOTAL_CUSTOMERS = customers.length
const MAX_CUSTOMERS = Math.max(1, ...PRODUCT_METRICS.map(p => p.customerCount))

const barData = PRODUCT_METRICS.map(p => ({
  name: p.name,
  customers: p.customerCount,
  adoption: p.adoptionRate,
  color: p.color,
}))

export function ProductAdoptionAnalytics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Users size={14} className="text-cyan-400" />
            Product Adoption Analytics
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">Customer adoption rate and product penetration across {TOTAL_CUSTOMERS} active customers</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-cyan-400">{TOTAL_CUSTOMERS}</p>
          <p className="text-[10px] text-zinc-500">total customers</p>
        </div>
      </div>

      {/* Bar chart */}
      <div className="px-2 pb-4">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={barData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="25%">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#52525B' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: unknown) => [`${Number(v)} customers`, 'Adoption']}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              cursor={{ fill: 'rgba(6,182,212,0.06)' }}
            />
            <Bar dataKey="customers" radius={[6, 6, 0, 0]} label={{ position: 'top', formatter: (v: unknown) => String(v), fontSize: 10, fill: '#71717A' }}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Adoption rate grid */}
      <div className="border-t border-zinc-800/60">
        <div className="grid grid-cols-[2fr_0.7fr_0.7fr_3fr] gap-3 px-5 py-2 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider">
          <div>Product</div>
          <div className="text-center">Customers</div>
          <div className="text-center">Penetration</div>
          <div>Adoption Bar</div>
        </div>
        <div className="divide-y divide-zinc-800/30">
          {PRODUCT_METRICS.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="grid grid-cols-[2fr_0.7fr_0.7fr_3fr] gap-3 items-center px-5 py-3 hover:bg-zinc-800/20 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="size-2.5 rounded-full shrink-0" style={{ background: p.color }} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{p.category}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-white">{p.customerCount}</p>
              </div>
              <div className="text-center">
                <span className={cn(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded',
                  p.adoptionRate >= 50 ? 'bg-green-500/15 text-green-400' :
                  p.adoptionRate >= 20 ? 'bg-amber-500/15 text-amber-400' :
                  'bg-zinc-700/60 text-zinc-400'
                )}>
                  {p.adoptionRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(p.customerCount / MAX_CUSTOMERS) * 100}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: p.color }}
                  />
                </div>
                <span className="text-[10px] text-zinc-500 w-8 text-right">
                  {p.customerCount}/{MAX_CUSTOMERS}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Penetration heatmap label */}
      <div className="px-5 py-3 border-t border-zinc-800/60 flex items-center gap-4">
        <span className="text-[10px] text-zinc-600">Penetration:</span>
        {[['≥50%', 'bg-green-500/15 text-green-400'], ['20-50%', 'bg-amber-500/15 text-amber-400'], ['<20%', 'bg-zinc-700/60 text-zinc-400']].map(([label, cls]) => (
          <span key={label} className={`text-[10px] font-semibold px-2 py-0.5 rounded ${cls}`}>{label}</span>
        ))}
      </div>
    </motion.div>
  )
}
