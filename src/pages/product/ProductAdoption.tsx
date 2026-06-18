import { TrendingUp } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ProductAdoption() {
  return (
    <ComingSoon
      title="Product Adoption"
      icon={<TrendingUp size={36} />}
      features={[
        'Adoption funnel by product',
        'Time-to-adoption analysis',
        'Customer adoption cohort analysis',
        'Feature utilization tracking',
        'Upsell trigger identification',
      ]}
    />
  )
}
