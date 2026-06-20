// ─── Contract Analytics Intelligence — Core Metrics ───────────────────────────
// All contract intelligence pre-computed at module load.
// Consumed by: ActiveContracts, ExpiringContracts, RenewalPipeline pages.

import {
  contracts, customers, customerMap, productMap, divisionMap,
  areaMap, industryMap, intelligenceIndex,
} from '@/data'
import type { Contract } from '@/types'

// ─── Shared Constants ─────────────────────────────────────────────────────────

export const NOW = new Date('2026-06-17')

export const PRODUCT_COLORS: Record<string, string> = {
  'prod-siska':   '#9333EA',
  'prod-amber':   '#F59E0B',
  'prod-sinatra': '#3B82F6',
  'prod-sinta':   '#EC4899',
  'prod-soraia':  '#06B6D4',
  'prod-gita':    '#22C55E',
}

export const CHURN_COLOR: Record<string, string> = {
  Low: '#22C55E', Medium: '#F59E0B', High: '#EF4444', Critical: '#DC2626',
}

export const RENEWAL_BAND_COLOR: Record<string, string> = {
  'Very High': '#22C55E', 'High': '#3B82F6', 'Medium': '#F59E0B', 'Low': '#EF4444',
}

export const PRIORITY_COLOR: Record<string, string> = {
  Critical: '#DC2626', High: '#EF4444', Medium: '#F97316', Low: '#22C55E',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)) }

function daysUntil(endDate: string | null | 'Autorenewed'): number | null {
  if (!endDate || endDate === 'Autorenewed') return null
  const d = Math.ceil((new Date(endDate).getTime() - NOW.getTime()) / 86400000)
  return d > 0 ? d : null
}

function contractDuration(startDate: string | null, endDate: string | null | 'Autorenewed'): number | null {
  if (!startDate) return null
  const end = endDate && endDate !== 'Autorenewed' ? new Date(endDate) : NOW
  return Math.max(0, Math.round((end.getTime() - new Date(startDate).getTime()) / 86400000))
}

// ─── Renewal Probability Formula ──────────────────────────────────────────────
// 30% Unified Health + 25% Inverse Churn Risk + 20% Complaint Freq + 15% Downtime + 10% Contract Health

function calcRenewalProbability(
  unifiedHealth: number,
  churnRisk: number,
  complaintFrequency: number,
  downtimeImpact: number,
  contractHealth: number,
): number {
  return clamp(Math.round(
    unifiedHealth     * 0.30 +
    (100 - churnRisk) * 0.25 +
    complaintFrequency * 0.20 +
    downtimeImpact    * 0.15 +
    contractHealth    * 0.10
  ), 0, 100)
}

export function renewalBand(p: number): 'Very High' | 'High' | 'Medium' | 'Low' {
  if (p >= 80) return 'Very High'
  if (p >= 60) return 'High'
  if (p >= 40) return 'Medium'
  return 'Low'
}

// ─── EnrichedContract ─────────────────────────────────────────────────────────

export interface EnrichedContract {
  id: string
  customerId: string
  customerName: string
  productId: string
  productName: string
  productColor: string
  divisionId: string
  divisionCode: string
  areaId: string
  areaName: string
  industryId: string
  industryName: string
  projectName: string
  contractNumber: string | null
  startDate: string | null
  endDate: string | 'Autorenewed' | null
  contractValue: number
  mrc: number
  otc: number
  total2026: number
  status: Contract['status']
  contractHealthScore: number
  accountManagerId: string | null

  // Intelligence enrichment
  unifiedHealthScore: number
  churnRiskScore: number
  churnRiskLevel: string
  serviceQualityScore: number
  complaintCount: number
  downtimeHours: number
  complaintFrequency: number
  downtimeImpact: number
  hasHighComplaint: boolean
  hasHighDowntime: boolean

  // Computed
  daysRemaining: number | null
  durationDays: number | null
  renewalProbability: number
  renewalProbabilityBand: 'Very High' | 'High' | 'Medium' | 'Low'
  priorityScore: number
  priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low'
  isExpiring30: boolean
  isExpiring90: boolean
  isExpiring180: boolean
}

