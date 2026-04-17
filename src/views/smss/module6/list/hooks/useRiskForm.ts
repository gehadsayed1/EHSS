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
      setRiskType(riskData.isChemical ? 'chemical' : 'other')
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
        status: riskData.status ? String(riskData.status) : ''
      })

      if (riskData.isChemical) {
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
          requiredControls: riskData.requiredControls || '',
          requiredControlsAr: riskData.requiredControlsAr || '',
          implementationDueDate: riskData.implementationDueDate || '',
          status: String(riskData.status) || ''
        })
      }
      setCurrentStep(1)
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

  const getFinalData = () => {
    // Enforce responsible party mutual exclusion: department takes priority
    const responsiblePartyId = baseFormData.responsibleDepartmentId ? null : baseFormData.responsiblePartyId || null
    const responsibleDepartmentId = baseFormData.responsibleDepartmentId || null

    // Nullify empty optional ID fields so backend receives null, not ''
    const base = {
      ...baseFormData,
      locationId: baseFormData.locationId || null,
      activityId: baseFormData.activityId || null,
      departmentId: baseFormData.departmentId || null,
      riskOwnerId: baseFormData.riskOwnerId || null,
      responsiblePartyId,
      responsibleDepartmentId
    }

    if (riskType === 'chemical') {
      // Destructure fields from chemicalFormData that belong to base to avoid overwriting
      const { requiredControls, requiredControlsAr, implementationDueDate, status, ...chemicalOnly } = chemicalFormData
      return {
        ...base,
        ...chemicalOnly,
        requiredControls: requiredControls || base.requiredControls || null,
        requiredControlsAr: requiredControlsAr || base.requiredControlsAr || null,
        implementationDueDate: implementationDueDate || base.implementationDueDate || null,
        isChemical: true,
        status: status ? Number(status) : base.status ? Number(base.status) : undefined
      }
    } else {
      const { requiredControls, requiredControlsAr, implementationDueDate, status, ...otherOnly } = otherFormData
      return {
        ...base,
        ...otherOnly,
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
