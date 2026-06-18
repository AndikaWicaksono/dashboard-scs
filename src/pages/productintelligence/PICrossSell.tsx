import { Shuffle } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function PICrossSell() {
  return (
    <ComingSoon
      title="Cross-Sell Intelligence"
      description="AI-driven cross-sell recommendations with account-level targeting, priority scoring, and campaign management."
      icon={<Shuffle size={32} />}
      features={['Account-level recommendations', 'Priority scoring engine', 'Campaign tracking', 'Conversion analytics']}
    />
  )
}
