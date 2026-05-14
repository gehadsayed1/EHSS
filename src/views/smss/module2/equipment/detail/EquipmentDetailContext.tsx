'use client'

import React, { createContext, useContext, type ReactNode } from 'react'
import type { EquipmentDTO, InspectionDTO, PPMDTO, CalibrationDTO, AttachmentDTO } from '@/types/equipment'

interface EquipmentDetailContextValue {
  equipment: EquipmentDTO | null
  inspections: InspectionDTO[]
  ppms: PPMDTO[]
  calibrations: CalibrationDTO[]
  attachments: AttachmentDTO[]
  refreshEquipment: () => void
}

const EquipmentDetailContext = createContext<EquipmentDetailContextValue | undefined>(undefined)

export function EquipmentDetailProvider({
  children,
  equipment,
  inspections,
  ppms,
  calibrations,
  attachments,
  refreshEquipment
}: {
  children: ReactNode
  equipment: EquipmentDTO | null
  inspections: InspectionDTO[]
  ppms: PPMDTO[]
  calibrations: CalibrationDTO[]
  attachments: AttachmentDTO[]
  refreshEquipment: () => void
}): React.ReactElement {
  return React.createElement(
    EquipmentDetailContext.Provider,
    { value: { equipment, inspections, ppms, calibrations, attachments, refreshEquipment } },
    children
  )
}

export function useEquipmentDetail(): EquipmentDetailContextValue {
  const ctx = useContext(EquipmentDetailContext)
  if (!ctx) throw new Error('useEquipmentDetail must be used within an EquipmentDetailProvider')
  return ctx
}
