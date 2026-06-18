import { UserCheck } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RevenueByCustomer() {
  return (
    <ComingSoon
      title="Revenue by Customer"
      icon={<UserCheck size={36} />}
      features={[
        'Top customer revenue ranking',
        'Revenue trend per customer',
        'Customer revenue concentration analysis',
        'Year-over-year revenue comparison',
        'Customer revenue forecasting',
      ]}
    />
  )
}
