'use client'

import { createContext, useContext, useCallback } from 'react'

import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'

interface PermitDetailContextValue {
  permit: ConfinedSpacePermitDetailType | null
  refreshPermit: () => void
}

const PermitDetailContext = createContext<PermitDetailContextValue>({
  permit: null,
  refreshPermit: () => {}
})

export const usePermitDetail = () => useContext(PermitDetailContext)

type Props = {
  permit: ConfinedSpacePermitDetailType | null
  refreshPermit: () => void
  children: React.ReactNode
}

export const PermitDetailProvider = ({ permit, refreshPermit, children }: Props) => (
  <PermitDetailContext.Provider value={{ permit, refreshPermit }}>
    {children}
  </PermitDetailContext.Provider>
)
