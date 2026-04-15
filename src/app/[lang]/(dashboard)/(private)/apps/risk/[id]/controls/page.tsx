'use client'

import { useRiskDetail } from '@/views/smss/module6/details/RiskDetailContext'
import ControlsSection from '@/views/smss/module6/details/components/ControlsSection'

const ControlsPage = () => {
  const { risk } = useRiskDetail()

  return <ControlsSection risk={risk} />
}

export default ControlsPage
