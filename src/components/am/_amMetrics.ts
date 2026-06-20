import { accountManagers, customers, contracts, crossSellTargets, industryName, intelligenceIndex } from '@/data'

const NOW = new Date('2026-06-17')

function daysLeft(endDate: string | 'Autorenewed' | null): number | null {
  if (!endDate || endDate === 'Autorenewed') return null
  const d = Math.ceil((new Date(endDate).getTime() - NOW.getTime()) / 86400000)
  return d > 0 ? d : null
}

// Division win rates derived from opportunities.json (EAM: 4/5, GSAM: 4/6)
const DIV_WIN_RATE: Record<string, number> = { 'div-eam': 80, 'div-gsam': 67 }

export interface AMMetrics {
  id: string
  code: string
  name: string
  fullName: string
  divisionId: string
  totalRevenue2026: number
  contractCount: number
  customerCount: number
  winCount: number
  revShare: number
  revPct: number
  avgHealth: number
  criticalCount: number
  highRiskCount: number
  revAtRisk: number
  riskExposurePct: number
  crossSellCount: number
  crossSellMRCUplift: number
  expiringIn30: number
  expiringIn60: number
  expiringIn90: number
  expiringIn180: number
  expiringMRC30: number
  expiringMRC90: number
  excellentCount: number
  goodCount: number
  warningCount: number
  criticalHealthCount: number
  topIndustries: { name: string; count: number }[]
  avgUnifiedHealthScore: number
  avgServiceQualityScore: number
  scorecard: {
    revScore: number
    healthScore: number
    renewalScore: number
    winRateScore: number
    crossSellScore: number
    serviceQualityScore: number
    finalScore: number
    tier: 'Elite' | 'Strong' | 'Developing' | 'Attention Required'
  }
}

export const TOTAL_AM_REVENUE = accountManagers.reduce((s, a) => s + a.totalRevenue2026, 0)
const MAX_AM_REVENUE = Math.max(0, ...accountManagers.filter(a => a.customerCount > 0).map(a => a.totalRevenue2026))

