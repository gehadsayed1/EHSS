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
        activityId: riskData.activityId || '',
        currentControls: riskData.currentControls || '',
        currentControlsAr: riskData.currentControlsAr || '',
        exposureMechanism: riskData.exposureMechanism || '',
        exposureMechanismAr: riskData.exposureMechanismAr || '',
        requiredControls: riskData.requiredControls || '',
        requiredControlsAr: riskData.requiredControlsAr || '',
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

  const getFinalData = () => {
    // Enforce responsible party mutual exclusion: department takes priority
    const responsiblePartyId = baseFormData.responsibleDepartmentId
      ? null
      : toUuidOrNull(baseFormData.responsiblePartyId)
    const responsibleDepartmentId = toUuidOrNull(baseFormData.responsibleDepartmentId)

    // Nullify empty or non-UUID optional ID fields so backend receives null, not '' or "1"
    // Note: activityId is a numeric lookup ID, not a UUID — convert to number or null
    const base = {
      ...baseFormData,
      locationId: toUuidOrNull(baseFormData.locationId),
      activityId: baseFormData.activityId ? Number(baseFormData.activityId) || null : null,
      departmentId: toUuidOrNull(baseFormData.departmentId),
      riskOwnerId: toUuidOrNull(baseFormData.riskOwnerId),
      responsiblePartyId,
      responsibleDepartmentId
    }

    if (riskType === 'chemical') {
      // Exclude hazardIcon/hazardIconUrl from chemicalOnly — base is the authority for these
      // (they are updated via onInputChange('base') in BasicInfoForm)
      const {
        requiredControls,
        requiredControlsAr,
        implementationDueDate,
        status,
        hazardIcon: _ci,
        hazardIconUrl: _cu,
        ...chemicalOnly
      } = chemicalFormData
      return {
        ...base,
        ...chemicalOnly,
        // hazardIcon/hazardIconUrl always come from base (set by BasicInfoForm)
        hazardIcon: base.hazardIcon || '',
        hazardIconUrl: base.hazardIconUrl || null,
        requiredControls: requiredControls || base.requiredControls || null,
        requiredControlsAr: requiredControlsAr || base.requiredControlsAr || null,
        implementationDueDate: implementationDueDate || base.implementationDueDate || null,
        isChemical: true,
        status: status ? Number(status) : base.status ? Number(base.status) : undefined
      }
    } else {
      // Exclude hazardIcon/hazardIconUrl from otherOnly — base is the authority for these
      const {
        requiredControls,
        requiredControlsAr,
        implementationDueDate,
        status,
        hazardIcon: _oi,
        hazardIconUrl: _ou,
        ...otherOnly
      } = otherFormData as any
      return {
        ...base,
        ...otherOnly,
        // hazardIcon/hazardIconUrl always come from base (set by BasicInfoForm)
        hazardIcon: base.hazardIcon || '',
        hazardIconUrl: base.hazardIconUrl || null,
        requiredControls: requiredControls || base.requiredControls || null,
        requiredControlsAr: requiredControlsAr || base.requiredControlsAr || null,
        implementationDueDate: implementationDueDate || base.implementationDueDate || null,
        isChemical: false,
        status: status ? Number(status) : base.status ? Number(base.status) : undefined
      }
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
