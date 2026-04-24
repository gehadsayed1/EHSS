// React Imports
import { useState, useEffect, useCallback } from 'react'

// Type Imports
import type { BaseRiskData, ChemicalRiskData, OtherRiskData, RiskType } from '../types'

export const useRiskForm = (riskData: any | null, isEdit: boolean) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [riskType, setRiskType] = useState<RiskType | null>(null)
  const [baseFormData, setBaseFormData] = useState<BaseRiskData>({
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    departmentId: '',
    riskOwnerId: '',
    locationId: '',
    activityId: '',
    currentControls: '',
    currentControlsAr: '',
    exposureMechanism: '',
    exposureMechanismAr: '',
    requiredControls: '',
    requiredControlsAr: '',
    responsiblePartyId: '',
    responsibleDepartmentId: '',
    implementationDueDate: '',
    status: ''
  })

  const [chemicalFormData, setChemicalFormData] = useState<Partial<ChemicalRiskData>>({
    hazardIcon: '',
    hazardIconUrl: '',
    chemicalProductIdentifier: '',
    chemicalHazardIdentification: '',
    chemicalComposition: '',
    chemicalFirstAid: '',
    chemicalFireFighting: '',
    chemicalAccidentalRelease: '',
    chemicalHandlingStorage: '',
    chemicalExposureControls: '',
    chemicalPhysicalProperties: '',
    chemicalStabilityReactivity: '',
    chemicalToxicologicalInfo: '',
    chemicalEcologicalInfo: '',
    chemicalDisposal: '',
    chemicalTransportInfo: '',
    chemicalRegulatoryInfo: '',
    chemicalOtherInfo: '',
    chemicalSdsFileUrl: '',
    requiredControls: '',
    requiredControlsAr: '',
    implementationDueDate: '',
    status: ''
  })

  const [otherFormData, setOtherFormData] = useState<Partial<OtherRiskData>>({})

  useEffect(() => {
    if (riskData && isEdit) {
      // Backend doesn't return isChemical — infer from presence of any chemical SDS field
      const isChemical = !!(
        riskData.isChemical ||
        riskData.chemicalProductIdentifier ||
        riskData.chemicalHazardIdentification ||
        riskData.chemicalComposition ||
        riskData.chemicalSdsFileUrl
      )
      setRiskType(isChemical ? 'chemical' : 'other')
      setBaseFormData({
        title: riskData.title || '',
        titleAr: riskData.titleAr || '',
        description: riskData.description || '',
        descriptionAr: riskData.descriptionAr || '',
        departmentId: riskData.departmentId || '',
        riskOwnerId: riskData.riskOwnerId || '',
        locationId: riskData.locationId || '',
        activityId: riskData.activityId != null ? String(riskData.activityId) : '',
        currentControls: riskData.currentControls || '',
        currentControlsAr: riskData.currentControlsAr || '',
        exposureMechanism: riskData.exposureMechanism || '',
        exposureMechanismAr: riskData.exposureMechanismAr || '',
        requiredControls: riskData.requiredControls || '',
        requiredControlsAr: riskData.requiredControlsAr || '',
        // Pre-populate from riskData so the form shows current values on edit.
        // These fields are informational in the wizard — not sent to the risk API.
        // The authoritative assignment comes from POST /Risk/controls.
        responsiblePartyId: riskData.responsibleDepartmentId ? '' : riskData.responsiblePartyId || '',
        responsibleDepartmentId: riskData.responsibleDepartmentId || '',
        implementationDueDate: riskData.implementationDueDate
          ? new Date(riskData.implementationDueDate).toISOString().split('T')[0]
          : '',
        status: riskData.status ? String(riskData.status) : '',
        // Always carry hazard icon fields so BasicInfoForm can show the preview on edit
        hazardIcon: riskData.hazardIcon || '',
        hazardIconUrl: riskData.hazardIconUrl || ''
      })

      if (isChemical) {
        setChemicalFormData({
          hazardIcon: riskData.hazardIcon || '',
          hazardIconUrl: riskData.hazardIconUrl || '',
          chemicalProductIdentifier: riskData.chemicalProductIdentifier || '',
          chemicalHazardIdentification: riskData.chemicalHazardIdentification || '',
          chemicalComposition: riskData.chemicalComposition || '',
          chemicalFirstAid: riskData.chemicalFirstAid || '',
          chemicalFireFighting: riskData.chemicalFireFighting || '',
          chemicalAccidentalRelease: riskData.chemicalAccidentalRelease || '',
          chemicalHandlingStorage: riskData.chemicalHandlingStorage || '',
          chemicalExposureControls: riskData.chemicalExposureControls || '',
          chemicalPhysicalProperties: riskData.chemicalPhysicalProperties || '',
          chemicalStabilityReactivity: riskData.chemicalStabilityReactivity || '',
          chemicalToxicologicalInfo: riskData.chemicalToxicologicalInfo || '',
          chemicalEcologicalInfo: riskData.chemicalEcologicalInfo || '',
          chemicalDisposal: riskData.chemicalDisposal || '',
          chemicalTransportInfo: riskData.chemicalTransportInfo || '',
          chemicalRegulatoryInfo: riskData.chemicalRegulatoryInfo || '',
          chemicalOtherInfo: riskData.chemicalOtherInfo || '',
          requiredControls: riskData.requiredControls || '',
          requiredControlsAr: riskData.requiredControlsAr || '',
          implementationDueDate: riskData.implementationDueDate || '',
          status: String(riskData.status) || ''
        })
      } else {
        setOtherFormData({
          hazardIcon: riskData.hazardIcon || '',
          hazardIconUrl: riskData.hazardIconUrl || '',
          requiredControls: riskData.requiredControls || '',
          requiredControlsAr: riskData.requiredControlsAr || '',
          implementationDueDate: riskData.implementationDueDate || '',
          status: String(riskData.status) || ''
        })
      }
      setCurrentStep(0)
    }
  }, [riskData, isEdit])

  const resetForm = useCallback(() => {
    setCurrentStep(0)
    setRiskType(null)
    setBaseFormData({
      title: '',
      titleAr: '',
      description: '',
      descriptionAr: '',
      departmentId: '',
      riskOwnerId: '',
      locationId: '',
      activityId: '',
      currentControls: '',
      currentControlsAr: '',
      exposureMechanism: '',
      exposureMechanismAr: '',
      requiredControls: '',
      requiredControlsAr: '',
      responsiblePartyId: '',
      responsibleDepartmentId: '',
      implementationDueDate: '',
      status: ''
    })
    setChemicalFormData({
      hazardIcon: '',
      hazardIconUrl: '',
      chemicalProductIdentifier: '',
      chemicalHazardIdentification: '',
      chemicalComposition: '',
      chemicalFirstAid: '',
      chemicalFireFighting: '',
      chemicalAccidentalRelease: '',
      chemicalHandlingStorage: '',
      chemicalExposureControls: '',
      chemicalPhysicalProperties: '',
      chemicalStabilityReactivity: '',
      chemicalToxicologicalInfo: '',
      chemicalEcologicalInfo: '',
      chemicalDisposal: '',
      chemicalTransportInfo: '',
      chemicalRegulatoryInfo: '',
      chemicalOtherInfo: '',
      requiredControls: '',
      requiredControlsAr: '',
      implementationDueDate: '',
      status: ''
    })
    setOtherFormData({
      requiredControls: '',
      requiredControlsAr: '',
      implementationDueDate: '',
      status: ''
    })
  }, [])

  const handleInputChange =
    (formType: 'base' | 'chemical' | 'other' = 'base') =>
    (field: string) =>
    (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => {
      const value = event && 'target' in event ? event.target.value : (event as any).value

      if (formType === 'base') {
        setBaseFormData(prev => ({ ...prev, [field]: value }))
      } else if (formType === 'chemical') {
        setChemicalFormData(prev => ({ ...prev, [field]: value }))
      } else {
        setOtherFormData(prev => ({ ...prev, [field]: value }))
      }
    }

  // UUID validation — rejects non-UUID strings like "1" that cause backend 400s
  const toUuidOrNull = (val: string | null | undefined): string | null => {
    if (!val) return null
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    return uuidRegex.test(val) ? val : null
  }

  // Convert a status string to a number, or return null if empty/invalid
  const toStatusOrNull = (val: string | undefined): number | null => {
    if (!val) return null
    const n = Number(val)
    return isNaN(n) ? null : n
  }

  // Convert empty string to null for optional text fields
  const toStringOrNull = (val: string | undefined): string | null => {
    return val && val.trim() !== '' ? val : null
  }

  const getFinalData = () => {
    // Base fields accepted by the backend create/update endpoint (from Swagger).
    //
    // ⚠️  responsiblePartyId and responsibleDepartmentId are intentionally
    //     excluded here. Those fields are owned by the POST /Risk/controls
    //     endpoint and must never be sent to POST /Risk or PUT /Risk/{id}.
    //     The Ownership step in the wizard is display-only context for the user.
    const base = {
      title: baseFormData.title,
      titleAr: toStringOrNull(baseFormData.titleAr),
      description: toStringOrNull(baseFormData.description),
      descriptionAr: toStringOrNull(baseFormData.descriptionAr),
      hazardIcon: toStringOrNull(baseFormData.hazardIcon),
      hazardIconUrl: toStringOrNull(baseFormData.hazardIconUrl),
      locationId: toUuidOrNull(baseFormData.locationId),
      // activityId: backend expects an integer — parse from string form state
      activityId: baseFormData.activityId ? parseInt(baseFormData.activityId, 10) : null,
      departmentId: toUuidOrNull(baseFormData.departmentId),
      riskOwnerId: toUuidOrNull(baseFormData.riskOwnerId),
      currentControls: toStringOrNull(baseFormData.currentControls),
      currentControlsAr: toStringOrNull(baseFormData.currentControlsAr),
      exposureMechanism: toStringOrNull(baseFormData.exposureMechanism),
      exposureMechanismAr: toStringOrNull(baseFormData.exposureMechanismAr)
    }

    if (riskType === 'chemical') {
      return {
        ...base,
        chemicalProductIdentifier: toStringOrNull(chemicalFormData.chemicalProductIdentifier),
        chemicalHazardIdentification: toStringOrNull(chemicalFormData.chemicalHazardIdentification),
        chemicalComposition: toStringOrNull(chemicalFormData.chemicalComposition),
        chemicalFirstAid: toStringOrNull(chemicalFormData.chemicalFirstAid),
        chemicalFireFighting: toStringOrNull(chemicalFormData.chemicalFireFighting),
        chemicalAccidentalRelease: toStringOrNull(chemicalFormData.chemicalAccidentalRelease),
        chemicalHandlingStorage: toStringOrNull(chemicalFormData.chemicalHandlingStorage),
        chemicalExposureControls: toStringOrNull(chemicalFormData.chemicalExposureControls),
        chemicalPhysicalProperties: toStringOrNull(chemicalFormData.chemicalPhysicalProperties),
        chemicalStabilityReactivity: toStringOrNull(chemicalFormData.chemicalStabilityReactivity),
        chemicalToxicologicalInfo: toStringOrNull(chemicalFormData.chemicalToxicologicalInfo),
        chemicalEcologicalInfo: toStringOrNull(chemicalFormData.chemicalEcologicalInfo),
        chemicalDisposal: toStringOrNull(chemicalFormData.chemicalDisposal),
        chemicalTransportInfo: toStringOrNull(chemicalFormData.chemicalTransportInfo),
        chemicalRegulatoryInfo: toStringOrNull(chemicalFormData.chemicalRegulatoryInfo),
        chemicalOtherInfo: toStringOrNull(chemicalFormData.chemicalOtherInfo)
      }
    } else {
      return base
    }
  }

  return {
    currentStep,
    setCurrentStep,
    riskType,
    setRiskType,
    baseFormData,
    setBaseFormData,
    chemicalFormData,
    setChemicalFormData,
    otherFormData,
    setOtherFormData,
    handleInputChange,
    resetForm,
    getFinalData
  }
}
