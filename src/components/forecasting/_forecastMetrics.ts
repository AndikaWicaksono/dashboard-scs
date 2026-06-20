import {
  monthlySummary,
  contracts,
  customers,
  crossSellTargets,
  opportunities,
  getContractStatusSummary,
  getExpiringContracts,
  customerIntelligence,
  intelligenceIndex,
} from '@/data'
import { PRODUCT_METRICS } from '@/components/product/_productMetrics'
import { AM_METRICS } from '@/components/am/_amMetrics'

const NOW = new Date('2026-06-17')

// ─── Monthly actual data (Jan–May 2026) ───────────────────────────────────────

const ACTUAL_MONTHS = monthlySummary.filter(m => m.year === 2026 && m.month <= 5)

// Jan–Apr average = normalized monthly run rate (May spike excluded)
export const MONTHLY_BASELINE = ACTUAL_MONTHS.slice(0, 4).reduce((s, m) => s + m.totalRevenue, 0) / 4

// Total YTD revenue (Jan–May actual)
export const TOTAL_ACTUAL_YTD = ACTUAL_MONTHS.reduce((s, m) => s + m.totalRevenue, 0)

// Active recurring MRC from contract data
const activeContractsList = contracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
export const TOTAL_ACTIVE_MRC = activeContractsList.reduce((s, c) => s + (c.mrc ?? 0), 0)

// Forecast base: larger of active MRC vs historical baseline
// Ensures the forecast doesn't undercut known recurring floor
export const FORECAST_BASE = Math.max(TOTAL_ACTIVE_MRC, MONTHLY_BASELINE)

// ─── Scenario multipliers ──────────────────────────────────────────────────────
export const EXPECTED_FACTOR = 0.95  // slight stabilization without active growth
export const BEST_FACTOR = 1.15      // new wins + cross-sell conversions
export const WORST_FACTOR = 0.80     // churn + non-renewals

// Churn-adjusted worst factor: portfolio-level churn risk from unified intelligence
// Customers with High/Critical churn risk amplify the downside scenario
const PORTFOLIO_CHURN_RISK_AVG = customerIntelligence.length > 0
  ? customerIntelligence.reduce((s, c) => s + c.scores.churnRiskScore, 0) / customerIntelligence.length
  : 30
// Map avg churn risk to additional downside multiplier: 0–30 → 1.0, 30–50 → 0.98, 50–70 → 0.95, 70+ → 0.92
const CHURN_RISK_MULTIPLIER =
  PORTFOLIO_CHURN_RISK_AVG >= 70 ? 0.92
  : PORTFOLIO_CHURN_RISK_AVG >= 50 ? 0.95
  : PORTFOLIO_CHURN_RISK_AVG >= 30 ? 0.98
  : 1.0
export const CHURN_ADJUSTED_WORST_FACTOR = Math.round(WORST_FACTOR * CHURN_RISK_MULTIPLIER * 100) / 100

// ─── Monthly chart data (full year Jan–Dec) ────────────────────────────────────

export interface MonthlyForecastPoint {
  label: string
  month: number
  actual: number | null
  expected: number
  best: number
  worst: number
  isForecast: boolean
}

const FORECAST_LABELS = ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export const MONTHLY_CHART_DATA: MonthlyForecastPoint[] = [
  ...ACTUAL_MONTHS.map(m => ({
    label: m.monthLabel,
    month: m.month,
    actual: m.totalRevenue,
    expected: m.totalRevenue,
    best: m.totalRevenue,
    worst: m.totalRevenue,
    isForecast: false,
  })),
  ...FORECAST_LABELS.map((label, i) => ({
    label,
    month: i + 6,
    actual: null,
    expected: Math.round(FORECAST_BASE * EXPECTED_FACTOR),
    best: Math.round(FORECAST_BASE * BEST_FACTOR),
    worst: Math.round(FORECAST_BASE * WORST_FACTOR),
    isForecast: true,
  })),
]

// ─── Quarterly forecasts ───────────────────────────────────────────────────────

export const Q3_EXPECTED = FORECAST_BASE * EXPECTED_FACTOR * 3
export const Q3_BEST     = FORECAST_BASE * BEST_FACTOR * 3
export const Q3_WORST    = FORECAST_BASE * WORST_FACTOR * 3

// Q4 applies a slight uptick (typically stronger quarter)
export const Q4_EXPECTED = FORECAST_BASE * 1.0 * 3
export const Q4_BEST     = FORECAST_BASE * 1.20 * 3
export const Q4_WORST    = FORECAST_BASE * WORST_FACTOR * 3

