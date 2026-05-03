/**
 * useNioshForm.ts
 *
 * Form state, validation, and result state for the NIOSH Lifting Analysis modal.
 * Follows the same pattern as useRiskForm — separate state sections,
 * handleInputChange factory, getFinalData() with validation.
 */

import { useState, useCallback } from 'react'
import type { NioshCalculatePayload, NioshCalculateResult } from '@/services/nioshService'

// ─── Form state shape ─────────────────────────────────────────────────────────

export interface NioshFormData {
  taskName: string
  taskDescription: string
  locationName: string
  notes: string
  analystUserId: string
  departmentId: string
  employeeId: string
  unitSystem: string // '0' = Metric, '1' = Imperial
  h: string
  v: string
  d: string
  a: string
  f: string
  duration: string
  coupling: string // '1' = Good, '2' = Fair, '3' = Poor  (backend enum: 1|2|3)
  loadWeight: string
}

// ─── Validation errors shape ──────────────────────────────────────────────────

export interface NioshFormErrors {
  taskName?: string
  analystUserId?: string
  h?: string
  v?: string
  d?: string
  a?: string
  f?: string
  duration?: string
  loadWeight?: string
}

// ─── Initial state ────────────────────────────────────────────────────────────

const INITIAL_FORM: NioshFormData = {
  taskName: '',
  taskDescription: '',
  locationName: '',
  notes: '',
  analystUserId: '',
  departmentId: '',
  employeeId: '',
  unitSystem: '0',
  h: '',
  v: '',
  d: '',
  a: '',
  f: '',
  duration: '1',
  coupling: '1', // Good — backend enum starts at 1
  loadWeight: ''
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useNioshForm = () => {
  const [formData, setFormData] = useState<NioshFormData>(INITIAL_FORM)
  const [errors, setErrors] = useState<NioshFormErrors>({})
  const [result, setResult] = useState<NioshCalculateResult | null>(null)
  const [hasCalculated, setHasCalculated] = useState(false)

  // ── Input change handler ──
  const handleInputChange =
    (field: keyof NioshFormData) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: string } }) => {
      const value = event.target.value
      setFormData(prev => ({ ...prev, [field]: value }))

      // Clear field-level error on change
      if (errors[field as keyof NioshFormErrors]) {
        setErrors(prev => ({ ...prev, [field]: undefined }))
      }

      // Reset result when inputs change — user must recalculate
      if (hasCalculated) {
        setResult(null)
        setHasCalculated(false)
      }
    }

  // ── Validation ──
  const validate = (): boolean => {
    const newErrors: NioshFormErrors = {}

    if (!formData.taskName.trim()) {
      newErrors.taskName = 'Task name is required'
    }

    if (!formData.analystUserId.trim()) {
      newErrors.analystUserId = 'Analyst is required'
    }

    const numericFields: Array<{ key: keyof NioshFormErrors; label: string; min?: number; max?: number }> = [
      { key: 'h', label: 'Horizontal distance (H)', min: 0.01 },
      { key: 'v', label: 'Vertical distance (V)', min: 0 },
      { key: 'd', label: 'Vertical travel distance (D)', min: 0.01 },
      { key: 'a', label: 'Asymmetry angle (A)', min: 0, max: 135 },
      { key: 'f', label: 'Lifting frequency (F)', min: 0.01 },
      { key: 'duration', label: 'Duration', min: 1, max: 3 },
      { key: 'loadWeight', label: 'Load weight', min: 0.01 }
    ]

    for (const { key, label, min, max } of numericFields) {
      const raw = formData[key as keyof NioshFormData]
      if (!raw || raw === '') {
        newErrors[key] = `${label} is required`
        continue
      }
      const n = parseFloat(raw)
      if (isNaN(n)) {
        newErrors[key] = `${label} must be a number`
        continue
      }
      if (min !== undefined && n < min) {
        newErrors[key] = `${label} must be ≥ ${min}`
      }
      if (max !== undefined && n > max) {
        newErrors[key] = `${label} must be ≤ ${max}`
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // ── Build final payload ──
  const getFinalPayload = (): NioshCalculatePayload => {
    const toUuidOrNull = (val: string): string | null => {
      if (!val || !val.trim()) return null
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      return uuidRegex.test(val) ? val : null
    }

    const toStringOrNull = (val: string): string | null => {
      return val && val.trim() !== '' ? val.trim() : null
    }

    // Safe integer parse — returns fallback if NaN
    const safeInt = (val: string, fallback: number): number => {
      const n = parseInt(val, 10)
      return isNaN(n) ? fallback : n
    }

    // Safe float parse — returns fallback if NaN
    const safeFloat = (val: string, fallback: number): number => {
      const n = parseFloat(val)
      return isNaN(n) ? fallback : n
    }

    // coupling: backend enum is 1=Good, 2=Fair, 3=Poor — clamp to valid range
    const rawCoupling = safeInt(formData.coupling, 1)
    const coupling = (rawCoupling >= 1 && rawCoupling <= 3 ? rawCoupling : 1) as 1 | 2 | 3

    const payload: NioshCalculatePayload = {
      taskName: formData.taskName.trim() || null,
      taskDescription: toStringOrNull(formData.taskDescription),
      locationName: toStringOrNull(formData.locationName),
      notes: toStringOrNull(formData.notes),
      analystUserId: toUuidOrNull(formData.analystUserId),
      departmentId: toUuidOrNull(formData.departmentId),
      employeeId: toUuidOrNull(formData.employeeId),
      unitSystem: safeInt(formData.unitSystem, 0),
      h: safeFloat(formData.h, 0),
      v: safeFloat(formData.v, 0),
      d: safeFloat(formData.d, 0),
      a: safeFloat(formData.a, 0),
      f: safeFloat(formData.f, 0),
      duration: safeInt(formData.duration, 1),
      coupling,
      loadWeight: safeFloat(formData.loadWeight, 0)
    }

    console.log('[useNioshForm] getFinalPayload →', payload)
    return payload
  }

  // ── Set result after calculation ──
  const setCalculationResult = useCallback((calcResult: NioshCalculateResult) => {
    console.log('[useNioshForm] raw API result →', calcResult)
    setResult(calcResult)
    setHasCalculated(true)
  }, [])

  // ── Reset ──
  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM)
    setErrors({})
    setResult(null)
    setHasCalculated(false)
  }, [])

  return {
    formData,
    errors,
    result,
    hasCalculated,
    handleInputChange,
    validate,
    getFinalPayload,
    setCalculationResult,
    resetForm
  }
}
