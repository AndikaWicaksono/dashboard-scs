import { TrendingUp } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function AMRevenue() {
  return (
    <ComingSoon
      title="Revenue Intelligence"
      description="Focused revenue analytics by Account Manager — trend analysis, revenue velocity, and growth trajectory per AM."
      icon={<TrendingUp size={36} />}
      features={[
        'Monthly revenue trend per AM',
        'Revenue growth velocity',
        'YoY comparison by AM',
        'Revenue mix by product per AM',
        'Forecasted revenue pipeline',
      ]}
    />
  )
}
