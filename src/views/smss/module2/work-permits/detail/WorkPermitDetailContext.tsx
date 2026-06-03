'use client'

import { createContext, useContext } from 'react'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'

interface DetailContextValue {
  permit: WorkPermitDetail
  refreshPermit: () => void
}

const WorkPermitDetailContext = createContext<DetailContextValue | null>(null)

export const useWorkPermitDetail = () => {
  const ctx = useContext(WorkPermitDetailContext)
  if (!ctx) throw new Error('useWorkPermitDetail must be used within WorkPermitDetailProvider')
  return ctx
}

export const WorkPermitDetailProvider = ({
  permit,
  refreshPermit,
  children
}: DetailContextValue & { children: React.ReactNode }) => {
  return (
    <WorkPermitDetailContext.Provider value={{ permit, refreshPermit }}>
      {children}
    </WorkPermitDetailContext.Provider>
  )
}
