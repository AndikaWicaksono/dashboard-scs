import { Users } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function CustomerOverview() {
  return (
    <ComingSoon
      title="Customer Overview"
      icon={<Users size={36} />}
      features={[
        'Customer health score tracking',
        'Segmentation by industry & area',
        'Churn risk identification',
        'Customer lifecycle analysis',
        'Interactive customer profiles',
      ]}
    />
  )
}
