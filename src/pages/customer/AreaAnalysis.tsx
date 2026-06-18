import { MapPin } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function AreaAnalysis() {
  return (
    <ComingSoon
      title="Area Analysis"
      icon={<MapPin size={36} />}
      features={[
        'Geographic revenue distribution map',
        'Regional growth trend analysis',
        'Territory performance benchmarking',
        'Account manager territory mapping',
        'Expansion opportunity identification',
      ]}
    />
  )
}
