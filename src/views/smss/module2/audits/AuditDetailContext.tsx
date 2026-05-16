'use client'

import React, { createContext, useContext, type ReactNode } from 'react'
import type {
  AuditDataType,
  AuditFinding,
  TemplateFindingItemModel
} from '@/services/operations-safety-services/audits/types'

interface AuditDetailContextValue {
  audit: AuditDataType | null
  findings: AuditFinding[]
  templateFindings: TemplateFindingItemModel[]
  loading: boolean
  error: string | null
  refreshAudit: () => Promise<void>
  refreshFindings: () => Promise<void>
}

const AuditDetailContext = createContext<AuditDetailContextValue | undefined>(undefined)

export function AuditDetailProvider({
  children,
  audit,
  findings = [],
  templateFindings = [],
  loading = false,
  error = null,
  refreshAudit,
  refreshFindings
}: {
  children: ReactNode
  audit: AuditDataType | null
  findings?: AuditFinding[]
  templateFindings?: TemplateFindingItemModel[]
  loading?: boolean
  error?: string | null
  refreshAudit: () => Promise<void>
  refreshFindings: () => Promise<void>
}): React.ReactElement {
  return (
    <AuditDetailContext.Provider
      value={{
        audit,
        findings,
        templateFindings,
        loading,
        error,
        refreshAudit,
        refreshFindings
      }}
    >
      {children}
    </AuditDetailContext.Provider>
  )
}

export function useAuditDetail(): AuditDetailContextValue {
  const context = useContext(AuditDetailContext)
  if (!context) {
    throw new Error('useAuditDetail must be used within an AuditDetailProvider')
  }
  return context
}
