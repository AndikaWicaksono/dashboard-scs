/**
 * build-intelligence.cjs — Unified Customer Intelligence ETL
 *
 * Joins 7 datasets for each of the 73 CRM customers:
 *   1. customers.json         — identity, AM, division, area, industry
 *   2. contracts.json         — contract health, expiry, MRC
 *   3. monthly-revenues.json  — revenue stability, trend
 *   4. opportunities.json     — pipeline wins/losses
 *   5. cross-sell.json        — cross-sell potential
 *   6. customer-monitoring.json — complaint count, downtime, monitoring flags
 *   7. complaint-customers.json — fault breakdown, resolution categories
 *
 * Outputs: src/data/customer-intelligence.json
 * Run:     node project/etl/build-intelligence.cjs
 */

const fs   = require('fs')
const path = require('path')

const SRC = path.resolve(__dirname, '../../src/data')

// ── Load all datasets ─────────────────────────────────────────────────────────

const customers      = JSON.parse(fs.readFileSync(path.join(SRC, 'customers.json'),          'utf8'))
const contracts      = JSON.parse(fs.readFileSync(path.join(SRC, 'contracts.json'),          'utf8'))
const monthlyRevs    = JSON.parse(fs.readFileSync(path.join(SRC, 'monthly-revenues.json'),   'utf8'))
const opportunities  = JSON.parse(fs.readFileSync(path.join(SRC, 'opportunities.json'),      'utf8'))
const crossSell      = JSON.parse(fs.readFileSync(path.join(SRC, 'cross-sell.json'),         'utf8'))
const monitoring     = JSON.parse(fs.readFileSync(path.join(SRC, 'customer-monitoring.json'),'utf8'))
const complaintCusts = JSON.parse(fs.readFileSync(path.join(SRC, 'complaint-customers.json'),'utf8'))

// ── Reference values ──────────────────────────────────────────────────────────

const NOW              = new Date('2026-06-19')
const EXPIRY_90        = new Date(NOW.getTime() + 90  * 86400000)
const EXPIRY_30        = new Date(NOW.getTime() + 30  * 86400000)
const EXPIRY_180       = new Date(NOW.getTime() + 180 * 86400000)
const TOTAL_PORTFOLIO  = customers.reduce((s, c) => s + c.totalRevenue2026, 0)
const ACTIVE_MONTHS    = [1,2,3,4,5]
const PRODUCT_TOTAL    = 6   // max product count for diversity scoring

// ── Index tables ──────────────────────────────────────────────────────────────

/** monitoringIndex: customerId → monitoring record */
const monitoringById = new Map()
for (const m of monitoring) {
  if (m.customerId) monitoringById.set(m.customerId, m)
}

