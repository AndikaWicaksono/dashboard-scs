import type { LineOfBusiness } from './entities'

export type ProductCode = 'SISKA' | 'SINTA' | 'AMBER' | 'GITA' | 'SORAIA' | 'SINATRA'

export type ProductCategory =
  | 'Connectivity'
  | 'IT Infrastructure'
  | 'Cybersecurity'
  | 'HRM Platform'
  | 'Managed Services'

export interface Product {
  id: string
  code: ProductCode
  name: string
  fullName: string
  lineOfBusiness: LineOfBusiness
  category: ProductCategory
  subProducts: string[]
  description: string
  unit: string
  // Computed
  totalRevenue2026: number
  contractCount: number
  activeCustomerCount: number
}
