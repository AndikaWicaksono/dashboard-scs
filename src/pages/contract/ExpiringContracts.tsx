import { FileClock } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function ExpiringContracts() {
  return (
    <ComingSoon
      title="Expiring Contracts"
      icon={<FileClock size={36} />}
      features={[
        '30/60/90 day expiry pipeline',
        'Renewal probability scoring',
        'Auto-alert & notification system',
        'Prioritized renewal action list',
        'Churn risk identification',
      ]}
    />
  )
}
