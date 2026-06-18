import type { RiskLevel } from './customer'
import type { ContractStatus } from './contract'
import type { CrossSellPriority } from './opportunity'

// ─── KPI Card Data ────────────────────────────────────────────────────────────

export interface KpiMetric {
  value: number
  formattedValue: string
  change: number           // % change vs prior period (positive = growth)
  changeLabel: string
  trend: 'up' | 'down' | 'flat'
}

export interface DashboardKpis {
  totalCustomers: KpiMetric
  totalRevenue2026: KpiMetric
  activeContracts: KpiMetric
  expiringContracts: KpiMetric
  highRiskCustomers: KpiMetric
  crossSellOpportunities: KpiMetric
  totalMRC: KpiMetric
  winRate: KpiMetric
}

// ─── Chart-ready aggregation types ───────────────────────────────────────────

export interface ChartDataPoint {
  label: string
  value: number
  color?: string
  [key: string]: unknown
}

// Revenue trend chart (AreaChart)
export interface RevenueTrendPoint {
  monthLabel: string
  month: number
  year: number
  total: number
  eam: number
  gsam: number
  pti: number
  connectivity: number
  professionalServices: number
  isActual: boolean        // false for months without data (Jun–Dec in May report)
}

// Contract status distribution
export interface ContractStatusSummary {
  status: ContractStatus
  count: number
  totalMRC: number
  totalValue: number
  sharePercent: number
}

// Customer risk heatmap
export interface RiskSummary {
  level: RiskLevel
  count: number
  totalRevenue: number
  sharePercent: number
}

// Product mix (PieChart)
export interface ProductRevenueMix {
  productId: string
  productName: string
  productCode: string
  revenue: number
  contractCount: number
  sharePercent: number
  color: string
}

// ─── Filter & Query Options ───────────────────────────────────────────────────

export interface FilterOption {
  value: string
  label: string
  count?: number
}

export interface DataFilters {
  divisionId?: string
  areaId?: string
  industryId?: string
  productId?: string
  accountManagerId?: string
  year?: number
  month?: number
  riskLevel?: RiskLevel
  contractStatus?: ContractStatus
  crossSellPriority?: CrossSellPriority
  search?: string
}

// ─── Page-level summary types ─────────────────────────────────────────────────

export interface CustomerAnalyticsSummary {
  totalCustomers: number
  externalCustomers: number
  internalCustomers: number
  byDivision: { divisionCode: string; count: number; revenue: number }[]
  byIndustry: { industryName: string; count: number; revenue: number; sharePercent: number }[]
  byArea: { areaName: string; count: number; revenue: number }[]
  byRisk: RiskSummary[]
}

export interface RevenueAnalyticsSummary {
  totalRevenue: number
  ytdRevenue: number
  avgMonthlyRevenue: number
  highestMonth: { label: string; value: number }
  lowestMonth: { label: string; value: number }
  byProduct: ProductRevenueMix[]
  byDivision: ChartDataPoint[]
  trend: RevenueTrendPoint[]
}

export interface ContractAnalyticsSummary {
  total: number
  active: number
  autorenewed: number
  expiring: number
  expired: number
  terminated: number
  totalMRC: number
  totalContractValue: number
  byStatus: ContractStatusSummary[]
  expiringNext30: number
  expiringNext90: number
}

export interface AccountManagerSummary {
  id: string
  code: string
  name: string
  divisionId: string
  totalRevenue: number
  contractCount: number
  customerCount: number
  avgHealthScore: number
  winCount: number
  winRate: number
  revenueSharePercent: number
}
