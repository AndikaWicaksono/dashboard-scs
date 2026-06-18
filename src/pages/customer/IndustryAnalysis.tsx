import { Factory } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function IndustryAnalysis() {
  return (
    <ComingSoon
      title="Industry Analysis"
      icon={<Factory size={36} />}
      features={[
        'Revenue breakdown by industry vertical',
        'Industry growth rate comparison',
        'Market penetration heatmap',
        'Sector risk assessment',
        'Industry-specific contract analytics',
      ]}
    />
  )
}
