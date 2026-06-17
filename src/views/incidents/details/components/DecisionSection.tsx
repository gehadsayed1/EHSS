'use client'

import React, { useState } from 'react'

import {
  Box,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Chip
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { decideInvestigation } from '@/services/incident'
import type { IncidentDetails } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const schema = v.object({
  requiresInvestigation: v.boolean(),
  decisionJustification: v.pipe(v.string(), v.nonEmpty('Justification is required'))
})

type DecisionFormData = v.InferInput<typeof schema>

type Props = {
  incident: IncidentDetails
  onSuccess: () => void
}

const DecisionSection = ({ incident, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pendingData, setPendingData] = useState<DecisionFormData | null>(null)

  // Decision is already saved if decisionJustification exists on the incident
  const isDecisionSaved = Boolean(incident.decisionJustification)

  const { hasPermission } = useAppPermission()
  const canDecide = hasPermission(PERMISSIONS.INCIDENTS.APPROVE)

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty }
  } = useForm<DecisionFormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      requiresInvestigation: incident.requiresInvestigation ?? false,
      decisionJustification: incident.decisionJustification || ''
    }
  })

  const selectedRequiresInvestigation = watch('requiresInvestigation')

  // Step 1: form submit → open confirm dialog
  const onSubmit = (data: DecisionFormData) => {
    setPendingData(data)
    setShowConfirm(true)
  }

  // Step 2: confirmed → call API
  const handleConfirm = async () => {
    if (!pendingData) return
    setShowConfirm(false)
    setLoading(true)

    try {
      await decideInvestigation(incident.id, { ...pendingData, incidentId: incident.id })
      toast.success(dictionary['shared'].DecisionSavedSuccess)
      onSuccess()
    } catch (error) {
      console.error('Failed to save decision', error)
      toast.error(dictionary['register']?.validation?.generalError || 'Failed to save decision')
    } finally {
      setLoading(false)
    }
  }

  const isDisabled = (isDecisionSaved && !isDirty) || !canDecide

  return (
    <>
      <Card
        sx={{
          borderRadius: 0,
          boxShadow: 'none',
          border: '1px solid',
          borderColor: 'divider',
          background: 'transparent'
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 0,
                  bgcolor: 'primary.lightOpacity',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main'
                }}
              >
                <i className='ri-scales-3-line' style={{ fontSize: 24 }} />
              </Box>
              <Typography variant='h5' fontWeight={700}>
                {dictionary['shared'].Decision}
              </Typography>
            </Box>

            {/* Badge: shows if decision was already recorded */}
            {isDecisionSaved && (
              <Chip
                icon={<i className='ri-checkbox-circle-line' style={{ fontSize: 16 }} />}
                label={dictionary['shared'].DecisionSavedSuccess || 'Decision Recorded'}
                color='success'
                size='small'
                sx={{ borderRadius: '4px', fontWeight: 600 }}
              />
            )}
          </Box>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>

              <FormControl error={Boolean(errors.requiresInvestigation)}>
                <FormLabel sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
                  {dictionary['shared'].RequiresInvestigation}
                </FormLabel>
                <Controller
                  name='requiresInvestigation'
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      {...field}
                      row
                      onChange={e => field.onChange(e.target.value === 'true')}
                      value={field.value.toString()}
                    >
                      <Box sx={{ display: 'flex', gap: 4 }}>
                        <FormControlLabel
                          value='true'
                          disabled={isDecisionSaved || !canDecide}
                          control={<Radio color='success' />}
                          label={
                            <Typography variant='body1' fontWeight={500}>
                              {dictionary['shared'].InvestigationRequired}
                            </Typography>
                          }
                          sx={{
                            border: '1px solid',
                            borderColor: field.value ? 'success.main' : 'divider',
                            borderRadius: 0,
                            px: 3,
                            mr: 0,
                            bgcolor: field.value ? 'success.lightOpacity' : 'transparent',
                            opacity: (isDecisionSaved || !canDecide) ? 0.7 : 1,
                            transition: 'all 0.2s'
                          }}
                        />
                        <FormControlLabel
                          value='false'
                          disabled={isDecisionSaved || !canDecide}
                          control={<Radio color='error' />}
                          label={
                            <Typography variant='body1' fontWeight={500}>
                              {dictionary['shared'].NoInvestigationRequired}
                            </Typography>
                          }
                          sx={{
                            border: '1px solid',
                            borderColor: !field.value ? 'error.main' : 'divider',
                            borderRadius: 0,
                            px: 3,
                            mr: 0,
                            bgcolor: !field.value ? 'error.lightOpacity' : 'transparent',
                            opacity: (isDecisionSaved || !canDecide) ? 0.7 : 1,
                            transition: 'all 0.2s'
                          }}
                        />
                      </Box>
                    </RadioGroup>
                  )}
                />
              </FormControl>

              <Box>
                <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 600 }}>
                  {dictionary['shared'].Justification}
                </Typography>
                <Controller
                  name='decisionJustification'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={4}
                      variant='filled'
                      disabled={isDecisionSaved || !canDecide}
                      placeholder={dictionary['shared'].Justification}
                      error={Boolean(errors.decisionJustification)}
                      helperText={errors.decisionJustification?.message}
                    />
                  )}
                />
              </Box>

              {canDecide && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
                  <Button
                    type='submit'
                    variant='contained'
                    disabled={loading || isDisabled}
                    sx={{
                      borderRadius: 0,
                      px: 6,
                      py: 2,
                      fontWeight: 700,
                      boxShadow: 'none'
                    }}
                  >
                    {loading ? dictionary['shared'].Loading : dictionary['shared'].SaveDecision}
                  </Button>
                </Box>
              )}
            </Box>
          </form>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        maxWidth='xs'
        fullWidth
        PaperProps={{ sx: { borderRadius: 0 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 0,
                bgcolor: 'warning.lightOpacity',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'warning.main'
              }}
            >
              <i className='ri-error-warning-line' style={{ fontSize: 20 }} />
            </Box>
            {dictionary['shared'].Decision}
          </Box>
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            {pendingData?.requiresInvestigation
              ? dictionary['shared'].InvestigationRequired
              : dictionary['shared'].NoInvestigationRequired}
          </DialogContentText>
          <DialogContentText sx={{ mt: 2, fontStyle: 'italic', color: 'text.secondary', fontSize: '0.85rem' }}>
            {pendingData?.decisionJustification}
          </DialogContentText>
          <DialogContentText sx={{ mt: 3, fontWeight: 600 }}>
            {dictionary['shared'].ConfirmDecision || 'Are you sure you want to save this decision?'}
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            variant='outlined'
            onClick={() => setShowConfirm(false)}
            sx={{ borderRadius: 0 }}
          >
            {dictionary['shared'].Cancel}
          </Button>
          <Button
            variant='contained'
            onClick={handleConfirm}
            sx={{ borderRadius: 0, fontWeight: 700 }}
          >
            {dictionary['shared'].Confirm}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default DecisionSection
