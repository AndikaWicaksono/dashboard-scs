import { Users, TrendingUp, FileText, FileClock, ShieldAlert, Zap, ArrowUpRight } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { motion } from 'framer-motion'
import { PageContainer, KpiCard, ChartCard, SectionHeader, AnalyticsCard } from '@/components/common'
import { Badge, Avatar, Progress, Button } from '@/components/ui'
import { MOCK_KPI, MOCK_REVENUE, MOCK_CUSTOMERS, MOCK_CONTRACTS, MOCK_INDUSTRY_BREAKDOWN, MOCK_AREA_BREAKDOWN } from '@/data/mockData'
import { COLORS, CHART_COLORS } from '@/constants/colors'
import { formatCurrency, formatNumber, formatDate } from '@/utils/formatters'

const KPI_CONFIG = [
  {
    key: 'totalCustomers',
    title: 'Total Customers',
    value: formatNumber(MOCK_KPI.totalCustomers.value as number),
    icon: <Users size={20} />,
    color: 'primary' as const,
    change: MOCK_KPI.totalCustomers.change,
    changeLabel: MOCK_KPI.totalCustomers.label,
  },
  {
    key: 'totalRevenue',
    title: 'Total Revenue',
    value: MOCK_KPI.totalRevenue.value,
    icon: <TrendingUp size={20} />,
    color: 'secondary' as const,
    change: MOCK_KPI.totalRevenue.change,
    changeLabel: MOCK_KPI.totalRevenue.label,
  },
  {
    key: 'activeContracts',
    title: 'Active Contracts',
    value: formatNumber(MOCK_KPI.activeContracts.value as number),
    icon: <FileText size={20} />,
    color: 'success' as const,
    change: MOCK_KPI.activeContracts.change,
    changeLabel: MOCK_KPI.activeContracts.label,
  },
  {
    key: 'expiringContracts',
    title: 'Expiring Contracts',
    value: formatNumber(MOCK_KPI.expiringContracts.value as number),
    icon: <FileClock size={20} />,
    color: 'warning' as const,
    change: MOCK_KPI.expiringContracts.change,
    changeLabel: MOCK_KPI.expiringContracts.label,
    isNegativeGood: false,
    subtitle: 'Next 30 days',
  },
  {
    key: 'highRiskCustomers',
    title: 'High Risk Customers',
    value: formatNumber(MOCK_KPI.highRiskCustomers.value as number),
    icon: <ShieldAlert size={20} />,
    color: 'danger' as const,
    change: MOCK_KPI.highRiskCustomers.change,
    changeLabel: MOCK_KPI.highRiskCustomers.label,
    isNegativeGood: true,
  },
  {
    key: 'crossSellOpportunities',
    title: 'Cross-Sell Opportunities',
    value: formatNumber(MOCK_KPI.crossSellOpportunities.value as number),
    icon: <Zap size={20} />,
    color: 'accent' as const,
    change: MOCK_KPI.crossSellOpportunities.change,
    changeLabel: MOCK_KPI.crossSellOpportunities.label,
  },
]

const riskColorMap = {
  Low: 'success',
  Medium: 'warning',
  High: 'danger',
  Critical: 'danger',
} as const

const statusColorMap = {
  Active: 'success',
  'At Risk': 'warning',
  Inactive: 'neutral',
  Churned: 'danger',
} as const

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { color: string; name: string; value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-3 shadow-2xl">
      <p className="text-xs font-semibold text-zinc-300 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-zinc-400">{p.name}:</span>
          <span className="font-semibold text-white">Rp {formatNumber(p.value)}M</span>
        </div>
      ))}
    </div>
  )
}

