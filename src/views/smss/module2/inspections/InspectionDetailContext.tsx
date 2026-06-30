'use client'

import React, { createContext, useContext, type ReactNode } from 'react'
import type { InspectionDataType, InspectionTypesDataType } from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'
import type { InspectionTemplateType } from '@/services/operations-safety-services/inspections'

interface InspectionDetailContextValue {
  inspection: InspectionDataType | null
  refreshInspection: () => void
  updateInspectionData: (data: InspectionDataType) => void
  departments: Department[]
  templates: InspectionTemplateType[]
  inspectionTypes: InspectionTypesDataType[]
}

const InspectionDetailContext = createContext<InspectionDetailContextValue | undefined>(undefined)

export function InspectionDetailProvider({ 
  children, 
  inspection, 
  refreshInspection, 
  updateInspectionData,
  departments, 
  templates,
  inspectionTypes
}: { 
  children: ReactNode
  inspection: InspectionDataType | null
  refreshInspection: () => void
  updateInspectionData: (data: InspectionDataType) => void
  departments: Department[]
  templates: InspectionTemplateType[]
  inspectionTypes: InspectionTypesDataType[]
}): React.ReactElement {
  return React.createElement(
    InspectionDetailContext.Provider,
    { value: { inspection, refreshInspection, updateInspectionData, departments, templates, inspectionTypes } },
    children
  )
}

export function useInspectionDetail(): InspectionDetailContextValue {
  const context = useContext(InspectionDetailContext)
  if (!context) {
    throw new Error('useInspectionDetail must be used within an InspectionDetailProvider')
  }
  return context
}
