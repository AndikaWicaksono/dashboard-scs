import { RefreshCw } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function RenewalPipeline() {
  return (
    <ComingSoon
      title="Renewal Pipeline"
      icon={<RefreshCw size={36} />}
      features={[
        'Renewal funnel visualization',
        'Weighted renewal value pipeline',
        'Win/loss renewal analysis',
        'Renewal timeline & scheduling',
        'Account manager renewal workload',
      ]}
    />
  )
}