/** complaintCustByName: normalized name → complaint-customer record */
const complaintCustById = new Map()
for (const cc of complaintCusts) {
  if (cc.customerId) complaintCustById.set(cc.customerId, cc)
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysUntil(endDate) {
  if (!endDate || endDate === 'Autorenewed' || endDate === 'Kontrak Baru') return null
  const d = new Date(endDate)
  if (isNaN(d.getTime())) return null
  return Math.ceil((d.getTime() - NOW.getTime()) / 86400000)
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

// ── Sub-score calculators ─────────────────────────────────────────────────────

/**
 * Revenue Stability (0-100)
 * Measures consistency + coverage of monthly revenue Jan–May 2026.
 */
function calcRevenueStability(customerId) {
  const revs = monthlyRevs.filter(r => r.customerId === customerId && r.year === 2026 && r.month <= 5)
  const monthlyTotals = ACTIVE_MONTHS.map(m =>
    revs.filter(r => r.month === m).reduce((s, r) => s + r.revenue, 0)
  )
  const nonZero = monthlyTotals.filter(v => v > 0)
  if (nonZero.length === 0) return 10

  const monthsCoverage = Math.round((nonZero.length / 5) * 100)
  if (nonZero.length === 1) return Math.round((30 + monthsCoverage) / 2)

  const mean   = nonZero.reduce((s, v) => s + v, 0) / nonZero.length
  const stdDev = Math.sqrt(nonZero.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / nonZero.length)
  const cv     = mean > 0 ? stdDev / mean : 0
  const consistency = clamp(Math.round((1 - cv * 0.8) * 100), 5, 100)
  return clamp(Math.round((consistency + monthsCoverage) / 2), 5, 100)
}

/**
 * Revenue Trend (Apr→May growth %)
 */
function calcRevenueTrend(customerId) {
  const revs = monthlyRevs.filter(r => r.customerId === customerId && r.year === 2026)
  const apr  = revs.filter(r => r.month === 4).reduce((s, r) => s + r.revenue, 0)
  const may  = revs.filter(r => r.month === 5).reduce((s, r) => s + r.revenue, 0)
  if (apr === 0) return null
  return parseFloat(((may - apr) / apr * 100).toFixed(2))
}

/**
 * Contract Health (0-100)
 * Active contract ratio × 70 + avg contract health × 0.30
 */
function calcContractHealth(myContracts) {
  if (myContracts.length === 0) return 0
  const active       = myContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
  const avgCHealth   = myContracts.reduce((s, c) => s + (c.healthScore ?? 50), 0) / myContracts.length
  return clamp(Math.round((active.length / myContracts.length) * 70 + avgCHealth * 0.30), 0, 100)
}

/**
 * Product Diversity (0-100)
 * Unique product count / 6 (total product catalogue) × 100
 */
function calcProductDiversity(myContracts) {
  const uniqueProducts = new Set(myContracts.map(c => c.productId)).size
  return clamp(Math.round((uniqueProducts / PRODUCT_TOTAL) * 100), 0, 100)
}

/**
 * Complaint Frequency Score (0-100, higher = fewer complaints = healthier)
 */
function calcComplaintFrequency(mon) {
  if (!mon || mon.complaintCount === 0) return 90  // no complaints on record = healthy
  const n = mon.complaintCount
  if (n <= 3)  return 85
  if (n <= 10) return 70
  if (n <= 30) return 45
  if (n <= 60) return 20
  return 5
}

/**
 * Downtime Impact Score (0-100, higher = less downtime impact = healthier)
 */
function calcDowntimeImpact(mon) {
  if (!mon || mon.totalDowntimeMinutes === 0) return 90
  const avg = mon.avgDowntimeMinutes
  if (avg === null) return 60
  if (avg < 120)   return 90
  if (avg < 240)   return 75
  if (avg < 720)   return 55
  if (avg < 2000)  return 30
  return 10
}

/**
 * Resolution Performance Score (0-100)
 * Penalizes: high no-action rate, high partner cable dependency, high RFO churn.
 * Rewards: fast avg resolution time.
 */
function calcResolutionPerformance(mon, complaintCust) {
  if (!mon || mon.complaintCount === 0) return 80   // neutral — no data to penalize

  let score = 100
  const total = mon.complaintCount

  // No-action rate (PARTNER cable — PGNCOM can't control, but hurts customers)
  const partnerRate  = mon.cableOwnerBreakdown
    ? (mon.cableOwnerBreakdown.PARTNER ?? 0) / total
    : 0
  if (partnerRate > 0.50) score -= 20
  else if (partnerRate > 0.30) score -= 12
  else if (partnerRate > 0.15) score -= 6

  // RFO rate (recurring physical faults suggest infrastructure issues)
  const rfoRate = total > 0 ? (mon.rfoCount ?? 0) / total : 0
  if (rfoRate > 0.70) score -= 18
  else if (rfoRate > 0.50) score -= 10

  // No-action category rate (from complaint-customers actionCategories)
  if (complaintCust && complaintCust.actionCategories) {
    const noAction = complaintCust.actionCategories.no_action ?? 0
    const noActionRate = noAction / total
    if (noActionRate > 0.40) score -= 20
    else if (noActionRate > 0.25) score -= 12
    else if (noActionRate > 0.10) score -= 6
  }

  // Fast resolution bonus
  if (mon.avgDowntimeMinutes !== null) {
    if (mon.avgDowntimeMinutes < 120)  score += 15
    else if (mon.avgDowntimeMinutes < 240) score += 5
  }

  return clamp(score, 0, 100)
}

/**
 * Opportunity Pipeline Score (0-100)
 * Based on cross-sell targets and historical win rate.
 */
function calcOpportunityPipeline(customerId, customerName) {
  const myCrossSell = crossSell.filter(t => t.customerId === customerId)
  const nameNorm    = customerName.toLowerCase()
  const relatedOpps = opportunities.filter(o =>
    o.customerName.toLowerCase().includes(nameNorm.split(' ')[0]) ||
    nameNorm.includes(o.customerName.toLowerCase().split(' ')[0])
  )
  const wins   = relatedOpps.filter(o => o.status === 'Win').length
  const losses = relatedOpps.filter(o => o.status === 'Lost').length

  let score = 50  // neutral baseline
  score += Math.min(myCrossSell.length * 8, 30)   // cross-sell upside
  score += wins * 15                                // proven win history
  score -= losses * 5                               // loss history penalty
  return clamp(score, 0, 100)
}

// ── Unified Health Score ───────────────────────────────────────────────────────

/**
 * Unified Health Score (0-100)
 *
 * Weights:
 *   Revenue Stability      20%
 *   Contract Health        20%
 *   Product Diversity      10%
 *   Complaint Frequency    20%   ← NEW (was absent from legacy healthScore)
 *   Downtime Impact        15%   ← NEW
 *   Resolution Performance 10%   ← NEW
 *   Opportunity Pipeline    5%
 */
function calcUnifiedHealthScore(subScores) {
  return clamp(Math.round(
    subScores.revenueStability    * 0.20 +
    subScores.contractHealth      * 0.20 +
    subScores.productDiversity    * 0.10 +
    subScores.complaintFrequency  * 0.20 +
    subScores.downtimeImpact      * 0.15 +
    subScores.resolutionPerf      * 0.10 +
    subScores.opportunityPipeline * 0.05
  ), 0, 100)
}

// ── Churn Risk Score ───────────────────────────────────────────────────────────

/**
 * Churn Risk Score (0-100, higher = more at risk)
 *
 * Weights:
 *   Contract Expiry Risk       25%
 *   Complaint Volume Risk      20%   ← NEW
 *   Downtime Impact Risk       15%   ← NEW
 *   Revenue Concentration Risk 10%
 *   Resolution Failure Risk    10%   ← NEW
 *   Health Decline Risk        10%
 *   Product Mono Risk          10%
 */
function calcChurnRiskScore(params) {
  const {
    myContracts, mon, resolutionPerf,
    legacyHealthScore, customerId, totalRevenue2026, productDiversity
  } = params

  // Contract Expiry Risk (0-100)
  const expiring90 = myContracts.filter(c => {
    const d = daysUntil(c.endDate)
    return d !== null && d > 0 && d <= 90
  })
  const contractExpiryRisk = myContracts.length > 0
    ? clamp(Math.round((expiring90.length / myContracts.length) * 100), 0, 100)
    : 0

  // Complaint Volume Risk (0-100)
  const complaintClass = mon?.complaintClass ?? 'Low'
  const complaintVolRisk = { High: 80, Medium: 40, Low: 10 }[complaintClass] ?? 10

  // Downtime Risk (0-100)
  const downtimeClass = mon?.downtimeClass ?? 'Low'
  const downtimeRisk = { Critical: 90, High: 65, Medium: 35, Low: 10 }[downtimeClass] ?? 10

  // Revenue Concentration Risk (0-100)
  const revShare = TOTAL_PORTFOLIO > 0 ? (totalRevenue2026 / TOTAL_PORTFOLIO) * 100 : 0
  const revConcentrationRisk = clamp(Math.round(revShare * 4), 0, 100)

  // Resolution Failure Risk (0-100)
  const resolutionFailRisk = clamp(100 - resolutionPerf, 0, 100)

  // Health Decline Risk (0-100)
  const healthDeclineRisk = clamp(100 - legacyHealthScore, 0, 100)

  // Product Mono Risk (0-100)
  const productMonoRisk = productDiversity <= 16 ? 80 : productDiversity <= 33 ? 40 : 10

  const rawScore =
    contractExpiryRisk    * 0.25 +
    complaintVolRisk      * 0.20 +
    downtimeRisk          * 0.15 +
    revConcentrationRisk  * 0.10 +
    resolutionFailRisk    * 0.10 +
    healthDeclineRisk     * 0.10 +
    productMonoRisk       * 0.10

  return {
    churnRiskScore:  clamp(Math.round(rawScore), 0, 100),
    breakdown: {
      contractExpiryRisk,
      complaintVolRisk,
      downtimeRisk,
      revConcentrationRisk,
      resolutionFailRisk,
      healthDeclineRisk,
      productMonoRisk,
    }
  }
}

function churnRiskLevel(score) {
  if (score >= 70) return 'Critical'
  if (score >= 50) return 'High'
  if (score >= 30) return 'Medium'
  return 'Low'
}

// ── Service Quality Score (0-100) ──────────────────────────────────────────────

function calcServiceQualityScore(mon, resolutionPerf) {
  if (!mon || mon.complaintCount === 0) return 80   // unobserved = neutral
  // Weighted avg of downtime quality + resolution quality
  const dtScore = (() => {
    const cls = mon.downtimeClass
    return { Low: 95, Medium: 70, High: 45, Critical: 15 }[cls] ?? 60
  })()
  return clamp(Math.round(dtScore * 0.6 + resolutionPerf * 0.4), 0, 100)
}

// ── Contract expiry summary ────────────────────────────────────────────────────

function contractExpirySummary(myContracts) {
  const active    = myContracts.filter(c => c.status === 'Active' || c.status === 'Autorenewed')
  const exp30     = myContracts.filter(c => { const d = daysUntil(c.endDate); return d !== null && d > 0 && d <= 30 })
  const exp90     = myContracts.filter(c => { const d = daysUntil(c.endDate); return d !== null && d > 0 && d <= 90 })
  const exp180    = myContracts.filter(c => { const d = daysUntil(c.endDate); return d !== null && d > 0 && d <= 180 })
  const mrcActive = active.reduce((s, c) => s + (c.mrc ?? 0), 0)
  const mrcAtRisk = exp90.reduce((s, c) => s + (c.mrc ?? 0), 0)
  const avgHealth = myContracts.length > 0
    ? Math.round(myContracts.reduce((s, c) => s + (c.healthScore ?? 50), 0) / myContracts.length)
    : 0
  return {
    total:      myContracts.length,
    active:     active.length,
    expiring30: exp30.length,
    expiring90: exp90.length,
    expiring180:exp180.length,
    mrcTotal:   mrcActive,
    mrcAtRisk,
    avgContractHealth: avgHealth,
  }
}

// ── Revenue summary ───────────────────────────────────────────────────────────

function revenueSummary(customerId) {
  const revs = monthlyRevs.filter(r => r.customerId === customerId && r.year === 2026 && r.month <= 5)
  const total = revs.reduce((s, r) => s + r.revenue, 0)
  const monthly = ACTIVE_MONTHS.map(m => revs.filter(r => r.month === m).reduce((s, r) => s + r.revenue, 0))
  const portfolioSharePct = TOTAL_PORTFOLIO > 0
    ? parseFloat((total / TOTAL_PORTFOLIO * 100).toFixed(2))
    : 0
  return { total2026: Math.round(total), monthly, portfolioSharePct }
}

// ── Complaint summary ─────────────────────────────────────────────────────────

function complaintSummary(mon) {
  if (!mon) return {
    count: 0, rfoCount: 0, incidentCount: 0, rfoRate: 0,
    totalDowntimeMinutes: 0, avgDowntimeMinutes: null, maxDowntimeMinutes: 0,
    complaintClass: 'Low', downtimeClass: 'Low',
    monthlyTrend: [0,0,0,0,0],
    faultTypeBreakdown: { RFO: 0, IncidentReport: 0, NotSet: 0, Unknown: 0 },
    cableOwnerBreakdown: { PGNCOM: 0, PARTNER: 0, Unknown: 0 },
    serviceTypes: [],
    noActionCount: 0,
    hasComplaintData: false,
  }

  return {
    count:              mon.complaintCount,
    rfoCount:           mon.rfoCount,
    incidentCount:      mon.incidentReportCount,
    rfoRate:            mon.complaintCount > 0 ? parseFloat((mon.rfoCount / mon.complaintCount * 100).toFixed(1)) : 0,
    totalDowntimeMinutes: mon.totalDowntimeMinutes,
    avgDowntimeMinutes: mon.avgDowntimeMinutes,
    maxDowntimeMinutes: mon.maxDowntimeMinutes,
    complaintClass:     mon.complaintClass,
    downtimeClass:      mon.downtimeClass,
    monthlyTrend:       mon.monthlyComplaintTrend ?? [0,0,0,0,0],
    faultTypeBreakdown: mon.faultTypeBreakdown,
    cableOwnerBreakdown:mon.cableOwnerBreakdown,
    serviceTypes:       mon.serviceTypes ?? [],
    noActionCount:      0,   // derived from complaint-customers
    hasComplaintData:   true,
  }
}

// ── Main transform ────────────────────────────────────────────────────────────

const intelligence = customers.map(customer => {
  const myContracts    = contracts.filter(c => c.customerId === customer.id)
  const mon            = monitoringById.get(customer.id) ?? null
  const complaintCust  = complaintCustById.get(customer.id) ?? null
  const myCrossSell    = crossSell.filter(t => t.customerId === customer.id)
  const revSum         = revenueSummary(customer.id)
  const contractSum    = contractExpirySummary(myContracts)
  const complaintSum   = complaintSummary(mon)

  // Sub-scores
  const revenueStability    = calcRevenueStability(customer.id)
  const contractHealth      = calcContractHealth(myContracts)
  const productDiversity    = calcProductDiversity(myContracts)
  const complaintFrequency  = calcComplaintFrequency(mon)
  const downtimeImpact      = calcDowntimeImpact(mon)
  const resolutionPerf      = calcResolutionPerformance(mon, complaintCust)
  const opportunityPipeline = calcOpportunityPipeline(customer.id, customer.name)
  const revenueTrend        = calcRevenueTrend(customer.id)

  const subScores = {
    revenueStability,
    contractHealth,
    productDiversity,
    complaintFrequency,
    downtimeImpact,
    resolutionPerf,
    opportunityPipeline,
  }

  const unifiedHealthScore = calcUnifiedHealthScore(subScores)

  const { churnRiskScore, breakdown: churnBreakdown } = calcChurnRiskScore({
    myContracts,
    mon,
    resolutionPerf,
    legacyHealthScore: customer.healthScore ?? 50,
    customerId: customer.id,
    totalRevenue2026: customer.totalRevenue2026,
    productDiversity,
  })

  const serviceQualityScore = calcServiceQualityScore(mon, resolutionPerf)

  // Flags
  const flags = {
    isIPLC:              mon?.isIPLC ?? false,
    isIEPL:              mon?.isIEPL ?? false,
    hasHighComplaint:    mon?.hasHighComplaint ?? false,
    hasExpiringContract: contractSum.expiring90 > 0,
    hasHighDowntime:     mon?.hasHighDowntime ?? false,
    hasComplaintData:    mon !== null,
    isHighRevenue:       revSum.portfolioSharePct >= 3.0,
    isMonoProduct:       productDiversity <= 16,
  }

  // Unique products
  const uniqueProductIds   = [...new Set(myContracts.map(c => c.productId))]

  return {
    // ── Identity ─────────────────────────────────────────────────────────────
    customerId:      customer.id,
    customerName:    customer.name,
    accountManagerId: customer.accountManagerId,
    divisionId:      customer.divisionId,
    areaId:          customer.areaId,
    industryId:      customer.industryId,

    // ── Revenue ───────────────────────────────────────────────────────────────
    revenue: {
      total2026:        revSum.total2026,
      monthly:          revSum.monthly,
      portfolioSharePct:revSum.portfolioSharePct,
      trend:            revenueTrend,
    },

    // ── Contracts ─────────────────────────────────────────────────────────────
    contracts: {
      total:             contractSum.total,
      active:            contractSum.active,
      expiring30:        contractSum.expiring30,
      expiring90:        contractSum.expiring90,
      expiring180:       contractSum.expiring180,
      mrcTotal:          Math.round(contractSum.mrcTotal),
      mrcAtRisk:         Math.round(contractSum.mrcAtRisk),
      avgContractHealth: contractSum.avgContractHealth,
    },

    // ── Products ──────────────────────────────────────────────────────────────
    products: {
      count:    uniqueProductIds.length,
      ids:      uniqueProductIds,
      diversity:productDiversity,
    },

    // ── Opportunity pipeline ──────────────────────────────────────────────────
    opportunity: {
      crossSellCount:     myCrossSell.length,
      crossSellMRCUplift: Math.round(myCrossSell.reduce((s, t) => s + (t.estimatedMRCUplift ?? 0), 0)),
    },

    // ── Complaints ────────────────────────────────────────────────────────────
    complaints: complaintSum,

    // ── Unified Scores ────────────────────────────────────────────────────────
    scores: {
      // Legacy CRM-only score (for backward compat comparison)
      legacyHealthScore:    customer.healthScore ?? null,
      legacyRiskLevel:      customer.riskLevel   ?? null,

      // New unified scores
      unifiedHealthScore,
      serviceQualityScore,
      churnRiskScore,
      churnRiskLevel:       churnRiskLevel(churnRiskScore),

      // Sub-score breakdown (for transparency / drilldown)
      subScores: {
        revenueStability:    Math.round(revenueStability),
        contractHealth:      Math.round(contractHealth),
        productDiversity:    Math.round(productDiversity),
        complaintFrequency:  Math.round(complaintFrequency),
        downtimeImpact:      Math.round(downtimeImpact),
        resolutionPerformance: Math.round(resolutionPerf),
        opportunityPipeline: Math.round(opportunityPipeline),
      },

      // Churn risk breakdown (for transparency / drilldown)
      churnBreakdown: {
        contractExpiryRisk:   Math.round(churnBreakdown.contractExpiryRisk),
        complaintVolRisk:     Math.round(churnBreakdown.complaintVolRisk),
        downtimeRisk:         Math.round(churnBreakdown.downtimeRisk),
        revConcentrationRisk: Math.round(churnBreakdown.revConcentrationRisk),
        resolutionFailRisk:   Math.round(churnBreakdown.resolutionFailRisk),
        healthDeclineRisk:    Math.round(churnBreakdown.healthDeclineRisk),
        productMonoRisk:      Math.round(churnBreakdown.productMonoRisk),
      },
    },

    // ── Monitoring (from Phase 9 ETL) ─────────────────────────────────────────
    monitoring: mon ? {
      monitoringScore:  mon.monitoringScore,
      monitoringStatus: mon.monitoringStatus,
    } : null,

    // ── Flags ─────────────────────────────────────────────────────────────────
    flags,
  }
})

// ── Write output ──────────────────────────────────────────────────────────────

const OUT = path.join(SRC, 'customer-intelligence.json')
fs.writeFileSync(OUT, JSON.stringify(intelligence, null, 2), 'utf8')

// ── Console report ────────────────────────────────────────────────────────────

const totalCust = intelligence.length
const withComplaint = intelligence.filter(c => c.flags.hasComplaintData).length
const churnCritical = intelligence.filter(c => c.scores.churnRiskLevel === 'Critical').length
const churnHigh     = intelligence.filter(c => c.scores.churnRiskLevel === 'High').length
const churnMedium   = intelligence.filter(c => c.scores.churnRiskLevel === 'Medium').length
const churnLow      = intelligence.filter(c => c.scores.churnRiskLevel === 'Low').length

const legacyAvg   = Math.round(intelligence.reduce((s, c) => s + (c.scores.legacyHealthScore ?? 0), 0) / totalCust)
const unifiedAvg  = Math.round(intelligence.reduce((s, c) => s + c.scores.unifiedHealthScore, 0) / totalCust)

// Largest delta between legacy and unified score
const deltas = intelligence
  .filter(c => c.scores.legacyHealthScore !== null)
  .map(c => ({
    name: c.customerName,
    legacy: c.scores.legacyHealthScore,
    unified: c.scores.unifiedHealthScore,
    delta: c.scores.unifiedHealthScore - c.scores.legacyHealthScore,
  }))
  .sort((a, b) => a.delta - b.delta)

console.log('\n══════════════════════════════════════════════════════════════')
console.log('  Unified Customer Intelligence ETL — Complete')
console.log('══════════════════════════════════════════════════════════════')
console.log(`  Output       : ${OUT}`)
console.log(`  Customers    : ${totalCust}`)
console.log(`  With complaint data: ${withComplaint} / ${totalCust}`)
console.log()
console.log('  Churn Risk Distribution:')
console.log(`    Critical   : ${churnCritical}`)
console.log(`    High       : ${churnHigh}`)
console.log(`    Medium     : ${churnMedium}`)
console.log(`    Low        : ${churnLow}`)
console.log()
console.log(`  Avg Legacy Health Score   : ${legacyAvg}`)
console.log(`  Avg Unified Health Score  : ${unifiedAvg}`)
console.log(`  Delta (unified - legacy)  : ${unifiedAvg - legacyAvg} pts`)
console.log()
console.log('  Top 5 Score DROPS (complaint integration penalty):')
deltas.slice(0, 5).forEach((d, i) => {
  console.log(`    ${i+1}. ${d.name.padEnd(40)} Legacy:${String(d.legacy).padStart(4)} → Unified:${String(d.unified).padStart(4)}  (${d.delta})`)
})
console.log()
console.log('  Top 5 Score GAINS (opportunity/pipeline bonus):')
deltas.slice(-5).reverse().forEach((d, i) => {
  console.log(`    ${i+1}. ${d.name.padEnd(40)} Legacy:${String(d.legacy).padStart(4)} → Unified:${String(d.unified).padStart(4)}  (+${d.delta})`)
})
console.log('══════════════════════════════════════════════════════════════\n')
