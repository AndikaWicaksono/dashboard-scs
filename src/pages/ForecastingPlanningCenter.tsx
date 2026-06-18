import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { LineChart, TrendingUp, RefreshCw, ShieldAlert, DollarSign, Rocket, Target } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import {
  RevenueForecast,
  RenewalForecast,
  RiskForecast,
  GrowthOpportunityForecast,
  ScenarioSimulator,
  ScenarioComparison,
  ProductForecast,
  AccountManagerForecast,
  StrategicRecommendationEngine,
  ForecastInsightEngine,
} from '@/components/forecasting'
import { FORECAST_KPIS } from '@/components/forecasting/_forecastMetrics'
import { formatCurrency } from '@/utils/formatters'
import { cn } from '@/utils/formatters'

interface KpiCardDef {
  label: string
  value: string
  sub: string
  icon: typeof LineChart
  iconColor: string
  gradient: string
  valueColor?: string
}

function useForecastKpis(): KpiCardDef[] {
  return useMemo(() => [
    {
      label: 'Forecast Revenue Q3',
      value: formatCurrency(FORECAST_KPIS.forecastQ3, true),
      sub: 'Jul–Sep 2026 expected',
      icon: TrendingUp,
      iconColor: 'text-purple-400',
      gradient: 'from-purple-600/20 to-purple-600/5',
    },
    {
      label: 'Forecast Revenue Q4',
      value: formatCurrency(FORECAST_KPIS.forecastQ4, true),
      sub: 'Okt–Des 2026 expected',
      icon: TrendingUp,
      iconColor: 'text-cyan-400',
      gradient: 'from-cyan-600/20 to-cyan-600/5',
    },
    {
      label: 'Forecast Revenue End-Year',
      value: formatCurrency(FORECAST_KPIS.forecastYearEnd, true),
      sub: 'Full year 2026 (Jan–Des)',
      icon: LineChart,
      iconColor: 'text-green-400',
      gradient: 'from-green-600/20 to-green-600/5',
    },
    {
      label: 'Predicted Renewal Rate',
      value: `${FORECAST_KPIS.predictedRenewalRate.toFixed(1)}%`,
      sub: 'Health-weighted prediction',
      icon: RefreshCw,
      iconColor: 'text-blue-400',
      gradient: 'from-blue-600/20 to-blue-600/5',
    },
    {
      label: 'Revenue at Risk',
      value: formatCurrency(FORECAST_KPIS.revenueAtRisk, true),
      sub: 'High + Critical account exposure',
      icon: ShieldAlert,
      iconColor: 'text-red-400',
      gradient: 'from-red-600/20 to-red-600/5',
      valueColor: 'text-red-400',
    },
    {
      label: 'Growth Opportunity Value',
      value: formatCurrency(FORECAST_KPIS.growthOpportunityValue, true),
      sub: 'Cross-sell + win pipeline (annual)',
      icon: Rocket,
      iconColor: 'text-amber-400',
      gradient: 'from-amber-600/20 to-amber-600/5',
    },
  ], [])
}

interface SectionLabelProps {
  num: number
  title: string
  subtitle: string
  icon: typeof LineChart
  iconColor: string
}

function SectionLabel({ num, title, subtitle, icon: Icon, iconColor }: SectionLabelProps) {
  return (
    <div className="flex items-start gap-3 pt-2">
      <div className="size-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0">
        <span className="text-[10px] font-bold text-zinc-500">{String(num).padStart(2, '0')}</span>
      </div>
      <div className="flex-1 border-b border-zinc-800/60 pb-3">
        <div className="flex items-center gap-2">
          <Icon size={14} className={iconColor} />
          <h2 className="text-sm font-semibold text-white">{title}</h2>
        </div>
        <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
      </div>
    </div>
  )
}