// ─── Build Enriched Registry ──────────────────────────────────────────────────

function enrich(c: Contract): EnrichedContract {
  const cust = customerMap.get(c.customerId)
  const prod = productMap.get(c.productId)
  const div  = divisionMap.get(c.divisionId)
  const area = cust ? areaMap.get(cust.areaId) : null
  const ind  = cust ? industryMap.get(cust.industryId) : null
  const intel = intelligenceIndex.get(c.customerId)

  const unifiedHealth    = intel?.scores.unifiedHealthScore ?? cust?.healthScore ?? 70
  const churnRisk        = intel?.scores.churnRiskScore ?? 30
  const churnRiskLevel   = intel?.scores.churnRiskLevel ?? 'Low'
  const serviceQuality   = intel?.scores.serviceQualityScore ?? 70
  const complaintFreq    = intel?.scores.subScores.complaintFrequency ?? 90
  const downtimeImp      = intel?.scores.subScores.downtimeImpact ?? 90
  const complaintCount   = intel?.complaints.count ?? 0
  const downtimeHours    = Math.round((intel?.complaints.totalDowntimeMinutes ?? 0) / 60)
  const hasHighComplaint = intel?.flags.hasHighComplaint ?? false
  const hasHighDowntime  = intel?.flags.hasHighDowntime ?? false

  const dr = daysUntil(c.endDate)
  const contractValue = c.contractValue ?? 0
  const mrc = c.mrc ?? 0

  const renewalProbability = calcRenewalProbability(
    unifiedHealth, churnRisk, complaintFreq, downtimeImp, c.healthScore
  )

  return {
    id: c.id,
    customerId: c.customerId,
    customerName: cust?.name ?? c.customerId,
    productId: c.productId,
    productName: prod?.name ?? c.productId,
    productColor: PRODUCT_COLORS[c.productId] ?? '#71717A',
    divisionId: c.divisionId,
    divisionCode: div?.code ?? c.divisionId,
    areaId: cust?.areaId ?? '',
    areaName: area?.name ?? '—',
    industryId: cust?.industryId ?? '',
    industryName: ind?.subName ?? '—',
    projectName: c.projectName,
    contractNumber: c.contractNumber,
    startDate: c.startDate,
    endDate: c.endDate,
    contractValue,
    mrc,
    otc: c.otc ?? 0,
    total2026: c.total2026 ?? 0,
    status: c.status,
    contractHealthScore: c.healthScore,
    accountManagerId: c.accountManagerId,
    unifiedHealthScore: unifiedHealth,
    churnRiskScore: churnRisk,
    churnRiskLevel,
    serviceQualityScore: serviceQuality,
    complaintCount,
    downtimeHours,
    complaintFrequency: complaintFreq,
    downtimeImpact: downtimeImp,
    hasHighComplaint,
    hasHighDowntime,
    daysRemaining: dr,
    durationDays: contractDuration(c.startDate, c.endDate),
    renewalProbability,
    renewalProbabilityBand: renewalBand(renewalProbability),
    priorityScore: 0,  // computed after max is known
    priorityLevel: 'Low',
    isExpiring30:  dr !== null && dr <= 30,
    isExpiring90:  dr !== null && dr <= 90,
    isExpiring180: dr !== null && dr <= 180,
  }
}

const ALL_ENRICHED_RAW = contracts.map(enrich)

// Compute priority scores (requires knowing max contractValue across expiring contracts)
const expiringRaw = ALL_ENRICHED_RAW.filter(c => c.isExpiring180)
const maxValue = expiringRaw.reduce((m, c) => Math.max(m, c.contractValue), 1)

export const ALL_ENRICHED: EnrichedContract[] = ALL_ENRICHED_RAW.map(c => {
  if (!c.isExpiring180) return c
  const valueScore     = (c.contractValue / maxValue) * 100
  const churnScore     = c.churnRiskScore
  const complaintScore = c.hasHighComplaint ? 100 : c.complaintCount > 10 ? 50 : 0
  const urgencyScore   = c.daysRemaining !== null ? clamp((1 - c.daysRemaining / 180) * 100, 0, 100) : 0
  const ps = Math.round(
    valueScore * 0.40 + churnScore * 0.25 + complaintScore * 0.20 + urgencyScore * 0.15
  )
  const pl: EnrichedContract['priorityLevel'] =
    ps >= 60 ? 'Critical' : ps >= 40 ? 'High' : ps >= 20 ? 'Medium' : 'Low'
  return { ...c, priorityScore: ps, priorityLevel: pl }
})

