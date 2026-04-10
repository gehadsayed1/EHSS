// React Imports
import { useState, useEffect } from 'react'
import { useDictionary } from '@/contexts/DictionaryContext'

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
import CardMedia from '@mui/material/CardMedia'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import Stack from '@mui/material/Stack'

// Hazard Icons Imports
import { hazardIcons, getHazardIconOptions, getHazardIconByClass, type HazardIcon } from '@/data/hazardIcons'

// Services Imports
import { getUsers, type User } from '@/services/usersService'
import { getSites, type Site } from '@/services/sitesService'
import { getDepartments } from '@/services/departmentService'

// Type Imports
import type { BaseRiskData } from '../types'

type BasicInfoFormProps = {
  formData: BaseRiskData
  onInputChange: (field: string) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments: { id: string; name: string }[]
  users: { id: string; name: string }[]
  locations: { id: string; name: string }[]
  activities: { id: string; name: string }[]
}

const BasicInfoForm = ({ 
  formData, 
  onInputChange, 
  departments, 
  users, 
  locations, 
  activities 
}: BasicInfoFormProps) => {
  const dictionary = useDictionary()
  const [apiUsers, setApiUsers] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [apiSites, setApiSites] = useState<Site[]>([])
  const [loadingSites, setLoadingSites] = useState(false)
  const [apiDepartments, setApiDepartments] = useState<any[]>([])
  const [loadingDepartments, setLoadingDepartments] = useState(false)
  const [selectedHazardClass, setSelectedHazardClass] = useState<string>('')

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

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={dictionary['shared']?.TitleEn || 'Title (English)'}
          value={formData.title}
          onChange={(e) => onInputChange('title')(e)}
          required
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={dictionary['shared']?.TitleAr || 'Title (Arabic)'}
          value={formData.titleAr}
          onChange={(e) => onInputChange('titleAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label={dictionary['shared']?.DescriptionEn || 'Description (English)'}
          multiline
          rows={3}
          value={formData.description}
          onChange={(e) => onInputChange('description')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label={dictionary['shared']?.DescriptionAr || 'Description (Arabic)'}
          multiline
          rows={3}
          value={formData.descriptionAr}
          onChange={(e) => onInputChange('descriptionAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      
      {/* Hazard Icon Selector */}
      <Grid size={{ xs: 12 }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          Hazard Icon Selection
        </Typography>
        <FormControl fullWidth>
          <InputLabel id="hazard-icon-select">Select Hazard Icon</InputLabel>
          <Select
            fullWidth
            id="hazard-icon-select"
            value={formData.hazardIcon || ''}
            onChange={handleHazardIconChange}
            label="Select Hazard Icon"
            labelId="hazard-icon-select"
            sx={selectStyles}
          >
            {hazardIconOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography sx={{ fontSize: '1.5rem' }}>{option.icon}</Typography>
                    <Box>
                      <Typography variant="body2">{option.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Class {option.value}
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
          label="Hazard Icon (Auto-populated)"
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
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)'
              }
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Stack direction="row" spacing={2} sx={{ p: 3 }}>
                {/* Icon Preview Section */}
                <Box 
                  sx={{ 
                    position: 'relative',
                    width: 100, 
                    height: 100, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    backgroundColor: 'grey.50',
                    borderRadius: 2,
                    border: '2px dashed',
                    borderColor: 'grey.300',
                    overflow: 'hidden'
                  }}
                >
                  <img 
                    src={formData.hazardIconUrl} 
                    alt="Hazard Icon Preview"
                    style={{ 
                      maxWidth: '80%', 
                      maxHeight: '80%', 
                      objectFit: 'contain' 
                    }}
                    onError={(e) => {
                      // Fallback to emoji if image fails to load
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
                        fallback.textContent = getHazardIconByClass(formData.hazardIcon || '')?.icon || 'H'
                        parent.appendChild(fallback)
                      }
                    }}
                  />
                </Box>
                
                {/* Info Section */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h6" sx={{ mb: 1, fontWeight: 600, color: 'primary.main' }}>
                    Hazard Icon
                  </Typography>
                  
                  <Stack spacing={1.5}>
                    {/* Icon Class */}
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                        Classification
                      </Typography>
                      <Chip 
                        label={selectedHazardClass || 'Not selected'}
                        size="small"
                        variant="outlined"
                        color="primary"
                        sx={{ fontWeight: 500 }}
                      />
                    </Box>
                    
                    {/* Icon URL */}
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                        Image URL
                      </Typography>
                      <Typography 
                        variant="body2" 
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
              borderColor: 'grey.300',
              borderRadius: 2,
              textAlign: 'center',
              backgroundColor: 'grey.50'
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Select a hazard icon to see preview
            </Typography>
          </Box>
        )}
      </Grid>
      
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={apiDepartments}
          loading={loadingDepartments}
          getOptionLabel={(dept) => dept.name || ''}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, dept) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component="li" {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant="body2">{dept.name}</Typography>
                  {dept.description && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      {dept.description}
                    </Typography>
                  )}
                </Box>
              </Box>
            )
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label={dictionary['shared']?.Department || 'Department'}
              placeholder="Search for a department..."
              sx={textFieldStyles}
            />
          )}
          value={apiDepartments.find(dept => dept.id === formData.departmentId) || null}
          onChange={(_, newValue) => {
            const event = {
              target: { 
                value: newValue?.id || '', 
                name: 'departmentId' 
              }
            }
            onInputChange('departmentId')(event)
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(dept => 
              dept.name?.toLowerCase().includes(searchLower) ||
              dept.description?.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={apiUsers}
          loading={loadingUsers}
          getOptionLabel={(user) => `${user.fullName} (${user.fullNameAr})`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, user) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component="li" {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant="body2">{user.fullName}</Typography>
                  <Typography variant="caption" color="text.secondary">{user.fullNameAr}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {user.email} {user.jobTitle && `· ${user.jobTitle}`}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label={dictionary['shared']?.RiskOwner || 'Risk Owner'}
              placeholder="Search for a user..."
              sx={textFieldStyles}
            />
          )}
          value={apiUsers.find(user => user.id === formData.riskOwnerId) || null}
          onChange={(_, newValue) => {
            const event = {
              target: { 
                value: newValue?.id || '', 
                name: 'riskOwnerId' 
              }
            }
            onInputChange('riskOwnerId')(event)
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(user => 
              user.fullName.toLowerCase().includes(searchLower) ||
              user.fullNameAr.toLowerCase().includes(searchLower) ||
              user.email.toLowerCase().includes(searchLower) ||
              user.jobTitle?.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={apiSites}
          loading={loadingSites}
          getOptionLabel={(site) => `${site.name} (${site.nameAr})`}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, site) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component="li" {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant="body2">{site.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{site.nameAr}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {site.location} · {site.address}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Location"
              placeholder="Search for a site..."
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
            return options.filter(site => 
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
        <FormControl fullWidth>
          <InputLabel id='activity-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            Activity
          </InputLabel>
          <Select
            fullWidth
            id='activity-select'
            value={formData.activityId}
            onChange={handleSelectChange('activityId')}
            label="Activity"
            labelId='activity-select'
            sx={selectStyles}
          >
            {activities.map(activity => (
              <MenuItem key={activity.id} value={activity.id}>
                {activity.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='responsible-party-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            Responsible Party
          </InputLabel>
          <Select
            fullWidth
            id='responsible-party-select'
            value={formData.responsiblePartyId}
            onChange={(e) => onInputChange('responsiblePartyId')(e)}
            label="Responsible Party"
            labelId='responsible-party-select'
            sx={selectStyles}
          >
            {users.map(user => (
              <MenuItem key={user.id} value={user.id}>
                {user.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={apiDepartments}
          loading={loadingDepartments}
          getOptionLabel={(dept) => dept.name || ''}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, dept) => {
            const { key, ...otherProps } = props
            return (
              <Box key={key} component="li" {...otherProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography variant="body2">{dept.name}</Typography>
                  {dept.description && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      {dept.description}
                    </Typography>
                  )}
                </Box>
              </Box>
            )
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Responsible Department"
              placeholder="Search for a department..."
              sx={textFieldStyles}
            />
          )}
          value={apiDepartments.find(dept => dept.id === formData.responsibleDepartmentId) || null}
          onChange={(_, newValue) => {
            const event = {
              target: { 
                value: newValue?.id || '', 
                name: 'responsibleDepartmentId' 
              }
            }
            onInputChange('responsibleDepartmentId')(event)
          }}
          filterOptions={(options, { inputValue }) => {
            const searchLower = inputValue.toLowerCase()
            return options.filter(dept => 
              dept.name?.toLowerCase().includes(searchLower) ||
              dept.description?.toLowerCase().includes(searchLower)
            )
          }}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Current Controls (English)"
          multiline
          rows={2}
          value={formData.currentControls}
          onChange={(e) => onInputChange('currentControls')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Current Controls (Arabic)"
          multiline
          rows={2}
          value={formData.currentControlsAr}
          onChange={(e) => onInputChange('currentControlsAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Exposure Mechanism (English)"
          multiline
          rows={2}
          value={formData.exposureMechanism}
          onChange={(e) => onInputChange('exposureMechanism')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Exposure Mechanism (Arabic)"
          multiline
          rows={2}
          value={formData.exposureMechanismAr}
          onChange={(e) => onInputChange('exposureMechanismAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
    </Grid>
  )
}

export default BasicInfoForm