export function Dashboard() {
  return (
    <PageContainer>
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Executive Dashboard</h1>
          <p className="text-sm text-zinc-500 mt-0.5">SCS CRM Analytics — Real-time overview of customer, contract &amp; revenue performance</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Badge variant="success" dot size="md">Live Data</Badge>
          <Button variant="outline" size="sm">
            Export Report
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {KPI_CONFIG.map((kpi, i) => (
          <KpiCard
            key={kpi.key}
            title={kpi.title}
            value={kpi.value}
            change={kpi.change}
            changeLabel={kpi.changeLabel}
            icon={kpi.icon}
            color={kpi.color}
            index={i}
            subtitle={kpi.subtitle}
            isNegativeGood={kpi.isNegativeGood}
          />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Trend */}
        <ChartCard
          title="Revenue Trend"
          subtitle="Monthly actual vs target (in Rp Million)"
          className="lg:col-span-2"
          index={0}
          minHeight={260}
        >
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={MOCK_REVENUE} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: 11, color: '#A1A1AA', paddingTop: 8 }}
                iconType="circle"
                iconSize={8}
              />
              <Area type="monotone" dataKey="actual" name="Actual" stroke={COLORS.primary} strokeWidth={2} fill="url(#actualGrad)" dot={false} activeDot={{ r: 4, fill: COLORS.primary }} />
              <Area type="monotone" dataKey="target" name="Target" stroke={COLORS.secondary} strokeWidth={2} strokeDasharray="5 3" fill="url(#targetGrad)" dot={false} activeDot={{ r: 4, fill: COLORS.secondary }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Industry Breakdown */}
        <ChartCard title="Revenue by Industry" subtitle="Current quarter distribution" index={1} minHeight={260}>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={MOCK_INDUSTRY_BREAKDOWN}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {MOCK_INDUSTRY_BREAKDOWN.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Share']}
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
                labelStyle={{ color: '#A1A1AA' }}
                itemStyle={{ color: '#FFF' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-1">
            {MOCK_INDUSTRY_BREAKDOWN.slice(0, 4).map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="size-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span className="text-xs text-zinc-400 flex-1 truncate">{item.name}</span>
                <span className="text-xs font-semibold text-white">{item.value.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Area Revenue */}
        <ChartCard title="Revenue by Area" subtitle="Top performing regions" index={2} minHeight={240}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_AREA_BREAKDOWN} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal vertical={false} />
              <XAxis dataKey="area" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1_000_000_000).toFixed(0)}B`} />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value), true), 'Revenue']}
                contentStyle={{ background: '#18181B', border: '1px solid #3F3F46', borderRadius: 12, fontSize: 11 }}
                labelStyle={{ color: '#A1A1AA' }}
                itemStyle={{ color: '#FFF' }}
                cursor={{ fill: 'rgba(147,51,234,0.08)' }}
              />
              <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
                {MOCK_AREA_BREAKDOWN.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Customers */}
        <ChartCard
          title="Top Customers"
          subtitle="By revenue contribution"
          index={3}
          minHeight={240}
          action={
            <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
              View All <ArrowUpRight size={13} />
            </Button>
          }
        >
          <div className="space-y-3">
            {MOCK_CUSTOMERS.slice(0, 5).map((customer, i) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="flex items-center gap-3"
              >
                <span className="text-xs text-zinc-600 font-mono w-4">{i + 1}</span>
                <Avatar name={customer.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-zinc-200 truncate">{customer.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={customer.healthScore} max={100} size="sm" color={customer.healthScore >= 80 ? '#22C55E' : customer.healthScore >= 60 ? '#F59E0B' : '#EF4444'} className="flex-1" />
                    <span className="text-[10px] text-zinc-500 w-7 text-right">{customer.healthScore}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-white">{formatCurrency(customer.revenue, true)}</p>
                  <Badge variant={statusColorMap[customer.status]} size="sm">{customer.status}</Badge>
                </div>
              </motion.div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Expiring Contracts */}
        <ChartCard
          title="Contracts Requiring Attention"
          subtitle="Expiring within 30 days"
          index={4}
          minHeight={200}
          badge={<Badge variant="warning" size="sm">{MOCK_CONTRACTS.filter(c => c.status === 'Expiring').length} contracts</Badge>}
        >
          <div className="space-y-3">
            {MOCK_CONTRACTS.filter(c => c.status === 'Expiring').slice(0, 4).map((contract, i) => (
              <motion.div
                key={contract.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/40 hover:bg-zinc-800/70 transition-colors cursor-pointer"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-zinc-200 truncate">{contract.customerName}</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5 truncate">{contract.product}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-semibold text-amber-400">{formatCurrency(contract.value, true)}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">Exp: {formatDate(contract.endDate)}</p>
                </div>
                <div className="w-16 flex-shrink-0">
                  <p className="text-[10px] text-zinc-500 mb-1 text-right">{contract.renewalProbability}%</p>
                  <Progress
                    value={contract.renewalProbability}
                    size="sm"
                    color={contract.renewalProbability >= 70 ? '#22C55E' : contract.renewalProbability >= 50 ? '#F59E0B' : '#EF4444'}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </ChartCard>

        {/* Area Growth Summary */}
        <ChartCard title="Area Performance Summary" subtitle="Revenue growth by region" index={5} minHeight={200}>
          <div className="space-y-3">
            {MOCK_AREA_BREAKDOWN.map((area, i) => (
              <motion.div
                key={area.area}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.05 }}
                className="flex items-center gap-3"
              >
                <div className="size-7 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <span className="text-[10px] font-bold text-zinc-400">{area.area.slice(0, 2)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-zinc-300">{area.area}</span>
                    <span className="text-xs text-zinc-500">{formatCurrency(area.revenue, true)}</span>
                  </div>
                  <Progress
                    value={(area.revenue / 20_000_000_000) * 100}
                    size="sm"
                    color={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                </div>
                <Badge variant={area.growth >= 10 ? 'success' : 'warning'} size="sm">+{area.growth}%</Badge>
              </motion.div>
            ))}
          </div>
        </ChartCard>
      </div>
    </PageContainer>
  )
}
