import type { LineOfBusiness } from './entities'

export type OpportunityStatus = 'Win' | 'Lost' | 'Open'

export interface Opportunity {
  id: string
  divisionId: string
  customerName: string
  entityName: string | null
  lineOfBusiness: LineOfBusiness
  productId: string
  capacityMbps: number | null
  procurement: string | null
  status: OpportunityStatus
  lostReason: string | null
  competitor: string | null
  competitorPrice: number | null
  period: string | null
  description: string
  mrc: number | null
  otc: number | null
  totalRevenue: number
  notes: string | null
}

export type CrossSellPriority = 'High' | 'Medium' | 'Low'

export interface CrossSellTarget {
  id: string
  customerId: string
  customerName: string
  currentProductIds: string[]
  recommendedProductIds: string[]
  opportunity: string
  estimatedMRCUplift: number
  priority: CrossSellPriority
  accountManagerId: string | null
}
