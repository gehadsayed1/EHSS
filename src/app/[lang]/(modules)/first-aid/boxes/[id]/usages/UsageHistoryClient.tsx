'use client'

import dynamic from 'next/dynamic'

const UsageHistory = dynamic(() => import('@/views/smss/first-aid/UsageHistory'), { ssr: false })

export default function UsageHistoryClient({ boxId }: { boxId: string }) {
  return <UsageHistory boxId={boxId} />
}
