'use client'

import { useState } from 'react'

import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Autocomplete from '@mui/material/Autocomplete'
import Chip from '@mui/material/Chip'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { BaseRiskData } from '../types'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'

type Props = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments?: Department[]
  users?: User[]
}

const ResponsiblePartyForm = ({ formData, onInputChange, departments = [], users = [] }: Props) => {
  const t = useRiskTranslations()

  const [ownershipType, setOwnershipType] = useState<'department' | 'user'>(() =>
    formData.responsibleDepartmentId ? 'department' : 'user'
  )

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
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

  const handleOwnershipTypeChange = (_: React.MouseEvent<HTMLElement>, newType: 'department' | 'user' | null) => {
    if (!newType) return
    setOwnershipType(newType)
    if (newType === 'department') {
      onInputChange('responsiblePartyId')({ target: { value: '', name: 'responsiblePartyId' } })
    } else {
      onInputChange('responsibleDepartmentId')({ target: { value: '', name: 'responsibleDepartmentId' } })
    }
  }

  return (
    <Grid container spacing={2}>
      {/* ── Page heading ── */}
      <Grid size={{ xs: 12 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'info.lighter',
              mb: 2
            }}
          >
            <i className='ri-team-line' style={{ fontSize: 26, color: 'var(--mui-palette-info-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {t?.form?.responsibleParty?.pageTitle ?? 'Ownership & Assignment'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {t?.form?.responsibleParty?.sectionSubtitle ??
              'Assign responsibility to a department or a specific user — not both'}
          </Typography>
        </Box>
      </Grid>

      {/* ── Responsible Party ── */}

      <Grid size={{ xs: 12 }}>
        <Box
          sx={{
            p: 2.5,
            border: '1.5px solid',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-primary-mainChannel) / 0.04)'
                : 'rgba(var(--mui-palette-primary-mainChannel) / 0.02)',
            transition: 'border-color 0.2s',
            '&:focus-within': { borderColor: 'primary.light' }
          }}
        >
          {/* Header row */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box>
              <Typography variant='subtitle1' fontWeight={700} color='text.primary'>
                {t?.form?.basicInfo?.responsiblePartySection ?? 'Responsible Party'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t?.form?.basicInfo?.responsiblePartyHint ??
                  'Assign responsibility to a department or a specific user — not both'}
              </Typography>
            </Box>
            {ownershipType === 'department' && formData.responsibleDepartmentId && (
              <Chip
                label={t?.form?.basicInfo?.departmentAssigned ?? 'Department assigned'}
                size='small'
                color='primary'
                variant='tonal'
                icon={<i className='ri-building-line' style={{ fontSize: 14 }} />}
              />
            )}
            {ownershipType === 'user' && formData.responsiblePartyId && (
              <Chip
                label={t?.form?.basicInfo?.userAssigned ?? 'User assigned'}
                size='small'
                color='success'
                variant='tonal'
                icon={<i className='ri-user-line' style={{ fontSize: 14 }} />}
              />
            )}
          </Box>

          {/* Toggle */}
          <ToggleButtonGroup
            value={ownershipType}
            exclusive
            onChange={handleOwnershipTypeChange}
            size='small'
            sx={{
              mb: 2.5,
              bgcolor: 'action.hover',
              borderRadius: '14px',
              p: 0.5,
              gap: 0.5,
              '& .MuiToggleButton-root': {
                border: 'none',
                borderRadius: '10px !important',
                px: 2.5,
                py: 0.75,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                color: 'text.secondary',
                transition: 'all 0.2s',
                '&.Mui-selected': {
                  bgcolor: 'background.paper',
                  color: 'primary.main',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  '&:hover': { bgcolor: 'background.paper' }
                },
                '&:hover': { bgcolor: 'action.selected' }
              }
            }}
          >
            <ToggleButton value='department' sx={{ px: 2.5, textTransform: 'none', fontWeight: 600 }}>
              <i className='ri-building-line' style={{ fontSize: 16, marginInlineEnd: 6 }} />
              {t?.form?.basicInfo?.assignToDepartment ?? 'Assign to Department'}
            </ToggleButton>
            <ToggleButton value='user' sx={{ px: 2.5, textTransform: 'none', fontWeight: 600 }}>
              <i className='ri-user-line' style={{ fontSize: 16, marginInlineEnd: 6 }} />
              {t?.form?.basicInfo?.assignToUser ?? 'Assign to User'}
            </ToggleButton>
          </ToggleButtonGroup>

          {/* Department autocomplete */}
          {ownershipType === 'department' && (
            <Autocomplete
              fullWidth
              options={departments}
              getOptionLabel={dept => dept.name || ''}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              renderOption={(props, dept) => {
                const { key, ...rest } = props
                return (
                  <Box key={key} component='li' {...rest}>
                    <Box>
                      <Typography variant='body1'>{dept.name}</Typography>
                      {dept.description && (
                        <Typography variant='body2' color='text.secondary' display='block'>
                          {dept.description}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.basicInfo?.responsibleDepartment ?? 'Responsible Department'}
                  placeholder={t?.form?.basicInfo?.searchDepartment}
                  helperText={t?.form?.basicInfo?.responsibleDepartmentHint}
                  sx={fieldSx}
                />
              )}
              value={departments.find(d => d.id === formData.responsibleDepartmentId) || null}
              onChange={(_, v) => {
                onInputChange('responsibleDepartmentId')({
                  target: { value: v?.id || '', name: 'responsibleDepartmentId' }
                })
                onInputChange('responsiblePartyId')({ target: { value: '', name: 'responsiblePartyId' } })
              }}
              filterOptions={(opts, { inputValue }) => {
                const q = inputValue.toLowerCase()
                return opts.filter(d => d.name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q))
              }}
            />
          )}

          {/* User autocomplete */}
          {ownershipType === 'user' && (
            <Autocomplete
              fullWidth
              options={users}
              getOptionLabel={u => `${u.fullName} (${u.fullNameAr})`}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              renderOption={(props, u) => {
                const { key, ...rest } = props
                return (
                  <Box key={key} component='li' {...rest}>
                    <Box>
                      <Typography variant='body1'>{u.fullName}</Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {u.fullNameAr}
                      </Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {u.email}
                        {u.jobTitle && ` - ${u.jobTitle}`}
                      </Typography>
                    </Box>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.basicInfo?.responsibleUser ?? 'Responsible User'}
                  placeholder={t?.form?.basicInfo?.searchUser}
                  helperText={t?.form?.basicInfo?.responsibleUserHint}
                  sx={fieldSx}
                />
              )}
              value={users.find(u => u.id === formData.responsiblePartyId) || null}
              onChange={(_, v) => {
                onInputChange('responsiblePartyId')({ target: { value: v?.id || '', name: 'responsiblePartyId' } })
                onInputChange('responsibleDepartmentId')({ target: { value: '', name: 'responsibleDepartmentId' } })
              }}
              filterOptions={(opts, { inputValue }) => {
                const q = inputValue.toLowerCase()
                return opts.filter(
                  u =>
                    u.fullName.toLowerCase().includes(q) ||
                    u.fullNameAr.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q) ||
                    u.jobTitle?.toLowerCase().includes(q)
                )
              }}
            />
          )}
        </Box>
      </Grid>
    </Grid>
  )
}

export default ResponsiblePartyForm
