'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Autocomplete,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { createTeamAssignmentAction } from '@/server/actions/evacuationActions'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

type FormValues = {
  roleName: string
  roleNameAr: string
  userId: string
  priority: string
}

type UserOption = {
  id: string
  name: string
}

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  ssrUsers?: UserOption[]
  onSuccess?: () => void
}

const TeamAssignmentModal = ({ open, setOpen, ssrUsers = [], onSuccess }: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const t = useEvacuationTranslations()
  const ta = t.teamAssignments

  const Schema = v.object({
    roleName: v.pipe(v.string(), v.minLength(1, 'Role (EN) is required')),
    roleNameAr: v.pipe(v.string(), v.minLength(1, 'Role (AR) is required')),
    userId: v.pipe(v.string(), v.minLength(1, 'User is required')),
    priority: v.pipe(v.string(), v.minLength(1, 'Priority is required'))
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(Schema),
    defaultValues: { roleName: '', roleNameAr: '', userId: '', priority: '1' }
  })

  useEffect(() => {
    if (open) {
      reset({ roleName: '', roleNameAr: '', userId: '', priority: '1' })
      setSubmitError(null)
    }
  }, [open, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  const onSubmit = async (data: FormValues) => {
    setSubmitError(null)

    try {
      const result = await createTeamAssignmentAction({
        roleName: data.roleName,
        roleNameAr: data.roleNameAr,
        userId: data.userId,
        priority: Number(data.priority)
      })

      if (!result.success) {
        setSubmitError(result.error || 'Failed to create assignment')
        
return
      }

      onSuccess?.()
      handleClose()
    } catch {
      setSubmitError('An unexpected error occurred')
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 3,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-team-line' style={{ fontSize: 20, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h6' fontWeight={700}>
            {ta.form.createTitle}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 3 }}>
          {submitError && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='roleName'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={ta.form.fields.roleEn}
                      error={!!errors.roleName}
                      helperText={errors.roleName?.message}
                      sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='roleNameAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={ta.form.fields.roleAr}
                      error={!!errors.roleNameAr}
                      helperText={errors.roleNameAr?.message}
                      sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='userId'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      options={ssrUsers}
                      getOptionLabel={opt => opt.name}
                      value={ssrUsers.find(u => u.id === value) || null}
                      onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                      isOptionEqualToValue={(opt, val) => opt.id === val.id}
                      renderOption={(props, opt) => (
                        <li {...props} key={opt.id}>
                          {opt.name}
                        </li>
                      )}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={ta.form.fields.user}
                          error={!!errors.userId}
                          helperText={errors.userId?.message}
                          sx={fieldSx}
                        />
                      )}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='priority'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type='number'
                      label={ta.form.fields.priority}
                      error={!!errors.priority}
                      helperText={errors.priority?.message}
                      slotProps={{ input: { inputProps: { min: 1 } } }}
                      sx={fieldSx}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='button'
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 3, fontWeight: 600 }}
              >
                {ta.form.actions.cancel}
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='warning'
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />
                }
                sx={{ borderRadius: '10px', px: 3, fontWeight: 600 }}
              >
                {isSubmitting ? ta.form.actions.creating : ta.form.actions.create}
              </Button>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default TeamAssignmentModal
