// ─── Phase 1 UI Types (kept for layout components) ───────────────────────────

export interface KpiCard {
  id: string
  title: string
  value: string | number
  change: number
  changeLabel: string
  icon: string
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'accent'
  prefix?: string
  suffix?: string
}

/** Legacy mock customer shape — used only by Phase 1 Dashboard mock data */
export interface LegacyCustomer {
  id: string
  name: string
  industry: string
  segment: 'Enterprise' | 'Mid-Market' | 'SMB'
  area: string
  revenue: number
  contracts: number
  healthScore: number
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  accountManager: string
  joinDate: string
  lastActivity: string
  status: 'Active' | 'Inactive' | 'At Risk' | 'Churned'
}

/** Legacy mock contract shape — used only by Phase 1 Dashboard mock data */
export interface LegacyContract {
  id: string
  customerId: string
  customerName: string
  product: string
  value: number
  startDate: string
  endDate: string
  status: 'Active' | 'Expiring' | 'Expired' | 'Renewed'
  renewalProbability: number
  accountManager: string
}

export interface Revenue {
  month: string
  actual: number
  target: number
  previousYear: number
}

export interface NavItem {
  id: string
  label: string
  icon: string
  path: string
  children?: NavItem[]
  badge?: string | number
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'danger' | 'success'
  time: string
  read: boolean
}

export type ColorVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'accent'
export type SizeVariant = 'sm' | 'md' | 'lg'

// ─── Phase 2 Real Data Types (re-exported from domain files) ─────────────────

export type { DivisionCode, AreaCode, IndustryCategory, BusinessEntityType, CustomerType, LineOfBusiness, Division, Area, Industry } from './entities'
export type { ProductCode, ProductCategory, Product } from './product'
export type { AccountManager } from './accountManager'
export type { RiskLevel, Customer } from './customer'
export type { ContractStatus, ContractCapacity, Contract } from './contract'
export type { MonthlyRevenue, MonthlySummary, RevenueByDimension } from './revenue'
export type { OpportunityStatus, CrossSellPriority, Opportunity, CrossSellTarget } from './opportunity'
export type { KpiMetric, DashboardKpis, ChartDataPoint, RevenueTrendPoint, ContractStatusSummary, RiskSummary, ProductRevenueMix, FilterOption, DataFilters, CustomerAnalyticsSummary, RevenueAnalyticsSummary, ContractAnalyticsSummary, AccountManagerSummary } from './analytics'
export type { FaultType, ActionCategory, CableOwner, ComplaintClass, DowntimeClass, MonitoringStatus, SegmentRouteType, Complaint, ComplaintCustomer, ComplaintService, ComplaintSegment, ComplaintTechnician, CustomerMatchEntry, CustomerMonitoring } from './complaint'
export type { UnifiedChurnRiskLevel, IntelligenceRevenue, IntelligenceContracts, IntelligenceProducts, IntelligenceOpportunity, IntelligenceComplaints, IntelligenceSubScores, ChurnRiskBreakdown, IntelligenceScores, IntelligenceMonitoring, IntelligenceFlags, CustomerIntelligence } from './intelligence'
