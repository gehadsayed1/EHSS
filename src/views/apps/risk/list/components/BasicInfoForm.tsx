// React Imports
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

// Hazard Icons Imports
import { hazardIcons, getHazardIconOptions, getHazardIconByClass, type HazardIcon } from '@/data/hazardIcons'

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
      // Update main hazard icon field for dropdown display
      const classEvent = {
        target: { value: iconClass, name: 'hazardIcon' }
      }
      
      // Auto-populate hazard icon fields
      const iconEvent = {
        target: { value: selectedIcon.icon, name: 'hazardIcon' }
      }
      const urlEvent = {
        target: { value: selectedIcon.link, name: 'hazardIconUrl' }
      }
      
      onInputChange('hazardIcon')(classEvent)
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
        <TextField
          fullWidth
          label="Hazard Icon URL (Auto-populated)"
          value={formData.hazardIconUrl || ''}
          InputProps={{ readOnly: true }}
          sx={textFieldStyles}
        />
      </Grid>
      
      {/* SVG Image Preview */}
      {formData.hazardIcon && (
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            Hazard Icon Image Preview
          </Typography>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            p: 3, 
            backgroundColor: '#f8f9fa', 
            borderRadius: 2,
            border: '1px solid #e9ecef'
          }}>
            <Box 
              sx={{ 
                width: 200, 
                height: 200, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: 'white',
                borderRadius: 2,
                border: '1px solid #dee2e6',
                overflow: 'hidden'
              }}
              dangerouslySetInnerHTML={{ 
                __html: getHazardIconByClass(formData.hazardIcon)?.svg_string || '' 
              }}
            />
          </Box>
        </Grid>
      )}
      
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='department-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            {dictionary['shared']?.Department || 'Department'}
          </InputLabel>
          <Select
            fullWidth
            id='department-select'
            value={formData.departmentId}
            onChange={handleSelectChange('departmentId')}
            label={dictionary['shared']?.Department || 'Department'}
            labelId='department-select'
            sx={selectStyles}
          >
            {departments.map(dept => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={dictionary['shared']?.RiskOwner || 'Risk Owner'}
          multiline
          rows={3}
          value={formData.riskOwnerId || ''}
          onChange={(e) => onInputChange('riskOwnerId')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='location-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            Location
          </InputLabel>
          <Select
            fullWidth
            id='location-select'
            value={formData.locationId}
            onChange={handleSelectChange('locationId')}
            label="Location"
            labelId='location-select'
            sx={selectStyles}
          >
            {locations.map(location => (
              <MenuItem key={location.id} value={location.id}>
                {location.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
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
        <FormControl fullWidth>
          <InputLabel id='responsible-department-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            Responsible Department
          </InputLabel>
          <Select
            fullWidth
            id='responsible-department-select'
            value={formData.responsibleDepartmentId}
            onChange={(e) => onInputChange('responsibleDepartmentId')(e)}
            label="Responsible Department"
            labelId='responsible-department-select'
            sx={selectStyles}
          >
            {departments.map(dept => (
              <MenuItem key={dept.id} value={dept.id}>
                {dept.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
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
