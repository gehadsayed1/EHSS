import { useCallback } from 'react'
import type {
  UseInspectionItemActionsParams,
  InspectionItemResult,
  InspectionFormType
} from '@/views/smss/module2/inspections/types/inspectionPerform'

export const useInspectionItemActions = ({
  index,
  control,
  getValues,
  update,
  trigger,
  showToast,
  onLocalAnswersChange
}: UseInspectionItemActionsParams) => {

  // Handle approve/unapprove action for a specific item
  const handleLocalAccept = useCallback(async () => {
    try {
      // Get current values for all results
      const allCurrentValues = getValues('results')
      const currentItem = allCurrentValues[index]

      if (!currentItem) {
        console.error(`No item found at index ${index}`)
        return
      }

      const isCurrentlyAccepted = currentItem.isAcceptedLocally

      // If already accepted, unaccept it
      if (isCurrentlyAccepted) {
        const updatedItem = { ...currentItem, isAcceptedLocally: false }

        // Update field array
        update(index, updatedItem)

        // Update parent state
        const newResults = [...allCurrentValues]
        newResults[index] = updatedItem
        onLocalAnswersChange?.(newResults)

        return
      }

      // Validate the current item
      const isValid = await trigger(`results.${index}`)
      const hasValue = !!currentItem.value

      if (!isValid) {
        showToast?.('Please complete all required fields for this item', 'error')
        return
      }

      if (!hasValue) {
        showToast?.('Please select an answer first', 'info')
        return
      }

      // Accept the item
      const updatedItem = { 
        ...currentItem, 
        isAcceptedLocally: true,
        isCompliant: currentItem.value === 'Yes'
      }

      // Update field array
      update(index, updatedItem)

      // Update parent state with complete data
      const newResults = [...allCurrentValues]
      newResults[index] = updatedItem
      onLocalAnswersChange?.(newResults)

      showToast?.('Answer approved successfully', 'success')

    } catch (error) {
      console.error('Error in handleLocalAccept:', error)
      showToast?.('Failed to approve answer', 'error')
    }
  }, [index, getValues, update, trigger, showToast, onLocalAnswersChange])

  // Check if item can be approved
  const canApprove = useCallback((): boolean => {
    const currentItem = getValues(`results.${index}`)
    if (!currentItem) return false

    // Cannot approve if already saved in DB
    if (currentItem.isSavedInDB) return false

    // Must have a value to approve
    return !!currentItem.value
  }, [index, getValues])

  // Check if item is locked (saved in DB)
  const isLocked = useCallback((): boolean => {
    const currentItem = getValues(`results.${index}`)
    return !!currentItem?.isSavedInDB
  }, [index, getValues])

  // Check if item is accepted
  const isAccepted = useCallback((): boolean => {
    const currentItem = getValues(`results.${index}`)
    return !!currentItem?.isAcceptedLocally
  }, [index, getValues])

  // Check if item has value
  const hasValue = useCallback((): boolean => {
    const currentItem = getValues(`results.${index}`)
    return !!currentItem?.value
  }, [index, getValues])

  // Get item status for UI display
  const getItemStatus = useCallback((): {
    isLocked: boolean
    isAccepted: boolean
    hasValue: boolean
    canApprove: boolean
    statusText: string
    statusColor: 'success' | 'primary' | 'default' | 'warning'
  } => {
    const locked = isLocked()
    const accepted = isAccepted()
    const value = hasValue()
    const approve = canApprove()

    let statusText = ''
    let statusColor: 'success' | 'primary' | 'default' | 'warning' = 'default'

    if (locked) {
      statusText = 'Submitted'
      statusColor = 'success'
    } else if (accepted) {
      statusText = 'Approved'
      statusColor = 'primary'
    } else if (value) {
      statusText = 'Ready to approve'
      statusColor = 'warning'
    } else {
      statusText = 'Not started'
      statusColor = 'default'
    }

    return {
      isLocked: locked,
      isAccepted: accepted,
      hasValue: value,
      canApprove: approve,
      statusText,
      statusColor
    }
  }, [isLocked, isAccepted, hasValue, canApprove])

  // Validate item before approval
  const validateForApproval = useCallback(async (): Promise<{
    isValid: boolean
    errors: string[]
  }> => {
    const errors: string[] = []
    const currentItem = getValues(`results.${index}`)

    if (!currentItem) {
      errors.push('Item not found')
      return { isValid: false, errors }
    }

    // Check if has value
    if (!currentItem.value) {
      errors.push('Please select an answer')
    }

    // Validate form fields
    const isValid = await trigger(`results.${index}`)
    if (!isValid) {
      errors.push('Please complete all required fields')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }, [index, getValues, trigger])

  // Get approval button props
  const getApprovalButtonProps = useCallback((): {
    disabled: boolean
    variant: 'contained' | 'outlined'
    color: 'primary' | 'secondary'
    startIcon?: string
    children: string
    visible: boolean
  } => {
    const status = getItemStatus()
    
    return {
      disabled: !status.canApprove,
      variant: status.isAccepted ? 'outlined' : 'contained',
      color: status.isAccepted ? 'secondary' : 'primary',
      startIcon: status.isAccepted ? 'edit' : 'check',
      children: status.isAccepted ? 'Edit Answer' : 'Approve Answer',
      visible: status.hasValue
    }
  }, [getItemStatus])

  // Reset item to unapproved state
  const resetApproval = useCallback(() => {
    const currentItem = getValues(`results.${index}`)
    if (currentItem && !currentItem.isSavedInDB) {
      const updatedItem = { ...currentItem, isAcceptedLocally: false }
      update(index, updatedItem)

      const allCurrentValues = getValues('results')
      const newResults = [...allCurrentValues]
      newResults[index] = updatedItem
      onLocalAnswersChange?.(newResults)
    }
  }, [index, getValues, update, onLocalAnswersChange])

  return {
    // Actions
    handleLocalAccept,
    resetApproval,
    
    // Getters
    canApprove,
    isLocked,
    isAccepted,
    hasValue,
    getItemStatus,
    getApprovalButtonProps,
    
    // Validation
    validateForApproval
  }
}
