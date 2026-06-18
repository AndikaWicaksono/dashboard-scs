import { Grid2X2 } from 'lucide-react'
import { ComingSoon } from '@/components/common'

export function OpportunityMatrix() {
  return (
    <ComingSoon
      title="Opportunity Matrix"
      icon={<Grid2X2 size={36} />}
      features={[
        'Customer-product cross-sell heatmap',
        'Propensity-to-buy scoring',
        'Revenue opportunity quantification',
        'Priority opportunity ranking',
        'Account manager assignment for opportunities',
      ]}
    />
  )
}
