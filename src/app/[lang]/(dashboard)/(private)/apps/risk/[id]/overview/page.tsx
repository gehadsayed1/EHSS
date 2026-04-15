'use client'

import { useParams } from 'next/navigation'

import { useRiskDetail } from '@/views/smss/module6/details/RiskDetailContext'
import OverviewSection from '@/views/smss/module6/details/components/OverviewSection'

const OverviewPage = () => {
  const { risk } = useRiskDetail()
  const { lang: locale } = useParams()

  return <OverviewSection risk={risk} locale={locale as string} />
}

export default OverviewPage
