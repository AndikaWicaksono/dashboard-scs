import { Rocket } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPGrowthOpportunity() {
  return (
    <ComingSoon
      title="Growth Opportunity"
      description="Full growth opportunity intelligence with account-level expansion scoring, product adoption gap analysis, and revenue acceleration playbooks."
      icon={<Rocket size={32} />}
      features={['Account expansion scoring', 'Adoption gap analysis', 'Revenue acceleration', 'Market penetration maps']}
    />
  )
}