// Year-end total (Jan–May actual + Jun–Dec forecast)
export const YEAREND_EXPECTED = TOTAL_ACTUAL_YTD + FORECAST_BASE * EXPECTED_FACTOR * 7
export const YEAREND_BEST     = TOTAL_ACTUAL_YTD + FORECAST_BASE * BEST_FACTOR * 7
export const YEAREND_WORST    = TOTAL_ACTUAL_YTD + FORECAST_BASE * WORST_FACTOR * 7

// ─── Renewal metrics ───────────────────────────────────────────────────────────

const statusCounts = getContractStatusSummary()
export const ACTIVE_COUNT      = statusCounts.find(s => s.status === 'Active')?.count ?? 0
export const AUTORENEWED_COUNT = statusCounts.find(s => s.status === 'Autorenewed')?.count ?? 0
export const EXPIRING_COUNT    = statusCounts.find(s => s.status === 'Expiring')?.count ?? 0
export const EXPIRED_COUNT     = statusCounts.find(s => s.status === 'Expired')?.count ?? 0
export const TERMINATED_COUNT  = statusCounts.find(s => s.status === 'Terminated')?.count ?? 0

const successfulContracts = ACTIVE_COUNT + AUTORENEWED_COUNT
const totalEligible = ACTIVE_COUNT + AUTORENEWED_COUNT + EXPIRING_COUNT + EXPIRED_COUNT
export const CURRENT_RENEWAL_RATE = totalEligible > 0 ? (successfulContracts / totalEligible) * 100 : 0

// Predicted renewal rate: weighted by health score buckets
const renewableCandidates = contracts.filter(c =>
  c.status !== 'Terminated' && c.endDate !== 'Autorenewed'
)
export const PREDICTED_RENEWAL_RATE = renewableCandidates.length > 0
  ? renewableCandidates.reduce((s, c) => {
      const prob = c.healthScore >= 80 ? 95 : c.healthScore >= 60 ? 80 : c.healthScore >= 40 ? 60 : 35
      return s + prob
    }, 0) / renewableCandidates.length
  : CURRENT_RENEWAL_RATE

export const RENEWAL_RATE_BEST  = Math.min(100, PREDICTED_RENEWAL_RATE + 8)
export const RENEWAL_RATE_WORST = Math.max(0, PREDICTED_RENEWAL_RATE - 14)

// Expiring contract buckets
export const EXPIRING_90  = getExpiringContracts(90)
export const EXPIRING_180 = getExpiringContracts(180)
export const EXPIRING_MRC_90  = EXPIRING_90.reduce((s, c) => s + (c.mrc ?? 0), 0)
export const EXPIRING_MRC_180 = EXPIRING_180.reduce((s, c) => s + (c.mrc ?? 0), 0)

// Renewal forecast buckets for chart
const ids90  = new Set(EXPIRING_90.map(c => c.id))
const exp30  = getExpiringContracts(30)
const exp60  = getExpiringContracts(60)
const ids30  = new Set(exp30.map(c => c.id))
const ids60  = new Set(exp60.map(c => c.id))

export const RENEWAL_BUCKETS = [
  {
    label: '< 30 days',
    count: exp30.length,
    mrc: exp30.reduce((s, c) => s + (c.mrc ?? 0), 0),
    color: '#EF4444',
    risk: 'Critical',
  },
  {
    label: '31–60 days',
    count: exp60.filter(c => !ids30.has(c.id)).length,
    mrc: exp60.filter(c => !ids30.has(c.id)).reduce((s, c) => s + (c.mrc ?? 0), 0),
    color: '#F59E0B',
    risk: 'High',
  },
  {
    label: '61–90 days',
    count: EXPIRING_90.filter(c => !ids60.has(c.id)).length,
    mrc: EXPIRING_90.filter(c => !ids60.has(c.id)).reduce((s, c) => s + (c.mrc ?? 0), 0),
    color: '#F59E0B',
    risk: 'Medium',
  },
  {
    label: '91–180 days',
    count: EXPIRING_180.filter(c => !ids90.has(c.id)).length,
    mrc: EXPIRING_180.filter(c => !ids90.has(c.id)).reduce((s, c) => s + (c.mrc ?? 0), 0),
    color: '#22C55E',
    risk: 'Low',
  },
]

// ─── Risk metrics ──────────────────────────────────────────────────────────────

const highRiskList  = customers.filter(c => c.riskLevel === 'High')
const criticalList  = customers.filter(c => c.riskLevel === 'Critical')
const highOrCritical = customers.filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')

export const HIGH_RISK_COUNT     = highRiskList.length
export const CRITICAL_RISK_COUNT = criticalList.length
export const REVENUE_AT_RISK     = highOrCritical.reduce((s, c) => s + c.totalRevenue2026, 0)
export const CRITICAL_REVENUE    = criticalList.reduce((s, c) => s + c.totalRevenue2026, 0)

