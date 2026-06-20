'use client'

import { TextField, MenuItem, FormControl, FormHelperText } from '@mui/material'
import type { Control, FieldErrors } from 'react-hook-form'
import { Controller } from 'react-hook-form'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { OBSERVATION_SOURCE_TYPES } from '../constants/observationSourceTypes'
import type { ObservationTranslations } from '@/types/observation-translations.types'

export interface CorrectiveActionFormValues {
  actionNote: string
  actionSource: string
  actionNumber: string
  signature: string
}

interface Props {
  control: Control<CorrectiveActionFormValues>
  errors: FieldErrors<CorrectiveActionFormValues>
  lang: string
  t: ObservationTranslations['complete'] | undefined
  isSubmitting: boolean
}

const CorrectiveActionCompleteForm = ({ control, errors, lang, t, isSubmitting }: Props) => {
  const isAr = lang === 'ar'

  return (
    <>
      <Controller
        name='actionNote'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            label={t?.actionNoteLabel ?? 'Action Note'}
            placeholder={t?.actionNotePlaceholder ?? 'Enter any additional notes about the corrective action'}
            error={!!errors.actionNote}
            helperText={errors.actionNote?.message}
            disabled={isSubmitting}
            sx={{ mb: 3 }}
          />
        )}
      />

      <Controller
        name='actionSource'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            fullWidth
            label={t?.actionSourceLabel ?? 'Action Source'}
            error={!!errors.actionSource}
            helperText={errors.actionSource?.message}
            disabled={isSubmitting}
            sx={{ mb: 3 }}
          >
            <MenuItem value='' disabled>
              {t?.actionSourcePlaceholder ?? 'Select action source'}
            </MenuItem>
            {OBSERVATION_SOURCE_TYPES.map((opt) => (
              <MenuItem key={opt.value} value={String(opt.value)}>
                {isAr ? opt.labelAr : opt.labelEn}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <Controller
        name='actionNumber'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            label={t?.actionNumberLabel ?? 'Action Number'}
            placeholder='CA-NUMBER'
            error={!!errors.actionNumber}
            helperText={errors.actionNumber?.message}
            disabled={isSubmitting}
            sx={{ mb: 3 }}
          />
        )}
      />

      <Controller
        name='signature'
        control={control}
        render={({ field: { value, onChange } }) => (
          <FormControl error={!!errors.signature} fullWidth>
            <SignaturePadField
              value={value}
              onChange={onChange}
              label={t?.dialogTitle ?? 'Signature'}
              disabled={isSubmitting}
            />
            {errors.signature?.message && <FormHelperText>{errors.signature.message}</FormHelperText>}
          </FormControl>
        )}
      />
    </>
  )
}

export default CorrectiveActionCompleteForm
