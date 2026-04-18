'use client'

import dynamic from 'next/dynamic'

const Alerts = dynamic(() => import('@/views/smss/first-aid/Alerts'), { ssr: false })

export default function AlertsClient() {
  return <Alerts />
}
