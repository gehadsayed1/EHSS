import { useState, useEffect } from 'react'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// MUI Imports
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Autocomplete from '@mui/material/Autocomplete'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'

// Services Imports
import { getHazardIconOptions, getHazardIconByClass, hazardIcons } from '@/data/hazardIcons'

// Type Imports
import type { BaseRiskData } from '../types'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'

type BasicInfoFormProps = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments?: Department[]
  users?: User[]
}

const BasicInfoForm = ({
  formData,
  onInputChange,
  departments: propDepartments = [],
  users: propUsers = []
}: BasicInfoFormProps) => {
  const t = useRiskTranslations()
  const [apiUsers] = useState<User[]>(propUsers)
  const [apiDepartments] = useState<Department[]>(propDepartments)
  // Derive the hazard class from the stored URL so the Select shows the correct
  // option on edit. hazardIcons use `link` as the unique URL key.
  const deriveClassFromUrl = (url: string | undefined): string => {
    if (!url) return ''
    const match = hazardIcons.find(i => i.link === url)
    return match?.class ?? ''
  }

  const [selectedHazardClass, setSelectedHazardClass] = useState<string>(() =>
    deriveClassFromUrl(formData.hazardIconUrl)
  )

  // Keep selectedHazardClass in sync when formData changes (e.g. modal opens for a different risk)
  useEffect(() => {
    const cls = deriveClassFromUrl(formData.hazardIconUrl)
    setSelectedHazardClass(cls)
  }, [formData.hazardIconUrl])

  const [ownershipType, setOwnershipType] = useState<'department' | 'user'>(() => {
    // On edit: if responsibleDepartmentId is set, default to department; else user
    if (formData.responsibleDepartmentId) return 'department'
    return 'user'
  })

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
      transition: 'box-shadow 0.2s, border-color 0.2s',
      '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
      '&:hover fieldset': { borderColor: 'primary.light' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
      '&.Mui-focused': {
        boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)'
      }
    },
    '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' }
  }

  const selectStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
      transition: 'box-shadow 0.2s, border-color 0.2s',
      '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
      '&:hover fieldset': { borderColor: 'primary.light' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
      '&.Mui-focused': {
        boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)'
      }
    },
    '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' }
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    const value = event.target.value
    const syntheticEvent = {
      target: { value: value, name: field }
    }
    onInputChange(field)(syntheticEvent)
  }

  const handleHazardIconChange = (event: { target: { value: string } }) => {
    const iconClass = event.target.value
    const selectedIcon = getHazardIconByClass(iconClass)

    if (selectedIcon) {
      // Store the class for display in classification
      setSelectedHazardClass(iconClass)

      // Auto-populate hazard icon fields
      const iconEvent = {
        target: { value: selectedIcon.icon, name: 'hazardIcon' }
      }
      const urlEvent = {
        target: { value: selectedIcon.link, name: 'hazardIconUrl' }
      }

      onInputChange('hazardIcon')(iconEvent)
      onInputChange('hazardIconUrl')(urlEvent)
    }
  }

  const hazardIconOptions = getHazardIconOptions()

  const handleOwnershipTypeChange = (_: React.MouseEvent<HTMLElement>, newType: 'department' | 'user' | null) => {
    if (!newType) return // prevent deselection
    setOwnershipType(newType)
    // Clear the opposite field when switching
    if (newType === 'department') {
      onInputChange('responsiblePartyId')({ target: { value: '', name: 'responsiblePartyId' } })
    } else {
      onInputChange('responsibleDepartmentId')({ target: { value: '', name: 'responsibleDepartmentId' } })
    }
  }

  const SectionHeader = ({
    icon,
    color,
    title,
    subtitle
  }: {
    icon: string
    color: string
    title: string
    subtitle: string
  }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mb: 3,
        pb: 2,
        borderBottom: '1.5px solid',
        borderColor: 'divider'
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '14px',
          background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
        }}
      >
        <i className={icon} style={{ fontSize: 22, color: 'white' }} />
      </Box>
      <Box>
        <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
          {title}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
          {subtitle}
        </Typography>
      </Box>
    </Box>
  )

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12 }}>
        <SectionHeader
          icon='ri-file-text-line'
          color='primary'
          title={t?.form?.basicInfo?.sectionRiskIdentityTitle ?? 'Risk Identity'}
          subtitle={
            t?.form?.basicInfo?.sectionRiskIdentitySubtitle ?? 'Title and description of the risk in both languages'
          }
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.titleEn ?? 'Title (English)'}
          value={formData.title}
          onChange={e => onInputChange('title')(e)}
          required
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.titleAr ?? 'Title (Arabic)'}
          value={formData.titleAr}
          onChange={e => onInputChange('titleAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.descriptionEn ?? 'Description (English)'}
          multiline
          rows={3}
          value={formData.description}
          onChange={e => onInputChange('description')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.descriptionAr ?? 'Description (Arabic)'}
          multiline
          rows={3}
          value={formData.descriptionAr}
          onChange={e => onInputChange('descriptionAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>

      <Grid size={{ xs: 12 }}>
        <SectionHeader
          icon='ri-alert-line'
          color='warning'
          title={t?.form?.basicInfo?.hazardIconSection ?? 'Hazard Classification'}
          subtitle={t?.form?.basicInfo?.sectionHazardSubtitle ?? 'Select the hazard classification icon for this risk'}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='hazard-icon-select'>{t?.form?.basicInfo?.selectHazardIcon}</InputLabel>
          <Select
            fullWidth
            id='hazard-icon-select'
            value={selectedHazardClass}
            onChange={handleHazardIconChange}
            label={t?.form?.basicInfo?.selectHazardIcon}
            labelId='hazard-icon-select'
            sx={selectStyles}
          >
            {hazardIconOptions.map(option => (
              <MenuItem key={option.value} value={option.value}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography sx={{ fontSize: '1.5rem' }}>{option.icon}</Typography>
                  <Box>
                    <Typography variant='body1'>{option.label}</Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {t?.form?.basicInfo?.hazardIconClass?.replace('{value}', option.value)}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        {formData.hazardIconUrl ? (
          <Card
            sx={{
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              overflow: 'hidden',
              transition: 'all 0.3s ease-in-out',
              bgcolor: 'background.paper',
              '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.15)', transform: 'translateY(-2px)' }
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Stack direction='row' spacing={2} sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'action.hover',
                    borderRadius: '14px',
                    border: '2px dashed',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}
                >
                  <img
                    src={formData.hazardIconUrl}
                    alt='Hazard Icon Preview'
                    style={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain' }}
                    onError={e => {
                      const tgt = e.target as HTMLImageElement
                      tgt.style.display = 'none'
                      const p = tgt.parentElement
                      if (p) {
                        const f = document.createElement('div')
                        f.style.fontSize = '2rem'
                        f.style.display = 'flex'
                        f.style.alignItems = 'center'
                        f.style.justifyContent = 'center'
                        f.style.width = '100%'
                        f.style.height = '100%'
                        f.textContent = getHazardIconByClass(selectedHazardClass)?.icon || 'H'
                        p.appendChild(f)
                      }
                    }}
                  />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='subtitle1' sx={{ mb: 1, fontWeight: 700, color: 'warning.main' }}>
                    {t?.form?.basicInfo?.hazardIconPreviewTitle ?? 'Hazard Preview'}
                  </Typography>
                  <Chip
                    label={selectedHazardClass || t?.form?.basicInfo?.notSelected}
                    size='small'
                    variant='outlined'
                    color='warning'
                    sx={{ fontWeight: 600, mb: 1 }}
                  />
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{ display: 'block', wordBreak: 'break-all', fontFamily: 'monospace' }}
                  >
                    {formData.hazardIconUrl}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              p: 3,
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: '14px',
              textAlign: 'center',
              bgcolor: 'action.hover',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant='body1' color='text.secondary'>
              {t?.form?.basicInfo?.selectHazardPreview}
            </Typography>
          </Box>
        )}
      </Grid>

      <Grid size={{ xs: 12 }}>
        <SectionHeader
          icon='ri-team-line'
          color='info'
          title={t?.form?.basicInfo?.sectionOwnershipTitle ?? 'Ownership & Assignment'}
          subtitle={t?.form?.basicInfo?.sectionOwnershipSubtitle ?? 'Assign the risk owner and responsible party'}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`dept-${apiDepartments.length}`}
          fullWidth
          options={apiDepartments}
          loading={false}
          getOptionLabel={dept => dept.name || ''}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, dept) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps}>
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
              label={t?.form?.basicInfo?.responsibleDepartment ?? t?.overview?.department}
              placeholder={t?.form?.basicInfo?.searchDepartment}
              sx={textFieldStyles}
            />
          )}
          value={apiDepartments.find(dept => dept.id === formData.departmentId) || null}
          onChange={(_, newValue) =>
            onInputChange('departmentId')({ target: { value: newValue?.id || '', name: 'departmentId' } })
          }
          filterOptions={(options, { inputValue }) => {
            const q = inputValue.toLowerCase()
            return options.filter(d => d.name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q))
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`riskOwner-${apiUsers.length}`}
          fullWidth
          options={apiUsers}
          loading={false}
          getOptionLabel={user => `${user.fullName} (${user.fullNameAr})`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, user) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps}>
                <Box>
                  <Typography variant='body1'>{user.fullName}</Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {user.fullNameAr}
                  </Typography>
                  <Typography variant='caption' color='text.disabled' display='block'>
                    {user.email}
                    {user.jobTitle && ` · ${user.jobTitle}`}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={params => (
            <TextField
              {...params}
              label={t?.form?.basicInfo?.responsibleUser ?? t?.overview?.riskOwner}
              placeholder={t?.form?.basicInfo?.searchUser}
              sx={textFieldStyles}
            />
          )}
          value={apiUsers.find(user => user.id === formData.riskOwnerId) || null}
          onChange={(_, newValue) =>
            onInputChange('riskOwnerId')({ target: { value: newValue?.id || '', name: 'riskOwnerId' } })
          }
          filterOptions={(options, { inputValue }) => {
            const q = inputValue.toLowerCase()
            return options.filter(
              u =>
                u.fullName.toLowerCase().includes(q) ||
                u.fullNameAr.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.jobTitle?.toLowerCase().includes(q)
            )
          }}
        />
      </Grid>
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
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box>
              <Typography variant='subtitle1' fontWeight={700} color='text.primary'>
                {t?.form?.basicInfo?.responsiblePartySection}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t?.form?.basicInfo?.responsiblePartyHint}
              </Typography>
            </Box>
            {ownershipType === 'department' && formData.responsibleDepartmentId && (
              <Chip
                label={t?.form?.basicInfo?.departmentAssigned}
                size='small'
                color='primary'
                variant='tonal'
                icon={<i className='ri-building-line' style={{ fontSize: 14 }} />}
              />
            )}
            {ownershipType === 'user' && formData.responsiblePartyId && (
              <Chip
                label={t?.form?.basicInfo?.userAssigned}
                size='small'
                color='success'
                variant='tonal'
                icon={<i className='ri-user-line' style={{ fontSize: 14 }} />}
              />
            )}
          </Box>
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
              {t?.form?.basicInfo?.assignToDepartment}
            </ToggleButton>
            <ToggleButton value='user' sx={{ px: 2.5, textTransform: 'none', fontWeight: 600 }}>
              <i className='ri-user-line' style={{ fontSize: 16, marginInlineEnd: 6 }} />
              {t?.form?.basicInfo?.assignToUser}
            </ToggleButton>
          </ToggleButtonGroup>
          {ownershipType === 'department' && (
            <Autocomplete
              key={`respDept-${apiDepartments.length}`}
              fullWidth
              options={apiDepartments}
              loading={false}
              getOptionLabel={dept => dept.name || ''}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderOption={(props, dept) => {
                const { key, ...otherProps } = props
                return (
                  <Box key={key} component='li' {...otherProps}>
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
                  label={t?.form?.basicInfo?.responsibleDepartment}
                  placeholder={t?.form?.basicInfo?.searchDepartment}
                  helperText={t?.form?.basicInfo?.responsibleDepartmentHint}
                  FormHelperTextProps={{ sx: { color: 'warning.main' } }}
                  sx={textFieldStyles}
                />
              )}
              value={apiDepartments.find(dept => dept.id === formData.responsibleDepartmentId) || null}
              onChange={(_, newValue) => {
                onInputChange('responsibleDepartmentId')({
                  target: { value: newValue?.id || '', name: 'responsibleDepartmentId' }
                })
                onInputChange('responsiblePartyId')({ target: { value: '', name: 'responsiblePartyId' } })
              }}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase()
                return options.filter(
                  d => d.name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q)
                )
              }}
            />
          )}
          {ownershipType === 'user' && (
            <Autocomplete
              key={`respUser-${apiUsers.length}`}
              fullWidth
              options={apiUsers}
              loading={false}
              getOptionLabel={user => `${user.fullName} (${user.fullNameAr})`}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderOption={(props, user) => {
                const { key, ...otherProps } = props
                return (
                  <Box key={key} component='li' {...otherProps}>
                    <Box>
                      <Typography variant='body1'>{user.fullName}</Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {user.fullNameAr}
                      </Typography>
                      <Typography variant='caption' color='text.disabled' display='block'>
                        {user.email}
                        {user.jobTitle && ` · ${user.jobTitle}`}
                      </Typography>
                    </Box>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.form?.basicInfo?.responsibleUser}
                  placeholder={t?.form?.basicInfo?.searchUser}
                  helperText={t?.form?.basicInfo?.responsibleUserHint}
                  sx={textFieldStyles}
                />
              )}
              value={apiUsers.find(user => user.id === formData.responsiblePartyId) || null}
              onChange={(_, newValue) => {
                onInputChange('responsiblePartyId')({
                  target: { value: newValue?.id || '', name: 'responsiblePartyId' }
                })
                onInputChange('responsibleDepartmentId')({ target: { value: '', name: 'responsibleDepartmentId' } })
              }}
              filterOptions={(options, { inputValue }) => {
                const q = inputValue.toLowerCase()
                return options.filter(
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

export default BasicInfoForm