// Forecast risk: revenue at risk escalates if no action taken
export const FORECAST_RISK_REVENUE  = REVENUE_AT_RISK * 1.18  // +18% without intervention
export const RISK_TREND_DATA = [
  { label: 'Jan', value: Math.round(REVENUE_AT_RISK * 0.75) },
  { label: 'Feb', value: Math.round(REVENUE_AT_RISK * 0.82) },
  { label: 'Mar', value: Math.round(REVENUE_AT_RISK * 0.88) },
  { label: 'Apr', value: Math.round(REVENUE_AT_RISK * 0.94) },
  { label: 'Mei', value: REVENUE_AT_RISK },
  { label: 'Jun', value: Math.round(REVENUE_AT_RISK * 1.03) },
  { label: 'Jul', value: Math.round(REVENUE_AT_RISK * 1.07) },
  { label: 'Agu', value: Math.round(REVENUE_AT_RISK * 1.10) },
  { label: 'Sep', value: Math.round(REVENUE_AT_RISK * 1.13) },
  { label: 'Okt', value: Math.round(REVENUE_AT_RISK * 1.15) },
  { label: 'Nov', value: Math.round(REVENUE_AT_RISK * 1.17) },
  { label: 'Des', value: Math.round(REVENUE_AT_RISK * 1.18) },
]

// Risk by product: concentration risk → potential revenue loss
export const PRODUCT_RISK_FORECAST = PRODUCT_METRICS.map(p => ({
  productId: p.id,
  productName: p.name,
  color: p.color,
  concentrationRisk: p.concentrationRisk,
  revenueAtRisk: p.totalRevenue * (p.concentrationRisk / 100) * 0.3,
  tier: p.scorecard.tier,
})).sort((a, b) => b.revenueAtRisk - a.revenueAtRisk)

// ─── Growth opportunity metrics ────────────────────────────────────────────────

export const TOTAL_CROSS_SELL_MRC     = crossSellTargets.reduce((s, t) => s + t.estimatedMRCUplift, 0)
export const ANNUAL_CROSS_SELL_UPLIFT = TOTAL_CROSS_SELL_MRC * 12

const winOpps = opportunities.filter(o => o.status === 'Win')
export const WIN_PIPELINE = winOpps.reduce((s, o) => s + (o.totalRevenue ?? 0), 0)
export const GROWTH_OPPORTUNITY_VALUE = ANNUAL_CROSS_SELL_UPLIFT + WIN_PIPELINE

export const CROSS_SELL_BY_PRODUCT = PRODUCT_METRICS.map(p => ({
  productId: p.id,
  productName: p.name,
  color: p.color,
  monthlyUplift: p.crossSellToUplift,
  annualUplift: p.crossSellToUplift * 12,
  targetCount: p.crossSellToCount,
})).sort((a, b) => b.annualUplift - a.annualUplift)

export const CROSS_SELL_BY_AM = AM_METRICS.map(am => ({
  amId: am.id,
  amName: am.name,
  monthlyUplift: am.crossSellMRCUplift,
  annualUplift: am.crossSellMRCUplift * 12,
  customerCount: am.customerCount,
  crossSellCount: am.crossSellCount,
})).sort((a, b) => b.annualUplift - a.annualUplift)

// Top customers by cross-sell value
const custCrossMap: Record<string, number> = {}
crossSellTargets.forEach(t => {
  custCrossMap[t.customerId] = (custCrossMap[t.customerId] ?? 0) + t.estimatedMRCUplift
})
export const CROSS_SELL_BY_CUSTOMER = Object.entries(custCrossMap)
  .map(([customerId, uplift]) => {
    const c = customers.find(x => x.id === customerId)
    return {
      customerId,
      customerName: c?.name ?? customerId,
      annualUplift: uplift * 12,
      monthlyUplift: uplift,
      riskLevel: c?.riskLevel ?? 'Low',
      healthScore: c?.healthScore ?? 0,
    }
  })
  .sort((a, b) => b.annualUplift - a.annualUplift)
  .slice(0, 10)

// ─── Product forecast ─────────────────────────────────────────────────────────

export const PRODUCT_FORECAST = PRODUCT_METRICS.map(p => {
  const mayRevenue = p.monthlyRevenue[4]?.revenue ?? 0
  const avgMonthly = p.totalRevenue / 5
  const forecastMonthly = mayRevenue > 0 ? (mayRevenue + avgMonthly) / 2 : avgMonthly
  return {
    productId: p.id,
    productName: p.name,
    color: p.color,
    tier: p.scorecard.tier,
    currentRevenue: p.totalRevenue,
    forecastRevenue: Math.round(p.totalRevenue + forecastMonthly * 7 * EXPECTED_FACTOR),
    forecastBest:    Math.round(p.totalRevenue + forecastMonthly * 7 * BEST_FACTOR),
    forecastWorst:   Math.round(p.totalRevenue + forecastMonthly * 7 * WORST_FACTOR),
    monthlyForecast: Math.round(forecastMonthly * EXPECTED_FACTOR),
    growthPct: p.growthPct,
    adoptionRate: p.adoptionRate,
  }
}).sort((a, b) => b.forecastRevenue - a.forecastRevenue)

