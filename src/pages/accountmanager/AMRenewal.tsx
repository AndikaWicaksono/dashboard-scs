import { RefreshCw } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function AMRenewal() {
  return (
    <ComingSoon
      title="Renewal Intelligence"
      description="Focused renewal tracking per Account Manager — expiry calendar, renewal probability, and contract pipeline management."
      icon={<RefreshCw size={36} />}
      features={[
        'Contract expiry calendar by AM',
        'Renewal probability scoring',
        'At-risk MRC by AM',
        'Renewal pipeline value',
        'Historical renewal success rate',
      ]}
    />
  )
}
