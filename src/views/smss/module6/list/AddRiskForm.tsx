// React Imports
import { useState } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// Enum Imports
import {
  LikelihoodLevel,
  SeverityLevel,
  RiskLevel,
  ControlType,
  RiskStatus,
  HazardStatus,
  AcceptanceDecision,
  VerificationStatus,
  JSATaskStatus,
  EffectivenessResult,
  ReviewStatus
} from '@/types/risk/enums'

type FormData = {

  // Basic fields (always required)
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  hazardIcon: string
  hazardIconUrl: string
  locationId: string
  departmentId: string
  activityId: string
  riskOwnerId: string
  currentControls: string
  currentControlsAr: string
  exposureMechanism: string
  exposureMechanismAr: string

  // Additional fields for both risk types
  requiredControls: string
  requiredControlsAr: string
  implementationDueDate: string
  status: string

  // Risk assessment fields
  likelihoodLevel: string
  severityLevel: string

  // Chemical fields (conditional)
  chemicalProductIdentifier: string
  chemicalHazardIdentification: string
  chemicalComposition: string
  chemicalFirstAid: string
  chemicalFireFighting: string
  chemicalAccidentalRelease: string
  chemicalHandlingStorage: string
  chemicalExposureControls: string
  chemicalPhysicalProperties: string
  chemicalStabilityReactivity: string
  chemicalToxicologicalInfo: string
  chemicalEcologicalInfo: string
  chemicalDisposal: string
  chemicalTransportInfo: string
  chemicalRegulatoryInfo: string
  chemicalOtherInfo: string
}

type AddRiskFormProps = {
  onSubmit: (data: any) => void
  loading?: boolean
  departments?: { id: string; name: string }[]
  users?: { id: string; name: string }[]
  locations?: { id: string; name: string }[]
  activities?: { id: string; name: string }[]
}

