'use client'

import dynamic from 'next/dynamic'

const BoxesList = dynamic(() => import('@/views/smss/first-aid/BoxesList'), { ssr: false })

export default function BoxesListClient() {
  return <BoxesList />
}
