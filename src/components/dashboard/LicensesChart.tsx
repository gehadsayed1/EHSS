'use client'

import { useDictionary } from '@/contexts/DictionaryContext'
import { DonutChart } from '../layout/shared/DonutChart'

type Props = {
  expired: number
  expiringSoon: number
}

export const LicensesChart = ({ expired, expiringSoon }: Props) => {
  let dictionary = useDictionary()
  let colors: string[] = ['#136ee1', '#1fcc92']

  return (
    <DonutChart
      labels={[dictionary['navigation'].dashboardComps.expired, dictionary['navigation'].dashboardComps.expiring_soon]}
      title={dictionary['navigation'].dashboardComps.licenses_status}
      series={[expired, expiringSoon]}
      colors={colors}
    />
  )
}
