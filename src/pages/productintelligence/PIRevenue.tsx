import { Package2 } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function PIRevenue() {
  return (
    <ComingSoon
      title="Revenue Intelligence"
      description="Deep-dive product revenue analytics with customer-level breakdowns, MRC trends, and growth attribution."
      icon={<Package2 size={32} />}
      features={['Revenue by customer per product', 'MRC trend analysis', 'Growth attribution model', 'Revenue forecasting']}
    />
  )
}
