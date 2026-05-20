'use client'

import React, { createContext, useContext } from 'react'
import type { EvacuationDetailDto } from '../types/evacuation-contracts'

interface EvacuationDetailContextValue {
  evacuation: EvacuationDetailDto
  refreshEvacuation: () => Promise<void>
}

const EvacuationDetailContext = createContext<EvacuationDetailContextValue | undefined>(undefined)

export function EvacuationDetailProvider({
  children,
  evacuation,
  refreshEvacuation
}: {
  children: React.ReactNode
  evacuation: EvacuationDetailDto
  refreshEvacuation: () => Promise<void>
}) {
  return (
    <EvacuationDetailContext.Provider value={{ evacuation, refreshEvacuation }}>
      {children}
    </EvacuationDetailContext.Provider>
  )
}

export function useEvacuationDetail(): EvacuationDetailContextValue {
  const context = useContext(EvacuationDetailContext)
  if (!context) {
    throw new Error('useEvacuationDetail must be used within EvacuationDetailProvider')
  }
  return context
}
