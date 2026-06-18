import { Users } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function PIAdoption() {
  return (
    <ComingSoon
      title="Adoption Analytics"
      description="Track product penetration, adoption velocity, and customer onboarding performance at segment level."
      icon={<Users size={32} />}
      features={['Adoption velocity tracking', 'Segment penetration analysis', 'Onboarding funnel', 'Feature usage analytics']}
    />
  )
}