export const ALL_ENRICHED_MAP = new Map(ALL_ENRICHED.map(c => [c.id, c]))

// ─── Active Portfolio ──────────────────────────────────────────────────────────

export const ACTIVE_PORTFOLIO = ALL_ENRICHED.filter(
  c => c.status === 'Active' || c.status === 'Autorenewed'
).sort((a, b) => b.contractValue - a.contractValue)

export const PORTFOLIO_KPIS = (() => {
  const totalContracts   = ACTIVE_PORTFOLIO.length
  const totalValue       = ACTIVE_PORTFOLIO.reduce((s, c) => s + c.contractValue, 0)
  const totalMRC         = ACTIVE_PORTFOLIO.reduce((s, c) => s + c.mrc, 0)
  const withDuration     = ACTIVE_PORTFOLIO.filter(c => c.durationDays !== null)
  const avgDurationMonths = withDuration.length > 0
    ? Math.round(withDuration.reduce((s, c) => s + (c.durationDays ?? 0), 0) / withDuration.length / 30)
    : 0
  const avgHealthScore   = totalContracts > 0
    ? Math.round(ACTIVE_PORTFOLIO.reduce((s, c) => s + c.contractHealthScore, 0) / totalContracts)
    : 0
  const revenueProtected = ACTIVE_PORTFOLIO.reduce((s, c) => s + c.total2026, 0)
  return { totalContracts, totalValue, totalMRC, avgDurationMonths, avgHealthScore, revenueProtected }
})()

// ─── Portfolio Breakdown ───────────────────────────────────────────────────────

function groupBy<T>(arr: T[], key: (t: T) => string): Record<string, T[]> {
  const result: Record<string, T[]> = {}
  for (const item of arr) {
    const k = key(item)
    if (!result[k]) result[k] = []
    result[k].push(item)
  }
  return result
}

function breakdownStats(group: EnrichedContract[]) {
  return {
    count: group.length,
    totalValue: group.reduce((s, c) => s + c.contractValue, 0),
    totalMRC: group.reduce((s, c) => s + c.mrc, 0),
    total2026: group.reduce((s, c) => s + c.total2026, 0),
  }
}

export const BY_PRODUCT = Object.entries(groupBy(ACTIVE_PORTFOLIO, c => c.productId))
  .map(([id, group]) => ({
    id, name: group[0].productName, color: group[0].productColor, ...breakdownStats(group)
  })).sort((a, b) => b.count - a.count)

export const BY_DIVISION = Object.entries(groupBy(ACTIVE_PORTFOLIO, c => c.divisionId))
  .map(([id, group]) => ({
    id, name: group[0].divisionCode, color: '#9333EA', ...breakdownStats(group)
  })).sort((a, b) => b.count - a.count)

export const BY_AREA = Object.entries(groupBy(ACTIVE_PORTFOLIO, c => c.areaId))
  .map(([id, group]) => ({
    id, name: group[0].areaName, color: '#06B6D4', ...breakdownStats(group)
  })).sort((a, b) => b.count - a.count)

export const BY_INDUSTRY = Object.entries(groupBy(ACTIVE_PORTFOLIO, c => c.industryId))
  .map(([id, group]) => ({
    id, name: group[0].industryName, color: '#3B82F6', ...breakdownStats(group)
  })).sort((a, b) => b.count - a.count)

export const TOP_BY_VALUE = [...ACTIVE_PORTFOLIO].sort((a, b) => b.contractValue - a.contractValue).slice(0, 20)

