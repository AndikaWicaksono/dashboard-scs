import type { BusinessEntityType, CustomerType } from './entities'

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical'

export interface Customer {
  id: string
  name: string
  normalizedName: string
  divisionId: string
  areaId: string
  industryId: string
  businessEntityType: BusinessEntityType
  customerType: CustomerType
  accountManagerId: string | null
  accountNumber: string | null
  cid: string | null
  subDivision: string | null
  // Computed aggregates (populated from contracts + revenues)
  totalRevenue2026: number
  contractCount: number
  activeContractCount: number
  healthScore: number        // 0–100
  riskLevel: RiskLevel
}
