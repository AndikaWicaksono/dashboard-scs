import { motion } from 'framer-motion'
import { Rocket, DollarSign, Users, Briefcase } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Cell,
} from 'recharts'
import {
  GROWTH_OPPORTUNITY_VALUE,
  ANNUAL_CROSS_SELL_UPLIFT,
  WIN_PIPELINE,
  TOTAL_CROSS_SELL_MRC,
  CROSS_SELL_BY_PRODUCT,
  CROSS_SELL_BY_AM,
  CROSS_SELL_BY_CUSTOMER,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

const RISK_COLORS: Record<string, string> = {
  Low:      '#22C55E',
  Medium:   '#F59E0B',
  High:     '#EF4444',
  Critical: '#DC2626',
}

export function GrowthOpportunityForecast() {
  const totalMonthly = TOTAL_CROSS_SELL_MRC

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Rocket size={14} className="text-green-400" />
          Growth Opportunity Forecast
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Cross-sell pipeline + win revenue · {formatCurrency(totalMonthly, true)}/mo incremental MRC potential
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-3 px-5 pb-5">
        <div className="rounded-xl bg-green-500/8 border border-green-500/20 p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <DollarSign size={12} className="text-green-400" />
            <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Total Opportunity</p>
          </div>
          <p className="text-xl font-bold text-green-300">{formatCurrency(GROWTH_OPPORTUNITY_VALUE, true)}</p>
          <p className="text-[10px] text-zinc-500 mt-1">Annual incremental revenue</p>
        </div>
        <div className="rounded-xl bg-purple-500/8 border border-purple-500/20 p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Rocket size={12} className="text-purple-400" />
            <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Cross-Sell Potential</p>
          </div>
          <p className="text-xl font-bold text-purple-300">{formatCurrency(ANNUAL_CROSS_SELL_UPLIFT, true)}</p>
          <p className="text-[10px] text-zinc-500 mt-1">{formatCurrency(TOTAL_CROSS_SELL_MRC, true)}/mo MRC uplift</p>
        </div>
        <div className="rounded-xl bg-cyan-500/8 border border-cyan-500/20 p-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <DollarSign size={12} className="text-cyan-400" />
            <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Win Pipeline</p>
          </div>
          <p className="text-xl font-bold text-cyan-300">{formatCurrency(WIN_PIPELINE, true)}</p>
          <p className="text-[10px] text-zinc-500 mt-1">Realized opportunity value</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 px-5 pb-5">
        {/* By Product */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3 flex items-center gap-1.5">
            <Rocket size={11} className="text-green-400" />
            Cross-Sell Potential by Product (Annual)
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={CROSS_SELL_BY_PRODUCT} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false}
                tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} />
              <YAxis type="category" dataKey="productName" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} width={52} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Annual Uplift']}
              />
              <Bar dataKey="annualUplift" radius={[0, 4, 4, 0]}>
                {CROSS_SELL_BY_PRODUCT.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By AM */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3 flex items-center gap-1.5">
            <Briefcase size={11} className="text-purple-400" />
            Cross-Sell Potential by Account Manager (Annual)
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={CROSS_SELL_BY_AM} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false}
                tickFormatter={(v: unknown) => formatCurrency(Number(v), true)} />
              <YAxis type="category" dataKey="amName" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} width={52} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [formatCurrency(Number(v), true), 'Annual Uplift']}
              />
              <Bar dataKey="annualUplift" fill="#9333EA" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top customers by opportunity */}
      <div className="px-5 pb-5">
        <p className="text-xs font-medium text-zinc-400 mb-3 flex items-center gap-1.5">
          <Users size={11} className="text-cyan-400" />
          Top 10 Customers by Cross-Sell Opportunity
        </p>
        <div className="rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-900/40">
                <th className="text-left px-4 py-2 text-zinc-500 font-medium">#</th>
                <th className="text-left px-4 py-2 text-zinc-500 font-medium">Customer</th>
                <th className="text-right px-4 py-2 text-zinc-500 font-medium">Monthly Uplift</th>
                <th className="text-right px-4 py-2 text-zinc-500 font-medium">Annual Potential</th>
                <th className="text-right px-4 py-2 text-zinc-500 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {CROSS_SELL_BY_CUSTOMER.map((row, i) => (
                <tr key={row.customerId} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-2.5 text-zinc-600">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium text-zinc-200 max-w-[200px] truncate">{row.customerName}</td>
                  <td className="px-4 py-2.5 text-right text-green-400">{formatCurrency(row.monthlyUplift, true)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-green-300">{formatCurrency(row.annualUplift, true)}</td>
                  <td className="px-4 py-2.5 text-right">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-semibold"
                      style={{
                        backgroundColor: (RISK_COLORS[row.riskLevel] ?? '#71717A') + '20',
                        color: RISK_COLORS[row.riskLevel] ?? '#71717A',
                      }}
                    >
                      {row.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
