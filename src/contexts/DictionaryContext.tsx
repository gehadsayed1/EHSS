'use client'

import type { ReactNode } from 'react'
import { createContext, useContext } from 'react'

import type { getDictionary } from '@/utils/getDictionary'

export const DictionaryContext = createContext<Awaited<ReturnType<typeof getDictionary>>>(
  {} as Awaited<ReturnType<typeof getDictionary>>
)

export const useDictionary = () => {
  return useContext(DictionaryContext)
}

export default function DictionaryProvider({
  children,
  dictionary
}: {
  children: ReactNode
  dictionary: Awaited<ReturnType<typeof getDictionary>>
}) {
  return <DictionaryContext.Provider value={dictionary}>{children}</DictionaryContext.Provider>
}
