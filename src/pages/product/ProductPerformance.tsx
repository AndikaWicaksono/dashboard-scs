import { Gauge } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ProductPerformance() {
  return (
    <ComingSoon
      title="Product Performance"
      icon={<Gauge size={36} />}
      features={[
        'Product revenue & margin analysis',
        'Product growth rate benchmarking',
        'Customer count per product',
        'Product lifecycle stage mapping',
        'Profitability ranking dashboard',
      ]}
    />
  )
}
