import { useCallback, useEffect, useMemo } from 'react'
import type {
  UseInspectionDraftParams,
  InspectionDraftData,
  InspectionItemResult,
  InspectionQuestion
} from '@/views/smss/module2/inspections/types/inspectionPerform'

export const useInspectionDraft = ({
  inspectionId,
  questions,
  dbResults = []
}: UseInspectionDraftParams) => {
  const DRAFT_KEY = `inspection_draft_${inspectionId}`

  // Save draft to localStorage
  const saveDraft = useCallback((answers: InspectionItemResult[]) => {
    try {
      const draftData: InspectionDraftData = {
        inspectionId,
        answers,
        timestamp: Date.now()
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData))
    } catch (error) {
      console.error('Failed to save draft:', error)
    }
  }, [inspectionId, DRAFT_KEY])

  // Load draft from localStorage
  const loadDraft = useCallback((): InspectionItemResult[] => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY)
      if (!savedDraft) return []

      const draftData: InspectionDraftData = JSON.parse(savedDraft)
      
      // Validate draft data structure
      if (!draftData.answers || !Array.isArray(draftData.answers)) {
        console.warn('Invalid draft data structure, clearing draft')
        clearDraft()
        return []
      }

      // Check if draft is too old (older than 7 days)
      const maxAge = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
      if (Date.now() - draftData.timestamp > maxAge) {
        console.warn('Draft data is too old, clearing draft')
        clearDraft()
        return []
      }

      return draftData.answers
    } catch (error) {
      console.error('Failed to load draft:', error)
      clearDraft()
      return []
    }
  }, [DRAFT_KEY])

  // Clear draft from localStorage
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch (error) {
      console.error('Failed to clear draft:', error)
    }
  }, [DRAFT_KEY])

  // Merge DB results with local draft
  const mergeResults = useCallback((localAnswers: InspectionItemResult[]): InspectionItemResult[] => {
    return questions.map(q => {
      const dbAnswer = dbResults.find(r => r.inspectionItemId === q.id)
      const localAnswer = localAnswers.find(r => r.inspectionItemId === q.id)

      // DB answers take precedence over local answers
      if (dbAnswer) {
        return {
          ...dbAnswer,
          isAcceptedLocally: true, // DB answers are automatically accepted
          isSavedInDB: true
        }
      }

      // Use local answer if exists
      if (localAnswer) {
        return localAnswer
      }

      // Default empty result
      return {
        inspectionItemId: q.id,
        value: '',
        isCompliant: true,
        note: '',
        noteAr: '',
        imageUrl: '',
        isAcceptedLocally: false,
        isSavedInDB: false
      }
    })
  }, [questions, dbResults])

  // Get initial results by merging DB and draft
  const getInitialResults = useCallback((): InspectionItemResult[] => {
    const localAnswers = loadDraft()
    return mergeResults(localAnswers)
  }, [loadDraft, mergeResults])

  // Auto-save draft function with debouncing
  const autoSaveDraft = useCallback((answers: InspectionItemResult[]) => {
    // Only save if there are actual answers to save
    const hasAnswers = answers.some(answer => 
      answer.value || 
      answer.note || 
      answer.noteAr || 
      answer.imageUrl ||
      answer.isAcceptedLocally
    )

    if (hasAnswers) {
      saveDraft(answers)
    }
  }, [saveDraft])

  // Check if draft exists
  const hasDraft = useCallback((): boolean => {
    try {
      return !!localStorage.getItem(DRAFT_KEY)
    } catch (error) {
      console.error('Failed to check draft existence:', error)
      return false
    }
  }, [DRAFT_KEY])

  // Get draft age
  const getDraftAge = useCallback((): number | null => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY)
      if (!savedDraft) return null

      const draftData: InspectionDraftData = JSON.parse(savedDraft)
      return Date.now() - draftData.timestamp
    } catch (error) {
      console.error('Failed to get draft age:', error)
      return null
    }
  }, [DRAFT_KEY])

  // Format draft age for display
  const formatDraftAge = useCallback((ageMs: number): string => {
    const minutes = Math.floor(ageMs / (1000 * 60))
    const hours = Math.floor(ageMs / (1000 * 60 * 60))
    const days = Math.floor(ageMs / (1000 * 60 * 60 * 24))

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ago`
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`
    } else if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    } else {
      return 'Just now'
    }
  }, [])

  // Get draft summary
  const getDraftSummary = useCallback((): {
    exists: boolean
    age: string | null
    completedCount: number
    totalCount: number
  } => {
    const draftExists = hasDraft()
    const age = getDraftAge()
    const localAnswers = loadDraft()
    const completedCount = localAnswers.filter(a => a.isAcceptedLocally).length

    return {
      exists: draftExists,
      age: age ? formatDraftAge(age) : null,
      completedCount,
      totalCount: questions.length
    }
  }, [hasDraft, getDraftAge, loadDraft, formatDraftAge, questions.length])

  // Clean up old drafts on mount
  useEffect(() => {
    const cleanupOldDrafts = () => {
      try {
        // Get all localStorage keys
        const keys = Object.keys(localStorage)
        const draftKeys = keys.filter(key => key.startsWith('inspection_draft_'))

        draftKeys.forEach(key => {
          try {
            const draft = localStorage.getItem(key)
            if (draft) {
              const draftData: InspectionDraftData = JSON.parse(draft)
              const maxAge = 7 * 24 * 60 * 60 * 1000 // 7 days

              if (Date.now() - draftData.timestamp > maxAge) {
                localStorage.removeItem(key)
                console.log(`Cleaned up old draft: ${key}`)
              }
            }
          } catch (error) {
            // Remove invalid drafts
            localStorage.removeItem(key)
          }
        })
      } catch (error) {
        console.error('Failed to cleanup old drafts:', error)
      }
    }

    cleanupOldDrafts()
  }, [])

  return useMemo(() => ({
    // Actions
    saveDraft,
    loadDraft,
    clearDraft,
    autoSaveDraft,
    
    // Computed values
    getInitialResults,
    mergeResults,
    hasDraft,
    getDraftAge,
    getDraftSummary,
    formatDraftAge
  }), [
    saveDraft,
    loadDraft,
    clearDraft,
    autoSaveDraft,
    getInitialResults,
    mergeResults,
    hasDraft,
    getDraftAge,
    getDraftSummary,
    formatDraftAge
  ])
}
