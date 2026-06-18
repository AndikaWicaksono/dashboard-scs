import { BarChart3, TrendingUp, Users, Award } from 'lucide-react'
import { motion } from 'framer-motion'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts'
import { PageContainer, ChartCard, SectionHeader, AnalyticsCard } from '@/components/common'
import { Avatar, Badge, Progress } from '@/components/ui'
import { MOCK_ACCOUNT_MANAGERS } from '@/data/mockData'
import { formatCurrency, formatNumber } from '@/utils/formatters'
import { CHART_COLORS } from '@/constants/colors'

const radarData = [
  { metric: 'Revenue', value: 88 },
  { metric: 'Retention', value: 91 },
  { metric: 'Satisfaction', value: 94 },
  { metric: 'Contracts', value: 82 },
  { metric: 'Growth', value: 76 },
]

export function AMPerformance() {
  const topAM = MOCK_ACCOUNT_MANAGERS[0]
  const avgRenewalRate = (MOCK_ACCOUNT_MANAGERS.reduce((s, am) => s + am.renewalRate, 0) / MOCK_ACCOUNT_MANAGERS.length).toFixed(1)

  return (
    <PageContainer
      title="Account Manager Performance"
      subtitle="Individual performance metrics, quotas, and customer portfolio analysis"
      action={<Badge variant="primary" dot>Q4 2024</Badge>}
    >
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total AMs', value: MOCK_ACCOUNT_MANAGERS.length, icon: <Users size={18} />, color: 'text-purple-400', bg: 'bg-purple-500/15' },
          { label: 'Avg Renewal Rate', value: `${avgRenewalRate}%`, icon: <TrendingUp size={18} />, color: 'text-green-400', bg: 'bg-green-500/15' },
          { label: 'Top Performer', value: topAM.name.split(' ')[0], icon: <Award size={18} />, color: 'text-amber-400', bg: 'bg-amber-500/15' },
          { label: 'Total Revenue', value: formatCurrency(MOCK_ACCOUNT_MANAGERS.reduce((s, am) => s + am.revenue, 0), true), icon: <BarChart3 size={18} />, color: 'text-pink-400', bg: 'bg-pink-500/15' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-[#18181B] border border-zinc-800/80 rounded-xl p-4"
          >
            <div className={`size-9 rounded-lg ${item.bg} flex items-center justify-center ${item.color} mb-3`}>{item.icon}</div>
            <p className="text-xs text-zinc-500 mb-1">{item.label}</p>
            <p className="text-lg font-bold text-white">{item.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* AM Leaderboard */}
        <ChartCard title="Performance Leaderboard" subtitle="Ranked by revenue achievement" className="lg:col-span-2" index={0} minHeight={320}>
          <div className="space-y-3">
            {MOCK_ACCOUNT_MANAGERS.sort((a, b) => b.revenue - a.revenue).map((am, i) => {
              const pct = (am.revenue / am.target) * 100
              return (
                <motion.div
                  key={am.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/30 hover:bg-zinc-800/60 transition-colors cursor-pointer"
                >
                  <div className={`size-6 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-500 text-black' : i === 1 ? 'bg-zinc-400 text-black' : i === 2 ? 'bg-amber-700 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
                    {i + 1}
                  </div>
                  <Avatar name={am.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-white truncate">{am.name}</span>
                      <Badge variant="neutral" size="sm">{am.area}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={pct}
                        max={100}
                        size="sm"
                        color={pct >= 100 ? '#22C55E' : pct >= 80 ? '#F59E0B' : '#EF4444'}
                        className="flex-1"
                      />
                      <span className="text-xs font-semibold text-zinc-400 w-10 text-right">{pct.toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 hidden md:block">
                    <p className="text-sm font-bold text-white">{formatCurrency(am.revenue, true)}</p>
                    <p className="text-xs text-zinc-500">{formatNumber(am.customers)} customers</p>
                  </div>
                  <div className="flex-shrink-0">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <span key={si} className={`text-[10px] ${si < Math.floor(am.satisfaction) ? 'text-amber-400' : 'text-zinc-700'}`}>★</span>
                      ))}
                    </div>
                    <p className="text-xs text-zinc-500 text-center">{am.satisfaction}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </ChartCard>

        {/* Top AM Radar */}
        <ChartCard title="Top Performer Profile" subtitle={`${topAM.name} — Multi-dimensional analysis`} index={1} minHeight={320}>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={80}>
              <PolarGrid stroke="#3F3F46" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#71717A' }} />
              <Radar dataKey="value" stroke="#9333EA" fill="#9333EA" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="bg-zinc-800/50 rounded-lg p-2.5 text-center">
              <p className="text-xs text-zinc-500">Renewal Rate</p>
              <p className="text-base font-bold text-green-400">{topAM.renewalRate}%</p>
            </div>
            <div className="bg-zinc-800/50 rounded-lg p-2.5 text-center">
              <p className="text-xs text-zinc-500">Satisfaction</p>
              <p className="text-base font-bold text-amber-400">{topAM.satisfaction}/5</p>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Revenue Bar Chart */}
      <ChartCard title="Revenue vs Target by Account Manager" subtitle="Current quarter performance" index={2} minHeight={240}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={MOCK_ACCOUNT_MANAGERS} margin={{ top: 4, right: 4, left: -12, bottom: 0 }} barCategoryGap="25%">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v: string) => v.split(' ')[0]} />
            <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${(v / 1_000_000_000).toFixed(0)}B`} />
            <Tooltip
              formatter={(v) => [formatCurrency(Number(v), true)]}
              contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
              labelStyle={{ color: '#A1A1AA' }}
              itemStyle={{ color: '#FFF' }}
              cursor={{ fill: 'rgba(147,51,234,0.08)' }}
            />
            <Bar dataKey="revenue" name="Actual" radius={[5, 5, 0, 0]}>
              {MOCK_ACCOUNT_MANAGERS.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Bar>
            <Bar dataKey="target" name="Target" radius={[5, 5, 0, 0]} fill="#3F3F46" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </PageContainer>
  )
}
