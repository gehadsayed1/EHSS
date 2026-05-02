'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Typography, TextField, MenuItem, CircularProgress } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createEvaluation } from '@/services/training/evaluation'

const RATINGS = ['Poor', 'Fair', 'Good', 'VeryGood', 'Excellent']

type EvalForm = {
  trainerPerformance: string
  contentQuality: string
  overallSatisfaction: string
  notes: string
}

const SessionEvaluationView = () => {
  const params = useParams()
  const locale = params.lang as string
  const sessionId = params.id as string
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [submitting, setSubmitting] = useState(false)

  const { control, handleSubmit, reset } = useForm<EvalForm>({
    defaultValues: {
      trainerPerformance: 'Good',
      contentQuality: 'Good',
      overallSatisfaction: 'Good',
      notes: ''
    }
  })

  const onSubmit = async (data: EvalForm) => {
    try {
      setSubmitting(true)
      await createEvaluation({
        sessionId,
        trainerPerformance: data.trainerPerformance,
        contentQuality: data.contentQuality,
        overallSatisfaction: data.overallSatisfaction,
        notes: data.notes || undefined
      })
      toast.success(shared.messages?.success || 'Evaluation submitted')
      reset()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to submit evaluation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box component='form' onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 520 }}>
      <Button
        component={Link}
        href={`/${locale}/training/sessions/${sessionId}`}
        variant='text'
        startIcon={<i className='ri-arrow-left-line' />}
        sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
      >
        {t.backToSession || 'Back to session'}
      </Button>
      <Typography variant='h5' fontWeight={800}>
        {t.openEvaluation || 'Training evaluation'}
      </Typography>

      <Controller
        name='trainerPerformance'
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <TextField {...field} select fullWidth label={t.trainerPerformance || 'Trainer performance'}>
            {RATINGS.map(r => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name='contentQuality'
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <TextField {...field} select fullWidth label={t.contentQuality || 'Content quality'}>
            {RATINGS.map(r => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name='overallSatisfaction'
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <TextField {...field} select fullWidth label={t.overallSatisfaction || 'Overall satisfaction'}>
            {RATINGS.map(r => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name='notes'
        control={control}
        render={({ field }) => (
          <TextField {...field} fullWidth multiline minRows={3} label={t.notes || 'Notes'} />
        )}
      />

      <Button type='submit' variant='contained' disabled={submitting} sx={{ alignSelf: 'flex-start' }}>
        {submitting ? <CircularProgress size={22} color='inherit' /> : (t.submitEvaluation || 'Submit evaluation')}
      </Button>
    </Box>
  )
}

export default SessionEvaluationView
