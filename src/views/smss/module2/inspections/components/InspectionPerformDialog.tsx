'use client'

import { useEffect, useMemo, useRef } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box
} from '@mui/material'
import { Play } from 'lucide-react'

import { useInspectionPerform } from '@/hooks/useInspectionPerform'
import { useInspectionForm } from '@/hooks/useInspectionForm'
import { useInspectionDraft } from '@/hooks/useInspectionDraft'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useToast } from '../../useToast'
import InspectionQuestionsList from './InspectionQuestionsList'
import InspectionLoadingState from './InspectionLoadingState'
import InspectionErrorState from './InspectionErrorState'
import InspectionProgress from './InspectionProgress'
import type {
  InspectionPerformDialogProps,
  InspectionData
} from '../types/inspectionPerform'

const InspectionPerformDialog = ({
  open,
  setOpen,
  inspectionData,
  localAnswers,
  setLocalAnswers,
  onSuccess,
  userRole = 'inspector'
}: InspectionPerformDialogProps) => {
  const { lang } = useParams()
  const t = useInspectionTranslations()
  const { showToast, ToastElement } = useToast()

  const { id: inspectionId, templateId } = inspectionData ?? {}

  // Initialize hooks (must be before any conditional return — Rules of Hooks)
  const {
    status,
    questions,
    currentStep,
    startAndFetchData,
    submitInspection,
    reset,
    isLoading,
    isSuccess,
    isError
  } = useInspectionPerform({
    inspectionId: inspectionId ?? '',
    templateId: templateId ?? '',
    existingResults: inspectionData?.results || [],
    onSuccess,
    showToast
  })

  const draft = useInspectionDraft({
    inspectionId: inspectionId ?? '',
    questions,
    dbResults: inspectionData?.results || []
  })

  const form = useInspectionForm({
    initialResults: []
  })

  // Auto-save draft with JSON comparison to avoid infinite loops
  const lastDraftRef = useRef('')

  // Validate inspection data after hooks
  if (!inspectionData) {
    return (
      <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='md' scroll='body'>
        <DialogTitle>
          <Typography variant='h5' fontWeight='bold' sx={{ lineHeight: 1 }}>
            {t.inspection.actions.perform}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box py={5} textAlign='center'>
            <Typography variant='body1' color='error'>
              {t.inspection.messages.loadFailed}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpen(false)} color='inherit'>
            {t.shared.common.cancel}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }

  if (!inspectionData?.id || !inspectionData?.templateId) {
    return (
      <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='md' scroll='body'>
        <DialogTitle>
          <Typography variant='h5' fontWeight='bold' sx={{ lineHeight: 1 }}>
            {t.inspection.actions.perform}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box py={5} textAlign='center'>
            <Typography variant='body1' color='error'>
              {t.inspection.messages.loadFailed}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setOpen(false)} color='inherit'>
            {t.shared.common.cancel}
          </Button>
        </DialogActions>
      </Dialog>
    )
  }

  // Load data when dialog opens
  useEffect(() => {
    if (open) {
      const loadData = async () => {
        try {
          const { initialResults } = await startAndFetchData()

          form.reset({
            results: initialResults,
            signature: null
          })
        } catch (error) {
          console.error('Failed to load inspection data:', error)
        }
      }

      loadData()
    } else {
      reset()
    }
  }, [open, startAndFetchData, form.reset, reset])

  // Auto-save draft on results change
  useEffect(() => {
    const serialized = JSON.stringify(form.results)

    if (form.results.length > 0 && serialized !== lastDraftRef.current) {
      lastDraftRef.current = serialized
      draft.autoSaveDraft(form.results)
    }
  })

  // Handle form submission
  const handleFinalSubmit = async (formData: any) => {
    try {
      await submitInspection(formData)
      setOpen(false)
    } catch (error) {
      console.error('Failed to submit inspection:', error)
    }
  }

  const completedCount = form.completedCount

  return (
    <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='md' scroll='body'>
      <DialogTitle>
        <Box display='flex' justifyContent='space-between' alignItems='center'>
          <div className='flex items-center gap-3'>
            <div className='flex items-center justify-center aspect-square w-10 bg-(--mui-palette-primary-main) rounded-full shadow-sm'>
              <Play size={20} className='text-(--mui-palette-primary-contrastText)' />
            </div>
            <Typography variant='h5' fontWeight='bold' sx={{ lineHeight: 1 }}>
              {t.inspection.actions.perform}
            </Typography>
          </div>
          <Typography variant='subtitle1' color='primary.main' fontWeight='bold'>
            {t.inspection.status.completed}: {completedCount} / {questions.length}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {/* Loading State */}
        {isLoading && (
          <InspectionLoadingState 
            message={t.shared.common.loading}
            t={t}
          />
        )}

        {/* Error State */}
        {isError && (
          <InspectionErrorState
            title={t.inspection.messages.loadFailed}
            onRetry={startAndFetchData}
            t={t}
          />
        )}

        {/* No Questions State */}
        {isSuccess && questions.length === 0 && (
          <Box py={10} textAlign='center'>
            <Typography variant='h6' color='text.secondary'>
              {t.inspection.messages.noQuestions}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
              {t?.inspection?.execution?.template || 'Template'}: {inspectionData.templateName || t?.inspection?.execution?.unknown || 'Unknown'}
            </Typography>
            <Button 
              variant='outlined' 
              onClick={() => setOpen(false)} 
              sx={{ mt: 3 }}
            >
              {t.shared.common.close}
            </Button>
          </Box>
        )}

        {/* Progress State */}
        {form.isSubmitting && (
          <InspectionProgress
            currentStep={currentStep}
            t={t}
          />
        )}

        {/* Main Content */}
        {(isSuccess || status === 'idle') && !form.isSubmitting && questions.length > 0 && (
          <InspectionQuestionsList
            fields={form.fields}
            questions={questions}
            control={form.control}
            watch={form.watch}
            getValues={form.getValues}
            update={form.update}
            trigger={form.trigger}
            onLocalAccept={(index: number) => {
              const result = form.getResult(index)

              if (result) {
                form.updateResult(index, { ...result, isAcceptedLocally: true })
              }
            }}
            lang={lang as string}
            t={t}
          />
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, mt: 4, mb: 1 }}>
        <Button onClick={() => setOpen(false)} color='inherit'>
          {t.shared.common.cancel}
        </Button>
        <Button
          variant='contained'
          onClick={form.handleSubmit(handleFinalSubmit)}
          disabled={form.isSubmitting || completedCount !== questions.length || inspectionData.isInspectorSigned}
        >
          {form.isSubmitting
            ? t.inspection.messages.finalizingUpload
            : `${t.shared.common.endAndSave} ${t.shared.common.inspection}`
          }
        </Button>
      </DialogActions>

      {ToastElement}
    </Dialog>
  )
}

export default InspectionPerformDialog
