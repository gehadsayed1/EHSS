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
  Alert
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useDictionary } from '@/contexts/DictionaryContext'
import { decideInvestigation } from '@/services/incidentService'
import { toast } from 'react-hot-toast'
import type { IncidentDetails } from '@/types/incidents'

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

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty }
  } = useForm<DecisionFormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      requiresInvestigation: incident.requiresInvestigation || false,
      decisionJustification: incident.recoveryAction || '' // Reusing recoveryAction as justification if exists
    }
  })

  const selectedRequiresInvestigation = watch('requiresInvestigation')

  const onSubmit = async (data: DecisionFormData) => {
    setLoading(true)
    try {
      await decideInvestigation(incident.id, { ...data, incidentId: incident.id })
      toast.success(dictionary['shared'].DecisionSavedSuccess)
      onSuccess()
    } catch (error) {
      console.error('Failed to save decision', error)
      toast.error(dictionary['register']?.validation?.generalError || 'Failed to save decision')
    } finally {
      setLoading(false)
    }
  }

  // If the decision is already made and saved, we might want to show it as read-only or allow edits.
  // The user didn't specify, so I'll allow edits but highlight current state.

  return (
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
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
            <i className="ri-scales-3-line" style={{ fontSize: 24 }} />
          </Box>
          <Typography variant="h5" fontWeight={700}>
            {dictionary['shared'].Decision}
          </Typography>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            
            <FormControl error={Boolean(errors.requiresInvestigation)}>
              <FormLabel sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
                {dictionary['shared'].RequiresInvestigation}
              </FormLabel>
              <Controller
                name="requiresInvestigation"
                control={control}
                render={({ field }) => (
                  <RadioGroup 
                    {...field} 
                    row 
                    onChange={(e) => field.onChange(e.target.value === 'true')}
                    value={field.value.toString()}
                  >
                    <Box sx={{ display: 'flex', gap: 4 }}>
                      <FormControlLabel 
                        value="true" 
                        control={<Radio color="success" />} 
                        label={
                          <Typography variant="body1" fontWeight={500}>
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
                          transition: 'all 0.2s'
                        }}
                      />
                      <FormControlLabel 
                        value="false" 
                        control={<Radio color="error" />} 
                        label={
                          <Typography variant="body1" fontWeight={500}>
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
                          transition: 'all 0.2s'
                        }}
                      />
                    </Box>
                  </RadioGroup>
                )}
              />
              {errors.requiresInvestigation && (
                <Typography color="error" variant="caption" sx={{ mt: 1 }}>
                  {errors.requiresInvestigation.message}
                </Typography>
              )}
            </FormControl>

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                {dictionary['shared'].Justification}
              </Typography>
              <Controller
                name="decisionJustification"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    placeholder={dictionary['shared'].Justification}
                    error={Boolean(errors.decisionJustification)}
                    helperText={errors.decisionJustification?.message}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 0,
                        bgcolor: 'action.hover'
                      }
                    }}
                  />
                )}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                disabled={loading || !isDirty}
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
          </Box>
        </form>
      </CardContent>
    </Card>
  )
}

export default DecisionSection