// Customer concentration
const custValueMap: Record<string, { name: string; contracts: number; totalValue: number; totalMRC: number }> = {}
ACTIVE_PORTFOLIO.forEach(c => {
  if (!custValueMap[c.customerId]) custValueMap[c.customerId] = { name: c.customerName, contracts: 0, totalValue: 0, totalMRC: 0 }
  custValueMap[c.customerId].contracts++
  custValueMap[c.customerId].totalValue += c.contractValue
  custValueMap[c.customerId].totalMRC += c.mrc
})
export const CUSTOMER_CONCENTRATION_BY_VALUE = Object.values(custValueMap)
  .sort((a, b) => b.totalValue - a.totalValue).slice(0, 10)
export const CUSTOMER_CONCENTRATION_BY_COUNT = Object.values(custValueMap)
  .sort((a, b) => b.contracts - a.contracts).slice(0, 10)

// ─── Expiring Contracts ────────────────────────────────────────────────────────

export const EXPIRING_30  = ALL_ENRICHED.filter(c => c.isExpiring30).sort((a, b) => (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999))
export const EXPIRING_60  = ALL_ENRICHED.filter(c => c.daysRemaining !== null && c.daysRemaining > 30 && c.daysRemaining <= 60).sort((a, b) => (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999))
export const EXPIRING_90  = ALL_ENRICHED.filter(c => c.daysRemaining !== null && c.daysRemaining > 60 && c.daysRemaining <= 90).sort((a, b) => (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999))
export const EXPIRING_180 = ALL_ENRICHED.filter(c => c.daysRemaining !== null && c.daysRemaining > 90 && c.daysRemaining <= 180).sort((a, b) => (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999))
export const ALL_EXPIRING  = ALL_ENRICHED.filter(c => c.isExpiring180)

// Revenue at risk: contracts expiring ≤90d with high churn/complaint/downtime
export const AT_RISK_CONTRACTS = ALL_ENRICHED.filter(c =>
  c.isExpiring90 &&
  (c.churnRiskLevel === 'High' || c.churnRiskLevel === 'Critical' || c.hasHighComplaint || c.hasHighDowntime)
)
export const REVENUE_AT_RISK_MRC = AT_RISK_CONTRACTS.reduce((s, c) => s + c.mrc, 0)
export const REVENUE_AT_RISK_VALUE = AT_RISK_CONTRACTS.reduce((s, c) => s + c.contractValue, 0)

export const CONTRACT_PRIORITY_LIST = ALL_EXPIRING
  .sort((a, b) => b.priorityScore - a.priorityScore)

// Executive escalation: contracts meeting ≥2 escalation criteria
const p75Value = (() => {
  const vals = ALL_ENRICHED.map(c => c.contractValue).sort((a, b) => b - a)
  return vals[Math.floor(vals.length * 0.25)] ?? 0
})()
export const EXEC_ESCALATION_LIST = ALL_EXPIRING.filter(c => {
  let signals = 0
  if (c.contractValue >= p75Value) signals++
  if (c.hasHighComplaint) signals++
  if (c.hasHighDowntime) signals++
  if (c.daysRemaining !== null && c.daysRemaining <= 60) signals++
  if (c.churnRiskScore >= 50) signals++
  return signals >= 2
}).sort((a, b) => b.priorityScore - a.priorityScore).slice(0, 12)

// ─── Renewal Pipeline ─────────────────────────────────────────────────────────

// Renewal candidates: any contract with a future expiry (not autorenewed/terminated)
export const RENEWAL_CANDIDATES = ALL_ENRICHED.filter(c =>
  c.status !== 'Terminated' && c.status !== 'Autorenewed' && c.status !== 'Expired' &&
  c.daysRemaining !== null && c.daysRemaining > 0
).sort((a, b) => b.renewalProbability - a.renewalProbability)

export const RENEWAL_BY_BAND: Record<string, EnrichedContract[]> = {
  'Very High': RENEWAL_CANDIDATES.filter(c => c.renewalProbabilityBand === 'Very High'),
  'High':      RENEWAL_CANDIDATES.filter(c => c.renewalProbabilityBand === 'High'),
  'Medium':    RENEWAL_CANDIDATES.filter(c => c.renewalProbabilityBand === 'Medium'),
  'Low':       RENEWAL_CANDIDATES.filter(c => c.renewalProbabilityBand === 'Low'),
}