export function ForecastingPlanningCenter() {
  const kpis = useForecastKpis()

  return (
    <PageContainer
      title="Forecasting & Planning Center"
      subtitle="Predictive Business Intelligence · Revenue Forecast · Scenario Analysis · Strategic Recommendations"
    >
      {/* Section 1: Executive Forecast Overview */}
      <SectionLabel
        num={1} title="Executive Forecast Overview" subtitle="6 predictive KPIs based on real contract, customer, and revenue data"
        icon={Target} iconColor="text-purple-400"
      />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={cn('rounded-2xl border border-zinc-800/80 bg-gradient-to-br p-4', kpi.gradient)}
            >
              <div className="flex items-start justify-between mb-3">
                <p className="text-[10px] font-medium text-zinc-500 leading-tight">{kpi.label}</p>
                <Icon size={16} className={kpi.iconColor} />
              </div>
              <p className={cn('text-xl font-black leading-none', kpi.valueColor ?? 'text-white')}>
                {kpi.value}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1.5">{kpi.sub}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Section 2: Revenue Forecast Center */}
      <SectionLabel
        num={2} title="Revenue Forecast Center" subtitle="Actual vs forecast line with confidence band — Expected / Best / Worst"
        icon={TrendingUp} iconColor="text-purple-400"
      />
      <RevenueForecast />

      {/* Section 3: Renewal Forecast */}
      <SectionLabel
        num={3} title="Renewal Forecast" subtitle="Predicted renewal rate from health-score weighting and expiry pipeline"
        icon={RefreshCw} iconColor="text-cyan-400"
      />
      <RenewalForecast />

      {/* Section 4: Revenue at Risk Forecast */}
      <SectionLabel
        num={4} title="Revenue at Risk Forecast" subtitle="Escalation forecast for high/critical accounts and expiring contracts"
        icon={ShieldAlert} iconColor="text-red-400"
      />
      <RiskForecast />

      {/* Section 5: Growth Opportunity Forecast */}
      <SectionLabel
        num={5} title="Growth Opportunity Forecast" subtitle="Cross-sell and win pipeline by product, customer, industry, and AM"
        icon={Rocket} iconColor="text-green-400"
      />
      <GrowthOpportunityForecast />

      {/* Section 6 + 7: Simulator and Comparison side-by-side */}
      <SectionLabel
        num={6} title="Scenario Simulator" subtitle="Interactive — adjust 4 variables and observe real-time revenue impact"
        icon={DollarSign} iconColor="text-cyan-400"
      />
      <ScenarioSimulator />

      <SectionLabel
        num={7} title="Best Case vs Worst Case" subtitle="Three pre-computed scenarios: Best · Expected · Worst with full breakdown"
        icon={Target} iconColor="text-amber-400"
      />
      <ScenarioComparison />

      {/* Section 8 + 9: Product and AM Forecast */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-4">
          <SectionLabel
            num={8} title="Product Forecasting" subtitle="Year-end revenue forecast per product · Growth trajectory"
            icon={LineChart} iconColor="text-amber-400"
          />
          <ProductForecast />
        </div>
        <div className="space-y-4">
          <SectionLabel
            num={9} title="Account Manager Forecast" subtitle="Per-AM revenue forecast · Renewal workload · Cross-sell pipeline"
            icon={TrendingUp} iconColor="text-purple-400"
          />
          <AccountManagerForecast />
        </div>
      </div>

      {/* Section 10 + 11: Recommendations and Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-4">
          <SectionLabel
            num={10} title="Strategic Recommendation Engine" subtitle="Rule-based recommendations with quantified revenue impact"
            icon={Rocket} iconColor="text-green-400"
          />
          <StrategicRecommendationEngine />
        </div>
        <div className="space-y-4">
          <SectionLabel
            num={11} title="Executive Forecast Insight Engine" subtitle="10 predictive insights from real analytics data"
            icon={Target} iconColor="text-purple-400"
          />
          <ForecastInsightEngine />
        </div>
      </div>

      {/* Footer */}
      <div className="rounded-2xl bg-zinc-900/40 border border-zinc-800/60 px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <LineChart size={16} className="text-zinc-600" />
          <div>
            <p className="text-xs font-semibold text-zinc-400">Forecasting & Planning Center</p>
            <p className="text-[10px] text-zinc-600">All forecasts based on Jan–May 2026 actual data · Reference date: 2026-06-17 · No mock data</p>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-[10px] text-zinc-600">Forecast horizon</p>
          <p className="text-xs font-semibold text-zinc-400">Jun–Dec 2026</p>
        </div>
      </div>
    </PageContainer>
  )
}
