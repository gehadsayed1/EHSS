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

// Hazard Icons Imports
import { getHazardIconOptions, getHazardIconByClass, hazardIcons } from '@/data/hazardIcons'

// Services Imports
import { getUsers, type User } from '@/services/usersService'
import { getSites, type Site } from '@/services/sitesService'
import { getDepartments } from '@/services/departmentService'
import { getActivities, type Activity } from '@/services/activitiesService'

// Type Imports
import type { BaseRiskData } from '../types'

type BasicInfoFormProps = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments: { id: string; name: string }[]
  users: { id: string; name: string }[]
  locations: { id: string; name: string }[]
  activities: { id: string; name: string }[]
}

const BasicInfoForm = ({ formData, onInputChange, departments, users, locations, activities }: BasicInfoFormProps) => {
  const t = useRiskTranslations()
  const [apiUsers, setApiUsers] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [apiSites, setApiSites] = useState<Site[]>([])
  const [loadingSites, setLoadingSites] = useState(false)
  const [apiDepartments, setApiDepartments] = useState<any[]>([])
  const [loadingDepartments, setLoadingDepartments] = useState(false)
  const [apiActivities, setApiActivities] = useState<Activity[]>([])
  const [loadingActivities, setLoadingActivities] = useState(false)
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

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true)
        const usersData = await getUsers()
        setApiUsers(usersData)
      } catch (error) {
        console.error('Failed to fetch users:', error)
      } finally {
        setLoadingUsers(false)
      }
    }

    fetchUsers()
  }, [])

  // Fetch sites from API
  useEffect(() => {
    const fetchSites = async () => {
      try {
        setLoadingSites(true)
        const sitesData = await getSites()
        setApiSites(sitesData)
      } catch (error) {
        console.error('Failed to fetch sites:', error)
      } finally {
        setLoadingSites(false)
      }
    }

    fetchSites()
  }, [])

  // Fetch departments from API
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setLoadingDepartments(true)
        const departmentsData = await getDepartments()
        setApiDepartments(departmentsData)
      } catch (error) {
        console.error('Failed to fetch departments:', error)
      } finally {
        setLoadingDepartments(false)
      }
    }

    fetchDepartments()
  }, [])

  // Fetch activities from API
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoadingActivities(true)
        const data = await getActivities()
        setApiActivities(data.filter(a => a.isActive).sort((a, b) => a.displayOrder - b.displayOrder))
      } catch (error) {
        console.error('Failed to fetch activities:', error)
      } finally {
        setLoadingActivities(false)
      }
    }
    fetchActivities()
  }, [])

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' }
    }
  }

  const selectStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' }
    }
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

  return (
    <Grid container spacing={3}>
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
      <Grid size={{ xs: 12 }}>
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
      <Grid size={{ xs: 12 }}>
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

      {/* Hazard Icon Selector */}
      <Grid size={{ xs: 12 }}>
        <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
          {t?.form?.basicInfo?.hazardIconSection}
        </Typography>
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
                    <Typography variant='body2'>{option.label}</Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {t?.form?.basicInfo?.hazardIconClass?.replace('{value}', option.value)}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      {/* Auto-populated Icon Fields (Read-only) */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.basicInfo?.hazardIconAutoPopulated}
          value={formData.hazardIcon || ''}
          InputProps={{ readOnly: true }}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        {/* Hazard Icon Preview Card */}
        {formData.hazardIconUrl ? (
          <Card
            sx={{
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              overflow: 'hidden',
              transition: 'all 0.3s ease-in-out',
              bgcolor: 'background.paper',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Stack direction='row' spacing={2} sx={{ p: 3 }}>
                {/* Icon Preview Section */}
                <Box
                  sx={{
                    position: 'relative',
                    width: 100,
                    height: 100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'action.hover',
                    borderRadius: 2,
                    border: '2px dashed',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}
                >
                  <img
                    src={formData.hazardIconUrl}
                    alt='Hazard Icon Preview'
                    style={{
                      maxWidth: '80%',
                      maxHeight: '80%',
                      objectFit: 'contain'
                    }}
                    onError={e => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent) {
                        const fallback = document.createElement('div')
                        fallback.style.fontSize = '2.5rem'
                        fallback.style.display = 'flex'
                        fallback.style.alignItems = 'center'
                        fallback.style.justifyContent = 'center'
                        fallback.style.width = '100%'
                        fallback.style.height = '100%'
                        fallback.textContent = getHazardIconByClass(selectedHazardClass)?.icon || 'H'
                        parent.appendChild(fallback)
                      }
                    }}
                  />
                </Box>

                {/* Info Section */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='h6' sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
                    {t?.form?.basicInfo?.hazardIconPreviewTitle}
                  </Typography>

                  <Stack spacing={1.5}>
                    <Box>
                      <Typography variant='caption' color='text.secondary' sx={{ mb: 0.5, display: 'block' }}>
                        {t?.form?.basicInfo?.classification}
                      </Typography>
                      <Chip
                        label={selectedHazardClass || t?.form?.basicInfo?.notSelected}
                        size='small'
                        variant='outlined'
                        color='primary'
                        sx={{ fontWeight: 500 }}
                      />
                    </Box>

                    <Box>
                      <Typography variant='caption' color='text.secondary' sx={{ mb: 0.5, display: 'block' }}>
                        {t?.form?.basicInfo?.imageUrl}
                      </Typography>
                      <Typography
                        variant='body2'
                        sx={{
                          wordBreak: 'break-all',
                          color: 'text.secondary',
                          fontSize: '0.7rem',
                          fontFamily: 'monospace'
                        }}
                      >
                        {formData.hazardIconUrl}
                      </Typography>
                    </Box>
                  </Stack>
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
              borderRadius: 2,
              textAlign: 'center',
              bgcolor: 'action.hover',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant='body2' color='text.secondary'>
              {t?.form?.basicInfo?.selectHazardPreview}
            </Typography>
          </Box>
        )}
      </Grid>

      {/* ── Risk Owner (Department) ── */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`dept-${apiDepartments.length}`}
          fullWidth
          options={apiDepartments}
          loading={loadingDepartments}
          getOptionLabel={dept => dept.name || ''}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, dept) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant='body2'>{dept.name}</Typography>
                  {dept.description && (
                    <Typography variant='caption' color='text.secondary' display='block'>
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
          onChange={(_, newValue) => {
            onInputChange('departmentId')({ target: { value: newValue?.id || '', name: 'departmentId' } })
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(
              dept =>
                dept.name?.toLowerCase().includes(searchLower) || dept.description?.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>

      {/* ── Risk Owner (User) ── */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`riskOwner-${apiUsers.length}`}
          fullWidth
          options={apiUsers}
          loading={loadingUsers}
          getOptionLabel={user => `${user.fullName} (${user.fullNameAr})`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, user) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant='body2'>{user.fullName}</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {user.fullNameAr}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    {user.email} {user.jobTitle && `· ${user.jobTitle}`}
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
          onChange={(_, newValue) => {
            onInputChange('riskOwnerId')({ target: { value: newValue?.id || '', name: 'riskOwnerId' } })
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(
              user =>
                user.fullName.toLowerCase().includes(searchLower) ||
                user.fullNameAr.toLowerCase().includes(searchLower) ||
                user.email.toLowerCase().includes(searchLower) ||
                user.jobTitle?.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>

      {/* ── Responsible Party — Ownership Section ── */}
      <Grid size={{ xs: 12 }}>
        <Box
          sx={{
            p: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'background.default'
          }}
        >
          {/* Section header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box>
              <Typography variant='subtitle2' fontWeight={700} color='text.primary'>
                {t?.form?.basicInfo?.responsiblePartySection}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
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

          {/* Toggle selector */}
          <ToggleButtonGroup
            value={ownershipType}
            exclusive
            onChange={handleOwnershipTypeChange}
            size='small'
            sx={{ mb: 2.5 }}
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

          {/* Department field */}
          {ownershipType === 'department' && (
            <Autocomplete
              key={`respDept-${apiDepartments.length}`}
              fullWidth
              options={apiDepartments}
              loading={loadingDepartments}
              getOptionLabel={dept => dept.name || ''}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderOption={(props, dept) => {
                const { key, ...otherProps } = props
                return (
                  <Box key={key} component='li' {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box>
                      <Typography variant='body2'>{dept.name}</Typography>
                      {dept.description && (
                        <Typography variant='caption' color='text.secondary' display='block'>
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
                // Enforce mutual exclusion
                onInputChange('responsiblePartyId')({ target: { value: '', name: 'responsiblePartyId' } })
              }}
              filterOptions={(options, { inputValue }) => {
                const searchLower = inputValue.toLowerCase()
                return options.filter(
                  dept =>
                    dept.name?.toLowerCase().includes(searchLower) ||
                    dept.description?.toLowerCase().includes(searchLower)
                )
              }}
            />
          )}

          {/* User field */}
          {ownershipType === 'user' && (
            <Autocomplete
              key={`respUser-${apiUsers.length}`}
              fullWidth
              options={apiUsers}
              loading={loadingUsers}
              getOptionLabel={user => `${user.fullName} (${user.fullNameAr})`}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderOption={(props, user) => {
                const { key, ...otherProps } = props
                return (
                  <Box key={key} component='li' {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box>
                      <Typography variant='body2'>{user.fullName}</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {user.fullNameAr}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' display='block'>
                        {user.email} {user.jobTitle && `· ${user.jobTitle}`}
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
                // Enforce mutual exclusion
                onInputChange('responsibleDepartmentId')({
                  target: { value: '', name: 'responsibleDepartmentId' }
                })
              }}
              filterOptions={(options, { inputValue }) => {
                const searchLower = inputValue.toLowerCase()
                return options.filter(
                  user =>
                    user.fullName.toLowerCase().includes(searchLower) ||
                    user.fullNameAr.toLowerCase().includes(searchLower) ||
                    user.email.toLowerCase().includes(searchLower) ||
                    user.jobTitle?.toLowerCase().includes(searchLower)
                )
              }}
            />
          )}
        </Box>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`location-${apiSites.length}`}
          fullWidth
          options={apiSites}
          loading={loadingSites}
          getOptionLabel={site => `${site.name} (${site.nameAr})`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, site) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant='body2'>{site.name}</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {site.nameAr}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    {site.location} · {site.address}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={params => (
            <TextField
              {...params}
              label={t?.overview?.location}
              placeholder={t?.form?.basicInfo?.searchSite}
              sx={textFieldStyles}
            />
          )}
          value={apiSites.find(site => site.id === formData.locationId) || null}
          onChange={(_, newValue) => {
            const event = {
              target: {
                value: newValue?.id || '',
                name: 'locationId'
              }
            }
            onInputChange('locationId')(event)
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(
              site =>
                site.name.toLowerCase().includes(searchLower) ||
                site.nameAr.toLowerCase().includes(searchLower) ||
                site.location.toLowerCase().includes(searchLower) ||
                site.address.toLowerCase().includes(searchLower) ||
                site.addressAr.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          key={`activity-${apiActivities.length}-${formData.activityId}`}
          fullWidth
          options={apiActivities}
          loading={loadingActivities}
          getOptionLabel={a => `${a.name} — ${a.nameAr}`}
          isOptionEqualToValue={(o, v) => String(o.id) === String(v.id)}
          renderOption={(props, a) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component='li' {...otherProps}>
                <Box>
                  <Typography variant='body2' fontWeight={500}>
                    {a.name}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {a.nameAr}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={params => (
            <TextField
              {...params}
              label={t?.overview?.activity}
              placeholder={t?.form?.basicInfo?.selectActivity}
              sx={textFieldStyles}
            />
          )}
          value={apiActivities.find(a => String(a.id) === String(formData.activityId)) || null}
          onChange={(_, newValue) => {
            // Store as string — backend expects string on POST/PUT, numeric id coerced
            onInputChange('activityId')({
              target: { value: newValue ? String(newValue.id) : '', name: 'activityId' }
            })
          }}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label='Exposure Mechanism (English)'
          multiline
          rows={2}
          value={formData.exposureMechanism}
          onChange={e => onInputChange('exposureMechanism')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label='Exposure Mechanism (Arabic)'
          multiline
          rows={2}
          value={formData.exposureMechanismAr}
          onChange={e => onInputChange('exposureMechanismAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
    </Grid>
  )
}

export default BasicInfoForm
