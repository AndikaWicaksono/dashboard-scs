import { motion } from 'framer-motion'
import { RefreshCw, TrendingUp, Clock, CheckCircle } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Cell,
} from 'recharts'
import {
  RENEWAL_BUCKETS,
  CURRENT_RENEWAL_RATE,
  PREDICTED_RENEWAL_RATE,
  RENEWAL_RATE_BEST,
  RENEWAL_RATE_WORST,
  ACTIVE_COUNT,
  AUTORENEWED_COUNT,
  EXPIRING_COUNT,
  EXPIRED_COUNT,
  TERMINATED_COUNT,
  EXPIRING_90,
  EXPIRING_MRC_90,
} from './_forecastMetrics'
import { formatCurrency, cn } from '@/utils/formatters'

interface RateCardProps {
  label: string
  rate: number
  color: string
  bg: string
  border: string
  icon: typeof RefreshCw
  note: string
}

function RateCard({ label, rate, color, bg, border, icon: Icon, note }: RateCardProps) {
  return (
    <div className={cn('rounded-xl border p-4', bg, border)}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">{label}</p>
          <p className={cn('text-2xl font-bold mt-1', color)}>{rate.toFixed(1)}%</p>
        </div>
        <Icon size={16} className={cn('mt-1', color)} />
      </div>
      <p className="text-[10px] text-zinc-500 mt-1">{note}</p>
      <div className="mt-2 h-1 rounded-full bg-zinc-800">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color.replace('text-', '').includes('#') ? color : undefined }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, rate)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        />
      </div>
    </div>
  )
}

const TOP_EXPIRING = [...EXPIRING_90]
  .sort((a, b) => (b.mrc ?? 0) - (a.mrc ?? 0))
  .slice(0, 5)

export function RenewalForecast() {
  const statusData = [
    { label: 'Autorenewed', count: AUTORENEWED_COUNT, color: '#9333EA' },
    { label: 'Active',      count: ACTIVE_COUNT,      color: '#22C55E' },
    { label: 'Expiring',    count: EXPIRING_COUNT,    color: '#F59E0B' },
    { label: 'Expired',     count: EXPIRED_COUNT,     color: '#EF4444' },
    { label: 'Terminated',  count: TERMINATED_COUNT,  color: '#71717A' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="bg-[#18181B] border border-zinc-800/80 rounded-2xl overflow-hidden"
    >
      <div className="px-5 pt-5 pb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <RefreshCw size={14} className="text-cyan-400" />
          Renewal Forecast
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Predicted from health score weighting across {EXPIRING_90.length} expiring contracts
        </p>
      </div>

      {/* Rate cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-5 pb-5">
        <RateCard
          label="Current Renewal Rate"
          rate={CURRENT_RENEWAL_RATE}
          color="text-blue-400"
          bg="bg-blue-500/5"
          border="border-blue-500/20"
          icon={RefreshCw}
          note="Based on active + autorenewed vs eligible contracts"
        />
        <RateCard
          label="Predicted Rate"
          rate={PREDICTED_RENEWAL_RATE}
          color="text-purple-400"
          bg="bg-purple-500/5"
          border="border-purple-500/20"
          icon={TrendingUp}
          note="Health-score weighted probability across pipeline"
        />
        <RateCard
          label="Best Case"
          rate={RENEWAL_RATE_BEST}
          color="text-green-400"
          bg="bg-green-500/5"
          border="border-green-500/20"
          icon={CheckCircle}
          note="With proactive account management and retention actions"
        />
        <RateCard
          label="Worst Case"
          rate={RENEWAL_RATE_WORST}
          color="text-red-400"
          bg="bg-red-500/5"
          border="border-red-500/20"
          icon={Clock}
          note="If high-risk contracts fail and no recovery actions taken"
        />
      </div>

      {/* Expiring MRC summary */}
      <div className="px-5 pb-4">
        <div className="rounded-xl bg-amber-500/8 border border-amber-500/20 px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Expiring MRC at Risk (90 days)</p>
            <p className="text-lg font-bold text-amber-300 mt-1">{formatCurrency(EXPIRING_MRC_90, true)}/month</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-zinc-500">Contracts</p>
            <p className="text-xl font-bold text-white">{EXPIRING_90.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 px-5 pb-5">
        {/* Expiry timeline chart */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3">Expiry Timeline</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={RENEWAL_BUCKETS} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [`${String(v)} contracts`, 'Count']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {RENEWAL_BUCKETS.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Contract status breakdown */}
        <div>
          <p className="text-xs font-medium text-zinc-400 mb-3">Contract Status Distribution</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 9, fill: '#71717A' }} axisLine={false} tickLine={false} width={72} />
              <RechartsTooltip
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [`${String(v)} contracts`, '']}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top expiring contracts */}
      {TOP_EXPIRING.length > 0 && (
        <div className="px-5 pb-5">
          <p className="text-xs font-medium text-zinc-400 mb-3">Top Expiring Contracts by MRC Value</p>
          <div className="space-y-2">
            {TOP_EXPIRING.map((c, i) => (
              <div key={c.id} className="flex items-center justify-between gap-3 bg-zinc-900/50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-[10px] text-zinc-600 w-4">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-200 truncate max-w-[200px]">{c.projectName}</p>
                    <p className="text-[10px] text-zinc-500">
                      {c.status} · Health {c.healthScore}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-amber-400">{formatCurrency(c.mrc ?? 0, true)}/mo</p>
                  <p className="text-[10px] text-zinc-500">{c.endDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
