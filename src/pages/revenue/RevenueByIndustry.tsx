import { Building2 } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RevenueByIndustry() {
  return (
    <ComingSoon
      title="Revenue by Industry"
      icon={<Building2 size={36} />}
      features={[
        'Industry sector revenue waterfall',
        'Industry contribution percentage',
        'Sector growth rate comparison',
        'Industry concentration risk analysis',
        'Sector-specific pricing analysis',
      ]}
    />
  )
}
