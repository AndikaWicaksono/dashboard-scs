import { PieChart } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function AMPortfolio() {
  return (
    <ComingSoon
      title="Portfolio Analytics"
      description="Deep-dive portfolio analysis per Account Manager — industry mix, area coverage, customer segments, and revenue concentration."
      icon={<PieChart size={36} />}
      features={[
        'Industry mix breakdown per AM',
        'Area coverage visualization',
        'Customer segment analysis',
        'Revenue concentration heatmap',
        'Portfolio health trend',
      ]}
    />
  )
}
