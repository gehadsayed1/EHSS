'use client'

import dynamic from 'next/dynamic'

const ItemsCatalog = dynamic(() => import('@/views/smss/first-aid/ItemsCatalog'), { ssr: false })

export default function ItemsCatalogClient() {
  return <ItemsCatalog />
}
