// ─── Unified Customer Intelligence Types (Phase 10 — Data Integration) ────────

import type { RiskLevel } from './customer'
import type { ComplaintClass, DowntimeClass, MonitoringStatus, FaultType, CableOwner } from './complaint'

export type UnifiedChurnRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'

export interface IntelligenceRevenue {
  total2026:         number
  monthly:           number[]      // Jan–May 2026 (5 entries)
  portfolioSharePct: number        // % of total CRM portfolio
  trend:             number | null // Apr→May growth %
}

export interface IntelligenceContracts {
  total:              number
  active:             number
  expiring30:         number
  expiring90:         number
  expiring180:        number
  mrcTotal:           number
  mrcAtRisk:          number       // MRC from expiring-90d contracts
  avgContractHealth:  number       // 0–100
}

export interface IntelligenceProducts {
  count:     number
  ids:       string[]
  diversity: number                // 0–100 (count/6 × 100)
}

export interface IntelligenceOpportunity {
  crossSellCount:     number
  crossSellMRCUplift: number
}

export interface IntelligenceComplaints {
  count:                number
  rfoCount:             number
  incidentCount:        number
  rfoRate:              number      // %
  totalDowntimeMinutes: number
  avgDowntimeMinutes:   number | null
  maxDowntimeMinutes:   number
  complaintClass:       ComplaintClass
  downtimeClass:        DowntimeClass
  monthlyTrend:         number[]   // Jan–May 2026
  faultTypeBreakdown:   Record<FaultType, number>
  cableOwnerBreakdown:  Record<CableOwner, number>
  serviceTypes:         string[]
  noActionCount:        number
  hasComplaintData:     boolean
}

export interface IntelligenceSubScores {
  revenueStability:      number    // 0–100
  contractHealth:        number    // 0–100
  productDiversity:      number    // 0–100
  complaintFrequency:    number    // 0–100 (higher = fewer complaints)
  downtimeImpact:        number    // 0–100 (higher = less downtime)
  resolutionPerformance: number    // 0–100
  opportunityPipeline:   number    // 0–100
}

export interface ChurnRiskBreakdown {
  contractExpiryRisk:   number    // 0–100
  complaintVolRisk:     number    // 0–100
  downtimeRisk:         number    // 0–100
  revConcentrationRisk: number    // 0–100
  resolutionFailRisk:   number    // 0–100
  healthDeclineRisk:    number    // 0–100
  productMonoRisk:      number    // 0–100
}

export interface IntelligenceScores {
  // Legacy CRM-only scores (read from customers.json — revenue+contract only)
  legacyHealthScore:  number | null
  legacyRiskLevel:    RiskLevel | null

  // Unified scores (all 7 dimensions)
  unifiedHealthScore:  number                  // 0–100
  serviceQualityScore: number                  // 0–100
  churnRiskScore:      number                  // 0–100 (higher = more at risk)
  churnRiskLevel:      UnifiedChurnRiskLevel

  // Transparent breakdowns
  subScores:       IntelligenceSubScores
  churnBreakdown:  ChurnRiskBreakdown
}

export interface IntelligenceMonitoring {
  monitoringScore:  number
  monitoringStatus: MonitoringStatus
}

export interface IntelligenceFlags {
  isIPLC:              boolean
  isIEPL:              boolean
  hasHighComplaint:    boolean
  hasExpiringContract: boolean
  hasHighDowntime:     boolean
  hasComplaintData:    boolean
  isHighRevenue:       boolean    // portfolioSharePct >= 3%
  isMonoProduct:       boolean    // only 1 product type
}

export interface CustomerIntelligence {
  // Identity
  customerId:       string
  customerName:     string
  accountManagerId: string | null
  divisionId:       string
  areaId:           string
  industryId:       string

  // Dimensions
  revenue:     IntelligenceRevenue
  contracts:   IntelligenceContracts
  products:    IntelligenceProducts
  opportunity: IntelligenceOpportunity
  complaints:  IntelligenceComplaints

  // Unified intelligence outputs
  scores:     IntelligenceScores
  monitoring: IntelligenceMonitoring | null
  flags:      IntelligenceFlags
}
