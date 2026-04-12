'use client'

import React, { useState } from 'react'

import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Box,
  Button,
  TextField,
  Grid,
  Paper,
  Divider,
  CircularProgress
} from '@mui/material'

import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import type { InvestigationDetails, InvestigationPayload } from '@/types/incidents'
import { createInvestigation } from '@/services/incidentService'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'

type Props = {
  incidentId: string
  investigations: InvestigationDetails[]
  dictionary: any
  onSuccess?: () => void
}

const schema = v.object({
  title: v.pipe(v.string(), v.nonEmpty('Title is required')),
  startDate: v.pipe(v.string(), v.nonEmpty('Start date is required')),
  dueDate: v.pipe(v.string(), v.nonEmpty('Due date is required')),
  investigatorId: v.pipe(v.string(), v.nonEmpty('Investigator is required')),
  teamMembers: v.array(v.string())
})

type FormData = v.InferInput<typeof schema>

const InvestigationsSection = ({ incidentId, investigations, dictionary, onSuccess }: Props) => {
  const [showForm, setShowForm] = useState(investigations.length === 0)
  const [loading, setLoading] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      title: '',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      investigatorId: '',
      teamMembers: []
    }
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)

    try {
      const payload: InvestigationPayload = {
        ...data,
        incidentId
      }

      await createInvestigation(payload)
      toast.success(dictionary['shared']?.InvestigationCreatedSuccess || 'Investigation task created successfully')
      reset()
      setShowForm(false)
      onSuccess?.()
    } catch (error) {
       console.error('Failed to create investigation', error)
       toast.error('Failed to create investigation task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      {/* Header Area */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '8px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.main'
            }}
          >
            <i className='ri-search-eye-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {dictionary['navigation']?.investigations || 'Investigations'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {investigations.length} {dictionary['shared']?.RecordedInvestigations || 'registered investigations'}
            </Typography>
          </Box>
        </Box>

        {!showForm && (
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowForm(true)}
            sx={{ borderRadius: 1 }}
          >
            {dictionary['shared']?.CreateInvestigationTask || 'New Investigation'}
          </Button>
        )}
      </Box>

      {/* Creation Form */}
      {showForm && (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            border: '1px solid',
            borderColor: 'primary.main',
            bgcolor: 'var(--mui-palette-background-paper)',
            borderRadius: 1
          }}
        >
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant='subtitle1' fontWeight={700} color='primary'>
              {dictionary['shared']?.CreateInvestigationTask || 'Create New Investigation Task'}
            </Typography>
            {investigations.length > 0 && (
               <Button size='small' color='secondary' onClick={() => setShowForm(false)}>
                 {dictionary['shared']?.Cancel || 'Cancel'}
               </Button>
            )}
          </Box>
          <Divider sx={{ mb: 4 }} />

          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='title'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={dictionary['shared']?.InvestigationTitle || 'Investigation Title'}
                      variant='filled'
                      error={Boolean(errors.title)}
                      helperText={errors.title?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='startDate'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type='date'
                      label={dictionary['shared']?.StartDate || 'Start Date'}
                      variant='filled'
                      InputLabelProps={{ shrink: true }}
                      error={Boolean(errors.startDate)}
                      helperText={errors.startDate?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type='date'
                      label={dictionary['shared']?.DueDate || 'Due Date'}
                      variant='filled'
                      InputLabelProps={{ shrink: true }}
                      error={Boolean(errors.dueDate)}
                      helperText={errors.dueDate?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='investigatorId'
                  control={control}
                  render={({ field }) => (
                    <UserAutocomplete
                      label={dictionary['shared']?.Investigator || 'Lead Investigator'}
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.investigatorId)}
                      helperText={errors.investigatorId?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='teamMembers'
                  control={control}
                  render={({ field }) => (
                    <UserAutocomplete
                      multiple
                      label={dictionary['shared']?.TeamMembers || 'Team Members'}
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.teamMembers)}
                      helperText={errors.teamMembers?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                <Button
                   type='submit'
                   variant='contained'
                   size='large'
                   disabled={loading}
                   sx={{ px: 8, fontWeight: 700 }}
                >
                  {loading ? <CircularProgress size={24} color='inherit' /> : (dictionary['shared']?.Save || 'Create Task')}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      )}

      {/* History Table */}
      {investigations.length > 0 ? (
        <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
          <Table size='medium'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Task #</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Title</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {investigations.map((inv, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 700, fontFamily: 'monospace', color: 'primary.main' }}>
                      {inv.taskNumber}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{inv.title}</TableCell>
                  <TableCell>
                    <Chip
                      label={inv.statusName}
                      size='small'
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        bgcolor: 'var(--mui-palette-action-selected)',
                        borderRadius: '4px',
                        border: 'none'
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : !showForm && (
        <Box sx={{ py: 10, textAlign: 'center', bgcolor: 'action.hover', borderRadius: '8px' }}>
          <i className='ri-survey-line' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            No investigations recorded for this incident.
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default InvestigationsSection
