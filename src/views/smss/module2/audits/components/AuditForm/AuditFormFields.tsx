'use client'

import { useParams } from 'next/navigation'

import { Grid, TextField, Autocomplete, Box, Button } from '@mui/material'
import { Controller, useFormContext } from 'react-hook-form'
import { Info, Building2, Calendar, Plus } from 'lucide-react'

import type { AuditType } from '@/services/operations-safety-services/audits/types'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import AuditFormSection from './AuditFormSection'
import type { AuditTypeSchemaType } from './AuditFormValidation'

interface AuditFormFieldsProps {
  auditTypes: AuditType[]
  departments: Department[]
  users: User[]
  onAddType?: () => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const AuditFormFields = ({ auditTypes, departments, users, onAddType }: AuditFormFieldsProps) => {
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { control, formState: { errors } } = useFormContext<AuditTypeSchemaType>()

  return (
    <Box>
      <AuditFormSection
        icon={Info}
        color='primary'
        title={isAr ? 'المعلومات الأساسية' : 'Basic Information'}
        subtitle={isAr ? 'العنوان والنوع والوصف' : 'Title, type, and description'}
      >
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={isAr ? 'اسم المراجعة (EN)' : 'Audit Name (EN)'}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  sx={fieldSx}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='nameAr'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={isAr ? 'اسم المراجعة (AR)' : 'Audit Name (AR)'}
                  error={!!errors.nameAr}
                  helperText={errors.nameAr?.message}
                  sx={fieldSx}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <Box sx={{ flex: 1 }}>
                <Controller
                  name='auditTypeId'
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={auditTypes}
                      getOptionLabel={o => (isAr ? o.nameAr || o.name : o.name)}
                      value={auditTypes.find(t => t.id === field.value) || null}
                      onChange={(_, v) => field.onChange(v?.id || 0)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          fullWidth
                          label={isAr ? 'نوع المراجعة' : 'Audit Type'}
                          error={!!errors.auditTypeId}
                          helperText={errors.auditTypeId?.message}
                          sx={fieldSx}
                        />
                      )}
                    />
                  )}
                />
              </Box>
              {onAddType && (
                <Button
                  variant='outlined'
                  size='small'
                  onClick={onAddType}
                  sx={{ height: 44, borderRadius: '10px', minWidth: 44, p: 0 }}
                >
                  <Plus size={18} />
                </Button>
              )}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='auditDate'
              control={control}
              render={({ field }) => (
                <Box>
                  <AppReactDatepicker
                    selected={field.value}
                    onChange={field.onChange}
                    customInput={
                      <TextField
                        fullWidth
                        label={isAr ? 'تاريخ المراجعة' : 'Audit Date'}
                        error={!!errors.auditDate}
                        helperText={errors.auditDate?.message}
                        sx={fieldSx}
                        InputProps={{
                          startAdornment: <Calendar size={18} style={{ marginRight: 8, opacity: 0.5 }} />
                        }}
                      />
                    }
                  />
                </Box>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  multiline
                  rows={2}
                  label={isAr ? 'الوصف (EN)' : 'Description (EN)'}
                  sx={fieldSx}
                />
              )}
            />
          </Grid>
        </Grid>
      </AuditFormSection>

      <AuditFormSection
        icon={Building2}
        color='info'
        title={isAr ? 'الموقع والموظفين' : 'Location & Personnel'}
        subtitle={isAr ? 'القسم والمراجعين المكلفين' : 'Department and assigned auditors'}
      >
        <Grid container spacing={4}>
          <Grid size={{ xs: 12 }}>
            <Controller
              name='departmentId'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  options={departments}
                  getOptionLabel={o => (isAr ? o.nameAr || o.name : o.name)}
                  value={departments.find(d => d.id === field.value) || null}
                  onChange={(_, v) => field.onChange(v?.id || '')}
                  renderInput={params => (
                    <TextField
                      {...params}
                      fullWidth
                      label={isAr ? 'القسم' : 'Department'}
                      error={!!errors.departmentId}
                      helperText={errors.departmentId?.message}
                      sx={fieldSx}
                    />
                  )}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Controller
              name='auditorIds'
              control={control}
              render={({ field }) => (
                <UserAutocomplete
                  multiple
                  label={isAr ? 'المراجعين الداخليين' : 'Internal Auditors'}
                  value={field.value}
                  onChange={v => field.onChange(Array.isArray(v) ? v.map((u: any) => u.id) : [])}
                  error={!!errors.auditorIds}
                  helperText={errors.auditorIds?.message}
                />
              )}
            />
          </Grid>
        </Grid>
      </AuditFormSection>
    </Box>
  )
}

export default AuditFormFields
