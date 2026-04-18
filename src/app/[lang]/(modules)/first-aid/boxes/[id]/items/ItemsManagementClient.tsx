'use client'

import dynamic from 'next/dynamic'

const ItemsManagement = dynamic(() => import('@/views/smss/first-aid/ItemsManagement'), { ssr: false })

export default function ItemsManagementClient({ boxId }: { boxId: string }) {
  return <ItemsManagement boxId={boxId} />
}