// ─── Account Manager forecast ─────────────────────────────────────────────────

export const AM_FORECAST = AM_METRICS.map(am => {
  const monthlyRun = am.totalRevenue2026 / 5
  const renewalQuality = am.scorecard.renewalScore / 100

  // Per-AM churn risk adjustment from unified intelligence
  const amCustIds = customers.filter(c => c.accountManagerId === am.id).map(c => c.id)
  const amChurnRiskAvg = amCustIds.length > 0
    ? amCustIds.reduce((s, id) => s + (intelligenceIndex.get(id)?.scores.churnRiskScore ?? 30), 0) / amCustIds.length
    : PORTFOLIO_CHURN_RISK_AVG
  const amChurnMultiplier =
    amChurnRiskAvg >= 70 ? 0.92
    : amChurnRiskAvg >= 50 ? 0.95
    : amChurnRiskAvg >= 30 ? 0.98
    : 1.0
  const amWorstFactor = WORST_FACTOR * amChurnMultiplier

  return {
    amId: am.id,
    amName: am.name,
    amCode: am.code,
    divisionId: am.divisionId,
    tier: am.scorecard.tier,
    currentRevenue: am.totalRevenue2026,
    forecastRevenue: Math.round(am.totalRevenue2026 + monthlyRun * 7 * EXPECTED_FACTOR * renewalQuality),
    forecastBest:    Math.round(am.totalRevenue2026 + monthlyRun * 7 * BEST_FACTOR),
    forecastWorst:   Math.round(am.totalRevenue2026 + monthlyRun * 7 * amWorstFactor * renewalQuality),
    revAtRisk: am.revAtRisk,
    crossSellPotential: am.crossSellMRCUplift * 12,
    expiringIn90: am.expiringIn90,
    expiringMRC90: am.expiringMRC90,
    customerCount: am.customerCount,
    churnRiskAvg: Math.round(amChurnRiskAvg),
    serviceQualityAvg: am.avgServiceQualityScore,
  }
}).sort((a, b) => b.forecastRevenue - a.forecastRevenue)

// ─── Scenario simulator defaults ──────────────────────────────────────────────

export const DEFAULT_RENEWAL_RATE = Math.max(80, Math.min(100, Math.round(PREDICTED_RENEWAL_RATE)))
export const DEFAULT_CHURN_RATE   = Math.min(20, Math.max(0, Math.round(
  (criticalList.length / Math.max(1, customers.length)) * 100 + 2
)))

// ─── Scenario comparison (pre-computed for Section 7) ─────────────────────────

function computeScenario(renewalRatePct: number, crossSellRatePct: number, churnRatePct: number, growthRatePct: number) {
  const renewalDelta = EXPIRING_MRC_180 * 12 * ((renewalRatePct - DEFAULT_RENEWAL_RATE) / 100)
  const crossSellRevenue = (crossSellRatePct / 100) * TOTAL_CROSS_SELL_MRC * 12
  const churnLoss = -(churnRatePct / 100) * (TOTAL_ACTUAL_YTD / 5) * 7
  const growthRevenue = (growthRatePct / 100) * MONTHLY_BASELINE * 7
  const totalRevenue = YEAREND_EXPECTED + renewalDelta + crossSellRevenue + churnLoss + growthRevenue
  const netGrowth = totalRevenue - TOTAL_ACTUAL_YTD
  const riskRevenue = Math.max(0, REVENUE_AT_RISK * (1 + churnRatePct / 100) - renewalDelta * 0.3)
  const retentionRate = renewalRatePct - churnRatePct * 0.5
  return { totalRevenue, netGrowth, riskRevenue, retentionRate }
}

export const SCENARIOS = {
  best:     computeScenario(95, 30, 2, 20),
  expected: computeScenario(DEFAULT_RENEWAL_RATE, 10, DEFAULT_CHURN_RATE, 5),
  worst:    computeScenario(75, 3, 15, 0),
}

// ─── Main KPI export ──────────────────────────────────────────────────────────

export const FORECAST_KPIS = {
  forecastQ3: Q3_EXPECTED,
  forecastQ4: Q4_EXPECTED,
  forecastYearEnd: YEAREND_EXPECTED,
  predictedRenewalRate: PREDICTED_RENEWAL_RATE,
  revenueAtRisk: REVENUE_AT_RISK,
  growthOpportunityValue: GROWTH_OPPORTUNITY_VALUE,
  NOW,
}