// Renewal forecast (MRC-based annualized)
const mrcBand = (band: string) => RENEWAL_BY_BAND[band]?.reduce((s, c) => s + c.mrc, 0) ?? 0
export const RENEWAL_FORECAST = {
  best: Math.round(
    mrcBand('Very High') * 12 * 1.0 +
    mrcBand('High')      * 12 * 0.90 +
    mrcBand('Medium')    * 12 * 0.60 +
    mrcBand('Low')       * 12 * 0.25
  ),
  expected: Math.round(
    mrcBand('Very High') * 12 * 0.95 +
    mrcBand('High')      * 12 * 0.75 +
    mrcBand('Medium')    * 12 * 0.35 +
    mrcBand('Low')       * 12 * 0.10
  ),
  worst: Math.round(
    mrcBand('Very High') * 12 * 0.80 +
    mrcBand('High')      * 12 * 0.50 +
    mrcBand('Medium')    * 12 * 0.15 +
    mrcBand('Low')       * 12 * 0.0
  ),
  totalMRCAtRisk: RENEWAL_CANDIDATES.reduce((s, c) => s + c.mrc, 0),
}

const totalRenewMRC = RENEWAL_CANDIDATES.reduce((s, c) => s + c.mrc, 0)
const highConfMRC   = (mrcBand('Very High') + mrcBand('High'))
export const RENEWAL_CONFIDENCE_SCORE = totalRenewMRC > 0 ? Math.round((highConfMRC / totalRenewMRC) * 100) : 0

// Churn exposure: revenue lost if low-probability customers churn
export const CHURN_EXPOSURE = RENEWAL_CANDIDATES
  .filter(c => c.renewalProbabilityBand === 'Low' || c.renewalProbabilityBand === 'Medium')
  .map(c => ({
    ...c,
    exposureMRC: Math.round(c.mrc * (1 - c.renewalProbability / 100)),
  }))
  .sort((a, b) => b.exposureMRC - a.exposureMRC)
  .slice(0, 10)

// Renewal leaderboard: renewalProbability × annualized MRC
export const RENEWAL_LEADERBOARD = (() => {
  const custMap: Record<string, { name: string; annualValue: number; probability: number; count: number; band: string }> = {}
  RENEWAL_CANDIDATES.forEach(c => {
    if (!custMap[c.customerId]) custMap[c.customerId] = {
      name: c.customerName, annualValue: 0, probability: 0, count: 0, band: c.renewalProbabilityBand
    }
    custMap[c.customerId].annualValue += c.mrc * 12
    custMap[c.customerId].probability = Math.max(custMap[c.customerId].probability, c.renewalProbability)
    custMap[c.customerId].count++
  })
  return Object.values(custMap)
    .map(c => ({ ...c, renewalValue: Math.round(c.annualValue * (c.probability / 100)) }))
    .sort((a, b) => b.renewalValue - a.renewalValue)
    .slice(0, 10)
})()

// ─── KPI for Expiring Page ────────────────────────────────────────────────────

export const EXPIRY_KPIS = {
  exp30: EXPIRING_30.length,
  exp90: EXPIRING_30.length + EXPIRING_60.length + EXPIRING_90.length,
  revenueAtRiskMRC: REVENUE_AT_RISK_MRC,
  highChurnContracts: ALL_EXPIRING.filter(c => c.churnRiskLevel === 'High' || c.churnRiskLevel === 'Critical').length,
  highComplaintExpiring: ALL_EXPIRING.filter(c => c.hasHighComplaint).length,
  execAttentionCount: EXEC_ESCALATION_LIST.length,
}

// ─── Renewal KPIs ─────────────────────────────────────────────────────────────

export const RENEWAL_KPIS = {
  opportunities: RENEWAL_CANDIDATES.length,
  expectedRenewals: RENEWAL_BY_BAND['Very High'].length + RENEWAL_BY_BAND['High'].length,
  revenueExpectedToRenew: RENEWAL_FORECAST.expected,
  revenueExpectedToChurn: RENEWAL_FORECAST.totalMRCAtRisk * 12 - RENEWAL_FORECAST.expected,
  renewalSuccessRate: RENEWAL_CONFIDENCE_SCORE,
  confidenceScore: RENEWAL_CONFIDENCE_SCORE,
}
