import { useState, useCallback } from 'react'
import { 
  getInspectionTemplate, 
  getInspectionChecklistItems, 
  inspectionResults, 
  inspectionEnd, 
  InspectionsUpload,
  InspectionChecklistItem
} from '@/services/operations-safety-services/inspections'
import type {
  UseInspectionPerformParams,
  InspectionStatus,
  InspectionStep,
  InspectionQuestion,
  InspectionItemResult,
  InspectionFormType,
  InspectionTemplateResponse,
  InspectionChecklistItemResponse
} from '@/views/smss/module2/inspections/types/inspectionPerform'

export const useInspectionPerform = ({
  inspectionId,
  templateId,
  existingResults = [],
  onSuccess,
  showToast
}: UseInspectionPerformParams) => {
  const [status, setStatus] = useState<InspectionStatus>('idle')
  const [questions, setQuestions] = useState<InspectionQuestion[]>([])
  const [currentStep, setCurrentStep] = useState<InspectionStep>({
    message: '',
    total: 0,
    current: 0
  })

  const startAndFetchData = useCallback(async (): Promise<{
    questions: InspectionQuestion[]
    initialResults: InspectionItemResult[]
  }> => {
    setStatus('loading')

    try {
      // Validate required inputs
      if (!inspectionId) {
        throw new Error('Inspection ID is required')
      }
      
      if (!templateId) {
        throw new Error('Template ID is required')
      }

      // Fetch template data
      const templateData = await getInspectionTemplate(templateId)
      
      if (!templateData) {
        throw new Error('Template data is null or undefined')
      }
      
      if (!templateData.checklistId) {
        throw new Error('Checklist ID is missing from template data')
      }
      
      // Fetch checklist items
      const questionsRes: InspectionChecklistItem[] = await getInspectionChecklistItems(templateData.checklistId)
      
      if (!questionsRes) {
        throw new Error('Checklist items response is null or undefined')
      }
      
      if (!Array.isArray(questionsRes)) {
        throw new Error('Checklist items is not an array')
      }

      if (questionsRes.length === 0) {
        console.warn('No questions found for checklistId:', templateData.checklistId)
      }

      // Transform questions to our format
      const formattedQuestions: InspectionQuestion[] = questionsRes.map(q => ({
        id: q.id,
        text: q.text,
        textAr: q.textAr,
        order: q.displayOrder
      }))

      setQuestions(formattedQuestions)

      // Merge existing results with local draft
      const savedDraft = localStorage.getItem(`inspection_draft_${inspectionId}`)
      let latestLocalAnswers: InspectionItemResult[] = []
      
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft)
          latestLocalAnswers = Array.isArray(parsed) ? parsed : []
        } catch (error) {
          console.warn('Failed to parse saved draft, using empty array:', error)
          latestLocalAnswers = []
        }
      }

      const initialResults: InspectionItemResult[] = formattedQuestions.map(q => {
        const dbAnswer = existingResults.find(r => r.inspectionItemId === q.id)
        const localAnswer = latestLocalAnswers.find((r: InspectionItemResult) => r.inspectionItemId === q.id)

        return {
          inspectionItemId: q.id,
          value: dbAnswer?.value || localAnswer?.value || '',
          isCompliant: dbAnswer ? dbAnswer.isCompliant : (localAnswer?.isCompliant ?? true),
          note: dbAnswer?.note || localAnswer?.note || '',
          noteAr: dbAnswer?.noteAr || localAnswer?.noteAr || '',
          imageUrl: dbAnswer?.imageUrl || localAnswer?.imageUrl || '',
          isAcceptedLocally: !!(dbAnswer || localAnswer?.isAcceptedLocally),
          isSavedInDB: !!dbAnswer
        }
      })

      setStatus('success')
      return {
        questions: formattedQuestions,
        initialResults
      }
    } catch (error) {
      console.error('Error in startAndFetchData:', error)
      setStatus('error')
      const errorMessage = error instanceof Error ? error.message : 'Failed to load inspection data. Please try again.'
      showToast?.(errorMessage, 'error')
      throw error
    }
  }, [inspectionId, templateId, existingResults, showToast])

  const submitInspection = useCallback(async (formData: InspectionFormType): Promise<void> => {
    try {
      // Validate all items are approved
      const allDone = formData.results.every(r => r.isAcceptedLocally || r.isSavedInDB)

      if (!allDone) {
        showToast?.('Please approve all questions before finishing.', 'info')
        return
      }

      const pendingResults = formData.results.filter(r => !r.isSavedInDB)
      
      setCurrentStep({
        message: 'Uploading Answers And Images...',
        total: pendingResults.length,
        current: 0
      })

      // Process each pending result
      for (let i = 0; i < pendingResults.length; i++) {
        const item = pendingResults[i]
        let finalImageUrl = ''

        // Upload image if it's a file
        if (item.imageUrl instanceof File) {
          try {
            const uploadRes = await InspectionsUpload(item.imageUrl)
            finalImageUrl = uploadRes.fileUrl
          } catch (uploadError) {
            console.error('Failed to upload image for item:', item.inspectionItemId, uploadError)
            // Continue without image
          }
        } else if (typeof item.imageUrl === 'string') {
          finalImageUrl = item.imageUrl
        }

        // Submit result to backend
        await inspectionResults(inspectionId, {
          ...item,
          isCompliant: item.value === 'Yes',
          imageUrl: finalImageUrl || ''
        })

        setCurrentStep(prev => ({ ...prev, current: i + 1 }))
      }

      // Finalize inspection
      setCurrentStep({
        message: 'Finalizing inspection and signing...',
        total: 0,
        current: 0
      })

      try {
        // Convert signature to string for API call
        let signatureString = ''
        if (typeof formData.signature === 'string') {
          signatureString = formData.signature
        } else if (formData.signature instanceof File || formData.signature instanceof Blob) {
          signatureString = await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result as string)
            reader.readAsDataURL(formData.signature as Blob)
          })
        }
        
        await inspectionEnd(inspectionId, signatureString)
      } catch (endError) {
        console.warn('Failed to end inspection (this might be expected):', endError)
        // Continue even if end fails - results are already saved
      }

      // Clear local draft
      localStorage.removeItem(`inspection_draft_${inspectionId}`)
      
      onSuccess?.()
    } catch (error) {
      console.error('Error submitting inspection:', error)
      const errorMessage = error instanceof Error ? error.message : 'Error occurred during upload. Progress has been saved successfully.'
      showToast?.(errorMessage, 'error')
      throw error
    }
  }, [inspectionId, showToast, onSuccess])

  const reset = useCallback(() => {
    setStatus('idle')
    setQuestions([])
    setCurrentStep({
      message: '',
      total: 0,
      current: 0
    })
  }, [])

  return {
    // State
    status,
    questions,
    currentStep,
    
    // Actions
    startAndFetchData,
    submitInspection,
    reset,
    
    // Computed values
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isError: status === 'error',
    isIdle: status === 'idle'
  }
}
