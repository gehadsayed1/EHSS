'use client'

import React, { createContext, useContext, type ReactNode } from 'react'
import type { CaseDetailType } from '@/services/operations-safety-services/environmental'

interface CaseDetailContextValue {
  caseData: CaseDetailType | null
  /** Signal-only refresh — triggers re-fetch of case data */
  refreshCase: () => void
}

const CaseDetailContext = createContext<CaseDetailContextValue | undefined>(undefined)

export function CaseDetailProvider({
  children,
  caseData,
  refreshCase
}: {
  children: ReactNode
  caseData: CaseDetailType | null
  refreshCase: () => void
}): React.ReactElement {
  return React.createElement(CaseDetailContext.Provider, { value: { caseData, refreshCase } }, children)
}

export function useCaseDetail(): CaseDetailContextValue {
  const ctx = useContext(CaseDetailContext)
  if (!ctx) throw new Error('useCaseDetail must be used within a CaseDetailProvider')
  return ctx
}
