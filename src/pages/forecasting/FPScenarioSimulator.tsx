import { Sliders } from 'lucide-react'
import { ComingSoon } from '@/components/common/ComingSoon'

export function FPScenarioSimulator() {
  return (
    <ComingSoon
      title="Scenario Simulator"
      description="Advanced scenario modeling with multi-variable simulation, Monte Carlo analysis, and executive scenario comparison reports."
      icon={<Sliders size={32} />}
      features={['Multi-variable simulation', 'Monte Carlo analysis', 'Scenario comparison', 'Executive reporting']}
    />
  )
}
