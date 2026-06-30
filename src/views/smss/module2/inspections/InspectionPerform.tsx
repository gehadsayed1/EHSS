'use client'

import InspectionPerformDialog from './components/InspectionPerformDialog'
import type { InspectionData, InspectionItemResult } from './types/inspectionPerform'

const InspectionPerform = ({ 
  open, 
  setOpen, 
  inspectionData, 
  localAnswers, 
  setLocalAnswers, 
  onSuccess,
  userRole = 'inspector'
}: {
  open: boolean
  setOpen: (open: boolean) => void
  inspectionData: InspectionData | null
  localAnswers: InspectionItemResult[]
  setLocalAnswers: (answers: InspectionItemResult[]) => void
  onSuccess?: (data?: any) => void
  userRole?: string
}) => {

  return (
    <InspectionPerformDialog
      open={open}
      setOpen={setOpen}
      inspectionData={inspectionData}
      localAnswers={localAnswers}
      setLocalAnswers={setLocalAnswers}
      onSuccess={onSuccess}
      userRole={userRole}
    />
  )
}

export default InspectionPerform
