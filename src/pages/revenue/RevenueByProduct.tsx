import { Package } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RevenueByProduct() {
  return (
    <ComingSoon
      title="Revenue by Product"
      icon={<Package size={36} />}
      features={[
        'Product portfolio revenue breakdown',
        'Product growth rate analysis',
        'Revenue per product category',
        'Product mix optimization insights',
        'New product adoption tracking',
      ]}
    />
  )
}