const AddRiskForm = ({
  onSubmit,
  loading = false,
  departments = [],
  users = [],
  locations = [],
  activities = []
}: AddRiskFormProps) => {
  // Form state
  const [isChemical, setIsChemical] = useState<boolean | null>(null)

  const [formData, setFormData] = useState<FormData>({
    // Basic fields (always required)
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    hazardIcon: '',
    hazardIconUrl: '',
    locationId: '',
    departmentId: '',
    activityId: '',
    riskOwnerId: '',
    currentControls: '',
    currentControlsAr: '',
    exposureMechanism: '',
    exposureMechanismAr: '',

    // Additional fields for both risk types
    requiredControls: '',
    requiredControlsAr: '',
    implementationDueDate: '',
    status: '',

    // Risk assessment fields
    likelihoodLevel: '',
    severityLevel: '',

    // Chemical fields (conditional)
    chemicalProductIdentifier: '',
    chemicalHazardIdentification: '',
    chemicalComposition: '',
    chemicalFirstAid: '',
    chemicalFireFighting: '',
    chemicalAccidentalRelease: '',
    chemicalHandlingStorage: '',
    chemicalExposureControls: '',
    chemicalPhysicalProperties: '',
    chemicalStabilityReactivity: '',
    chemicalToxicologicalInfo: '',
    chemicalEcologicalInfo: '',
    chemicalDisposal: '',
    chemicalTransportInfo: '',
    chemicalRegulatoryInfo: '',
    chemicalOtherInfo: ''
  })

  // Validation state
  const [errors, setErrors] = useState<Record<string, string>>({})

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' },
      '&.Mui-error fieldset': { borderColor: 'error.main' }
    }
  }

  const selectStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' },
      '&.Mui-error fieldset': { borderColor: 'error.main' }
    }
  }

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value

    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    const value = event.target.value

    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Always validate title (backend requirement)
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required'
    }

    // Frontend validation - all fields required
    if (!formData.titleAr.trim()) {
      newErrors.titleAr = 'Arabic title is required'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    if (!formData.descriptionAr.trim()) {
      newErrors.descriptionAr = 'Arabic description is required'
    }

    if (!formData.hazardIcon.trim()) {
      newErrors.hazardIcon = 'Hazard icon is required'
    }

    if (!formData.hazardIconUrl.trim()) {
      newErrors.hazardIconUrl = 'Hazard icon URL is required'
    }

    if (!formData.locationId) {
      newErrors.locationId = 'Location is required'
    }

    if (!formData.departmentId) {
      newErrors.departmentId = 'Department is required'
    }

    if (!formData.activityId) {
      newErrors.activityId = 'Activity is required'
    }

    if (!formData.riskOwnerId) {
      newErrors.riskOwnerId = 'Risk owner is required'
    }

    if (!formData.currentControls.trim()) {
      newErrors.currentControls = 'Current controls are required'
    }

    if (!formData.currentControlsAr.trim()) {
      newErrors.currentControlsAr = 'Arabic current controls are required'
    }

    if (!formData.exposureMechanism.trim()) {
      newErrors.exposureMechanism = 'Exposure mechanism is required'
    }

    if (!formData.exposureMechanismAr.trim()) {
      newErrors.exposureMechanismAr = 'Arabic exposure mechanism is required'
    }

    if (!formData.requiredControls.trim()) {
      newErrors.requiredControls = 'Required controls are required'
    }

    if (!formData.requiredControlsAr.trim()) {
      newErrors.requiredControlsAr = 'Arabic required controls are required'
    }

    if (!formData.implementationDueDate) {
      newErrors.implementationDueDate = 'Implementation due date is required'
    }

    if (!formData.status) {
      newErrors.status = 'Status is required'
    }

    // Chemical-specific validation
    if (isChemical) {
      if (!formData.chemicalProductIdentifier.trim()) {
        newErrors.chemicalProductIdentifier = 'Chemical product identifier is required'
      }

      if (!formData.chemicalHazardIdentification.trim()) {
        newErrors.chemicalHazardIdentification = 'Chemical hazard identification is required'
      }

      if (!formData.chemicalComposition.trim()) {
        newErrors.chemicalComposition = 'Chemical composition is required'
      }

      if (!formData.chemicalFirstAid.trim()) {
        newErrors.chemicalFirstAid = 'First aid measures are required'
      }

      if (!formData.chemicalFireFighting.trim()) {
        newErrors.chemicalFireFighting = 'Fire fighting measures are required'
      }

      if (!formData.chemicalAccidentalRelease.trim()) {
        newErrors.chemicalAccidentalRelease = 'Accidental release measures are required'
      }

      if (!formData.chemicalHandlingStorage.trim()) {
        newErrors.chemicalHandlingStorage = 'Handling and storage are required'
      }

      if (!formData.chemicalExposureControls.trim()) {
        newErrors.chemicalExposureControls = 'Exposure controls are required'
      }

      if (!formData.chemicalPhysicalProperties.trim()) {
        newErrors.chemicalPhysicalProperties = 'Physical properties are required'
      }

      if (!formData.chemicalStabilityReactivity.trim()) {
        newErrors.chemicalStabilityReactivity = 'Stability and reactivity are required'
      }

      if (!formData.chemicalToxicologicalInfo.trim()) {
        newErrors.chemicalToxicologicalInfo = 'Toxicological information is required'
      }

      if (!formData.chemicalEcologicalInfo.trim()) {
        newErrors.chemicalEcologicalInfo = 'Ecological information is required'
      }

      if (!formData.chemicalDisposal.trim()) {
        newErrors.chemicalDisposal = 'Disposal considerations are required'
      }

      if (!formData.chemicalTransportInfo.trim()) {
        newErrors.chemicalTransportInfo = 'Transport information is required'
      }

      if (!formData.chemicalRegulatoryInfo.trim()) {
        newErrors.chemicalRegulatoryInfo = 'Regulatory information is required'
      }

      if (!formData.chemicalOtherInfo.trim()) {
        newErrors.chemicalOtherInfo = 'Other information is required'
      }
    }

    setErrors(newErrors)
    
return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    // Prepare submission data
    const submissionData = {
      title: formData.title,
      titleAr: formData.titleAr,
      description: formData.description,
      descriptionAr: formData.descriptionAr,
      hazardIcon: formData.hazardIcon,
      hazardIconUrl: formData.hazardIconUrl,
      locationId: formData.locationId,
      departmentId: formData.departmentId,
      activityId: formData.activityId ? parseInt(formData.activityId, 10) : null,
      riskOwnerId: formData.riskOwnerId,
      currentControls: formData.currentControls,
      currentControlsAr: formData.currentControlsAr,
      exposureMechanism: formData.exposureMechanism,
      exposureMechanismAr: formData.exposureMechanismAr,
      requiredControls: formData.requiredControls,
      requiredControlsAr: formData.requiredControlsAr,
      implementationDueDate: formData.implementationDueDate,
      status: formData.status,

      // Include chemical fields only if it's a chemical risk
      ...(isChemical && {
        chemicalProductIdentifier: formData.chemicalProductIdentifier,
        chemicalHazardIdentification: formData.chemicalHazardIdentification,
        chemicalComposition: formData.chemicalComposition,
        chemicalFirstAid: formData.chemicalFirstAid,
        chemicalFireFighting: formData.chemicalFireFighting,
        chemicalAccidentalRelease: formData.chemicalAccidentalRelease,
        chemicalHandlingStorage: formData.chemicalHandlingStorage,
        chemicalExposureControls: formData.chemicalExposureControls,
        chemicalPhysicalProperties: formData.chemicalPhysicalProperties,
        chemicalStabilityReactivity: formData.chemicalStabilityReactivity,
        chemicalToxicologicalInfo: formData.chemicalToxicologicalInfo,
        chemicalEcologicalInfo: formData.chemicalEcologicalInfo,
        chemicalDisposal: formData.chemicalDisposal,
        chemicalTransportInfo: formData.chemicalTransportInfo,
        chemicalRegulatoryInfo: formData.chemicalRegulatoryInfo,
        chemicalOtherInfo: formData.chemicalOtherInfo
      })
    }

    onSubmit(submissionData)
  }

  const riskTypeOptions = [
    { value: true, label: 'Chemical Risk', icon: 'ri-flask-line', color: '#1976d2' },
    { value: false, label: 'Other Risk', icon: 'ri-shield-line', color: '#1976d2' }
  ]

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ p: 2 }}>
      {/* Risk Type Selection */}
      {isChemical === null && (
        <Box sx={{ mb: 4 }}>
          <Typography variant='h6' sx={{ mb: 3, textAlign: 'center' }}>
            Select Risk Type
          </Typography>
          <Grid container spacing={3} justifyContent='center'>
            {riskTypeOptions.map(option => (
              <Grid size={{ xs: 12, md: 6 }} key={option.value.toString()}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 4
                    }
                  }}
                  onClick={() => setIsChemical(option.value)}
                >
                  <CardContent sx={{ textAlign: 'center', p: 4 }}>
                    <i className={`${option.icon} text-4xl mb-2`} style={{ color: option.color }} />
                    <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
                      {option.label}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {option.value
                        ? 'Assess chemical hazards, safety measures, and regulatory compliance'
                        : 'Assess operational, safety, or environmental risks'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Form Fields */}
      {isChemical !== null && (
        <>
          {/* Risk Type Header */}
          <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button variant='outlined' size='small' onClick={() => setIsChemical(null)} sx={{ minWidth: 'auto' }}>
              Change Type
            </Button>
            <Typography variant='h6'>{isChemical ? 'Chemical Risk' : 'Other Risk'} Details</Typography>
          </Box>

          {/* Basic Information */}
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
            Basic Information
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label='Title (English) *'
                value={formData.title}
                onChange={handleInputChange('title')}
                error={!!errors.title}
                helperText={errors.title}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label='Title (Arabic) *'
                value={formData.titleAr}
                onChange={handleInputChange('titleAr')}
                error={!!errors.titleAr}
                helperText={errors.titleAr}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Description (English) *'
                multiline
                rows={3}
                value={formData.description}
                onChange={handleInputChange('description')}
                error={!!errors.description}
                helperText={errors.description}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Description (Arabic) *'
                multiline
                rows={3}
                value={formData.descriptionAr}
                onChange={handleInputChange('descriptionAr')}
                error={!!errors.descriptionAr}
                helperText={errors.descriptionAr}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label='Hazard Icon *'
                value={formData.hazardIcon}
                onChange={handleInputChange('hazardIcon')}
                error={!!errors.hazardIcon}
                helperText={errors.hazardIcon}
                placeholder='e.g., ri-flask-line'
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label='Hazard Icon URL *'
                value={formData.hazardIconUrl}
                onChange={handleInputChange('hazardIconUrl')}
                error={!!errors.hazardIconUrl}
                helperText={errors.hazardIconUrl}
                placeholder='https://example.com/icon.png'
                required
                sx={textFieldStyles}
              />
            </Grid>
          </Grid>

          {/* Location & Assignment */}
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
            Location & Assignment
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.locationId}>
                <InputLabel id='location-select'>Location *</InputLabel>
                <Select
                  fullWidth
                  id='location-select'
                  value={formData.locationId}
                  onChange={handleSelectChange('locationId')}
                  label='Location *'
                  labelId='location-select'
                  sx={selectStyles}
                >
                  {locations.map(location => (
                    <MenuItem key={location.id} value={location.id}>
                      {location.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.locationId && (
                  <Typography variant='caption' color='error' sx={{ mt: 0.5, ml: 2 }}>
                    {errors.locationId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.departmentId}>
                <InputLabel id='department-select'>Department *</InputLabel>
                <Select
                  fullWidth
                  id='department-select'
                  value={formData.departmentId}
                  onChange={handleSelectChange('departmentId')}
                  label='Department *'
                  labelId='department-select'
                  sx={selectStyles}
                >
                  {departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.departmentId && (
                  <Typography variant='caption' color='error' sx={{ mt: 0.5, ml: 2 }}>
                    {errors.departmentId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.activityId}>
                <InputLabel id='activity-select'>Activity *</InputLabel>
                <Select
                  fullWidth
                  id='activity-select'
                  value={formData.activityId}
                  onChange={handleSelectChange('activityId')}
                  label='Activity *'
                  labelId='activity-select'
                  sx={selectStyles}
                >
                  {activities.map(activity => (
                    <MenuItem key={activity.id} value={activity.id}>
                      {activity.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.activityId && (
                  <Typography variant='caption' color='error' sx={{ mt: 0.5, ml: 2 }}>
                    {errors.activityId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.riskOwnerId}>
                <InputLabel id='risk-owner-select'>Risk Owner *</InputLabel>
                <Select
                  fullWidth
                  id='risk-owner-select'
                  value={formData.riskOwnerId}
                  onChange={handleSelectChange('riskOwnerId')}
                  label='Risk Owner *'
                  labelId='risk-owner-select'
                  sx={selectStyles}
                >
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.riskOwnerId && (
                  <Typography variant='caption' color='error' sx={{ mt: 0.5, ml: 2 }}>
                    {errors.riskOwnerId}
                  </Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          {/* Risk Assessment */}
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
            Risk Assessment
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel id='likelihood-select'>Likelihood Level *</InputLabel>
                <Select
                  fullWidth
                  id='likelihood-select'
                  value={formData.likelihoodLevel || ''}
                  onChange={handleSelectChange('likelihoodLevel')}
                  label='Likelihood Level *'
                  labelId='likelihood-select'
                  sx={selectStyles}
                >
                  {[
                    {
                      value: LikelihoodLevel.Rare,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.Rare)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.Rare)})`
                    },
                    {
                      value: LikelihoodLevel.Unlikely,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.Unlikely)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.Unlikely)})`
                    },
                    {
                      value: LikelihoodLevel.Possible,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.Possible)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.Possible)})`
                    },
                    {
                      value: LikelihoodLevel.Likely,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.Likely)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.Likely)})`
                    },
                    {
                      value: LikelihoodLevel.VeryLikely,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.VeryLikely)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.VeryLikely)})`
                    },
                    {
                      value: LikelihoodLevel.AlmostCertain,
                      label: `${LikelihoodLevel.getEnglishName(LikelihoodLevel.AlmostCertain)} (${LikelihoodLevel.getArabicName(LikelihoodLevel.AlmostCertain)})`
                    }
                  ].map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel id='severity-select'>Severity Level *</InputLabel>
                <Select
                  fullWidth
                  id='severity-select'
                  value={formData.severityLevel || ''}
                  onChange={handleSelectChange('severityLevel')}
                  label='Severity Level *'
                  labelId='severity-select'
                  sx={selectStyles}
                >
                  {[
                    {
                      value: SeverityLevel.Notable,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Notable)} (${SeverityLevel.getArabicName(SeverityLevel.Notable)})`
                    },
                    {
                      value: SeverityLevel.Minor,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Minor)} (${SeverityLevel.getArabicName(SeverityLevel.Minor)})`
                    },
                    {
                      value: SeverityLevel.Serious,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Serious)} (${SeverityLevel.getArabicName(SeverityLevel.Serious)})`
                    },
                    {
                      value: SeverityLevel.Major,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Major)} (${SeverityLevel.getArabicName(SeverityLevel.Major)})`
                    },
                    {
                      value: SeverityLevel.Catastrophic,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Catastrophic)} (${SeverityLevel.getArabicName(SeverityLevel.Catastrophic)})`
                    },
                    {
                      value: SeverityLevel.Disastrous,
                      label: `${SeverityLevel.getEnglishName(SeverityLevel.Disastrous)} (${SeverityLevel.getArabicName(SeverityLevel.Disastrous)})`
                    }
                  ].map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Controls & Exposure */}
          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
            Controls & Exposure
          </Typography>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Current Controls (English) *'
                multiline
                rows={3}
                value={formData.currentControls}
                onChange={handleInputChange('currentControls')}
                error={!!errors.currentControls}
                helperText={errors.currentControls}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Current Controls (Arabic) *'
                multiline
                rows={3}
                value={formData.currentControlsAr}
                onChange={handleInputChange('currentControlsAr')}
                error={!!errors.currentControlsAr}
                helperText={errors.currentControlsAr}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Required Controls (English) *'
                multiline
                rows={3}
                value={formData.requiredControls}
                onChange={handleInputChange('requiredControls')}
                error={!!errors.requiredControls}
                helperText={errors.requiredControls}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Required Controls (Arabic) *'
                multiline
                rows={3}
                value={formData.requiredControlsAr}
                onChange={handleInputChange('requiredControlsAr')}
                error={!!errors.requiredControlsAr}
                helperText={errors.requiredControlsAr}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Exposure Mechanism (English) *'
                multiline
                rows={3}
                value={formData.exposureMechanism}
                onChange={handleInputChange('exposureMechanism')}
                error={!!errors.exposureMechanism}
                helperText={errors.exposureMechanism}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Exposure Mechanism (Arabic) *'
                multiline
                rows={3}
                value={formData.exposureMechanismAr}
                onChange={handleInputChange('exposureMechanismAr')}
                error={!!errors.exposureMechanismAr}
                helperText={errors.exposureMechanismAr}
                required
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type='date'
                label='Implementation Due Date *'
                value={formData.implementationDueDate}
                onChange={handleInputChange('implementationDueDate')}
                error={!!errors.implementationDueDate}
                helperText={errors.implementationDueDate}
                required
                InputLabelProps={{
                  shrink: true,
                  sx: { '&.Mui-focused': { color: 'primary.main' } }
                }}
                sx={textFieldStyles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth error={!!errors.status}>
                <InputLabel id='status-select'>Status *</InputLabel>
                <Select
                  fullWidth
                  id='status-select'
                  value={formData.status}
                  onChange={handleSelectChange('status')}
                  label='Status *'
                  labelId='status-select'
                  sx={selectStyles}
                >
                  {[
                    { value: RiskStatus.Open, label: RiskStatus.getEnglishName(RiskStatus.Open) },
                    { value: RiskStatus.InProgress, label: RiskStatus.getEnglishName(RiskStatus.InProgress) },
                    { value: RiskStatus.Monitored, label: RiskStatus.getEnglishName(RiskStatus.Monitored) },
                    { value: RiskStatus.Closed, label: RiskStatus.getEnglishName(RiskStatus.Closed) }
                  ].map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.status && (
                  <Typography variant='caption' color='error' sx={{ mt: 0.5, ml: 2 }}>
                    {errors.status}
                  </Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          {/* Chemical Specific Fields */}
          {isChemical && (
            <>
              <Divider sx={{ my: 3 }} />
              <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 600 }}>
                Chemical Safety Data
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Chemical Product Identifier *'
                    value={formData.chemicalProductIdentifier}
                    onChange={handleInputChange('chemicalProductIdentifier')}
                    error={!!errors.chemicalProductIdentifier}
                    helperText={errors.chemicalProductIdentifier}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Chemical Hazard Identification *'
                    multiline
                    rows={3}
                    value={formData.chemicalHazardIdentification}
                    onChange={handleInputChange('chemicalHazardIdentification')}
                    error={!!errors.chemicalHazardIdentification}
                    helperText={errors.chemicalHazardIdentification}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Chemical Composition *'
                    multiline
                    rows={3}
                    value={formData.chemicalComposition}
                    onChange={handleInputChange('chemicalComposition')}
                    error={!!errors.chemicalComposition}
                    helperText={errors.chemicalComposition}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='First Aid Measures *'
                    multiline
                    rows={3}
                    value={formData.chemicalFirstAid}
                    onChange={handleInputChange('chemicalFirstAid')}
                    error={!!errors.chemicalFirstAid}
                    helperText={errors.chemicalFirstAid}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Fire Fighting Measures *'
                    multiline
                    rows={3}
                    value={formData.chemicalFireFighting}
                    onChange={handleInputChange('chemicalFireFighting')}
                    error={!!errors.chemicalFireFighting}
                    helperText={errors.chemicalFireFighting}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Accidental Release Measures *'
                    multiline
                    rows={3}
                    value={formData.chemicalAccidentalRelease}
                    onChange={handleInputChange('chemicalAccidentalRelease')}
                    error={!!errors.chemicalAccidentalRelease}
                    helperText={errors.chemicalAccidentalRelease}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Handling and Storage *'
                    multiline
                    rows={3}
                    value={formData.chemicalHandlingStorage}
                    onChange={handleInputChange('chemicalHandlingStorage')}
                    error={!!errors.chemicalHandlingStorage}
                    helperText={errors.chemicalHandlingStorage}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Exposure Controls *'
                    multiline
                    rows={3}
                    value={formData.chemicalExposureControls}
                    onChange={handleInputChange('chemicalExposureControls')}
                    error={!!errors.chemicalExposureControls}
                    helperText={errors.chemicalExposureControls}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Physical Properties *'
                    multiline
                    rows={3}
                    value={formData.chemicalPhysicalProperties}
                    onChange={handleInputChange('chemicalPhysicalProperties')}
                    error={!!errors.chemicalPhysicalProperties}
                    helperText={errors.chemicalPhysicalProperties}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Stability and Reactivity *'
                    multiline
                    rows={3}
                    value={formData.chemicalStabilityReactivity}
                    onChange={handleInputChange('chemicalStabilityReactivity')}
                    error={!!errors.chemicalStabilityReactivity}
                    helperText={errors.chemicalStabilityReactivity}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Toxicological Information *'
                    multiline
                    rows={3}
                    value={formData.chemicalToxicologicalInfo}
                    onChange={handleInputChange('chemicalToxicologicalInfo')}
                    error={!!errors.chemicalToxicologicalInfo}
                    helperText={errors.chemicalToxicologicalInfo}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Ecological Information *'
                    multiline
                    rows={3}
                    value={formData.chemicalEcologicalInfo}
                    onChange={handleInputChange('chemicalEcologicalInfo')}
                    error={!!errors.chemicalEcologicalInfo}
                    helperText={errors.chemicalEcologicalInfo}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Disposal Considerations *'
                    multiline
                    rows={3}
                    value={formData.chemicalDisposal}
                    onChange={handleInputChange('chemicalDisposal')}
                    error={!!errors.chemicalDisposal}
                    helperText={errors.chemicalDisposal}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Transport Information *'
                    multiline
                    rows={3}
                    value={formData.chemicalTransportInfo}
                    onChange={handleInputChange('chemicalTransportInfo')}
                    error={!!errors.chemicalTransportInfo}
                    helperText={errors.chemicalTransportInfo}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Regulatory Information *'
                    multiline
                    rows={3}
                    value={formData.chemicalRegulatoryInfo}
                    onChange={handleInputChange('chemicalRegulatoryInfo')}
                    error={!!errors.chemicalRegulatoryInfo}
                    helperText={errors.chemicalRegulatoryInfo}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Other Information *'
                    multiline
                    rows={3}
                    value={formData.chemicalOtherInfo}
                    onChange={handleInputChange('chemicalOtherInfo')}
                    error={!!errors.chemicalOtherInfo}
                    helperText={errors.chemicalOtherInfo}
                    required
                    sx={textFieldStyles}
                  />
                </Grid>
              </Grid>
            </>
          )}

          {/* Submit Button */}
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button type='submit' variant='contained' disabled={loading} sx={{ minWidth: 120 }}>
              {loading ? 'Submitting...' : 'Submit Risk'}
            </Button>
          </Box>
        </>
      )}
    </Box>
  )
}

export default AddRiskForm
