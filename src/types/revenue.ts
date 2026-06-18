export interface MonthlyRevenue {
  id: string
  contractId: string
  customerId: string
  divisionId: string
  productId: string
  accountManagerId: string | null
  year: number
  month: number          // 1–12
  revenue: number
}

export interface MonthlySummary {
  year: number
  month: number
  monthLabel: string     // "Jan", "Feb", …, "Des"
  totalRevenue: number
  eamRevenue: number
  gsamRevenue: number
  ptiRevenue: number
  connectivityRevenue: number
  professionalServicesRevenue: number
  contractCount: number
}

// Aggregated revenue slice for chart consumption
export interface RevenueByDimension {
  dimensionId: string
  dimensionLabel: string
  totalRevenue: number
  contractCount: number
  customerCount: number
  sharePercent: number   // 0–100
}
