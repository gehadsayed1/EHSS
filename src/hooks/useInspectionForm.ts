import { useEffect, useCallback, useRef } from 'react'

import { useForm, useFieldArray, Control } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import type {
  UseInspectionFormParams,
  InspectionFormType,
  InspectionItemResult,
  InspectionStatus
} from '@/views/smss/module2/inspections/types/inspectionPerform'

// Validation schemas
const ItemResultSchema = v.object({
  inspectionItemId: v.string(),
  value: v.string(),
  isCompliant: v.boolean(),
  note: v.optional(v.string(), ''),
  noteAr: v.optional(v.string(), ''),
  imageUrl: v.optional(v.any()),
  isAcceptedLocally: v.boolean(),
  isSavedInDB: v.boolean()
})

const InspectionPerformFormSchema = v.object({
  results: v.array(ItemResultSchema),
  signature: v.pipe(
    v.any(),
    v.check(input => !!input, 'E-Signature Is Required')
  )
})

export const useInspectionForm = ({ initialResults, onLocalAnswersChange }: UseInspectionFormParams) => {
  const {
    control,
    handleSubmit,
    watch,
    trigger,
    getValues,
    reset,
    formState: { isSubmitting, errors }
  } = useForm<InspectionFormType>({
    resolver: valibotResolver(InspectionPerformFormSchema),
    mode: 'onChange',
    defaultValues: {
      results: initialResults,
      signature: null
    }
  })

  const { fields, update } = useFieldArray({
    control,
    name: 'results'
  })

  const onLocalAnswersChangeRef = useRef(onLocalAnswersChange)

  onLocalAnswersChangeRef.current = onLocalAnswersChange

  // Watch for changes in results and notify parent
  const results = watch('results')

  useEffect(() => {
    if (onLocalAnswersChangeRef.current && results.length > 0) {
      onLocalAnswersChangeRef.current(results)
    }
  }, [results])

  // Reset form when initial results change
  useEffect(() => {
    if (initialResults.length > 0) {
      reset({
        results: initialResults,
        signature: null
      })
    }
  }, [initialResults, reset])

  // Update a specific result field
  const updateResult = useCallback(
    (index: number, result: InspectionItemResult) => {
      update(index, result)
    },
    [update]
  )

  // Get completed count
  const completedCount = results?.filter(r => r.isAcceptedLocally || r.isSavedInDB).length || 0

  // Check if form is ready for submission
  const isReadyToSubmit = completedCount === fields.length && fields.length > 0

  // Validate a specific result
  const validateResult = useCallback(
    async (index: number) => {
      return await trigger(`results.${index}`)
    },
    [trigger]
  )

  // Get result by index
  const getResult = useCallback(
    (index: number) => {
      return getValues(`results.${index}`)
    },
    [getValues]
  )

  // Get all results
  const getAllResults = useCallback(() => {
    return getValues('results')
  }, [getValues])

  // Check if a result has value
  const hasValue = useCallback(
    (index: number) => {
      const result = getResult(index)

      return !!result?.value
    },
    [getResult]
  )

  // Check if a result is accepted
  const isAccepted = useCallback(
    (index: number) => {
      const result = getResult(index)

      return !!result?.isAcceptedLocally
    },
    [getResult]
  )

  // Check if a result is locked (saved in DB)
  const isLocked = useCallback(
    (index: number) => {
      const result = getResult(index)

      return !!result?.isSavedInDB
    },
    [getResult]
  )

  return {
    // Form control
    control,

    // Form state
    isSubmitting,
    errors,
    fields,

    // Form actions
    handleSubmit,
    watch,
    trigger,
    getValues,
    reset,
    update,

    // Custom actions
    updateResult,
    validateResult,

    // Getters
    getResult,
    getAllResults,
    hasValue,
    isAccepted,
    isLocked,

    // Computed values
    results,
    completedCount,
    isReadyToSubmit
  }
}