export const AM_METRICS: AMMetrics[] = accountManagers
  .filter(am => am.customerCount > 0)
  .map(am => {
    const amCustomers = customers.filter(c => c.accountManagerId === am.id)
    const amContracts = contracts.filter(c => c.accountManagerId === am.id)
    const amCrossSell = crossSellTargets.filter(t => t.accountManagerId === am.id)

    const avgHealth = amCustomers.length > 0
      ? Math.round(amCustomers.reduce((s, c) => s + c.healthScore, 0) / amCustomers.length)
      : 0

    const amIntelligence = amCustomers.map(c => intelligenceIndex.get(c.id)).filter(Boolean)
    const avgUnifiedHealthScore = amIntelligence.length > 0
      ? Math.round(amIntelligence.reduce((s, i) => s + i!.scores.unifiedHealthScore, 0) / amIntelligence.length)
      : avgHealth
    const avgServiceQualityScore = amIntelligence.length > 0
      ? Math.round(amIntelligence.reduce((s, i) => s + i!.scores.serviceQualityScore, 0) / amIntelligence.length)
      : 0

    const criticalCount = amCustomers.filter(c => c.riskLevel === 'Critical').length
    const highRiskCount = amCustomers.filter(c => c.riskLevel === 'High').length
    const revAtRisk = amCustomers
      .filter(c => c.riskLevel === 'High' || c.riskLevel === 'Critical')
      .reduce((s, c) => s + c.totalRevenue2026, 0)
    const riskExposurePct = am.totalRevenue2026 > 0 ? (revAtRisk / am.totalRevenue2026) * 100 : 0
    const crossSellMRCUplift = amCrossSell.reduce((s, t) => s + t.estimatedMRCUplift, 0)

    const activeContracts = amContracts.filter(c => {
      if (c.status === 'Terminated' || c.status === 'Autorenewed' || c.status === 'Expired') return false
      if (!c.endDate || c.endDate === 'Autorenewed') return false
      return true
    })

    const countExpiring = (days: number) =>
      activeContracts.filter(c => { const d = daysLeft(c.endDate); return d !== null && d <= days }).length
    const mrcExpiring = (days: number) =>
      activeContracts
        .filter(c => { const d = daysLeft(c.endDate); return d !== null && d <= days })
        .reduce((s, c) => s + (c.mrc ?? 0), 0)

    const excellentCount = amCustomers.filter(c => c.healthScore >= 80).length
    const goodCount = amCustomers.filter(c => c.healthScore >= 60 && c.healthScore < 80).length
    const warningCount = amCustomers.filter(c => c.healthScore >= 40 && c.healthScore < 60).length
    const criticalHealthCount = amCustomers.filter(c => c.healthScore < 40).length

    const indCount: Record<string, { name: string; count: number }> = {}
    for (const c of amCustomers) {
      const n = industryName(c.industryId)
      if (!indCount[c.industryId]) indCount[c.industryId] = { name: n, count: 0 }
      indCount[c.industryId].count++
    }
    const topIndustries = Object.values(indCount).sort((a, b) => b.count - a.count).slice(0, 3)

    const revScore = MAX_AM_REVENUE > 0 ? (am.totalRevenue2026 / MAX_AM_REVENUE) * 100 : 0
    const renewalScore = amContracts.length > 0
      ? ((amContracts.length - countExpiring(90)) / amContracts.length) * 100
      : 100
    const winRateScore = DIV_WIN_RATE[am.divisionId] ?? 70
    const crossSellScore = Math.min(100, amCustomers.length > 0 ? (amCrossSell.length / amCustomers.length) * 100 : 0)
    // 25% Revenue + 20% Health (unified) + 20% Renewal + 15% Win Rate + 10% Cross-Sell + 10% Service Quality
    const finalScore = Math.round(
      0.25 * revScore +
      0.20 * avgUnifiedHealthScore +
      0.20 * renewalScore +
      0.15 * winRateScore +
      0.10 * crossSellScore +
      0.10 * avgServiceQualityScore
    )
    const tier: AMMetrics['scorecard']['tier'] =
      finalScore >= 80 ? 'Elite' : finalScore >= 60 ? 'Strong' : finalScore >= 40 ? 'Developing' : 'Attention Required'

    return {
      id: am.id, code: am.code, name: am.name, fullName: am.fullName, divisionId: am.divisionId,
      totalRevenue2026: am.totalRevenue2026, contractCount: am.contractCount,
      customerCount: am.customerCount, winCount: am.winCount,
      revShare: TOTAL_AM_REVENUE > 0 ? (am.totalRevenue2026 / TOTAL_AM_REVENUE) * 100 : 0,
      revPct: MAX_AM_REVENUE > 0 ? (am.totalRevenue2026 / MAX_AM_REVENUE) * 100 : 0,
      avgHealth, criticalCount, highRiskCount, revAtRisk, riskExposurePct,
      crossSellCount: amCrossSell.length, crossSellMRCUplift,
      expiringIn30: countExpiring(30), expiringIn60: countExpiring(60),
      expiringIn90: countExpiring(90), expiringIn180: countExpiring(180),
      expiringMRC30: mrcExpiring(30), expiringMRC90: mrcExpiring(90),
      excellentCount, goodCount, warningCount, criticalHealthCount, topIndustries,
      avgUnifiedHealthScore, avgServiceQualityScore,
      scorecard: {
        revScore: Math.round(revScore), healthScore: avgUnifiedHealthScore,
        renewalScore: Math.round(renewalScore), winRateScore,
        crossSellScore: Math.round(crossSellScore),
        serviceQualityScore: avgServiceQualityScore,
        finalScore, tier,
      },
    }
  })
  .sort((a, b) => b.totalRevenue2026 - a.totalRevenue2026)
