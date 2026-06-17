'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { BaseRiskData } from '../types'

type Props = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments?: Department[]
  users?: User[]
}

/**
 * ResponsiblePartyForm — Ownership & Assignment step.
 *
 * Fields sent to POST /Risk and PUT /Risk/{id}:
 *   - departmentId   → the department this risk belongs to (required)
 *   - riskOwnerId    → the user who owns this risk (required)
 *
 * Fields shown in UI but NOT sent to the risk API:
 *   - responsiblePartyId / responsibleDepartmentId
 *   These are set exclusively via POST /Risk/controls (ControlCreatePayload).
 *   An info banner explains this to the user.
 */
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
            {t?.form?.responsibleParty?.pageSubtitle ?? 'Assign the risk owner, department, and responsible party'}
          </Typography>
        </Box>
      </Grid>

      {/* ── Section 1: Risk Department & Owner (sent to risk API) ── */}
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
          {/* Section header */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-building-4-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Box>
              <Typography variant='subtitle1' fontWeight={700} color='text.primary'>
                {t?.form?.basicInfo?.sectionOwnershipTitle ?? 'Risk Ownership'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t?.form?.basicInfo?.sectionOwnershipSubtitle ?? 'Assign the department and owner of this risk'}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            {/* Department */}
            <Grid size={{ xs: 12, md: 6 }}>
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
                        {dept.nameAr && (
                          <Typography variant='body2' color='text.secondary' display='block'>
                            {dept.nameAr}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.form?.basicInfo?.responsibleDepartmentLabel ?? 'Department'}
                    placeholder={t?.form?.basicInfo?.searchDepartment ?? 'Search for a department...'}
                    required
                    sx={fieldSx}
                  />
                )}
                value={departments.find(d => d.id === formData.departmentId) || null}
                onChange={(_, v) => {
                  onInputChange('departmentId')({ target: { value: v?.id || '', name: 'departmentId' } })
                }}
                filterOptions={(opts, { inputValue }) => {
                  const q = inputValue.toLowerCase()

                  
return opts.filter(
                    d =>
                      d.name?.toLowerCase().includes(q) ||
                      d.nameAr?.toLowerCase().includes(q) ||
                      d.description?.toLowerCase().includes(q)
                  )
                }}
              />
            </Grid>

            {/* Risk Owner */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Autocomplete
                fullWidth
                options={users}
                getOptionLabel={u => u.fullName || ''}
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
                          {u.jobTitle && ` — ${u.jobTitle}`}
                        </Typography>
                      </Box>
                    </Box>
                  )
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.form?.basicInfo?.riskOwnerLabel ?? 'Risk Owner'}
                    placeholder={t?.form?.basicInfo?.searchUser ?? 'Search for a user...'}
                    required
                    sx={fieldSx}
                  />
                )}
                value={users.find(u => u.id === formData.riskOwnerId) || null}
                onChange={(_, v) => {
                  onInputChange('riskOwnerId')({ target: { value: v?.id || '', name: 'riskOwnerId' } })
                }}
                filterOptions={(opts, { inputValue }) => {
                  const q = inputValue.toLowerCase()

                  
return opts.filter(
                    u =>
                      u.fullName?.toLowerCase().includes(q) ||
                      u.fullNameAr?.toLowerCase().includes(q) ||
                      u.email?.toLowerCase().includes(q) ||
                      u.jobTitle?.toLowerCase().includes(q)
                  )
                }}
              />
            </Grid>
          </Grid>
        </Box>
      </Grid>

      {/* ── Section 2: Responsible Party (informational — comes from controls) ── */}
      <Grid size={{ xs: 12 }}>
        <Box
          sx={{
            p: 2.5,
            border: '1.5px solid',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-info-mainChannel) / 0.04)'
                : 'rgba(var(--mui-palette-info-mainChannel) / 0.02)',
            transition: 'border-color 0.2s',
            '&:focus-within': { borderColor: 'info.light' }
          }}
        >
          {/* Section header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'info.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i className='ri-user-settings-line' style={{ fontSize: 18, color: 'var(--mui-palette-info-main)' }} />
              </Box>
              <Box>
                <Typography variant='subtitle1' fontWeight={700} color='text.primary'>
                  {t?.form?.basicInfo?.responsiblePartySection ?? 'Responsible Party'}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {t?.form?.basicInfo?.responsiblePartyHint ??
                    'Assign responsibility to a department or a specific user — not both'}
                </Typography>
              </Box>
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

          {/* Info banner */}
          <Alert
            severity='info'
            icon={<i className='ri-information-line' style={{ fontSize: 18 }} />}
            sx={{ borderRadius: '10px', mb: 2, py: 0.75 }}
          >
            <Typography variant='body2'>
              {t?.form?.responsibleParty?.controlsHint ??
                'This assignment is optional and informational. The authoritative responsible party is set when adding a control measure to this risk.'}
            </Typography>
          </Alert>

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
                  color: 'info.main',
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
                  placeholder={t?.form?.basicInfo?.searchDepartment ?? 'Search for a department...'}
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
                  <Box key={u.id} component='li' {...rest}>
                    <Box>
                      <Typography variant='body1'>{u.fullName}</Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {u.fullNameAr}
                      </Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {u.email}
                        {u.jobTitle && ` — ${u.jobTitle}`}
                      </Typography>
                    </Box>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.basicInfo?.responsibleUser ?? 'Responsible User'}
                  placeholder={t?.form?.basicInfo?.searchUser ?? 'Search for a user...'}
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
                    u.fullName?.toLowerCase().includes(q) ||
                    u.fullNameAr?.toLowerCase().includes(q) ||
                    u.email?.toLowerCase().includes(q) ||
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
